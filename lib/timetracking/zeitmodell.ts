/**
 * Das **Zeitmodell** eines Standorts — SPEC **3.8**, Entscheidungen zu den
 * *Fragen 50, 60 und 61*.
 *
 * Das Modell beantwortet zwei Fragen, die vorher offen waren: **wie** die
 * Stunden einer Position zustande kommen (Sollzeit oder tatsächliche Zeit)
 * und **wo** die Pause liegt. Das Zweite entscheidet über die
 * Zuschlagsstunden: eine halbe Stunde Pause um 01:00 verringert die
 * Nachtstunden, eine um 19:00 nicht.
 *
 * **Dieses Modul rechnet, es liest nicht.** Kein Prisma, keine Rechte — eine
 * Lage hinein, ein Ergebnis heraus, dieselbe Linie wie `lib/aueg/`.
 *
 * **Mitternacht** wird überall gleich behandelt wie an der Zeitposition
 * (3.8): ein Ende, das nicht nach dem Beginn liegt, heißt Überschreitung von
 * Mitternacht, und das Fenster gehört dem Tag seines **Beginns**. Gerechnet
 * wird deshalb auf einer Achse von 48 Stunden.
 */
import { MINUTEN_JE_TAG } from '../masterdata/invariants'

/** Erfassungsart eines Modells (3.8). */
export type Erfassungsart = 'shiftSchedule' | 'actualMinutes'

/** Ein Fenster des Modells — Arbeitszeit oder Pause (3.8). */
export interface Modellfenster {
  /** 0 = Sonntag … 6 = Samstag, wie `Date.getUTCDay`. */
  readonly weekday: number
  readonly fromMinute: number
  readonly toMinute: number
}

/** Das Modell, soweit die Rechnung es braucht (3.8). */
export interface Zeitmodell {
  readonly id: string
  readonly name: string
  readonly recordingMode: Erfassungsart
  readonly windows: readonly Modellfenster[]
  readonly breaks: readonly Modellfenster[]
}

/** Ein Abschnitt auf der 48-Stunden-Achse eines Tages. */
export interface Spanne {
  readonly von: number
  readonly bis: number
}

/** Die Spanne eines Fensters, über Mitternacht hinaus fortgesetzt. */
export function alsSpanne(fenster: Modellfenster): Spanne {
  return {
    von: fenster.fromMinute,
    bis:
      fenster.toMinute > fenster.fromMinute
        ? fenster.toMinute
        : fenster.toMinute + MINUTEN_JE_TAG,
  }
}

/**
 * Dieselbe Spanne auf der Achse **nach** einem Bezugspunkt.
 *
 * Eine Nachtschicht von 22:00 bis 06:30 liegt auf der Achse bei 1320–1830;
 * ihre Pause um 02:00 steht im Modell als 120–150 und gehört in Wahrheit zum
 * **Folgetag**. Ohne diese Verschiebung läge sie vor dem Schichtbeginn und
 * fiele heraus — die Pause würde verschwinden und die Sollzeit eine halbe
 * Stunde zu lang.
 */
function nachBezug(spanne: Spanne, bezugVon: number): Spanne {
  if (spanne.bis > bezugVon) return spanne
  return { von: spanne.von + MINUTEN_JE_TAG, bis: spanne.bis + MINUTEN_JE_TAG }
}

/** Das Arbeitszeitfenster dieses Tages — je Wochentag höchstens eines (3.8). */
export function fensterDesTages(modell: Zeitmodell, tag: Date): Modellfenster | null {
  const wochentag = tag.getUTCDay()
  return modell.windows.find((fenster) => fenster.weekday === wochentag) ?? null
}

/** Die Pausenfenster dieses Tages (3.8) — mehrere sind erlaubt. */
export function pausenDesTages(modell: Zeitmodell, tag: Date): readonly Modellfenster[] {
  const wochentag = tag.getUTCDay()
  return modell.breaks.filter((pause) => pause.weekday === wochentag)
}

/** Die Überdeckung zweier Spannen in Minuten. */
export function ueberdeckung(a: Spanne, b: Spanne): number {
  return Math.max(0, Math.min(a.bis, b.bis) - Math.max(a.von, b.von))
}

/**
 * Die **Sollzeit** eines Tages (3.8, Entscheidung zu *Frage 61*).
 *
 * Das Arbeitszeitfenster abzüglich der Pausenfenster — unabhängig davon, wann
 * eingestempelt wurde. `null`, wenn das Modell für diesen Wochentag kein
 * Fenster führt: dann ist der Tag kein Schichttag, und eine Sollzeit von null
 * Stunden wäre etwas anderes als keine Sollzeit.
 *
 * Zurück kommt der **ganze** Abschnitt — Beginn, Ende und Pausenminuten —,
 * weil die Zeitposition ihn so führt (3.8) und die Zuschläge nach Uhrzeit ihn
 * brauchen: eine Sollzeit ohne Lage wäre eine Tagessumme, und aus einer
 * Tagessumme folgt kein Nachtzuschlag.
 */
export function sollzeitDesTages(
  modell: Zeitmodell,
  tag: Date,
): { readonly startMinute: number; readonly endMinute: number; readonly breakMinutes: number; readonly hours: number } | null {
  const fenster = fensterDesTages(modell, tag)
  if (fenster === null) return null

  const arbeit = alsSpanne(fenster)
  const pausen = pausenDesTages(modell, tag)
    .map(alsSpanne)
    // Die Pause einer Nachtschicht gehört dem Folgetag (siehe `nachBezug`).
    .map((pause) => nachBezug(pause, arbeit.von))
    // Nur der Teil, der **innerhalb** der Arbeitszeit liegt: eine Pause
    // außerhalb des Fensters ist keine (3.8, Invariante des Modells).
    .map((pause) => ({
      von: Math.max(pause.von, arbeit.von),
      bis: Math.min(pause.bis, arbeit.bis),
    }))
    .filter((pause) => pause.bis > pause.von)

  const pausenminuten = pausen.reduce((summe, pause) => summe + (pause.bis - pause.von), 0)
  const minuten = arbeit.bis - arbeit.von - pausenminuten
  if (minuten <= 0) return null

  return {
    startMinute: fenster.fromMinute,
    endMinute: fenster.toMinute,
    breakMinutes: pausenminuten,
    hours: Math.round((minuten / 60) * 10000) / 10000,
  }
}

/**
 * Die Pausenfenster eines Tages als Spannen — für die Zuschlagsableitung
 * (3.8, Entscheidung zu *Frage 50*).
 *
 * Mit ihnen rechnet `abgeleiteteStunden` die Überdeckung **exakt**: die Pause
 * wird aus dem Zuschlagsfenster herausgeschnitten, statt pauschal von den
 * Stunden abgezogen zu werden. Ohne Modell bleibt es bei der Brutto-Rechnung
 * mit Begrenzung auf die bezahlten Stunden.
 */
export function pausenspannen(
  modell: Zeitmodell | null,
  tag: Date,
  /**
   * Der Beginn des Abschnitts, auf dessen Achse gerechnet wird — bei einer
   * Nachtschicht 22:00. Pausen davor gehören dem Folgetag.
   */
  bezugVon = 0,
): readonly Spanne[] {
  if (modell === null) return []
  return pausenDesTages(modell, tag).map((pause) => nachBezug(alsSpanne(pause), bezugVon))
}
