/**
 * Fachdienst Zeiterfassung — SPEC **3.8** (Objekte) und **4.4** (Statusmodell),
 * dazu die Abrechnungsperiode aus 3.9, soweit 4.4 sie braucht.
 *
 * Hier laufen die fünf Querschnittszeilen zusammen, die 4.7 dem Stundenjournal
 * zuordnet: **Q33** (P1 beim Einreichen), **Q34** (P3 beim Eröffnen der
 * Freigabe), **Q35** (P1 bei der Genehmigung, Warnung mit Pflicht-Eskalation),
 * **Q36** (P4 bei der Genehmigung, **Sperre**) und **Q37** (P10
 * Unterweisungsnachweis, Warnung).
 *
 * **Der Prüfzeitraum ist `periodFrom` bis `periodTo` des Journals** — 5.0 führt
 * dafür eine eigene Zeile („Stundenjournal (alle Übergänge)"). Nicht der Tag des
 * Aufrufs: ein Journal für den Oktober wird im November genehmigt, und geprüft
 * wird der Oktober.
 *
 * **P1 und P3 werden nicht neu gerechnet, sondern gelesen.** `maxDurationEndDate`
 * und `equalPayDueDate` stehen nach 5.1.3 und 5.2.3 am Einsatz und werden dort
 * an jedem Übergang fortgeschrieben. Sie hier ein zweites Mal aus der
 * Überlassungskette zu rechnen wäre eine zweite Fassung derselben Regel — und
 * eine der beiden wäre falsch. Gerechnet wird hier nur, was das Journal selbst
 * hergibt: ob Positionen **nach** dem Fristende liegen und ob die
 * Equal-Pay-Fälligkeit **in** den Journalzeitraum fällt.
 *
 * **Jede Freigabestufe kommt aus der Konfiguration des Kunden** (3.1,
 * Entscheidung zu *Frage 5*). Fehlt sie, gilt die Vorbelegung aus 4.4:
 * Kundenseite (`KB`), dann Vendor Manager (`MD`). Das Rollenkürzel wird beim
 * Einreichen in den Freigabeschritt **kopiert** — eine spätere Änderung der
 * Konfiguration darf ein laufendes Journal nicht umhängen (3.8).
 */
import { alsNachweiszeile, entgeltstand, nachweisstand } from '../aueg/anbindung'
import { schreibEintrag } from '../audit/entry'
import { protokolliere, protokolliereGetrennt, type Transaktion } from '../audit/record'
import { ablehnungsEintrag, uebergangsEintrag } from '../audit/transitions'
import { checkPermission } from '../authz/check'
import type { RoleCode } from '../authz/roles'
import type { LoadedIdentity } from '../identity/loadSubject'
import {
  abschnittsdauerInMinuten,
  erfassungsform,
  pruefeZeitposition,
  pruefeZeitpositionen,
  vorzeichenDerArt,
  type Erfassungsform,
  type Positionsart,
} from '../masterdata/invariants'
import { prisma } from '../prisma'
import { REGELWERK } from '../aueg/regelwerk'
import type { Rollenkuerzel } from '../aueg/typen'
import { warnungsbefunde, type Vorgangslage } from '../notifications/uebergaenge'
import {
  benachrichtigeUebergang,
  benachrichtigeWarnung,
  KUERZEL_JE_ROLLE,
  rolleDesHandelnden,
} from './notifications'
import { attemptTransition, type TransitionOutcome } from '../status/machine'
import {
  TIMESHEET_MODEL,
  TIMESHEET_STATE_LABELS,
  type TimesheetFacts,
  type TimesheetState,
  type TimesheetTransitionName,
} from '../status/timesheet'
import { zuschlaegeDerPosition, type Zuschlagsart } from '../timetracking/premiums'
import {
  stundenDerPosition,
  type Stundenrundung,
} from '../timetracking/rundung'
import {
  pausenspannen,
  sollzeitDesTages,
  type Zeitmodell,
} from '../timetracking/zeitmodell'
import {
  asFailure,
  failure,
  protokollbezug,
  success,
  timeEntryRef,
  timesheetRef,
  verweigere,
  type ActionResult,
} from './common'

/* ------------------------------------------------------------------ */
/* Die Vorbelegung der Stufenfolge (4.4)                               */
/* ------------------------------------------------------------------ */

/**
 * Vorbelegung der Freigabestufen, wenn der Kunde keine eigene Folge pflegt
 * (3.1, 4.4): zuerst die **Kundenseite**, dann der **Vendor Manager**.
 *
 * Welche Kundenrolle die erste Stufe trägt, ist *offene Frage 47*. Hier steht
 * `demandOwner` (`KB`), weil die erste Stufe die **Leistung** bestätigt und
 * nicht das Budget — er hat die Person angefordert und führt sie fachlich. Die
 * zweite Stufe trägt `operatorCoordinator` (`MD`): die kaufmännische Prüfung
 * vor der Belegerstellung (4.5).
 */
export const VORBELEGTE_STUFENFOLGE: readonly RoleCode[] = ['demandOwner', 'operatorCoordinator']

/** Gehört diese Rolle der Kundenseite? Grundlage der Mindest-Kundenstufe (4.4). */
function istKundenrolle(roleCode: RoleCode): boolean {
  return roleCode === 'demandOwner' || roleCode === 'approver' || roleCode === 'procurementController'
}

/* ------------------------------------------------------------------ */
/* Laden                                                              */
/* ------------------------------------------------------------------ */

const MODELL_INCLUDE = {
  windows: { orderBy: { weekday: 'asc' } },
  breaks: { orderBy: { fromMinute: 'asc' } },
} as const

const TIMESHEET_INCLUDE = {
  assignment: {
    include: {
      customer: {
        select: {
          tenantId: true,
          id: true,
          legalName: true,
          /** Wie die Kundenstufe erfüllt wird (3.1, 4.4, *Frage 47*). */
          customerApprovalMode: true,
        },
      },
      supplier: { select: { tenantId: true, legalName: true } },
      site: { select: { id: true, name: true, safetyBriefingRequired: true } },
      candidate: { select: { pseudonym: true } },
      interruptions: true,
      documents: true,
      /** Vorbelegung der Zeitpositionen (3.7, *Frage 60*). */
      timeModel: { include: MODELL_INCLUDE },
      /** Die Rundungsvereinbarung (3.3, *Frage 48*) — sie steht im AÜV. */
      temporaryWorkAgreement: {
        select: {
          hourRoundingUnit: true,
          hourRoundingMode: true,
          hourRoundingLevel: true,
        },
      },
    },
  },
  billingPeriod: true,
  entries: {
    include: { premiums: true, timeModel: { include: MODELL_INCLUDE } },
    orderBy: { workDate: 'asc' },
  },
  approvals: { orderBy: { level: 'asc' } },
  recordedBy: { select: { givenName: true, familyName: true } },
  /** Der Journaleingang (3.8) — er trägt die Kundenstufe (*Frage 47*). */
  receipt: { include: { document: { select: { documentNumber: true } } } },
  /** Die Korrekturfassung zu diesem Journal, falls eine läuft (3.13, 4.4). */
  correction: { select: { id: true, timesheetNumber: true, status: true } },
} as const

type LoadedTimesheet = Awaited<
  ReturnType<typeof prisma.timesheet.findMany<{ include: typeof TIMESHEET_INCLUDE }>>
>[number]

/**
 * Die Mandantenlage eines Journals (3.14).
 *
 * Das Journal gehört zum Einsatz, und 4.4 adressiert beide Seiten: die
 * **offene Stufe** beim Einreichen und bei jeder weiteren Stufe (mit dem
 * **kopierten** Rollenkürzel aus dem Freigabeschritt, 3.1), die
 * **erfassende Seite** bei der Ablehnung, `MD` und `LD` bei der Genehmigung.
 */
async function journallage(
  tx: Transaktion,
  row: LoadedTimesheet,
  stichtag: Date,
  zusatz: {
    readonly offeneStufe?: Rollenkuerzel | null
  } = {},
): Promise<Vorgangslage> {
  // „Die erfassende Seite" ist die, die eingereicht hat (4.4). Gesucht wird
  // zuerst beim Lieferanten und dann beim Vendor Manager — 4.4 nennt als Einreicher
  // `AN`, `LD` und `MD`, und das Journal liegt im Mandanten des Einsatzes, also
  // beim Vendor Manager (3.7).
  const erfassendeSeite = await rolleDesHandelnden(tx, {
    userId: row.submittedById ?? row.recordedById,
    tenantId: [row.assignment.supplier.tenantId, row.tenantId],
    stichtag,
  })
  return {
    operator: row.tenantId,
    customer: row.assignment.customer.tenantId,
    supplier: row.assignment.supplier.tenantId,
    ...(erfassendeSeite === null ? {} : { erfassendeSeite }),
    ...(zusatz.offeneStufe == null ? {} : { offeneStufe: zusatz.offeneStufe }),
  }
}

/** Ein Befund aus Kapitel 5 zu diesem Journal, in Worten (4.7). */
export interface TimesheetFinding {
  readonly check: 'P1' | 'P3' | 'P4' | 'P10'
  readonly row: 'Q33' | 'Q34' | 'Q35' | 'Q36' | 'Q37'
  readonly satisfied: boolean
  /** `Sperre`, `Warnung` oder `Information` (5.5). */
  readonly effect: 'Sperre' | 'Warnung' | 'Information'
  /**
   * Adressaten des Befunds (5.5.2 Nr. 6) — wer eine **Warnung** nach 4.7
   * erfährt. Sie kommen aus der Regel oder aus der Regelwerkkonfiguration,
   * nicht aus diesem Dienst: welche Rolle ein Befund angeht, entscheidet
   * Kapitel 5.
   */
  readonly adressaten: readonly Rollenkuerzel[]
  readonly message: string
}

export interface TimeEntryView {
  readonly id: string
  readonly workDate: string
  readonly form: Erfassungsform
  /** Sollzeit, Mehrarbeit, Minderzeit oder Arbeitszeit (3.8, *Frage 61*). */
  readonly kind: Positionsart
  /** Das Zeitmodell dieser Position, wenn eines gilt (3.8, *Frage 60*). */
  readonly timeModel: string | null
  readonly startTime: string | null
  readonly endTime: string | null
  readonly breakMinutes: number | null
  readonly hours: number
  readonly premiums: readonly {
    readonly code: string
    readonly hours: number
    readonly origin: 'derived' | 'declared'
  }[]
  readonly note: string | null
  /** Beanstandungen der Invarianten aus 3.8, in Worten. */
  readonly violations: readonly string[]
}

export interface ApprovalView {
  readonly level: number
  readonly roleCode: RoleCode
  readonly side: 'customer' | 'operator'
  readonly decision: 'approved' | 'rejected' | null
  readonly decidedAt: string | null
  readonly comment: string | null
}

