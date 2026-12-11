/**
 * Die Abrechnung gegen eine echte Datenbank — SPEC **3.9** und **4.5**.
 *
 * Was hier geprüft wird und **nirgends sonst**:
 *
 *  - dass die Aufstellungspositionen aus genehmigten Journalen **entstehen** und keine
 *    Eingabe sind — Menge aus dem Journal, Preis aus der Preisliste **derselben
 *    Seite**, und die Marge zwischen den Seiten bleibt sichtbar,
 *  - dass **beide Seiten dasselbe Journal** abrechnen, dieselbe Seite aber
 *    nicht zweimal,
 *  - dass die **Belegnummer lückenlos** ist und ein gesperrter Versuch keine
 *    Nummer verbraucht (3.9),
 *  - dass der **Storno** einen Gegenbeleg erzeugt und die Journale wieder
 *    abrechenbar macht,
 *  - dass die **Prüffrist** die Beanstandung begrenzt und ihr Ablauf **keinen**
 *    Übergang erzeugt (2.4, Regel 1),
 *  - dass der **Periodenschluss** an einem hängenden Journal und an einem nicht
 *    abgegebenen Beleg scheitert (4.5.1, offene Frage 24),
 *  - dass eine Sperre **nichts schreibt** (4.0, Regel 5) und jeder Schreibweg
 *    seinen Audit-Eintrag trägt (3.12).
 *
 * Die Übergangsmengen selbst sind in `lib/status/billingStatement.test.ts` und
 * `lib/status/billingPeriod.test.ts` ohne Datenbank geprüft, die Bepreisung in
 * `lib/billing/items.test.ts`. Alle Daten sind synthetisch (CLAUDE.md,
 * Regel 3).
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { loadIdentity, type LoadedIdentity } from '../../lib/identity/loadSubject'
import { prisma } from '../../lib/prisma'
import {
  cancelBillingStatement,
  closeBillingPeriod,
  createBillingStatement,
  loadBillingStatements,
  loadBillingOptions,
  loadBillingPeriods,
  openBillingPeriod,
  transitionBillingStatement,
} from '../../lib/services/billing'
import {
  baueWelt,
  legeAbrechnungsperiodeAn,
  legeEinsatzAn,
  legeGenehmigtesJournalAn,
  legeZuschlagsartAn,
  legeZuschlagssatzAn,
  leereDatenbank,
  tag,
  type Welt,
} from './fixture'

const PERIODE_VON = tag('2026-10-01')
const PERIODE_BIS = tag('2026-10-31')
const HEUTE = tag('2026-11-05')

let welt: Welt
let administrator: LoadedIdentity
let disponent: LoadedIdentity
let zweiterDisponent: LoadedIdentity
let einkauf: LoadedIdentity
let bedarfstraeger: LoadedIdentity
let lieferantDisponent: LoadedIdentity
let zweiterLieferantDisponent: LoadedIdentity
let einsatz: string
let periode: string

async function identitaet(userId: string): Promise<LoadedIdentity> {
  const geladen = await loadIdentity(userId)
  if (geladen === null) throw new Error('Die Testidentität ließ sich nicht laden.')
  return geladen
}

function ok(ergebnis: { ok: boolean; message?: string; error?: string; specReference?: string }) {
  if (!ergebnis.ok) {
    throw new Error(`${ergebnis.error} (${ergebnis.specReference ?? '-'})`)
  }
  return ergebnis.message ?? ''
}

beforeEach(async () => {
  await leereDatenbank()
  welt = await baueWelt()
  administrator = await identitaet(welt.administrator)
  disponent = await identitaet(welt.disponent)
  zweiterDisponent = await identitaet(welt.zweiterDisponent)
  einkauf = await identitaet(welt.einkauf)
  bedarfstraeger = await identitaet(welt.bedarfstraeger)
  lieferantDisponent = await identitaet(welt.lieferantDisponent)
  zweiterLieferantDisponent = await identitaet(welt.zweiterLieferantDisponent)

  periode = await legeAbrechnungsperiodeAn(welt, {
    nummer: '2026-10',
    von: PERIODE_VON,
    bis: PERIODE_BIS,
  })
  einsatz = await legeEinsatzAn(welt, {
    nummer: 'E-2026-0001',
    status: 'active',
    plannedStartDate: tag('2026-09-01'),
    actualStartDate: tag('2026-09-01'),
    vergleichsentgelt: '18.5000',
  })
})

/** Ein genehmigtes Journal über 100 Stunden, ohne Zuschlag. */
async function journal(nummer = 'SZ-1'): Promise<string> {
  return legeGenehmigtesJournalAn(welt, {
    nummer,
    einsatz,
    periode,
    von: PERIODE_VON,
    bis: PERIODE_BIS,
    positionen: [{ tag: tag('2026-10-05'), stunden: '100.0000' }],
  })
}

/** Eine Aufstellung über die genehmigten Journale der Periode (4.5.2). */
async function aufstellung(): Promise<string> {
  ok(
    await createBillingStatement(
      administrator,
      {
        billingPeriodId: periode,
        customerId: welt.kunde,
        supplierId: welt.lieferant,
      },
      HEUTE,
    ),
  )
  const letzte = await prisma.billingStatement.findFirstOrThrow({
    orderBy: { statementNumber: 'desc' },
  })
  return letzte.id
}

