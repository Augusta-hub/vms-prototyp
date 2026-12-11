/**
 * Fachdienst Abrechnung — SPEC **3.9** (Objekte) und **4.5** (Statusmodelle der
 * Abrechnungsperiode und der Abrechnungsaufstellung).
 *
 * **Was dieser Dienst erzeugt, ist keine Forderung** (1.2). Der Vendor Manager ist
 * nicht Teil der Überlassungskette: der Verleiher rechnet selbst mit dem
 * Entleiher ab, und dieser Dienst erzeugt dafür die Grundlage — **eine**
 * Aufstellung je Periode, Kunde und Lieferant, die der Lieferant als
 * Rechnungsvorschau und der Kunde in seiner Prüfliste sieht. Dazu weist sie die
 * Bemessungsgrundlage der Gebühr aus, ohne sie zu stellen.
 *
 * Hier laufen die drei Querschnittszeilen zusammen, die 4.7 dem Beleg
 * zuordnet: **Q38** (P9, Erlaubnis im ganzen Leistungszeitraum), **Q39** (P4,
 * Vergleichsentgelt) und **Q40** (P5, Branchenzuschlagsstufe). Alle drei sind
 * **Warnung oder Information** — keine Sperre. Das ist die tragende
 * Entscheidung dieses Kapitels und sie steht in 5.5.5: die Leistung ist
 * **erbracht**, und eine Sperre der Abrechnung verhindert keine Überlassung
 * mehr; sie würde dem Leiharbeitnehmer und dem Lieferanten das Entgelt für
 * einen Fehler vorenthalten, der vorher entstanden ist. Gesperrt wird eine
 * Handlung, nicht eine Feststellung.
 *
 * **Der Prüfzeitraum ist nicht der Tag des Aufrufs.** 5.0 führt für den Beleg
 * eine eigene Zeile: „frühester `periodFrom` bis spätester `periodTo` der
 * zugrunde liegenden Journal". Ein Beleg über den Oktober wird im November
 * erstellt, und geprüft wird der Oktober.
 *
 * **Die Mengen kommen aus den Journalen, die Preise aus der Preisanlage.** Keine
 * Menge dieses Dienstes ist eine Eingabe: die Grundleistung ist die Summe der
 * Zeitpositionen **je Kalendertag**, die Zuschlagsstunden sind die Summen je
 * Zuschlagsart und Tag (3.8). Gerechnet wird in `lib/billing/items.ts`, ohne
 * Datenbank.
 *
 * **Der Satz wird je Leistungstag aufgelöst** (*Frage 62*, 3.3). Bis zum
 * 3. Dezember 2026 stand er am Einsatz — zwei Preispositionen, eine je Seite.
 * Das setzte voraus, dass der Vendor Manager einkauft und verkauft, und es machte
 * eine Preisrunde unmöglich: ein am Einsatz konservierter Preis widerspricht
 * der Abrede, dass eine Preisänderung „ab dem vereinbarten Zeitpunkt für alle
 * Einsätze" gilt. Heute nennt der Einsatz seine Qualifikationsstufe, der Tag
 * die Preisanlage des Kunden, und aus beiden folgt der Satz. Deshalb lädt
 * dieser Dienst die **Zeitpositionen** und nicht nur die Journalsummen.
 *
 * **Ein Journal wird nicht zweimal abgerechnet.** Die Auswahl schließt die
 * Journale aus, die schon auf einer nicht stornierten Aufstellung stehen. Das
 * sagt 3.9 nicht ausdrücklich, aber es folgt zwingend aus ihm: dieselben
 * Stunden zweimal zu berechnen wäre keine zweite Abrechnung, sondern eine
 * falsche. Ein **Storno** gibt die Journale wieder frei — genau dafür ist er da
 * (4.5.2).
 */
import { entgeltstand, erlaubnisstand, zuschlagsstand } from '../aueg/anbindung'
import { schreibEintrag } from '../audit/entry'
import { protokolliere, protokolliereGetrennt, type Transaktion } from '../audit/record'
import { ablehnungsEintrag, uebergangsEintrag } from '../audit/transitions'
import { checkPermission } from '../authz/check'
import type { RoleCode } from '../authz/roles'
import {
  aufstellungspositionen,
  aufstellungssummen,
  summenStimmen,
  type Abrechnungszeile,
  type Leistungstag,
  type Aufstellungsposition,
  type Preisanlage,
  type Preisposition,
  type Zuschlagsart,
} from '../billing/items'
import type { LoadedIdentity } from '../identity/loadSubject'
import {
  pruefeAbrechnungsaufstellung,
  vorzeichenDerArt,
  type Positionsart,
} from '../masterdata/invariants'
import {
  RUNDUNG_VORBELEGT,
  stundenDesTages,
  type Stundenrundung,
} from '../timetracking/rundung'
import type { Rollenkuerzel } from '../aueg/typen'
import { warnungsbefunde } from '../notifications/uebergaenge'
import { prozessfristTage } from '../process/fristen'
import { prisma } from '../prisma'
import {
  benachrichtigeUebergang,
  benachrichtigeWarnung,
  rolleDesHandelnden,
} from './notifications'
import {
  BILLING_STATEMENT_MODEL,
  BILLING_STATEMENT_STATE_LABELS,
  type BillingStatementFacts,
  type BillingStatementState,
  type BillingStatementTransitionName,
} from '../status/billingStatement'
import {
  BILLING_PERIOD_MODEL,
  BILLING_PERIOD_STATE_LABELS,
  type BillingPeriodFacts,
  type BillingPeriodState,
} from '../status/billingPeriod'
import { attemptTransition } from '../status/machine'
import {
  asFailure,
  billingStatementRef,
  billingPeriodRef,
  failure,
  protokollbezug,
  success,
  verweigere,
  type ActionResult,
} from './common'

/* ------------------------------------------------------------------ */
/* Festwerte und Konfiguration                                         */
/* ------------------------------------------------------------------ */

/**
 * Der Nummernkreis der Aufstellungen (3.9).
 *
 * **Einer**, weil es nur eine Gattung gibt: die Belegarten sind mit dem Umbau
 * entfallen (*Frage 62*). Das Kürzel steht hier und nicht in der Datenbank,
 * weil es eine Benennung ist und keine Konfiguration — ein Kunde vereinbart
 * keine Belegnummernkürzel.
 */
const NUMBER_SCOPE = 'billingStatement'
const NUMBER_PREFIX = 'AS'


/* ------------------------------------------------------------------ */
/* Laden                                                              */
/* ------------------------------------------------------------------ */

const STATEMENT_INCLUDE = {
  customer: { select: { id: true, tenantId: true, legalName: true, processDeadlineConfig: true } },
  supplier: { select: { id: true, tenantId: true, legalName: true } },
  temporaryWorkAgreement: {
    select: {
      id: true,
      agreementNumber: true,
      validFrom: true,
      validTo: true,
      status: true,
      // Die Rundung der Stunden (3.3, *Frage 48*) — sie entscheidet die
      // Tagessummen und damit den Abgleich in 4.5.2.
      hourRoundingUnit: true,
      hourRoundingMode: true,
      hourRoundingLevel: true,
    },
  },
  billingPeriod: true,
  createdBy: { select: { givenName: true, familyName: true } },
  items: {
    include: {
      premiumType: { select: { code: true, name: true, calculationBase: true } },
      assignment: { select: { assignmentNumber: true } },
      timesheet: { select: { timesheetNumber: true, status: true } },
      costCenter: { select: { costCenterNumber: true } },
    },
    // Nach Leistungstag, weil die Aufstellung tageweise gegliedert ist (3.9) —
    // der Empfänger liest sie als Rechnungsvorschau und rechnet sie Tag für Tag
    // nach.
    orderBy: { serviceDate: 'asc' },
  },
  basedOnTimesheets: {
    select: { id: true, timesheetNumber: true, status: true, correction: { select: { status: true } } },
  },
  /// Wer beanstandet hat — die Klärung geht an **diese** Partei (4.5.2).
  disputedBy: { select: { tenantId: true } },
  cancellationOf: { select: { statementNumber: true } },
  cancellation: { select: { statementNumber: true } },
} as const

type LoadedStatement = Awaited<
  ReturnType<typeof prisma.billingStatement.findMany<{ include: typeof STATEMENT_INCLUDE }>>
>[number]

/** Ein Befund aus Kapitel 5 zu diesem Beleg, in Worten (4.7). */
export interface BillingFinding {
  readonly check: 'P9' | 'P4' | 'P5'
  readonly row: 'Q38' | 'Q39' | 'Q40'
  readonly satisfied: boolean
  /** An diesem Objekt nie `Sperre` — siehe Kopfkommentar (5.5.5). */
  readonly effect: 'Warnung' | 'Information'
  /**
   * Adressaten des Befunds (5.5.2 Nr. 6) — wer die **Warnung** nach 4.7
   * erfährt. Sie kommen aus der Regel, nicht aus diesem Dienst.
   */
  readonly adressaten: readonly Rollenkuerzel[]
  readonly message: string
}

export interface BillingItemView {
  readonly timesheetNumber: string
  readonly assignmentNumber: string
  /** Der Leistungstag (3.9) — er entscheidet, welche Preisanlage gilt. */
  readonly serviceDate: string
  readonly premium: string | null
  readonly quantity: number
  readonly unitPrice: number
  readonly amount: number
  /**
   * Für **Lieferantenrollen leer** (3.9, wie am Einsatz in 3.7). Die
   * Aufstellung ist ein Datensatz mit zwei Sichten; die Kostenstelle gehört nur
   * in die Kundensicht.
   */
  readonly costCenter: string | null
  /** Der Einzelpreis kommt aus der Preisanlage — oder aus einem abweichenden Satz. */
  readonly fromRateCard: boolean
}

export interface BillingStatementView {
  readonly id: string
  readonly statementNumber: string
  readonly status: BillingStatementState
  readonly statusLabel: string
  /** Beide Parteien, weil die Aufstellung beiden gehört (3.9). */
  readonly customer: string
  readonly supplier: string
  /** Der AÜV, auf dessen Grundlage abgerechnet wird (3.3). */
  readonly agreementNumber: string
  readonly periodNumber: string
  readonly periodStatus: BillingPeriodState
  readonly issueDate: string
  /** **Netto** — die Aufstellung führt keine Umsatzsteuer (3.9, 1.2). */
  readonly netAmount: number
  /** Die Gebührenbemessung: ausgewiesen, nicht gestellt (1.2). */
  readonly feeRatePercent: number
  readonly feeBase: number
  readonly feeAmount: number
  readonly currency: string
  readonly createdBy: string
  readonly releasedAt: string | null
  readonly disputeReason: string | null
  readonly disputeResolutionNote: string | null
  readonly cancellationReason: string | null
  readonly cancellationOf: string | null
  readonly cancelledBy: string | null
  readonly reviewDeadline: string | null
  readonly withinReviewDeadline: boolean
  readonly timesheetNumbers: readonly string[]
  readonly replacedTimesheets: readonly string[]
  readonly items: readonly BillingItemView[]
  readonly findings: readonly BillingFinding[]
  readonly availableTransitions: readonly {
    readonly name: BillingStatementTransitionName
    readonly label: string
  }[]
  readonly crossTenant: boolean
}

