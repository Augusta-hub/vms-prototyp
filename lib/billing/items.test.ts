/**
 * Tests der Aufstellungsableitung gegen SPEC 3.9 und 3.3.
 *
 * Geprüft wird, was dieses Modul entscheidet: die Gliederung in Leistungstage
 * mit Grundleistungs- und Zuschlagspositionen, die **Auflösung des Satzes je
 * Tag** aus der an diesem Tag gültigen Preisanlage des Kunden, der Vorrang der
 * genehmigten Abweichung, der fehlende Satz als **Mangel**, die Rundung und die
 * Gebührenbemessung. Dazu die Zusicherung, die der Abgleich in 4.5.2 einlöst:
 * `summenStimmen` prüft nicht nur sich selbst, sondern die Mengen gegen die
 * Journale — je Tag.
 *
 * **Der wichtigste Test ist die Preisrunde mitten in der Periode.** Genau dafür
 * ist der Umbau nach *Frage 62* gemacht: „eine Preisänderung gilt ab dem
 * vereinbarten Zeitpunkt für alle Einsätze". Vorher stand der Satz am Einsatz,
 * und derselbe Monat wäre durchgehend mit dem alten Satz abgerechnet worden.
 *
 * Diese Tests prüfen Anwendungscode und sind **nicht** die AÜG-Regeln; die
 * stehen als Gherkin in tests/aueg/ und werden hier nicht berührt.
 */
import { describe, expect, it } from 'vitest'
import { DAY } from '../testing/fixtures'
import {
  aufstellungspositionen,
  aufstellungssummen,
  summenStimmen,
  type Abrechnungszeile,
  type Preisanlage,
  type Preisposition,
  type Zuschlagsart,
} from './items'

const NACHT: Zuschlagsart = { id: 'art-nacht', code: 'NACHT', calculationBase: 'percentage' }
const ERSCH: Zuschlagsart = { id: 'art-ersch', code: 'ERSCH', calculationBase: 'absolute' }
const ARTEN: readonly Zuschlagsart[] = [NACHT, ERSCH]

const STANDORT = 'site-1'
const STUFE = 'Fachkraft Metall'

/** Die Anlage, die seit Jahresbeginn gilt. */
const ANLAGE_ALT: Preisanlage = {
  id: 'anlage-2026-01',
  validFrom: DAY('2026-01-01'),
  validTo: DAY('2026-11-14'),
  currency: 'EUR',
}

/** Die Nachfolgeanlage — ihre Preisrunde beginnt mitten im November. */
const ANLAGE_NEU: Preisanlage = {
  id: 'anlage-2026-11',
  validFrom: DAY('2026-11-15'),
  validTo: null,
  currency: 'EUR',
}

function grundsatz(rateCardId: string, hourlyRate: number, siteId: string | null = null): Preisposition {
  return {
    id: `grund-${rateCardId}-${siteId ?? 'alle'}`,
    rateCardId,
    itemType: 'baseRate',
    qualificationLevel: STUFE,
    siteId,
    premiumTypeId: null,
    hourlyRate,
    premiumValue: null,
  }
}

function zuschlag(rateCardId: string, art: Zuschlagsart, premiumValue: number): Preisposition {
  return {
    id: `zuschlag-${rateCardId}-${art.code}`,
    rateCardId,
    itemType: 'premiumRate',
    qualificationLevel: null,
    siteId: null,
    premiumTypeId: art.id,
    hourlyRate: null,
    premiumValue,
  }
}

function zeile(overrides: Partial<Abrechnungszeile> = {}): Abrechnungszeile {
  return {
    timesheetId: 'journal-1',
    timesheetNumber: 'SJ-2026-0001',
    assignmentId: 'einsatz-1',
    assignmentNumber: 'E-2026-0001',
    costCenterId: 'kostenstelle-1',
    qualificationLevel: STUFE,
    siteId: STANDORT,
    agreedHourlyRate: null,
    tage: [{ serviceDate: DAY('2026-11-10'), baseHours: 8, premiumHours: [] }],
    ...overrides,
  }
}

function leite(
  zeilen: readonly Abrechnungszeile[],
  preispositionen: readonly Preisposition[],
  preisanlagen: readonly Preisanlage[] = [ANLAGE_ALT, ANLAGE_NEU],
) {
  return aufstellungspositionen({ zeilen, preisanlagen, preispositionen, zuschlagsarten: ARTEN })
}

