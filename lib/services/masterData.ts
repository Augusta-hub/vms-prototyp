/**
 * Fachdienst Stammdaten — SPEC 3.1 (Kunde, Standort, Kostenstelle), 3.2
 * (Lieferant, AÜG-Erlaubnis) und 3.3 (Rahmenvertrag, Preisliste,
 * Tarifzuordnung, Vergleichsentgelt).
 *
 * Zwei Regeln bestimmen den Aufbau jeder Funktion hier:
 *
 *  1. **Jeder** Zugriff läuft über `checkPermission` (2.2, 2.3). Es gibt in
 *     diesem Modul keine eigene Rechtelogik und keine Abkürzung „der Vendor Manager
 *     darf ja ohnehin".
 *  2. **Jede Liste** unterliegt derselben Grenze wie die Detailansicht (2.3,
 *     Grundsatz). Gelistet wird deshalb, was die Prüffunktion für diese
 *     Identität erlaubt — und in der Fassung, die lib/visibility/projections.ts
 *     daraus macht.
 *  3. **Jede Anlage trägt ihren Audit-Eintrag** (3.12, Nummer 1), geschrieben
 *     in derselben Transaktion; jede Verweigerung ebenfalls, in einer eigenen
 *     (`verweigere`). Deshalb prüfen die Funktionen hier **vor** dem Schreiben
 *     und nicht mitten in der Transaktion: ein verweigerter Versuch würde
 *     seinen eigenen Eintrag zurückrollen.
 */
import type { FederalState, MunicipalHoliday } from '@prisma/client'
import { schreibEintrag } from '../audit/entry'
import { protokolliere, protokolliereGetrennt } from '../audit/record'
import { ablehnungsEintrag, uebergangsEintrag } from '../audit/transitions'
import { checkPermission, type ResourceRef, type Subject } from '../authz/check'
import type { LoadedIdentity } from '../identity/loadSubject'
import { pruefeErlaubnis, pruefeZeitmodell } from '../masterdata/invariants'
import { attemptTransition } from '../status/machine'
import { SUPPLIER_MODEL, type SupplierFacts } from '../status/supplier'
import { prisma } from '../prisma'
import { concealedFields, project } from '../visibility/projections'
import {
  asFailure,
  collectiveAgreementRef,
  comparableWageRef,
  costCenterRef,
  customerRef,
  failure,
  loadEngagements,
  masterAgreementRef,
  protokollbezug,
  rateCardRef,
  siteRef,
  success,
  supplierPermitRef,
  supplierRef,
  verweigere,
  type ActionResult,
  type Engagements,
} from './common'

/**
 * Vorbelegung der Tatsachen aus 4.6 für die **Anlage**: dort ist nichts von
 * dem erhoben, was das Freischalten später verlangt — es gibt noch keinen
 * Rahmenvertrag, keine Erlaubnis und keinen Nachweis. Die Vorbedingungen der
 * Anlage lesen diese Felder nicht; sie stehen hier, damit der Vertrag
 * vollständig ist und nicht, weil sie etwas behaupten.
 */
const LEERE_LIEFERANTENTATSACHEN: SupplierFacts = {
  supplierNumber: '',
  legalName: '',
  addressComplete: false,
  contactCount: 0,
  hasActiveMasterAgreement: false,
  hasCollectiveAgreement: false,
  hasAcceptedValidPermit: false,
  mandatoryDocumentsPresent: false,
  blockReason: null,
  blockedById: null,
  actingUserId: '',
  unblockReason: null,
  reactivationReason: null,
  validTo: null,
  runningAssignments: 0,
  evaluationDate: new Date(0),
}

/** Eine Zeile einer Liste in der sichtbaren Fassung (2.3). */
export interface VisibleRow<T> {
  readonly id: string
  readonly fields: Partial<T>
  /** Felder, die eine Fußnote dieser Rolle nicht zeigt — benannt, nicht verschwiegen. */
  readonly concealed: readonly string[]
}

export interface CustomerFields {
  readonly customerNumber: string
  readonly legalName: string
  readonly addressCity: string
  readonly industrySector: string | null
  readonly corporateGroup: string | null
  readonly contacts: string
  readonly validFrom: string
  readonly validTo: string | null
}

export interface SiteFields {
  readonly siteNumber: string
  readonly name: string
  readonly customer: string
  readonly addressCity: string
  /** Bundesland (3.1) — es bestimmt die Feiertage der Arbeitstagfristen (4.0). */
  readonly federalState: string | null
  readonly standardWeeklyHours: string | null
  readonly safetyBriefingRequired: string
  readonly validFrom: string
}

export interface CostCenterFields {
  readonly costCenterNumber: string
  readonly name: string
  readonly customer: string
  readonly site: string | null
  readonly budgetAmount: string | null
  readonly validFrom: string
}

export interface SupplierFields {
  readonly supplierNumber: string
  readonly legalName: string
  readonly addressCity: string
  readonly status: string
  readonly collectiveAgreement: string | null
  readonly contacts: string
  readonly validFrom: string
}

export interface PermitFields {
  readonly supplier: string
  readonly permitNumber: string
  readonly issuingAuthority: string
  readonly permitType: string
  readonly issuedOn: string
  readonly validFrom: string
  readonly validTo: string | null
  readonly restrictions: string | null
  readonly certificateDocumentRef: string | null
  readonly verificationStatus: string
}

export interface AgreementFields {
  readonly agreementNumber: string
  readonly agreementType: string
  readonly counterparty: string
  readonly validFrom: string
  readonly validTo: string | null
  readonly paymentTermsDays: string | null
  /**
   * Der Gebührensatz des Vendor Managers (1.2, 3.3) — nur am
   * **Lieferanten**-Organisationsvertrag, denn der Lieferant trägt die Gebühr.
   * Am Kundenvertrag leer.
   */
  readonly feeRatePercent: string | null
  readonly status: string
}