export interface TimesheetView {
  readonly id: string
  readonly timesheetNumber: string
  readonly status: TimesheetState
  readonly statusLabel: string
  readonly assignmentNumber: string
  /** Für die Oberfläche: die Zeitmodelle kommen je **Einsatz** (3.8). */
  readonly assignmentId: string
  readonly candidate: string
  readonly customer: string
  readonly supplier: string
  readonly period: string
  readonly periodNumber: string
  readonly periodStatus: 'open' | 'closed'
  readonly recordedBy: string
  /**
   * Der Journaleingang (3.8, *Frage 47*) — der Beleg der kundenseitigen
   * Freigabe. `null` heißt: keiner erfasst. Bei `customerApprovalMode =
   * journalReceipt` ist er Vorbedingung des Einreichens (4.4).
   */
  readonly receipt: {
    readonly receivedAt: string
    readonly senderName: string
    readonly documentNumber: string
    readonly comment: string | null
  } | null
  /** Wie die Kundenstufe dieses Kunden erfüllt wird (3.1, 4.4). */
  readonly customerApprovalMode: 'inSystem' | 'journalReceipt'
  readonly totalHours: number
  readonly totalPremiumHours: readonly { readonly code: string; readonly hours: number }[]
  readonly entries: readonly TimeEntryView[]
  readonly approvals: readonly ApprovalView[]
  readonly findings: readonly TimesheetFinding[]
  readonly availableTransitions: readonly { readonly name: TimesheetTransitionName; readonly label: string }[]
  readonly crossTenant: boolean
  readonly isCorrectionOf: string | null
  /** Zu diesem Journal läuft schon eine Korrekturfassung (3.13, 4.4). */
  readonly hasCorrection: boolean
}

/** Die Zuschlagsarten des Katalogs, in der Fassung, die die Ableitung braucht. */
async function katalog(evaluationDate: Date): Promise<readonly Zuschlagsart[]> {
  const arten = await prisma.premiumType.findMany({
    where: {
      deactivatedAt: null,
      validFrom: { lte: evaluationDate },
      OR: [{ validTo: null }, { validTo: { gte: evaluationDate } }],
    },
    orderBy: { code: 'asc' },
  })
  return arten.map((art) => ({
    id: art.id,
    code: art.code,
    derivationBasis: art.derivationBasis,
    fromMinute: art.fromMinute,
    toMinute: art.toMinute,
    weekdays: art.weekdays,
  }))
}

/**
 * Die Stundenjournale in der sichtbaren Fassung.
 *
 * Geladen werden alle und danach einzeln geprüft — dieselbe Begründung wie bei
 * den Nachweisen (3.10): die Grenze hängt an Mandant, Beauftragung und
 * Stufenzuweisung, und das steht in der Prüffunktion, nicht in einer
 * `where`-Klausel.
 */
export async function loadTimesheets(
  identity: LoadedIdentity,
  evaluationDate: Date = new Date(),
): Promise<readonly TimesheetView[]> {
  const rows = await prisma.timesheet.findMany({
    include: TIMESHEET_INCLUDE,
    orderBy: { timesheetNumber: 'asc' },
  })
  const arten = await katalog(evaluationDate)

  const views: TimesheetView[] = []
  for (const row of rows) {
    const decision = checkPermission(identity.subject, 'read', refFor(row))
    if (!decision.allowed) continue
    // Die Befunde der **Zeile**, die als Nächstes greift (4.7): beim erfassten
    // Journal Q33, beim Journal in Prüfung Q35 samt Q36 und Q37. So sagt die
    // Liste, was eine Genehmigung sperren würde, bevor jemand es versucht
    // (5.4.6).
    const zeile = row.status === 'inApproval' ? 'Q35' : row.status === 'recorded' ? 'Q33' : null
    const findings = zeile === null ? [] : await befunde(row, zeile)
    views.push(asView(row, identity, arten, decision.crossTenant, findings))
  }
  return views
}

/**
 * Rollenbezeichner (2.1) → Kürzel (2.2), für die Adressaten aus Kapitel 4.
 */
function alsKuerzel(roleCode: RoleCode | null): Rollenkuerzel | null {
  return roleCode === null ? null : KUERZEL_JE_ROLLE[roleCode]
}

/**
 * Die Benachrichtigungen zu den **Warnungen** aus 4.7: „Der Übergang findet
 * statt, erzeugt aber eine Benachrichtigung an die zuständige Rolle und einen
 * Eskalationsanlass" (5.5.2).
 *
 * Gemeldet wird **jeder** Befund, dessen Ergebnisart `Warnung` ist und der
 * nicht erfüllt ist — P1 (Q33, Q35), P3 (Q34) und P10 (Q37). Eine
 * **Information** erzeugt keine Nachricht (5.5.2), und eine **Sperre** hat den
 * Übergang verhindert; was hier ankommt, ist vollzogen.
 *
 * Die Adressaten stehen am Befund und werden hier nicht gewählt: sie kommen
 * aus der Regel (P10 aus dem Pflichtkatalog in 5.4.4) oder aus der
 * Regelwerkkonfiguration (P1 aus 5.1.6, P3 aus 5.0 und 2.4). Welche Rolle ein
 * Befund angeht, entscheidet Kapitel 5 — nicht dieser Dienst.
 */
async function warnungenMelden(
  tx: Transaktion,
  row: LoadedTimesheet,
  befundliste: readonly TimesheetFinding[],
  statusFrom: string | null,
  statusTo: string,
  raisedAt: Date,
): Promise<number> {
  let geschrieben = 0
  const lage = await journallage(tx, row, raisedAt)
  for (const befund of warnungsbefunde(befundliste)) {
    geschrieben += await benachrichtigeWarnung(tx, {
      objectType: 'timesheet',
      objectRef: row.id,
      bezeichnung: `Stundenjournal ${row.timesheetNumber}`,
      tenantId: row.tenantId,
      statusFrom,
      statusTo,
      ruleRef: befund.check,
      meldung: befund.message,
      adressaten: befund.adressaten,
      lage,
      raisedAt,
    })
  }
  return geschrieben
}

function offeneStufe(row: LoadedTimesheet): { level: number; roleCode: RoleCode } | null {
  const offen = row.approvals.find((approval) => approval.decision === null)
  return offen === undefined ? null : { level: offen.level, roleCode: offen.assignedRoleCode }
}

function refFor(row: LoadedTimesheet) {
  const stufe = offeneStufe(row)
  return timesheetRef({
    tenantId: row.tenantId,
    customerTenantId: row.assignment.customer.tenantId,
    supplierTenantId: row.assignment.supplier.tenantId,
    status: row.status,
    recordedById: row.recordedById,
    submittedById: row.submittedById,
    openApprovalRoleCode: stufe?.roleCode ?? null,
    siteId: row.assignment.siteId,
    costCenterId: row.assignment.costCenterId,
  })
}

function asView(
  row: LoadedTimesheet,
  identity: LoadedIdentity,
  arten: readonly Zuschlagsart[],
  crossTenant: boolean,
  findings: readonly TimesheetFinding[],
): TimesheetView {
  const status = row.status as TimesheetState
  const entries = row.entries.map((entry) => entryView(entry, arten))
  const zuschlagssummen = new Map<string, number>()
  for (const entry of entries) {
    for (const premium of entry.premiums) {
      zuschlagssummen.set(premium.code, (zuschlagssummen.get(premium.code) ?? 0) + premium.hours)
    }
  }

  return {
    id: row.id,
    timesheetNumber: row.timesheetNumber,
    status,
    statusLabel: TIMESHEET_STATE_LABELS[status],
    assignmentNumber: row.assignment.assignmentNumber,
    assignmentId: row.assignmentId,
    candidate: row.assignment.candidate.pseudonym,
    customer: row.assignment.customer.legalName,
    supplier: row.assignment.supplier.legalName,
    period: `${tag(row.periodFrom)} bis ${tag(row.periodTo)}`,
    periodNumber: row.billingPeriod.periodNumber,
    periodStatus: row.billingPeriod.status,
    recordedBy: `${row.recordedBy.givenName} ${row.recordedBy.familyName}`,
    receipt:
      row.receipt === null
        ? null
        : {
            receivedAt: tag(row.receipt.receivedAt),
            senderName: row.receipt.senderName,
            documentNumber: row.receipt.document.documentNumber,
            comment: row.receipt.comment,
          },
    customerApprovalMode: row.assignment.customer.customerApprovalMode,
    // **Mit Vorzeichen** (3.8, *Frage 61*): Minderzeit zieht ab. Die Zahl
    // steht neben der Sollzeit, sie ersetzt sie nicht — beide Teile bleiben
    // in der Liste sichtbar.
    totalHours: entries.reduce(
      (summe, entry) => summe + vorzeichenDerArt(entry.kind) * entry.hours,
      0,
    ),
    totalPremiumHours: [...zuschlagssummen.entries()]
      .map(([code, hours]) => ({ code, hours }))
      .sort((a, b) => a.code.localeCompare(b.code)),
    entries,
    approvals: row.approvals.map((approval) => ({
      level: approval.level,
      roleCode: approval.assignedRoleCode,
      side: istKundenrolle(approval.assignedRoleCode) ? 'customer' : 'operator',
      decision: approval.decision,
      decidedAt: approval.decidedAt === null ? null : tag(approval.decidedAt),
      comment: approval.comment,
    })),
    findings,
    availableTransitions: offeneUebergaenge(row, identity),
    crossTenant,
    isCorrectionOf: row.correctionOfId,
    hasCorrection: row.correction !== null,
  }
}

function entryView(
  entry: LoadedTimesheet['entries'][number],
  arten: readonly Zuschlagsart[],
): TimeEntryView {
  const position = {
    workDate: entry.workDate,
    startMinute: entry.startMinute,
    endMinute: entry.endMinute,
    breakMinutes: entry.breakMinutes,
    hours: Number(entry.hours),
  }
  // Gespeicherte Zuschläge **und** die Herkunft, die ihre Art hergibt: die
  // Liste zeigt, was gerechnet und was angegeben wurde (3.8).
  const gespeichert = entry.premiums.map((premium) => ({
    premiumTypeId: premium.premiumTypeId,
    hours: Number(premium.hours),
    origin: premium.origin,
  }))
  const nachCode = new Map(arten.map((art) => [art.id, art.code]))
  return {
    id: entry.id,
    workDate: tag(entry.workDate),
    form: erfassungsform(position),
    kind: entry.entryKind,
    timeModel: entry.timeModel?.name ?? null,
    startTime: entry.startMinute === null ? null : uhrzeit(entry.startMinute),
    endTime: entry.endMinute === null ? null : uhrzeit(entry.endMinute),
    breakMinutes: entry.breakMinutes,
    hours: position.hours,
    premiums: gespeichert.map((premium) => ({
      code: nachCode.get(premium.premiumTypeId) ?? premium.premiumTypeId,
      hours: premium.hours,
      origin: premium.origin,
    })),
    note: entry.note,
    violations: pruefeZeitposition(position).map(
      (verletzung) => `${verletzung.feld}: ${verletzung.grund}`,
    ),
  }
}

