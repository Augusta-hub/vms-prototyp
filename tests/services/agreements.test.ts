/**
 * Organisationsvertrag und Preisanlage gegen eine echte Datenbank — SPEC
 * **3.3**, **4.8.1** und **4.8.3**.
 *
 * Was hier geprüft wird und nirgends sonst:
 *
 *  - dass eine **Preisrunde erzeugt** statt zu ändern: die neue Anlage
 *    befristet die alte auf den Tag davor, und für die Tage davor bleibt die
 *    alte maßgeblich (3.9),
 *  - dass **Status und Gültigkeit zweierlei** sind: abgelöst wird die alte
 *    Anlage erst, wenn die neue wirklich gilt — im Übergangslauf, ohne
 *    Benutzer,
 *  - dass die Kündigung eines Organisationsvertrags **keine Kettenwirkung**
 *    auf die Überlassungsverträge der Gegenpartei hat (4.8.1).
 *
 * Alle Daten sind synthetisch (CLAUDE.md, Regel 3).
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { loadIdentity, type LoadedIdentity } from '../../lib/identity/loadSubject'
import { prisma } from '../../lib/prisma'
import {
  createMasterAgreement,
  createRateCard,
  loadAgreementStatus,
  transitionMasterAgreement,
  transitionRateCard,
  vertraegeUndAnlagenAblaufen,
} from '../../lib/services/agreements'
import { baueWelt, leereDatenbank, tag, type Welt } from './fixture'

const HEUTE = tag('2026-11-05')

let welt: Welt
let administrator: LoadedIdentity
let einkauf: LoadedIdentity

async function identitaet(userId: string): Promise<LoadedIdentity> {
  const geladen = await loadIdentity(userId)
  if (geladen === null) throw new Error('Die Testidentität ließ sich nicht laden.')
  return geladen
}

function ok(ergebnis: { ok: boolean; message?: string; error?: string; specReference?: string }) {
  if (!ergebnis.ok) throw new Error(`${ergebnis.error} (${ergebnis.specReference ?? '-'})`)
  return ergebnis.message ?? ''
}

beforeEach(async () => {
  await leereDatenbank()
  welt = await baueWelt()
  administrator = await identitaet(welt.administrator)
  einkauf = await identitaet(welt.einkauf)
})

describe('Organisationsvertrag anlegen und führen (4.8.1)', () => {
  const eingabe = (teile: Partial<Parameters<typeof createMasterAgreement>[1]> = {}) => ({
    agreementNumber: 'RV-NEU-1',
    agreementType: 'supplierAgreement' as const,
    counterpartyId: welt.zweiterLieferant,
    validFrom: tag('2027-01-01'),
    validTo: null,
    paymentTermsDays: 30,
    feeRatePercent: 3,
    ...teile,
  })

  it('legt ihn als **Entwurf** an — in Kraft setzt ihn ein eigener Übergang', async () => {
    const meldung = ok(await createMasterAgreement(administrator, eingabe()))
    expect(meldung).toContain('Entwurf')
    const vertrag = await prisma.masterAgreement.findFirstOrThrow({
      where: { agreementNumber: 'RV-NEU-1' },
    })
    expect(vertrag.status).toBe('draft')
  })

  it('verweigert den Lieferantenvertrag ohne Gebührensatz (1.2, 3.3)', async () => {
    const ergebnis = await createMasterAgreement(administrator, eingabe({ feeRatePercent: null }))
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) expect(ergebnis.error).toContain('Gebührensatz')
  })

  it('legt **keine** Gegenpartei einen Vertrag an', async () => {
    const ergebnis = await createMasterAgreement(einkauf, eingabe())
    expect(ergebnis.ok).toBe(false)
  })

  it('verweigert das Inkraftsetzen bei überlappender Laufzeit (4.8.1)', async () => {
    // Die Welt führt bereits einen aktiven Lieferantenvertrag mit demselben
    // Lieferanten, unbefristet ab 2025.
    ok(await createMasterAgreement(administrator, eingabe()))
    const vertrag = await prisma.masterAgreement.findFirstOrThrow({
      where: { agreementNumber: 'RV-NEU-1' },
    })
    const ergebnis = await transitionMasterAgreement(
      administrator,
      { id: vertrag.id, transition: 'activate' },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) expect(ergebnis.error).toContain('überlappenden')
  })

  it('setzt den Nachfolger in Kraft, sobald der alte befristet ist', async () => {
    const alt = await prisma.masterAgreement.findFirstOrThrow({
      where: { supplierId: welt.zweiterLieferant, agreementType: 'supplierAgreement' },
    })
    await prisma.masterAgreement.update({
      where: { id: alt.id },
      data: { validTo: tag('2026-12-31') },
    })
    ok(await createMasterAgreement(administrator, eingabe()))
    const neu = await prisma.masterAgreement.findFirstOrThrow({
      where: { agreementNumber: 'RV-NEU-1' },
    })
    ok(await transitionMasterAgreement(administrator, { id: neu.id, transition: 'activate' }, HEUTE))
    expect(
      (await prisma.masterAgreement.findUniqueOrThrow({ where: { id: neu.id } })).status,
    ).toBe('active')
  })

  it('kündigt mit Grund — **ohne** die Überlassungsverträge zu beenden (4.8.1)', async () => {
    const vertrag = await prisma.masterAgreement.findFirstOrThrow({
      where: { supplierId: welt.lieferant, agreementType: 'supplierAgreement' },
    })
    const meldung = ok(
      await transitionMasterAgreement(
        administrator,
        { id: vertrag.id, transition: 'terminate', terminationReason: 'Zusammenarbeit beendet' },
        HEUTE,
      ),
    )
    expect(meldung).toContain('keine Kettenwirkung')

    // Der Überlassungsvertrag dieses Lieferanten läuft weiter.
    const aueg = await prisma.temporaryWorkAgreement.findUniqueOrThrow({
      where: { id: welt.ueberlassungsvertrag },
    })
    expect(aueg.status).toBe('active')
    // Und der Vendor Manager ist eskaliert worden (4.8.1).
    const eskalation = await prisma.notification.findFirst({
      where: { objectRef: vertrag.id, kind: 'escalation' },
    })
    expect(eskalation).not.toBeNull()
  })

  it('verlangt den Kündigungsgrund', async () => {
    const vertrag = await prisma.masterAgreement.findFirstOrThrow({
      where: { supplierId: welt.lieferant, agreementType: 'supplierAgreement' },
    })
    const ergebnis = await transitionMasterAgreement(
      administrator,
      { id: vertrag.id, transition: 'terminate', terminationReason: null },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
  })

  it('läuft im Übergangslauf ab — ohne Benutzer (4.0, Regel 10)', async () => {
    const vertrag = await prisma.masterAgreement.findFirstOrThrow({
      where: { supplierId: welt.lieferant, agreementType: 'supplierAgreement' },
    })
    await prisma.masterAgreement.update({
      where: { id: vertrag.id },
      data: { validTo: tag('2026-10-31') },
    })

    const log = await vertraegeUndAnlagenAblaufen(HEUTE)
    expect(log.some((zeile) => zeile.includes(vertrag.agreementNumber))).toBe(true)
    expect(
      (await prisma.masterAgreement.findUniqueOrThrow({ where: { id: vertrag.id } })).status,
    ).toBe('expired')
    const eintrag = await prisma.auditEntry.findFirstOrThrow({
      where: { objectRef: vertrag.id, statusTo: 'expired' },
    })
    expect(eintrag.actorUserId).toBeNull()
  })
})

describe('Preisanlage: eine Preisrunde erzeugt (3.3, 4.8.3)', () => {
  async function kundenvertrag(): Promise<string> {
    const vertrag = await prisma.masterAgreement.findFirstOrThrow({
      where: { agreementType: 'customerAgreement', customerId: welt.kunde },
    })
    return vertrag.id
  }

  const eingabe = async (teile: Partial<Parameters<typeof createRateCard>[1]> = {}) => ({
    masterAgreementId: await kundenvertrag(),
    rateCardNumber: 'PA-K-2',
    validFrom: tag('2027-01-01'),
    currency: 'EUR',
    baseRates: [{ qualificationLevel: 'Fachkraft', hourlyRate: 35.5 }],
    ...teile,
  })

  it('legt die Anlage mit ihren Sätzen als Entwurf an', async () => {
    ok(await createRateCard(administrator, await eingabe()))
    const anlage = await prisma.rateCard.findFirstOrThrow({
      where: { rateCardNumber: 'PA-K-2' },
      include: { items: true },
    })
    expect(anlage.status).toBe('draft')
    expect(anlage.items).toHaveLength(1)
    expect(Number(anlage.items[0]?.hourlyRate)).toBe(35.5)
  })

  it('verweigert die Anlage ohne Position — sie wäre keine', async () => {
    const ergebnis = await createRateCard(administrator, await eingabe({ baseRates: [] }))
    expect(ergebnis.ok).toBe(false)
  })

  it('verweigert die Anlage am **Lieferantenvertrag** (1.2, 3.3)', async () => {
    const lieferantenvertrag = await prisma.masterAgreement.findFirstOrThrow({
      where: { agreementType: 'supplierAgreement' },
    })
    const ergebnis = await createRateCard(
      administrator,
      await eingabe({ masterAgreementId: lieferantenvertrag.id }),
    )
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) expect(ergebnis.error).toContain('Kundenvertrag')
  })

  it('befristet beim Inkraftsetzen die Vorgängeranlage auf den Tag davor', async () => {
    ok(await createRateCard(administrator, await eingabe()))
    const neu = await prisma.rateCard.findFirstOrThrow({ where: { rateCardNumber: 'PA-K-2' } })
    const meldung = ok(
      await transitionRateCard(administrator, { id: neu.id, transition: 'activate' }, HEUTE),
    )
    expect(meldung).toContain('bleibt sie maßgeblich')

    const alt = await prisma.rateCard.findUniqueOrThrow({ where: { id: welt.preisanlage } })
    expect(alt.validTo?.toISOString().slice(0, 10)).toBe('2026-12-31')
    // **Abgelöst ist sie damit nicht**: sie bleibt aktiv, bis die neue gilt.
    expect(alt.status).toBe('active')
  })

  it('benachrichtigt Kunde und Lieferanten mit aktivem AÜV ([48])', async () => {
    ok(await createRateCard(administrator, await eingabe()))
    const neu = await prisma.rateCard.findFirstOrThrow({ where: { rateCardNumber: 'PA-K-2' } })
    ok(await transitionRateCard(administrator, { id: neu.id, transition: 'activate' }, HEUTE))

    const nachrichten = await prisma.notification.findMany({ where: { objectRef: neu.id } })
    expect(nachrichten.map((eintrag) => eintrag.recipientRoleCode).sort()).toEqual([
      'procurementController',
      'supplierCoordinator',
      'supplierCoordinator',
    ])
  })

  it('löst die alte Anlage erst ab, wenn die neue **gilt** (Systemübergang)', async () => {
    ok(await createRateCard(administrator, await eingabe()))
    const neu = await prisma.rateCard.findFirstOrThrow({ where: { rateCardNumber: 'PA-K-2' } })
    ok(await transitionRateCard(administrator, { id: neu.id, transition: 'activate' }, HEUTE))

    // Heute (2026-11-05) gilt die neue Anlage noch nicht.
    await vertraegeUndAnlagenAblaufen(HEUTE)
    expect(
      (await prisma.rateCard.findUniqueOrThrow({ where: { id: welt.preisanlage } })).status,
    ).toBe('active')

    // Nach ihrem Gilt-ab schon.
    const log = await vertraegeUndAnlagenAblaufen(tag('2027-01-02'))
    expect(log.some((zeile) => zeile.includes('PA-K-1'))).toBe(true)
    expect(
      (await prisma.rateCard.findUniqueOrThrow({ where: { id: welt.preisanlage } })).status,
    ).toBe('expired')
  })
})

describe('Sichtbarkeit und Übergänge der Oberfläche (2.2, 4.8)', () => {
  it('bietet dem Vendor Manager die Übergänge an, der Gegenpartei keine', async () => {
    const fuerVendorManager = await loadAgreementStatus(administrator, HEUTE)
    const vertrag = fuerVendorManager.agreements.find((eintrag) => eintrag.status === 'active')
    expect(vertrag?.availableTransitions.map((uebergang) => uebergang.name)).toEqual(['terminate'])

    const fuerKunden = await loadAgreementStatus(einkauf, HEUTE)
    for (const eintrag of fuerKunden.agreements) {
      expect(eintrag.availableTransitions).toEqual([])
    }
    expect(fuerKunden.mayCreate).toBe(false)
  })

  it('zeigt dem Kunden seinen eigenen Vertrag, nicht den des Lieferanten ([40])', async () => {
    const fuerKunden = await loadAgreementStatus(einkauf, HEUTE)
    expect(
      fuerKunden.agreements.every((eintrag) => eintrag.agreementType === 'customerAgreement'),
    ).toBe(true)
  })
})