export interface RateCardItemFields {
  readonly itemType: string
  readonly qualificationLevel: string | null
  readonly hourlyRate: string | null
  readonly premiumValue: string | null
}

export interface RateCardFields {
  readonly rateCardNumber: string
  readonly counterparty: string
  readonly currency: string
  readonly status: string
  readonly validFrom: string
}

/**
 * Das Zeitmodell eines Standorts (3.8). Es trägt **keine** eigene Zeile in
 * 2.2: es folgt der Zeile seines Hauptobjekts, des Standorts (2.2, Lesart) —
 * wie die Preisposition der Preisanlage folgt.
 */
export interface TimeModelFields {
  readonly name: string
  readonly site: string
  readonly customer: string
  readonly recordingMode: string
  readonly validFrom: string
  readonly validTo: string | null
  /** „Mo 06:00–14:30" je Wochentag, lesbar statt als Minutenzahl. */
  readonly windows: string
  readonly breaks: string
}

export interface CollectiveAgreementFields {
  readonly collectiveAgreement: string
  readonly appliesToType: string
  readonly target: string
  readonly maxAssignmentDurationMonths: string | null
  readonly equalPayDeadlineMonths: string | null
  readonly industryPremiumScheme: string | null
  readonly validFrom: string
}

export interface ComparableWageFields {
  readonly site: string
  readonly activityKey: string
  readonly comparableWage: string
  readonly currency: string
  readonly wageSource: string
  readonly validFrom: string
  readonly reportedAt: string
}

export interface MasterDataView {
  readonly customers: readonly VisibleRow<CustomerFields>[]
  readonly sites: readonly VisibleRow<SiteFields>[]
  readonly costCenters: readonly VisibleRow<CostCenterFields>[]
  readonly suppliers: readonly VisibleRow<SupplierFields>[]
  readonly permits: readonly VisibleRow<PermitFields>[]
  readonly agreements: readonly VisibleRow<AgreementFields>[]
  readonly rateCards: readonly (VisibleRow<RateCardFields> & {
    readonly items: readonly VisibleRow<RateCardItemFields>[]
  })[]
  readonly collectiveAgreements: readonly VisibleRow<CollectiveAgreementFields>[]
  readonly comparableWages: readonly VisibleRow<ComparableWageFields>[]
  readonly timeModels: readonly VisibleRow<TimeModelFields>[]
}

/** Auswahllisten für die Anlegeformulare, auf das Sichtbare begrenzt. */
export interface MasterDataOptions {
  readonly customers: readonly { readonly id: string; readonly label: string }[]
  readonly sites: readonly {
    readonly id: string
    readonly label: string
    readonly customerId: string
  }[]
  readonly suppliers: readonly { readonly id: string; readonly label: string }[]
  readonly collectiveAgreements: readonly { readonly id: string; readonly label: string }[]
  /**
   * Darf diese Identität ein solches Objekt **anlegen** (Operation `A` in
   * 2.2)? Entschieden hier und nicht in der Oberfläche: die Seite stellt dar,
   * sie entscheidet nicht. Ein Formular, das trotzdem abgeschickt wird,
   * scheitert ein zweites Mal am Dienst.
   */
  readonly mayCreate: {
    readonly customer: boolean
    readonly site: boolean
    readonly costCenter: boolean
    readonly supplier: boolean
    readonly supplierPermit: boolean
    readonly comparableWageEntry: boolean
    readonly timeModel: boolean
  }
}

const DATE = (value: Date | null): string | null =>
  value === null ? null : value.toISOString().slice(0, 10)

const REQUIRED_DATE = (value: Date): string => value.toISOString().slice(0, 10)