describe('Aufstellung erstellen (4.5.2, — → created)', () => {
  it('leitet Grundleistung und Summen aus dem Journal ab', async () => {
    await journal()
    const meldung = ok(
      await createBillingStatement(
        administrator,
        {
          billingPeriodId: periode,
          customerId: welt.kunde,
          supplierId: welt.lieferant,
        },
        HEUTE,
      ),
    )
    expect(meldung).toContain('AS-000001')
    const beleg = await prisma.billingStatement.findFirstOrThrow({ include: { items: true } })
    expect(beleg.status).toBe('created')
    // 100 Stunden zum Satz der Preisanlage (33,90) = 3.390,00 netto.
    expect(Number(beleg.netAmount)).toBeCloseTo(3390, 4)
    // Die Gebühr des Vendor Managers: 3 % der Nettosumme (1.2) — ausgewiesen, nicht
    // gestellt.
    expect(Number(beleg.feeRatePercent)).toBeCloseTo(3, 4)
    expect(Number(beleg.feeBase)).toBeCloseTo(3390, 4)
    expect(Number(beleg.feeAmount)).toBeCloseTo(101.7, 4)
    expect(beleg.items).toHaveLength(1)
    expect(beleg.items[0]?.premiumTypeId).toBeNull()
    expect(Number(beleg.items[0]?.quantity)).toBeCloseTo(100, 4)
    // Der Leistungstag entscheidet über die Preisanlage (3.9).
    expect(beleg.items[0]?.serviceDate).toEqual(tag('2026-10-05'))
    // Die Kostenstelle ist **immer** Pflicht; verdeckt wird sie in der Ansicht
    // (3.9, 3.7).
    expect(beleg.items[0]?.costCenterId).toBe(welt.kostenstelle)
    // Der AÜV, auf dessen Grundlage abgerechnet wird (3.3).
    expect(beleg.temporaryWorkAgreementId).toBe(welt.ueberlassungsvertrag)
  })

  it('löst den Satz je Leistungstag auf — eine Preisrunde wirkt mitten in der Periode', async () => {
    // Der Kern des Umbaus (*Frage 62*): „eine Preisänderung gilt ab dem
    // vereinbarten Zeitpunkt für alle Einsätze". Vorher stand der Satz am
    // Einsatz, und der ganze Monat wäre mit dem alten Satz abgerechnet worden.
    await prisma.rateCard.update({
      where: { id: welt.preisanlage },
      data: { validTo: tag('2026-10-14') },
    })
    const nachfolge = await prisma.rateCard.create({
      data: {
        tenantId: welt.betreiberMandant,
        rateCardNumber: 'PA-K-2',
        masterAgreementId: (
          await prisma.rateCard.findUniqueOrThrow({ where: { id: welt.preisanlage } })
        ).masterAgreementId,
        validFrom: tag('2026-10-15'),
        currency: 'EUR',
        status: 'active',
      },
    })
    await prisma.rateCardItem.create({
      data: {
        rateCardId: nachfolge.id,
        itemType: 'baseRate',
        qualificationLevel: 'Fachkraft',
        hourlyRate: '36.0000',
      },
    })
    await legeGenehmigtesJournalAn(welt, {
      nummer: 'SZ-RUNDE',
      einsatz,
      periode,
      von: PERIODE_VON,
      bis: PERIODE_BIS,
      positionen: [
        { tag: tag('2026-10-14'), stunden: '8.0000' },
        { tag: tag('2026-10-15'), stunden: '8.0000' },
      ],
    })
    await aufstellung()
    const beleg = await prisma.billingStatement.findFirstOrThrow({
      include: { items: { orderBy: { serviceDate: 'asc' } } },
    })
    expect(beleg.items.map((position) => Number(position.unitPrice))).toEqual([33.9, 36])
    // 8 × 33,90 + 8 × 36,00 = 271,20 + 288,00
    expect(Number(beleg.netAmount)).toBeCloseTo(559.2, 4)
  })

  it('bepreist einen Zuschlag aus der Preisanlage des Kunden (3.3)', async () => {
    const art = await legeZuschlagsartAn(welt, {
      code: 'NACHT',
      grundlage: 'timeOfDay',
      anlass: 'night',
      vonMinute: 23 * 60,
      bisMinute: 6 * 60,
    })
    // **Ein** Satz, nicht zwei: die Seitentrennung ist entfallen (1.2).
    await legeZuschlagssatzAn(welt, { artId: art, wert: '25.0000' })
    await legeGenehmigtesJournalAn(welt, {
      nummer: 'SZ-N',
      einsatz,
      periode,
      von: PERIODE_VON,
      bis: PERIODE_BIS,
      positionen: [
        { tag: tag('2026-10-05'), stunden: '100.0000', zuschlaege: [{ artId: art, stunden: '10.0000' }] },
      ],
    })

    await aufstellung()
    const beleg = await prisma.billingStatement.findFirstOrThrow({
      include: { items: { where: { premiumTypeId: { not: null } } } },
    })
    // 25 % von 33,90 = 8,475 je Stunde — vom Satz **dieses** Leistungstages.
    expect(Number(beleg.items[0]?.unitPrice)).toBeCloseTo(8.475, 4)
  })

  it('verweigert die Aufstellung, wenn die Preisanlage den Zuschlagssatz nicht führt', async () => {
    // 4.5.2: „zu jedem Leistungstag ein Satz". Der
    // Vorbelegungswert der Zuschlagsart tritt nicht ein — er ist keine
    // Vereinbarung zwischen den Parteien.
    const art = await legeZuschlagsartAn(welt, { code: 'ERSCH', grundlage: 'manual' })
    await legeGenehmigtesJournalAn(welt, {
      nummer: 'SZ-E',
      einsatz,
      periode,
      von: PERIODE_VON,
      bis: PERIODE_BIS,
      positionen: [
        { tag: tag('2026-10-05'), stunden: '80.0000', zuschlaege: [{ artId: art, stunden: '4.0000' }] },
      ],
    })
    const ergebnis = await createBillingStatement(
      administrator,
      {
        billingPeriodId: periode,
        customerId: welt.kunde,
        supplierId: welt.lieferant,
      },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) expect(ergebnis.error).toContain('ERSCH')
    expect(await prisma.billingStatement.count()).toBe(0)
  })

  it('verweigert ihn ohne genehmigten Journal und schreibt nichts (4.0, Regel 5)', async () => {
    await legeGenehmigtesJournalAn(welt, {
      nummer: 'SZ-OFFEN',
      einsatz,
      periode,
      von: PERIODE_VON,
      bis: PERIODE_BIS,
      positionen: [{ tag: tag('2026-10-05'), stunden: '10.0000' }],
      status: 'inApproval',
    })
    const ergebnis = await createBillingStatement(
      administrator,
      {
        billingPeriodId: periode,
        customerId: welt.kunde,
        supplierId: welt.lieferant,
      },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
    expect(await prisma.billingStatement.count()).toBe(0)
    // Der gesperrte Versuch verbraucht **keine** Belegnummer (3.9).
    const kreis = await prisma.billingNumberRange.findUnique({
      where: { scope: 'billingStatement' },
    })
    expect(kreis?.lastNumber ?? 0).toBe(0)
    // Und er steht im Protokoll (3.12).
    expect(
      await prisma.auditEntry.count({ where: { objectType: 'billingStatement', result: 'denied' } }),
    ).toBeGreaterThan(0)
  })

  it('verweigert ihn in einer geschlossenen Periode (4.5.1)', async () => {
    const geschlossen = await legeAbrechnungsperiodeAn(welt, {
      nummer: '2026-09',
      von: tag('2026-09-01'),
      bis: tag('2026-09-30'),
      status: 'closed',
    })
    await legeGenehmigtesJournalAn(welt, {
      nummer: 'SZ-SEP',
      einsatz,
      periode: geschlossen,
      von: tag('2026-09-01'),
      bis: tag('2026-09-30'),
      positionen: [{ tag: tag('2026-09-10'), stunden: '20.0000' }],
    })
    const ergebnis = await createBillingStatement(
      administrator,
      {
        billingPeriodId: geschlossen,
        customerId: welt.kunde,
        supplierId: welt.lieferant,
      },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
  })

  it('verweigert sie ohne Überlassungsvertrag, der den Leistungszeitraum deckt (§ 12 AÜG)', async () => {
    // Die härteste neue Vorbedingung (*Frage 62*): ohne AÜV wäre die
    // Aufstellung die Dokumentation einer Überlassung ohne Vertrag.
    await journal()
    await prisma.temporaryWorkAgreement.update({
      where: { id: welt.ueberlassungsvertrag },
      data: { validFrom: tag('2026-11-01') },
    })
    const ergebnis = await createBillingStatement(
      administrator,
      {
        billingPeriodId: periode,
        customerId: welt.kunde,
        supplierId: welt.lieferant,
      },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) expect(ergebnis.error).toContain('§ 12 AÜG')
    expect(await prisma.billingStatement.count()).toBe(0)
  })

  it('verweigert sie ohne Gebührensatz am Lieferantenvertrag (1.2)', async () => {
    await journal()
    await prisma.masterAgreement.updateMany({
      where: { agreementType: 'supplierAgreement', supplierId: welt.lieferant },
      data: { feeRatePercent: null },
    })
    const ergebnis = await createBillingStatement(
      administrator,
      {
        billingPeriodId: periode,
        customerId: welt.kunde,
        supplierId: welt.lieferant,
      },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) expect(ergebnis.error).toContain('Gebührensatz')
  })

  it('verweigert sie dem Lieferanten — seine Rechnung schreibt er selbst ([32])', async () => {
    await journal()
    const ergebnis = await createBillingStatement(
      lieferantDisponent,
      {
        billingPeriodId: periode,
        customerId: welt.kunde,
        supplierId: welt.lieferant,
      },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
    expect(await prisma.billingStatement.count()).toBe(0)
  })

  it('verweigert ihn der Kundenseite — `KE` trägt nur `L[2] S[31]`', async () => {
    await journal()
    const ergebnis = await createBillingStatement(
      einkauf,
      {
        billingPeriodId: periode,
        customerId: welt.kunde,
        supplierId: welt.lieferant,
      },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
  })

  it('vergibt fortlaufende Nummern aus einem Kreis (3.9)', async () => {
    // **Ein** Kreis: die Belegarten sind entfallen (1.2). Lückenlos muss die
    // Nummer steuerlich nicht mehr sein — die Aufstellung ist kein Beleg —,
    // fortlaufend bleibt sie trotzdem. Eine zweite Aufstellung entsteht hier
    // über den **Storno**: je Periode und Paar gibt es nur eine lebende (3.9).
    await journal('SZ-1')
    const erste = await aufstellung()
    ok(
      await cancelBillingStatement(
        administrator,
        { billingStatementId: erste, cancellationReason: 'Falscher Satz.' },
        HEUTE,
      ),
    )
    const zweite = await aufstellung()
    const nummern = (
      await prisma.billingStatement.findMany({ orderBy: { statementNumber: 'asc' } })
    ).map((beleg) => beleg.statementNumber)
    expect(nummern).toEqual(['AS-000001', 'AS-000002', 'AS-000003'])
    expect(erste).not.toBe(zweite)
  })
})

describe('Ein Journal, eine Aufstellung (3.9)', () => {
  it('rechnet dasselbe Journal nicht zweimal ab', async () => {
    // Vor dem Umbau (*Frage 62*) wurde dasselbe Journal **zweimal**
    // abgerechnet: einmal an den Kunden, einmal an den Lieferanten. Das war
    // das Kettenmodell. Heute gibt es eine Aufstellung, und ohne Journal
    // entsteht keine zweite (3.9 verlangt mindestens eines).
    await journal()
    await aufstellung()
    const zweiter = await createBillingStatement(
      administrator,
      {
        billingPeriodId: periode,
        customerId: welt.kunde,
        supplierId: welt.lieferant,
      },
      HEUTE,
    )
    expect(zweiter.ok).toBe(false)
    expect(await prisma.billingStatement.count()).toBe(1)
  })

  it('zählt in den Optionen, was noch abzurechnen ist — je Kunde-Lieferant-Paar', async () => {
    await journal()
    const vorher = await loadBillingOptions(administrator)
    expect(vorher.billable).toHaveLength(1)
    expect(vorher.billable[0]).toMatchObject({
      customerId: welt.kunde,
      supplierId: welt.lieferant,
      timesheetCount: 1,
    })

    await aufstellung()
    const nachher = await loadBillingOptions(administrator)
    expect(nachher.billable).toEqual([])
  })
})

describe('Prüfen, freigeben, bestätigen (4.5.2)', () => {
  it('führt die Aufstellung von `created` über `inReview` nach `released`', async () => {
    await journal()
    const beleg = await aufstellung()
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'review' },
        HEUTE,
      ),
    )
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'release' },
        HEUTE,
      ),
    )
    const stand = await prisma.billingStatement.findUniqueOrThrow({ where: { id: beleg } })
    expect(stand.status).toBe('released')
    expect(stand.releasedById).toBe(welt.disponent)
  })

  it('verweigert die Freigabe durch den Ersteller — Vier-Augen-Prinzip ([30])', async () => {
    await journal()
    const beleg = await aufstellung()
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'review' },
        HEUTE,
      ),
    )
    const ergebnis = await transitionBillingStatement(
      administrator,
      { billingStatementId: beleg, transition: 'release' },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
    expect((await prisma.billingStatement.findUniqueOrThrow({ where: { id: beleg } })).status).toBe(
      'inReview',
    )
  })

  it('verweigert die Prüfung, wenn die Zeiten sich nach der Erstellung geändert haben', async () => {
    // Der Abgleich aus 4.5.2 läuft gegen den **heutigen** Stand der Journale.
    // Ein Beleg, der nur mit sich selbst stimmig ist, ist nicht abgeglichen.
    const journalId = await journal()
    const beleg = await aufstellung()
    await prisma.timeEntry.updateMany({
      where: { timesheetId: journalId },
      data: { hours: '90.0000' },
    })
    const ergebnis = await transitionBillingStatement(
      disponent,
      { billingStatementId: beleg, transition: 'review' },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
  })

  it('der Lieferant bestätigt die Gutschrift ([32]) — der Kunde kann das nicht', async () => {
    await journal()
    ok(
      await createBillingStatement(
        administrator,
        {
          billingPeriodId: periode,
          customerId: welt.kunde,
          supplierId: welt.lieferant,
        },
        HEUTE,
      ),
    )
    const beleg = (await prisma.billingStatement.findFirstOrThrow()).id
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'review' },
        HEUTE,
      ),
    )
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'release' },
        HEUTE,
      ),
    )
    const durchDenKunden = await transitionBillingStatement(
      einkauf,
      { billingStatementId: beleg, transition: 'confirm' },
      HEUTE,
    )
    expect(durchDenKunden.ok).toBe(false)

    ok(
      await transitionBillingStatement(
        lieferantDisponent,
        { billingStatementId: beleg, transition: 'confirm' },
        HEUTE,
      ),
    )
    const stand = await prisma.billingStatement.findUniqueOrThrow({ where: { id: beleg } })
    expect(stand.status).toBe('confirmed')
    expect(stand.confirmedById).toBe(welt.lieferantDisponent)
  })

  it('verweigert die Bestätigung dem Kunden — [31] gibt `KE` nur die Beanstandung', async () => {
    await journal()
    const beleg = await aufstellung()
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'review' },
        HEUTE,
      ),
    )
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'release' },
        HEUTE,
      ),
    )
    const ergebnis = await transitionBillingStatement(
      einkauf,
      { billingStatementId: beleg, transition: 'confirm' },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
  })
})

