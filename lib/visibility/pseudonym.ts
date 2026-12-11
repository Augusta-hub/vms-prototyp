/**
 * Die Bildungsregel des Pseudonyms — SPEC **6.4**, „Bildungsregel des
 * Pseudonyms".
 *
 * Das Pseudonym ist die Anzeigeform des Kandidaten, solange der Profilvorschlag
 * die Offenlegungsstufe `pseudonymized` trägt (3.6). Vorbelegt ist **Vorname +
 * erster Buchstabe des Nachnamens** — der Platz, an dem die Initiale sichtbar
 * wird, denn das Feld `familyName` bleibt nach 6.4 verdeckt.
 *
 * **Reine Funktion, bewusst hier und nicht im Dienst.** Sie entscheidet, was
 * ein Kunde von einem Namen sieht; das ist eine Festlegung aus Kapitel 6 und
 * gehört neben die Projektion, die sie durchsetzt — nicht in den Dienst, der
 * den Kandidaten anlegt. Überschreiben darf das Pseudonym der Vendor Manager
 * ([22]); diese Funktion liefert nur die Vorbelegung.
 */

/**
 * Vorname und Initiale, zum Beispiel „Ahmet G.".
 *
 * Fehlt der Nachname, bleibt der Vorname allein stehen: eine erfundene
 * Initiale wäre eine falsche Angabe. Fehlt auch der Vorname, ist das Ergebnis
 * leer — die Prüfung, dass ein Pseudonym vorliegt, bleibt beim Aufrufer, weil
 * nur er die Fundstelle für die Verweigerung kennt (3.6).
 */
export function pseudonymVorbelegung(givenName: string, familyName: string): string {
  const vorname = givenName.trim()
  const nachname = familyName.trim()
  if (vorname === '') return ''
  // `Array.from` statt `[0]`: ein Nachname kann mit einem Zeichen außerhalb
  // der BMP beginnen, und eine halbe Ersatzzeichenfolge wäre kein Buchstabe.
  const initiale = Array.from(nachname)[0]
  if (initiale === undefined) return vorname
  return `${vorname} ${initiale.toLocaleUpperCase('de-DE')}.`
}
