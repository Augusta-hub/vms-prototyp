'use server'

/**
 * Server-Handlungen der Stammdatenseite.
 *
 * Jede Handlung liest die Testidentität, ruft den Fachdienst und kehrt mit
 * dessen Meldung zurück. **Keine** Handlung prüft selbst Rechte: das tut der
 * Dienst über `checkPermission` (2.2, 2.3). Scheitert eine Handlung, trägt die
 * Meldung die Begründung mit SPEC-Verweis.
 */
import { FederalState, MunicipalHoliday } from '@prisma/client'
import { redirect } from 'next/navigation'
import { currentIdentity } from '../identity'
import type { ActionResult } from '../../lib/services/common'
import {
  createComparableWageEntry,
  createCostCenter,
  createCustomer,
  createSite,
  createSupplier,
  createSupplierPermit,
  createTimeModel,
} from '../../lib/services/masterData'
import {
  createMasterAgreement,
  createRateCard,
  transitionMasterAgreement,
  transitionRateCard,
} from '../../lib/services/agreements'
import {
  transitionSupplier,
  type SupplierTransitionInput,
} from '../../lib/services/supplierStatus'

const PATH = '/stammdaten'

function back(result: ActionResult): never {
  if (result.ok) redirect(`${PATH}?ok=${encodeURIComponent(result.message)}`)
  const text =
    result.specReference === undefined
      ? result.error
      : `${result.error} (${result.specReference})`
  redirect(`${PATH}?fehler=${encodeURIComponent(text)}`)
}

function text(formData: FormData, field: string): string {
  const value = formData.get(field)
  return typeof value === 'string' ? value : ''
}

function optionalText(formData: FormData, field: string): string | null {
  const value = text(formData, field).trim()
  return value === '' ? null : value
}

function date(formData: FormData, field: string): Date | null {
  const value = text(formData, field)
  if (value === '') return null
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function ganzzahl(formData: FormData, field: string): number | null {
  const wert = text(formData, field).trim()
  if (wert === '') return null
  const zahl = Number(wert)
  return Number.isInteger(zahl) ? zahl : null
}

function decimal(formData: FormData, field: string): number | null {
  const value = text(formData, field).replace(',', '.').trim()
  if (value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export async function createCustomerAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await createCustomer(identity, {
      customerNumber: text(formData, 'customerNumber'),
      legalName: text(formData, 'legalName'),
      addressStreet: text(formData, 'addressStreet'),
      addressPostalCode: text(formData, 'addressPostalCode'),
      addressCity: text(formData, 'addressCity'),
      industrySector: optionalText(formData, 'industrySector'),
      contactName: text(formData, 'contactName'),
      validFrom: date(formData, 'validFrom') ?? new Date(),
    }),
  )
}

/**
 * Das Bundesland aus dem Formular (3.1) — leer bleibt leer.
 *
 * Geprüft wird gegen den Katalog: ein unbekanntes Kürzel wäre ein stilles
 * „keine Landesfeiertage" (4.0), und das soll nicht aus einem Tippfehler
 * entstehen.
 */
function bundesland(formData: FormData): FederalState | null {
  const wert = text(formData, 'federalState')
  return wert !== '' && wert in FederalState ? (wert as FederalState) : null
}

/**
 * Die gemeindegebundenen Feiertage aus dem Formular (3.1, 4.0 — *Frage 59*).
 *
 * Mehrfachauswahl: `formData.getAll` liefert jeden angekreuzten Wert. Geprüft
 * wird gegen den Katalog, aus demselben Grund wie beim Bundesland — ein
 * unbekannter Wert wäre ein stilles „kein Feiertag".
 */
function gemeindefeiertage(formData: FormData): readonly MunicipalHoliday[] {
  return formData
    .getAll('municipalHolidays')
    .filter((wert): wert is string => typeof wert === 'string')
    .filter((wert): wert is MunicipalHoliday => wert in MunicipalHoliday)
}

export async function createSiteAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await createSite(identity, {
      customerId: text(formData, 'customerId'),
      siteNumber: text(formData, 'siteNumber'),
      name: text(formData, 'name'),
      addressStreet: text(formData, 'addressStreet'),
      addressPostalCode: text(formData, 'addressPostalCode'),
      addressCity: text(formData, 'addressCity'),
      federalState: bundesland(formData),
      municipalHolidays: gemeindefeiertage(formData),
      standardWeeklyHours: decimal(formData, 'standardWeeklyHours'),
      safetyBriefingRequired: text(formData, 'safetyBriefingRequired') === 'ja',
      validFrom: date(formData, 'validFrom') ?? new Date(),
    }),
  )
}

