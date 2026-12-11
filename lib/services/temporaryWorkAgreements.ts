/**
 * Fachdienst Überlassungsvertrag — SPEC **3.3** (Objekt) und **4.8.2**
 * (Statusmodell).
 *
 * Der AÜV ist der Vertrag, aus dem überlassen wird: zwischen **einem**
 * Entleiher und **einem** Verleiher, § 12 AÜG. Der Vendor Manager ist dort
 * **nicht Partei** — er organisiert das Verfahren (1.2). Daraus folgt die
 * Aufgabenteilung, die dieser Dienst abbildet und die Fußnote [49] trägt:
 *
 *  - **Anlegen, ändern, zur Freigabe geben, zurückziehen und kündigen**: `MA`.
 *  - **Freigeben**: `KE` für den Entleiher, `LD`/`LA` für den Verleiher — und
 *    sonst niemand. Auch nicht der Vendor Manager „im Auftrag".
 *
 * **Die Freigabe ist ein Vorgang, den jede Partei einmal ausführt.** Den
 * Statuswechsel löst die **zweite** aus (4.8.2). Die erste schreibt nur ihren
 * Vermerk — das ist kein Übergang, sondern eine Änderung, und sie wird als
 * solche protokolliert (3.12, `update` mit `changedFields`). Einen Zustand
 * „halb freigegeben" führt 4.8.2 nicht, und ein Übergang `inRelease` →
 * `inRelease` stünde in keiner Zeile von Kapitel 4.
 *
 * **Die zweite Freigabe erzeugt die Urkunde.** § 12 Abs. 1 Satz 1 AÜG verlangt
 * seit dem 1. Januar 2025 **Textform** (Art. 55 BEG IV, BGBl. 2024 I Nr. 323),
 * also § 126b BGB: eine lesbare, **dauerhafte** Wiedergabe in Schriftzeichen,
 * die die Person des Erklärenden nennt. Eine Datenbanksicht, die sich mit dem
 * nächsten Pflegevorgang ändert, ist keine. Deshalb schreibt dieser Dienst in
 * **derselben** Transaktion wie den Statuswechsel ein Dokument (3.10,
 * `agreementDocument`) mit dem vollständigen Wortlaut — beide Parteien, beide
 * Freigabevermerke, Zeitpunkt. Es ist zugleich der Beleg dafür, dass der
 * Vertrag **vor** Beginn der Überlassung geschlossen war.
 *
 * **Zweimal P9.** Die Erlaubnis des Verleihers wird bei der Freigabebitte
 * **und** bei der Freigabe geprüft (4.8.2, Tabelle „AÜG-Prüfungen"): zwischen
 * beiden können Wochen liegen, und eine Erklärung nach § 12 Abs. 1 Satz 3 AÜG
 * über eine erloschene Erlaubnis wäre keine Erklärung. Geprüft wird der
 * **erklärte** Erlaubnissatz, nicht irgendeiner des Lieferanten: die Erklärung
 * bindet sich an ihn (3.3).
 */
import { alsNachweiszeile, erlaubnisstand } from '../aueg/anbindung'
import { protokolliere, protokolliereGetrennt } from '../audit/record'
import { schreibEintrag } from '../audit/entry'
import {
  ablehnungsEintrag,
  systemUebergangsEintrag,
  uebergangsEintrag,
} from '../audit/transitions'
import { checkPermission } from '../authz/check'
import type { LoadedIdentity } from '../identity/loadSubject'
import { pruefeUeberlassungsvertrag } from '../masterdata/invariants'
import { prisma } from '../prisma'
import { attemptTransition } from '../status/machine'
import {
  TEMPORARY_WORK_AGREEMENT_MODEL,
  TEMPORARY_WORK_AGREEMENT_STATE_LABELS,
  type TemporaryWorkAgreementFacts,
  type TemporaryWorkAgreementState,
  type TemporaryWorkAgreementTransitionName,
} from '../status/temporaryWorkAgreement'
import { benachrichtigeUebergang } from './notifications'
import {
  asFailure,
  failure,
  protokollbezug,
  success,
  temporaryWorkAgreementRef,
  verweigere,
  type ActionResult,
} from './common'

/* ------------------------------------------------------------------ */
/* Laden                                                               */
/* ------------------------------------------------------------------ */

const TWA_INCLUDE = {
  customer: { select: { id: true, legalName: true, tenantId: true, customerNumber: true } },
  supplier: { select: { id: true, legalName: true, tenantId: true, supplierNumber: true } },
  permitDeclared: true,
  customerReleasedBy: { select: { givenName: true, familyName: true } },
  supplierReleasedBy: { select: { givenName: true, familyName: true } },
  terminatedBy: { select: { givenName: true, familyName: true } },
  terminationRequestedCustomer: { select: { legalName: true } },
  terminationRequestedSupplier: { select: { legalName: true } },
  documents: {
    where: { documentCategory: 'agreementDocument' as const },
    orderBy: { uploadedAt: 'asc' as const },
  },
} as const

type LoadedAgreement = Awaited<
  ReturnType<typeof prisma.temporaryWorkAgreement.findMany<{ include: typeof TWA_INCLUDE }>>
>[number]

/** Die Urkunde, wie die Oberfläche sie zeigt (3.10, Textform). */
export interface UrkundeView {
  readonly documentNumber: string
  readonly uploadedAt: string
  readonly verificationStatus: string
  /** Der Wortlaut — die dauerhafte Wiedergabe nach § 126b BGB. */
  readonly contentText: string | null
}

export interface TemporaryWorkAgreementView {
  readonly id: string
  readonly agreementNumber: string
  readonly status: TemporaryWorkAgreementState
  readonly statusLabel: string
  readonly customer: string
  readonly supplier: string
  readonly validFrom: string
  readonly validTo: string | null
  readonly designatedAsTemporaryWork: boolean
  readonly permitNumber: string | null
  readonly activityRequirements: string | null
  readonly requiredQualification: string | null
  readonly essentialWorkingConditions: string | null
  readonly safetyConditionsNote: string | null
  readonly premiumTerms: string | null
  readonly hourRounding: string
  readonly paymentTermsDays: number | null
  readonly noticePeriodDays: number | null
  readonly customerReleased: string | null
  readonly supplierReleased: string | null
  readonly terminated: string | null
  readonly terminationReason: string | null
  readonly terminationRequestedBy: string | null
  /** Die Urkunde zur Textform, sobald die zweite Freigabe sie erzeugt hat. */
  readonly urkunde: UrkundeView | null
  /** Die Übergänge, die **diese** Identität aus diesem Zustand auslösen darf. */
  readonly availableTransitions: readonly {
    readonly name: TemporaryWorkAgreementTransitionName
    readonly label: string
  }[]
  /**
   * Was der Freigabebitte heute entgegensteht — in der Sprache der
   * Spezifikation. Benannt und nicht verschwiegen: der Vendor Manager soll sehen,
   * **was** fehlt, nicht nur, dass ein Knopf fehlt (dieselbe Linie wie 5.4.6
   * und der Lieferantenstatus).
   */
  readonly blockers: readonly string[]
  /** P9 zum erklärten Erlaubnissatz, in Worten (5.4.1). */
  readonly permitFinding: string
  /** Zugriff über die Mandantengrenze (2.3) — protokollpflichtig. */
  readonly crossTenant: boolean
}