export interface BillingPeriodView {
  readonly id: string
  readonly periodNumber: string
  readonly customer: string | null
  readonly period: string
  readonly closingDate: string
  readonly status: BillingPeriodState
  readonly statusLabel: string
  readonly undecidedTimesheets: number
  readonly unfinishedStatements: number
  readonly mayClose: boolean
  readonly closeObstacle: string | null
}

/**
 * Die Aufstellungen in der sichtbaren Fassung.
 *
 * Geladen werden alle und danach einzeln geprüft — dieselbe Begründung wie bei
 * Nachweisen (3.10) und Journalen (3.8): die Grenze hängt an Mandant und
 * Betreuungszuordnung, und das steht in der Prüffunktion, nicht in einer
 * `where`-Klausel.
 */
export async function loadBillingStatements(
  identity: LoadedIdentity,
  evaluationDate: Date = new Date(),
): Promise<readonly BillingStatementView[]> {
  const rows = await prisma.billingStatement.findMany({
    include: STATEMENT_INCLUDE,
    orderBy: { statementNumber: 'asc' },
  })
  const views: BillingStatementView[] = []
  for (const row of rows) {
    const decision = checkPermission(identity.subject, 'read', refFor(row))
    if (!decision.allowed) continue
    // Die Befunde der Zeile, die die Aufstellung schon hinter sich hat: 4.7
    // ordnet alle drei der **Anlage** zu, und sie bleiben sichtbar, solange sie
    // lebt (5.5.2 Nr. 1: jedes Ergebnis wird vermerkt).
    const findings = await befunde(belegbezug(row))
    views.push(asView(row, identity, decision.crossTenant, findings, evaluationDate))
  }
  return views
}

/** Die Abrechnungsperioden in der sichtbaren Fassung (3.9, 4.5.1). */
export async function loadBillingPeriods(
  identity: LoadedIdentity,
): Promise<readonly BillingPeriodView[]> {
  const rows = await prisma.billingPeriod.findMany({
    include: { customer: { select: { tenantId: true, legalName: true } } },
    orderBy: { periodNumber: 'asc' },
  })
  const views: BillingPeriodView[] = []
  for (const row of rows) {
    const ref = billingPeriodRef({
      tenantId: row.tenantId,
      customerTenantId: row.customer?.tenantId ?? null,
      status: row.status,
    })
    if (!checkPermission(identity.subject, 'read', ref).allowed) continue
    const stand = await periodenstand(row.id)
    const outcome = attemptTransition(BILLING_PERIOD_MODEL, 'close', {
      currentStatus: row.status,
      subject: identity.subject,
      resource: ref,
      facts: periodenTatsachen(stand, new Date()),
    })
    views.push({
      id: row.id,
      periodNumber: row.periodNumber,
      customer: row.customer?.legalName ?? null,
      period: `${tag(row.periodFrom)} bis ${tag(row.periodTo)}`,
      closingDate: tag(row.closingDate),
      status: row.status,
      statusLabel: BILLING_PERIOD_STATE_LABELS[row.status],
      undecidedTimesheets: stand.undecidedTimesheets,
      unfinishedStatements: stand.unfinishedStatements,
      mayClose: outcome.applied,
      closeObstacle: outcome.applied ? null : outcome.rejection.reason,
    })
  }
  return views
}

function refFor(row: LoadedStatement) {
  return billingStatementRef({
    tenantId: row.tenantId,
    customerTenantId: row.customer.tenantId,
    supplierTenantId: row.supplier.tenantId,
    status: row.status,
    createdById: row.createdById,
  })
}

/**
 * Sieht diese Rolle die **Kostenstelle** (3.9, 3.7)?
 *
 * Eine Feldeinschränkung, keine Objektgrenze: der Lieferant sieht die
 * Aufstellung, aber nicht, welche Kostenstelle des Kunden sie belastet. Vor dem
 * Umbau trug das die Belegseite — es gab einen Beleg, den er nie sah. Jetzt ist
 * es dieselbe Aufstellung, und die Einschränkung muss am Feld hängen.
 */
function sichtAufKostenstelle(identity: LoadedIdentity): boolean {
  return !identity.subject.grants.every(
    (zuweisung) =>
      zuweisung.roleCode === 'supplierCoordinator' || zuweisung.roleCode === 'supplierAdmin',
  )
}

function asView(
  row: LoadedStatement,
  identity: LoadedIdentity,
  crossTenant: boolean,
  findings: readonly BillingFinding[],
  evaluationDate: Date,
): BillingStatementView {
  const frist = pruefFrist(row)
  const kostenstellenSicht = sichtAufKostenstelle(identity)
  return {
    id: row.id,
    statementNumber: row.statementNumber,
    status: row.status,
    statusLabel: BILLING_STATEMENT_STATE_LABELS[row.status],
    customer: row.customer.legalName,
    supplier: row.supplier.legalName,
    agreementNumber: row.temporaryWorkAgreement.agreementNumber,
    periodNumber: row.billingPeriod.periodNumber,
    periodStatus: row.billingPeriod.status,
    issueDate: tag(row.issueDate),
    netAmount: Number(row.netAmount),
    feeRatePercent: Number(row.feeRatePercent),
    feeBase: Number(row.feeBase),
    feeAmount: Number(row.feeAmount),
    currency: row.currency,
    createdBy: `${row.createdBy.givenName} ${row.createdBy.familyName}`,
    releasedAt: row.releasedAt === null ? null : tag(row.releasedAt),
    disputeReason: row.disputeReason,
    disputeResolutionNote: row.disputeResolutionNote,
    cancellationReason: row.cancellationReason,
    cancellationOf: row.cancellationOf?.statementNumber ?? null,
    cancelledBy: row.cancellation?.statementNumber ?? null,
    reviewDeadline: frist === null ? null : tag(frist),
    withinReviewDeadline: frist === null || frist >= evaluationDate,
    timesheetNumbers: row.basedOnTimesheets.map((journal) => journal.timesheetNumber),
    replacedTimesheets: row.basedOnTimesheets
      .filter((journal) => journal.status !== 'approved')
      .map((journal) => journal.timesheetNumber),
    items: row.items.map((item) => ({
      timesheetNumber: item.timesheet.timesheetNumber,
      assignmentNumber: item.assignment.assignmentNumber,
      serviceDate: tag(item.serviceDate),
      premium: item.premiumType?.code ?? null,
      quantity: Number(item.quantity),
      unitPrice: Number(item.unitPrice),
      amount: Number(item.amount),
      costCenter: kostenstellenSicht ? item.costCenter.costCenterNumber : null,
      fromRateCard: item.rateCardItemId !== null,
    })),
    findings,
    availableTransitions: offeneUebergaenge(row, identity),
    crossTenant,
  }
}

/**
 * Die Übergänge, die die Oberfläche anbietet.
 *
 * Gefiltert wird nach Zustand, Rolle und **Recht** — nicht nach
 * Vorbedingungen: eine fehlende Vorbedingung ist behebbar, und die Seite soll
 * sagen, was fehlt, statt den Weg zu verstecken (5.4.6).
 *
 * **Eines filtert trotzdem mit**, weil keine Eingabe es heilt — dieselbe
 * Überlegung wie am Lieferantenstatus (4.6) und am Stundenjournal (4.4): das
 * **Vier-Augen-Prinzip** der Freigabe. Für `MD` prüft es schon Fußnote [30];
 * `MA` trägt in 2.2 keine Fußnote, und dort hinge der Filter sonst allein an
 * der Vorbedingung — die Seite würde dem Ersteller einen Knopf anbieten, der
 * nie trägt.
 *
 * Der Filter auf die **Belegseite** ist entfallen (*Frage 62*): es gibt keine
 * Seiten mehr, und beide Parteien dürfen dieselbe Aufstellung beanstanden.
 */
function offeneUebergaenge(
  row: LoadedStatement,
  identity: LoadedIdentity,
): readonly { readonly name: BillingStatementTransitionName; readonly label: string }[] {
  const ref = refFor(row)
  const angeboten: { name: BillingStatementTransitionName; label: string }[] = []

  for (const [name, definition] of Object.entries(BILLING_STATEMENT_MODEL.transitions) as readonly (readonly [
    BillingStatementTransitionName,
    (typeof BILLING_STATEMENT_MODEL.transitions)[BillingStatementTransitionName],
  ])[]) {
    // Keine Prüfung auf Systemübergänge: 4.5.2 führt keinen — jeder Übergang
    // an der Aufstellung ist eine Handlung mit auslösender Rolle. Das ist der
    // Unterschied zu 4.4, wo das Eröffnen der Freigabe und die Ersetzung durch
    // eine Korrekturfassung Folgen sind und keine Handlungen (4.0, Regel 10).
    const ausZustaenden: readonly string[] = definition.from
    if (!ausZustaenden.includes(row.status)) continue
    if (
      !identity.subject.grants.some((zuweisung) =>
        (definition.roles as readonly RoleCode[]).includes(zuweisung.roleCode),
      )
    ) {
      continue
    }
    if (name === 'release' && identity.user.id === row.createdById) continue
    const entscheidung = checkPermission(identity.subject, 'transition', {
      ...ref,
      targetStatus: definition.to,
    })
    if (!entscheidung.allowed) continue
    angeboten.push({ name, label: definition.label })
  }
  return angeboten
}

function tag(wert: Date): string {
  return wert.toISOString().slice(0, 10)
}

/**
 * Die Prüffrist der Aufstellung: `releasedAt` plus `billingReviewDeadlineDays`
 * (4.0). Ohne Freigabe gibt es keine Frist — sie beginnt mit ihr (4.5.2).
 *
 * Der Wert kommt aus `processDeadlineConfig` des Kunden (3.1), sonst aus der
 * Vorbelegung. **Eine Frist für beide:** die Aufstellung ist ein Datensatz, und
 * eine zweite Frist für den Lieferanten würde einen zweiten Zustand brauchen.
 * Dass der Wert vom Kunden kommt, ist dabei kein Zufall — er ist derjenige, für
 * den 3.1 einen Konfigurationssatz führt.
 */
function pruefFrist(row: {
  readonly releasedAt: Date | null
  readonly customer: { readonly processDeadlineConfig: unknown }
}): Date | null {
  if (row.releasedAt === null) return null
  const tage = prozessfrist(row.customer.processDeadlineConfig)
  const ende = new Date(row.releasedAt)
  ende.setUTCDate(ende.getUTCDate() + tage)
  return ende
}

