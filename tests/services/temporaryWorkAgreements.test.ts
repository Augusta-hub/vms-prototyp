/**
 * Der Überlassungsvertrag gegen eine echte Datenbank — SPEC **3.3** und
 * **4.8.2**.
 *
 * Geprüft wird der Weg, den 4.8.2 beschreibt, und zwar als Ganzes: anlegen,
 * ergänzen, zur Freigabe geben, **zweimal** freigeben, und was dabei entsteht
 * — die Urkunde zur Textform (§ 126b BGB), die Protokolleinträge (3.12) und
 * die Benachrichtigungen (3.14). Dazu die Wege, die 4.8.2 **ausschließt**:
 * die Freigabe durch den Vendor Manager, die zweite Freigabe derselben Partei und
 * die inhaltliche Änderung nach der Freigabebitte.
 *
 * Alle Daten sind synthetisch (CLAUDE.md, Regel 3).
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { loadIdentity, type LoadedIdentity } from '../../lib/identity/loadSubject'
import { prisma } from '../../lib/prisma'
import {
  createTemporaryWorkAgreement,
  laufendeVertraegeAblaufen,
  loadTemporaryWorkAgreements,
  transitionTemporaryWorkAgreement,
  updateTemporaryWorkAgreement,
} from '../../lib/services/temporaryWorkAgreements'
import { baueWelt, leereDatenbank, tag, type Welt } from './fixture'

let welt: Welt
let administrator: LoadedIdentity
let einkauf: LoadedIdentity
let lieferantDisponent: LoadedIdentity

async function identitaet(userId: string): Promise<LoadedIdentity> {
  const geladen = await loadIdentity(userId)
  if (geladen === null) throw new Error('Die Testidentität ließ sich nicht laden.')
  return geladen
}

/**
 * Der bestehende Vertrag des Paares wird befristet, damit ein **Nachfolger**
 * möglich ist: je Paar ist einer gültig, mehrere folgen zeitlich aufeinander
 * (3.3). Genau diese Regel prüft ein eigener Test weiter unten.
 */
async function befristeBestehenden(): Promise<void> {
  await prisma.temporaryWorkAgreement.update({
    where: { id: welt.ueberlassungsvertrag },
    data: { validTo: tag('2029-12-31') },
  })
}

const VOLLSTAENDIG = {
  agreementNumber: 'AUEV-NEU-1',
  validFrom: tag('2030-01-01'),
  validTo: null,
  designatedAsTemporaryWork: true,
  activityRequirements: 'Montage nach Anlage 2',
  requiredQualification: 'Fachkraft',
  essentialWorkingConditions: 'Nach Anlage 3, einschließlich Arbeitsentgelt',
  safetyConditionsNote: 'Unterweisung vor Aufnahme der Tätigkeit',
  premiumTerms: 'Zuschläge nach Ziffer 7',
  paymentTermsDays: 30,
  noticePeriodDays: 30,
}

async function legeAn(
  teile: Partial<Parameters<typeof createTemporaryWorkAgreement>[1]> = {},
): Promise<string> {
  const erlaubnis = await prisma.supplierPermit.findFirstOrThrow({
    where: { supplierId: welt.lieferant },
  })
  const ergebnis = await createTemporaryWorkAgreement(administrator, {
    ...VOLLSTAENDIG,
    customerId: welt.kunde,
    supplierId: welt.lieferant,
    permitDeclaredId: erlaubnis.id,
    ...teile,
  })
  if (!ergebnis.ok) throw new Error(`Anlage fehlgeschlagen: ${ergebnis.error}`)
  const vertrag = await prisma.temporaryWorkAgreement.findFirstOrThrow({
    where: { agreementNumber: teile.agreementNumber ?? VOLLSTAENDIG.agreementNumber },
  })
  return vertrag.id
}

beforeEach(async () => {
  await leereDatenbank()
  welt = await baueWelt()
  administrator = await identitaet(welt.administrator)
  einkauf = await identitaet(welt.einkauf)
  lieferantDisponent = await identitaet(welt.lieferantDisponent)
  await befristeBestehenden()
})