describe('Beanstanden und klären (4.5.2)', () => {
  async function freigegeben(): Promise<string> {
    await journal()
    const beleg = await aufstellung()
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'review' },
        HEUTE,
      ),
    )
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'release' },
        HEUTE,
      ),
    )
    return beleg
  }

  it('die Kundenseite beanstandet mit Grund ([31])', async () => {
    const beleg = await freigegeben()
    ok(
      await transitionBillingStatement(
        einkauf,
        {
          billingStatementId: beleg,
          transition: 'dispute',
          disputeReason: 'Die Stunden am 5.10. sind nicht erbracht.',
        },
        HEUTE,
      ),
    )
    const stand = await prisma.billingStatement.findUniqueOrThrow({ where: { id: beleg } })
    expect(stand.status).toBe('disputed')
    expect(stand.disputedById).toBe(welt.einkauf)
  })

  it('verweigert die Beanstandung ohne Grund (3.9)', async () => {
    const beleg = await freigegeben()
    const ergebnis = await transitionBillingStatement(
      einkauf,
      { billingStatementId: beleg, transition: 'dispute', disputeReason: null },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
  })

  it('verweigert sie nach Ablauf der Prüffrist — der Beleg bleibt freigegeben (2.4, Regel 1)', async () => {
    const beleg = await freigegeben()
    // 14 Kalendertage ab `released` (4.0); der 20.11. liegt danach.
    const ergebnis = await transitionBillingStatement(
      einkauf,
      { billingStatementId: beleg, transition: 'dispute', disputeReason: 'zu spät' },
      tag('2026-11-25'),
    )
    expect(ergebnis.ok).toBe(false)
    expect((await prisma.billingStatement.findUniqueOrThrow({ where: { id: beleg } })).status).toBe(
      'released',
    )
  })

  it('achtet die Prüffrist des Kunden aus `processDeadlineConfig` (3.1, 4.0)', async () => {
    await prisma.customer.update({
      where: { id: welt.kunde },
      data: { processDeadlineConfig: { billingReviewDeadlineDays: 30 } },
    })
    const beleg = await freigegeben()
    // Mit 30 Tagen ist der 25.11. noch in der Frist — mit der Vorbelegung
    // von 14 Tagen wäre er es nicht.
    ok(
      await transitionBillingStatement(
        einkauf,
        { billingStatementId: beleg, transition: 'dispute', disputeReason: 'noch in Frist' },
        tag('2026-11-25'),
      ),
    )
  })

  it('lässt auch den Lieferanten beanstanden — beide sehen dieselbe Aufstellung ([32])', async () => {
    const beleg = await freigegeben()
    const ergebnis = await transitionBillingStatement(
      lieferantDisponent,
      { billingStatementId: beleg, transition: 'dispute', disputeReason: 'Nachtzuschlag fehlt.' },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(true)
    const stand = await prisma.billingStatement.findUniqueOrThrow({ where: { id: beleg } })
    expect(stand.status).toBe('disputed')
    expect(stand.disputedById).toBe(welt.lieferantDisponent)
  })

  it('führt die Klärung zurück in die Prüfung und verlangt erneute Freigabe', async () => {
    const beleg = await freigegeben()
    ok(
      await transitionBillingStatement(
        einkauf,
        { billingStatementId: beleg, transition: 'dispute', disputeReason: 'Stunden' },
        HEUTE,
      ),
    )
    ok(
      await transitionBillingStatement(
        disponent,
        {
          billingStatementId: beleg,
          transition: 'clarify',
          disputeResolutionNote: 'Stunden geprüft, Journal unverändert.',
        },
        HEUTE,
      ),
    )
    const stand = await prisma.billingStatement.findUniqueOrThrow({ where: { id: beleg } })
    expect(stand.status).toBe('inReview')
    expect(stand.disputeResolutionNote).toContain('geprüft')
    // Erneut freigeben darf der Ersteller weiterhin nicht ([30]).
    const durchDenErsteller = await transitionBillingStatement(
      administrator,
      { billingStatementId: beleg, transition: 'release' },
      HEUTE,
    )
    expect(durchDenErsteller.ok).toBe(false)
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'release' },
        HEUTE,
      ),
    )
  })

  it('verweigert die Klärung ohne Dokumentation (4.5.2)', async () => {
    const beleg = await freigegeben()
    ok(
      await transitionBillingStatement(
        einkauf,
        { billingStatementId: beleg, transition: 'dispute', disputeReason: 'Stunden' },
        HEUTE,
      ),
    )
    const ergebnis = await transitionBillingStatement(
      disponent,
      { billingStatementId: beleg, transition: 'clarify', disputeResolutionNote: null },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
  })
})

