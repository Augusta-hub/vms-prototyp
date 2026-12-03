/**
 * Die **gelieferten Zeilen** eines Stundenjournals — SPEC **3.8**,
 * Entscheidung zu *Frage 7* (Schnittstelle 1, Stundeneingang).
 *
 * Der Kunde liefert die Zeiten als Stundenjournal, und das System liest sie
 * ein. Dieses Modul macht aus dem gelieferten **Text** geprüfte Zeilen — mehr
 * nicht: es kennt weder Datenbank noch Rechte, und es legt nichts an. Was aus
 * einer Zeile wird, entscheidet der Fachdienst, und zwar auf demselben Weg wie
 * bei einer von Hand erfassten Position: dieselben Invarianten, dieselbe
 * Rundung, dieselbe Zuschlagsableitung (3.8).
 *
 * **Warum Text.** Eine Dateiablage hat der Prototyp nicht (*offene Fragen 1
 * und 2*); das Format ist deshalb die einfachste Form, die eine Zeile
 * vollständig trägt. An der Fachlichkeit ändert das nichts — eine CSV-Datei
 * aus einem Zeitwirtschaftssystem hat dieselben Spalten.
 *
 * **Drei Formen je Zeile**, getrennt durch Semikolon (oder Tabulator):
 *
 * ```
 * 2026-11-02;22:00;06:30;30     Abschnitt mit Pause in Minuten
 * 2026-11-02;8,5                Tagessumme
 * 2026-11-02                    Sollzeit — nur unter einem Schichtmodell
 * ```
 *
 * **Jede Zeile wird einzeln beurteilt.** Eine fehlerhafte Zeile macht die
 * Lieferung nicht unbrauchbar: sie wird benannt, mit ihrer Nummer, und der
 * Dienst entscheidet, ob er die übrigen einliest. Ein Eingang, der an einer
 * Zeile scheitert und nichts sagt, wäre die schlechteste aller Antworten.
 */

/** Eine gelesene Zeile — fachlich, nicht technisch. */
export interface Journalzeile {
  /** Die Nummer der Zeile im gelieferten Text, 1-basiert. */
  readonly nummer: number
  readonly workDate: Date
  /** Minuten seit Mitternacht; beide gesetzt oder beide leer (3.8). */
  readonly startMinute: number | null
  readonly endMinute: number | null
  readonly breakMinutes: number | null
  /** Bei einer Tagessumme die Menge; sonst leer — sie wird gerechnet. */
  readonly hours: number | null
  /** Der Text der Zeile, für die Meldung. */
  readonly text: string
}

/** Eine Zeile, die nicht gelesen werden konnte. */
export interface Zeilenfehler {
  readonly nummer: number
  readonly text: string
  readonly grund: string
}

export interface Lesung {
  readonly zeilen: readonly Journalzeile[]
  readonly fehler: readonly Zeilenfehler[]
}

const TAG = /^(\d{4})-(\d{2})-(\d{2})$/
const UHRZEIT = /^(\d{1,2}):(\d{2})$/

function minuten(wert: string): number | null {
  const treffer = UHRZEIT.exec(wert.trim())
  if (treffer === null) return null
  const stunden = Number(treffer[1])
  const rest = Number(treffer[2])
  if (stunden > 23 || rest > 59) return null
  return stunden * 60 + rest
}

function tag(wert: string): Date | null {
  const treffer = TAG.exec(wert.trim())
  if (treffer === null) return null
  const datum = new Date(`${wert.trim()}T00:00:00.000Z`)
  return Number.isNaN(datum.getTime()) ? null : datum
}

function zahl(wert: string): number | null {
  // Komma **und** Punkt: geliefert wird, was das Zeitwirtschaftssystem des
  // Kunden schreibt, und das ist in Deutschland das Komma.
  const bereinigt = wert.trim().replace(',', '.')
  if (bereinigt === '') return null
  const wertAlsZahl = Number(bereinigt)
  return Number.isFinite(wertAlsZahl) ? wertAlsZahl : null
}

/**
 * Liest die gelieferten Zeilen.
 *
 * Leerzeilen und Zeilen, die mit `#` beginnen, werden übergangen: eine
 * Lieferung trägt oft eine Kopfzeile, und daran soll der Eingang nicht
 * scheitern.
 */
export function leseJournalzeilen(text: string): Lesung {
  const zeilen: Journalzeile[] = []
  const fehler: Zeilenfehler[] = []

  text.split(/\r?\n/).forEach((roh, index) => {
    const nummer = index + 1
    const zeile = roh.trim()
    if (zeile === '' || zeile.startsWith('#')) return

    const felder = zeile.split(/[;\t]/).map((feld) => feld.trim())
    const datum = tag(felder[0] ?? '')
    if (datum === null) {
      fehler.push({
        nummer,
        text: zeile,
        grund: 'Die erste Angabe ist der Tag im Format JJJJ-MM-TT.',
      })
      return
    }

    // Nur der Tag: die Sollzeit kommt aus dem Zeitmodell (3.8, *Frage 61*).
    if (felder.length === 1) {
      zeilen.push({
        nummer,
        workDate: datum,
        startMinute: null,
        endMinute: null,
        breakMinutes: null,
        hours: null,
        text: zeile,
      })
      return
    }

    const zweites = felder[1] ?? ''
    const beginn = minuten(zweites)

    // Zwei Angaben und die zweite ist **keine** Uhrzeit: eine Tagessumme.
    if (beginn === null) {
      const stunden = zahl(zweites)
      if (stunden === null || stunden <= 0) {
        fehler.push({
          nummer,
          text: zeile,
          grund:
            'Nach dem Tag steht entweder eine Uhrzeit (Abschnitt) oder eine Stundenzahl ' +
            'größer null (Tagessumme).',
        })
        return
      }
      if (felder.length > 2) {
        fehler.push({
          nummer,
          text: zeile,
          grund: 'Eine Tagessumme trägt keine Pause — an ihr ist die Pause schon abgezogen (3.8).',
        })
        return
      }
      zeilen.push({
        nummer,
        workDate: datum,
        startMinute: null,
        endMinute: null,
        breakMinutes: null,
        hours: stunden,
        text: zeile,
      })
      return
    }

    const ende = minuten(felder[2] ?? '')
    if (ende === null) {
      fehler.push({
        nummer,
        text: zeile,
        grund: 'Zu einem Beginn gehört ein Ende — beide oder keines (3.8, Invariante 1).',
      })
      return
    }

    const pauseText = felder[3] ?? ''
    const pause = pauseText === '' ? null : zahl(pauseText)
    if (pauseText !== '' && (pause === null || pause < 0 || !Number.isInteger(pause))) {
      fehler.push({
        nummer,
        text: zeile,
        grund: 'Die Pause ist eine ganze Zahl in Minuten.',
      })
      return
    }

    zeilen.push({
      nummer,
      workDate: datum,
      startMinute: beginn,
      endMinute: ende,
      breakMinutes: pause,
      hours: null,
      text: zeile,
    })
  })

  return { zeilen, fehler }
}
