/**
 * Fachdienst **Organisationsvertrag und Preisanlage** — SPEC **3.3** (Objekte)
 * sowie **4.8.1** und **4.8.3** (Statusmodelle).
 *
 * Zwei Objekte in einem Dienst, weil sie zusammengehören: die Preisanlage ist
 * die „Anlage 1" **zum Kundenvertrag** und hat ohne ihn keinen Sinn (3.3).
 * Beide gehören dem Vendor-Manager-Mandanten, beide pflegt `MA` — und beide waren
 * bis heute die letzten Objekte aus Kapitel 4, die ein Statusmodell hatten,
 * aber keinen Weg, es auszulösen.
 *
 * **Drei Dinge, die hier fachlich tragen:**
 *
 *  1. **Keine Kettenwirkung** (4.8.1). Der Organisationsvertrag ist
 *     Voraussetzung für das **Entstehen** eines Überlassungsvertrags, nicht
 *     für dessen Fortbestand: einen Vertrag zwischen zwei Dritten beendet der
 *     Vendor Manager nicht, indem er seinen eigenen beendet. Bestehen bei der
 *     Kündigung noch aktive AÜV, ist das ein **Eskalationsanlass**.
 *  2. **Status und Gültigkeit sind zweierlei** (4.8.3). Der Status sagt, ob
 *     die Anlage *vereinbart* ist; `validFrom` sagt, ab welchem
 *     **Leistungstag** sie gilt. Eine Preisrunde wird vereinbart, bevor sie
 *     wirkt — deshalb darf eine Anlage `active` sein, bevor sie gilt.
 *  3. **Eine Preisrunde ändert nichts, sie erzeugt** (3.3). Es gibt hier
 *     keine Änderungsfunktion für eine aktive Anlage: die neue Anlage
 *     verdrängt die alte, indem ihr `validFrom` deren `validTo` setzt — und
 *     für die Tage davor bleibt die alte maßgeblich (3.9).
 */
import { protokolliere, protokolliereGetrennt } from '../audit/record'
import {
  ablehnungsEintrag,
  systemUebergangsEintrag,
  uebergangsEintrag,
} from '../audit/transitions'
import { checkPermission } from '../authz/check'
import type { LoadedIdentity } from '../identity/loadSubject'
import {
  pruefePreisanlage,
  pruefePreisposition,
  pruefeRahmenvertrag,
} from '../masterdata/invariants'
import { prisma } from '../prisma'
import { attemptTransition } from '../status/machine'
import {
  MASTER_AGREEMENT_MODEL,
  MASTER_AGREEMENT_STATE_LABELS,
  RATE_CARD_MODEL,
  RATE_CARD_STATE_LABELS,
  type MasterAgreementFacts,
  type MasterAgreementState,
  type MasterAgreementTransitionName,
  type RateCardFacts,
  type RateCardState,
  type RateCardTransitionName,
} from '../status/masterAgreement'
import { benachrichtigeUebergang } from './notifications'
import {
  asFailure,
  failure,
  masterAgreementRef,
  protokollbezug,
  rateCardRef,
  success,
  verweigere,
  type ActionResult,
} from './common'

/* ------------------------------------------------------------------ */
/* Laden                                                               */
/* ------------------------------------------------------------------ */

export interface MasterAgreementStatusView {
  readonly id: string
  readonly agreementNumber: string
  readonly agreementType: string
  readonly counterparty: string
  readonly validFrom: string
  readonly validTo: string | null
  readonly feeRatePercent: string | null
  readonly status: MasterAgreementState
  readonly statusLabel: string
  readonly terminationReason: string | null
  /** Aktive Überlassungsverträge der Gegenpartei — die Eskalation aus 4.8.1. */
  readonly activeTemporaryWorkAgreements: number
  readonly availableTransitions: readonly {
    readonly name: MasterAgreementTransitionName
    readonly label: string
  }[]
  readonly blockers: readonly string[]
}

export interface RateCardStatusView {
  readonly id: string
  readonly rateCardNumber: string
  readonly customer: string
  readonly validFrom: string
  readonly validTo: string | null
  readonly currency: string
  readonly status: RateCardState
  readonly statusLabel: string
  readonly itemCount: number
  readonly baseRates: readonly { readonly level: string; readonly rate: string }[]
  readonly availableTransitions: readonly {
    readonly name: RateCardTransitionName
    readonly label: string
  }[]
  readonly blockers: readonly string[]
}

export interface AgreementOverview {
  readonly agreements: readonly MasterAgreementStatusView[]
  readonly rateCards: readonly RateCardStatusView[]
  readonly mayCreate: boolean
  readonly customers: readonly { readonly id: string; readonly label: string }[]
  readonly suppliers: readonly { readonly id: string; readonly label: string }[]
  /** Kundenverträge, an die eine Preisanlage gehängt werden kann (3.3). */
  readonly customerAgreements: readonly { readonly id: string; readonly label: string }[]
}