describe('Stornieren (4.5.2, 3.9)', () => {
  it('erzeugt eine Stornoaufstellung mit Gegenbuchung und fortlaufender Nummer', async () => {
    await journal()
    const beleg = await aufstellung()
    const meldung = ok(
      await cancelBillingStatement(
        administrator,
        { billingStatementId: beleg, cancellationReason: 'Falscher Kunde.' },
        HEUTE,
      ),
    )
    expect(meldung).toContain('AS-000002')

    const original = await prisma.billingStatement.findUniqueOrThrow({ where: { id: beleg } })
    expect(original.status).toBe('cancelled')
    expect(original.cancellationReason).toBe('Falscher Kunde.')

    const storno = await prisma.billingStatement.findFirstOrThrow({
      where: { cancellationOfId: beleg },
      include: { items: true },
    })
    expect(storno.status).toBe('cancelled')
    expect(Number(storno.netAmount)).toBeCloseTo(-Number(original.netAmount), 4)
    expect(Number(storno.items[0]?.quantity)).toBeCloseTo(-100, 4)
    // Die Summe beider Aufstellungen ist null — das ist der Zweck des Stornos.
    expect(Number(original.netAmount) + Number(storno.netAmount)).toBeCloseTo(0, 4)
    // Und die Gebühr ist mitgegengebucht: eine aufgehobene Grundlage trägt
    // keine Gebühr (1.2).
    expect(Number(original.feeAmount) + Number(storno.feeAmount)).toBeCloseTo(0, 4)
  })

  it('macht die Stundenjournale wieder abrechenbar', async () => {
    await journal()
    const beleg = await aufstellung()
    ok(
      await cancelBillingStatement(
        administrator,
        { billingStatementId: beleg, cancellationReason: 'Falscher Satz.' },
        HEUTE,
      ),
    )
    // Der Nachbeleg entsteht als **neuer** Beleg (3.9).
    ok(
      await createBillingStatement(
        administrator,
        {
          billingPeriodId: periode,
          customerId: welt.kunde,
          supplierId: welt.lieferant,
        },
        HEUTE,
      ),
    )
    const lebende = await prisma.billingStatement.count({
      where: { status: { not: 'cancelled' } },
    })
    expect(lebende).toBe(1)
  })

  it('verweigert den Storno ohne Begründung und ändert nichts', async () => {
    await journal()
    const beleg = await aufstellung()
    const ergebnis = await cancelBillingStatement(
      administrator,
      { billingStatementId: beleg, cancellationReason: null },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
    expect((await prisma.billingStatement.findUniqueOrThrow({ where: { id: beleg } })).status).toBe(
      'created',
    )
    expect(await prisma.billingStatement.count()).toBe(1)
  })

  it('verweigert ihn der Kundenseite — [31] gibt `KE` nur die Beanstandung', async () => {
    await journal()
    const beleg = await aufstellung()
    const ergebnis = await cancelBillingStatement(
      einkauf,
      { billingStatementId: beleg, cancellationReason: 'Grund' },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
  })
})

describe('Sichtbarkeit (2.2, 2.3)', () => {
  it('beide Parteien sehen **dieselbe** Aufstellung (3.9, [31], [32])', async () => {
    // Der Kern des Umbaus: ein Datensatz, zwei Sichten — der Lieferant liest
    // seine Rechnungsvorschau, der Kunde seine Prüfliste. Vor dem 3.12.2026 gab
    // es zwei Belege, und jede Seite sah nur ihren.
    await journal()
    await aufstellung()

    const beimVendorManager = await loadBillingStatements(administrator, HEUTE)
    expect(beimVendorManager).toHaveLength(1)

    const beimKunden = await loadBillingStatements(einkauf, HEUTE)
    expect(beimKunden).toHaveLength(1)
    expect(beimKunden[0]?.crossTenant).toBe(true)

    const beimLieferanten = await loadBillingStatements(lieferantDisponent, HEUTE)
    expect(beimLieferanten).toHaveLength(1)
    expect(beimLieferanten[0]?.id).toBe(beimKunden[0]?.id)
  })

  it('verdeckt die Kostenstelle in der Lieferantensicht (3.9, 3.7)', async () => {
    // Eine **Feldeinschränkung**, keine Objektgrenze: der Lieferant sieht die
    // Aufstellung, aber nicht, welche Kostenstelle des Kunden sie belastet.
    await journal()
    await aufstellung()

    const beimKunden = await loadBillingStatements(einkauf, HEUTE)
    expect(beimKunden[0]?.items[0]?.costCenter).not.toBeNull()

    const beimLieferanten = await loadBillingStatements(lieferantDisponent, HEUTE)
    expect(beimLieferanten[0]?.items[0]?.costCenter).toBeNull()
  })

  it('der Bedarfsträger sieht keine Aufstellung — `KB` fehlt in der Zeile vollständig', async () => {
    await journal()
    await aufstellung()
    expect(await loadBillingStatements(bedarfstraeger, HEUTE)).toEqual([])
  })

  it('ein anderer Lieferant sieht sie nicht (2.3)', async () => {
    await journal()
    await aufstellung()
    expect(await loadBillingStatements(zweiterLieferantDisponent, HEUTE)).toEqual([])
  })
})

describe('Befunde aus Kapitel 5 an der Aufstellung (4.7, Q38 bis Q40)', () => {
  it('trägt alle drei Zeilen — Q38 gilt jetzt immer', async () => {
    // 4.7 führte Q38 als „→ created (Einkauf)": die Erlaubnis ist die des
    // Lieferanten, und auf der Verkaufsseite rechnete der Vendor Manager mit dem
    // Kunden ab. Es gibt nur eine Aufstellung, und sie betrifft **immer** einen
    // Lieferanten — die Einschränkung ist mit der Seite entfallen (*Frage 62*).
    await journal()
    await aufstellung()
    const aufgestellt = (await loadBillingStatements(administrator, HEUTE))[0]
    expect(aufgestellt?.findings.map((befund) => befund.row)).toEqual(['Q38', 'Q39', 'Q40'])
  })

  it('trägt an der Aufstellung **keine** Sperre — die Leistung ist erbracht (5.5.5)', async () => {
    await journal()
    await aufstellung()
    const belege = await loadBillingStatements(administrator, HEUTE)
    for (const befund of belege[0]?.findings ?? []) {
      expect(befund.effect).not.toBe('Sperre')
    }
  })

  it('warnt bei fehlendem Vergleichsentgelt nach der Fälligkeit, sperrt aber nicht (Q39)', async () => {
    await prisma.assignment.update({
      where: { id: einsatz },
      data: { equalPayDueDate: tag('2026-10-10'), comparableWage: null },
    })
    await journal()
    // Die Erstellung gelingt — anders als am Journal (Q36) ist P4 hier nur eine
    // Warnung.
    await aufstellung()
    const belege = await loadBillingStatements(administrator, HEUTE)
    const q39 = belege[0]?.findings.find((befund) => befund.row === 'Q39')
    expect(q39?.satisfied).toBe(false)
    expect(q39?.effect).toBe('Warnung')
  })
})

describe('Abrechnungsperiode öffnen und schließen (4.5.1)', () => {
  it('öffnet eine Periode und protokolliert sie', async () => {
    ok(
      await openBillingPeriod(
        administrator,
        {
          periodNumber: '2026-12',
          customerId: null,
          periodFrom: tag('2026-12-01'),
          periodTo: tag('2026-12-31'),
          closingDate: tag('2027-01-10'),
        },
        HEUTE,
      ),
    )
    const neue = await prisma.billingPeriod.findFirstOrThrow({
      where: { periodNumber: '2026-12' },
    })
    expect(neue.status).toBe('open')
    expect(neue.openedById).toBe(welt.administrator)
    expect(
      await prisma.auditEntry.count({ where: { objectType: 'billingPeriod' } }),
    ).toBeGreaterThan(0)
  })

  it('öffnet sie auch durch den Disponenten — [33] nennt das Öffnen ausdrücklich', async () => {
    // Die Matrixzeile gibt `MD` **kein** `A`, aber ein `S[33]`. Wäre das
    // Öffnen eine Anlage, wäre es ihm verwehrt — 4.5.1 nennt ihn aber.
    ok(
      await openBillingPeriod(
        disponent,
        {
          periodNumber: '2026-12',
          customerId: null,
          periodFrom: tag('2026-12-01'),
          periodTo: tag('2026-12-31'),
          closingDate: tag('2027-01-10'),
        },
        HEUTE,
      ),
    )
  })

  it('verweigert sie dem Lieferanten — die Zeile gibt ihm nur `L[7]`', async () => {
    const ergebnis = await openBillingPeriod(
      lieferantDisponent,
      {
        periodNumber: '2026-12',
        customerId: null,
        periodFrom: tag('2026-12-01'),
        periodTo: tag('2026-12-31'),
        closingDate: tag('2027-01-10'),
      },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
    expect(await prisma.billingPeriod.count({ where: { periodNumber: '2026-12' } })).toBe(0)
  })

  it('verweigert ein Ende vor dem Beginn', async () => {
    const ergebnis = await openBillingPeriod(
      administrator,
      {
        periodNumber: '2026-13',
        customerId: null,
        periodFrom: tag('2026-12-31'),
        periodTo: tag('2026-12-01'),
        closingDate: tag('2027-01-10'),
      },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
  })

  it('verweigert eine überlappende offene Periode desselben Kunden (4.5.1)', async () => {
    const ergebnis = await openBillingPeriod(
      administrator,
      {
        periodNumber: '2026-10b',
        customerId: null,
        periodFrom: tag('2026-10-15'),
        periodTo: tag('2026-11-15'),
        closingDate: tag('2026-12-10'),
      },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
  })

  it('schließt eine Periode ohne offene Journale und ohne offene Belege', async () => {
    ok(await closeBillingPeriod(administrator, { billingPeriodId: periode }, HEUTE))
    const stand = await prisma.billingPeriod.findUniqueOrThrow({ where: { id: periode } })
    expect(stand.status).toBe('closed')
    expect(stand.closedById).toBe(welt.administrator)
  })

  it('verweigert den Schluss bei einem hängenden Journal — offene Frage 24', async () => {
    await legeGenehmigtesJournalAn(welt, {
      nummer: 'SZ-HAENGT',
      einsatz,
      periode,
      von: PERIODE_VON,
      bis: PERIODE_BIS,
      positionen: [{ tag: tag('2026-10-05'), stunden: '8.0000' }],
      status: 'inApproval',
    })
    const ergebnis = await closeBillingPeriod(administrator, { billingPeriodId: periode }, HEUTE)
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) expect(ergebnis.error).toContain('offene Frage 24')
    expect((await prisma.billingPeriod.findUniqueOrThrow({ where: { id: periode } })).status).toBe(
      'open',
    )
  })

  it('verweigert ihn bei einem nicht abgegebenen Beleg (4.5.1)', async () => {
    await journal()
    await aufstellung()
    const ergebnis = await closeBillingPeriod(administrator, { billingPeriodId: periode }, HEUTE)
    expect(ergebnis.ok).toBe(false)
  })

  it('lässt ihn zu, sobald der Beleg freigegeben ist', async () => {
    await journal()
    const beleg = await aufstellung()
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'review' },
        HEUTE,
      ),
    )
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'release' },
        HEUTE,
      ),
    )
    ok(await closeBillingPeriod(administrator, { billingPeriodId: periode }, HEUTE))
  })

  it('lässt ihn auch bei einem **stornierten** Beleg zu (4.5.1)', async () => {
    await journal()
    const beleg = await aufstellung()
    ok(
      await cancelBillingStatement(
        administrator,
        { billingStatementId: beleg, cancellationReason: 'Grund' },
        HEUTE,
      ),
    )
    ok(await closeBillingPeriod(administrator, { billingPeriodId: periode }, HEUTE))
  })

  it('schließt eine geschlossene Periode nicht erneut — `closed` ist Endzustand', async () => {
    ok(await closeBillingPeriod(administrator, { billingPeriodId: periode }, HEUTE))
    const erneut = await closeBillingPeriod(administrator, { billingPeriodId: periode }, HEUTE)
    expect(erneut.ok).toBe(false)
  })

  it('nennt in der Übersicht, was dem Schluss entgegensteht', async () => {
    await journal()
    await aufstellung()
    const perioden = await loadBillingPeriods(administrator)
    const stand = perioden.find((zeile) => zeile.id === periode)
    expect(stand?.mayClose).toBe(false)
    expect(stand?.unfinishedStatements).toBe(1)
    expect(stand?.closeObstacle).not.toBeNull()
  })

  it('zeigt dem Lieferanten **keine** Periode — [7] trägt an dieser Zeile nicht (Frage 55)', async () => {
    // 2.2 gibt `LD` an der Zeile „Abrechnungsperiode (3.9)" ein `L[7]`, und
    // [7] lautet „nur die eigene Lieferantenorganisation". Die Periode gehört
    // aber dem Vendor Manager und **nennt keinen Lieferanten**: mehrere liefern in
    // dieselbe Periode. Damit ist [7] an dieser Zeile nicht erfüllbar, und die
    // Prüffunktion verweigert — obwohl der Schlusstermin der Periode nach 2.4
    // gerade die Frist des Lieferanten ist. Der Widerspruch steht als
    // *offene Frage 55* in Kapitel 7 und wird hier nicht stillschweigend
    // aufgelöst.
    expect(await loadBillingPeriods(lieferantDisponent)).toEqual([])
  })

  it('zeigt dem Einkauf des Kunden seine kundenbezogene Periode ([2])', async () => {
    // Die Kundenseite trägt `L[2]`, und [2] ist erfüllbar: eine Periode kann
    // einen Kunden nennen (3.9). Eine betreiberweite Periode sieht sie nicht —
    // sie gehört keinem Kunden.
    expect(await loadBillingPeriods(einkauf)).toEqual([])
    const eigene = await legeAbrechnungsperiodeAn(welt, {
      nummer: '2026-11',
      von: tag('2026-11-01'),
      bis: tag('2026-11-30'),
      kunde: welt.kunde,
    })
    const sichtbar = await loadBillingPeriods(einkauf)
    expect(sichtbar.map((zeile) => zeile.id)).toEqual([eigene])
  })
})

