/**
 * Die Rundung der Stunden gegen SPEC **3.3** und **3.8** (Entscheidung zu
 * *Frage 48*).
 *
 * Geprüft wird, was Geld kostet: die vier Einheiten, die drei Richtungen und
 * — der eigentliche Punkt der Entscheidung — die **Ebene**. Dieselben Zeiten
 * ergeben je Abschnitt und je Kalendertag verschiedene Beträge, und genau
 * deshalb ist die Ebene eine Vereinbarung und keine Annahme.
 */
import { describe, expect, it } from 'vitest'
import {
  RUNDUNG_VORBELEGT,
  rundeStunden,
  stundenDerPosition,
  stundenDesTages,
} from './rundung'

describe('Einheit und Richtung (3.3)', () => {
  it('rundet kaufmännisch auf die Viertelstunde', () => {
    expect(rundeStunden(7.6, 'quarterHour', 'commercial')).toBe(7.5)
    expect(rundeStunden(7.63, 'quarterHour', 'commercial')).toBe(7.75)
    // Genau auf der Grenze: 7,625 liegt zwischen 7,5 und 7,75 — kaufmännisch
    // wird aufgerundet.
    expect(rundeStunden(7.625, 'quarterHour', 'commercial')).toBe(7.75)
  })

  it('rundet auf und ab, und beides heißt genau das', () => {
    expect(rundeStunden(7.51, 'quarterHour', 'up')).toBe(7.75)
    expect(rundeStunden(7.74, 'quarterHour', 'down')).toBe(7.5)
    // Was schon auf der Einheit liegt, bleibt — „aufrunden" heißt nicht
    // „eine Einheit dazu".
    expect(rundeStunden(7.5, 'quarterHour', 'up')).toBe(7.5)
    expect(rundeStunden(8, 'fullHour', 'up')).toBe(8)
  })

  it('kennt Zehntel-, halbe und volle Stunde', () => {
    expect(rundeStunden(7.63, 'tenthHour', 'commercial')).toBe(7.6)
    expect(rundeStunden(7.63, 'halfHour', 'commercial')).toBe(7.5)
    expect(rundeStunden(7.63, 'fullHour', 'commercial')).toBe(8)
  })

  it('rechnet die Zehntelstunde ohne Gleitkommarest', () => {
    // 0,1 ist binär nicht exakt; ohne die Korrektur in `rundeStunden` ergäbe
    // 7,2 / 0,1 = 71,999… und damit abgerundet 7,1.
    expect(rundeStunden(7.2, 'tenthHour', 'down')).toBe(7.2)
    expect(rundeStunden(0.3, 'tenthHour', 'commercial')).toBe(0.3)
  })

  it('lässt null null', () => {
    expect(rundeStunden(0, 'quarterHour', 'up')).toBe(0)
  })
})

describe('Die Ebene entscheidet den Betrag (3.3, Frage 48)', () => {
  // Zwei Abschnitte eines Tages, zusammen 7,70 Stunden.
  const abschnitte = [3.9, 3.8]

  it('je Abschnitt: jeder einzeln gerundet', () => {
    const rundung = { unit: 'quarterHour', mode: 'commercial', level: 'segment' } as const
    const summe = abschnitte
      .map((dauer) => stundenDerPosition(dauer, rundung))
      .reduce((a, b) => a + b, 0)
    // 3,9 → 4,0 und 3,8 → 3,75 ergeben 7,75.
    expect(summe).toBeCloseTo(7.75, 4)
    expect(stundenDesTages(summe, rundung)).toBeCloseTo(7.75, 4)
  })

  it('je Kalendertag: die Positionen bleiben genau, die Summe wird gerundet', () => {
    const rundung = { unit: 'quarterHour', mode: 'commercial', level: 'calendarDay' } as const
    const summe = abschnitte
      .map((dauer) => stundenDerPosition(dauer, rundung))
      .reduce((a, b) => a + b, 0)
    expect(summe).toBeCloseTo(7.7, 4)
    // 7,70 kaufmännisch auf die Viertelstunde: 7,75.
    expect(stundenDesTages(summe, rundung)).toBeCloseTo(7.75, 4)
  })

  it('rundet nicht zweimal: bei `segment` bleibt die Tagessumme, wie sie ist', () => {
    const rundung = { unit: 'fullHour', mode: 'up', level: 'segment' } as const
    // Zwei Abschnitte, je auf die volle Stunde aufgerundet: 1 + 1 = 2.
    const summe = [0.2, 0.2].map((d) => stundenDerPosition(d, rundung)).reduce((a, b) => a + b, 0)
    expect(summe).toBe(2)
    // Eine zweite Rundung auf der Summe wäre hier wirkungslos — und auf einer
    // anderen Einheit ein zweiter Fehler.
    expect(stundenDesTages(summe, rundung)).toBe(2)
  })
})

describe('Vorbelegung (3.3)', () => {
  it('ist Viertelstunde, kaufmännisch, je Kalendertag', () => {
    expect(RUNDUNG_VORBELEGT).toEqual({
      unit: 'quarterHour',
      mode: 'commercial',
      level: 'calendarDay',
    })
  })
})
