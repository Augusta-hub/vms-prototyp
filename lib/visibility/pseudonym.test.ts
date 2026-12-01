/**
 * Die Bildungsregel des Pseudonyms — SPEC **6.4**.
 *
 * Was hier geprüft wird und **nirgends sonst**: dass die Vorbelegung genau
 * einen Buchstaben des Nachnamens zeigt — mehr wäre eine Offenlegung, keine
 * Initiale — und dass sie bei fehlenden Angaben **nichts erfindet**.
 *
 * Alle Namen sind synthetisch (CLAUDE.md, Regel 3).
 */
import { describe, expect, it } from 'vitest'
import { pseudonymVorbelegung } from './pseudonym'

describe('Pseudonym-Vorbelegung (6.4)', () => {
  it('setzt Vorname und Initiale des Nachnamens', () => {
    expect(pseudonymVorbelegung('Ahmet', 'Göral')).toBe('Ahmet G.')
  })

  it('zeigt genau einen Buchstaben des Nachnamens — nicht zwei', () => {
    expect(pseudonymVorbelegung('Marek', 'Dvorak')).toBe('Marek D.')
    expect(pseudonymVorbelegung('Marek', 'Dvorak')).not.toContain('Dv')
  })

  it('schreibt die Initiale groß, auch bei kleingeschriebenem Namen', () => {
    expect(pseudonymVorbelegung('Jan', 'van der Berg')).toBe('Jan V.')
  })

  it('erfindet keine Initiale, wo kein Nachname steht', () => {
    expect(pseudonymVorbelegung('Ayşe', '')).toBe('Ayşe')
    expect(pseudonymVorbelegung('Ayşe', '   ')).toBe('Ayşe')
  })

  it('ergibt leer, wo kein Vorname steht — die Verweigerung bleibt beim Aufrufer', () => {
    expect(pseudonymVorbelegung('', 'Dvorak')).toBe('')
  })

  it('schneidet Leerzeichen ab, statt sie in die Anzeige zu übernehmen', () => {
    expect(pseudonymVorbelegung('  Marek  ', '  Dvorak  ')).toBe('Marek D.')
  })
})