/** Die Prüffrist dieses Kunden — Vorbelegung aus 4.0, sonst sein Wert (2.4, Regel 5). */
function prozessfrist(config: unknown): number {
  return prozessfristTage(config, 'billingReviewDeadlineDays')
}

/* ------------------------------------------------------------------ */
/* Die Befunde aus Kapitel 5 (4.7, Q38 bis Q40)                        */
/* ------------------------------------------------------------------ */

/**
 * Was die Prüfungen aus 4.7 über einen Beleg wissen müssen — **ohne** ihn zu
 * laden.
 *
 * Der Zuschnitt ist der Grund: Q38 bis Q40 gehören dem Übergang „— →
 * `created`" (4.7), und zu diesem Zeitpunkt ist der Beleg noch nicht
 * geschrieben. Eine Rechnung über die gespeicherten Positionen könnte erst
 * **nach** der Transaktion laufen — dann aber wäre die Warnung keine
 * Nebenwirkung des Übergangs mehr, sondern ein zweiter Vorgang, der auch
 * ausbleiben kann. Deshalb nimmt die Prüfung die Journale und Einsätze als
 * Kennungen entgegen: bei der Erstellung aus der Ableitung, in der Ansicht aus
 * dem geladenen Beleg.
 */
interface Belegbezug {
  readonly supplier: { readonly id: string; readonly legalName: string }
  /** Die zugrunde liegenden Stundenjournale — sie geben den Leistungszeitraum. */
  readonly timesheetIds: readonly string[]
  /** Die abgerechneten Einsätze (3.9, über die Aufstellungspositionen). */
  readonly assignmentIds: readonly string[]
}

/**
 * Die Prüfungen, die 4.7 der Anlage der Aufstellung zuordnet.
 *
 * **Q38 gilt jetzt immer.** 4.7 führte die Zeile als „→ `created` (Einkauf)":
 * die Erlaubnis ist die des Lieferanten, und auf der Verkaufsseite rechnete der
 * Vendor Manager mit dem Kunden ab. Seit dem Umbau (*Frage 62*) gibt es nur eine
 * Aufstellung, und sie betrifft **immer** einen Lieferanten — die Einschränkung
 * ist mit der Seite entfallen, nicht gelockert worden.
 *
 * Der **Prüfzeitraum** ist der Leistungszeitraum: frühester `periodFrom` bis
 * spätester `periodTo` der zugrunde liegenden Journale (5.0).
 */
async function befunde(bezug: Belegbezug): Promise<readonly BillingFinding[]> {
  const liste: BillingFinding[] = []
  const zeitraum = await leistungszeitraum(bezug.timesheetIds)
  if (zeitraum === null) return liste

  // ── Q38: P9, Erlaubnis im ganzen Leistungszeitraum ──────────────────────
  {
    const erlaubnisse = await prisma.supplierPermit.findMany({
      where: { supplierId: bezug.supplier.id },
    })
    const urkunden = await prisma.document.findMany({
      where: { supplierId: bezug.supplier.id },
    })
    const stand = erlaubnisstand({
      lieferant: bezug.supplier.legalName,
      erlaubnisse: erlaubnisse.map((erlaubnis) => ({
        id: erlaubnis.id,
        permitNumber: erlaubnis.permitNumber,
        permitType: erlaubnis.permitType,
        validFrom: erlaubnis.validFrom,
        validTo: erlaubnis.validTo,
        verificationStatus: erlaubnis.verificationStatus,
        certificateDocumentRef: erlaubnis.certificateDocumentRef,
        supersedesId: erlaubnis.supersedesId,
      })),
      urkunden: urkunden.map((dokument) => ({
        id: dokument.id,
        documentCategory: dokument.documentCategory,
        validFrom: dokument.validFrom,
        validTo: dokument.validTo,
        verificationStatus: dokument.verificationStatus,
        fileRef: dokument.fileRef,
        subjectRef: dokument.supplierId,
      })),
      stichtag: null,
      zeitraum: { von: zeitraum.von, bis: zeitraum.bis },
      unterbrechungen: [],
    })
    liste.push({
      check: 'P9',
      row: 'Q38',
      satisfied: stand.hasAcceptedValidPermit,
      // „Erbrachte Leistung wird abgerechnet; der Befund wird dokumentiert,
      // die Abrechnung nicht blockiert" (5.4.2 b, bestätigt in 5.5.5).
      effect: 'Warnung',
      adressaten: stand.adressaten,
      message: stand.meldung,
    })
  }

  // ── Q39: P4, Vergleichsentgelt für Zeiträume nach der Fälligkeit ────────
  const zeilen = await abgerechneteEinsaetze(bezug.assignmentIds)
  const entgeltbefunde: string[] = []
  const entgeltadressaten = new Set<Rollenkuerzel>()
  let entgeltErfuellt = true
  for (const einsatz of zeilen) {
    const eintraege = await prisma.comparableWageEntry.findMany({
      where: { siteId: einsatz.siteId },
    })
    const stand = entgeltstand({
      standort: einsatz.siteName,
      taetigkeit: einsatz.activityDescription,
      eintraege: eintraege.map((eintrag) => ({
        activityKey: eintrag.activityKey,
        comparableWage: Number(eintrag.comparableWage),
        wageSource: eintrag.wageSource,
        validFrom: eintrag.validFrom,
        validTo: eintrag.validTo,
        deactivatedAt: eintrag.deactivatedAt,
      })),
      einsatzwert: einsatz.comparableWage,
      abweichungBegruendet: einsatz.deviationReason !== null,
      faelligkeit: einsatz.equalPayDueDate,
      stichtag: null,
      zeitraum: { von: zeitraum.von, bis: zeitraum.bis },
    })
    if (stand.treffer) {
      entgeltErfuellt = false
      entgeltbefunde.push(`${einsatz.assignmentNumber}: ${stand.meldung}`)
      for (const rolle of stand.adressaten) entgeltadressaten.add(rolle)
    }
  }
  liste.push({
    check: 'P4',
    row: 'Q39',
    satisfied: entgeltErfuellt,
    effect: 'Warnung',
    adressaten: [...entgeltadressaten],
    message:
      entgeltbefunde.length === 0
        ? 'P4: zu jedem abgerechneten Einsatz liegt das Vergleichsentgelt vor, soweit es im ' +
          'Leistungszeitraum geschuldet ist (5.2.4).'
        : entgeltbefunde.join(' | '),
  })

  // ── Q40: P5, Plausibilität der Zuschlagsstufe ───────────────────────────
  const lieferantId = zeilen[0]?.supplierId ?? null
  const zuordnungen =
    lieferantId === null
      ? []
      : await prisma.collectiveAgreementAssignment.findMany({
          where: { supplierId: lieferantId },
        })
  const zuschlag = zuschlagsstand({
    verleiherzuordnungen: zuordnungen.map((zuordnung) => ({
      appliesToType: zuordnung.appliesToType,
      validFrom: zuordnung.validFrom,
      validTo: zuordnung.validTo,
      equalPayDeadlineMonths: zuordnung.equalPayDeadlineMonths,
      industryPremiumScheme: zuordnung.industryPremiumScheme,
    })),
    stichtag: zeitraum.bis,
    brancheBestimmbar: null,
    ueberlassungstage: zeilen[0]?.countedDurationDays ?? null,
    // Die Abweichung der Positionen von der Stufe ist erst beantwortbar, wenn
    // die Stufe bestimmbar ist — und die Stufenfolge ist Konfiguration am
    // Schema (3.3), die Kapitel 3 heute nicht führt. Ohne Stufe gibt es keine
    // Abweichung, nur eine fehlende Grundlage; die Meldung sagt das.
    positionenAbweichend: false,
  })
  liste.push({
    check: 'P5',
    row: 'Q40',
    satisfied: !zuschlag.treffer,
    // „Plausibilität der Stufe, nicht der Höhe" (5.5.5) — eine Information.
    // Sie erzeugt **keine** Benachrichtigung (5.5.2); die Adressatenliste
    // bleibt deshalb leer, statt eine zu nennen, die niemand anschreibt.
    effect: 'Information',
    adressaten: [],
    message: zuschlag.meldung,
  })

  return liste
}

/** Der Bezug einer **gespeicherten** Aufstellung (für die Ansicht). */
function belegbezug(row: LoadedStatement): Belegbezug {
  return {
    supplier: row.supplier,
    timesheetIds: row.basedOnTimesheets.map((journal) => journal.id),
    assignmentIds: [...new Set(row.items.map((position) => position.assignmentId))],
  }
}

/** Der Leistungszeitraum des Belegs (5.0): über alle zugrunde liegenden Journal. */
async function leistungszeitraum(
  timesheetIds: readonly string[],
): Promise<{ readonly von: Date; readonly bis: Date } | null> {
  if (timesheetIds.length === 0) return null
  const journal = await prisma.timesheet.findMany({
    where: { id: { in: [...timesheetIds] } },
    select: { periodFrom: true, periodTo: true },
  })
  const erster = journal[0]
  if (erster === undefined) return null
  return journal.reduce(
    (zeitraum, zeile) => ({
      von: zeile.periodFrom < zeitraum.von ? zeile.periodFrom : zeitraum.von,
      bis: zeile.periodTo > zeitraum.bis ? zeile.periodTo : zeitraum.bis,
    }),
    { von: erster.periodFrom, bis: erster.periodTo },
  )
}

/** Die Einsätze, die dieser Beleg abrechnet — Grundlage von Q39 und Q40. */
async function abgerechneteEinsaetze(assignmentIds: readonly string[]): Promise<
  readonly {
    readonly assignmentNumber: string
    readonly siteId: string
    readonly siteName: string
    readonly supplierId: string
    readonly activityDescription: string
    readonly comparableWage: number | null
    readonly deviationReason: string | null
    readonly equalPayDueDate: Date | null
    readonly countedDurationDays: number | null
  }[]
> {
  if (assignmentIds.length === 0) return []
  const einsaetze = await prisma.assignment.findMany({
    where: { id: { in: [...assignmentIds] } },
    include: { site: { select: { name: true } } },
    orderBy: { assignmentNumber: 'asc' },
  })
  return einsaetze.map((einsatz) => ({
    assignmentNumber: einsatz.assignmentNumber,
    siteId: einsatz.siteId,
    siteName: einsatz.site.name,
    supplierId: einsatz.supplierId,
    activityDescription: einsatz.activityDescription,
    comparableWage: einsatz.comparableWage === null ? null : Number(einsatz.comparableWage),
    deviationReason: einsatz.comparableWageDeviationReason,
    equalPayDueDate: einsatz.equalPayDueDate,
    countedDurationDays: einsatz.countedDurationDays,
  }))
}

/* ------------------------------------------------------------------ */
/* Abrechnungsperiode (3.9, 4.5.1)                                     */
/* ------------------------------------------------------------------ */