describe('Aufstellungspositionen (SPEC 3.9)', () => {
  it('bildet je Leistungstag eine Grundleistungsposition', () => {
    const ableitung = leite(
      [
        zeile({
          tage: [
            { serviceDate: DAY('2026-11-10'), baseHours: 8, premiumHours: [] },
            { serviceDate: DAY('2026-11-11'), baseHours: 7.5, premiumHours: [] },
          ],
        }),
      ],
      [grundsatz(ANLAGE_ALT.id, 30)],
    )

    expect(ableitung.maengel).toEqual([])
    expect(ableitung.positionen).toHaveLength(2)
    expect(ableitung.positionen[0]).toMatchObject({
      serviceDate: DAY('2026-11-10'),
      premiumTypeId: null,
      quantity: 8,
      unitPrice: 30,
      amount: 240,
      rateCardItemId: `grund-${ANLAGE_ALT.id}-alle`,
      costCenterId: 'kostenstelle-1',
    })
    expect(ableitung.positionen[1]).toMatchObject({ quantity: 7.5, amount: 225 })
  })

  it('löst den Satz je Leistungstag auf — eine Preisrunde wirkt mitten in der Periode', () => {
    const ableitung = leite(
      [
        zeile({
          tage: [
            { serviceDate: DAY('2026-11-14'), baseHours: 8, premiumHours: [] },
            { serviceDate: DAY('2026-11-15'), baseHours: 8, premiumHours: [] },
          ],
        }),
      ],
      [grundsatz(ANLAGE_ALT.id, 30), grundsatz(ANLAGE_NEU.id, 33)],
    )

    expect(ableitung.maengel).toEqual([])
    expect(ableitung.positionen.map((position) => position.unitPrice)).toEqual([30, 33])
    expect(ableitung.positionen.map((position) => position.amount)).toEqual([240, 264])
  })

  it('zieht die standortbezogene Position der allgemeinen vor', () => {
    const ableitung = leite(
      [zeile()],
      [grundsatz(ANLAGE_ALT.id, 30), grundsatz(ANLAGE_ALT.id, 34, STANDORT)],
    )

    expect(ableitung.positionen[0]?.unitPrice).toBe(34)
    expect(ableitung.positionen[0]?.rateCardItemId).toBe(`grund-${ANLAGE_ALT.id}-${STANDORT}`)
  })

  it('lässt die genehmigte Abweichung vorgehen und nennt dann keine Preisposition', () => {
    const ableitung = leite([zeile({ agreedHourlyRate: 41.5 })], [grundsatz(ANLAGE_ALT.id, 30)])

    expect(ableitung.positionen[0]).toMatchObject({
      unitPrice: 41.5,
      amount: 332,
      // *Frage 17*: der Betrag kommt nicht aus der Anlage.
      rateCardItemId: null,
    })
  })

  it('rechnet den prozentualen Zuschlag auf den Satz des Tages', () => {
    const ableitung = leite(
      [
        zeile({
          tage: [
            {
              serviceDate: DAY('2026-11-15'),
              baseHours: 8,
              premiumHours: [{ premiumTypeId: NACHT.id, hours: 4 }],
            },
          ],
        }),
      ],
      [grundsatz(ANLAGE_ALT.id, 30), grundsatz(ANLAGE_NEU.id, 33), zuschlag(ANLAGE_NEU.id, NACHT, 25)],
    )

    const nacht = ableitung.positionen.find((position) => position.premiumTypeId === NACHT.id)
    // 25 % von 33 — dem Satz **dieses** Tages, nicht dem der alten Anlage.
    expect(nacht).toMatchObject({ unitPrice: 8.25, quantity: 4, amount: 33 })
  })

  it('nimmt den absoluten Zuschlag unverändert', () => {
    const ableitung = leite(
      [
        zeile({
          tage: [
            {
              serviceDate: DAY('2026-11-10'),
              baseHours: 8,
              premiumHours: [{ premiumTypeId: ERSCH.id, hours: 8 }],
            },
          ],
        }),
      ],
      [grundsatz(ANLAGE_ALT.id, 30), zuschlag(ANLAGE_ALT.id, ERSCH, 1.5)],
    )

    const ersch = ableitung.positionen.find((position) => position.premiumTypeId === ERSCH.id)
    expect(ersch).toMatchObject({ unitPrice: 1.5, quantity: 8, amount: 12 })
  })

  it('meldet einen Mangel, wenn für den Leistungstag keine Anlage gilt', () => {
    const ableitung = leite(
      [zeile({ tage: [{ serviceDate: DAY('2025-12-31'), baseHours: 8, premiumHours: [] }] })],
      [grundsatz(ANLAGE_ALT.id, 30)],
    )

    expect(ableitung.positionen).toEqual([])
    expect(ableitung.maengel[0]).toMatchObject({
      serviceDate: DAY('2025-12-31'),
      premiumCode: null,
    })
    expect(ableitung.maengel[0]?.reason).toContain('keine Preisanlage')
  })

  it('meldet einen Mangel, wenn die Anlage die Qualifikationsstufe nicht führt', () => {
    const ableitung = leite([zeile({ qualificationLevel: 'Helfer' })], [grundsatz(ANLAGE_ALT.id, 30)])

    expect(ableitung.positionen).toEqual([])
    expect(ableitung.maengel[0]?.reason).toContain('Helfer')
  })

  it('meldet einen Mangel, wenn die Anlage den Zuschlagssatz nicht führt — der Katalogwert tritt nicht ein', () => {
    const ableitung = leite(
      [
        zeile({
          tage: [
            {
              serviceDate: DAY('2026-11-10'),
              baseHours: 8,
              premiumHours: [{ premiumTypeId: NACHT.id, hours: 4 }],
            },
          ],
        }),
      ],
      [grundsatz(ANLAGE_ALT.id, 30)],
    )

    // Die Grundleistung entsteht, der Zuschlag nicht.
    expect(ableitung.positionen).toHaveLength(1)
    expect(ableitung.maengel[0]).toMatchObject({ premiumCode: 'NACHT' })
    expect(ableitung.maengel[0]?.reason).toContain('keine Vereinbarung')
  })

  it('bildet keine Position über null Stunden', () => {
    const ableitung = leite(
      [
        zeile({
          tage: [
            {
              serviceDate: DAY('2026-11-10'),
              baseHours: 0,
              premiumHours: [{ premiumTypeId: NACHT.id, hours: 0 }],
            },
          ],
        }),
      ],
      [grundsatz(ANLAGE_ALT.id, 30), zuschlag(ANLAGE_ALT.id, NACHT, 25)],
    )

    expect(ableitung.positionen).toEqual([])
    expect(ableitung.maengel).toEqual([])
  })

  it('rundet jede Position kaufmännisch auf zwei Nachkommastellen (Frage 53)', () => {
    const ableitung = leite(
      [zeile({ tage: [{ serviceDate: DAY('2026-11-10'), baseHours: 7.33, premiumHours: [] }] })],
      [grundsatz(ANLAGE_ALT.id, 30.1234)],
    )

    // 7,33 × 30,1234 = 220,804522 → 220,80
    expect(ableitung.positionen[0]?.amount).toBe(220.8)
    // Der **Preis** bleibt ungerundet: gerundet wird der Betrag, nie der Preis.
    expect(ableitung.positionen[0]?.unitPrice).toBe(30.1234)
  })
})