const RUNDUNG_EINHEIT: Readonly<Record<string, string>> = {
  minute: 'Minute',
  tenthHour: 'Zehntelstunde',
  quarterHour: 'Viertelstunde',
  halfHour: 'halbe Stunde',
  fullHour: 'volle Stunde',
}
const RUNDUNG_RICHTUNG: Readonly<Record<string, string>> = {
  up: 'aufgerundet',
  down: 'abgerundet',
  commercial: 'kaufmännisch',
}
const RUNDUNG_EBENE: Readonly<Record<string, string>> = {
  entry: 'je Abschnitt',
  calendarDay: 'je Kalendertag',
  timesheet: 'je Journal',
}

function tag(value: Date | null): string | null {
  return value === null ? null : value.toISOString().slice(0, 10)
}

function name(person: { readonly givenName: string; readonly familyName: string } | null): string {
  return person === null ? '' : `${person.givenName} ${person.familyName}`
}

function vermerk(
  at: Date | null,
  by: { readonly givenName: string; readonly familyName: string } | null,
): string | null {
  if (at === null) return null
  return `${tag(at)}${by === null ? '' : ` durch ${name(by)}`}`
}

/**
 * Die Überlassungsverträge, die diese Identität sehen darf (2.3, [49]) — mit
 * Zustand, möglichen Übergängen und dem, was einer Freigabebitte entgegensteht.
 */
export async function loadTemporaryWorkAgreements(
  identity: LoadedIdentity,
  evaluationDate: Date = new Date(),
): Promise<readonly TemporaryWorkAgreementView[]> {
  const rows = await prisma.temporaryWorkAgreement.findMany({
    include: TWA_INCLUDE,
    orderBy: { agreementNumber: 'asc' },
  })

  const sichtbar: TemporaryWorkAgreementView[] = []
  for (const row of rows) {
    const decision = checkPermission(identity.subject, 'read', refFor(row))
    if (!decision.allowed) continue
    const facts = await factsFor(row, evaluationDate, {})
    sichtbar.push({
      id: row.id,
      agreementNumber: row.agreementNumber,
      status: row.status as TemporaryWorkAgreementState,
      statusLabel: TEMPORARY_WORK_AGREEMENT_STATE_LABELS[row.status as TemporaryWorkAgreementState],
      customer: row.customer.legalName,
      supplier: row.supplier.legalName,
      validFrom: tag(row.validFrom) ?? '',
      validTo: tag(row.validTo),
      designatedAsTemporaryWork: row.designatedAsTemporaryWork,
      permitNumber: row.permitDeclared?.permitNumber ?? null,
      activityRequirements: row.activityRequirements,
      requiredQualification: row.requiredQualification,
      essentialWorkingConditions: row.essentialWorkingConditions,
      safetyConditionsNote: row.safetyConditionsNote,
      premiumTerms: row.premiumTerms,
      hourRounding:
        `${RUNDUNG_EINHEIT[row.hourRoundingUnit] ?? row.hourRoundingUnit}, ` +
        `${RUNDUNG_RICHTUNG[row.hourRoundingMode] ?? row.hourRoundingMode}, ` +
        `${RUNDUNG_EBENE[row.hourRoundingLevel] ?? row.hourRoundingLevel}`,
      paymentTermsDays: row.paymentTermsDays,
      noticePeriodDays: row.noticePeriodDays,
      customerReleased: vermerk(row.customerReleasedAt, row.customerReleasedBy),
      supplierReleased: vermerk(row.supplierReleasedAt, row.supplierReleasedBy),
      terminated: vermerk(row.terminatedAt, row.terminatedBy),
      terminationReason: row.terminationReason,
      terminationRequestedBy:
        row.terminationRequestedCustomer?.legalName ??
        row.terminationRequestedSupplier?.legalName ??
        null,
      urkunde: urkundeView(row),
      availableTransitions: offeredTransitions(row, identity),
      blockers: unmetForRelease(row.status as TemporaryWorkAgreementState, facts),
      permitFinding: facts.permitMeldung,
      crossTenant: decision.allowed ? decision.crossTenant : false,
    })
  }
  return sichtbar
}

function urkundeView(row: LoadedAgreement): UrkundeView | null {
  const urkunde = row.documents[0]
  if (urkunde === undefined) return null
  return {
    documentNumber: urkunde.documentNumber,
    uploadedAt: urkunde.uploadedAt.toISOString().slice(0, 16).replace('T', ' '),
    verificationStatus: urkunde.verificationStatus,
    contentText: urkunde.contentText,
  }
}

export interface TemporaryWorkAgreementOptions {
  readonly mayCreate: boolean
  readonly customers: readonly { readonly id: string; readonly label: string }[]
  readonly suppliers: readonly {
    readonly id: string
    readonly label: string
    readonly permits: readonly { readonly id: string; readonly label: string }[]
  }[]
  /** Die Qualifikationsstufen der aktiven Preisanlagen, je Kunde (3.3). */
  readonly qualificationLevels: readonly {
    readonly customerId: string
    readonly levels: readonly string[]
  }[]
}