describe('Protokoll (3.12)', () => {
  it('trägt jeden Schreibweg mit Statuswechsel ein', async () => {
    await journal()
    const beleg = await aufstellung()
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'review' },
        HEUTE,
      ),
    )
    ok(
      await transitionBillingStatement(
        disponent,
        { billingStatementId: beleg, transition: 'release' },
        HEUTE,
      ),
    )
    const eintraege = await prisma.auditEntry.findMany({
      where: { objectType: 'billingStatement' },
      orderBy: { entryNumber: 'asc' },
    })
    expect(eintraege.map((eintrag) => eintrag.statusTo)).toEqual([
      'created',
      'inReview',
      'released',
    ])
    expect(eintraege.every((eintrag) => eintrag.result === 'success')).toBe(true)
    expect(eintraege.every((eintrag) => eintrag.actorUserId !== null)).toBe(true)
  })

  it('trägt den Storno und den **neuen** Stornobeleg ein', async () => {
    await journal()
    const beleg = await aufstellung()
    ok(
      await cancelBillingStatement(
        administrator,
        { billingStatementId: beleg, cancellationReason: 'Grund' },
        HEUTE,
      ),
    )
    const eintraege = await prisma.auditEntry.findMany({
      where: { objectType: 'billingStatement' },
      orderBy: { entryNumber: 'asc' },
    })
    // Anlage, Storno des alten, Anlage des Stornobelegs.
    expect(eintraege).toHaveLength(3)
    expect(eintraege[1]?.statusTo).toBe('cancelled')
    expect(eintraege[2]?.operation).toBe('create')
  })

  it('trägt einen abgelehnten Zugriff ein, ohne etwas zu schreiben (3.12)', async () => {
    await journal()
    const ergebnis = await createBillingStatement(
      einkauf,
      {
        billingPeriodId: periode,
        customerId: welt.kunde,
        supplierId: welt.lieferant,
      },
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
    expect(await prisma.billingStatement.count()).toBe(0)
    const eintrag = await prisma.auditEntry.findFirstOrThrow({
      where: { objectType: 'billingStatement' },
    })
    expect(eintrag.result).toBe('denied')
  })
})