describe('Anlegen (— → draft, SPEC 4.8.2)', () => {
  it('legt der Vendor Manager den Entwurf an', async () => {
    const id = await legeAn()
    const vertrag = await prisma.temporaryWorkAgreement.findFirstOrThrow({ where: { id } })
    expect(vertrag.status).toBe('draft')
    // **Kein** Freigabevermerk bei der Anlage: der Vendor Manager gibt für niemanden
    // frei ([49]).
    expect(vertrag.customerReleasedAt).toBeNull()
    expect(vertrag.supplierReleasedAt).toBeNull()
  })

  it('schreibt den Protokolleintrag zum Übergang (3.12)', async () => {
    const id = await legeAn()
    // Die **Anlage** trägt `create`, nicht `transition` (3.12, lib/audit):
    // ein Übergang ohne Ausgangszustand ist eine Anlage.
    const eintrag = await prisma.auditEntry.findFirstOrThrow({
      where: { objectType: 'temporaryWorkAgreement', objectRef: id, operation: 'create' },
    })
    expect(eintrag.statusFrom).toBeNull()
    expect(eintrag.statusTo).toBe('draft')
    expect(eintrag.result).toBe('success')
  })

  it('legt **keine** Partei einen Vertrag an ([49])', async () => {
    const erlaubnis = await prisma.supplierPermit.findFirstOrThrow({
      where: { supplierId: welt.lieferant },
    })
    const ergebnis = await createTemporaryWorkAgreement(einkauf, {
      ...VOLLSTAENDIG,
      customerId: welt.kunde,
      supplierId: welt.lieferant,
      permitDeclaredId: erlaubnis.id,
    })
    expect(ergebnis.ok).toBe(false)
  })

  it('lässt je Paar nur **einen** gültigen Vertrag zu (3.3)', async () => {
    // Der bestehende Vertrag läuft bis Ende 2029; ein Nachfolger ab 2029-06-01
    // überlappt ihn.
    const erlaubnis = await prisma.supplierPermit.findFirstOrThrow({
      where: { supplierId: welt.lieferant },
    })
    const ergebnis = await createTemporaryWorkAgreement(administrator, {
      ...VOLLSTAENDIG,
      agreementNumber: 'AUEV-UEBERLAPPEND',
      validFrom: tag('2029-06-01'),
      customerId: welt.kunde,
      supplierId: welt.lieferant,
      permitDeclaredId: erlaubnis.id,
    })
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) expect(ergebnis.error).toContain('überlappender Laufzeit')
  })

  it('weist eine vergebene Vertragsnummer zurück (3.3, betreiberweit eindeutig)', async () => {
    await legeAn()
    const erlaubnis = await prisma.supplierPermit.findFirstOrThrow({
      where: { supplierId: welt.lieferant },
    })
    const ergebnis = await createTemporaryWorkAgreement(administrator, {
      ...VOLLSTAENDIG,
      validFrom: tag('2031-01-01'),
      customerId: welt.kunde,
      supplierId: welt.zweiterLieferant,
      permitDeclaredId: erlaubnis.id,
    })
    expect(ergebnis.ok).toBe(false)
  })
})

describe('Freigabebitte (draft → inRelease, SPEC 4.8.2)', () => {
  it('sperrt den unvollständigen Entwurf und **benennt**, was fehlt', async () => {
    const id = await legeAn({
      essentialWorkingConditions: null,
      designatedAsTemporaryWork: false,
    })
    const ergebnis = await transitionTemporaryWorkAgreement(administrator, {
      id,
      transition: 'requestRelease',
    })
    expect(ergebnis.ok).toBe(false)

    // Die Oberfläche zeigt dieselben Sätze, bevor jemand den Knopf drückt.
    const sicht = (await loadTemporaryWorkAgreements(administrator)).find(
      (vertrag) => vertrag.id === id,
    )
    expect(sicht?.blockers.some((grund) => grund.includes('Arbeitnehmerüberlassung'))).toBe(true)
    expect(sicht?.blockers.some((grund) => grund.includes('Pflichtfelder'))).toBe(true)
  })

  it('gibt den vollständigen Entwurf zur Freigabe und benachrichtigt beide Parteien', async () => {
    const id = await legeAn()
    const ergebnis = await transitionTemporaryWorkAgreement(administrator, {
      id,
      transition: 'requestRelease',
    })
    expect(ergebnis.ok).toBe(true)
    const vertrag = await prisma.temporaryWorkAgreement.findFirstOrThrow({ where: { id } })
    expect(vertrag.status).toBe('inRelease')

    // 4.8.2: „Benachrichtigung an `KE` und `LD`/`LA` mit Freigabebitte."
    const nachrichten = await prisma.notification.findMany({ where: { objectRef: id } })
    expect(nachrichten.map((eintrag) => eintrag.recipientRoleCode).sort()).toEqual([
      'procurementController',
      'supplierAdmin',
      'supplierCoordinator',
    ])
  })

  it('sperrt die Bitte ohne gültige Erlaubnis des Verleihers (P9, § 12 Abs. 1 Satz 3 AÜG)', async () => {
    const id = await legeAn()
    // Die erklärte Erlaubnis wird zurückgewiesen — damit trägt sie nicht mehr
    // (5.4.1), und die Erklärung im Vertrag ginge ins Leere.
    await prisma.supplierPermit.updateMany({
      where: { supplierId: welt.lieferant },
      data: { verificationStatus: 'rejected', rejectionReason: 'synthetischer Testfall' },
    })
    const ergebnis = await transitionTemporaryWorkAgreement(administrator, {
      id,
      transition: 'requestRelease',
    })
    expect(ergebnis.ok).toBe(false)
  })
})