/**
 * Legt ein Zeitmodell an (3.8, *Frage 50*).
 *
 * Die Fenster kommen als **Uhrzeiten** aus dem Formular und werden hier in
 * Minuten seit Mitternacht umgerechnet: ein Dienstbeginn ist eine Uhrzeit,
 * kein Zeitpunkt, und eine Zeitzone hätte an ihm nichts zu suchen (3.8).
 * Angelegt wird je gewähltem Wochentag **dasselbe** Fenster — mehr verlangt
 * der Prototyp nicht, und ein Formular je Tag wäre eine Oberfläche, die 3.8
 * nicht fordert.
 */
export async function createTimeModelAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })

  const minuten = (feld: string): number | null => {
    const wert = text(formData, feld).trim()
    const treffer = /^([0-9]{1,2}):([0-9]{2})$/.exec(wert)
    if (treffer === null) return null
    const stunden = Number(treffer[1])
    const rest = Number(treffer[2])
    if (stunden > 23 || rest > 59) return null
    return stunden * 60 + rest
  }
  const wochentage = formData
    .getAll('weekdays')
    .map((wert) => Number(wert))
    .filter((wert) => Number.isInteger(wert) && wert >= 0 && wert <= 6)

  const modus = text(formData, 'recordingMode') === 'shiftSchedule' ? 'shiftSchedule' : 'actualMinutes'
  const von = minuten('fromTime')
  const bis = minuten('toTime')
  const pauseVon = minuten('breakFromTime')
  const pauseBis = minuten('breakToTime')

  const fenster =
    von === null || bis === null
      ? []
      : wochentage.map((weekday) => ({ weekday, fromMinute: von, toMinute: bis }))
  const pausen =
    pauseVon === null || pauseBis === null
      ? []
      : wochentage.map((weekday) => ({ weekday, fromMinute: pauseVon, toMinute: pauseBis }))

  back(
    await createTimeModel(identity, {
      siteId: text(formData, 'siteId'),
      name: text(formData, 'name'),
      recordingMode: modus,
      validFrom: date(formData, 'validFrom') ?? new Date(),
      validTo: date(formData, 'validTo'),
      windows: fenster,
      breaks: pausen,
    }),
  )
}

/* --- 4.8.1 Organisationsvertrag ----------------------------------- */

export async function createAgreementAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await createMasterAgreement(identity, {
      agreementNumber: text(formData, 'agreementNumber'),
      agreementType:
        text(formData, 'agreementType') === 'supplierAgreement'
          ? 'supplierAgreement'
          : 'customerAgreement',
      counterpartyId: text(formData, 'counterpartyId'),
      validFrom: date(formData, 'validFrom') ?? new Date(),
      validTo: date(formData, 'validTo'),
      paymentTermsDays: ganzzahl(formData, 'paymentTermsDays'),
      feeRatePercent: decimal(formData, 'feeRatePercent'),
    }),
  )
}

export async function transitionAgreementAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  const gewaehlt = text(formData, 'transition')
  if (gewaehlt !== 'activate' && gewaehlt !== 'terminate') {
    back({ ok: false, error: `Unbekannter Übergang „${gewaehlt}" (4.8.1).` })
  }
  back(
    await transitionMasterAgreement(identity, {
      id: text(formData, 'id'),
      transition: gewaehlt,
      terminationReason: optionalText(formData, 'terminationReason'),
    }),
  )
}

/* --- 4.8.3 Preisanlage -------------------------------------------- */

/**
 * Die Verrechnungssätze kommen als Zeilen „Stufe;Satz" — dieselbe Form wie
 * die gelieferten Zeilen im Stundeneingang (3.8). Ein Formular je Satz wäre
 * eine Oberfläche, die 3.3 nicht fordert.
 */