export async function loadMasterData(identity: LoadedIdentity): Promise<MasterDataView> {
  const engagements = await loadEngagements()
  const subject = identity.subject

  const customers = await prisma.customer.findMany({
    include: { contacts: true, customerCollectiveAgreement: true },
    orderBy: { customerNumber: 'asc' },
  })
  const sites = await prisma.site.findMany({
    include: { customer: true },
    orderBy: [{ customer: { customerNumber: 'asc' } }, { siteNumber: 'asc' }],
  })
  const costCenters = await prisma.costCenter.findMany({
    include: { customer: true, site: true },
    orderBy: [{ customer: { customerNumber: 'asc' } }, { costCenterNumber: 'asc' }],
  })
  const suppliers = await prisma.supplier.findMany({
    include: { contacts: true, supplierCollectiveAgreement: true },
    orderBy: { supplierNumber: 'asc' },
  })
  const permits = await prisma.supplierPermit.findMany({
    include: { supplier: true },
    orderBy: [{ supplier: { supplierNumber: 'asc' } }, { validFrom: 'asc' }],
  })
  const agreements = await prisma.masterAgreement.findMany({
    include: { customer: true, supplier: true },
    orderBy: { agreementNumber: 'asc' },
  })
  const rateCards = await prisma.rateCard.findMany({
    include: {
      items: { orderBy: { itemType: 'asc' } },
      masterAgreement: { include: { customer: true, supplier: true } },
    },
    orderBy: { rateCardNumber: 'asc' },
  })
  // [48]: welche Lieferantenmandanten die Preisanlage eines Kunden sehen — die
  // mit **aktivem** Überlassungsvertrag bei ihm (3.3). Einmal geladen und nach
  // Kunde gruppiert, statt je Anlage erneut gefragt.
  const vertraege = await prisma.temporaryWorkAgreement.findMany({
    where: { status: 'active' },
    select: { customerId: true, supplier: { select: { tenantId: true } } },
  })
  const lieferantenMitVertrag = new Map<string, string[]>()
  for (const vertrag of vertraege) {
    const bisher = lieferantenMitVertrag.get(vertrag.customerId) ?? []
    bisher.push(vertrag.supplier.tenantId)
    lieferantenMitVertrag.set(vertrag.customerId, bisher)
  }
  const collectiveAgreements = await prisma.collectiveAgreementAssignment.findMany({
    include: { customerTarget: true, supplierTarget: true, siteTarget: true },
    orderBy: { validFrom: 'asc' },
  })
  const comparableWages = await prisma.comparableWageEntry.findMany({
    include: { site: true },
    orderBy: [{ activityKey: 'asc' }, { validFrom: 'asc' }],
  })
  const timeModels = await prisma.timeModel.findMany({
    include: {
      site: { include: { customer: true } },
      windows: { orderBy: { weekday: 'asc' } },
      breaks: { orderBy: [{ weekday: 'asc' }, { fromMinute: 'asc' }] },
    },
    orderBy: [{ site: { siteNumber: 'asc' } }, { validFrom: 'asc' }],
  })

  return {
    customers: visible(subject, customers, (customer) => ({
      id: customer.id,
      ref: customerRef(customer, engagements),
      fields: {
        customerNumber: customer.customerNumber,
        legalName: customer.legalName,
        addressCity: customer.addressCity,
        industrySector: customer.industrySector,
        corporateGroup: customer.corporateGroup,
        contacts: customer.contacts.map((contact) => contact.name).join(', '),
        validFrom: REQUIRED_DATE(customer.validFrom),
        validTo: DATE(customer.validTo),
      },
    })),

    sites: visible(subject, sites, (site) => ({
      id: site.id,
      ref: siteRef(site, engagements),
      fields: {
        siteNumber: site.siteNumber,
        name: site.name,
        customer: site.customer.legalName,
        addressCity: site.addressCity,
        federalState: site.federalState,
        standardWeeklyHours: site.standardWeeklyHours?.toString() ?? null,
        safetyBriefingRequired: site.safetyBriefingRequired ? 'ja' : 'nein',
        validFrom: REQUIRED_DATE(site.validFrom),
      },
    })),

    costCenters: visible(subject, costCenters, (costCenter) => ({
      id: costCenter.id,
      ref: costCenterRef(costCenter),
      fields: {
        costCenterNumber: costCenter.costCenterNumber,
        name: costCenter.name,
        customer: costCenter.customer.legalName,
        site: costCenter.site?.name ?? null,
        budgetAmount: costCenter.budgetAmount?.toString() ?? null,
        validFrom: REQUIRED_DATE(costCenter.validFrom),
      },
    })),

    suppliers: visible(subject, suppliers, (supplier) => ({
      id: supplier.id,
      ref: supplierRef(supplier, engagements),
      fields: {
        supplierNumber: supplier.supplierNumber,
        legalName: supplier.legalName,
        addressCity: supplier.addressCity,
        status: supplier.status,
        collectiveAgreement: supplier.supplierCollectiveAgreement?.collectiveAgreement ?? null,
        contacts: supplier.contacts.map((contact) => contact.name).join(', '),
        validFrom: REQUIRED_DATE(supplier.validFrom),
      },
    })),

    permits: visible(subject, permits, (permit) => ({
      id: permit.id,
      ref: supplierPermitRef(permit, engagements),
      fields: {
        supplier: permit.supplier.legalName,
        permitNumber: permit.permitNumber,
        issuingAuthority: permit.issuingAuthority,
        permitType: permit.permitType,
        issuedOn: REQUIRED_DATE(permit.issuedOn),
        validFrom: REQUIRED_DATE(permit.validFrom),
        validTo: DATE(permit.validTo),
        restrictions: permit.restrictions,
        certificateDocumentRef: permit.certificateDocumentRef,
        verificationStatus: permit.verificationStatus,
      },
    })),

    agreements: visible(subject, agreements, (agreement) => ({
      id: agreement.id,
      ref: masterAgreementRef({
        tenantId: agreement.tenantId,
        status: agreement.status,
        customerTenant: agreement.customer?.tenantId ?? null,
        supplierTenant: agreement.supplier?.tenantId ?? null,
      }),
      fields: {
        agreementNumber: agreement.agreementNumber,
        agreementType: agreement.agreementType,
        counterparty: agreement.customer?.legalName ?? agreement.supplier?.legalName ?? '—',
        validFrom: REQUIRED_DATE(agreement.validFrom),
        validTo: DATE(agreement.validTo),
        paymentTermsDays: agreement.paymentTermsDays?.toString() ?? null,
        feeRatePercent: agreement.feeRatePercent?.toString() ?? null,
        status: agreement.status,
      },
    })),

    rateCards: rateCards.flatMap((rateCard) => {
      const ref = rateCardRef({
        tenantId: rateCard.tenantId,
        status: rateCard.status,
        customerTenant: rateCard.masterAgreement.customer?.tenantId ?? null,
        // [48]: offengelegt an die Lieferanten mit **aktivem**
        // Überlassungsvertrag bei diesem Kunden. Die Liste steht am Kunden und
        // nicht an der Anlage: die Anlage gilt für alle seine Lieferanten.
        disclosedSupplierTenants: lieferantenMitVertrag.get(
          rateCard.masterAgreement.customerId ?? '',
        ),
      })
      const decision = checkPermission(subject, 'read', ref)
      if (!decision.allowed) return []
      const fields: RateCardFields = {
        rateCardNumber: rateCard.rateCardNumber,
        counterparty:
          rateCard.masterAgreement.customer?.legalName ??
          rateCard.masterAgreement.supplier?.legalName ??
          '—',
        currency: rateCard.currency,
        status: rateCard.status,
        validFrom: REQUIRED_DATE(rateCard.validFrom),
      }
      return [
        {
          id: rateCard.id,
          fields: project(fields, decision) ?? {},
          concealed: concealedFields(decision),
          items: rateCard.items.map((item) => {
            const itemFields: RateCardItemFields = {
              itemType: item.itemType,
              qualificationLevel: item.qualificationLevel,
              hourlyRate: item.hourlyRate?.toString() ?? null,
              premiumValue: item.premiumValue?.toString() ?? null,
            }
            return {
              id: item.id,
              fields: project(itemFields, decision) ?? {},
              concealed: concealedFields(decision),
            }
          }),
        },
      ]
    }),

    collectiveAgreements: visible(subject, collectiveAgreements, (assignment) => ({
      id: assignment.id,
      ref: collectiveAgreementRef({
        tenantId: assignment.tenantId,
        customerTenant:
          assignment.customerTarget?.tenantId ?? assignment.siteTarget?.tenantId ?? null,
        supplierTenant: assignment.supplierTarget?.tenantId ?? null,
      }),
      fields: {
        collectiveAgreement: assignment.collectiveAgreement,
        appliesToType: assignment.appliesToType,
        target:
          assignment.supplierTarget?.legalName ??
          assignment.customerTarget?.legalName ??
          assignment.siteTarget?.name ??
          '—',
        maxAssignmentDurationMonths: assignment.maxAssignmentDurationMonths?.toString() ?? null,
        equalPayDeadlineMonths: assignment.equalPayDeadlineMonths?.toString() ?? null,
        industryPremiumScheme: assignment.industryPremiumScheme,
        validFrom: REQUIRED_DATE(assignment.validFrom),
      },
    })),

    // Das Zeitmodell folgt der Zeile des **Standorts** (2.2, Lesart): wer den
    // Standort sieht, sieht seine Arbeits- und Pausenzeiten — der Lieferant
    // braucht sie, um Zeiten richtig zu erfassen (3.8).
    timeModels: visible(subject, timeModels, (modell) => ({
      id: modell.id,
      ref: siteRef(modell.site, engagements),
      fields: {
        name: modell.name,
        site: modell.site.name,
        customer: modell.site.customer.legalName,
        recordingMode: modell.recordingMode,
        validFrom: REQUIRED_DATE(modell.validFrom),
        validTo: DATE(modell.validTo),
        windows: modell.windows.map(alsFensterText).join(' · '),
        breaks: modell.breaks.map(alsFensterText).join(' · '),
      },
    })),

    comparableWages: visible(subject, comparableWages, (entry) => ({
      id: entry.id,
      ref: comparableWageRef(entry),
      fields: {
        site: entry.site.name,
        activityKey: entry.activityKey,
        comparableWage: entry.comparableWage.toString(),
        currency: entry.currency,
        wageSource: entry.wageSource,
        validFrom: REQUIRED_DATE(entry.validFrom),
        reportedAt: REQUIRED_DATE(entry.reportedAt),
      },
    })),
  }
}

