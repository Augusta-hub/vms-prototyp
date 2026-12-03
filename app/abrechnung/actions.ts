'use server'

/**
 * Server-Handlungen der Abrechnungsseite (SPEC 3.9, 4.5).
 *
 * Jede Handlung liest die Testidentität, ruft den Fachdienst und kehrt mit
 * dessen Meldung zurück. **Keine** Handlung prüft selbst Rechte: das tut der
 * Dienst über `checkPermission` (2.2, 2.3), und keine entscheidet selbst, ob
 * ein Übergang zulässig ist: das tut das Statusmodell (4.5).
 */
import { redirect } from 'next/navigation'
import { currentIdentity } from '../identity'
import type { ActionResult } from '../../lib/services/common'
import {
  cancelBillingStatement,
  closeBillingPeriod,
  createBillingStatement,
  openBillingPeriod,
  transitionBillingStatement,
} from '../../lib/services/billing'
import type { BillingStatementTransitionName } from '../../lib/status/billingStatement'

const PATH = '/abrechnung'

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

function decimal(formData: FormData, field: string): number | null {
  const value = text(formData, field).replace(',', '.').trim()
  if (value === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export async function openPeriodAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await openBillingPeriod(identity, {
      periodNumber: text(formData, 'periodNumber'),
      customerId: optionalText(formData, 'customerId'),
      periodFrom: date(formData, 'periodFrom') ?? new Date(),
      periodTo: date(formData, 'periodTo') ?? new Date(),
      closingDate: date(formData, 'closingDate') ?? new Date(),
    }),
  )
}

export async function closePeriodAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await closeBillingPeriod(identity, {
      billingPeriodId: text(formData, 'billingPeriodId'),
    }),
  )
}

/**
 * Erstellt eine Abrechnungsaufstellung (4.5.2).
 *
 * **Beide Parteien** werden geschickt: die Aufstellung gilt je Periode, Kunde
 * und Lieferant (3.9). Einen Steuersatz gibt es nicht mehr — die Aufstellung
 * ist netto, und die Umsatzsteuer gehört auf die Rechnung des Verleihers (1.2).
 */
export async function createStatementAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await createBillingStatement(identity, {
      billingPeriodId: text(formData, 'billingPeriodId'),
      customerId: text(formData, 'customerId'),
      supplierId: text(formData, 'supplierId'),
    }),
  )
}

const TRANSITIONS: readonly BillingStatementTransitionName[] = [
  'review',
  'release',
  'dispute',
  'confirm',
  'clarify',
]

export async function transitionStatementAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  const gewaehlt = text(formData, 'transition')
  const transition = TRANSITIONS.find((name) => name === gewaehlt)
  if (transition === undefined) {
    back({ ok: false, error: `Unbekannter Übergang „${gewaehlt}" (4.5.2).` })
  }
  back(
    await transitionBillingStatement(identity, {
      billingStatementId: text(formData, 'billingStatementId'),
      transition,
      disputeReason: optionalText(formData, 'disputeReason'),
      disputeResolutionNote: optionalText(formData, 'disputeResolutionNote'),
    }),
  )
}

export async function cancelStatementAction(formData: FormData): Promise<void> {
  const { identity, hint } = await currentIdentity()
  if (identity === null) back({ ok: false, error: hint ?? 'Keine Identität.' })
  back(
    await cancelBillingStatement(identity, {
      billingStatementId: text(formData, 'billingStatementId'),
      cancellationReason: optionalText(formData, 'cancellationReason'),
    }),
  )
}