describe('Summen und Gebührenbemessung (SPEC 3.9, 1.2)', () => {
  it('summiert die gerundeten Positionen und weist die Gebühr aus', () => {
    const ableitung = leite(
      [
        zeile({
          tage: [
            { serviceDate: DAY('2026-11-10'), baseHours: 7.33, premiumHours: [] },
            { serviceDate: DAY('2026-11-11'), baseHours: 7.33, premiumHours: [] },
          ],
        }),
      ],
      [grundsatz(ANLAGE_ALT.id, 30.1234)],
    )
    const summen = aufstellungssummen(ableitung.positionen, 3)

    // Summe der **gerundeten** Positionen: 220,80 + 220,80 — nicht die
    // gerundete Summe von 441,609044.
    expect(summen.netAmount).toBe(441.6)
    expect(summen.feeBase).toBe(441.6)
    expect(summen.feeAmount).toBe(13.25)
  })

  it('führt keine Umsatzsteuer — die Aufstellung ist netto', () => {
    const summen = aufstellungssummen([], 3)
    expect(Object.keys(summen).sort()).toEqual(['feeAmount', 'feeBase', 'netAmount'])
  })
})

describe('Summenabgleich (SPEC 4.5.2, created → inReview)', () => {
  const zeilen = [
    zeile({
      tage: [
        {
          serviceDate: DAY('2026-11-10'),
          baseHours: 8,
          premiumHours: [{ premiumTypeId: NACHT.id, hours: 4 }],
        },
      ],
    }),
  ]
  const positionen = leite(zeilen, [
    grundsatz(ANLAGE_ALT.id, 30),
    zuschlag(ANLAGE_ALT.id, NACHT, 25),
  ]).positionen
  const summen = aufstellungssummen(positionen, 3)

  it('bestätigt die abgeleiteten Summen', () => {
    expect(summenStimmen({ positionen, ...summen, feeRatePercent: 3, zeilen })).toBe(true)
  })

  it('erkennt eine Nettosumme, die nicht aus den Positionen folgt', () => {
    expect(
      summenStimmen({ positionen, ...summen, netAmount: summen.netAmount + 1, feeRatePercent: 3, zeilen }),
    ).toBe(false)
  })

  it('erkennt einen Gebührenbetrag, der nicht zum Satz passt', () => {
    expect(
      summenStimmen({ positionen, ...summen, feeAmount: summen.feeAmount + 1, feeRatePercent: 3, zeilen }),
    ).toBe(false)
  })

  it('erkennt Mengen, die nicht aus den Journalen folgen — je Leistungstag', () => {
    const geaendert = [
      zeile({
        tage: [
          {
            serviceDate: DAY('2026-11-10'),
            baseHours: 9,
            premiumHours: [{ premiumTypeId: NACHT.id, hours: 4 }],
          },
        ],
      }),
    ]
    expect(summenStimmen({ positionen, ...summen, feeRatePercent: 3, zeilen: geaendert })).toBe(
      false,
    )
  })

  it('erkennt einen Leistungstag, zu dem die Aufstellung keine Position führt', () => {
    const mitZweitemTag = [
      zeile({
        tage: [
          {
            serviceDate: DAY('2026-11-10'),
            baseHours: 8,
            premiumHours: [{ premiumTypeId: NACHT.id, hours: 4 }],
          },
          { serviceDate: DAY('2026-11-11'), baseHours: 8, premiumHours: [] },
        ],
      }),
    ]
    expect(summenStimmen({ positionen, ...summen, feeRatePercent: 3, zeilen: mitZweitemTag })).toBe(
      false,
    )
  })
})