/**
 * Listet, was diese Identität lesen darf, in der sichtbaren Fassung. Ein
 * verweigerter Zugriff erscheint **nicht** als leere Zeile: er erscheint nicht
 * (2.3, Grundsatz).
 */
function visible<TRow, TFields extends object>(
  subject: Subject,
  rows: readonly TRow[],
  describe: (row: TRow) => { id: string; ref: ResourceRef; fields: TFields },
): readonly VisibleRow<TFields>[] {
  return rows.flatMap((row) => {
    const described = describe(row)
    const decision = checkPermission(subject, 'read', described.ref)
    const fields = project(described.fields, decision)
    if (fields === null) return []
    return [{ id: described.id, fields, concealed: concealedFields(decision) }]
  })
}

/** Auswahllisten der Formulare — dieselbe Grenze wie die Listen. */
export async function loadMasterDataOptions(
  identity: LoadedIdentity,
): Promise<MasterDataOptions> {
  const engagements = await loadEngagements()
  const subject = identity.subject

  const customers = await prisma.customer.findMany({ orderBy: { customerNumber: 'asc' } })
  const sites = await prisma.site.findMany({
    include: { customer: true },
    orderBy: { siteNumber: 'asc' },
  })
  const suppliers = await prisma.supplier.findMany({ orderBy: { supplierNumber: 'asc' } })
  const collectiveAgreements = await prisma.collectiveAgreementAssignment.findMany({
    include: { customerTarget: true, supplierTarget: true, siteTarget: true },
  })

  const visibleCustomers = customers.filter(
    (customer) => checkPermission(subject, 'read', customerRef(customer, engagements)).allowed,
  )
  const visibleSites = sites.filter(
    (site) => checkPermission(subject, 'read', siteRef(site, engagements)).allowed,
  )
  const visibleSuppliers = suppliers.filter(
    (supplier) => checkPermission(subject, 'read', supplierRef(supplier, engagements)).allowed,
  )

  // Kunde und Lieferant entstehen **mit** ihrem Mandanten (3.1, 3.2). Geprüft
  // wird deshalb gegen einen Mandanten, den es noch nicht gibt — genau die
  // Lage beim Anlegen. Den wirklichen Mandanten prüft der Dienst später
  // nochmals, in der Transaktion.
  const mayCreate = {
    customer: checkPermission(subject, 'create', {
      type: 'customer',
      tenantId: 'neuer-kundenmandant',
      tenantType: 'customer',
      customerTenantId: 'neuer-kundenmandant',
    }).allowed,
    supplier: checkPermission(subject, 'create', {
      type: 'supplier',
      tenantId: 'neuer-lieferantenmandant',
      tenantType: 'supplier',
      supplierTenantId: 'neuer-lieferantenmandant',
    }).allowed,
    site: visibleCustomers.some(
      (customer) =>
        checkPermission(subject, 'create', {
          ...siteRef({ id: 'neu', tenantId: customer.tenantId }, engagements),
          siteId: undefined,
        }).allowed,
    ),
    costCenter: visibleCustomers.some(
      (customer) =>
        checkPermission(
          subject,
          'create',
          costCenterRef({ id: 'neu', tenantId: customer.tenantId, siteId: null }),
        ).allowed,
    ),
    supplierPermit: visibleSuppliers.some(
      (supplier) =>
        checkPermission(
          subject,
          'create',
          supplierPermitRef({ tenantId: supplier.tenantId, verificationStatus: 'submitted' }, engagements),
        ).allowed,
    ),
    comparableWageEntry: visibleSites.some(
      (site) =>
        checkPermission(
          subject,
          'create',
          comparableWageRef({ tenantId: site.tenantId, siteId: site.id }),
        ).allowed,
    ),
    // Das Zeitmodell folgt der Zeile des Standorts (2.2, Lesart): wer den
    // Standort anlegen darf, legt auch seine Zeitmodelle an.
    timeModel: visibleSites.some(
      (site) => checkPermission(subject, 'create', siteRef(site, engagements)).allowed,
    ),
  }

  return {
    mayCreate,
    customers: visibleCustomers.map((customer) => ({
      id: customer.id,
      label: `${customer.customerNumber} — ${customer.legalName}`,
    })),
    sites: visibleSites.map((site) => ({
      id: site.id,
      customerId: site.customerId,
      label: `${site.siteNumber} — ${site.name} (${site.customer.legalName})`,
    })),
    suppliers: visibleSuppliers.map((supplier) => ({
      id: supplier.id,
      label: `${supplier.supplierNumber} — ${supplier.legalName}`,
    })),
    collectiveAgreements: collectiveAgreements
      .filter(
        (assignment) =>
          checkPermission(
            subject,
            'read',
            collectiveAgreementRef({
              tenantId: assignment.tenantId,
              customerTenant:
                assignment.customerTarget?.tenantId ?? assignment.siteTarget?.tenantId ?? null,
              supplierTenant: assignment.supplierTarget?.tenantId ?? null,
            }),
          ).allowed,
      )
      .map((assignment) => ({
        id: assignment.id,
        label: `${assignment.collectiveAgreement} (${assignment.appliesToType})`,
      })),
  }
}