export async function loadTemporaryWorkAgreementOptions(
  identity: LoadedIdentity,
): Promise<TemporaryWorkAgreementOptions> {
  const mayCreate = checkPermission(identity.subject, 'create', {
    type: 'temporaryWorkAgreement',
    tenantId: identity.tenant.id,
    tenantType: 'operator',
  }).allowed
  if (!mayCreate) {
    return { mayCreate: false, customers: [], suppliers: [], qualificationLevels: [] }
  }

  const customers = await prisma.customer.findMany({ orderBy: { customerNumber: 'asc' } })
  const suppliers = await prisma.supplier.findMany({
    include: { permits: { orderBy: { validFrom: 'desc' } } },
    orderBy: { supplierNumber: 'asc' },
  })
  const positionen = await prisma.rateCardItem.findMany({
    where: {
      itemType: 'baseRate',
      deactivatedAt: null,
      rateCard: { status: 'active', masterAgreement: { agreementType: 'customerAgreement' } },
    },
    include: { rateCard: { include: { masterAgreement: true } } },
    orderBy: { qualificationLevel: 'asc' },
  })

  return {
    mayCreate: true,
    customers: customers.map((kunde) => ({
      id: kunde.id,
      label: `${kunde.customerNumber} — ${kunde.legalName}`,
    })),
    suppliers: suppliers.map((lieferant) => ({
      id: lieferant.id,
      label: `${lieferant.supplierNumber} — ${lieferant.legalName}`,
      // **Der erklärte Erlaubnissatz** (§ 12 Abs. 1 Satz 3 AÜG): angeboten
      // werden alle geführten, geprüft wird der gewählte (P9, 5.4). Eine
      // Vorauswahl auf die gültigen wäre bequem und würde die Prüfung
      // verstecken, die hier gerade sichtbar sein soll.
      permits: lieferant.permits.map((erlaubnis) => ({
        id: erlaubnis.id,
        label:
          `${erlaubnis.permitNumber} (${erlaubnis.verificationStatus}, ab ` +
          `${tag(erlaubnis.validFrom)}${
            erlaubnis.validTo === null ? ', unbefristet' : ` bis ${tag(erlaubnis.validTo)}`
          })`,
      })),
    })),
    qualificationLevels: customers.map((kunde) => ({
      customerId: kunde.id,
      levels: [
        ...new Set(
          positionen
            .filter((position) => position.rateCard.masterAgreement.customerId === kunde.id)
            .map((position) => position.qualificationLevel)
            .filter((stufe): stufe is string => stufe !== null),
        ),
      ],
    })),
  }
}

/* ------------------------------------------------------------------ */
/* Anlegen und pflegen                                                 */
/* ------------------------------------------------------------------ */

export interface NewTemporaryWorkAgreementInput {
  readonly agreementNumber: string
  readonly customerId: string
  readonly supplierId: string
  readonly validFrom: Date
  readonly validTo: Date | null
  readonly designatedAsTemporaryWork: boolean
  readonly permitDeclaredId: string | null
  readonly activityRequirements: string | null
  readonly requiredQualification: string | null
  readonly essentialWorkingConditions: string | null
  readonly safetyConditionsNote: string | null
  readonly premiumTerms: string | null
  readonly paymentTermsDays: number | null
  readonly noticePeriodDays: number | null
}

/**
 * Legt einen Überlassungsvertrag an — 4.8.2, `— → draft`.
 *
 * Geprüft wird hier nur, was die **Anlage** verlangt (Parteien und Beginn);
 * die Pflichtfelder des § 12 AÜG prüft die Freigabebitte. Das ist kein
 * Nachlassen, sondern 4.8.2: ein Entwurf darf unvollständig sein, ein Vertrag
 * in Freigabe nicht.
 */