const AGREEMENT_INCLUDE = {
  customer: { select: { id: true, tenantId: true, legalName: true } },
  supplier: { select: { id: true, tenantId: true, legalName: true } },
} as const

const RATE_CARD_INCLUDE = {
  items: { where: { deactivatedAt: null } },
  masterAgreement: { include: { customer: { select: { id: true, tenantId: true, legalName: true } } } },
} as const

function tag(value: Date | null): string | null {
  return value === null ? null : value.toISOString().slice(0, 10)
}

/**
 * Verträge und Preisanlagen mit ihrem Zustand, den möglichen Übergängen und
 * dem, was einem Inkraftsetzen heute entgegensteht (4.8).
 *
 * Gelistet wird, was `checkPermission` erlaubt (2.3). Die **Blocker** stehen
 * im Klartext und nicht als fehlender Knopf — dieselbe Linie wie beim
 * Lieferantenstatus und beim Überlassungsvertrag.
 */
export async function loadAgreementStatus(
  identity: LoadedIdentity,
  evaluationDate: Date = new Date(),
): Promise<AgreementOverview> {
  const agreements = await prisma.masterAgreement.findMany({
    include: AGREEMENT_INCLUDE,
    orderBy: { agreementNumber: 'asc' },
  })
  const rateCards = await prisma.rateCard.findMany({
    include: RATE_CARD_INCLUDE,
    orderBy: { rateCardNumber: 'asc' },
  })
  // [48]: die Preisanlage eines Kunden sehen die Lieferanten mit **aktivem**
  // Überlassungsvertrag bei ihm.
  const vertraege = await prisma.temporaryWorkAgreement.findMany({
    where: { status: 'active' },
    select: { customerId: true, supplierId: true, supplier: { select: { tenantId: true } } },
  })
  const lieferantenJeKunde = new Map<string, string[]>()
  for (const vertrag of vertraege) {
    const bisher = lieferantenJeKunde.get(vertrag.customerId) ?? []
    bisher.push(vertrag.supplier.tenantId)
    lieferantenJeKunde.set(vertrag.customerId, bisher)
  }

  const sichtbareVertraege: MasterAgreementStatusView[] = []
  for (const row of agreements) {
    const ref = masterAgreementRef({
      tenantId: row.tenantId,
      status: row.status,
      customerTenant: row.customer?.tenantId ?? null,
      supplierTenant: row.supplier?.tenantId ?? null,
    })
    if (!checkPermission(identity.subject, 'read', ref).allowed) continue

    const laufende = vertraege.filter(
      (vertrag) =>
        (row.customerId !== null && vertrag.customerId === row.customerId) ||
        (row.supplierId !== null && vertrag.supplierId === row.supplierId),
    ).length
    const facts = await vertragstatsachen(row, evaluationDate)
    sichtbareVertraege.push({
      id: row.id,
      agreementNumber: row.agreementNumber,
      agreementType: row.agreementType,
      counterparty: row.customer?.legalName ?? row.supplier?.legalName ?? '—',
      validFrom: tag(row.validFrom) ?? '',
      validTo: tag(row.validTo),
      feeRatePercent: row.feeRatePercent?.toString() ?? null,
      status: row.status as MasterAgreementState,
      statusLabel: MASTER_AGREEMENT_STATE_LABELS[row.status as MasterAgreementState],
      terminationReason: row.terminationReason,
      activeTemporaryWorkAgreements: laufende,
      availableTransitions: vertragsuebergaenge(row, identity),
      blockers: MASTER_AGREEMENT_MODEL.transitions.activate.preconditions
        .filter((bedingung) => !bedingung.isSatisfied(facts))
        .map((bedingung) => bedingung.description),
    })
  }

  const sichtbareAnlagen: RateCardStatusView[] = []
  for (const row of rateCards) {
    const ref = rateCardRef({
      tenantId: row.tenantId,
      status: row.status,
      customerTenant: row.masterAgreement.customer?.tenantId ?? null,
      disclosedSupplierTenants: lieferantenJeKunde.get(row.masterAgreement.customerId ?? '') ?? [],
    })
    if (!checkPermission(identity.subject, 'read', ref).allowed) continue

    const facts = await anlagentatsachen(row, evaluationDate)
    sichtbareAnlagen.push({
      id: row.id,
      rateCardNumber: row.rateCardNumber,
      customer: row.masterAgreement.customer?.legalName ?? '—',
      validFrom: tag(row.validFrom) ?? '',
      validTo: tag(row.validTo),
      currency: row.currency,
      status: row.status as RateCardState,
      statusLabel: RATE_CARD_STATE_LABELS[row.status as RateCardState],
      itemCount: row.items.length,
      baseRates: row.items
        .filter((position) => position.itemType === 'baseRate')
        .map((position) => ({
          level: position.qualificationLevel ?? '—',
          rate: position.hourlyRate?.toString() ?? '—',
        })),
      availableTransitions: anlagenuebergaenge(row, identity, lieferantenJeKunde),
      blockers: RATE_CARD_MODEL.transitions.activate.preconditions
        .filter((bedingung) => !bedingung.isSatisfied(facts))
        .map((bedingung) => bedingung.description),
    })
  }

  const mayCreate = checkPermission(identity.subject, 'create', {
    type: 'masterAgreement',
    tenantId: identity.tenant.id,
    tenantType: 'operator',
  }).allowed

  const kunden = mayCreate
    ? await prisma.customer.findMany({ orderBy: { customerNumber: 'asc' } })
    : []
  const lieferanten = mayCreate
    ? await prisma.supplier.findMany({ orderBy: { supplierNumber: 'asc' } })
    : []

  return {
    agreements: sichtbareVertraege,
    rateCards: sichtbareAnlagen,
    mayCreate,
    customers: kunden.map((kunde) => ({
      id: kunde.id,
      label: `${kunde.customerNumber} — ${kunde.legalName}`,
    })),
    suppliers: lieferanten.map((lieferant) => ({
      id: lieferant.id,
      label: `${lieferant.supplierNumber} — ${lieferant.legalName}`,
    })),
    customerAgreements: agreements
      .filter(
        (row) => row.agreementType === 'customerAgreement' && row.status !== 'terminated',
      )
      .map((row) => ({
        id: row.id,
        label: `${row.agreementNumber} — ${row.customer?.legalName ?? '—'} (${row.status})`,
      })),
  }
}

