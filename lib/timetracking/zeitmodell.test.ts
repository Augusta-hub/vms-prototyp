/**
 * Das Zeitmodell gegen SPEC **3.8** (Entscheidungen zu den *Fragen 50, 60 und
 * 61*).
 *
 * Zwei Dinge rechnet dieses Modul, und beide haben Geldwirkung: die
 * **Sollzeit** eines Tages (Fenster abzüglich Pausenfenster) und die **Lage**
 * der Pausen, aus der die Zuschlagsableitung die Überdeckung schneidet.
 * Geprüft wird deshalb mit einer Nachtschicht über Mitternacht — dem Fall,
 * an dem sich beides zeigt.
 */
import { describe, expect, it } from 'vitest'
import { DAY } from '../testing/fixtures'
import {
  alsSpanne,
  fensterDesTages,
  pausenDesTages,
  pausenspannen,
  sollzeitDesTages,
  ueberdeckung,
  type Zeitmodell,
} from './zeitmodell'

/** Frühschicht Mo–Fr 06:00–14:30 mit 30 Minuten Pause um 09:00. */
const FRUEHSCHICHT: Zeitmodell = {
  id: 'tm-frueh',
  name: 'Frühschicht',
  recordingMode: 'shiftSchedule',
  windows: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, fromMinute: 360, toMinute: 870 })),
  breaks: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, fromMinute: 540, toMinute: 570 })),
}

/** Nachtschicht Mo–Fr 22:00–06:30 mit 30 Minuten Pause um 02:00. */
const NACHTSCHICHT: Zeitmodell = {
  id: 'tm-nacht',
  name: 'Nachtschicht',
  recordingMode: 'shiftSchedule',
  windows: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, fromMinute: 1320, toMinute: 390 })),
  breaks: [1, 2, 3, 4, 5].map((weekday) => ({ weekday, fromMinute: 120, toMinute: 150 })),
}

// Ein Montag und ein Sonntag.
const MONTAG = DAY('2026-11-02')
const SONNTAG = DAY('2026-11-01')

describe('Fenster und Mitternacht (3.8)', () => {
  it('findet das Fenster des Wochentags', () => {
    expect(fensterDesTages(FRUEHSCHICHT, MONTAG)?.fromMinute).toBe(360)
    expect(pausenDesTages(FRUEHSCHICHT, MONTAG)).toHaveLength(1)
  })

  it('führt für einen Tag ohne Fenster keines — und das ist nicht null Stunden', () => {
    expect(fensterDesTages(FRUEHSCHICHT, SONNTAG)).toBeNull()
    expect(sollzeitDesTages(FRUEHSCHICHT, SONNTAG)).toBeNull()
  })

  it('setzt ein Fenster über Mitternacht auf der Achse des Beginntags fort', () => {
    // 22:00 bis 06:30 sind 510 Minuten, nicht −930.
    const spanne = alsSpanne({ weekday: 1, fromMinute: 1320, toMinute: 390 })
    expect(spanne.bis - spanne.von).toBe(510)
  })
})

describe('Sollzeit (3.8, Frage 61)', () => {
  it('ist das Fenster abzüglich der Pausenfenster', () => {
    const soll = sollzeitDesTages(FRUEHSCHICHT, MONTAG)
    // 06:00–14:30 sind 8,5 Stunden, minus 0,5 Stunden Pause: 8,0.
    expect(soll?.hours).toBe(8)
    expect(soll?.breakMinutes).toBe(30)
    // Die **Lage** bleibt erhalten: eine Sollzeit ohne Uhrzeit wäre eine
    // Tagessumme, und aus ihr folgt kein Nachtzuschlag (3.8).
    expect(soll?.startMinute).toBe(360)
    expect(soll?.endMinute).toBe(870)
  })

  it('rechnet die Nachtschicht über Mitternacht richtig', () => {
    const soll = sollzeitDesTages(NACHTSCHICHT, MONTAG)
    // 22:00–06:30 sind 8,5 Stunden, minus 0,5 Stunden Pause: 8,0.
    expect(soll?.hours).toBe(8)
    expect(soll?.startMinute).toBe(1320)
    expect(soll?.endMinute).toBe(390)
  })

  it('zählt nur den Teil der Pause, der **innerhalb** der Arbeitszeit liegt', () => {
    const modell: Zeitmodell = {
      ...FRUEHSCHICHT,
      // Eine Pause, die über das Schichtende hinausragt: 14:00 bis 15:00.
      breaks: [{ weekday: 1, fromMinute: 840, toMinute: 900 }],
    }
    const soll = sollzeitDesTages(modell, MONTAG)
    // Von 8,5 Stunden geht nur die halbe Stunde bis 14:30 ab.
    expect(soll?.hours).toBe(8)
    expect(soll?.breakMinutes).toBe(30)
  })

  it('gibt keine Sollzeit, wenn die Pausen das ganze Fenster füllen', () => {
    const modell: Zeitmodell = {
      ...FRUEHSCHICHT,
      breaks: [{ weekday: 1, fromMinute: 360, toMinute: 870 }],
    }
    expect(sollzeitDesTages(modell, MONTAG)).toBeNull()
  })
})

describe('Pausenlage für die Zuschläge (3.8, Frage 50)', () => {
  it('gibt die Pausen des Tages als Spannen — über Mitternacht fortgesetzt', () => {
    const spannen = pausenspannen(NACHTSCHICHT, MONTAG)
    expect(spannen).toEqual([{ von: 120, bis: 150 }])
  })

  it('gibt ohne Modell keine Spannen — dann bleibt es bei der Brutto-Rechnung', () => {
    expect(pausenspannen(null, MONTAG)).toEqual([])
  })

  it('rechnet die Überdeckung zweier Spannen', () => {
    expect(ueberdeckung({ von: 0, bis: 100 }, { von: 50, bis: 200 })).toBe(50)
    expect(ueberdeckung({ von: 0, bis: 40 }, { von: 50, bis: 200 })).toBe(0)
  })
})