export interface NewBillingPeriodInput {
  readonly periodNumber: string
  readonly customerId: string | null
  readonly periodFrom: Date
  readonly periodTo: Date
  readonly closingDate: Date
}

/**
 * Öffnet eine Abrechnungsperiode (4.5.1, `— → open`).
 *
 * Die Periode entsteht **offen**; einen Entwurfszustand führt 4.5.1 nicht. Zur
 * Frage, warum das ein Übergang und keine Anlage ist, steht alles in
 * `lib/status/billingPeriod.ts` — kurz: Fußnote [33] nennt das Öffnen
 * ausdrücklich als Statusvorgang des `MD`, und die Matrix gibt ihm auf dieser
 * Zeile kein `A`.
 */
/**
 * Die **beteiligten Lieferanten** einer Periode (4.5.1): wer in ihrem Zeitraum
 * einen Einsatz bei diesem Kunden hat, dessen `LD` erwartet Zeiterfassung und
 * Abrechnung — und wird adressiert.
 *
 * Jeder erhält seine **eigene** Nachricht (2.3, Regel 2); eine gemeinsame
 * würde den Lieferanten verraten, wer sonst beim Kunden arbeitet.
 */
async function beteiligteLieferanten(periode: {
  readonly customerId: string | null
  readonly periodFrom: Date
  readonly periodTo: Date
}): Promise<readonly string[]> {
  const einsaetze = await prisma.assignment.findMany({
    where: {
      ...(periode.customerId === null ? {} : { customerId: periode.customerId }),
      plannedStartDate: { lte: periode.periodTo },
      OR: [
        { plannedEndDate: null },
        { plannedEndDate: { gte: periode.periodFrom } },
        { actualEndDate: { gte: periode.periodFrom } },
      ],
    },
    select: { supplier: { select: { tenantId: true } } },
  })
  return [...new Set(einsaetze.map((einsatz) => einsatz.supplier.tenantId))]
}

export async function openBillingPeriod(
  identity: LoadedIdentity,
  input: NewBillingPeriodInput,
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  if (input.periodNumber.trim() === '') return failure('Die Periodennummer ist Pflicht (3.9).')
  const operatorTenant = await prisma.tenant.findFirst({ where: { tenantType: 'operator' } })
  if (operatorTenant === null) return failure('Kein Vendor-Manager-Mandant vorhanden (3.11).')
  const kunde =
    input.customerId === null
      ? null
      : await prisma.customer.findUnique({ where: { id: input.customerId } })
  if (input.customerId !== null && kunde === null) return failure('Unbekannter Kunde.')

  const ueberlappend = await prisma.billingPeriod.count({
    where: {
      status: 'open',
      customerId: input.customerId,
      periodFrom: { lte: input.periodTo },
      periodTo: { gte: input.periodFrom },
    },
  })

  const ref = billingPeriodRef({
    tenantId: operatorTenant.id,
    customerTenantId: kunde?.tenantId ?? null,
    status: 'open',
  })
  const outcome = attemptTransition(BILLING_PERIOD_MODEL, 'open', {
    currentStatus: null,
    subject: identity.subject,
    resource: ref,
    facts: {
      datesComplete: true,
      rangeOrdered: input.periodTo >= input.periodFrom,
      noOverlappingOpenPeriod: ueberlappend === 0,
      undecidedTimesheets: 0,
      unfinishedStatements: 0,
      evaluationDate,
    },
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('billingPeriod', input.periodNumber, operatorTenant.id),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusTo: 'open',
        operation: 'create',
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  const lieferanten = await beteiligteLieferanten({
    customerId: input.customerId,
    periodFrom: input.periodFrom,
    periodTo: input.periodTo,
  })

  try {
    await prisma.$transaction(async (tx) => {
      const periode = await tx.billingPeriod.create({
        data: {
          tenantId: operatorTenant.id,
          periodNumber: input.periodNumber.trim(),
          customerId: input.customerId,
          periodFrom: input.periodFrom,
          periodTo: input.periodTo,
          closingDate: input.closingDate,
          status: 'open',
          openedAt: evaluationDate,
          openedById: identity.user.id,
          createdById: identity.user.id,
        },
      })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('billingPeriod', periode.id, periode.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
        }),
      )
      // 4.5.1: „Benachrichtigung an `LD` der beteiligten Lieferanten" (3.14).
      await benachrichtigeUebergang(tx, {
        objectType: 'billingPeriod',
        objectRef: periode.id,
        tenantId: periode.tenantId,
        uebergang: 'open',
        statusFrom: outcome.from,
        statusTo: outcome.to,
        bezeichnung: `Abrechnungsperiode ${periode.periodNumber}`,
        lage: { operator: operatorTenant.id, supplier: lieferanten },
        raisedAt: evaluationDate,
      })
    })
  } catch (error) {
    return asFailure(error, 'Abrechnungsperiode konnte nicht geöffnet werden')
  }
  return success(
    `${outcome.label}: ${input.periodNumber} ist offen (${outcome.specReference}). Zeiten und ` +
      'Belege dürfen jetzt entstehen (4.4, 4.5.2).',
  )
}

/** Der Stand einer Periode, soweit ihr Schluss ihn braucht (4.5.1). */
async function periodenstand(billingPeriodId: string): Promise<{
  readonly undecidedTimesheets: number
  readonly unfinishedStatements: number
}> {
  const undecidedTimesheets = await prisma.timesheet.count({
    where: { billingPeriodId, status: { in: ['recorded', 'submitted', 'inApproval'] } },
  })
  const unfinishedStatements = await prisma.billingStatement.count({
    where: { billingPeriodId, status: { in: ['created', 'inReview', 'disputed'] } },
  })
  return { undecidedTimesheets, unfinishedStatements }
}

function periodenTatsachen(
  stand: { readonly undecidedTimesheets: number; readonly unfinishedStatements: number },
  evaluationDate: Date,
): BillingPeriodFacts {
  return {
    datesComplete: true,
    rangeOrdered: true,
    noOverlappingOpenPeriod: true,
    undecidedTimesheets: stand.undecidedTimesheets,
    unfinishedStatements: stand.unfinishedStatements,
    evaluationDate,
  }
}

/**
 * Schließt eine Abrechnungsperiode (4.5.1, `open` → `closed`).
 *
 * **Endzustand**: es gibt keinen Weg zurück. Nachträgliche Zeiten laufen über
 * eine Korrekturfassung in der nächsten offenen Periode, nachträgliche Beträge
 * über Storno und Nachbeleg (4.5.1, Ausgeschlossen).
 */
export async function closeBillingPeriod(
  identity: LoadedIdentity,
  input: { readonly billingPeriodId: string },
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const periode = await prisma.billingPeriod.findUnique({
    where: { id: input.billingPeriodId },
    include: { customer: { select: { tenantId: true } } },
  })
  if (periode === null) return failure('Unbekannte Abrechnungsperiode.')

  const stand = await periodenstand(periode.id)
  const lieferanten = await beteiligteLieferanten(periode)
  const outcome = attemptTransition(BILLING_PERIOD_MODEL, 'close', {
    currentStatus: periode.status,
    subject: identity.subject,
    resource: billingPeriodRef({
      tenantId: periode.tenantId,
      customerTenantId: periode.customer?.tenantId ?? null,
      status: periode.status,
    }),
    facts: periodenTatsachen(stand, evaluationDate),
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('billingPeriod', periode.id, periode.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusFrom: periode.status,
        statusTo: 'closed',
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.billingPeriod.update({
        where: { id: periode.id },
        data: {
          status: 'closed',
          closedAt: evaluationDate,
          closedById: identity.user.id,
          updatedById: identity.user.id,
        },
      })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('billingPeriod', periode.id, periode.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
        }),
      )
      // 4.5.1: „Benachrichtigung an `KE` und `LD`" (3.14). `KE` beim Kunden,
      // `LD` je beteiligtem Lieferanten — jeder einzeln (2.3, Regel 2).
      await benachrichtigeUebergang(tx, {
        objectType: 'billingPeriod',
        objectRef: periode.id,
        tenantId: periode.tenantId,
        uebergang: 'close',
        statusFrom: outcome.from,
        statusTo: outcome.to,
        bezeichnung: `Abrechnungsperiode ${periode.periodNumber}`,
        lage: {
          operator: periode.tenantId,
          customer: periode.customer?.tenantId ?? null,
          supplier: lieferanten,
        },
        raisedAt: evaluationDate,
      })
    })
  } catch (error) {
    return asFailure(error, 'Abrechnungsperiode konnte nicht geschlossen werden')
  }
  return success(
    `${outcome.label}: ${periode.periodNumber} steht auf ` +
      `„${BILLING_PERIOD_STATE_LABELS.closed}" (${outcome.specReference}). Zu dieser Periode ` +
      'entstehen keine Journale und keine Belege mehr.',
  )
}

/* ------------------------------------------------------------------ */
/* Beleg erstellen (4.5.2, — → created)                                */
/* ------------------------------------------------------------------ */

export interface NewBillingStatementInput {
  readonly billingPeriodId: string
  /** Beide Parteien sind Pflicht: die Aufstellung gilt je Paar (3.9). */
  readonly customerId: string
  readonly supplierId: string
}

/**
 * Erstellt eine Abrechnungsaufstellung aus den genehmigten Journalen der
 * Periode (4.5.2, `— → created`).
 *
 * Die Reihenfolge ist die von 4.5.2: erst den **Vertrag** feststellen, dann die
 * Journale sammeln, dann die Positionen **ableiten**, dann den Übergang prüfen,
 * dann schreiben. Die Positionen entstehen vor der Prüfung, weil zwei
 * Vorbedingungen sie brauchen — „zu jedem Leistungstag ein Satz" und
 * „mindestens eine Position": eine Vorbedingung über ein Ergebnis, das noch
 * nicht gerechnet ist, wäre nicht prüfbar.
 *
 * **Der Vertrag kommt zuerst**, und das ist neu (*Frage 62*). Ohne im
 * Leistungszeitraum gültigen AÜV entsteht keine Aufstellung: ohne ihn fehlt der
 * Überlassung die vertragliche Grundlage (§ 12 AÜG), und eine
 * Abrechnungsgrundlage dafür zu erzeugen hieße, eine Überlassung ohne Vertrag
 * zu dokumentieren. Er bestimmt außerdem die Rundung der Stunden (3.3,
 * *Frage 48*).
 */
