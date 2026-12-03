/**
 * Die gelieferten Zeilen des Stundeneingangs gegen SPEC **3.8** (*Frage 7*).
 *
 * Geprüft wird, was eine Lieferung ausmacht: die drei Formen einer Zeile, der
 * Umgang mit Kopf- und Leerzeilen — und vor allem, dass eine **fehlerhafte
 * Zeile benannt** wird, statt die Lieferung unbrauchbar zu machen oder, noch
 * schlimmer, still zu verschwinden.
 */
import { describe, expect, it } from 'vitest'
import { leseJournalzeilen } from './journalzeilen'

describe('Die drei Formen einer Zeile (3.8)', () => {
  it('liest einen Abschnitt mit Pause', () => {
    const { zeilen, fehler } = leseJournalzeilen('2026-11-02;22:00;06:30;30')
    expect(fehler).toEqual([])
    expect(zeilen).toHaveLength(1)
    expect(zeilen[0]?.startMinute).toBe(22 * 60)
    expect(zeilen[0]?.endMinute).toBe(6 * 60 + 30)
    expect(zeilen[0]?.breakMinutes).toBe(30)
    expect(zeilen[0]?.hours).toBeNull()
  })

  it('liest eine Tagessumme — mit Komma, wie das deutsche Zeitwirtschaftssystem sie schreibt', () => {
    const { zeilen, fehler } = leseJournalzeilen('2026-11-03;8,5')
    expect(fehler).toEqual([])
    expect(zeilen[0]?.hours).toBe(8.5)
    expect(zeilen[0]?.startMinute).toBeNull()
  })

  it('liest den bloßen Tag — die Sollzeit kommt dann aus dem Zeitmodell', () => {
    const { zeilen, fehler } = leseJournalzeilen('2026-11-04')
    expect(fehler).toEqual([])
    expect(zeilen[0]?.hours).toBeNull()
    expect(zeilen[0]?.startMinute).toBeNull()
  })

  it('nimmt auch Tabulatoren als Trenner', () => {
    const { zeilen } = leseJournalzeilen('2026-11-02\t06:00\t14:30\t30')
    expect(zeilen[0]?.endMinute).toBe(14 * 60 + 30)
  })
})

describe('Was übergangen wird', () => {
  it('überspringt Leerzeilen und Kopfzeilen mit #', () => {
    const { zeilen, fehler } = leseJournalzeilen(
      '# Stundenjournal November\n\n2026-11-02;8\n   \n2026-11-03;8\n',
    )
    expect(fehler).toEqual([])
    expect(zeilen).toHaveLength(2)
    // Die **Nummer** bleibt die Zeile der Lieferung, nicht die der gelesenen:
    // wer eine Meldung bekommt, soll in seiner Datei nachsehen können.
    expect(zeilen.map((zeile) => zeile.nummer)).toEqual([3, 5])
  })
})

describe('Was benannt wird (3.8)', () => {
  it('weist eine Zeile ohne Tag zurück und nennt die Nummer', () => {
    const { zeilen, fehler } = leseJournalzeilen('2026-11-02;8\nMontag;8')
    expect(zeilen).toHaveLength(1)
    expect(fehler).toHaveLength(1)
    expect(fehler[0]?.nummer).toBe(2)
    expect(fehler[0]?.grund).toContain('JJJJ-MM-TT')
  })

  it('weist einen Beginn ohne Ende zurück (Invariante 1)', () => {
    const { fehler } = leseJournalzeilen('2026-11-02;06:00')
    expect(fehler).toHaveLength(1)
    expect(fehler[0]?.grund).toContain('beide oder keines')
  })

  it('weist eine Tagessumme mit Pause zurück — dort ist sie schon abgezogen', () => {
    const { fehler } = leseJournalzeilen('2026-11-02;8;30')
    expect(fehler).toHaveLength(1)
    expect(fehler[0]?.grund).toContain('Pause')
  })

  it('weist eine Stundenzahl von null oder weniger zurück (Frage 21)', () => {
    expect(leseJournalzeilen('2026-11-02;0').fehler).toHaveLength(1)
    expect(leseJournalzeilen('2026-11-02;-2').fehler).toHaveLength(1)
  })

  it('weist eine unmögliche Uhrzeit zurück', () => {
    expect(leseJournalzeilen('2026-11-02;25:00;26:00').fehler).toHaveLength(1)
  })

  it('liest die guten Zeilen einer gemischten Lieferung trotzdem', () => {
    const { zeilen, fehler } = leseJournalzeilen('2026-11-02;8\nkaputt\n2026-11-03;7,5')
    expect(zeilen).toHaveLength(2)
    expect(fehler).toHaveLength(1)
  })
})