/* ------------------------------------------------------------------ */
/* Organisationsvertrag (4.8.1)                                        */
/* ------------------------------------------------------------------ */

export interface NewMasterAgreementInput {
  readonly agreementNumber: string
  readonly agreementType: 'customerAgreement' | 'supplierAgreement'
  readonly counterpartyId: string
  readonly validFrom: Date
  readonly validTo: Date | null
  readonly paymentTermsDays: number | null
  /** Pflicht beim Lieferantenvertrag (1.2, 3.3) — Grundlage der Gebühr. */
  readonly feeRatePercent: number | null
}

export async function createMasterAgreement(
  identity: LoadedIdentity,
  input: NewMasterAgreementInput,
): Promise<ActionResult> {
  const nummer = input.agreementNumber.trim()
  if (nummer === '') return failure('Die Vertragsnummer ist Pflicht (3.3).')
  if (input.validTo !== null && input.validTo.getTime() < input.validFrom.getTime()) {
    return failure('Das Ende der Laufzeit liegt vor ihrem Beginn (3.3).')
  }
  if (await prisma.masterAgreement.findUnique({ where: { agreementNumber: nummer } })) {
    return failure(`Die Vertragsnummer „${nummer}" ist vergeben (3.3).`)
  }

  const kunde =
    input.agreementType === 'customerAgreement'
      ? await prisma.customer.findUnique({ where: { id: input.counterpartyId } })
      : null
  const lieferant =
    input.agreementType === 'supplierAgreement'
      ? await prisma.supplier.findUnique({ where: { id: input.counterpartyId } })
      : null
  if (kunde === null && lieferant === null) return failure('Unbekannte Gegenpartei (3.3).')

  const verletzungen = pruefeRahmenvertrag({
    agreementType: input.agreementType,
    customerId: kunde?.id ?? null,
    supplierId: lieferant?.id ?? null,
    feeRatePercent: input.feeRatePercent,
  })
  const erste = verletzungen[0]
  if (erste !== undefined) return failure(`${erste.feld}: ${erste.grund}`, erste.specReference)

  const resource = masterAgreementRef({
    tenantId: identity.tenant.id,
    status: 'draft',
    customerTenant: kunde?.tenantId ?? null,
    supplierTenant: lieferant?.tenantId ?? null,
  })
  const outcome = attemptTransition(MASTER_AGREEMENT_MODEL, 'create', {
    currentStatus: null,
    subject: identity.subject,
    resource,
    facts: {
      mandatoryFieldsPresent: true,
      feeRatePresentIfSupplier:
        input.agreementType !== 'supplierAgreement' || input.feeRatePercent !== null,
      noOverlappingActive: true,
      validityElapsed: false,
      terminationReason: null,
    },
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('masterAgreement', nummer, identity.tenant.id),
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
      const vertrag = await tx.masterAgreement.create({
        data: {
          tenantId: identity.tenant.id,
          agreementNumber: nummer,
          agreementType: input.agreementType,
          customerId: kunde?.id ?? null,
          supplierId: lieferant?.id ?? null,
          validFrom: input.validFrom,
          validTo: input.validTo,
          paymentTermsDays: input.paymentTermsDays,
          feeRatePercent: input.feeRatePercent,
          status: 'draft',
          createdById: identity.user.id,
        },
      })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('masterAgreement', vertrag.id, vertrag.tenantId),
          userId: identity.user.id,
          occurredAt: new Date(),
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Der Organisationsvertrag konnte nicht angelegt werden')
  }
  return success(
    `${outcome.label}: ${nummer} mit ${kunde?.legalName ?? lieferant?.legalName ?? ''} steht als ` +
      `Entwurf (${outcome.specReference}). In Kraft setzt ihn ein eigener Übergang (4.8.1).`,
  )
}

export interface MasterAgreementTransitionInput {
  readonly id: string
  readonly transition: Extract<MasterAgreementTransitionName, 'activate' | 'terminate'>
  readonly terminationReason?: string | null
}

export async function transitionMasterAgreement(
  identity: LoadedIdentity,
  input: MasterAgreementTransitionInput,
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const row = await prisma.masterAgreement.findUnique({
    where: { id: input.id },
    include: AGREEMENT_INCLUDE,
  })
  if (row === null) return failure('Unbekannter Organisationsvertrag.')

  const facts = await vertragstatsachen(row, evaluationDate, {
    terminationReason: input.terminationReason ?? null,
  })
  const definition = MASTER_AGREEMENT_MODEL.transitions[input.transition]
  const outcome = attemptTransition(MASTER_AGREEMENT_MODEL, input.transition, {
    currentStatus: row.status as MasterAgreementState,
    subject: identity.subject,
    resource: masterAgreementRef({
      tenantId: row.tenantId,
      status: row.status,
      customerTenant: row.customer?.tenantId ?? null,
      supplierTenant: row.supplier?.tenantId ?? null,
    }),
    facts,
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('masterAgreement', row.id, row.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusFrom: row.status,
        statusTo: definition.to,
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  // **Keine Kettenwirkung** (4.8.1): die Überlassungsverträge der Gegenpartei
  // laufen weiter. Bestehen welche, ist das die Eskalation an `MA` — und
  // nicht der Anlass, sie zu beenden.
  const laufende = await prisma.temporaryWorkAgreement.count({
    where: {
      status: 'active',
      ...(row.customerId !== null ? { customerId: row.customerId } : {}),
      ...(row.supplierId !== null ? { supplierId: row.supplierId } : {}),
    },
  })

  try {
    await prisma.$transaction(async (tx) => {
      await tx.masterAgreement.update({
        where: { id: row.id },
        data: {
          status: outcome.to,
          updatedById: identity.user.id,
          ...(input.transition === 'terminate'
            ? {
                terminationReason: input.terminationReason,
                terminatedAt: evaluationDate,
                terminatedById: identity.user.id,
              }
            : {}),
        },
      })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('masterAgreement', row.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
          reason: input.terminationReason ?? null,
        }),
      )
      // Die Eskalation aus 4.8.1 ist **bedingt**: „wenn noch aktive
      // Überlassungsverträge der Gegenpartei bestehen". Beim Inkraftsetzen
      // ist die Zeile unbedingt — sie meldet der Gegenpartei ihren Vertrag.
      if (input.transition !== 'terminate' || laufende > 0) {
        await benachrichtigeUebergang(tx, {
          ...protokollbezug('masterAgreement', row.id, row.tenantId),
          uebergang: input.transition,
          statusFrom: outcome.from,
          statusTo: outcome.to,
          bezeichnung: `Organisationsvertrag ${row.agreementNumber}`,
          begruendung: input.terminationReason ?? null,
          lage: {
            operator: row.tenantId,
            customer: row.customer?.tenantId ?? null,
            supplier: row.supplier?.tenantId ?? null,
          },
          raisedAt: evaluationDate,
        })
      }
    })
  } catch (error) {
    return asFailure(error, 'Der Statuswechsel am Organisationsvertrag konnte nicht gespeichert werden')
  }

  const hinweis =
    input.transition === 'terminate' && laufende > 0
      ? ` Zu dieser Gegenpartei bestehen noch ${laufende} aktive Überlassungsvertrag/-verträge — ` +
        'sie laufen weiter (4.8.1, keine Kettenwirkung). Der Vendor Manager ist eskaliert worden.'
      : ''
  return success(
    `${outcome.label}: ${row.agreementNumber} steht jetzt auf ` +
      `„${MASTER_AGREEMENT_STATE_LABELS[outcome.to]}" (${outcome.specReference}).${hinweis}`,
  )
}

/* ------------------------------------------------------------------ */
/* Preisanlage (4.8.3)                                                 */
/* ------------------------------------------------------------------ */

export interface NewRateCardInput {
  readonly masterAgreementId: string
  readonly rateCardNumber: string
  readonly validFrom: Date
  readonly currency: string
  /** Grundleistungssätze: je Zeile eine Qualifikationsstufe und ihr Satz. */
  readonly baseRates: readonly { readonly qualificationLevel: string; readonly hourlyRate: number }[]
}

/**
 * Legt eine Preisanlage mit ihren Grundleistungssätzen an (3.3, 4.8.3).
 *
 * **Eine Preisrunde erzeugt eine neue Anlage** — deshalb gibt es hier kein
 * Ändern: die neue Anlage tritt ab ihrem `validFrom` an die Stelle der alten,
 * und für die Tage davor bleibt die alte maßgeblich (3.9). Zuschlagssätze
 * trägt dieser Weg noch nicht; sie werden gepflegt wie bisher.
 */
export async function createRateCard(
  identity: LoadedIdentity,
  input: NewRateCardInput,
): Promise<ActionResult> {
  const nummer = input.rateCardNumber.trim()
  if (nummer === '') return failure('Die Nummer der Preisanlage ist Pflicht (3.3).')
  if (await prisma.rateCard.findUnique({ where: { rateCardNumber: nummer } })) {
    return failure(`Die Nummer „${nummer}" ist vergeben (3.3).`)
  }
  const vertrag = await prisma.masterAgreement.findUnique({
    where: { id: input.masterAgreementId },
    include: AGREEMENT_INCLUDE,
  })
  if (vertrag === null) return failure('Unbekannter Organisationsvertrag.')

  const anlagenfehler = pruefePreisanlage({ agreementType: vertrag.agreementType })
  const ersterAnlagenfehler = anlagenfehler[0]
  if (ersterAnlagenfehler !== undefined) {
    return failure(
      `${ersterAnlagenfehler.feld}: ${ersterAnlagenfehler.grund}`,
      ersterAnlagenfehler.specReference,
    )
  }
  if (input.baseRates.length === 0) {
    return failure(
      'Eine Preisanlage ohne Position ist keine: sie trägt mindestens einen Verrechnungssatz ' +
        '(3.3, 4.8.3).',
      'SPEC 4.8.3, — → draft',
    )
  }
  for (const satz of input.baseRates) {
    const verletzungen = pruefePreisposition({
      itemType: 'baseRate',
      qualificationLevel: satz.qualificationLevel,
      hourlyRate: satz.hourlyRate,
      premiumTypeId: null,
      premiumValue: null,
    })
    const erste = verletzungen[0]
    if (erste !== undefined) return failure(`${erste.feld}: ${erste.grund}`, erste.specReference)
  }

  const resource = rateCardRef({
    tenantId: identity.tenant.id,
    status: 'draft',
    customerTenant: vertrag.customer?.tenantId ?? null,
  })
  const outcome = attemptTransition(RATE_CARD_MODEL, 'create', {
    currentStatus: null,
    subject: identity.subject,
    resource,
    facts: {
      belongsToCustomerAgreement: vertrag.agreementType === 'customerAgreement',
      mandatoryFieldsPresent: input.currency.trim() !== '' && input.baseRates.length > 0,
      noDuplicateStart: true,
      baseRatesUnique: true,
      successorInForce: false,
    },
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('rateCard', nummer, identity.tenant.id),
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
      const anlage = await tx.rateCard.create({
        data: {
          tenantId: identity.tenant.id,
          rateCardNumber: nummer,
          masterAgreementId: vertrag.id,
          validFrom: input.validFrom,
          currency: input.currency.trim(),
          status: 'draft',
          createdById: identity.user.id,
          items: {
            create: input.baseRates.map((satz) => ({
              itemType: 'baseRate' as const,
              qualificationLevel: satz.qualificationLevel.trim(),
              hourlyRate: satz.hourlyRate,
              createdById: identity.user.id,
            })),
          },
        },
      })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('rateCard', anlage.id, anlage.tenantId),
          userId: identity.user.id,
          occurredAt: new Date(),
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Die Preisanlage konnte nicht angelegt werden')
  }
  return success(
    `${outcome.label}: ${nummer} für ${vertrag.customer?.legalName ?? ''} mit ` +
      `${input.baseRates.length} Satz/Sätzen, gültig ab ${tag(input.validFrom)} ` +
      `(${outcome.specReference}). Vereinbart wird sie mit dem Inkraftsetzen — und sie darf ` +
      'aktiv sein, bevor sie gilt (4.8.3).',
  )
}

export async function transitionRateCard(
  identity: LoadedIdentity,
  input: { readonly id: string; readonly transition: Extract<RateCardTransitionName, 'activate'> },
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const row = await prisma.rateCard.findUnique({
    where: { id: input.id },
    include: RATE_CARD_INCLUDE,
  })
  if (row === null) return failure('Unbekannte Preisanlage.')

  const facts = await anlagentatsachen(row, evaluationDate)
  const definition = RATE_CARD_MODEL.transitions[input.transition]
  const lieferanten = await prisma.temporaryWorkAgreement.findMany({
    where: { status: 'active', customerId: row.masterAgreement.customerId ?? '' },
    select: { supplier: { select: { tenantId: true } } },
  })
  const outcome = attemptTransition(RATE_CARD_MODEL, input.transition, {
    currentStatus: row.status as RateCardState,
    subject: identity.subject,
    resource: rateCardRef({
      tenantId: row.tenantId,
      status: row.status,
      customerTenant: row.masterAgreement.customer?.tenantId ?? null,
      disclosedSupplierTenants: lieferanten.map((eintrag) => eintrag.supplier.tenantId),
    }),
    facts,
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        bezug: protokollbezug('rateCard', row.id, row.tenantId),
        userId: identity.user.id,
        occurredAt: evaluationDate,
        statusFrom: row.status,
        statusTo: definition.to,
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  // **Die Vorgängeranlage wird befristet** (4.8.3, Nebenwirkung): ihr `validTo`
  // ist der Tag **vor** dem Beginn der neuen. Ihr Status bleibt `active`, bis
  // die neue wirklich gilt — das besorgt der Systemübergang (4.0, Regel 10).
  const vortag = new Date(row.validFrom.getTime() - 24 * 60 * 60 * 1000)
  const vorgaenger = await prisma.rateCard.findMany({
    where: {
      id: { not: row.id },
      status: 'active',
      validFrom: { lt: row.validFrom },
      masterAgreement: {
        agreementType: 'customerAgreement',
        customerId: row.masterAgreement.customerId ?? '',
      },
    },
    orderBy: { validFrom: 'desc' },
  })
  const unmittelbarerVorgaenger = vorgaenger[0]

  try {
    await prisma.$transaction(async (tx) => {
      await tx.rateCard.update({
        where: { id: row.id },
        data: { status: outcome.to, updatedById: identity.user.id },
      })
      if (unmittelbarerVorgaenger !== undefined) {
        await tx.rateCard.update({
          where: { id: unmittelbarerVorgaenger.id },
          data: { validTo: vortag, updatedById: identity.user.id },
        })
      }
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('rateCard', row.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
          reason:
            unmittelbarerVorgaenger === undefined
              ? null
              : `${unmittelbarerVorgaenger.rateCardNumber} gilt bis ${tag(vortag)} (4.8.3).`,
        }),
      )
      await benachrichtigeUebergang(tx, {
        ...protokollbezug('rateCard', row.id, row.tenantId),
        uebergang: input.transition,
        statusFrom: outcome.from,
        statusTo: outcome.to,
        bezeichnung: `Preisanlage ${row.rateCardNumber}`,
        lage: {
          operator: row.tenantId,
          customer: row.masterAgreement.customer?.tenantId ?? null,
          // **Jeder** Lieferant mit aktivem AÜV bei diesem Kunden bekommt
          // seine eigene Nachricht ([48], 2.3 Regel 2).
          supplier: lieferanten.map((eintrag) => eintrag.supplier.tenantId),
        },
        raisedAt: evaluationDate,
      })
    })
  } catch (error) {
    return asFailure(error, 'Die Preisanlage konnte nicht in Kraft gesetzt werden')
  }

  const abgeloest =
    unmittelbarerVorgaenger === undefined
      ? ''
      : ` ${unmittelbarerVorgaenger.rateCardNumber} gilt noch bis ${tag(vortag)}; für ` +
        'Leistungstage davor bleibt sie maßgeblich (3.9).'
  return success(
    `${outcome.label}: ${row.rateCardNumber} ist vereinbart und gilt ab ` +
      `${tag(row.validFrom)} (${outcome.specReference}).${abgeloest}`,
  )
}

/* ------------------------------------------------------------------ */
/* Systemübergänge (4.0, Regel 10)                                     */
/* ------------------------------------------------------------------ */

/**
 * Die beiden zeitgesteuerten Übergänge aus 4.8 — im Übergangslauf, ohne
 * Benutzer.
 *
 * Beide **nehmen** eine Möglichkeit und gewähren keine (4.0, Regel 4): der
 * abgelaufene Organisationsvertrag lässt keine neue Ausschreibung und keine
 * neue Einladung mehr zu, die abgelöste Preisanlage trägt keine neuen
 * Leistungstage mehr. Was vorher entstanden ist, bleibt.
 */
export async function vertraegeUndAnlagenAblaufen(
  evaluationDate: Date = new Date(),
): Promise<readonly string[]> {
  const log: string[] = []

  const vertraege = await prisma.masterAgreement.findMany({
    where: { status: 'active', validTo: { not: null, lt: evaluationDate } },
    include: AGREEMENT_INCLUDE,
  })
  for (const row of vertraege) {
    const facts = await vertragstatsachen(row, evaluationDate)
    const outcome = attemptTransition(MASTER_AGREEMENT_MODEL, 'expire', {
      currentStatus: 'active',
      resource: masterAgreementRef({
        tenantId: row.tenantId,
        status: row.status,
        customerTenant: row.customer?.tenantId ?? null,
        supplierTenant: row.supplier?.tenantId ?? null,
      }),
      facts,
    })
    if (!outcome.applied) continue
    await prisma.$transaction(async (tx) => {
      await tx.masterAgreement.update({ where: { id: row.id }, data: { status: 'expired' } })
      await protokolliere(
        tx,
        systemUebergangsEintrag({
          outcome,
          bezug: protokollbezug('masterAgreement', row.id, row.tenantId),
          occurredAt: evaluationDate,
          reason: `Laufzeit bis ${tag(row.validTo)} verstrichen.`,
        }),
      )
      await benachrichtigeUebergang(tx, {
        ...protokollbezug('masterAgreement', row.id, row.tenantId),
        uebergang: 'expire',
        statusFrom: outcome.from,
        statusTo: outcome.to,
        bezeichnung: `Organisationsvertrag ${row.agreementNumber}`,
        lage: {
          operator: row.tenantId,
          customer: row.customer?.tenantId ?? null,
          supplier: row.supplier?.tenantId ?? null,
        },
        raisedAt: evaluationDate,
      })
    })
    log.push(`Organisationsvertrag ${row.agreementNumber}: ${outcome.label} (4.8.1)`)
  }

  const anlagen = await prisma.rateCard.findMany({
    where: { status: 'active' },
    include: RATE_CARD_INCLUDE,
  })
  for (const row of anlagen) {
    const facts = await anlagentatsachen(row, evaluationDate)
    const outcome = attemptTransition(RATE_CARD_MODEL, 'expire', {
      currentStatus: 'active',
      resource: rateCardRef({
        tenantId: row.tenantId,
        status: row.status,
        customerTenant: row.masterAgreement.customer?.tenantId ?? null,
      }),
      facts,
    })
    if (!outcome.applied) continue
    await prisma.$transaction(async (tx) => {
      await tx.rateCard.update({ where: { id: row.id }, data: { status: 'expired' } })
      await protokolliere(
        tx,
        systemUebergangsEintrag({
          outcome,
          bezug: protokollbezug('rateCard', row.id, row.tenantId),
          occurredAt: evaluationDate,
          reason: 'Eine Nachfolgeanlage desselben Kunden gilt (4.8.3).',
        }),
      )
      await benachrichtigeUebergang(tx, {
        ...protokollbezug('rateCard', row.id, row.tenantId),
        uebergang: 'expire',
        statusFrom: outcome.from,
        statusTo: outcome.to,
        bezeichnung: `Preisanlage ${row.rateCardNumber}`,
        lage: {
          operator: row.tenantId,
          customer: row.masterAgreement.customer?.tenantId ?? null,
        },
        raisedAt: evaluationDate,
      })
    })
    log.push(`Preisanlage ${row.rateCardNumber}: ${outcome.label} (4.8.3)`)
  }

  return log
}

/* ------------------------------------------------------------------ */
/* Tatsachen erheben                                                   */
/* ------------------------------------------------------------------ */

type GeladenerVertrag = Awaited<
  ReturnType<typeof prisma.masterAgreement.findMany<{ include: typeof AGREEMENT_INCLUDE }>>
>[number]

type GeladeneAnlage = Awaited<
  ReturnType<typeof prisma.rateCard.findMany<{ include: typeof RATE_CARD_INCLUDE }>>
>[number]

async function vertragstatsachen(
  row: GeladenerVertrag,
  evaluationDate: Date,
  teile: { readonly terminationReason?: string | null } = {},
): Promise<MasterAgreementFacts> {
  // **Überlappung** heißt: dieselbe Art, dieselbe Gegenpartei, und die
  // Laufzeiten berühren sich (4.8.1). Ein Nachfolgevertrag, der nach dem Ende
  // des alten beginnt, ist keine Überlappung — sonst wäre eine Verlängerung
  // nicht abbildbar.
  const andere = await prisma.masterAgreement.findMany({
    where: {
      id: { not: row.id },
      status: 'active',
      agreementType: row.agreementType,
      ...(row.customerId !== null ? { customerId: row.customerId } : {}),
      ...(row.supplierId !== null ? { supplierId: row.supplierId } : {}),
    },
  })
  const ueberlappend = andere.some(
    (eintrag) =>
      (row.validTo === null || eintrag.validFrom <= row.validTo) &&
      (eintrag.validTo === null || eintrag.validTo >= row.validFrom),
  )

  return {
    mandatoryFieldsPresent:
      row.agreementNumber.trim() !== '' && (row.customerId !== null || row.supplierId !== null),
    feeRatePresentIfSupplier:
      row.agreementType !== 'supplierAgreement' || row.feeRatePercent !== null,
    noOverlappingActive: !ueberlappend,
    validityElapsed: row.validTo !== null && row.validTo.getTime() < evaluationDate.getTime(),
    terminationReason: teile.terminationReason ?? row.terminationReason,
  }
}

async function anlagentatsachen(
  row: GeladeneAnlage,
  evaluationDate: Date,
): Promise<RateCardFacts> {
  const kundeId = row.masterAgreement.customerId ?? ''
  const andere = await prisma.rateCard.findMany({
    where: {
      id: { not: row.id },
      status: 'active',
      masterAgreement: { agreementType: 'customerAgreement', customerId: kundeId },
    },
  })
  const grundsaetze = row.items.filter((position) => position.itemType === 'baseRate')
  const schluessel = grundsaetze.map(
    (position) => `${position.qualificationLevel ?? ''}|${position.siteId ?? ''}`,
  )

  return {
    belongsToCustomerAgreement: row.masterAgreement.agreementType === 'customerAgreement',
    mandatoryFieldsPresent: row.currency.trim() !== '' && row.items.length > 0,
    noDuplicateStart: !andere.some(
      (eintrag) => eintrag.validFrom.getTime() === row.validFrom.getTime(),
    ),
    baseRatesUnique: new Set(schluessel).size === schluessel.length,
    // **Abgelöst** ist die Anlage erst, wenn die Nachfolgerin wirklich gilt —
    // nicht schon, wenn sie vereinbart ist (4.8.3).
    successorInForce: andere.some(
      (eintrag) =>
        eintrag.validFrom.getTime() > row.validFrom.getTime() &&
        eintrag.validFrom.getTime() <= evaluationDate.getTime(),
    ),
  }
}

/* ------------------------------------------------------------------ */
/* Was die Oberfläche anbietet                                         */
/* ------------------------------------------------------------------ */

function vertragsuebergaenge(
  row: GeladenerVertrag,
  identity: LoadedIdentity,
): readonly { readonly name: MasterAgreementTransitionName; readonly label: string }[] {
  const zustand = row.status as MasterAgreementState
  const namen: readonly MasterAgreementTransitionName[] = ['activate', 'terminate']
  return namen.flatMap((name) => {
    const definition = MASTER_AGREEMENT_MODEL.transitions[name]
    const aus: readonly string[] = definition.from
    if (!aus.includes(zustand)) return []
    const rollen: readonly string[] = definition.roles
    const grants = identity.subject.grants.filter((eintrag) => rollen.includes(eintrag.roleCode))
    if (grants.length === 0) return []
    const erlaubt = checkPermission({ ...identity.subject, grants }, 'transition', {
      ...masterAgreementRef({
        tenantId: row.tenantId,
        status: row.status,
        customerTenant: row.customer?.tenantId ?? null,
        supplierTenant: row.supplier?.tenantId ?? null,
      }),
      targetStatus: definition.to,
    }).allowed
    return erlaubt ? [{ name, label: definition.label }] : []
  })
}

function anlagenuebergaenge(
  row: GeladeneAnlage,
  identity: LoadedIdentity,
  lieferantenJeKunde: ReadonlyMap<string, readonly string[]>,
): readonly { readonly name: RateCardTransitionName; readonly label: string }[] {
  const zustand = row.status as RateCardState
  const definition = RATE_CARD_MODEL.transitions.activate
  const aus: readonly string[] = definition.from
  if (!aus.includes(zustand)) return []
  const rollen: readonly string[] = definition.roles
  const grants = identity.subject.grants.filter((eintrag) => rollen.includes(eintrag.roleCode))
  if (grants.length === 0) return []
  const erlaubt = checkPermission({ ...identity.subject, grants }, 'transition', {
    ...rateCardRef({
      tenantId: row.tenantId,
      status: row.status,
      customerTenant: row.masterAgreement.customer?.tenantId ?? null,
      disclosedSupplierTenants: lieferantenJeKunde.get(row.masterAgreement.customerId ?? '') ?? [],
    }),
    targetStatus: definition.to,
  }).allowed
  return erlaubt ? [{ name: 'activate' as const, label: definition.label }] : []
}