export async function createBillingStatement(
  identity: LoadedIdentity,
  input: NewBillingStatementInput,
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const periode = await prisma.billingPeriod.findUnique({
    where: { id: input.billingPeriodId },
  })
  if (periode === null) return failure('Unbekannte Abrechnungsperiode.')
  const operatorTenant = await prisma.tenant.findFirst({ where: { tenantType: 'operator' } })
  if (operatorTenant === null) return failure('Kein Vendor-Manager-Mandant vorhanden (3.11).')

  const kunde = await prisma.customer.findUnique({ where: { id: input.customerId } })
  const lieferant = await prisma.supplier.findUnique({ where: { id: input.supplierId } })
  if (kunde === null) return failure('Unbekannter Kunde (3.1).')
  if (lieferant === null) return failure('Unbekannter Lieferant (3.2).')

  // ── Der Überlassungsvertrag (3.3) ──────────────────────────────────────
  //
  // Gesucht wird der Vertrag dieses Paares, der den **Leistungszeitraum der
  // Periode** deckt — nicht der heute gültige: eine Aufstellung über den
  // Oktober wird im November erstellt, und abgerechnet wird der Oktober (5.0).
  // Ein abgelaufener Vertrag taugt dafür, ein erst später beginnender nicht.
  const vertraege = await prisma.temporaryWorkAgreement.findMany({
    where: {
      customerId: kunde.id,
      supplierId: lieferant.id,
      status: { in: ['active', 'expired', 'terminated'] },
    },
    orderBy: { validFrom: 'desc' },
  })
  const vertrag =
    vertraege.find(
      (eintrag) =>
        eintrag.validFrom <= periode.periodFrom &&
        (eintrag.validTo === null || eintrag.validTo >= periode.periodTo),
    ) ?? null
  if (vertrag === null) {
    return failure(
      `Zwischen ${kunde.legalName} und ${lieferant.legalName} deckt kein Überlassungsvertrag ` +
        `den Leistungszeitraum ${tag(periode.periodFrom)} bis ${tag(periode.periodTo)} (3.3). ` +
        'Ohne AÜV fehlt der Überlassung die vertragliche Grundlage (§ 12 AÜG) — eine ' +
        'Abrechnungsgrundlage dafür wäre die Dokumentation einer Überlassung ohne Vertrag.',
      'SPEC 4.5.2, — → created; 3.3',
    )
  }

  // ── Der Gebührensatz (1.2, 3.3) ────────────────────────────────────────
  //
  // Aus dem **Lieferantenvertrag** und **zum Aufstellungsdatum**: eine
  // Satzänderung darf abgeschlossene Perioden nicht rückwirkend verschieben.
  // Deshalb wird er in die Aufstellung geschrieben und nicht bei jeder Ansicht
  // neu gelesen.
  const lieferantenvertrag = await prisma.masterAgreement.findFirst({
    where: { agreementType: 'supplierAgreement', supplierId: lieferant.id, status: 'active' },
    orderBy: { validFrom: 'desc' },
  })
  const feeRatePercent =
    lieferantenvertrag?.feeRatePercent === null || lieferantenvertrag === null
      ? null
      : Number(lieferantenvertrag.feeRatePercent)
  if (feeRatePercent === null) {
    return failure(
      `Der Organisationsvertrag mit ${lieferant.legalName} nennt keinen Gebührensatz (1.2, ` +
        '3.3) — ohne ihn ist die Gebührenbemessung nicht berechenbar.',
      'SPEC 3.9, Aufstellung',
    )
  }

  const verletzungen = pruefeAbrechnungsaufstellung({
    customerId: kunde.id,
    supplierId: lieferant.id,
    temporaryWorkAgreementId: vertrag.id,
    feeRatePercent,
  })
  const erste = verletzungen[0]
  if (erste !== undefined) return failure(`${erste.feld}: ${erste.grund}`, erste.specReference)

  const ref = billingStatementRef({
    tenantId: operatorTenant.id,
    customerTenantId: kunde.tenantId,
    supplierTenantId: lieferant.tenantId,
    status: 'created',
    createdById: identity.user.id,
  })

  // Das Recht **vor** der Transaktion: ein verweigerter Versuch schreibt
  // seinen Eintrag in einer eigenen Transaktion (3.12), und die dürfte nicht
  // mit der Handlung zurückrollen.
  const decision = checkPermission(identity.subject, 'create', { ...ref, targetStatus: 'created' })
  if (!decision.allowed) {
    return verweigere(
      identity,
      decision,
      'create',
      'billingStatement',
      `${NUMBER_PREFIX} (neu)`,
      operatorTenant.id,
    )
  }

  const auswahl = await abrechenbareJournale({
    billingPeriodId: periode.id,
    customerId: kunde.id,
    supplierId: lieferant.id,
    // **Die Rundung steht im Überlassungsvertrag dieses Paares** (3.3,
    // *Frage 48*) — nicht in einer Voreinstellung des Programms.
    rundung: {
      unit: vertrag.hourRoundingUnit,
      mode: vertrag.hourRoundingMode,
      level: vertrag.hourRoundingLevel,
    },
  })
  const ableitung = aufstellungspositionen({
    zeilen: auswahl.zeilen,
    preisanlagen: auswahl.preisanlagen,
    preispositionen: auswahl.preispositionen,
    zuschlagsarten: auswahl.zuschlagsarten,
  })
  const summen = aufstellungssummen(ableitung.positionen, feeRatePercent)
  // Die Prüfungen aus 4.7 laufen auf der **Ableitung**, nicht auf der
  // gespeicherten Aufstellung: Q38 bis Q40 gehören dem Übergang „— →
  // `created`", und zu diesem Zeitpunkt gibt es sie noch nicht.
  const pruefungen = await befunde({
    supplier: lieferant,
    timesheetIds: auswahl.zeilen.map((zeile) => zeile.timesheetId),
    assignmentIds: [...new Set(ableitung.positionen.map((position) => position.assignmentId))],
  })

  // Je Periode, Kunde und Lieferant höchstens **eine** lebende Aufstellung
  // (3.9) — zwei wären zwei Rechnungsgrundlagen für dieselben Stunden.
  const doppelte = await prisma.billingStatement.count({
    where: {
      billingPeriodId: periode.id,
      customerId: kunde.id,
      supplierId: lieferant.id,
      status: { not: 'cancelled' },
    },
  })

  const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'create', {
    currentStatus: null,
    subject: identity.subject,
    resource: ref,
    facts: {
      ...LEERE_AUFSTELLUNGSTATSACHEN,
      timesheetCount: auswahl.zeilen.length,
      allTimesheetsApproved: auswahl.alleGenehmigt,
      billingPeriodStatus: periode.status,
      agreementCoversPeriod: true,
      ratesPresent: ableitung.maengel.length === 0,
      itemCount: ableitung.positionen.length,
      noLivingDuplicate: doppelte === 0,
      actingUserId: identity.user.id,
      createdById: identity.user.id,
      evaluationDate,
    },
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('billingStatement', `${NUMBER_PREFIX} (neu)`, operatorTenant.id),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusTo: 'created',
        operation: 'create',
      }),
    )
    return failure(
      `${outcome.rejection.reason}${maengelText(ableitung.maengel)}`,
      outcome.rejection.specReference,
    )
  }

  let nummer = ''
  try {
    await prisma.$transaction(async (tx) => {
      nummer = await naechsteAufstellungsnummer(tx)
      const aufstellung = await tx.billingStatement.create({
        data: {
          tenantId: operatorTenant.id,
          statementNumber: nummer,
          customerId: kunde.id,
          supplierId: lieferant.id,
          temporaryWorkAgreementId: vertrag.id,
          billingPeriodId: periode.id,
          issueDate: evaluationDate,
          netAmount: summen.netAmount,
          currency: auswahl.currency,
          feeRatePercent,
          feeBase: summen.feeBase,
          feeAmount: summen.feeAmount,
          createdById: identity.user.id,
          status: 'created',
          basedOnTimesheets: {
            connect: auswahl.zeilen.map((zeile) => ({ id: zeile.timesheetId })),
          },
        },
      })
      for (const position of ableitung.positionen) {
        await tx.billingStatementItem.create({
          data: {
            billingStatementId: aufstellung.id,
            assignmentId: position.assignmentId,
            timesheetId: position.timesheetId,
            serviceDate: position.serviceDate,
            premiumTypeId: position.premiumTypeId,
            quantity: position.quantity,
            unit: 'hour',
            unitPrice: position.unitPrice,
            amount: position.amount,
            rateCardItemId: position.rateCardItemId,
            // **Immer** gesetzt (3.9): die Kostenstelle gehört zur Position.
            // Dass der Lieferant sie nicht sieht, ist eine Feldeinschränkung
            // der Ansicht und keine Frage der Speicherung (3.7).
            costCenterId: position.costCenterId,
            createdById: identity.user.id,
          },
        })
      }
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('billingStatement', aufstellung.id, aufstellung.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
        }),
      )
      // 4.7, Q38 und Q39: die Erstellung trägt zwei **Warnungen** — die
      // Erlaubnis im Leistungszeitraum und das Vergleichsentgelt. Jede erzeugt
      // ihre eigene Benachrichtigung (3.14). Q40 ist eine Information und
      // erzeugt keine (5.5.2).
      for (const befund of warnungsbefunde(pruefungen)) {
        await benachrichtigeWarnung(tx, {
          objectType: 'billingStatement',
          objectRef: aufstellung.id,
          bezeichnung: `Abrechnungsaufstellung ${aufstellung.statementNumber}`,
          tenantId: aufstellung.tenantId,
          statusFrom: outcome.from,
          statusTo: outcome.to,
          ruleRef: befund.check,
          meldung: befund.message,
          adressaten: befund.adressaten,
          lage: {
            operator: operatorTenant.id,
            customer: kunde.tenantId,
            supplier: lieferant.tenantId,
          },
          raisedAt: evaluationDate,
        })
      }
    })
  } catch (error) {
    return asFailure(error, 'Die Abrechnungsaufstellung konnte nicht erstellt werden')
  }

  return success(
    `${outcome.label}: ${nummer} über ${summen.netAmount.toFixed(2)} ${auswahl.currency} netto ` +
      `aus ${auswahl.zeilen.length} Stundenjournal(n), ${ableitung.positionen.length} Position(en); ` +
      `Gebühr ${summen.feeAmount.toFixed(2)} ${auswahl.currency} (${feeRatePercent} %, 1.2). ` +
      `Die Prüfungen P9, P4 und P5 stehen an der Aufstellung (4.7, Q38 bis Q40).`,
  )
}

function maengelText(
  maengel: readonly {
    readonly premiumCode: string | null
    readonly timesheetNumber: string
    readonly serviceDate: Date
    readonly reason: string
  }[],
): string {
  if (maengel.length === 0) return ''
  return (
    ' Fehlende Sätze: ' +
    maengel
      .map(
        (mangel) =>
          `${mangel.timesheetNumber}, ${tag(mangel.serviceDate)}` +
          `${mangel.premiumCode === null ? ' (Grundleistung)' : ` (${mangel.premiumCode})`}: ` +
          `${mangel.reason}`,
      )
      .join(' ')
  )
}