/**
 * Die Übergänge, die die Oberfläche anbietet.
 *
 * Gefiltert wird nach Zustand, Rolle und **Recht** — nicht nach
 * Vorbedingungen: eine fehlende Vorbedingung ist behebbar, und die Seite soll
 * sagen, was fehlt, statt den Weg zu verstecken (5.4.6). Systemübergänge
 * (`openApproval`, `markCorrected`) stehen nicht in der Liste: sie haben keine
 * auslösende Rolle (4.0, Regel 10).
 *
 * **Zwei Vorbedingungen filtern trotzdem mit**, weil keine Eingabe sie heilt —
 * dieselbe Überlegung wie beim Lieferantenstatus (4.6): die offene Stufe muss
 * der handelnden Person zugewiesen sein, und wer erfasst oder eingereicht hat,
 * entscheidet keine Stufe (2.4, Regel 5). Für `KB` und `KG` prüft das schon
 * Fußnote [29]; die Zelle des `MD` trägt in 2.2 dagegen ein `S` **ohne**
 * Fußnote — dort hinge der Filter sonst allein an der Vorbedingung, und die
 * Seite würde einen Knopf anbieten, der nie trägt.
 */
function offeneUebergaenge(
  row: LoadedTimesheet,
  identity: LoadedIdentity,
): readonly { readonly name: TimesheetTransitionName; readonly label: string }[] {
  const status = row.status as TimesheetState
  const ref = refFor(row)
  const angeboten: { name: TimesheetTransitionName; label: string }[] = []

  const stufe = offeneStufe(row)
  const eigeneRollen = identity.subject.grants.map((zuweisung) => zuweisung.roleCode)
  const entscheidetStufe =
    stufe !== null &&
    eigeneRollen.includes(stufe.roleCode) &&
    identity.user.id !== row.recordedById &&
    identity.user.id !== row.submittedById

  for (const [name, definition] of Object.entries(TIMESHEET_MODEL.transitions)) {
    if (definition.roles.length === 0) continue
    const ausZustaenden: readonly string[] = definition.from
    if (!ausZustaenden.includes(status)) continue
    const traegt = identity.subject.grants.some((zuweisung) =>
      (definition.roles as readonly RoleCode[]).includes(zuweisung.roleCode),
    )
    if (!traegt) continue
    const stufenentscheidung =
      name === 'approve' || name === 'approveStage' || name === 'reject'
    if (stufenentscheidung && !entscheidetStufe) continue
    const entscheidung = checkPermission(identity.subject, 'transition', {
      ...ref,
      targetStatus: definition.to,
    })
    if (!entscheidung.allowed) continue
    angeboten.push({ name: name as TimesheetTransitionName, label: definition.label })
  }
  return angeboten
}

function tag(wert: Date): string {
  return wert.toISOString().slice(0, 10)
}