describe('Freigabe (inRelease → active, SPEC 4.8.2, [49])', () => {
  async function inFreigabe(): Promise<string> {
    const id = await legeAn()
    const ergebnis = await transitionTemporaryWorkAgreement(administrator, {
      id,
      transition: 'requestRelease',
    })
    if (!ergebnis.ok) throw new Error(ergebnis.error)
    return id
  }

  it('gibt der Vendor Manager **nicht** frei — auch nicht im Auftrag ([49])', async () => {
    const id = await inFreigabe()
    const ergebnis = await transitionTemporaryWorkAgreement(administrator, {
      id,
      transition: 'release',
    })
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) expect(ergebnis.error).toContain('Vertragspartei')
  })

  it('schreibt die **erste** Freigabe nur als Vermerk — ohne Statuswechsel und ohne Urkunde', async () => {
    const id = await inFreigabe()
    const ergebnis = await transitionTemporaryWorkAgreement(einkauf, { id, transition: 'release' })
    expect(ergebnis.ok).toBe(true)

    const vertrag = await prisma.temporaryWorkAgreement.findFirstOrThrow({
      where: { id },
      include: { documents: true },
    })
    expect(vertrag.status).toBe('inRelease')
    expect(vertrag.customerReleasedAt).not.toBeNull()
    expect(vertrag.supplierReleasedAt).toBeNull()
    expect(vertrag.documents).toHaveLength(0)

    // Protokolliert als **Änderung** (3.12): einen Übergang hat es nicht
    // gegeben, einen Vorgang schon.
    const eintrag = await prisma.auditEntry.findFirstOrThrow({
      where: { objectRef: id, operation: 'update' },
    })
    expect(eintrag.result).toBe('success')
  })

  it('lässt dieselbe Partei nicht zweimal freigeben', async () => {
    const id = await inFreigabe()
    await transitionTemporaryWorkAgreement(einkauf, { id, transition: 'release' })
    const zweite = await transitionTemporaryWorkAgreement(einkauf, { id, transition: 'release' })
    expect(zweite.ok).toBe(false)
  })

  it('setzt die **zweite** Freigabe den Vertrag in Kraft und schreibt die Urkunde fest', async () => {
    const id = await inFreigabe()
    await transitionTemporaryWorkAgreement(einkauf, { id, transition: 'release' })
    const ergebnis = await transitionTemporaryWorkAgreement(lieferantDisponent, {
      id,
      transition: 'release',
    })
    expect(ergebnis.ok).toBe(true)

    const vertrag = await prisma.temporaryWorkAgreement.findFirstOrThrow({
      where: { id },
      include: { documents: true },
    })
    expect(vertrag.status).toBe('active')
    expect(vertrag.customerReleasedAt).not.toBeNull()
    expect(vertrag.supplierReleasedAt).not.toBeNull()

    // **Die Urkunde** (3.10, § 126b BGB): eine, als Vertragsunterlage, beiden
    // Parteien zugänglich, mit dem Wortlaut im Text.
    expect(vertrag.documents).toHaveLength(1)
    const urkunde = vertrag.documents[0]
    expect(urkunde?.documentCategory).toBe('agreementDocument')
    expect(urkunde?.subjectType).toBe('temporaryWorkAgreement')
    expect(urkunde?.confidentiality).toBe('assignmentParties')
    // Sie ist **nicht** anerkannt: das ist die Handlung des Vendor Managers ([34]),
    // und ein System erkennt sein eigenes Schriftstück nicht an.
    expect(urkunde?.verificationStatus).toBe('submitted')

    const text = urkunde?.contentText ?? ''
    expect(text).toContain('ARBEITNEHMERÜBERLASSUNGSVERTRAG AUEV-NEU-1')
    expect(text).toContain('§ 126b BGB')
    // Die **Person des Erklärenden** — beide, mit Namen (§ 126b BGB).
    const kundenperson = await prisma.user.findFirstOrThrow({ where: { id: welt.einkauf } })
    const lieferantenperson = await prisma.user.findFirstOrThrow({
      where: { id: welt.lieferantDisponent },
    })
    expect(text).toContain(`${kundenperson.givenName} ${kundenperson.familyName}`)
    expect(text).toContain(`${lieferantenperson.givenName} ${lieferantenperson.familyName}`)
    // Und die Angaben des § 12 Abs. 1 Satz 4 AÜG.
    expect(text).toContain('Montage nach Anlage 2')
  })

  it('benachrichtigt den Vendor Manager und die **andere** Partei (4.8.2)', async () => {
    const id = await inFreigabe()
    await transitionTemporaryWorkAgreement(einkauf, { id, transition: 'release' })
    // Die Nachrichten der Freigabebitte bleiben stehen — gelöscht wird nichts
    // (sie tragen Zustellaufträge, 3.14); gezählt wird, was **danach** kommt.
    const vorher = (await prisma.notification.findMany({ where: { objectRef: id } })).map(
      (eintrag) => eintrag.id,
    )
    await transitionTemporaryWorkAgreement(lieferantDisponent, { id, transition: 'release' })

    const nachrichten = await prisma.notification.findMany({
      where: { objectRef: id, id: { notIn: vorher } },
    })
    // Der Verleiher hat freigegeben: benachrichtigt werden `MA` und der
    // **Entleiher** (`KE`) — nicht er selbst.
    expect(nachrichten.map((eintrag) => eintrag.recipientRoleCode).sort()).toEqual([
      'operatorAdmin',
      'procurementController',
    ])
  })
})