/** Leere Tatsachen — damit jede Aufrufstelle nur setzt, was sie kennt. */
const LEERE_AUFSTELLUNGSTATSACHEN: BillingStatementFacts = {
  timesheetCount: 0,
  allTimesheetsApproved: true,
  billingPeriodStatus: 'open',
  agreementCoversPeriod: true,
  ratesPresent: true,
  itemCount: 0,
  noLivingDuplicate: true,
  amountsMatchTimesheets: true,
  actingUserId: '',
  createdById: '',
  disputeReason: null,
  withinReviewDeadline: true,
  openDispute: false,
  disputeResolutionNote: null,
  timesheetsChanged: false,
  correctionsApproved: true,
  cancellationReason: null,
  evaluationDate: new Date(0),
}

/**
 * Die nächste Aufstellungsnummer aus dem Nummernkreis (3.9).
 *
 * Dieselbe Mechanik wie bei der Protokollnummer (3.12): die Zeile wird
 * gesperrt, bis die Transaktion endet — gleichzeitige Aufstellungen warten
 * aufeinander. Eine Datenbanksequenz zählt bei einem Rollback weiter.
 *
 * **Die Lückenlosigkeit ist nicht mehr steuerlich geboten** (3.9): die
 * Aufstellung ist kein Beleg, die Rechnung schreibt der Verleiher. Eindeutig
 * muss die Nummer sein, lückenlos nicht. Die gesperrte Zeile bleibt trotzdem —
 * eine fortlaufende Nummer ohne Löcher ist in einem Prüfgespräch leichter zu
 * verfolgen, und sie kostet nichts.
 */
async function naechsteAufstellungsnummer(tx: Transaktion): Promise<string> {
  await tx.$executeRawUnsafe(
    `INSERT INTO "BillingNumberRange" ("scope", "lastNumber")
     VALUES ($1, 0) ON CONFLICT ("scope") DO NOTHING`,
    NUMBER_SCOPE,
  )
  const zeilen = await tx.$queryRawUnsafe<{ lastNumber: number }[]>(
    `SELECT "lastNumber" FROM "BillingNumberRange" WHERE "scope" = $1 FOR UPDATE`,
    NUMBER_SCOPE,
  )
  const stand = zeilen[0]
  if (stand === undefined) {
    throw new Error(`SPEC 3.9: Der Nummernkreis ${NUMBER_SCOPE} fehlt.`)
  }
  const naechste = stand.lastNumber + 1
  await tx.$executeRawUnsafe(
    `UPDATE "BillingNumberRange" SET "lastNumber" = $2 WHERE "scope" = $1`,
    NUMBER_SCOPE,
    naechste,
  )
  return `${NUMBER_PREFIX}-${String(naechste).padStart(6, '0')}`
}

/**
 * Die Journale, die auf diese Aufstellung gehören — und die Sätze, mit denen
 * sie bepreist werden.
 *
 * **Genehmigt, zur Periode, zum Paar, noch nicht abgerechnet.** Die ersten drei
 * stehen in 3.9 und 4.5.2. Die vierte folgt aus ihnen: ein Journal, das schon
 * auf einer nicht stornierten Aufstellung steht, ist abgerechnet; es erneut zu
 * berechnen wäre keine zweite Abrechnung, sondern eine falsche. Vor dem Umbau
 * (*Frage 62*) stand hier „derselben Seite", weil dasselbe Journal zweimal
 * abgerechnet wurde — einmal an den Kunden, einmal an den Lieferanten. Das war
 * das Kettenmodell; heute wird jedes Journal **einmal** abgerechnet.
 *
 * **Geladen werden die Zeitpositionen, nicht die Journalsummen.** Der Satz
 * hängt am Leistungstag (3.3), und die Tage stehen in den Zeitpositionen (3.8).
 * Mehrere Positionen desselben Tages werden zusammengefasst — die Gliederung
 * der Aufstellung ist der **Kalendertag** und nicht der Erfassungsabschnitt
 * (3.9); dieselbe Ebene, auf der nach *Frage 48* gerundet wird.
 */
/**
 * Die **Leistungstage** eines Journals (3.9) — an **einer** Stelle gerechnet.
 *
 * Zweimal gebraucht: beim Erstellen der Aufstellung und beim Abgleich an den
 * Übergängen (4.5.2). Zwei Fassungen derselben Rechnung würden irgendwann
 * auseinanderlaufen, und der Abgleich würde einen Fehler melden, den es nicht
 * gibt.
 *
 * Zwei Dinge geschehen hier: das **Vorzeichen** der Positionsart (3.8,
 * *Frage 61* — Minderzeit zieht ab) und die **Rundung je Kalendertag** (3.3,
 * *Frage 48*), falls der Überlassungsvertrag sie auf dieser Ebene vereinbart.
 */
function tageDesJournals(
  entries: readonly {
    readonly workDate: Date
    readonly hours: unknown
    readonly entryKind: string
    readonly premiums: readonly { readonly premiumTypeId: string; readonly hours: unknown }[]
  }[],
  rundung: Stundenrundung,
): readonly Leistungstag[] {
  const tage = new Map<
    number,
    { serviceDate: Date; baseHours: number; premiums: Map<string, number> }
  >()
  for (const eintrag of entries) {
    const schluessel = tagesschluessel(eintrag.workDate)
    let eintragstag = tage.get(schluessel)
    if (eintragstag === undefined) {
      eintragstag = { serviceDate: eintrag.workDate, baseHours: 0, premiums: new Map() }
      tage.set(schluessel, eintragstag)
    }
    const vorzeichen = vorzeichenDerArt(eintrag.entryKind as Positionsart)
    eintragstag.baseHours += vorzeichen * Number(eintrag.hours)
    for (const zuschlag of eintrag.premiums) {
      eintragstag.premiums.set(
        zuschlag.premiumTypeId,
        (eintragstag.premiums.get(zuschlag.premiumTypeId) ?? 0) +
          vorzeichen * Number(zuschlag.hours),
      )
    }
  }
  return [...tage.values()]
    .sort((a, b) => a.serviceDate.getTime() - b.serviceDate.getTime())
    .map((eintragstag) => ({
      serviceDate: eintragstag.serviceDate,
      baseHours: stundenDesTages(eintragstag.baseHours, rundung),
      premiumHours: [...eintragstag.premiums.entries()].map(([premiumTypeId, hours]) => ({
        premiumTypeId,
        hours: stundenDesTages(hours, rundung),
      })),
    }))
}

async function abrechenbareJournale(eingabe: {
  readonly billingPeriodId: string
  readonly customerId: string
  readonly supplierId: string
  /**
   * Die Rundung aus dem Überlassungsvertrag dieses Paares (3.3). Sie
   * entscheidet die Tagessummen — und damit die Beträge.
   */
  readonly rundung: Stundenrundung
}): Promise<{
  readonly zeilen: readonly Abrechnungszeile[]
  readonly preisanlagen: readonly Preisanlage[]
  readonly preispositionen: readonly Preisposition[]
  readonly zuschlagsarten: readonly Zuschlagsart[]
  readonly alleGenehmigt: boolean
  readonly currency: string
}> {
  const journal = await prisma.timesheet.findMany({
    where: {
      billingPeriodId: eingabe.billingPeriodId,
      status: 'approved',
      assignment: { customerId: eingabe.customerId, supplierId: eingabe.supplierId },
      // Noch nicht auf einer lebenden Aufstellung.
      billingStatements: { none: { status: { not: 'cancelled' } } },
    },
    include: {
      assignment: {
        select: {
          id: true,
          assignmentNumber: true,
          costCenterId: true,
          siteId: true,
          qualificationLevel: true,
          agreedHourlyRate: true,
        },
      },
      entries: { include: { premiums: true } },
    },
    orderBy: { timesheetNumber: 'asc' },
  })

  const zeilen: Abrechnungszeile[] = []
  for (const zeile of journal) {
    const einsatz = zeile.assignment
    zeilen.push({
      timesheetId: zeile.id,
      timesheetNumber: zeile.timesheetNumber,
      assignmentId: einsatz.id,
      assignmentNumber: einsatz.assignmentNumber,
      costCenterId: einsatz.costCenterId,
      qualificationLevel: einsatz.qualificationLevel,
      siteId: einsatz.siteId,
      agreedHourlyRate:
        einsatz.agreedHourlyRate === null ? null : Number(einsatz.agreedHourlyRate),
      // Je Kalendertag eine Zeile, mit Vorzeichen und Tagesrundung (3.8, 3.9).
      tage: tageDesJournals(zeile.entries, eingabe.rundung),
    })
  }

  // Die Preisanlagen **dieses Kunden** — alle vereinbarten, weil der
  // Leistungstag entscheidet, welche gilt (3.3). Ein Entwurf trägt keinen
  // Preis (4.8.3) und wird deshalb nicht geladen.
  const anlagen = await prisma.rateCard.findMany({
    where: {
      status: { in: ['active', 'expired'] },
      masterAgreement: { agreementType: 'customerAgreement', customerId: eingabe.customerId },
      deactivatedAt: null,
    },
    include: { items: { where: { deactivatedAt: null } } },
  })
  const arten = await prisma.premiumType.findMany({ where: { deactivatedAt: null } })

  return {
    zeilen,
    preisanlagen: anlagen.map((anlage) => ({
      id: anlage.id,
      validFrom: anlage.validFrom,
      validTo: anlage.validTo,
      currency: anlage.currency,
    })),
    preispositionen: anlagen.flatMap((anlage) =>
      anlage.items.map((eintrag) => ({
        id: eintrag.id,
        rateCardId: eintrag.rateCardId,
        itemType: eintrag.itemType,
        qualificationLevel: eintrag.qualificationLevel,
        siteId: eintrag.siteId,
        premiumTypeId: eintrag.premiumTypeId,
        hourlyRate: eintrag.hourlyRate === null ? null : Number(eintrag.hourlyRate),
        premiumValue: eintrag.premiumValue === null ? null : Number(eintrag.premiumValue),
      })),
    ),
    zuschlagsarten: arten.map((art) => ({
      id: art.id,
      code: art.code,
      calculationBase: art.calculationBase,
    })),
    // Alle geladenen Journale sind `approved` — die Tatsache steht trotzdem in
    // den Tatsachen, weil die Vorbedingung aus 4.5.2 sie nennt und eine
    // spätere Änderung der Auswahl sie nicht stillschweigend aufheben soll.
    alleGenehmigt: journal.every((zeile) => zeile.status === 'approved'),
    // Die Währung der jüngsten Anlage; im Prototyp überall `EUR` (3.3).
    currency:
      [...anlagen].sort((a, b) => b.validFrom.getTime() - a.validFrom.getTime())[0]?.currency ??
      'EUR',
  }
}

/** Kalendertag als Zahl — die Gliederung der Aufstellung ist der Tag (3.9). */
function tagesschluessel(wert: Date): number {
  return Date.UTC(wert.getUTCFullYear(), wert.getUTCMonth(), wert.getUTCDate())
}

/* ------------------------------------------------------------------ */
/* Übergänge am Beleg (4.5.2)                                          */
/* ------------------------------------------------------------------ */