// ── Anlegen ────────────────────────────────────────────────────────────────

export interface NewCustomerInput {
  readonly customerNumber: string
  readonly legalName: string
  readonly addressStreet: string
  readonly addressPostalCode: string
  readonly addressCity: string
  readonly industrySector: string | null
  readonly contactName: string
  readonly validFrom: Date
}

/**
 * Legt Kunde **und** Mandant an (3.1: „Der Kunde ist ein Mandant").
 *
 * Die Rechteprüfung läuft in der Transaktion, **nachdem** der Mandant
 * existiert: nur dann kann sie auf dem wirklichen Mandanten des neuen Objekts
 * prüfen und nicht auf einer Vermutung. Ein verweigerter Zugriff rollt die
 * Transaktion zurück.
 */
export async function createCustomer(
  identity: LoadedIdentity,
  input: NewCustomerInput,
): Promise<ActionResult> {
  if (input.customerNumber.trim() === '' || input.legalName.trim() === '') {
    return failure('Kundennummer und Firmenname sind Pflicht (3.1).')
  }
  if (input.contactName.trim() === '') {
    return failure('Mindestens ein Ansprechpartner ist Pflicht (3.1).')
  }
  const engagements = await loadEngagements()
  // Geprüft wird **vor** der Anlage des Mandanten, mit einer Platzhalterkennung
  // wie bei `createSite`: der Mandant existiert noch nicht, und die Prüfung
  // fragt an dieser Stelle ohnehin nur, ob diese Identität Kunden anlegen darf
  // (2.2, Zeile 3.1). Innerhalb der Transaktion zu prüfen hätte den
  // verweigerten Versuch mitsamt seinem Protokolleintrag zurückgerollt (3.12).
  const decision = checkPermission(
    identity.subject,
    'create',
    customerRef({ tenantId: 'neu' }, engagements),
  )
  if (!decision.allowed) {
    return verweigere(identity, decision, 'create', 'customer', input.customerNumber)
  }
  try {
    await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          tenantNumber: `M-${input.customerNumber}`,
          tenantType: 'customer',
          displayName: input.legalName,
          createdById: identity.user.id,
        },
      })
      const customer = await tx.customer.create({
        data: {
          tenantId: tenant.id,
          customerNumber: input.customerNumber.trim(),
          legalName: input.legalName.trim(),
          addressStreet: input.addressStreet.trim(),
          addressPostalCode: input.addressPostalCode.trim(),
          addressCity: input.addressCity.trim(),
          addressCountry: 'DE',
          industrySector: input.industrySector,
          validFrom: input.validFrom,
          createdById: identity.user.id,
          contacts: {
            create: [{ name: input.contactName.trim(), createdById: identity.user.id }],
          },
        },
      })
      // 3.11: `organizationRef` ist Pflicht außer beim Vendor Manager.
      await tx.tenant.update({
        where: { id: tenant.id },
        data: { organizationId: customer.id },
      })
      await protokolliere(
        tx,
        schreibEintrag({
          decision,
          operation: 'create',
          bezug: protokollbezug('customer', customer.id, tenant.id),
          userId: identity.user.id,
          occurredAt: new Date(),
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Kunde konnte nicht angelegt werden')
  }
  return success(`Kunde ${input.customerNumber} angelegt, mit eigenem Mandanten (3.1, 3.11).`)
}

export interface NewSiteInput {
  readonly customerId: string
  readonly siteNumber: string
  readonly name: string
  readonly addressStreet: string
  readonly addressPostalCode: string
  readonly addressCity: string
  /**
   * Bundesland des Einsatzorts (3.1). `null` bleibt zulässig: ohne Land gelten
   * nur die bundeseinheitlichen Feiertage (4.0), und das ist besser als ein
   * geratener Wert.
   */
  readonly federalState: FederalState | null
  /**
   * Gemeindegebundene Feiertage dieses Standorts (3.1, 4.0 — *Frage 59*).
   * Leer = nur die Feiertage des Landes.
   */
  readonly municipalHolidays: readonly MunicipalHoliday[]
  readonly standardWeeklyHours: number | null
  readonly safetyBriefingRequired: boolean
  readonly validFrom: Date
}

export async function createSite(
  identity: LoadedIdentity,
  input: NewSiteInput,
): Promise<ActionResult> {
  const customer = await prisma.customer.findUnique({ where: { id: input.customerId } })
  if (customer === null) return failure('Unbekannter Kunde.')
  if (input.siteNumber.trim() === '' || input.name.trim() === '') {
    return failure('Standortnummer und Bezeichnung sind Pflicht (3.1).')
  }

  const engagements = await loadEngagements()
  const decision = checkPermission(identity.subject, 'create', {
    ...siteRef({ id: 'neu', tenantId: customer.tenantId }, engagements),
    // Die Zuständigkeit (3.11) kann einen Standort erst einschränken, wenn er
    // existiert; die Anlage prüft deshalb ohne `siteId`.
    siteId: undefined,
  })
  if (!decision.allowed) {
    return verweigere(identity, decision, 'create', 'site', input.siteNumber, customer.tenantId)
  }

  try {
    await prisma.$transaction(async (tx) => {
      const site = await tx.site.create({
        data: {
          tenantId: customer.tenantId,
          customerId: customer.id,
          siteNumber: input.siteNumber.trim(),
          name: input.name.trim(),
          addressStreet: input.addressStreet.trim(),
          addressPostalCode: input.addressPostalCode.trim(),
          addressCity: input.addressCity.trim(),
          addressCountry: 'DE',
          federalState: input.federalState,
          municipalHolidays: [...input.municipalHolidays],
          standardWeeklyHours: input.standardWeeklyHours,
          safetyBriefingRequired: input.safetyBriefingRequired,
          validFrom: input.validFrom,
          createdById: identity.user.id,
        },
      })
      await protokolliere(
        tx,
        schreibEintrag({
          decision,
          operation: 'create',
          bezug: protokollbezug('site', site.id, site.tenantId),
          userId: identity.user.id,
          occurredAt: new Date(),
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Standort konnte nicht angelegt werden')
  }
  return success(`Standort ${input.siteNumber} angelegt.`)
}

export interface NewCostCenterInput {
  readonly customerId: string
  readonly costCenterNumber: string
  readonly name: string
  readonly siteId: string | null
  readonly validFrom: Date
}

export async function createCostCenter(
  identity: LoadedIdentity,
  input: NewCostCenterInput,
): Promise<ActionResult> {
  const customer = await prisma.customer.findUnique({ where: { id: input.customerId } })
  if (customer === null) return failure('Unbekannter Kunde.')
  if (input.costCenterNumber.trim() === '' || input.name.trim() === '') {
    return failure('Kostenstellennummer und Bezeichnung sind Pflicht (3.1).')
  }

  const decision = checkPermission(
    identity.subject,
    'create',
    costCenterRef({ id: 'neu', tenantId: customer.tenantId, siteId: input.siteId }),
  )
  if (!decision.allowed) {
    return verweigere(
      identity,
      decision,
      'create',
      'costCenter',
      input.costCenterNumber,
      customer.tenantId,
    )
  }

  try {
    await prisma.$transaction(async (tx) => {
      const costCenter = await tx.costCenter.create({
        data: {
          tenantId: customer.tenantId,
          customerId: customer.id,
          costCenterNumber: input.costCenterNumber.trim(),
          name: input.name.trim(),
          siteId: input.siteId,
          validFrom: input.validFrom,
          createdById: identity.user.id,
        },
      })
      await protokolliere(
        tx,
        schreibEintrag({
          decision,
          operation: 'create',
          bezug: protokollbezug('costCenter', costCenter.id, costCenter.tenantId),
          userId: identity.user.id,
          occurredAt: new Date(),
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Kostenstelle konnte nicht angelegt werden')
  }
  return success(`Kostenstelle ${input.costCenterNumber} angelegt.`)
}

export interface NewSupplierInput {
  readonly supplierNumber: string
  readonly legalName: string
  readonly addressStreet: string
  readonly addressPostalCode: string
  readonly addressCity: string
  readonly contactName: string
  readonly validFrom: Date
}

/**
 * Legt Lieferant **und** Mandant an (3.2). Der Lieferant entsteht in
 * `onboarding` — das ist der Anfangszustand aus 4.6, kein Vorgriff: 4.6 nennt
 * `— → onboarding` ausdrücklich als Anlage durch `MA`.
 */
export async function createSupplier(
  identity: LoadedIdentity,
  input: NewSupplierInput,
): Promise<ActionResult> {
  const engagements = await loadEngagements()
  // Die Anlage ist der Übergang `— → onboarding` aus 4.6 — mit seiner
  // auslösenden Rolle und seinen Vorbedingungen. Sie hier noch einmal von Hand
  // zu prüfen wäre eine zweite Fassung derselben Zeile.
  //
  // Geprüft wird **vor** der Transaktion, mit einer Platzhalterkennung für den
  // noch nicht angelegten Mandanten: ein abgelehnter Versuch soll seinen
  // Protokolleintrag behalten (3.12), und der wäre in der Transaktion mit
  // zurückgerollt.
  const outcome = attemptTransition(SUPPLIER_MODEL, 'create', {
    currentStatus: null,
    subject: identity.subject,
    resource: supplierRef({ tenantId: 'neu', status: 'onboarding' }, engagements),
    facts: {
      ...LEERE_LIEFERANTENTATSACHEN,
      supplierNumber: input.supplierNumber,
      legalName: input.legalName,
      addressComplete:
        input.addressStreet.trim() !== '' &&
        input.addressPostalCode.trim() !== '' &&
        input.addressCity.trim() !== '',
      contactCount: input.contactName.trim() === '' ? 0 : 1,
      actingUserId: identity.user.id,
      evaluationDate: input.validFrom,
    },
  })
  if (!outcome.applied) {
    await protokolliereGetrennt(
      ablehnungsEintrag({
        rejection: outcome.rejection,
        // Kein Objekt und kein Mandant des Objekts: die fachliche Kennung und
        // der Mandant des Handelnden treten ein (*offene Frage 44*).
        bezug: protokollbezug('supplier', input.supplierNumber, identity.tenant.id),
        userId: identity.user.id,
        occurredAt: new Date(),
        statusTo: 'onboarding',
        operation: 'create',
      }),
    )
    return failure(outcome.rejection.reason, outcome.rejection.specReference)
  }

  try {
    await prisma.$transaction(async (tx) => {
      const tenant = await tx.tenant.create({
        data: {
          tenantNumber: `M-${input.supplierNumber}`,
          tenantType: 'supplier',
          displayName: input.legalName,
          createdById: identity.user.id,
        },
      })
      const supplier = await tx.supplier.create({
        data: {
          tenantId: tenant.id,
          supplierNumber: input.supplierNumber.trim(),
          legalName: input.legalName.trim(),
          addressStreet: input.addressStreet.trim(),
          addressPostalCode: input.addressPostalCode.trim(),
          addressCity: input.addressCity.trim(),
          addressCountry: 'DE',
          status: 'onboarding',
          validFrom: input.validFrom,
          createdById: identity.user.id,
          contacts: {
            create: [{ name: input.contactName.trim(), createdById: identity.user.id }],
          },
        },
      })
      await tx.tenant.update({
        where: { id: tenant.id },
        data: { organizationId: supplier.id },
      })
      await protokolliere(
        tx,
        uebergangsEintrag({
          outcome,
          bezug: protokollbezug('supplier', supplier.id, tenant.id),
          userId: identity.user.id,
          occurredAt: new Date(),
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Lieferant konnte nicht angelegt werden')
  }
  return success(
    `Lieferant ${input.supplierNumber} angelegt, Status onboarding (4.6), mit eigenem Mandanten.`,
  )
}

export interface NewPermitInput {
  readonly supplierId: string
  readonly permitNumber: string
  readonly issuingAuthority: string
  readonly permitType: 'fixedTerm' | 'unlimited'
  readonly issuedOn: Date
  readonly validFrom: Date
  readonly validTo: Date | null
  readonly certificateDocumentRef: string | null
}

export async function createSupplierPermit(
  identity: LoadedIdentity,
  input: NewPermitInput,
): Promise<ActionResult> {
  const supplier = await prisma.supplier.findUnique({ where: { id: input.supplierId } })
  if (supplier === null) return failure('Unbekannter Lieferant.')
  if (input.permitNumber.trim() === '' || input.issuingAuthority.trim() === '') {
    return failure('Erlaubnisnummer und Erlaubnisbehörde sind Pflicht (3.2).')
  }
  // Die Invarianten aus 3.2 stehen in lib/masterdata/invariants.ts — dort, wohin
  // das Schema an `validTo` verweist, und nicht zweimal.
  const verletzungen = pruefeErlaubnis({
    permitType: input.permitType,
    validFrom: input.validFrom,
    validTo: input.validTo,
    verificationStatus: 'submitted',
    verifiedAt: null,
    verifiedById: null,
    rejectionReason: null,
  })
  const erste = verletzungen[0]
  if (erste !== undefined) return failure(`${erste.feld}: ${erste.grund}`, erste.specReference)

  const engagements = await loadEngagements()
  const decision = checkPermission(
    identity.subject,
    'create',
    supplierPermitRef({ tenantId: supplier.tenantId, verificationStatus: 'submitted' }, engagements),
  )
  if (!decision.allowed) {
    return verweigere(
      identity,
      decision,
      'create',
      'supplierPermit',
      input.permitNumber,
      supplier.tenantId,
    )
  }

  try {
    await prisma.$transaction(async (tx) => {
      const permit = await tx.supplierPermit.create({
        data: {
          tenantId: supplier.tenantId,
          supplierId: supplier.id,
          permitNumber: input.permitNumber.trim(),
          issuingAuthority: input.issuingAuthority.trim(),
          permitType: input.permitType,
          issuedOn: input.issuedOn,
          validFrom: input.validFrom,
          validTo: input.validTo,
          certificateDocumentRef: input.certificateDocumentRef,
          // Der Nachweis entsteht als eingereicht; die Anerkennung ist die
          // Handlung des MD (Fußnote [34], Nachweisfluss 5.4.3).
          verificationStatus: 'submitted',
          createdById: identity.user.id,
        },
      })
      await protokolliere(
        tx,
        schreibEintrag({
          decision,
          operation: 'create',
          bezug: protokollbezug('supplierPermit', permit.id, permit.tenantId),
          userId: identity.user.id,
          occurredAt: new Date(),
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Erlaubnis konnte nicht angelegt werden')
  }
  return success(`Erlaubnis ${input.permitNumber} eingereicht (Anerkennung durch MD, 5.4.3).`)
}

export interface NewComparableWageInput {
  readonly siteId: string
  readonly activityKey: string
  readonly comparableWage: number
  readonly wageSource: 'collectiveAgreement' | 'companyAgreement' | 'individualContract' | 'estimate'
  readonly validFrom: Date
}

export async function createComparableWageEntry(
  identity: LoadedIdentity,
  input: NewComparableWageInput,
): Promise<ActionResult> {
  const site = await prisma.site.findUnique({ where: { id: input.siteId } })
  if (site === null) return failure('Unbekannter Standort.')
  if (input.activityKey.trim() === '') return failure('Die Tätigkeit ist Pflicht (3.3).')
  if (!Number.isFinite(input.comparableWage) || input.comparableWage <= 0) {
    return failure('Das Vergleichsentgelt ist ein Betrag je Stunde größer null (3.3).')
  }

  const decision = checkPermission(
    identity.subject,
    'create',
    comparableWageRef({ tenantId: site.tenantId, siteId: site.id }),
  )
  if (!decision.allowed) {
    return verweigere(
      identity,
      decision,
      'create',
      'comparableWageEntry',
      input.activityKey,
      site.tenantId,
    )
  }

  try {
    await prisma.$transaction(async (tx) => {
      const eintrag = await tx.comparableWageEntry.create({
        data: {
          tenantId: site.tenantId,
          siteId: site.id,
          activityKey: input.activityKey.trim(),
          comparableWage: input.comparableWage,
          currency: 'EUR',
          validFrom: input.validFrom,
          wageSource: input.wageSource,
          reportedAt: new Date(),
          reportedById: identity.user.id,
          createdById: identity.user.id,
        },
      })
      await protokolliere(
        tx,
        schreibEintrag({
          decision,
          operation: 'create',
          bezug: protokollbezug('comparableWageEntry', eintrag.id, eintrag.tenantId),
          userId: identity.user.id,
          occurredAt: new Date(),
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Vergleichsentgelt konnte nicht angelegt werden')
  }
  return success(`Vergleichsentgelt für „${input.activityKey}" gemeldet (3.3, Grundlage 5.2).`)
}

/* ------------------------------------------------------------------ */
/* Zeitmodell (3.8)                                                    */
/* ------------------------------------------------------------------ */

/** Ein Fenster des Modells — Arbeitszeit oder Pause (3.8). */
export interface NewTimeModelWindowInput {
  readonly weekday: number
  readonly fromMinute: number
  readonly toMinute: number
}

export interface NewTimeModelInput {
  readonly siteId: string
  readonly name: string
  readonly recordingMode: 'shiftSchedule' | 'actualMinutes'
  readonly validFrom: Date
  readonly validTo: Date | null
  readonly windows: readonly NewTimeModelWindowInput[]
  readonly breaks: readonly NewTimeModelWindowInput[]
}

/**
 * Legt ein Zeitmodell an — SPEC 3.8, Entscheidung zu *Frage 50*.
 *
 * **Der Mandant folgt dem Standort** (3.8): der Kunde gibt das Modell vor,
 * angelegt wird es wie die übrigen Kundenstammdaten vom Vendor Manager (*Frage
 * 12*). Geprüft wird deshalb gegen die Standortzeile in 2.2 — das Modell hat
 * keine eigene.
 *
 * **Ein Modell wird nie geändert, sondern abgelöst** (3.0). Deshalb gibt es
 * hier keine Änderungsfunktion: eine neue Vorgabe ist ein neues Modell mit
 * eigenem `validFrom`, und die Zeitpositionen davor behalten ihre.
 */
export async function createTimeModel(
  identity: LoadedIdentity,
  input: NewTimeModelInput,
): Promise<ActionResult> {
  const site = await prisma.site.findUnique({ where: { id: input.siteId } })
  if (site === null) return failure('Unbekannter Standort.')
  if (input.name.trim() === '') return failure('Die Bezeichnung ist Pflicht (3.8).')
  if (input.validTo !== null && input.validTo.getTime() < input.validFrom.getTime()) {
    return failure('Das Ende der Gültigkeit liegt vor ihrem Beginn (3.0).')
  }

  const verletzungen = pruefeZeitmodell({
    recordingMode: input.recordingMode,
    windows: input.windows,
    breaks: input.breaks,
  })
  const erste = verletzungen[0]
  if (erste !== undefined) return failure(`${erste.feld}: ${erste.grund}`, erste.specReference)

  const engagements = await loadEngagements()
  const decision = checkPermission(identity.subject, 'create', siteRef(site, engagements))
  if (!decision.allowed) {
    return verweigere(identity, decision, 'create', 'site', input.name, site.tenantId)
  }

  try {
    await prisma.$transaction(async (tx) => {
      const modell = await tx.timeModel.create({
        data: {
          tenantId: site.tenantId,
          siteId: site.id,
          name: input.name.trim(),
          recordingMode: input.recordingMode,
          validFrom: input.validFrom,
          validTo: input.validTo,
          createdById: identity.user.id,
          windows: { create: input.windows.map((fenster) => ({ ...fenster })) },
          breaks: { create: input.breaks.map((fenster) => ({ ...fenster })) },
        },
      })
      await protokolliere(
        tx,
        schreibEintrag({
          decision,
          operation: 'create',
          // Protokolliert am **Standort**: das Zeitmodell hat keine eigene
          // Zeile in 2.2 und damit keinen eigenen Objektnamen in 3.12.
          bezug: protokollbezug('site', modell.siteId, modell.tenantId),
          userId: identity.user.id,
          occurredAt: new Date(),
          changedFields: [{ field: 'timeModels', from: '', to: modell.name }],
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Zeitmodell konnte nicht angelegt werden')
  }

  const sollzeit =
    input.recordingMode === 'shiftSchedule'
      ? ' Die Stunden kommen damit aus den Fenstern — gerundet wird nicht (3.8).'
      : ' Die Stunden sind die tatsächliche Zeit; gerundet wird nach dem Überlassungsvertrag (3.3).'
  return success(
    `Zeitmodell „${input.name.trim()}" für ${site.name} angelegt ` +
      `(${input.windows.length} Arbeitszeitfenster, ${input.breaks.length} Pausenfenster).` +
      sollzeit,
  )
}

/** „Mo 06:00–14:30" — ein Fenster, wie die Oberfläche es zeigt. */
function alsFensterText(fenster: {
  readonly weekday: number
  readonly fromMinute: number
  readonly toMinute: number
}): string {
  const tage = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa']
  const uhrzeit = (minuten: number) =>
    `${String(Math.floor(minuten / 60)).padStart(2, '0')}:${String(minuten % 60).padStart(2, '0')}`
  return `${tage[fenster.weekday] ?? '?'} ${uhrzeit(fenster.fromMinute)}–${uhrzeit(fenster.toMinute)}`
}
