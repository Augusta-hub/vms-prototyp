'use server'

/**
 * Server-Handlungen der Vertragsseite (SPEC 3.3, 4.8.2).
 *
 * Jede Handlung liest die Testidentität, ruft den Fachdienst und kehrt mit
 * dessen Meldung zurück. **Keine** Handlung prüft selbst Rechte — das tut der
 * Dienst über `checkPermission` (2.2, [49]) —, und keine entscheidet selbst,
 * ob ein Übergang zulässig ist: das tut das Statusmodell (4.8.2).
 */
import { redirect } from 'next/navigation'
import { currentIdentity } from '../identity'
import type { ActionResult } from '../../lib/services/common'
import {
  createTemporaryWorkAgreement,
  transitionTemporaryWorkAgreement,
  updateTemporaryWorkAgreement,
} from '../../lib/services/temporaryWorkAgreements'

const PATH = '/vertraege'

function back(result: ActionResult): never {
  if (result.ok) redirect(`${PATH}?ok=${encodeURIComponent(result.message)}`)
  const text =
    result.specReference === undefined ? result.error : `${result.error} (${result.specReference})`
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
  const value = text(formData, field).trim()
  if (value === '') return null
  const parsed = Number(value)
  return Number.isInteger(parsed) ? parsed : null
}

export async function createAgreementAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await createTemporaryWorkAgreement(identity, {
      agreementNumber: text(formData, 'agreementNumber'),
      customerId: text(formData, 'customerId'),
      supplierId: text(formData, 'supplierId'),
      validFrom: date(formData, 'validFrom') ?? new Date(),
      validTo: date(formData, 'validTo'),
      // Ein Haken, der die Bestätigung trägt, dass der **Vertragstext** die
      // Überlassung ausdrücklich so bezeichnet (§ 1 Abs. 1 Satz 5 AÜG, 3.3).
      designatedAsTemporaryWork: text(formData, 'designatedAsTemporaryWork') === 'ja',
      permitDeclaredId: optionalText(formData, 'permitDeclaredId'),
      activityRequirements: optionalText(formData, 'activityRequirements'),
      requiredQualification: optionalText(formData, 'requiredQualification'),
      essentialWorkingConditions: optionalText(formData, 'essentialWorkingConditions'),
      safetyConditionsNote: optionalText(formData, 'safetyConditionsNote'),
      premiumTerms: optionalText(formData, 'premiumTerms'),
      paymentTermsDays: ganzzahl(formData, 'paymentTermsDays'),
      noticePeriodDays: ganzzahl(formData, 'noticePeriodDays'),
    }),
  )
}

export async function updateAgreementAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await updateTemporaryWorkAgreement(identity, {
      id: text(formData, 'id'),
      validTo: date(formData, 'validTo'),
      designatedAsTemporaryWork: text(formData, 'designatedAsTemporaryWork') === 'ja',
      permitDeclaredId: optionalText(formData, 'permitDeclaredId'),
      activityRequirements: optionalText(formData, 'activityRequirements'),
      requiredQualification: optionalText(formData, 'requiredQualification'),
      essentialWorkingConditions: optionalText(formData, 'essentialWorkingConditions'),
      safetyConditionsNote: optionalText(formData, 'safetyConditionsNote'),
      premiumTerms: optionalText(formData, 'premiumTerms'),
      paymentTermsDays: ganzzahl(formData, 'paymentTermsDays'),
      noticePeriodDays: ganzzahl(formData, 'noticePeriodDays'),
    }),
  )
}

const UEBERGAENGE = ['requestRelease', 'release', 'withdraw', 'terminate'] as const
type Uebergang = (typeof UEBERGAENGE)[number]

export async function transitionAgreementAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  const gewaehlt = text(formData, 'transition')
  const transition = UEBERGAENGE.find((name): name is Uebergang => name === gewaehlt)
  if (transition === undefined) {
    back({ ok: false, error: `Unbekannter Übergang „${gewaehlt}" (4.8.2).` })
  }
  const partei = text(formData, 'terminationRequestedBy')
  back(
    await transitionTemporaryWorkAgreement(identity, {
      id: text(formData, 'id'),
      transition,
      withdrawalReason: optionalText(formData, 'withdrawalReason'),
      terminationReason: optionalText(formData, 'terminationReason'),
      terminationRequestedBy:
        partei === 'customer' ? 'customer' : partei === 'supplier' ? 'supplier' : null,
    }),
  )
}