describe('Rückzug und Änderung (SPEC 4.8.2, Ausgeschlossen)', () => {
  it('löscht der Rückzug **beide** Freigabevermerke', async () => {
    const id = await legeAn()
    await transitionTemporaryWorkAgreement(administrator, { id, transition: 'requestRelease' })
    await transitionTemporaryWorkAgreement(einkauf, { id, transition: 'release' })
    const ergebnis = await transitionTemporaryWorkAgreement(administrator, {
      id,
      transition: 'withdraw',
      withdrawalReason: 'Arbeitsschutzangabe ergänzt',
    })
    expect(ergebnis.ok).toBe(true)

    const vertrag = await prisma.temporaryWorkAgreement.findFirstOrThrow({ where: { id } })
    expect(vertrag.status).toBe('draft')
    expect(vertrag.customerReleasedAt).toBeNull()
    expect(vertrag.supplierReleasedAt).toBeNull()
  })

  it('ändert den Entwurf und protokolliert die geänderten Felder (3.12)', async () => {
    const id = await legeAn()
    const ergebnis = await updateTemporaryWorkAgreement(administrator, {
      id,
      validTo: null,
      designatedAsTemporaryWork: true,
      permitDeclaredId: null,
      activityRequirements: 'Montage nach Anlage 2a',
      requiredQualification: 'Fachkraft',
      essentialWorkingConditions: 'Nach Anlage 3, einschließlich Arbeitsentgelt',
      safetyConditionsNote: 'Unterweisung vor Aufnahme der Tätigkeit',
      premiumTerms: 'Zuschläge nach Ziffer 7',
      paymentTermsDays: 45,
      noticePeriodDays: 30,
    })
    expect(ergebnis.ok).toBe(true)
    const eintrag = await prisma.auditEntry.findFirstOrThrow({
      where: { objectRef: id, operation: 'update' },
    })
    // `changedFields` ist nach 3.12 eine Liste aus Feld, Wert vorher und Wert
    // nachher — im Schema eine JSON-Spalte.
    const felder = (eintrag.changedFields ?? []) as unknown as readonly { readonly field: string }[]
    expect(felder.map((feld) => feld.field).sort()).toEqual([
      'activityRequirements',
      'paymentTermsDays',
      'permitDeclaredId',
    ])
  })

  it('ändert **nichts** mehr nach der Freigabebitte — der Weg ist der Rückzug', async () => {
    const id = await legeAn()
    await transitionTemporaryWorkAgreement(administrator, { id, transition: 'requestRelease' })
    const ergebnis = await updateTemporaryWorkAgreement(administrator, {
      id,
      validTo: null,
      designatedAsTemporaryWork: true,
      permitDeclaredId: null,
      activityRequirements: 'heimlich geändert',
      requiredQualification: 'Fachkraft',
      essentialWorkingConditions: 'Nach Anlage 3',
      safetyConditionsNote: 'Unterweisung',
      premiumTerms: null,
      paymentTermsDays: 30,
      noticePeriodDays: 30,
    })
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) expect(ergebnis.error).toContain('Entwurf')
  })
})