export interface BillingTransitionInput {
  readonly billingStatementId: string
  readonly transition: BillingStatementTransitionName
  /** Pflicht bei der Beanstandung (3.9). */
  readonly disputeReason?: string | null
  /** Pflicht bei der Klärung (4.5.2). */
  readonly disputeResolutionNote?: string | null
  /** Pflicht beim Storno (4.5.2). */
  readonly cancellationReason?: string | null
}

/**
 * Vollzieht einen Übergang am Beleg (4.5.2).
 *
 * **Ein** Eingang für sechs Übergänge, weil sie denselben Weg gehen: Tatsachen
 * erheben, Übergang prüfen, in einer Transaktion schreiben und protokollieren.
 * Welcher Übergang zulässig ist, entscheidet das Modell und nicht diese
 * Funktion — sie führt die Fallunterscheidung nur für die **Felder**, die der
 * jeweilige Übergang setzt (3.9).
 *
 * Der **Storno** ist die Ausnahme: er erzeugt zusätzlich einen neuen Beleg
 * (3.9) und steht deshalb in `cancelBillingStatement`.
 */
/**
 * Die Mandantenlage einer Aufstellung (3.14).
 *
 * **Beide Parteien, immer** (3.9, 4.5.2): die Freigabe geht an `KE` **und**
 * `LD`, weil beide dieselbe Aufstellung sehen — der Lieferant als
 * Rechnungsvorschau, der Kunde in seiner Prüfliste. Vor dem Umbau
 * (*Frage 62*) bestimmte die Belegseite **eine** Gegenseite; mit den Seiten ist
 * diese Unterscheidung entfallen.
 *
 * Die **beanstandende** Seite steht nicht mehr fest: beide dürfen beanstanden
 * ([31], [32]). Sie kommt deshalb aus dem Vorgang und nicht aus dem Datensatz.
 */
function beleglage(
  row: {
    readonly customer: { readonly tenantId: string }
    readonly supplier: { readonly tenantId: string }
    readonly tenantId: string
  },
  beanstandendeSeite?: 'KE' | 'LD',
) {
  return {
    operator: row.tenantId,
    customer: row.customer.tenantId,
    supplier: row.supplier.tenantId,
    ...(beanstandendeSeite === undefined ? {} : { beanstandendeSeite }),
  }
}

/**
 * Wer beanstandet hat (3.14) — die Partei, an die die Klärung geht (4.5.2).
 *
 * Abgelesen wird der **Mandant** des beanstandenden Benutzers, nicht die Rolle
 * des gerade Handelnden: die Klärung vollzieht der Vendor Manager, und er ist nicht
 * die beanstandende Seite. Vor dem Umbau stand die Seite am Beleg; jetzt steht
 * sie in `disputedBy`.
 */
function beanstandendeSeiteDerAufstellung(row: {
  readonly customer: { readonly tenantId: string }
  readonly supplier: { readonly tenantId: string }
  readonly disputedBy: { readonly tenantId: string } | null
}): 'KE' | 'LD' | undefined {
  if (row.disputedBy === null) return undefined
  if (row.disputedBy.tenantId === row.customer.tenantId) return 'KE'
  if (row.disputedBy.tenantId === row.supplier.tenantId) return 'LD'
  return undefined
}

export async function transitionBillingStatement(
  identity: LoadedIdentity,
  input: BillingTransitionInput,
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const row = await prisma.billingStatement.findUnique({
    where: { id: input.billingStatementId },
    include: STATEMENT_INCLUDE,
  })
  if (row === null) return failure('Unbekannte Abrechnungsaufstellung.')

  const facts = await belegTatsachen(row, identity, input, evaluationDate)
  const definition = BILLING_STATEMENT_MODEL.transitions[input.transition]
  const outcome = attemptTransition(BILLING_STATEMENT_MODEL, input.transition, {
    currentStatus: row.status,
    subject: identity.subject,
    resource: refFor(row),
    facts,
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('billingStatement', row.id, row.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusFrom: row.status,
        statusTo: definition.to,
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.billingStatement.update({
        where: { id: row.id },
        data: {
          status: outcome.to,
          updatedById: identity.user.id,
          ...(input.transition === 'release'
            ? { releasedAt: evaluationDate, releasedById: identity.user.id }
            : {}),
          ...(input.transition === 'dispute'
            ? {
                disputeReason: input.disputeReason ?? null,
                disputedAt: evaluationDate,
                disputedById: identity.user.id,
                // Eine neue Beanstandung hebt die Klärung der vorigen auf:
                // sonst wäre die offene Beanstandung als geklärt vermerkt.
                disputeResolutionNote: null,
              }
            : {}),
          ...(input.transition === 'clarify'
            ? { disputeResolutionNote: input.disputeResolutionNote ?? null }
            : {}),
          ...(input.transition === 'confirm'
            ? { confirmedAt: evaluationDate, confirmedById: identity.user.id }
            : {}),
        },
      })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('billingStatement', row.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
          reason: input.disputeReason ?? input.disputeResolutionNote ?? null,
        }),
      )
      // 4.5.2, Spalte „Nebenwirkungen": Freigabe an die Gegenseite,
      // Beanstandung an `MD`, Klärung an die beanstandende Seite. Prüfung und
      // Bestätigung nennen keine Nachricht (3.14).
      await benachrichtigeUebergang(tx, {
        objectType: 'billingStatement',
        objectRef: row.id,
        tenantId: row.tenantId,
        uebergang: input.transition,
        statusFrom: outcome.from,
        statusTo: outcome.to,
        bezeichnung: `Abrechnungsaufstellung ${row.statementNumber}`,
        lage: beleglage(
          row,
          input.transition === 'dispute'
            ? beanstandendeSeiteDerAufstellung({
                ...row,
                disputedBy: { tenantId: identity.subject.tenantId },
              })
            : beanstandendeSeiteDerAufstellung(row),
        ),
        raisedAt: evaluationDate,
      })
    })
  } catch (error) {
    return asFailure(
      error,
      'Der Übergang an der Abrechnungsaufstellung konnte nicht gespeichert werden',
    )
  }

  return success(
    `${outcome.label}: ${row.statementNumber} steht jetzt auf ` +
      `„${BILLING_STATEMENT_STATE_LABELS[outcome.to]}" (${outcome.specReference}).` +
      (input.transition === 'release'
        ? ` Die Prüffrist läuft ${prozessfrist(row.customer.processDeadlineConfig)} Kalendertage (4.0).`
        : ''),
  )
}

/**
 * Storniert eine Aufstellung und erzeugt die **Stornoaufstellung** (4.5.2,
 * 3.9).
 *
 * „Der Storno erzeugt eine **neue** Aufstellung mit `cancellationOf`; die alte
 * bleibt" (3.9, 4.5.2). Die Stornoaufstellung trägt dieselben Positionen mit
 * **negativen** Mengen — je Leistungstag, wie das Original: so bleibt jede
 * Zeile bis zur Zeitposition nachvollziehbar (3.9), und die Summe beider ist
 * null. Die **Gebührenbemessung** wird mitgegengebucht, weil die Gebühr auf der
 * Nettosumme beruht und eine aufgehobene Grundlage keine Gebühr trägt (1.2).
 *
 * Sie entsteht unmittelbar als `cancelled` — eine Stornoaufstellung wird nicht
 * geprüft, freigegeben oder beanstandet: sie ist Grundlage für nichts, sie hebt
 * auf. Dass 4.5.2 für sie keinen Lebenslauf führt, ist deshalb kein Mangel der
 * Spezifikation.
 */