export async function createRateCardAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })

  const saetze: { qualificationLevel: string; hourlyRate: number }[] = []
  const fehlerhaft: string[] = []
  text(formData, 'baseRates')
    .split(/\r?\n/)
    .forEach((roh, index) => {
      const zeile = roh.trim()
      if (zeile === '' || zeile.startsWith('#')) return
      const [stufe, satz] = zeile.split(/[;\t]/).map((feld) => feld.trim())
      const betrag = Number((satz ?? '').replace(',', '.'))
      if ((stufe ?? '') === '' || !Number.isFinite(betrag) || betrag <= 0) {
        fehlerhaft.push(`Zeile ${index + 1} („${zeile}")`)
        return
      }
      saetze.push({ qualificationLevel: stufe ?? '', hourlyRate: betrag })
    })
  if (fehlerhaft.length > 0) {
    back({
      ok: false,
      error:
        `Diese Zeilen tragen keinen Satz: ${fehlerhaft.join(', ')}. Je Zeile eine ` +
        'Qualifikationsstufe und ihr Verrechnungssatz, getrennt durch Semikolon (3.3).',
      specReference: 'SPEC 3.3, Preisposition',
    })
  }

  back(
    await createRateCard(identity, {
      masterAgreementId: text(formData, 'masterAgreementId'),
      rateCardNumber: text(formData, 'rateCardNumber'),
      validFrom: date(formData, 'validFrom') ?? new Date(),
      currency: text(formData, 'currency').trim() === '' ? 'EUR' : text(formData, 'currency'),
      baseRates: saetze,
    }),
  )
}

export async function transitionRateCardAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await transitionRateCard(identity, { id: text(formData, 'id'), transition: 'activate' }),
  )
}

export async function createCostCenterAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await createCostCenter(identity, {
      customerId: text(formData, 'customerId'),
      costCenterNumber: text(formData, 'costCenterNumber'),
      name: text(formData, 'name'),
      siteId: optionalText(formData, 'siteId'),
      validFrom: date(formData, 'validFrom') ?? new Date(),
    }),
  )
}

export async function createSupplierAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await createSupplier(identity, {
      supplierNumber: text(formData, 'supplierNumber'),
      legalName: text(formData, 'legalName'),
      addressStreet: text(formData, 'addressStreet'),
      addressPostalCode: text(formData, 'addressPostalCode'),
      addressCity: text(formData, 'addressCity'),
      contactName: text(formData, 'contactName'),
      validFrom: date(formData, 'validFrom') ?? new Date(),
    }),
  )
}

export async function createPermitAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  const permitType = text(formData, 'permitType') === 'fixedTerm' ? 'fixedTerm' : 'unlimited'
  back(
    await createSupplierPermit(identity, {
      supplierId: text(formData, 'supplierId'),
      permitNumber: text(formData, 'permitNumber'),
      issuingAuthority: text(formData, 'issuingAuthority'),
      permitType,
      issuedOn: date(formData, 'issuedOn') ?? new Date(),
      validFrom: date(formData, 'validFrom') ?? new Date(),
      validTo: permitType === 'fixedTerm' ? date(formData, 'validTo') : null,
      certificateDocumentRef: optionalText(formData, 'certificateDocumentRef'),
    }),
  )
}

export async function createComparableWageAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  const wageSource = text(formData, 'wageSource')
  back(
    await createComparableWageEntry(identity, {
      siteId: text(formData, 'siteId'),
      activityKey: text(formData, 'activityKey'),
      comparableWage: decimal(formData, 'comparableWage') ?? 0,
      wageSource:
        wageSource === 'collectiveAgreement' ||
        wageSource === 'companyAgreement' ||
        wageSource === 'individualContract' ||
        wageSource === 'estimate'
          ? wageSource
          : 'estimate',
      validFrom: date(formData, 'validFrom') ?? new Date(),
    }),
  )
}

/**
 * Statuswechsel am Lieferanten (SPEC 4.6). Welche Begründung Pflicht ist,
 * entscheidet der Übergang — die Handlung reicht alle drei Felder durch und
 * lässt das Modell prüfen.
 */
export async function transitionSupplierAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await transitionSupplier(identity, {
      supplierId: text(formData, 'supplierId'),
      transition: text(formData, 'transition') as SupplierTransitionInput['transition'],
      blockReason: optionalText(formData, 'blockReason'),
      unblockReason: optionalText(formData, 'unblockReason'),
      reactivationReason: optionalText(formData, 'reactivationReason'),
      validTo: date(formData, 'validTo'),
    }),
  )
}