export async function createTemporaryWorkAgreement(
  identity: LoadedIdentity,
  input: NewTemporaryWorkAgreementInput,
): Promise<ActionResult> {
  const nummer = input.agreementNumber.trim()
  if (nummer === '') return failure('Die Vertragsnummer ist Pflicht (3.3).')
  const customer = await prisma.customer.findUnique({ where: { id: input.customerId } })
  const supplier = await prisma.supplier.findUnique({ where: { id: input.supplierId } })
  if (customer === null || supplier === null) return failure('Unbekannte Vertragspartei (3.3).')
  if (input.validTo !== null && input.validTo.getTime() < input.validFrom.getTime()) {
    return failure('Das Ende der Laufzeit liegt vor ihrem Beginn (3.3).')
  }
  if (await prisma.temporaryWorkAgreement.findUnique({ where: { agreementNumber: nummer } })) {
    return failure(`Die Vertragsnummer „${nummer}" ist vergeben (3.3, betreiberweit eindeutig).`)
  }

  // **Je Paar einer gültig** (3.3): mehrere folgen zeitlich aufeinander. Ein
  // zweiter Vertrag mit überlappender Laufzeit wäre nicht „der" Vertrag der
  // beiden, sondern zwei — und K1 (5.3.3) könnte nicht sagen, welcher die
  // Kennzeichnung trägt.
  const ueberlappend = await prisma.temporaryWorkAgreement.findFirst({
    where: {
      customerId: customer.id,
      supplierId: supplier.id,
      status: { in: ['draft', 'inRelease', 'active'] },
      AND: [
        { OR: [{ validTo: null }, { validTo: { gte: input.validFrom } }] },
        ...(input.validTo === null ? [] : [{ validFrom: { lte: input.validTo } }]),
      ],
    },
  })
  if (ueberlappend !== null) {
    return failure(
      `Zwischen ${customer.legalName} und ${supplier.legalName} besteht mit ` +
        `${ueberlappend.agreementNumber} bereits ein Vertrag mit überlappender Laufzeit. ` +
        'Je Paar ist einer gültig; mehrere folgen zeitlich aufeinander (3.3).',
      'SPEC 3.3, Überlassungsvertrag',
    )
  }

  const resource = temporaryWorkAgreementRef({
    tenantId: identity.tenant.id,
    status: 'draft',
    customerTenant: customer.tenantId,
    supplierTenant: supplier.tenantId,
  })
  const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'create', {
    currentStatus: null,
    subject: identity.subject,
    resource,
    facts: leereTatsachen(),
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('temporaryWorkAgreement', nummer, identity.tenant.id),
        userId: identity.user.id,
        occurredAt: new Date(),
        statusFrom: null,
        statusTo: 'draft',
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  try {
    await prisma.$transaction(async (tx) => {
      const vertrag = await tx.temporaryWorkAgreement.create({
        data: {
          tenantId: identity.tenant.id,
          agreementNumber: nummer,
          customerId: customer.id,
          supplierId: supplier.id,
          validFrom: input.validFrom,
          validTo: input.validTo,
          designatedAsTemporaryWork: input.designatedAsTemporaryWork,
          permitDeclaredId: input.permitDeclaredId,
          activityRequirements: leerAlsNull(input.activityRequirements),
          requiredQualification: leerAlsNull(input.requiredQualification),
          essentialWorkingConditions: leerAlsNull(input.essentialWorkingConditions),
          safetyConditionsNote: leerAlsNull(input.safetyConditionsNote),
          premiumTerms: leerAlsNull(input.premiumTerms),
          paymentTermsDays: input.paymentTermsDays,
          noticePeriodDays: input.noticePeriodDays,
          status: 'draft',
          createdById: identity.user.id,
        },
      })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('temporaryWorkAgreement', vertrag.id, vertrag.tenantId),
          userId: identity.user.id,
          occurredAt: new Date(),
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Der Überlassungsvertrag konnte nicht angelegt werden')
  }
  return success(
    `${outcome.label}: ${nummer} zwischen ${customer.legalName} (Entleiher) und ` +
      `${supplier.legalName} (Verleiher) steht als Entwurf (${outcome.specReference}).`,
  )
}

export interface EditTemporaryWorkAgreementInput {
  readonly id: string
  readonly validTo: Date | null
  readonly designatedAsTemporaryWork: boolean
  readonly permitDeclaredId: string | null
  readonly activityRequirements: string | null
  readonly requiredQualification: string | null
  readonly essentialWorkingConditions: string | null
  readonly safetyConditionsNote: string | null
  readonly premiumTerms: string | null
  readonly paymentTermsDays: number | null
  readonly noticePeriodDays: number | null
}

/**
 * Ändert einen Überlassungsvertrag — **nur im Entwurf** (4.8.2,
 * „Ausgeschlossen": keine inhaltliche Änderung in `inRelease` oder `active`).
 *
 * Der Weg aus `inRelease` heraus ist der **Rückzug**, und er kostet die
 * Freigaben: wer freigegeben hat, hat einen bestimmten Text freigegeben.
 * Die Parteien und der Beginn sind auch im Entwurf nicht änderbar — sie
 * bestimmen die Überlappungsprüfung und wären nach der Anlage ein anderer
 * Vertrag.
 */
export async function updateTemporaryWorkAgreement(
  identity: LoadedIdentity,
  input: EditTemporaryWorkAgreementInput,
): Promise<ActionResult> {
  const row = await prisma.temporaryWorkAgreement.findUnique({
    where: { id: input.id },
    include: TWA_INCLUDE,
  })
  if (row === null) return failure('Unbekannter Überlassungsvertrag.')
  if (row.status !== 'draft') {
    return failure(
      'Eine inhaltliche Änderung ist nur im Entwurf möglich (4.8.2). Aus der Freigabe führt ' +
        'der Rückzug zurück — er löscht die Freigabevermerke.',
      'SPEC 4.8.2, Ausgeschlossen',
    )
  }
  if (input.validTo !== null && input.validTo.getTime() < row.validFrom.getTime()) {
    return failure('Das Ende der Laufzeit liegt vor ihrem Beginn (3.3).')
  }

  const decision = checkPermission(identity.subject, 'update', refFor(row))
  if (!decision.allowed) {
    return verweigere(
      identity,
      decision,
      'update',
      'temporaryWorkAgreement',
      row.id,
      row.tenantId,
    )
  }

  const neu = {
    validTo: input.validTo,
    designatedAsTemporaryWork: input.designatedAsTemporaryWork,
    permitDeclaredId: input.permitDeclaredId,
    activityRequirements: leerAlsNull(input.activityRequirements),
    requiredQualification: leerAlsNull(input.requiredQualification),
    essentialWorkingConditions: leerAlsNull(input.essentialWorkingConditions),
    safetyConditionsNote: leerAlsNull(input.safetyConditionsNote),
    premiumTerms: leerAlsNull(input.premiumTerms),
    paymentTermsDays: input.paymentTermsDays,
    noticePeriodDays: input.noticePeriodDays,
  }
  const geaendert = Object.entries(neu)
    .filter(([feld, wert]) => String(row[feld as keyof typeof neu] ?? '') !== String(wert ?? ''))
    .map(([feld, wert]) => ({
      field: feld,
      from: String(row[feld as keyof typeof neu] ?? ''),
      to: String(wert ?? ''),
    }))
  if (geaendert.length === 0) return success('Nichts geändert.')

  try {
    await prisma.$transaction(async (tx) => {
      await tx.temporaryWorkAgreement.update({
        where: { id: row.id },
        data: { ...neu, updatedById: identity.user.id },
      })
      await protokolliere(
        tx,
        schreibEintrag({
          decision,
          operation: 'update',
          bezug: protokollbezug('temporaryWorkAgreement', row.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: new Date(),
          changedFields: geaendert,
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Der Überlassungsvertrag konnte nicht geändert werden')
  }
  return success(
    `${row.agreementNumber}: ${geaendert.length} Feld(er) geändert (3.3, Entwurf).`,
  )
}

/* ------------------------------------------------------------------ */
/* Übergänge                                                           */
/* ------------------------------------------------------------------ */

export interface TransitionInput {
  readonly id: string
  readonly transition: Extract<
    TemporaryWorkAgreementTransitionName,
    'requestRelease' | 'release' | 'withdraw' | 'terminate'
  >
  readonly withdrawalReason?: string | null
  readonly terminationReason?: string | null
  /** Welche **Partei** gekündigt hat (3.3) — der Vendor Manager kündigt nicht. */
  readonly terminationRequestedBy?: 'customer' | 'supplier' | null
}

export async function transitionTemporaryWorkAgreement(
  identity: LoadedIdentity,
  input: TransitionInput,
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const row = await prisma.temporaryWorkAgreement.findUnique({
    where: { id: input.id },
    include: TWA_INCLUDE,
  })
  if (row === null) return failure('Unbekannter Überlassungsvertrag.')
  if (input.transition === 'release') return releaseAgreement(identity, row, evaluationDate)

  const facts = await factsFor(row, evaluationDate, {
    withdrawalReason: input.withdrawalReason ?? null,
    terminationReason: input.terminationReason ?? null,
    terminationRequestedByParty: (input.terminationRequestedBy ?? null) !== null,
  })
  const definition = TEMPORARY_WORK_AGREEMENT_MODEL.transitions[input.transition]
  const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, input.transition, {
    currentStatus: row.status as TemporaryWorkAgreementState,
    subject: identity.subject,
    resource: refFor(row, definition.to),
    facts,
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('temporaryWorkAgreement', row.id, row.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusFrom: row.status,
        statusTo: definition.to,
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  // 4.8.2 knüpft die Eskalation an eine Bedingung: „Eskalation an `MA`, wenn
  // noch **aktive Einsätze** zu diesem Paar bestehen". Der Katalog kennt die
  // Einsätze nicht, deshalb wird hier gezählt — und nur dann geschrieben.
  const laufendeEinsaetze =
    input.transition === 'terminate'
      ? await prisma.assignment.count({
          where: {
            customerId: row.customerId,
            supplierId: row.supplierId,
            status: { in: ['planned', 'active', 'interrupted'] },
          },
        })
      : 0

  const data: Record<string, unknown> = { status: outcome.to, updatedById: identity.user.id }
  if (input.transition === 'withdraw') {
    // **Die Freigaben verfallen** (4.8.2). Wer freigegeben hat, hat einen
    // bestimmten Text freigegeben; nach einer Änderung wäre der Vermerk eine
    // Zustimmung zu etwas anderem.
    data.customerReleasedAt = null
    data.customerReleasedById = null
    data.supplierReleasedAt = null
    data.supplierReleasedById = null
  }
  if (input.transition === 'terminate') {
    data.terminatedAt = evaluationDate
    data.terminatedById = identity.user.id
    data.terminationReason = input.terminationReason
    data.terminationRequestedCustomerId =
      input.terminationRequestedBy === 'customer' ? row.customerId : null
    data.terminationRequestedSupplierId =
      input.terminationRequestedBy === 'supplier' ? row.supplierId : null
  }

  try {
    await prisma.$transaction(async (tx) => {
      await tx.temporaryWorkAgreement.update({ where: { id: row.id }, data })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('temporaryWorkAgreement', row.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
          reason: input.withdrawalReason ?? input.terminationReason ?? null,
        }),
      )
      if (input.transition !== 'terminate' || laufendeEinsaetze > 0) {
        await benachrichtigeUebergang(tx, {
          ...protokollbezug('temporaryWorkAgreement', row.id, row.tenantId),
          uebergang: input.transition,
          statusFrom: outcome.from,
          statusTo: outcome.to,
          bezeichnung: `Überlassungsvertrag ${row.agreementNumber}`,
          begruendung: input.withdrawalReason ?? input.terminationReason ?? null,
          lage: {
            operator: row.tenantId,
            customer: row.customer.tenantId,
            supplier: row.supplier.tenantId,
          },
          raisedAt: evaluationDate,
        })
      }
    })
  } catch (error) {
    return asFailure(error, 'Der Statuswechsel am Überlassungsvertrag konnte nicht gespeichert werden')
  }

  const befund =
    input.transition === 'requestRelease'
      ? ` ${facts.permitMeldung}`
      : input.transition === 'terminate' && laufendeEinsaetze > 0
        ? ` Zu diesem Paar bestehen noch ${laufendeEinsaetze} laufende(r) Einsatz/Einsätze — ` +
          'sie laufen weiter (4.8.2, keine Kettenwirkung), und K1 führt sie ab jetzt als ' +
          'Befund (5.3.3). Der Vendor Manager ist eskaliert worden.'
        : ''
  return success(
    `${outcome.label}: ${row.agreementNumber} steht jetzt auf ` +
      `„${TEMPORARY_WORK_AGREEMENT_STATE_LABELS[outcome.to]}" (${outcome.specReference}).${befund}`,
  )
}

/**
 * Die Freigabe einer Partei (4.8.2, [49]).
 *
 * **Zwei Fälle, und nur einer ist ein Übergang.** Fehlt die andere Freigabe
 * noch, wird allein der eigene Vermerk geschrieben — eine Änderung (3.12,
 * `update`), kein Statuswechsel. Liegt sie vor, löst dieser Vorgang den
 * Übergang nach `active` aus, schreibt die **Urkunde** fest und setzt beide
 * Parteien in Kenntnis.
 */
async function releaseAgreement(
  identity: LoadedIdentity,
  row: LoadedAgreement,
  evaluationDate: Date,
): Promise<ActionResult> {
  const seite =
    identity.tenant.id === row.customer.tenantId
      ? 'customer'
      : identity.tenant.id === row.supplier.tenantId
        ? 'supplier'
        : null
  if (seite === null) {
    return failure(
      'Freigeben kann nur eine **Vertragspartei** (4.8.2, [49]) — der Vendor Manager nicht, auch ' +
        'nicht im Auftrag. Es ist ihr Vertrag.',
      'SPEC 4.8.2, inRelease → active',
    )
  }
  if (row.status !== 'inRelease') {
    return failure(
      `Freigegeben wird aus „in Freigabe"; der Vertrag steht auf ` +
        `„${TEMPORARY_WORK_AGREEMENT_STATE_LABELS[row.status as TemporaryWorkAgreementState]}" ` +
        '(4.8.2).',
      'SPEC 4.8.2, inRelease → active',
    )
  }
  const schonFrei = seite === 'customer' ? row.customerReleasedAt : row.supplierReleasedAt
  if (schonFrei !== null) {
    return failure(
      `Diese Seite hat am ${tag(schonFrei)} bereits freigegeben (4.8.2) — eine zweite Freigabe ` +
        'derselben Partei gibt es nicht.',
    )
  }

  const andereFrei =
    seite === 'customer' ? row.supplierReleasedAt !== null : row.customerReleasedAt !== null
  const vermerke =
    seite === 'customer'
      ? { customerReleasedAt: evaluationDate, customerReleasedById: identity.user.id }
      : { supplierReleasedAt: evaluationDate, supplierReleasedById: identity.user.id }

  // Beide Fälle brauchen dasselbe Recht: 2.2 gibt den Parteien an dieser Zeile
  // `S[49]`, und [49] lässt ihnen den **einen** Statuswechsel nach `active`.
  const resource = refFor(row, 'active')
  const decision = checkPermission(identity.subject, 'transition', resource)
  if (!decision.allowed) {
    return verweigere(
      identity,
      decision,
      'transition',
      'temporaryWorkAgreement',
      row.id,
      row.tenantId,
    )
  }

  if (!andereFrei) {
    try {
      await prisma.$transaction(async (tx) => {
        await tx.temporaryWorkAgreement.update({
          where: { id: row.id },
          data: { ...vermerke, updatedById: identity.user.id },
        })
        await protokolliere(
          tx,
          schreibEintrag({
            decision,
            operation: 'update',
            bezug: protokollbezug('temporaryWorkAgreement', row.id, row.tenantId),
            userId: identity.user.id,
            occurredAt: evaluationDate,
            changedFields: Object.keys(vermerke).map((feld) => ({
              field: feld,
              from: '',
              to: tag(evaluationDate) ?? '',
            })),
          }),
        )
      })
    } catch (error) {
      return asFailure(error, 'Die Freigabe konnte nicht gespeichert werden')
    }
    return success(
      `Freigabe vermerkt (${seite === 'customer' ? 'Entleiher' : 'Verleiher'}): ` +
        `${row.agreementNumber} bleibt „in Freigabe", bis die andere Partei freigibt — ` +
        'den Statuswechsel löst die zweite Freigabe aus (SPEC 4.8.2).',
    )
  }

  // Die zweite Freigabe: Übergang, Urkunde, Benachrichtigung — in einer
  // Transaktion. Die Urkunde ist **Vorbedingung** des Übergangs (4.8.2), und
  // sie entsteht mit ihm; deshalb steht die Tatsache hier auf `true` und das
  // Schreiben unten im selben Block. Rollt eines zurück, rollt beides zurück.
  const facts = await factsFor(row, evaluationDate, {
    bothReleasesPresent: true,
    contractDocumentPresent: true,
  })
  const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'release', {
    currentStatus: 'inRelease',
    subject: identity.subject,
    resource,
    facts,
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('temporaryWorkAgreement', row.id, row.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusFrom: 'inRelease',
        statusTo: 'active',
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  const nummer = await naechsteDokumentnummer()
  const text = urkundentext(row, {
    ...row,
    ...vermerke,
    customerReleasedByName:
      seite === 'customer'
        ? `${identity.user.givenName} ${identity.user.familyName}`
        : name(row.customerReleasedBy),
    supplierReleasedByName:
      seite === 'supplier'
        ? `${identity.user.givenName} ${identity.user.familyName}`
        : name(row.supplierReleasedBy),
    geschlossenAm: evaluationDate,
  })

  try {
    await prisma.$transaction(async (tx) => {
      await tx.temporaryWorkAgreement.update({
        where: { id: row.id },
        data: { ...vermerke, status: 'active', updatedById: identity.user.id },
      })
      await tx.document.create({
        data: {
          // Der Mandant folgt dem Bezugsobjekt (3.10): der Vertrag wird vom
          // Vendor Manager geführt, auch wenn er nicht Partei ist (3.3).
          tenantId: row.tenantId,
          documentNumber: nummer,
          documentCategory: 'agreementDocument',
          subjectType: 'temporaryWorkAgreement',
          temporaryWorkAgreementId: row.id,
          issuer: 'System (Textform, § 126b BGB)',
          issuedOn: evaluationDate,
          validFrom: row.validFrom,
          validTo: row.validTo,
          fileRef: `ablage://prototyp/agreementDocument/${evaluationDate.getTime()}`,
          fileName: `${row.agreementNumber}-Urkunde.txt`,
          mimeType: 'text/plain',
          contentText: text,
          uploadedAt: evaluationDate,
          uploadedById: identity.user.id,
          // **`submitted`**, nicht `accepted`: die Anerkennung ist die Handlung
          // des Vendor Managers ([34], 5.4.3), und ein System erkennt sein eigenes
          // Schriftstück nicht an. Für die Textform ist das ohne Belang —
          // § 126b BGB verlangt eine dauerhafte Wiedergabe, keine Prüfung durch
          // einen Dritten —, und der Katalog in 5.4.4 gibt `agreementDocument`
          // keine Sperre.
          verificationStatus: 'submitted',
          // **Beide Parteien** sehen die Urkunde ihres eigenen Vertrags: sie
          // ist keine Vertragsunterlage *des Lieferanten*, die [35] von der
          // Kundensicht trennt, sondern die gemeinsame Urkunde ([49], 3.10).
          confidentiality: 'assignmentParties',
          createdById: identity.user.id,
        },
      })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('temporaryWorkAgreement', row.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
          reason: `Urkunde ${nummer} festgeschrieben (Textform, § 126b BGB).`,
        }),
      )
      await benachrichtigeUebergang(tx, {
        ...protokollbezug('temporaryWorkAgreement', row.id, row.tenantId),
        uebergang: 'release',
        statusFrom: outcome.from,
        statusTo: outcome.to,
        bezeichnung: `Überlassungsvertrag ${row.agreementNumber}`,
        lage: {
          operator: row.tenantId,
          customer: row.customer.tenantId,
          supplier: row.supplier.tenantId,
          // „an `MA` und **die andere Partei**" (4.8.2): wer gerade freigegeben
          // hat, weiß es selbst.
          freigebendePartei: seite,
        },
        raisedAt: evaluationDate,
      })
    })
  } catch (error) {
    return asFailure(error, 'Die Freigabe konnte nicht gespeichert werden')
  }

  return success(
    `${outcome.label}: ${row.agreementNumber} ist von beiden Parteien freigegeben und steht auf ` +
      `„aktiv" (${outcome.specReference}). Die Urkunde ${nummer} ist festgeschrieben — ` +
      'Textform nach § 126b BGB, und zugleich der Beleg, dass der Vertrag vor Beginn der ' +
      'Überlassung geschlossen war (§ 12 Abs. 1 AÜG).',
  )
}

/* ------------------------------------------------------------------ */
/* Systemübergang: Ablauf der Laufzeit (4.0, Regel 10)                 */
/* ------------------------------------------------------------------ */

/**
 * `active` → `expired` (4.8.2) — ohne Benutzer, im Übergangslauf.
 *
 * Er **nimmt** eine Möglichkeit (kein neuer Einsatz, keine neue Aufstellung zu
 * diesem Paar) und gewährt keine; das ist die Bedingung aus 4.0 Regel 4 für
 * einen zeitgesteuerten Übergang. **Laufende Einsätze laufen weiter**: ein
 * Einsatz ohne gültigen Vertrag ist ein Befund (K1, 5.3.3), kein Automatismus.
 */
export async function laufendeVertraegeAblaufen(
  evaluationDate: Date = new Date(),
): Promise<readonly string[]> {
  const log: string[] = []
  const rows = await prisma.temporaryWorkAgreement.findMany({
    where: { status: 'active', validTo: { not: null, lt: evaluationDate } },
    include: TWA_INCLUDE,
  })
  for (const row of rows) {
    const facts = await factsFor(row, evaluationDate, {})
    const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'expire', {
      currentStatus: 'active',
      resource: refFor(row, 'expired'),
      facts,
    })
    if (!outcome.applied) continue
    await prisma.$transaction(async (tx) => {
      await tx.temporaryWorkAgreement.update({
        where: { id: row.id },
        data: { status: 'expired' },
      })
      await protokolliere(
        tx,
        systemUebergangsEintrag({
          outcome,
          bezug: protokollbezug('temporaryWorkAgreement', row.id, row.tenantId),
          occurredAt: evaluationDate,
          reason: `Laufzeit bis ${tag(row.validTo)} verstrichen.`,
        }),
      )
      await benachrichtigeUebergang(tx, {
        ...protokollbezug('temporaryWorkAgreement', row.id, row.tenantId),
        uebergang: 'expire',
        statusFrom: outcome.from,
        statusTo: outcome.to,
        bezeichnung: `Überlassungsvertrag ${row.agreementNumber}`,
        lage: {
          operator: row.tenantId,
          customer: row.customer.tenantId,
          supplier: row.supplier.tenantId,
        },
        raisedAt: evaluationDate,
      })
    })
    log.push(`Überlassungsvertrag ${row.agreementNumber}: ${outcome.label} (4.8.2)`)
  }
  return log
}

/* ------------------------------------------------------------------ */
/* Tatsachen erheben                                                   */
/* ------------------------------------------------------------------ */

/** Die Tatsachen aus 4.8.2 — erhoben hier, gerechnet im Statusmodell. */
type Erhoben = TemporaryWorkAgreementFacts & { readonly permitMeldung: string }

async function factsFor(
  row: LoadedAgreement,
  evaluationDate: Date,
  teile: {
    readonly bothReleasesPresent?: boolean
    readonly contractDocumentPresent?: boolean
    readonly withdrawalReason?: string | null
    readonly terminationReason?: string | null
    readonly terminationRequestedByParty?: boolean
  },
): Promise<Erhoben> {
  // **P9 auf den erklärten Satz** (§ 12 Abs. 1 Satz 3 AÜG): geprüft wird der
  // Erlaubnissatz, auf den der Vertrag verweist, nicht irgendeiner des
  // Lieferanten. Ohne Verweis gibt es nichts zu prüfen — und die Invariante
  // aus 3.3 hält den Vertrag ohnehin im Entwurf fest.
  const urkunden = await prisma.document.findMany({
    where: { supplierId: row.supplierId, documentCategory: 'permitCertificate' },
  })
  const erlaubnis =
    row.permitDeclared === null
      ? { hasAcceptedValidPermit: false, meldung: 'P9: Es ist kein Erlaubnissatz erklärt (3.3).' }
      : erlaubnisstand({
          lieferant: row.supplier.legalName,
          erlaubnisse: [row.permitDeclared],
          urkunden: urkunden.map(alsNachweiszeile),
          stichtag: evaluationDate,
          zeitraum: null,
          unterbrechungen: [],
        })

  const vertraege = await prisma.masterAgreement.findMany({
    where: {
      status: 'active',
      OR: [
        { agreementType: 'customerAgreement', customerId: row.customerId },
        { agreementType: 'supplierAgreement', supplierId: row.supplierId },
      ],
    },
  })
  const deckt = (von: Date, bis: Date | null) =>
    von.getTime() <= evaluationDate.getTime() &&
    (bis === null || bis.getTime() >= evaluationDate.getTime())
  const kundenvertrag = vertraege.some(
    (vertrag) => vertrag.agreementType === 'customerAgreement' && deckt(vertrag.validFrom, vertrag.validTo),
  )
  const lieferantenvertrag = vertraege.some(
    (vertrag) => vertrag.agreementType === 'supplierAgreement' && deckt(vertrag.validFrom, vertrag.validTo),
  )

  // Eine aktive Preisanlage des Kunden mit einer Position zur vereinbarten
  // Qualifikation (4.8.2): ohne Satz ist der Vertrag nicht abrechenbar — die
  // Aufstellung bekäme für diesen Leistungstag keinen Einzelpreis (3.9).
  const satz =
    row.requiredQualification === null
      ? 0
      : await prisma.rateCardItem.count({
          where: {
            itemType: 'baseRate',
            deactivatedAt: null,
            qualificationLevel: row.requiredQualification,
            rateCard: {
              status: 'active',
              masterAgreement: {
                agreementType: 'customerAgreement',
                customerId: row.customerId,
              },
            },
          },
        })

  const pflichtfelder = pruefeUeberlassungsvertrag({
    // Geprüft wird gegen den Zustand **nach** der Bitte: 3.3 verlangt die
    // Angaben des § 12 AÜG erst, wenn der Vertrag wirksam werden soll.
    status: 'inRelease',
    customerId: row.customerId,
    supplierId: row.supplierId,
    designatedAsTemporaryWork: row.designatedAsTemporaryWork,
    permitDeclaredId: row.permitDeclaredId,
    requiredQualification: row.requiredQualification,
  })
  const weitereFelder = [
    row.activityRequirements,
    row.essentialWorkingConditions,
    row.safetyConditionsNote,
  ].every((feld) => (feld ?? '').trim() !== '')

  return {
    mandatoryFieldsPresent: pflichtfelder.length === 0 && weitereFelder,
    designatedAsTemporaryWork: row.designatedAsTemporaryWork,
    permitValid: erlaubnis.hasAcceptedValidPermit,
    bothMasterAgreementsActive: kundenvertrag && lieferantenvertrag,
    rateForQualificationPresent: satz > 0,
    bothReleasesPresent:
      teile.bothReleasesPresent ??
      (row.customerReleasedAt !== null && row.supplierReleasedAt !== null),
    contractDocumentPresent: teile.contractDocumentPresent ?? row.documents.length > 0,
    withdrawalReason: teile.withdrawalReason ?? null,
    validityElapsed: row.validTo !== null && row.validTo.getTime() < evaluationDate.getTime(),
    terminationReason: teile.terminationReason ?? null,
    terminationRequestedByParty: teile.terminationRequestedByParty ?? false,
    permitMeldung: erlaubnis.meldung,
  }
}

function leereTatsachen(): TemporaryWorkAgreementFacts {
  return {
    mandatoryFieldsPresent: false,
    designatedAsTemporaryWork: false,
    permitValid: false,
    bothMasterAgreementsActive: false,
    rateForQualificationPresent: false,
    bothReleasesPresent: false,
    contractDocumentPresent: false,
    withdrawalReason: null,
    validityElapsed: false,
    terminationReason: null,
    terminationRequestedByParty: false,
  }
}

/* ------------------------------------------------------------------ */
/* Was die Oberfläche anbietet                                         */
/* ------------------------------------------------------------------ */

/**
 * Die Übergänge, die **diese** Identität aus diesem Zustand auslösen darf.
 *
 * Geprüft wird der Zustand (4.8.2), die auslösende Rolle und das Recht samt
 * Zielstatus (2.2, [49]) — **nicht** die Vorbedingungen. Die bleiben draußen,
 * weil eine fehlende Vorbedingung behebbar ist und die Oberfläche sagen soll,
 * **was** fehlt, statt den Weg zu verstecken. Eine Ausnahme: wer schon
 * freigegeben hat, bekommt den Knopf nicht mehr — das heilt kein Eingabefeld.
 */
function offeredTransitions(
  row: LoadedAgreement,
  identity: LoadedIdentity,
): readonly { readonly name: TemporaryWorkAgreementTransitionName; readonly label: string }[] {
  const zustand = row.status as TemporaryWorkAgreementState
  const namen: readonly TemporaryWorkAgreementTransitionName[] = [
    'requestRelease',
    'release',
    'withdraw',
    'terminate',
  ]
  return namen.flatMap((name) => {
    const definition = TEMPORARY_WORK_AGREEMENT_MODEL.transitions[name]
    const ausZustaenden: readonly string[] = definition.from
    if (!ausZustaenden.includes(zustand)) return []
    if (name === 'release') {
      const eigeneSeite =
        identity.tenant.id === row.customer.tenantId
          ? row.customerReleasedAt
          : identity.tenant.id === row.supplier.tenantId
            ? row.supplierReleasedAt
            : undefined
      if (eigeneSeite === undefined || eigeneSeite !== null) return []
    }
    const auslösende: readonly string[] = definition.roles
    const grants = identity.subject.grants.filter((eintrag) => auslösende.includes(eintrag.roleCode))
    if (grants.length === 0) return []
    const erlaubt = checkPermission(
      { ...identity.subject, grants },
      'transition',
      refFor(row, definition.to),
    ).allowed
    return erlaubt ? [{ name, label: definition.label }] : []
  })
}

/**
 * Was einer Freigabebitte heute entgegensteht — als Sätze aus der
 * Spezifikation, gelesen aus dem Modell und nicht hier aufgezählt: so kann die
 * Liste nicht veralten.
 */
function unmetForRelease(
  zustand: TemporaryWorkAgreementState,
  facts: TemporaryWorkAgreementFacts,
): readonly string[] {
  if (zustand !== 'draft') return []
  return TEMPORARY_WORK_AGREEMENT_MODEL.transitions.requestRelease.preconditions
    .filter((bedingung) => !bedingung.isSatisfied(facts))
    .map((bedingung) => bedingung.description)
}

/* ------------------------------------------------------------------ */
/* Die Urkunde (3.10, Textform nach § 126b BGB)                        */
/* ------------------------------------------------------------------ */

/**
 * Der Wortlaut der Urkunde.
 *
 * § 126b BGB verlangt eine **lesbare** Erklärung, die die **Person des
 * Erklärenden nennt**, auf einem dauerhaften Datenträger. Deshalb stehen hier
 * beide Parteien, beide freigebenden Personen mit Zeitpunkt und der
 * vollständige Inhalt des Vertrags — und deshalb ist der Text **Klartext**
 * und kein Verweis auf Datensätze, die sich ändern können.
 *
 * Die Gliederung folgt § 12 Abs. 1 AÜG: Parteien, Erlaubniserklärung des
 * Verleihers (Satz 3), Angaben des Entleihers (Satz 4) — dazu § 11 Abs. 6 AÜG
 * für den Arbeitsschutz und die kaufmännischen Vereinbarungen.
 */
function urkundentext(
  row: LoadedAgreement,
  stand: {
    readonly customerReleasedAt?: Date | null
    readonly supplierReleasedAt?: Date | null
    readonly customerReleasedByName: string
    readonly supplierReleasedByName: string
    readonly geschlossenAm: Date
  },
): string {
  const zeile = (titel: string, wert: string | null) => `${titel}: ${wert ?? '—'}`
  const zeitpunkt = (wert: Date | null | undefined) =>
    wert == null ? '—' : wert.toISOString().slice(0, 16).replace('T', ' ')
  return [
    `ARBEITNEHMERÜBERLASSUNGSVERTRAG ${row.agreementNumber}`,
    '',
    'Dieser Vertrag wird in Textform geschlossen (§ 12 Abs. 1 Satz 1 AÜG,',
    '§ 126b BGB). Er bezeichnet die Überlassung ausdrücklich als',
    'Arbeitnehmerüberlassung (§ 1 Abs. 1 Satz 5 AÜG).',
    '',
    '1. Vertragsparteien',
    zeile('   Entleiher', `${row.customer.legalName} (${row.customer.customerNumber})`),
    zeile('   Verleiher', `${row.supplier.legalName} (${row.supplier.supplierNumber})`),
    '   Der Vendor Manager des Vermittlungsverfahrens ist nicht Vertragspartei',
    '   und überlässt nicht selbst (§ 1 Abs. 1 Satz 3 AÜG).',
    '',
    '2. Laufzeit',
    zeile('   Beginn', tag(row.validFrom)),
    zeile('   Ende', tag(row.validTo) ?? 'unbefristet'),
    '',
    '3. Erlaubnis des Verleihers (§ 12 Abs. 1 Satz 3 AÜG)',
    zeile('   Erlaubnisnummer', row.permitDeclared?.permitNumber ?? null),
    zeile('   Erteilt durch', row.permitDeclared?.issuingAuthority ?? null),
    zeile(
      '   Gültig',
      row.permitDeclared === null
        ? null
        : `ab ${tag(row.permitDeclared.validFrom)}${
            row.permitDeclared.validTo === null
              ? ' (unbefristet)'
              : ` bis ${tag(row.permitDeclared.validTo)}`
          }`,
    ),
    '',
    '4. Angaben des Entleihers (§ 12 Abs. 1 Satz 4 AÜG)',
    zeile('   Besondere Merkmale der Tätigkeit', row.activityRequirements),
    zeile('   Erforderliche Qualifikation', row.requiredQualification),
    zeile('   Wesentliche Arbeitsbedingungen', row.essentialWorkingConditions),
    '',
    '5. Arbeitsschutz (§ 11 Abs. 6 AÜG)',
    `   ${row.safetyConditionsNote ?? '—'}`,
    '',
    '6. Vergütung und Abrechnung',
    zeile('   Zuschlagsvereinbarung', row.premiumTerms),
    zeile(
      '   Stundenrundung',
      `${RUNDUNG_EINHEIT[row.hourRoundingUnit] ?? row.hourRoundingUnit}, ` +
        `${RUNDUNG_RICHTUNG[row.hourRoundingMode] ?? row.hourRoundingMode}, ` +
        `${RUNDUNG_EBENE[row.hourRoundingLevel] ?? row.hourRoundingLevel}`,
    ),
    zeile(
      '   Zahlungsziel',
      row.paymentTermsDays === null ? null : `${row.paymentTermsDays} Tage`,
    ),
    zeile(
      '   Kündigungsfrist',
      row.noticePeriodDays === null ? null : `${row.noticePeriodDays} Tage`,
    ),
    '',
    '7. Freigaben (§ 126b BGB — Nennung der Person des Erklärenden)',
    zeile(
      '   Entleiher',
      `${stand.customerReleasedByName || '—'} am ${zeitpunkt(stand.customerReleasedAt)}`,
    ),
    zeile(
      '   Verleiher',
      `${stand.supplierReleasedByName || '—'} am ${zeitpunkt(stand.supplierReleasedAt)}`,
    ),
    '',
    `Geschlossen am ${zeitpunkt(stand.geschlossenAm)}. Die Überlassung darf erst`,
    'nach diesem Zeitpunkt beginnen (§ 12 Abs. 1 AÜG); maßgebend für die',
    'rechtliche Einordnung ist die tatsächliche Durchführung (§ 12 Abs. 1',
    'Satz 2 AÜG).',
  ].join('\n')
}

/* ------------------------------------------------------------------ */
/* Hilfsmittel                                                         */
/* ------------------------------------------------------------------ */

function refFor(row: LoadedAgreement, targetStatus?: string) {
  return temporaryWorkAgreementRef({
    tenantId: row.tenantId,
    status: row.status,
    customerTenant: row.customer.tenantId,
    supplierTenant: row.supplier.tenantId,
    ...(targetStatus === undefined ? {} : { targetStatus }),
  })
}

function leerAlsNull(wert: string | null): string | null {
  const getrimmt = (wert ?? '').trim()
  return getrimmt === '' ? null : getrimmt
}

/** Dieselbe Zählweise wie in `lib/services/documents.ts` (3.0). */
async function naechsteDokumentnummer(): Promise<string> {
  const count = await prisma.document.count()
  const year = new Date().getUTCFullYear()
  return `DOK-${year}-${String(count + 1).padStart(4, '0')}`
}