describe('Kündigung und Ablauf (SPEC 4.8.2)', () => {
  it('verlangt Grund **und** kündigende Partei — der Vendor Manager kündigt nicht, er erfasst', async () => {
    const id = await legeAn()
    const ohneGrund = await transitionTemporaryWorkAgreement(administrator, {
      id,
      transition: 'terminate',
      terminationRequestedBy: 'customer',
    })
    expect(ohneGrund.ok).toBe(false)
    const ohnePartei = await transitionTemporaryWorkAgreement(administrator, {
      id,
      transition: 'terminate',
      terminationReason: 'Standort geschlossen',
    })
    expect(ohnePartei.ok).toBe(false)

    const vollstaendig = await transitionTemporaryWorkAgreement(administrator, {
      id,
      transition: 'terminate',
      terminationReason: 'Standort geschlossen',
      terminationRequestedBy: 'customer',
    })
    expect(vollstaendig.ok).toBe(true)
    const vertrag = await prisma.temporaryWorkAgreement.findFirstOrThrow({ where: { id } })
    expect(vertrag.status).toBe('terminated')
    expect(vertrag.terminationRequestedCustomerId).toBe(welt.kunde)
  })

  it('lässt die Laufzeit im Übergangslauf ablaufen — ohne Benutzer (4.0, Regel 10)', async () => {
    const id = await legeAn({ validFrom: tag('2030-01-01'), validTo: tag('2030-06-30') })
    await prisma.temporaryWorkAgreement.update({ where: { id }, data: { status: 'active' } })

    // Vor dem Ende passiert nichts — geprüft am **eigenen** Vertrag: der
    // bestehende AUEV-1 der Welt läuft Ende 2029 aus und ist hier ohne Belang.
    const vorher = await laufendeVertraegeAblaufen(tag('2030-03-01'))
    expect(vorher.some((zeile) => zeile.includes('AUEV-NEU-1'))).toBe(false)

    const nachher = await laufendeVertraegeAblaufen(tag('2030-07-01'))
    expect(nachher.some((zeile) => zeile.includes('AUEV-NEU-1'))).toBe(true)
    const vertrag = await prisma.temporaryWorkAgreement.findFirstOrThrow({ where: { id } })
    expect(vertrag.status).toBe('expired')

    // Der Eintrag trägt das Systemkennzeichen (3.12, 4.0 Regel 10).
    const eintrag = await prisma.auditEntry.findFirstOrThrow({
      where: { objectRef: id, statusTo: 'expired' },
    })
    expect(eintrag.actorUserId).toBeNull()
  })
})

describe('Sichtbarkeit (SPEC 2.3, Fußnote [49])', () => {
  it('sehen beide Parteien ihren Vertrag — und der Lieferant nicht den des anderen', async () => {
    const zweiterDisponent = await identitaet(welt.zweiterLieferantDisponent)
    const fuerKunde = await loadTemporaryWorkAgreements(einkauf)
    const fuerLieferant = await loadTemporaryWorkAgreements(lieferantDisponent)
    const fuerZweiten = await loadTemporaryWorkAgreements(zweiterDisponent)

    expect(fuerKunde.map((vertrag) => vertrag.agreementNumber).sort()).toEqual([
      'AUEV-1',
      'AUEV-2',
    ])
    expect(fuerLieferant.map((vertrag) => vertrag.agreementNumber)).toEqual(['AUEV-1'])
    expect(fuerZweiten.map((vertrag) => vertrag.agreementNumber)).toEqual(['AUEV-2'])
  })

  it('bietet nur der Partei die Freigabe an, die noch nicht freigegeben hat', async () => {
    const id = await legeAn()
    await transitionTemporaryWorkAgreement(administrator, { id, transition: 'requestRelease' })

    const vorFreigabe = (await loadTemporaryWorkAgreements(einkauf)).find((v) => v.id === id)
    expect(vorFreigabe?.availableTransitions.map((u) => u.name)).toEqual(['release'])

    await transitionTemporaryWorkAgreement(einkauf, { id, transition: 'release' })
    const nachFreigabe = (await loadTemporaryWorkAgreements(einkauf)).find((v) => v.id === id)
    expect(nachFreigabe?.availableTransitions).toEqual([])

    // Dem Vendor Manager bleiben Rückzug und Kündigung — nicht die Freigabe.
    const betreibersicht = (await loadTemporaryWorkAgreements(administrator)).find(
      (v) => v.id === id,
    )
    expect(betreibersicht?.availableTransitions.map((u) => u.name).sort()).toEqual([
      'terminate',
      'withdraw',
    ])
  })
})