export async function cancelBillingStatement(
  identity: LoadedIdentity,
  input: { readonly billingStatementId: string; readonly cancellationReason: string | null },
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const row = await prisma.billingStatement.findUnique({
    where: { id: input.billingStatementId },
    include: STATEMENT_INCLUDE,
  })
  if (row === null) return failure('Unbekannte Abrechnungsaufstellung.')

  const facts = await belegTatsachen(
    row,
    identity,
    { billingStatementId: row.id, transition: 'cancel', cancellationReason: input.cancellationReason },
    evaluationDate,
  )
  const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'cancel', {
    currentStatus: row.status,
    subject: identity.subject,
    resource: refFor(row),
    facts,
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('billingStatement', row.id, row.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusFrom: row.status,
        statusTo: 'cancelled',
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  let stornonummer = ''
  try {
    await prisma.$transaction(async (tx) => {
      await tx.billingStatement.update({
        where: { id: row.id },
        data: {
          status: 'cancelled',
          cancelledAt: evaluationDate,
          cancelledById: identity.user.id,
          cancellationReason: input.cancellationReason,
          updatedById: identity.user.id,
        },
      })
      stornonummer = await naechsteAufstellungsnummer(tx)
      const storno = await tx.billingStatement.create({
        data: {
          tenantId: row.tenantId,
          statementNumber: stornonummer,
          customerId: row.customerId,
          supplierId: row.supplierId,
          temporaryWorkAgreementId: row.temporaryWorkAgreementId,
          billingPeriodId: row.billingPeriodId,
          issueDate: evaluationDate,
          netAmount: -Number(row.netAmount),
          currency: row.currency,
          // Derselbe Satz wie im Original — eine Gegenbuchung mit einem
          // anderen Gebührensatz würde die Gebühr nicht aufheben, sondern
          // verschieben.
          feeRatePercent: row.feeRatePercent,
          feeBase: -Number(row.feeBase),
          feeAmount: -Number(row.feeAmount),
          createdById: identity.user.id,
          status: 'cancelled',
          cancelledAt: evaluationDate,
          cancelledById: identity.user.id,
          cancellationReason: input.cancellationReason,
          cancellationOfId: row.id,
          basedOnTimesheets: {
            connect: row.basedOnTimesheets.map((journal) => ({ id: journal.id })),
          },
        },
      })
      for (const position of row.items) {
        await tx.billingStatementItem.create({
          data: {
            billingStatementId: storno.id,
            assignmentId: position.assignmentId,
            timesheetId: position.timesheetId,
            serviceDate: position.serviceDate,
            premiumTypeId: position.premiumTypeId,
            quantity: -Number(position.quantity),
            unit: position.unit,
            unitPrice: position.unitPrice,
            amount: -Number(position.amount),
            rateCardItemId: position.rateCardItemId,
            costCenterId: position.costCenterId,
            createdById: identity.user.id,
          },
        })
      }
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('billingStatement', row.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
          reason: input.cancellationReason,
        }),
      )
      await protokolliere(
        tx,
        schreibEintrag({
          decision: outcome.decision,
          operation: 'create',
          bezug: protokollbezug('billingStatement', storno.id, storno.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
          reason: input.cancellationReason,
        }),
      )
      // 4.5.2: „Benachrichtigung an beide Parteien" (3.14). Sie nennt die
      // stornierte Aufstellung, nicht den Storno: der Vorgang, von dem die
      // Parteien wissen, ist der, den sie bekommen haben. Die Spalte verlangt
      // beim Storno **keine** Begründung in der Nachricht.
      await benachrichtigeUebergang(tx, {
        objectType: 'billingStatement',
        objectRef: row.id,
        tenantId: row.tenantId,
        uebergang: 'cancel',
        statusFrom: outcome.from,
        statusTo: outcome.to,
        bezeichnung: `Abrechnungsaufstellung ${row.statementNumber}`,
        lage: beleglage(row),
        raisedAt: evaluationDate,
      })
    })
  } catch (error) {
    return asFailure(error, 'Die Aufstellung konnte nicht storniert werden')
  }

  return success(
    `${outcome.label}: ${row.statementNumber} ist storniert, die Stornoaufstellung ` +
      `${stornonummer} trägt die Gegenbuchung (${outcome.specReference}). Die Stundenjournale ` +
      'sind damit wieder abrechenbar — eine Nachaufstellung entsteht als neue Aufstellung (3.9).',
  )
}

/**
 * Die Tatsachen, die 4.5.2 in der Spalte „Vorbedingungen" nennt.
 *
 * `amountsMatchTimesheets` wird **gerechnet**, nicht angenommen: die
 * Vorbedingung der Prüfung lautet „Summen abgeleitet und mit den Journalen
 * abgeglichen", und ein Programm, das das für wahr hält, weil es die Summen
 * selbst geschrieben hat, prüft nichts. Der Abgleich läuft gegen die Journale in
 * ihrem **heutigen** Stand — also auch gegen eine Korrekturfassung, die nach
 * der Erstellung entstanden ist.
 */
async function belegTatsachen(
  row: LoadedStatement,
  identity: LoadedIdentity,
  input: BillingTransitionInput,
  evaluationDate: Date,
): Promise<BillingStatementFacts> {
  const journalIds = row.basedOnTimesheets.map((journal) => journal.id)
  const stand = await prisma.timesheet.findMany({
    where: { id: { in: journalIds } },
    include: {
      entries: { include: { premiums: true } },
      correction: { select: { status: true } },
      assignment: { select: { assignmentNumber: true } },
    },
  })
  // Der Abgleich läuft **je Leistungstag**, weil die Positionen es tun (3.9).
  // Die Preismerkmale bleiben leer: `summenStimmen` vergleicht Mengen und
  // Summen, nicht Sätze — welcher Satz richtig war, hat die Anlage entschieden
  // und steht in der Position.
  const rundung: Stundenrundung = {
    unit: row.temporaryWorkAgreement.hourRoundingUnit,
    mode: row.temporaryWorkAgreement.hourRoundingMode,
    level: row.temporaryWorkAgreement.hourRoundingLevel,
  }
  const zeilen: Abrechnungszeile[] = stand.map((journal) => {
    return {
      timesheetId: journal.id,
      timesheetNumber: journal.timesheetNumber,
      assignmentId: journal.assignmentId,
      assignmentNumber: journal.assignment.assignmentNumber,
      costCenterId: '',
      qualificationLevel: '',
      siteId: '',
      agreedHourlyRate: null,
      tage: tageDesJournals(journal.entries, rundung),
    }
  })

  const positionen: Aufstellungsposition[] = row.items.map((item) => ({
    timesheetId: item.timesheetId,
    assignmentId: item.assignmentId,
    serviceDate: item.serviceDate,
    premiumTypeId: item.premiumTypeId,
    quantity: Number(item.quantity),
    unitPrice: Number(item.unitPrice),
    amount: Number(item.amount),
    rateCardItemId: item.rateCardItemId,
    costCenterId: item.costCenterId,
  }))

  const geaendert = stand.filter((journal) => journal.status !== 'approved')
  const frist = pruefFrist(row)
  const vertrag = row.temporaryWorkAgreement

  return {
    timesheetCount: journalIds.length,
    allTimesheetsApproved: geaendert.length === 0,
    billingPeriodStatus: row.billingPeriod.status,
    // Die Vertragslage wird erneut geprüft und nicht aus der Anlage
    // übernommen: der Vertrag kann zwischen Anlage und Freigabe gekündigt
    // worden sein, und eine Aufstellung über eine Überlassung ohne Vertrag
    // soll nicht freigegeben werden (4.5.2).
    agreementCoversPeriod:
      vertrag.validFrom <= row.billingPeriod.periodFrom &&
      (vertrag.validTo === null || vertrag.validTo >= row.billingPeriod.periodTo),
    ratesPresent: true,
    itemCount: row.items.length,
    noLivingDuplicate: true,
    amountsMatchTimesheets: summenStimmen({
      positionen,
      netAmount: Number(row.netAmount),
      feeBase: Number(row.feeBase),
      feeAmount: Number(row.feeAmount),
      feeRatePercent: Number(row.feeRatePercent),
      zeilen,
    }),
    actingUserId: identity.user.id,
    createdById: row.createdById,
    disputeReason: input.disputeReason ?? null,
    withinReviewDeadline: frist === null || frist >= evaluationDate,
    openDispute: row.disputedAt !== null && row.disputeResolutionNote === null,
    disputeResolutionNote: input.disputeResolutionNote ?? null,
    timesheetsChanged: geaendert.length > 0,
    correctionsApproved: geaendert.every((journal) => journal.correction?.status === 'approved'),
    cancellationReason: input.cancellationReason ?? null,
    evaluationDate,
  }
}

/* ------------------------------------------------------------------ */
/* Auswahl für die Oberfläche                                          */
/* ------------------------------------------------------------------ */

export interface BillingOptions {
  readonly periods: readonly { readonly id: string; readonly label: string }[]
  readonly customers: readonly { readonly id: string; readonly label: string }[]
  readonly suppliers: readonly { readonly id: string; readonly label: string }[]
  readonly mayCreate: boolean
  readonly mayOpenPeriod: boolean
  /**
   * Was in der gewählten Periode überhaupt abzurechnen wäre (3.9) — je
   * **Kunde-Lieferant-Paar**, weil die Aufstellung je Paar gilt.
   */
  readonly billable: readonly {
    readonly periodNumber: string
    readonly periodId: string
    readonly customer: string
    readonly customerId: string
    readonly supplier: string
    readonly supplierId: string
    readonly timesheetCount: number
  }[]
}

export async function loadBillingOptions(identity: LoadedIdentity): Promise<BillingOptions> {
  const operatorTenant = await prisma.tenant.findFirst({ where: { tenantType: 'operator' } })
  const perioden = await prisma.billingPeriod.findMany({
    where: { status: 'open' },
    orderBy: { periodNumber: 'asc' },
  })
  const kunden = await prisma.customer.findMany({ orderBy: { customerNumber: 'asc' } })
  const lieferanten = await prisma.supplier.findMany({ orderBy: { supplierNumber: 'asc' } })

  // Geprüft wird gegen ein **Beispielpaar**: das Recht hängt an Rolle,
  // Mandant und Zuständigkeit, nicht am einzelnen Kunden. Fehlt eine der
  // beiden Seiten ganz, gibt es nichts anzulegen.
  const anlegen =
    operatorTenant === null || kunden[0] === undefined || lieferanten[0] === undefined
      ? false
      : checkPermission(identity.subject, 'create', {
          ...billingStatementRef({
            tenantId: operatorTenant.id,
            customerTenantId: kunden[0].tenantId,
            supplierTenantId: lieferanten[0].tenantId,
            status: 'created',
            createdById: identity.user.id,
          }),
          targetStatus: 'created',
        }).allowed
  const periodeOeffnen =
    operatorTenant === null
      ? false
      : checkPermission(identity.subject, 'transition', {
          ...billingPeriodRef({
            tenantId: operatorTenant.id,
            customerTenantId: null,
            status: 'open',
          }),
          targetStatus: 'open',
        }).allowed

  // Was abzurechnen ist: je offener Periode und **Paar** die Zahl der
  // genehmigten, noch nicht abgerechneten Journale. Das ist die Antwort auf die
  // Frage, die am Anfang jeder Abrechnung steht — und sie wird gezählt, nicht
  // geschätzt.
  //
  // Aufgezählt werden nicht alle Paare, sondern die, zu denen es überhaupt
  // Journale gibt: ein Kunde mit zwanzig Lieferanten und ein Dutzend Perioden
  // ergäben sonst Hunderte leere Abfragen.
  const offen: {
    periodNumber: string
    periodId: string
    customer: string
    customerId: string
    supplier: string
    supplierId: string
    timesheetCount: number
  }[] = []
  if (anlegen) {
    const kundeNachId = new Map(kunden.map((kunde) => [kunde.id, kunde]))
    const lieferantNachId = new Map(lieferanten.map((lieferant) => [lieferant.id, lieferant]))
    for (const periode of perioden) {
      const paare = await prisma.timesheet.findMany({
        where: {
          billingPeriodId: periode.id,
          status: 'approved',
          billingStatements: { none: { status: { not: 'cancelled' } } },
        },
        select: { assignment: { select: { customerId: true, supplierId: true } } },
      })
      const gesehen = new Set<string>()
      for (const eintrag of paare) {
        const schluessel = `${eintrag.assignment.customerId}|${eintrag.assignment.supplierId}`
        if (gesehen.has(schluessel)) continue
        gesehen.add(schluessel)
        const kunde = kundeNachId.get(eintrag.assignment.customerId)
        const lieferant = lieferantNachId.get(eintrag.assignment.supplierId)
        if (kunde === undefined || lieferant === undefined) continue
        const auswahl = await abrechenbareJournale({
          billingPeriodId: periode.id,
          customerId: kunde.id,
          supplierId: lieferant.id,
          // Diese Übersicht **zählt** Journale, sie rechnet keine Beträge
          // (unten wird nur `zeilen.length` gelesen). Die Vorbelegung genügt
          // deshalb; den Vertrag dieses Paares sucht erst die Anlage.
          rundung: RUNDUNG_VORBELEGT,
        })
        if (auswahl.zeilen.length === 0) continue
        offen.push({
          periodNumber: periode.periodNumber,
          periodId: periode.id,
          customer: kunde.legalName,
          customerId: kunde.id,
          supplier: lieferant.legalName,
          supplierId: lieferant.id,
          timesheetCount: auswahl.zeilen.length,
        })
      }
    }
  }

  return {
    periods: perioden.map((periode) => ({
      id: periode.id,
      label: `${periode.periodNumber} (${tag(periode.periodFrom)} bis ${tag(periode.periodTo)})`,
    })),
    customers: kunden.map((kunde) => ({ id: kunde.id, label: kunde.legalName })),
    suppliers: lieferanten.map((lieferant) => ({
      id: lieferant.id,
      label: lieferant.legalName,
    })),
    mayCreate: anlegen,
    mayOpenPeriod: periodeOeffnen,
    billable: offen,
  }
}