function uhrzeit(minuten: number): string {
  const stunde = Math.floor(minuten / 60)
  const minute = minuten % 60
  return `${String(stunde).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

/* ------------------------------------------------------------------ */
/* Die Befunde aus Kapitel 5 (4.7, Q33 bis Q37)                        */
/* ------------------------------------------------------------------ */

/**
 * Die Prüfungen, die 4.7 dem jeweiligen Übergang zuordnet.
 *
 * **Der Prüfzeitraum ist der Journalzeitraum** (5.0). Gerechnet wird gegen die
 * **Ergebnisfelder** am Einsatz (`maxDurationEndDate`, `equalPayDueDate`): sie
 * stehen dort nach 5.1.3 und 5.2.3 und werden an den Übergängen des Einsatzes
 * fortgeschrieben. Eine zweite Rechnung aus der Überlassungskette wäre eine
 * zweite Fassung derselben Regel.
 */
async function befunde(
  row: LoadedTimesheet,
  qZeile: 'Q33' | 'Q34' | 'Q35',
): Promise<readonly TimesheetFinding[]> {
  const liste: TimesheetFinding[] = []
  const einsatz = row.assignment

  // ── P1 (Q33 beim Einreichen, Q35 bei der Genehmigung) ──────────────────
  if (qZeile === 'Q33' || qZeile === 'Q35') {
    const fristende = einsatz.maxDurationEndDate
    const danach =
      fristende === null
        ? []
        : row.entries.filter((entry) => entry.workDate > fristende).map((entry) => tag(entry.workDate))
    liste.push({
      check: 'P1',
      row: qZeile,
      satisfied: danach.length === 0,
      // Q35 ist nach 5.5.5 **geändert**: eine Warnung mit Pflicht-Eskalation,
      // keine Sperre. Erbrachte Zeiten werden genehmigt — gesperrt wird eine
      // Handlung, nicht eine Feststellung.
      effect: 'Warnung',
      // 5.1.6, Zeile 3 („Fristende erreicht, Einsatz läuft weiter") ist genau
      // dieser Befund; 2.4 führt für den Anlass „Warnschwelle
      // Höchstüberlassungsdauer erreicht" dieselbe Folge.
      adressaten: REGELWERK.adressatenDauerErreicht,
      message:
        fristende === null
          ? 'P1: am Einsatz steht kein Fristende der Höchstüberlassungsdauer (5.1.3) — ' +
            'nichts zu prüfen.'
          : danach.length === 0
            ? `P1: alle Zeiten liegen vor dem Fristende ${tag(fristende)} (5.1).`
            : `P1: ${danach.length} Zeitposition(en) liegen **nach** dem Fristende ` +
              `${tag(fristende)} (${danach.join(', ')}). ` +
              (qZeile === 'Q35'
                ? 'Die Genehmigung ist dadurch nicht gesperrt (5.5.5, Q35): die Zeiten sind ' +
                  'erbracht. Pflicht-Eskalation an MA.'
                : 'Q33 trägt hier eine Warnung.'),
    })
  }

  // ── P3 (Q34 beim Eröffnen der Freigabe) ───────────────────────────────
  if (qZeile === 'Q34') {
    const faelligkeit = einsatz.equalPayDueDate
    const imZeitraum =
      faelligkeit !== null && faelligkeit >= row.periodFrom && faelligkeit <= row.periodTo
    liste.push({
      check: 'P3',
      row: 'Q34',
      satisfied: !imZeitraum,
      effect: 'Warnung',
      // Zwei Listen, zwei Lagen — beide stehen in der Konfiguration mit ihrer
      // eigenen Bedingung: 5.0 nennt `adressatenEqualPayHinweis` für
      // „`equalPayNoticeDays` erreicht", 2.4 nennt die Warnung „Equal-Pay-Frist
      // erreicht, Vergleichsentgelt fehlt". Welche gilt, entscheidet der
      // Vorgang und nicht dieser Dienst: liegt das Vergleichsentgelt am
      // Einsatz, ist die Fälligkeit ein Hinweis; fehlt es, ist sie die Warnung.
      adressaten:
        einsatz.comparableWage === null
          ? REGELWERK.adressatenEqualPayWarnung
          : REGELWERK.adressatenEqualPayHinweis,
      message:
        faelligkeit === null
          ? 'P3: am Einsatz steht keine Equal-Pay-Fälligkeit (5.2.3) — nichts zu prüfen.'
          : imZeitraum
            ? `P3: die Equal-Pay-Fälligkeit ${tag(faelligkeit)} fällt in diesen Journalzeitraum ` +
              '(5.2). Ab ihr ist das Entgelt des Entleihers geschuldet.'
            : `P3: die Equal-Pay-Fälligkeit ${tag(faelligkeit)} liegt außerhalb dieses ` +
              'Journalzeitraums (5.2).',
    })
  }

  // ── P4 und P10 (Q36 und Q37 bei der Genehmigung) ──────────────────────
  if (qZeile === 'Q35') {
    const stand = await vergleichsentgeltstand(row)
    liste.push({
      check: 'P4',
      row: 'Q36',
      satisfied: stand.usable,
      // Die **einzige** Sperre an diesem Übergang (4.7, Q36).
      effect: 'Sperre',
      adressaten: stand.adressaten,
      message: stand.message,
    })

    const unterweisung = nachweisstand({
      nachweise: einsatz.documents.map(alsNachweiszeile),
      qZeile: 'Q37',
      bezugsobjekt: einsatz.id,
      stichtag: null,
      zeitraum: { von: row.periodFrom, bis: row.periodTo },
      arbeitserlaubnisErforderlich: null,
      unterweisungVerlangt: einsatz.site.safetyBriefingRequired,
    })
    liste.push({
      check: 'P10',
      row: 'Q37',
      // **Nicht** `mandatoryDocumentsPresent`: das ist die Tatsache, die eine
      // Vorbedingung liest — „nicht gesperrt" (5.4.4). Q37 trägt aber eine
      // **Warnung**, und eine Warnung ist nach 5.4.4 keine Sperre; gemessen an
      // jener Tatsache wäre dieser Befund immer erfüllt und die Zeile ohne
      // Wirkung. Erfüllt ist er, wenn der Katalog **keinen** Mangel nennt
      // (5.5.2 Nr. 2: jede Feststellung nennt das fehlende Datum).
      satisfied: unterweisung.fehlendeArten.length === 0,
      effect: 'Warnung',
      // Aus dem Pflichtkatalog in 5.4.4, je Nachweisart und Stufe — die
      // Rechnung liefert sie mit, statt dass der Dienst sie wählt.
      adressaten: unterweisung.adressaten,
      message: unterweisung.meldung,
    })
  }

  return liste
}

/**
 * P4 für den Journalzeitraum (5.2.1, 5.2.4) — die **Sperre** aus Q36.
 *
 * Gerechnet wird mit `entgeltstand()` aus `lib/aueg/anbindung.ts`, also mit
 * demselben Rechenweg, den die Gherkin-Suite prüft und den die Abrechnung
 * (4.5) für Q39 verwendet. Vorher stand hier eine eigene, mildere Lesart: ihr
 * genügte der Wert **am Einsatz**, während 4.7 und 5.2.4 vom **Eintrag des
 * Standorts** sprechen („kein verwendbarer Vergleichsentgelt-Eintrag", 5.5.5).
 * Zwei Lesarten derselben Prüfung in einem Programm wären eine zu viel — und
 * die mildere war die falsche.
 *
 * Gesperrt wird nur, wenn die Fälligkeit im Zeitraum **erreicht** ist und kein
 * verwendbarer Eintrag vorliegt. Vor der Fälligkeit ist Equal Pay nicht
 * geschuldet (5.2.2), und eine **Schätzung** ist verwendbar (3.3) — sie
 * erzeugt eine Warnung, keine Sperre.
 */
async function vergleichsentgeltstand(
  row: LoadedTimesheet,
): Promise<{
  readonly usable: boolean
  readonly adressaten: readonly Rollenkuerzel[]
  readonly message: string
}> {
  const eintraege = await prisma.comparableWageEntry.findMany({
    where: { siteId: row.assignment.siteId },
  })
  const stand = entgeltstand({
    standort: row.assignment.site.name,
    taetigkeit: row.assignment.activityDescription,
    eintraege: eintraege.map((eintrag) => ({
      activityKey: eintrag.activityKey,
      comparableWage: Number(eintrag.comparableWage),
      wageSource: eintrag.wageSource,
      validFrom: eintrag.validFrom,
      validTo: eintrag.validTo,
      deactivatedAt: eintrag.deactivatedAt,
    })),
    einsatzwert:
      row.assignment.comparableWage === null ? null : Number(row.assignment.comparableWage),
    abweichungBegruendet: row.assignment.comparableWageDeviationReason !== null,
    faelligkeit: row.assignment.equalPayDueDate,
    stichtag: null,
    zeitraum: { von: row.periodFrom, bis: row.periodTo },
  })
  return {
    usable: stand.comparableWageUsable,
    adressaten: stand.adressaten,
    // Die Meldung der Regel trägt ihr Kürzel schon (5.5.2).
    message: stand.meldung,
  }
}

/* ------------------------------------------------------------------ */
/* Tatsachen erheben (4.4)                                             */
/* ------------------------------------------------------------------ */

async function factsFor(
  row: LoadedTimesheet,
  identity: LoadedIdentity,
  evaluationDate: Date,
  teile: {
    readonly rejectionReason?: string | null
    readonly entscheideStufe?: number | null
    readonly reworkAuthorization?: TimesheetFacts['reworkAuthorization']
  } = {},
): Promise<TimesheetFacts> {
  const stufen = row.approvals
  const offen = stufen.filter((approval) => approval.decision === null)
  const stufe = teile.entscheideStufe ?? offen[0]?.level ?? null
  const positionen = row.entries.map((entry) => ({
    workDate: entry.workDate,
    startMinute: entry.startMinute,
    endMinute: entry.endMinute,
    breakMinutes: entry.breakMinutes,
    hours: Number(entry.hours),
  }))
  const invariantenVerletzt =
    positionen.some((position) => pruefeZeitposition(position).length > 0) ||
    pruefeZeitpositionen(positionen).length > 0

  const stand = await vergleichsentgeltstand(row)

  return {
    assignmentStatus: row.assignment.status as TimesheetFacts['assignmentStatus'],
    billingPeriodStatus: row.billingPeriod.status,
    // Beim Anlegen geprüft, nicht danach: hier liegt das Journal schon vor.
    timesheetExistsForPeriod: false,
    entryCount: row.entries.length,
    entriesWithinPeriod: row.entries.every(
      (entry) => entry.workDate >= row.periodFrom && entry.workDate <= row.periodTo,
    ),
    entriesOutsideInterruption: row.entries.every(
      (entry) =>
        !row.assignment.interruptions.some(
          (unterbrechung) =>
            entry.workDate >= unterbrechung.interruptionFrom &&
            (unterbrechung.interruptionTo === null ||
              entry.workDate <= unterbrechung.interruptionTo),
        ),
    ),
    entriesValid: !invariantenVerletzt,
    approvalCount: stufen.length,
    openStageRoleCode:
      stufe === null
        ? null
        : (stufen.find((approval) => approval.level === stufe)?.assignedRoleCode ?? null),
    actingRoleCodes: identity.subject.grants.map((zuweisung) => zuweisung.roleCode),
    remainingOpenStages: offen.filter((approval) => approval.level !== stufe).length,
    customerStagePresent: stufen.some((approval) => istKundenrolle(approval.assignedRoleCode)),
    anyStageRejected: stufen.some((approval) => approval.decision === 'rejected'),
    actingUserId: identity.user.id,
    recordedById: row.recordedById,
    submittedById: row.submittedById,
    rejectionReason: teile.rejectionReason ?? null,
    comparableWageUsable: stand.usable,
    reworkAuthorization: teile.reworkAuthorization ?? null,
    correctionApproved: false,
    evaluationDate,
  }
}

/* ------------------------------------------------------------------ */
/* Stundenjournal anlegen (4.4, — → recorded)                           */
/* ------------------------------------------------------------------ */

export interface NewTimesheetInput {
  readonly assignmentId: string
  readonly billingPeriodId: string
}

export async function createTimesheet(
  identity: LoadedIdentity,
  input: NewTimesheetInput,
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const einsatz = await prisma.assignment.findUnique({
    where: { id: input.assignmentId },
    include: {
      customer: { select: { tenantId: true } },
      supplier: { select: { tenantId: true } },
    },
  })
  if (einsatz === null) return failure('Unbekannter Einsatz.')
  const periode = await prisma.billingPeriod.findUnique({ where: { id: input.billingPeriodId } })
  if (periode === null) return failure('Unbekannte Abrechnungsperiode.')

  // Der Zeitraum des Journals ist der **Schnitt** aus Periode und Einsatz: ein
  // Einsatz, der mitten in der Periode beginnt, trägt keine Zeiten davor.
  const periodFrom = einsatz.actualStartDate ?? einsatz.plannedStartDate
  const von = periodFrom > periode.periodFrom ? periodFrom : periode.periodFrom
  const einsatzende = einsatz.actualEndDate ?? einsatz.plannedEndDate
  const bis =
    einsatzende !== null && einsatzende < periode.periodTo ? einsatzende : periode.periodTo
  if (bis < von) {
    return failure(
      'Der Einsatz fällt nicht in diese Abrechnungsperiode — es gibt keinen Zeitraum, für den ' +
        'Zeiten zu erfassen wären (3.8).',
    )
  }

  const vorhanden = await prisma.timesheet.count({
    where: {
      assignmentId: einsatz.id,
      billingPeriodId: periode.id,
      // Eine Korrekturfassung ist das **neue** gültige Journal; das ersetzte
      // steht auf `corrected` und hält die Regel aus 3.13 nicht auf.
      status: { not: 'corrected' },
    },
  })

  const nummer = await naechsteJournalnummer(periode.periodNumber)
  const ref = timesheetRef({
    tenantId: einsatz.tenantId,
    customerTenantId: einsatz.customer.tenantId,
    supplierTenantId: einsatz.supplier.tenantId,
    status: 'recorded',
    recordedById: identity.user.id,
    submittedById: null,
    siteId: einsatz.siteId,
    costCenterId: einsatz.costCenterId,
  })

  const outcome = attemptTransition(TIMESHEET_MODEL, 'create', {
    currentStatus: null,
    subject: identity.subject,
    resource: ref,
    facts: {
      ...LEERE_JOURNALTATSACHEN,
      assignmentStatus: einsatz.status as TimesheetFacts['assignmentStatus'],
      billingPeriodStatus: periode.status,
      timesheetExistsForPeriod: vorhanden > 0,
      actingUserId: identity.user.id,
      recordedById: identity.user.id,
      evaluationDate,
    },
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('timesheet', nummer, einsatz.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusTo: 'recorded',
        operation: 'create',
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  try {
    await prisma.$transaction(async (tx) => {
      const journal = await tx.timesheet.create({
        data: {
          tenantId: einsatz.tenantId,
          timesheetNumber: nummer,
          assignmentId: einsatz.id,
          billingPeriodId: periode.id,
          periodFrom: von,
          periodTo: bis,
          recordedById: identity.user.id,
          status: 'recorded',
          createdById: identity.user.id,
        },
      })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('timesheet', journal.id, journal.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Stundenjournal konnte nicht angelegt werden')
  }
  return success(
    `${outcome.label}: Stundenjournal ${nummer} für ${tag(von)} bis ${tag(bis)} angelegt ` +
      `(${outcome.specReference}).`,
  )
}

/** Leere Tatsachen — damit jede Aufrufstelle nur setzt, was sie kennt. */
const LEERE_JOURNALTATSACHEN: TimesheetFacts = {
  assignmentStatus: 'active',
  billingPeriodStatus: 'open',
  timesheetExistsForPeriod: false,
  entryCount: 0,
  entriesWithinPeriod: true,
  entriesOutsideInterruption: true,
  entriesValid: true,
  approvalCount: 0,
  openStageRoleCode: null,
  actingRoleCodes: [],
  remainingOpenStages: 0,
  customerStagePresent: false,
  anyStageRejected: false,
  actingUserId: '',
  recordedById: '',
  submittedById: null,
  rejectionReason: null,
  comparableWageUsable: true,
  reworkAuthorization: null,
  correctionApproved: false,
  evaluationDate: new Date(0),
}

async function naechsteJournalnummer(periodNumber: string): Promise<string> {
  const anzahl = await prisma.timesheet.count()
  return `SZ-${periodNumber}-${String(anzahl + 1).padStart(4, '0')}`
}

/* ------------------------------------------------------------------ */
/* Zeitpositionen (3.8)                                                */
/* ------------------------------------------------------------------ */

export interface NewTimeEntryInput {
  readonly timesheetId: string
  readonly workDate: Date
  /** Beide oder keines — die Erfassungsform folgt daraus (3.8, Invariante 1). */
  readonly startMinute: number | null
  readonly endMinute: number | null
  readonly breakMinutes: number | null
  /** Bei einer Tagessumme die Menge; bei einem Abschnitt wird sie gerechnet. */
  readonly hours: number | null
  readonly note: string | null
  /** Von Hand angegebene Zuschläge (`declared`, 3.8). */
  readonly declaredPremiums: readonly { readonly premiumTypeId: string; readonly hours: number }[]
  /**
   * Das Zeitmodell dieser Position (3.8, *Frage 60*). Ohne Angabe gilt die
   * Vorbelegung des Einsatzes; `null` heißt ausdrücklich **keines**.
   */
  readonly timeModelId?: string | null
  /**
   * Positionsart (3.8, *Frage 61*). Ohne Angabe wählt der Dienst: unter einem
   * Schichtmodell die **Sollzeit**, sonst `work`.
   */
  readonly entryKind?: Positionsart
}

/**
 * Legt eine Zeitposition an und leitet ihre Zuschläge ab (3.8).
 *
 * **Die Menge wird bei einem Abschnitt gerechnet, nicht übernommen.** Invariante
 * 3 verlangt, dass `hours` die Dauer ist; sie vom Aufrufer zu nehmen und dann
 * zu beanstanden wäre eine Fehlermeldung über eine Eingabe, die das Programm
 * selbst besser weiß. Bei einer **Tagessumme** ist die Menge die Eingabe — dort
 * gibt es keine Dauer.
 */
export async function addTimeEntry(
  identity: LoadedIdentity,
  input: NewTimeEntryInput,
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const row = await prisma.timesheet.findUnique({
    where: { id: input.timesheetId },
    include: TIMESHEET_INCLUDE,
  })
  if (row === null) return failure('Unbekanntes Stundenjournal.')

  const ref = timeEntryRef({
    tenantId: row.tenantId,
    customerTenantId: row.assignment.customer.tenantId,
    supplierTenantId: row.assignment.supplier.tenantId,
    timesheetStatus: row.status,
    recordedById: row.recordedById,
    siteId: row.assignment.siteId,
    costCenterId: row.assignment.costCenterId,
  })
  const decision = checkPermission(identity.subject, 'create', ref)
  if (!decision.allowed) {
    return verweigere(identity, decision, 'create', 'timeEntry', row.timesheetNumber, row.tenantId)
  }

  // Eine Position entsteht nur, solange das Journal erfasst wird (4.4,
  // „der **einzige** Zustand, in dem Zeitpositionen frei angelegt … werden").
  if (row.status !== 'recorded') {
    return failure(
      `Zeitpositionen werden nur im Zustand „erfasst" angelegt; das Journal steht auf ` +
        `„${TIMESHEET_STATE_LABELS[row.status as TimesheetState]}" (4.4).`,
      'SPEC 4.4, Zustand recorded',
    )
  }

  // **Welches Zeitmodell gilt?** (3.8, *Frage 60*) Das der Position, sonst die
  // Vorbelegung des Einsatzes. `null` ausdrücklich heißt: keines.
  const modellWahl =
    input.timeModelId === undefined ? (row.assignment.timeModelId ?? null) : input.timeModelId
  const modellzeile =
    modellWahl === null
      ? null
      : await prisma.timeModel.findUnique({
          where: { id: modellWahl },
          include: MODELL_INCLUDE,
        })
  if (modellWahl !== null && modellzeile === null) return failure('Unbekanntes Zeitmodell (3.8).')
  if (modellzeile !== null && modellzeile.siteId !== row.assignment.siteId) {
    return failure(
      `Das Zeitmodell „${modellzeile.name}" gehört zu einem anderen Standort; es gilt für den ` +
        'Einsatzort oder gar nicht (3.8).',
      'SPEC 3.8, Zeitmodell',
    )
  }
  const modell = modellzeile === null ? null : alsZeitmodell(modellzeile)
  const schicht = modell?.recordingMode === 'shiftSchedule'

  // Die Positionsart: unter einem Schichtmodell die **Sollzeit**, sonst der
  // Regelfall. Die Oberfläche kann sie überschreiben — Mehrarbeit und
  // Minderzeit sind eigene Positionen (3.8, *Frage 61*).
  const art: Positionsart = input.entryKind ?? (schicht ? 'shiftTarget' : 'work')

  // **Die Rundung steht im Überlassungsvertrag** (3.3, *Frage 48*) und wirkt
  // nur, wo minutengenau erfasst wird: unter einem Schichtmodell gibt es
  // nichts zu runden, die Zahl kommt aus dem Fenster.
  const rundung: Stundenrundung = {
    unit: row.assignment.temporaryWorkAgreement.hourRoundingUnit,
    mode: row.assignment.temporaryWorkAgreement.hourRoundingMode,
    level: row.assignment.temporaryWorkAgreement.hourRoundingLevel,
  }

  // Die **Sollzeit** ist keine Eingabe: sie kommt aus dem Fenster des Tages
  // (3.8). Fehlt das Fenster, ist der Tag kein Schichttag — und eine Sollzeit
  // von null Stunden wäre etwas anderes als keine.
  const soll =
    schicht && art === 'shiftTarget' && modell !== null ? sollzeitDesTages(modell, input.workDate) : null
  if (schicht && art === 'shiftTarget' && soll === null) {
    return failure(
      `Das Zeitmodell „${modell?.name ?? ''}" führt für diesen Wochentag kein ` +
        'Arbeitszeitfenster — an diesem Tag gibt es keine Sollzeit (3.8). Mehrarbeit wird als ' +
        'eigene Position erfasst.',
      'SPEC 3.8, Zeitmodell',
    )
  }

  const abschnitt =
    soll !== null || (input.startMinute !== null && input.endMinute !== null)
  const dauer =
    soll !== null
      ? soll.hours
      : abschnitt
        ? abschnittsdauerInMinuten({
            startMinute: input.startMinute ?? 0,
            endMinute: input.endMinute ?? 0,
            breakMinutes: input.breakMinutes,
          }) / 60
        : (input.hours ?? 0)
  // Gerundet wird nur bei minutengenauer Erfassung und nur auf der Ebene
  // `segment`; bei `calendarDay` rundet erst die Tagessumme der Abrechnung
  // (3.9). Ein Schichtmodell rundet nie.
  const stunden = !schicht && abschnitt ? stundenDerPosition(dauer, rundung) : dauer

  const position = {
    workDate: input.workDate,
    startMinute: soll?.startMinute ?? input.startMinute,
    endMinute: soll?.endMinute ?? input.endMinute,
    breakMinutes: soll?.breakMinutes ?? (abschnitt ? input.breakMinutes : null),
    hours: stunden,
    entryKind: art,
    recordingMode: modell?.recordingMode ?? null,
    // Auf der Achse des Abschnitts: eine Pause um 02:00 gehört zur
    // Nachtschicht, die um 22:00 begann (3.8).
    pausenspannen: pausenspannen(modell, input.workDate, soll?.startMinute ?? input.startMinute ?? 0),
  }

  const verletzungen = [
    ...pruefeZeitposition(position, {
      erwarteteStunden: (dauerInStunden) =>
        schicht ? dauerInStunden : stundenDerPosition(dauerInStunden, rundung),
      beschreibung: `Rundung ${rundung.unit}/${rundung.mode} je ${rundung.level}`,
    }),
    // Invariante 4 gegen die **vorhandenen** Positionen: eine Überlappung
    // entsteht erst im Zusammenspiel. Invariante 6 ebenso — eine zweite
    // Sollzeit und eine zu große Minderzeit zeigen sich erst am Tag.
    ...pruefeZeitpositionen([
      ...row.entries.map((entry) => ({
        workDate: entry.workDate,
        startMinute: entry.startMinute,
        endMinute: entry.endMinute,
        breakMinutes: entry.breakMinutes,
        hours: Number(entry.hours),
        entryKind: entry.entryKind,
      })),
      position,
    ]),
  ]
  const erste = verletzungen[0]
  if (erste !== undefined) return failure(`${erste.feld}: ${erste.grund}`, erste.specReference)

  const arten = await katalog(evaluationDate)
  const zuschlaege = zuschlaegeDerPosition(position, arten, input.declaredPremiums)

  try {
    await prisma.$transaction(async (tx) => {
      const angelegt = await tx.timeEntry.create({
        data: {
          timesheetId: row.id,
          workDate: input.workDate,
          timeModelId: modellzeile?.id ?? null,
          entryKind: art,
          startMinute: position.startMinute,
          endMinute: position.endMinute,
          breakMinutes: position.breakMinutes,
          hours: stunden,
          note: input.note,
          createdById: identity.user.id,
          premiums: {
            create: zuschlaege.map((zuschlag) => ({
              premiumTypeId: zuschlag.premiumTypeId,
              hours: zuschlag.hours,
              origin: zuschlag.origin,
              createdById: identity.user.id,
            })),
          },
        },
      })
      await protokolliere(
        tx,
        schreibEintrag({
          decision,
          operation: 'create',
          bezug: protokollbezug('timeEntry', angelegt.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Zeitposition konnte nicht angelegt werden')
  }

  const abgeleitet = zuschlaege.filter((zuschlag) => zuschlag.origin === 'derived').length
  const angegeben = zuschlaege.filter((zuschlag) => zuschlag.origin === 'declared').length
  const artText: Readonly<Record<Positionsart, string>> = {
    work: 'Arbeitszeit',
    shiftTarget: 'Sollzeit aus dem Zeitmodell',
    additionalWork: 'Mehrarbeit',
    shortTime: 'Minderzeit (zieht ab)',
  }
  const rundungstext =
    schicht || !abschnitt
      ? schicht
        ? ' Ein Schichtmodell rundet nicht — die Zahl kommt aus dem Fenster (3.8).'
        : ''
      : rundung.level === 'segment'
        ? ` Gerundet auf ${rundung.unit} (${rundung.mode}) je Abschnitt (3.3).`
        : ` Ungerundet erfasst; gerundet wird die Tagessumme der Abrechnung (${rundung.unit}, ` +
          `${rundung.mode}, je Kalendertag — 3.3, 3.9).`
  return success(
    `Zeitposition ${tag(input.workDate)} über ${stunden.toFixed(2)} Stunden angelegt ` +
      `(${artText[art]}, ${abschnitt ? 'Abschnitt' : 'Tagessumme'}, 3.8). Zuschläge: ` +
      `${abgeleitet} abgeleitet, ${angegeben} angegeben.${rundungstext}` +
      (abschnitt
        ? ''
        : ' Aus einer Tagessumme folgt kein Zuschlag nach Uhrzeit — er wäre anzugeben (3.8).'),
  )
}

/** Entfernt eine Zeitposition — nur vor der Einreichung ([44], 4.4). */
export async function removeTimeEntry(
  identity: LoadedIdentity,
  input: { readonly timeEntryId: string },
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const entry = await prisma.timeEntry.findUnique({
    where: { id: input.timeEntryId },
    include: { timesheet: { include: TIMESHEET_INCLUDE } },
  })
  if (entry === null) return failure('Unbekannte Zeitposition.')
  const row = entry.timesheet

  const ref = timeEntryRef({
    tenantId: row.tenantId,
    customerTenantId: row.assignment.customer.tenantId,
    supplierTenantId: row.assignment.supplier.tenantId,
    timesheetStatus: row.status,
    recordedById: row.recordedById,
    siteId: row.assignment.siteId,
    costCenterId: row.assignment.costCenterId,
  })
  const decision = checkPermission(identity.subject, 'delete', ref)
  if (!decision.allowed) {
    return verweigere(identity, decision, 'delete', 'timeEntry', entry.id, row.tenantId)
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.timeEntry.delete({ where: { id: entry.id } })
      await protokolliere(
        tx,
        schreibEintrag({
          decision,
          operation: 'delete',
          bezug: protokollbezug('timeEntry', entry.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Zeitposition konnte nicht entfernt werden')
  }
  return success(`Zeitposition ${tag(entry.workDate)} entfernt (3.8, Fußnote [44]).`)
}

/* ------------------------------------------------------------------ */
/* Einreichen (4.4, recorded → submitted → inApproval)                 */
/* ------------------------------------------------------------------ */

/**
 * Die Stufenfolge eines Kunden (3.1), oder die Vorbelegung aus 4.4.
 *
 * Gelesen wird sie **einmal**, beim Einreichen, und in die Freigabeschritte
 * **kopiert**: ein laufendes Journal soll nicht umhängen, wenn jemand die
 * Konfiguration ändert (3.8).
 */
async function stufenfolge(customerId: string): Promise<readonly RoleCode[]> {
  const stufen = await prisma.customerTimesheetApprovalStage.findMany({
    where: { customerId },
    orderBy: { level: 'asc' },
  })
  return stufen.length === 0 ? VORBELEGTE_STUFENFOLGE : stufen.map((stufe) => stufe.roleCode)
}

/**
 * Reicht das Journal ein und eröffnet die Freigabe — **zwei** Übergänge aus 4.4
 * (`submit` und der Systemübergang `openApproval`), in dieser Reihenfolge und
 * in einer Transaktion.
 *
 * Getrennt gehalten, weil 4.4 sie getrennt führt: das Einreichen ist die
 * Handlung der erfassenden Seite, das Eröffnen die Folge daraus (4.0, Regel
 * 10). Scheitert das Eröffnen — etwa weil die Stufenfolge keine Kundenstufe
 * trägt —, bleibt das Journal **nicht** eingereicht stehen: beides rollt
 * zurück, und die Begründung nennt den Grund.
 */
export async function submitTimesheet(
  identity: LoadedIdentity,
  input: { readonly timesheetId: string },
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const row = await prisma.timesheet.findUnique({
    where: { id: input.timesheetId },
    include: TIMESHEET_INCLUDE,
  })
  if (row === null) return failure('Unbekanntes Stundenjournal.')

  const facts = await factsFor(row, identity, evaluationDate)
  const eingereicht = attemptTransition(TIMESHEET_MODEL, 'submit', {
    currentStatus: row.status as TimesheetState,
    subject: identity.subject,
    resource: refFor(row),
    facts,
  })
  if (!eingereicht.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: eingereicht.rejection,
        bezug: protokollbezug('timesheet', row.id, row.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusFrom: row.status,
        statusTo: 'submitted',
      }),
    )
    return failure(eingereicht.rejection.reason, eingereicht.rejection.specReference)
  }

  const folge = await stufenfolge(row.assignment.customer.id)

  // **Die Kundenstufe wird nicht angeklickt, sondern belegt** (4.4, *Frage
  // 47*): führt der Kunde `journalReceipt`, ist der Eingang des gesendeten
  // Journals seine Freigabe. Ohne Eingang gibt es sie nicht — die Sperre
  // steht im Pflichtkatalog (5.4.4, `timesheetJournal`).
  const ausEingang = row.assignment.customer.customerApprovalMode === 'journalReceipt'
  if (ausEingang && row.receipt === null) {
    return failure(
      `${row.assignment.customer.legalName} führt die Kundenstufe über den **Journaleingang** ` +
        '(3.1, 4.4): der Kunde prüft die Stunden selbst und sendet das Journal. Der Eingang ist ' +
        'vor dem Einreichen zu erfassen — ohne ihn gibt es keine Kundenstufe.',
      'SPEC 4.4, Frage 47; 5.4.4',
    )
  }
  if (ausEingang && folge.every((rolle) => istKundenrolle(rolle))) {
    return failure(
      'Die Stufenfolge besteht nur aus Kundenstufen; mit dem Journaleingang entschiede der ' +
        'Eingang damit das ganze Journal. 4.4 verlangt die **Trennung zwischen Journal und ' +
        'Vendor-Manager-Stufe** (2.4, Regel 5) — mindestens eine Stufe gehört dem Vendor Manager.',
      'SPEC 4.4, Frage 47; 2.4 Regel 5',
    )
  }

  const eroeffnet = attemptTransition(TIMESHEET_MODEL, 'openApproval', {
    currentStatus: 'submitted',
    resource: refFor(row),
    facts: {
      ...facts,
      approvalCount: folge.length,
      customerStagePresent: folge.some((rolle) => istKundenrolle(rolle)),
    },
  })
  if (!eroeffnet.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: eroeffnet.rejection,
        bezug: protokollbezug('timesheet', row.id, row.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusFrom: 'submitted',
        statusTo: 'inApproval',
      }),
    )
    return failure(eroeffnet.rejection.reason, eroeffnet.rejection.specReference)
  }

  const q33 = await befunde(row, 'Q33')
  // Q34 gehört dem **Systemübergang** `submitted` → `inApproval` (4.7) und
  // wird deshalb vor der Transaktion gerechnet: seine Warnung entsteht mit
  // ihm, nicht nach ihm.
  const q34 = await befunde(row, 'Q34')

  try {
    await prisma.$transaction(async (tx) => {
      await tx.timesheet.update({
        where: { id: row.id },
        data: {
          status: 'inApproval',
          submittedAt: evaluationDate,
          submittedById: identity.user.id,
          updatedById: identity.user.id,
          // Eine frühere Ablehnung ist mit der neuen Einreichung erledigt;
          // die alten Stufen werden verworfen und neu erzeugt (4.4).
          rejectionReason: null,
        },
      })
      await tx.timesheetApproval.deleteMany({ where: { timesheetId: row.id } })
      for (const [index, roleCode] of folge.entries()) {
        // Die Kundenstufe entsteht bei `journalReceipt` **entschieden**: die
        // Entscheidung ist die des Kunden und liegt im gesendeten Journal.
        // `decidedBy` bleibt deshalb leer — niemand im System hat sie
        // getroffen —, und der Vermerk nennt Eingang, Absender und Zeitpunkt.
        const ausEingangEntschieden = ausEingang && istKundenrolle(roleCode)
        await tx.timesheetApproval.create({
          data: {
            timesheetId: row.id,
            level: index + 1,
            assignedRoleCode: roleCode,
            createdById: identity.user.id,
            ...(ausEingangEntschieden && row.receipt !== null
              ? {
                  decision: 'approved' as const,
                  decidedAt: row.receipt.receivedAt,
                  comment:
                    `Journaleingang vom ${tag(row.receipt.receivedAt)} durch ` +
                    `${row.receipt.senderName} (${row.receipt.document.documentNumber}) — ` +
                    'der Eingang ist die Freigabe (4.4, Frage 47).',
                }
              : {}),
          },
        })
      }
      for (const outcome of [eingereicht, eroeffnet]) {
        await protokolliere(
          tx,
          uebergangsEintrag({
            outcome,
            bezug: protokollbezug('timesheet', row.id, row.tenantId),
            userId: outcome === eroeffnet ? SYSTEMKENNZEICHEN : identity.user.id,
            occurredAt: evaluationDate,
          }),
        )
      }
      // 4.4: „Benachrichtigung an die Rolle der ersten Stufe" (3.14). Die
      // Stufenfolge ist in dieser Transaktion gerade entstanden; adressiert
      // wird das **kopierte** Rollenkürzel der ersten Stufe (3.1), nicht die
      // Konfiguration des Kunden — sie kann sich später ändern.
      await benachrichtigeUebergang(tx, {
        objectType: 'timesheet',
        objectRef: row.id,
        tenantId: row.tenantId,
        uebergang: 'submit',
        statusFrom: eingereicht.from,
        statusTo: eingereicht.to,
        bezeichnung: `Stundenjournal ${row.timesheetNumber}`,
        lage: await journallage(tx, row, evaluationDate, {
          offeneStufe: alsKuerzel(folge[0] ?? null),
        }),
        raisedAt: evaluationDate,
      })
      // 4.7, Q33: die Prüfung P1 trägt am Einreichen eine **Warnung**. Sie
      // erzeugt ihre eigene Nachricht (3.14) — die eine sagt, dass das Journal
      // weitergegangen ist, die andere, womit.
      await warnungenMelden(tx, row, q33, eingereicht.from, eingereicht.to, evaluationDate)
      await warnungenMelden(tx, row, q34, eroeffnet.from, eroeffnet.to, evaluationDate)
    })
  } catch (error) {
    return asFailure(error, 'Das Stundenjournal konnte nicht eingereicht werden')
  }

  return success(
    `${eingereicht.label}: ${row.timesheetNumber} steht jetzt auf ` +
      `„${TIMESHEET_STATE_LABELS.inApproval}" mit ${folge.length} Stufe(n) — ` +
      `${folge.join(', ')} (4.4). ${[...q33, ...q34].map((befund) => befund.message).join(' ')}`,
  )
}

/** Systemkennzeichen für den Eintrag zum Systemübergang (3.12, 4.0 Regel 10). */
const SYSTEMKENNZEICHEN = 'systemlauf'

/* ------------------------------------------------------------------ */
/* Freigabe entscheiden (4.4, inApproval)                              */
/* ------------------------------------------------------------------ */

export interface StageDecisionInput {
  readonly timesheetId: string
  readonly decision: 'approved' | 'rejected'
  /** Pflicht bei Ablehnung (4.4). */
  readonly rejectionReason: string | null
  readonly comment: string | null
}

/**
 * Entscheidet die **offene** Stufe (4.4).
 *
 * Welcher Übergang greift, entscheidet die Lage und nicht der Aufrufer:
 * `reject` bei Ablehnung, `approve`, wenn dies die letzte offene Stufe ist,
 * sonst `approveStage`. Deshalb gibt es diese drei als eigene Zeilen im Modell
 * — und nicht einen Übergang mit einer Verzweigung hier.
 */
export async function decideStage(
  identity: LoadedIdentity,
  input: StageDecisionInput,
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const row = await prisma.timesheet.findUnique({
    where: { id: input.timesheetId },
    include: TIMESHEET_INCLUDE,
  })
  if (row === null) return failure('Unbekanntes Stundenjournal.')

  const stufe = offeneStufe(row)
  if (stufe === null) {
    return failure(
      'An diesem Journal ist keine Stufe offen (4.4).',
      'SPEC 4.4, inApproval',
    )
  }

  const facts = await factsFor(row, identity, evaluationDate, {
    rejectionReason: input.rejectionReason,
    entscheideStufe: stufe.level,
  })
  const name: TimesheetTransitionName =
    input.decision === 'rejected'
      ? 'reject'
      : facts.remainingOpenStages === 0
        ? 'approve'
        : 'approveStage'

  const outcome = attemptTransition(TIMESHEET_MODEL, name, {
    currentStatus: row.status as TimesheetState,
    subject: identity.subject,
    resource: refFor(row),
    facts,
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('timesheet', row.id, row.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusFrom: row.status,
        statusTo: TIMESHEET_MODEL.transitions[name].to,
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  const q35 = name === 'approve' ? await befunde(row, 'Q35') : []

  // Die Stufe, die nach dieser Entscheidung offen ist — Adressat der Nachricht
  // bei `approveStage` (4.4: „Nächste Stufe wird geöffnet; Benachrichtigung an
  // deren Rolle"). Gelesen wird die **kopierte** Rolle am Freigabeschritt (3.1).
  const naechsteStufe =
    name === 'approveStage'
      ? (row.approvals.find(
          (approval) => approval.decision === null && approval.level > stufe.level,
        ) ?? null)
      : null

  // Ist dieses Journal eine **Korrekturfassung** und wird es jetzt genehmigt,
  // dann ist das ersetzte Journal damit ersetzt: `approved` → `corrected`
  // (4.4). Das ist ein **Systemübergang** — die Folge der Genehmigung, nicht
  // eine eigene Handlung (4.0, Regel 10) —, und er läuft in **derselben**
  // Transaktion: ein genehmigtes Journal neben seinem nicht ersetzten Vorgänger
  // wäre ein Verstoß gegen 3.13, der mit jedem Augenblick schwerer zu
  // reparieren ist.
  const ersetzt =
    name === 'approve' && row.correctionOfId !== null
      ? await ersetzungsUebergang(row.correctionOfId, evaluationDate)
      : null
  if (ersetzt !== null && !ersetzt.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: ersetzt.rejection,
        bezug: protokollbezug('timesheet', row.correctionOfId ?? row.id, row.tenantId),
        userId: SYSTEMKENNZEICHEN,
        occurredAt: evaluationDate,
        statusFrom: 'approved',
        statusTo: 'corrected',
      }),
    )
    return failure(ersetzt.rejection.reason, ersetzt.rejection.specReference)
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.timesheetApproval.update({
        where: { timesheetId_level: { timesheetId: row.id, level: stufe.level } },
        data: {
          decision: input.decision,
          decidedAt: evaluationDate,
          decidedById: identity.user.id,
          comment: input.comment,
          // Vertretungsvermerk (2.4, Regel 6): die Entscheidung der
          // Prüffunktion weiß, ob in Vertretung gehandelt wurde.
          delegationId:
            outcome.decision?.allowed === true
              ? (outcome.decision.delegationNote?.delegationId ?? null)
              : null,
          updatedById: identity.user.id,
        },
      })
      await tx.timesheet.update({
        where: { id: row.id },
        data: {
          status: outcome.to,
          updatedById: identity.user.id,
          ...(name === 'approve'
            ? { approvedAt: evaluationDate, approvedById: identity.user.id }
            : {}),
          ...(name === 'reject' ? { rejectionReason: input.rejectionReason } : {}),
        },
      })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('timesheet', row.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
          reason: name === 'reject' ? input.rejectionReason : input.comment,
        }),
      )
      // 4.4: die nächste Stufe erfährt es (`approveStage`), die Genehmigung
      // geht an `MD` und `LD`, die Ablehnung an die erfassende Seite — mit
      // Begründung (3.14).
      await benachrichtigeUebergang(tx, {
        objectType: 'timesheet',
        objectRef: row.id,
        tenantId: row.tenantId,
        uebergang: name,
        statusFrom: outcome.from,
        statusTo: outcome.to,
        bezeichnung: `Stundenjournal ${row.timesheetNumber}`,
        begruendung: name === 'reject' ? input.rejectionReason : null,
        lage: await journallage(tx, row, evaluationDate, {
          offeneStufe: alsKuerzel(naechsteStufe?.assignedRoleCode ?? null),
        }),
        raisedAt: evaluationDate,
      })
      // 4.7, Q35: P1 und P10 tragen bei der Genehmigung eine Warnung; die
      // Sperre aus Q36 hat den Übergang entweder verhindert oder nicht.
      await warnungenMelden(tx, row, q35, outcome.from, outcome.to, evaluationDate)
      if (ersetzt !== null && ersetzt.applied && row.correctionOfId !== null) {
        await tx.timesheet.update({
          where: { id: row.correctionOfId },
          data: { status: 'corrected' },
        })
        await protokolliere(
          tx,
          uebergangsEintrag({
            outcome: ersetzt,
            bezug: protokollbezug('timesheet', row.correctionOfId, row.tenantId),
            userId: SYSTEMKENNZEICHEN,
            occurredAt: evaluationDate,
            reason: `Ersetzt durch die Korrekturfassung ${row.timesheetNumber} (4.4).`,
          }),
        )
        // 4.4: „Benachrichtigung an `KE` bzw. `LD`" — die Aufstellungspositionen auf
        // beiden Seiten sind zu stornieren und neu zu erstellen (4.5.2).
        await benachrichtigeUebergang(tx, {
          objectType: 'timesheet',
          objectRef: row.correctionOfId,
          tenantId: row.tenantId,
          uebergang: 'markCorrected',
          statusFrom: 'approved',
          statusTo: 'corrected',
          bezeichnung: `Stundenjournal ${row.timesheetNumber}`,
          lage: await journallage(tx, row, evaluationDate),
          raisedAt: evaluationDate,
        })
      }
    })
  } catch (error) {
    return asFailure(error, 'Die Entscheidung über das Stundenjournal konnte nicht gespeichert werden')
  }

  const warnungen = q35
    .filter((befund) => !befund.satisfied)
    .map((befund) => befund.message)
    .join(' ')
  return success(
    `${outcome.label} (Stufe ${stufe.level}, ${stufe.roleCode}): ${row.timesheetNumber} steht ` +
      `jetzt auf „${TIMESHEET_STATE_LABELS[outcome.to]}" (${outcome.specReference}).` +
      (ersetzt !== null && ersetzt.applied
        ? ' Das ersetzte Journal steht jetzt auf „korrigiert" (4.4); ein Beleg über die alten ' +
          'Zeiten ist zu stornieren (4.5.2).'
        : '') +
      (warnungen === '' ? '' : ` ${warnungen}`),
  )
}

/**
 * Der Systemübergang `approved` → `corrected` am **ersetzten** Journal (4.4).
 *
 * Er wird ohne Subjekt angefordert: 4.4 nennt für ihn keine auslösende Rolle,
 * und `attemptTransition` weist einen Systemübergang mit Benutzer
 * ausdrücklich zurück (4.0, Regel 10).
 */
async function ersetzungsUebergang(
  timesheetId: string,
  evaluationDate: Date,
): Promise<TransitionOutcome<TimesheetState>> {
  const row = await prisma.timesheet.findUnique({
    where: { id: timesheetId },
    include: TIMESHEET_INCLUDE,
  })
  if (row === null) {
    return {
      applied: false,
      rejection: {
        kind: 'precondition',
        reason: 'Das ersetzte Stundenjournal ist nicht auffindbar (4.4).',
        specReference: 'SPEC 4.4, approved → corrected',
      },
    }
  }
  return attemptTransition(TIMESHEET_MODEL, 'markCorrected', {
    currentStatus: row.status as TimesheetState,
    resource: refFor(row),
    facts: { ...LEERE_JOURNALTATSACHEN, correctionApproved: true, evaluationDate },
  })
}

/**
 * Legt eine **Korrekturfassung** zu einem genehmigten Journal an (4.4, [28]).
 *
 * Der einzige Weg, genehmigte Zeiten zu ändern: „Nachträgliche Änderungen
 * laufen ausschließlich über eine Korrekturfassung" (4.4, Ausgeschlossen). Die
 * Fassung entsteht als **neuer** Vorgang in `recorded` — für den gilt `A` und
 * nicht `Ä` ([28]) — und durchläuft denselben Lebenslauf: erfassen,
 * einreichen, freigeben. Erst mit **ihrer** Genehmigung wird der ersetzte
 * Journal `corrected`.
 *
 * **Die Eindeutigkeit aus 3.13 bleibt gewahrt.** „Genau ein Journal je Einsatz
 * und Abrechnungsperiode; Korrekturen laufen über eine Korrekturfassung, nicht
 * über ein zweites Journal." Gezählt werden deshalb die gültigen Journale
 * **ohne** das, das ersetzt werden soll: solange die Fassung läuft, steht sie
 * an seiner Stelle, nicht neben ihm.
 *
 * **Die Periode muss offen sein.** In einer geschlossenen Periode entsteht
 * keine Korrektur (4.5.1, Ausgeschlossen); nachträgliche Zeiten gehören dann
 * in die nächste offene Periode.
 */
export async function createCorrectionTimesheet(
  identity: LoadedIdentity,
  input: { readonly timesheetId: string; readonly reason: string | null },
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const original = await prisma.timesheet.findUnique({
    where: { id: input.timesheetId },
    include: TIMESHEET_INCLUDE,
  })
  if (original === null) return failure('Unbekanntes Stundenjournal.')
  if (original.status !== 'approved') {
    return failure(
      'Eine Korrekturfassung entsteht nur zu einem **genehmigten** Journals; vorher wird der ' +
        'Journal selbst geändert (4.4, Fußnote [28]).',
      'SPEC 4.4, approved → corrected',
    )
  }
  if (input.reason === null || input.reason.trim() === '') {
    return failure(
      'Die Korrektur trägt eine Begründung (Fußnote [28], 3.12).',
      'SPEC 2.2, Fußnote [28]',
    )
  }
  const vorhandeneFassung = await prisma.timesheet.count({
    where: { correctionOfId: original.id },
  })
  if (vorhandeneFassung > 0) {
    return failure(
      'Zu diesem Journal läuft schon eine Korrekturfassung (3.13) — sie ist zu Ende zu führen, ' +
        'statt eine zweite anzulegen.',
      'SPEC 3.13',
    )
  }

  const andereGueltige = await prisma.timesheet.count({
    where: {
      assignmentId: original.assignmentId,
      billingPeriodId: original.billingPeriodId,
      status: { not: 'corrected' },
      id: { not: original.id },
    },
  })

  const nummer = await naechsteJournalnummer(original.billingPeriod.periodNumber)
  const ref = timesheetRef({
    tenantId: original.tenantId,
    customerTenantId: original.assignment.customer.tenantId,
    supplierTenantId: original.assignment.supplier.tenantId,
    status: 'recorded',
    recordedById: identity.user.id,
    submittedById: null,
    siteId: original.assignment.siteId,
    costCenterId: original.assignment.costCenterId,
  })
  const outcome = attemptTransition(TIMESHEET_MODEL, 'create', {
    currentStatus: null,
    subject: identity.subject,
    resource: ref,
    facts: {
      ...LEERE_JOURNALTATSACHEN,
      assignmentStatus: original.assignment.status as TimesheetFacts['assignmentStatus'],
      billingPeriodStatus: original.billingPeriod.status,
      timesheetExistsForPeriod: andereGueltige > 0,
      actingUserId: identity.user.id,
      recordedById: identity.user.id,
      evaluationDate,
    },
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('timesheet', nummer, original.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusTo: 'recorded',
        operation: 'create',
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  try {
    await prisma.$transaction(async (tx) => {
      const fassung = await tx.timesheet.create({
        data: {
          tenantId: original.tenantId,
          timesheetNumber: nummer,
          assignmentId: original.assignmentId,
          billingPeriodId: original.billingPeriodId,
          periodFrom: original.periodFrom,
          periodTo: original.periodTo,
          recordedById: identity.user.id,
          status: 'recorded',
          correctionOfId: original.id,
          createdById: identity.user.id,
        },
      })
      // Die Positionen des ersetzten Journals werden **übernommen**: eine
      // Korrektur ändert einzelne Zeiten, sie beginnt nicht bei null. Was zu
      // ändern ist, ändert die erfassende Seite danach (3.8).
      for (const eintrag of original.entries) {
        await tx.timeEntry.create({
          data: {
            timesheetId: fassung.id,
            workDate: eintrag.workDate,
            // Zeitmodell und Positionsart gehören zur Position (3.8): eine
            // Korrektur ändert Zeiten, nicht die Grundlage, auf der sie
            // entstanden sind.
            timeModelId: eintrag.timeModelId,
            entryKind: eintrag.entryKind,
            startMinute: eintrag.startMinute,
            endMinute: eintrag.endMinute,
            breakMinutes: eintrag.breakMinutes,
            hours: eintrag.hours,
            note: eintrag.note,
            costCenterId: eintrag.costCenterId,
            correctedFromId: eintrag.id,
            correctionReason: input.reason,
            createdById: identity.user.id,
            premiums: {
              create: eintrag.premiums.map((zuschlag) => ({
                premiumTypeId: zuschlag.premiumTypeId,
                hours: zuschlag.hours,
                origin: zuschlag.origin,
                createdById: identity.user.id,
              })),
            },
          },
        })
      }
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('timesheet', fassung.id, fassung.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
          reason: input.reason,
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Die Korrekturfassung konnte nicht angelegt werden')
  }
  return success(
    `Korrekturfassung ${nummer} zu ${original.timesheetNumber} angelegt (4.4, Fußnote [28]). ` +
      'Die Positionen sind übernommen; das ersetzte Journal bleibt genehmigt, bis die Fassung ' +
      'genehmigt ist.',
  )
}

/**
 * Die beiden Grundlagen der Nacharbeit in Worten (4.4, *Frage 49*) — sie
 * stehen im Protokoll, und dort muss ohne Kenntnis des Bezeichners lesbar
 * sein, worauf die Öffnung beruhte.
 */
const GRUNDLAGE_TEXT: {
  readonly [B in NonNullable<TimesheetFacts['reworkAuthorization']>]: string
} = {
  customerConsent: 'Zustimmung des Kunden',
  customerJournal: 'Neues, korrigiertes Stundenjournal des Kunden',
}

/**
 * `rejected` → `recorded` (4.4): nacharbeiten.
 *
 * **Nur der Vendor Manager, und nur auf einer Grundlage von der Kundenseite**
 * (Entscheidung zu *Frage 49*): ihre Zustimmung oder ein neues, korrigiertes
 * Stundenjournal. Beides erreicht den Vendor Manager außerhalb des Systems — der
 * Vermerk ist deshalb eine **Erklärung** der erfassenden Person und wird mit
 * Begründung protokolliert (3.12), nicht abgeleitet.
 */
export async function reworkTimesheet(
  identity: LoadedIdentity,
  input: {
    readonly timesheetId: string
    readonly basis: NonNullable<TimesheetFacts['reworkAuthorization']>
    readonly note: string
  },
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const row = await prisma.timesheet.findUnique({
    where: { id: input.timesheetId },
    include: TIMESHEET_INCLUDE,
  })
  if (row === null) return failure('Unbekanntes Stundenjournal.')

  const vermerk = input.note.trim()
  if (vermerk === '') {
    return failure(
      'Die Grundlage der Nacharbeit ist zu belegen — Zustimmung des Kunden oder Verweis auf ' +
        'das eingegangene Stundenjournal (4.4, Frage 49).',
      'SPEC 4.4, rejected → recorded; 3.12',
    )
  }

  const facts = await factsFor(row, identity, evaluationDate, {
    reworkAuthorization: input.basis,
  })
  const outcome = attemptTransition(TIMESHEET_MODEL, 'rework', {
    currentStatus: row.status as TimesheetState,
    subject: identity.subject,
    resource: refFor(row),
    facts,
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('timesheet', row.id, row.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusFrom: row.status,
        statusTo: 'recorded',
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.timesheet.update({
        where: { id: row.id },
        data: { status: 'recorded', updatedById: identity.user.id },
      })
      // Die Stufen werden **verworfen** und bei der nächsten Einreichung neu
      // erzeugt (4.4): eine Entscheidung über eine alte Fassung des Journals
      // trägt die neue nicht.
      await tx.timesheetApproval.deleteMany({ where: { timesheetId: row.id } })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('timesheet', row.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
          reason: `${GRUNDLAGE_TEXT[input.basis]}: ${vermerk}`,
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Das Stundenjournal konnte nicht zur Nacharbeit freigegeben werden')
  }
  return success(
    `${outcome.label}: ${row.timesheetNumber} steht wieder auf ` +
      `„${TIMESHEET_STATE_LABELS.recorded}"; die Freigabeschritte sind verworfen (4.4).`,
  )
}

/* ------------------------------------------------------------------ */
/* Auswahl für die Oberfläche                                          */
/* ------------------------------------------------------------------ */

export interface TimesheetOptions {
  /** Einsätze, zu denen diese Identität ein Journal anlegen darf (2.2, `A`). */
  readonly assignments: readonly { readonly id: string; readonly label: string }[]
  readonly periods: readonly { readonly id: string; readonly label: string }[]
  readonly premiumTypes: readonly {
    readonly id: string
    readonly code: string
    readonly name: string
    readonly derivationBasis: string
  }[]
  readonly mayCreate: boolean
  /**
   * Die Zeitmodelle, die für ein Journal in Frage kommen — je Einsatz die des
   * **Einsatzorts** (3.8, *Frage 60*), mit der Vorbelegung des Einsatzes
   * vorneweg.
   */
  readonly timeModels: readonly {
    readonly assignmentId: string
    readonly defaultId: string | null
    readonly models: readonly {
      readonly id: string
      readonly label: string
      readonly recordingMode: string
    }[]
  }[]
}

export async function loadTimesheetOptions(
  identity: LoadedIdentity,
  evaluationDate: Date = new Date(),
): Promise<TimesheetOptions> {
  const einsaetze = await prisma.assignment.findMany({
    where: { status: { in: ['active', 'interrupted', 'completed', 'terminatedEarly'] } },
    include: {
      customer: { select: { tenantId: true, legalName: true } },
      supplier: { select: { tenantId: true } },
      candidate: { select: { pseudonym: true } },
    },
    orderBy: { assignmentNumber: 'asc' },
  })

  const erlaubt: { id: string; label: string }[] = []
  for (const einsatz of einsaetze) {
    const decision = checkPermission(
      identity.subject,
      'create',
      timesheetRef({
        tenantId: einsatz.tenantId,
        customerTenantId: einsatz.customer.tenantId,
        supplierTenantId: einsatz.supplier.tenantId,
        status: 'recorded',
        recordedById: identity.user.id,
        submittedById: null,
        siteId: einsatz.siteId,
        costCenterId: einsatz.costCenterId,
      }),
    )
    if (!decision.allowed) continue
    erlaubt.push({
      id: einsatz.id,
      label: `${einsatz.assignmentNumber} — ${einsatz.candidate.pseudonym} bei ${einsatz.customer.legalName}`,
    })
  }

  const perioden = await prisma.billingPeriod.findMany({
    where: { status: 'open' },
    orderBy: { periodNumber: 'asc' },
  })
  const arten = await prisma.premiumType.findMany({
    where: {
      deactivatedAt: null,
      validFrom: { lte: evaluationDate },
      OR: [{ validTo: null }, { validTo: { gte: evaluationDate } }],
    },
    orderBy: { code: 'asc' },
  })

  const modelle = await prisma.timeModel.findMany({
    where: {
      siteId: { in: einsaetze.map((einsatz) => einsatz.siteId) },
      deactivatedAt: null,
    },
    orderBy: { validFrom: 'asc' },
  })

  return {
    assignments: erlaubt,
    timeModels: einsaetze
      .filter((einsatz) => erlaubt.some((eintrag) => eintrag.id === einsatz.id))
      .map((einsatz) => ({
        assignmentId: einsatz.id,
        defaultId: einsatz.timeModelId,
        models: modelle
          .filter((modell) => modell.siteId === einsatz.siteId)
          .map((modell) => ({
            id: modell.id,
            label: `${modell.name} (${
              modell.recordingMode === 'shiftSchedule' ? 'Schichtmodell' : 'minutengenau'
            }${modell.id === einsatz.timeModelId ? ', Vorbelegung' : ''})`,
            recordingMode: modell.recordingMode,
          })),
      })),
    periods: perioden.map((periode) => ({
      id: periode.id,
      label: `${periode.periodNumber} (${tag(periode.periodFrom)} bis ${tag(periode.periodTo)})`,
    })),
    premiumTypes: arten.map((art) => ({
      id: art.id,
      code: art.code,
      name: art.name,
      derivationBasis: art.derivationBasis,
    })),
    mayCreate: erlaubt.length > 0,
  }
}

/**
 * Die Datenbankzeile eines Zeitmodells als Rechenmodell (3.8).
 *
 * Die Trennung ist dieselbe wie bei `lib/aueg/anbindung.ts`: der Dienst liest,
 * `lib/timetracking/zeitmodell.ts` rechnet — und bekommt keine Prisma-Typen
 * zu sehen.
 */
function alsZeitmodell(zeile: {
  readonly id: string
  readonly name: string
  readonly recordingMode: string
  readonly windows: readonly { readonly weekday: number; readonly fromMinute: number; readonly toMinute: number }[]
  readonly breaks: readonly { readonly weekday: number; readonly fromMinute: number; readonly toMinute: number }[]
}): Zeitmodell {
  return {
    id: zeile.id,
    name: zeile.name,
    recordingMode: zeile.recordingMode === 'shiftSchedule' ? 'shiftSchedule' : 'actualMinutes',
    windows: zeile.windows.map((fenster) => ({ ...fenster })),
    breaks: zeile.breaks.map((fenster) => ({ ...fenster })),
  }
}
