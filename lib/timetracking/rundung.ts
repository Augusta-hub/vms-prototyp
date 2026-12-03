/**
 * Die Rundung der **Stunden** — SPEC **3.3** (Vereinbarung im
 * Überlassungsvertrag) und **3.8** (wo sie wirkt), Entscheidung zu *Frage 48*.
 *
 * Drei Angaben stehen im AÜV und wirken zwischen Entleiher und Verleiher:
 * **Einheit** (Viertel-, Zehntel-, halbe oder volle Stunde), **Richtung**
 * (auf, ab, kaufmännisch) und **Ebene** (je Abschnitt oder je Kalendertag).
 * Sie haben unmittelbare Geldwirkung, und die drei Ebenen ergeben
 * verschiedene Beträge — deshalb ist die Ebene eine eigene Angabe und keine
 * Annahme des Programms.
 *
 * **Gerundet wird nur bei `actualMinutes`** (3.8). Ein Schichtmodell rundet
 * nicht, es **vereinbart**: die Sollzeit kommt aus dem Fenster, und an ihr
 * gibt es nichts zu glätten.
 *
 * **Dieses Modul rechnet, es liest nicht** — dieselbe Linie wie
 * `lib/aueg/` und `lib/billing/items.ts`: Zahlen hinein, Zahlen heraus.
 */

/** Einheit der Rundung (3.3, Katalog `HourRoundingUnit`). */
export type Rundungseinheit = 'quarterHour' | 'tenthHour' | 'halfHour' | 'fullHour'

/** Richtung der Rundung (3.3, Katalog `HourRoundingMode`). */
export type Rundungsrichtung = 'up' | 'down' | 'commercial'

/**
 * Ebene der Rundung (3.3, Katalog `HourRoundingLevel`).
 *
 * `timesheet` ist am 03.12.2026 entfallen: die Abrechnungsaufstellung führt
 * **eine** Position je Leistungstag (3.9), und eine Rundung auf der Summe des
 * Journals ließe sich darauf nur mit einer erfundenen Verteilungsregel
 * zurückrechnen.
 */
export type Rundungsebene = 'segment' | 'calendarDay'

/** Die Vereinbarung aus dem Überlassungsvertrag (3.3). */
export interface Stundenrundung {
  readonly unit: Rundungseinheit
  readonly mode: Rundungsrichtung
  readonly level: Rundungsebene
}

/** Vorbelegung nach 3.3: Viertelstunde, kaufmännisch, je Kalendertag. */
export const RUNDUNG_VORBELEGT: Stundenrundung = {
  unit: 'quarterHour',
  mode: 'commercial',
  level: 'calendarDay',
}

/** Die Einheit als Bruchteil einer Stunde. */
const SCHRITT: Readonly<Record<Rundungseinheit, number>> = {
  quarterHour: 0.25,
  tenthHour: 0.1,
  halfHour: 0.5,
  fullHour: 1,
}

/**
 * Rundet eine Stundenzahl auf die vereinbarte Einheit.
 *
 * Gerechnet wird in **Schritten** statt in Stunden, damit die Division nicht
 * an der Gleitkommadarstellung scheitert: 0,1 ist binär nicht exakt, und
 * `7.2 / 0.1` ergibt 71,999…. Die kleine Zugabe vor dem Runden fängt genau
 * das ab — sie ist kleiner als jede Minute und verschiebt kein Ergebnis, das
 * nicht ohnehin auf der Grenze liegt.
 *
 * Negative Werte gibt es nicht: `hours` ist nach 3.8 immer positiv, das
 * Vorzeichen trägt die Positionsart. Ein negativer Wert wird trotzdem
 * **symmetrisch** behandelt, damit „aufrunden" nicht je nach Vorzeichen etwas
 * anderes heißt.
 */
export function rundeStunden(
  stunden: number,
  einheit: Rundungseinheit,
  richtung: Rundungsrichtung,
): number {
  if (!Number.isFinite(stunden) || stunden === 0) return 0
  const schritt = SCHRITT[einheit]
  const vorzeichen = stunden < 0 ? -1 : 1
  // Auf neun Nachkommastellen eingenordet, **bevor** gerundet wird: 7,2 / 0,1
  // ergibt 71,99999999999999, und ein Abrunden darauf wäre eine verlorene
  // Zehntelstunde aus reiner Darstellung.
  const schritte = Math.round((Math.abs(stunden) / schritt) * 1e9) / 1e9

  const gerundet =
    richtung === 'up'
      ? Math.ceil(schritte)
      : richtung === 'down'
        ? Math.floor(schritte)
        : Math.round(schritte)

  // Auf vier Nachkommastellen: dieselbe Genauigkeit, mit der 3.3 die
  // Konditionen führt — `0.1 * 3` wäre sonst 0,30000000000000004.
  return vorzeichen * Math.round(gerundet * schritt * 10000) / 10000
}

/**
 * Die Stunden einer Zeitposition, wie sie **gespeichert** werden (3.8).
 *
 * Nur bei Ebene `segment` steht dort die gerundete Dauer; bei `calendarDay`
 * die genaue, und gerundet wird erst die Tagessumme (3.9). Das ist der
 * Unterschied, den *Frage 48* mit der Ebene meint: wer je Tag rundet, darf
 * die Minuten der einzelnen Abschnitte nicht vorher wegwerfen.
 */
export function stundenDerPosition(dauerInStunden: number, rundung: Stundenrundung): number {
  return rundung.level === 'segment'
    ? rundeStunden(dauerInStunden, rundung.unit, rundung.mode)
    : dauerInStunden
}

/**
 * Die Stunden eines **Leistungstags**, wie sie abgerechnet werden (3.9).
 *
 * Bei Ebene `calendarDay` wird hier gerundet; bei `segment` ist die Summe
 * bereits aus gerundeten Positionen gebildet und bleibt, wie sie ist. Zweimal
 * zu runden wäre nicht genauer, sondern ein zweiter Fehler.
 */
export function stundenDesTages(summeInStunden: number, rundung: Stundenrundung): number {
  return rundung.level === 'calendarDay'
    ? rundeStunden(summeInStunden, rundung.unit, rundung.mode)
    : summeInStunden
}
