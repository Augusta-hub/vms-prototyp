/**
 * Aufstellungspositionen aus genehmigten Zeiten — SPEC **3.9**, Vorbedingung
 * der Anlage in 4.5.2.
 *
 * **Dieses Modul rechnet, es liest nicht.** Keine Datenbank, keine Rechte,
 * keine Statusführung — dieselbe Linie wie `lib/aueg/` und
 * `lib/timetracking/premiums.ts`: eine Lage hinein, ein Ergebnis heraus.
 *
 * **Der Satz wird je Leistungstag aufgelöst, nicht am Einsatz gelesen**
 * (Entscheidung zu *Frage 62*, 3.3). Eine Preisrunde gilt ab ihrem Stichtag für
 * **alle** Einsätze; ein am Einsatz gespeicherter Preis wäre damit eine zweite,
 * falsche Wahrheit. Der Einsatz nennt seine **Qualifikationsstufe**, der Tag
 * nennt die **Preisanlage**, und aus beiden folgt die Preisposition. Das ist
 * der Grund, warum eine Position einen `serviceDate` trägt und nicht ein
 * Journal eine Zeile ergibt: fällt eine Preisrunde mitten in die
 * Abrechnungsperiode, hat dasselbe Journal Tage aus zwei Anlagen.
 *
 * **Die genehmigte Abweichung geht vor** (*Frage 17*). Ist am Einsatz ein
 * abweichender Satz vereinbart — nur nach oben, von beiden Seiten genehmigt —,
 * gilt er anstelle der Anlage, und die Position nennt keine Preisposition: der
 * Betrag kommt dann nicht aus der Preisanlage. Was mit einer genehmigten
 * Abweichung geschieht, wenn eine Preisrunde den Regelsatz **über** sie
 * hinaushebt, ist *Frage 63*; bis zur Antwort gilt der Wortlaut der
 * Vereinbarung, also die Abweichung.
 *
 * **Ein fehlender Satz ist ein Mangel, keine Lücke.** 4.5.2 macht die gültige
 * Preisanlage mit passender Position zur Vorbedingung der Anlage. Der
 * `defaultValue` der Zuschlagsart (3.8) tritt **nicht** ein: er ist die
 * Vorbelegung für das Anlegen einer Preisposition, keine Vereinbarung zwischen
 * den Parteien. Ein Betrag aus dem Katalog statt aus dem Vertrag wäre eine
 * erfundene kaufmännische Abrede.
 *
 * **Gerundet wird der Betrag, nie der Preis** (Entscheidung zu *Frage 53*,
 * 3.9). Jede Position wird auf zwei Nachkommastellen kaufmännisch gerundet;
 * `netAmount` ist die **Summe der gerundeten Positionen**, nicht die gerundete
 * Summe. Maßgeblich ist die Nachprüfbarkeit: der Lieferant übernimmt jede Zeile
 * in seine Rechnung, der Kunde rechnet sie nach, und die Summe muss stimmen.
 * Die Konditionen bleiben mit vier Nachkommastellen geführt (3.3).
 *
 * **Keine Umsatzsteuer.** Die Aufstellung ist netto (3.9): die Steuer gehört
 * auf die Rechnung des Verleihers und ist seine Sache — er kennt seinen
 * Steuerstatus, das System nicht. Damit ist auch die Bemessungsgrundlage der
 * Gebühr „alles ohne Steuer" (1.2).
 */

/** Berechnungsart einer Zuschlagsart (3.8). */
export type Berechnungsart = 'percentage' | 'absolute'

/** Eine Zuschlagsart, soweit die Bepreisung sie braucht (3.8). */
export interface Zuschlagsart {
  readonly id: string
  readonly code: string
  readonly calculationBase: Berechnungsart
}

/**
 * Eine Preisanlage des Kunden (3.3) — „Anlage 1".
 *
 * Je Kunde ist an einem Tag **genau eine** gültig; welche, entscheidet der
 * Leistungstag. Der Status gehört nicht hierher: dieses Modul bekommt nur
 * Anlagen, die vereinbart sind (`active`), weil ein Entwurf keinen Preis
 * trägt (4.8.3).
 */
export interface Preisanlage {
  readonly id: string
  readonly validFrom: Date
  readonly validTo: Date | null
  readonly currency: string
}

/** Eine Preisposition, soweit die Bepreisung sie braucht (3.3). */
export interface Preisposition {
  readonly id: string
  readonly rateCardId: string
  readonly itemType: 'baseRate' | 'premiumRate'
  /** Pflicht bei `baseRate` (3.3). */
  readonly qualificationLevel: string | null
  /** Leer = gilt für alle Standorte des Kunden (3.3). */
  readonly siteId: string | null
  /** Pflicht bei `premiumRate` (3.3). */
  readonly premiumTypeId: string | null
  readonly hourlyRate: number | null
  readonly premiumValue: number | null
}

/** Die Stunden **eines Kalendertages** eines Journals (3.8). */
export interface Leistungstag {
  readonly serviceDate: Date
  readonly baseHours: number
  readonly premiumHours: readonly { readonly premiumTypeId: string; readonly hours: number }[]
}

/**
 * Ein genehmigtes Stundenjournal, soweit die Abrechnung es braucht (3.8) —
 * aufgeteilt in **Leistungstage**.
 *
 * Anders als vor dem Umbau (*Frage 62*) trägt die Zeile **keinen** Preis: der
 * Aufrufer weiß nicht mehr, welcher Satz gilt, weil das vom Tag abhängt. Was
 * er mitgibt, sind die Merkmale, aus denen der Satz folgt — Qualifikationsstufe
 * und Standort — und die genehmigte Abweichung, falls es eine gibt.
 */
export interface Abrechnungszeile {
  readonly timesheetId: string
  readonly timesheetNumber: string
  readonly assignmentId: string
  readonly assignmentNumber: string
  /** Pflicht (3.9) — aus dem Einsatz; für Lieferantenrollen nicht sichtbar. */
  readonly costCenterId: string
  /** Bestimmt zusammen mit `siteId` die Preisposition (3.3, 3.7). */
  readonly qualificationLevel: string
  readonly siteId: string
  /** Genehmigte Abweichung am Einsatz; geht der Preisanlage vor (*Frage 17*). */
  readonly agreedHourlyRate: number | null
  readonly tage: readonly Leistungstag[]
}

export interface Aufstellungsposition {
  readonly timesheetId: string
  readonly assignmentId: string
  readonly serviceDate: Date
  readonly premiumTypeId: string | null
  readonly quantity: number
  readonly unitPrice: number
  readonly amount: number
  readonly rateCardItemId: string | null
  readonly costCenterId: string
}

/** Ein Satz, den die Preisanlage nicht hergibt (4.5.2, Vorbedingung). */
export interface Satzmangel {
  readonly timesheetNumber: string
  readonly assignmentNumber: string
  /** Der Tag, an dem der Satz fehlt — er entscheidet über die Anlage. */
  readonly serviceDate: Date
  /** `null` = der Grundsatz fehlt; sonst das Kürzel der Zuschlagsart. */
  readonly premiumCode: string | null
  readonly reason: string
}

export interface Aufstellungsableitung {
  readonly positionen: readonly Aufstellungsposition[]
  readonly maengel: readonly Satzmangel[]
}

/**
 * Die Positionen einer Aufstellung aus den genehmigten Journalen (3.9).
 *
 * Je Journal und Leistungstag entsteht **eine** Grundleistungsposition und **je
 * Zuschlagsart eine** weitere — die Gliederung, die 3.9 mit `premiumTypeRef`
 * vorgibt („leer = Grundleistung"). Eine Position über null Stunden entsteht
 * nicht: sie wäre eine Zeile ohne Leistung.
 */
export function aufstellungspositionen(eingabe: {
  readonly zeilen: readonly Abrechnungszeile[]
  readonly preisanlagen: readonly Preisanlage[]
  readonly preispositionen: readonly Preisposition[]
  readonly zuschlagsarten: readonly Zuschlagsart[]
}): Aufstellungsableitung {
  const artNachId = new Map(eingabe.zuschlagsarten.map((art) => [art.id, art]))
  const positionen: Aufstellungsposition[] = []
  const maengel: Satzmangel[] = []

  for (const zeile of eingabe.zeilen) {
    for (const tag of zeile.tage) {
      const anlage = anlageAm(eingabe.preisanlagen, tag.serviceDate)
      if (anlage === null) {
        maengel.push({
          timesheetNumber: zeile.timesheetNumber,
          assignmentNumber: zeile.assignmentNumber,
          serviceDate: tag.serviceDate,
          premiumCode: null,
          reason:
            'Für diesen Leistungstag ist keine Preisanlage des Kunden gültig (3.3) — ' +
            'ohne Anlage gibt es keinen Satz.',
        })
        continue
      }

      const grundposition = grundsatz({
        preispositionen: eingabe.preispositionen,
        rateCardId: anlage.id,
        qualificationLevel: zeile.qualificationLevel,
        siteId: zeile.siteId,
      })
      // Die genehmigte Abweichung geht vor; fehlt sie, muss die Anlage den
      // Satz hergeben (4.5.2, Vorbedingung).
      const satz = zeile.agreedHourlyRate ?? grundposition?.hourlyRate ?? null
      if (satz === null) {
        maengel.push({
          timesheetNumber: zeile.timesheetNumber,
          assignmentNumber: zeile.assignmentNumber,
          serviceDate: tag.serviceDate,
          premiumCode: null,
          reason:
            'Die am Leistungstag gültige Preisanlage führt für die Qualifikationsstufe „' +
            zeile.qualificationLevel +
            '" keinen Verrechnungssatz (3.3), und am Einsatz ist kein genehmigter ' +
            'abweichender Satz vereinbart (3.7).',
        })
        continue
      }

      if (tag.baseHours > 0) {
        positionen.push({
          timesheetId: zeile.timesheetId,
          assignmentId: zeile.assignmentId,
          serviceDate: tag.serviceDate,
          premiumTypeId: null,
          quantity: tag.baseHours,
          unitPrice: satz,
          amount: runde2(tag.baseHours * satz),
          // Bei einer genehmigten Abweichung nennt die Position keine
          // Preisposition: der Betrag kommt nicht aus der Anlage (3.9).
          rateCardItemId: zeile.agreedHourlyRate === null ? (grundposition?.id ?? null) : null,
          costCenterId: zeile.costCenterId,
        })
      }

      for (const zuschlag of tag.premiumHours) {
        if (zuschlag.hours <= 0) continue
        const art = artNachId.get(zuschlag.premiumTypeId)
        const position = zuschlagssatz({
          preispositionen: eingabe.preispositionen,
          rateCardId: anlage.id,
          premiumTypeId: zuschlag.premiumTypeId,
        })
        if (art === undefined || position === null) {
          maengel.push({
            timesheetNumber: zeile.timesheetNumber,
            assignmentNumber: zeile.assignmentNumber,
            serviceDate: tag.serviceDate,
            premiumCode: art?.code ?? zuschlag.premiumTypeId,
            reason:
              art === undefined
                ? 'Die Zuschlagsart steht nicht im Katalog (3.8).'
                : 'Die am Leistungstag gültige Preisanlage führt für diese Zuschlagsart ' +
                  'keinen Zuschlagssatz (3.3). Der Vorbelegungswert der Zuschlagsart tritt ' +
                  'nicht ein — er ist keine Vereinbarung zwischen den Parteien.',
          })
          continue
        }
        const einzelpreis =
          art.calculationBase === 'percentage'
            ? (satz * (position.premiumValue ?? 0)) / 100
            : (position.premiumValue ?? 0)
        positionen.push({
          timesheetId: zeile.timesheetId,
          assignmentId: zeile.assignmentId,
          serviceDate: tag.serviceDate,
          premiumTypeId: zuschlag.premiumTypeId,
          quantity: zuschlag.hours,
          unitPrice: einzelpreis,
          amount: runde2(zuschlag.hours * einzelpreis),
          rateCardItemId: position.id,
          costCenterId: zeile.costCenterId,
        })
      }
    }
  }

  return { positionen, maengel }
}

/**
 * Die Preisanlage, die an einem Leistungstag gilt (3.3).
 *
 * Je Kunde ist an einem Tag genau eine gültig — die Invariante steht in
 * `lib/masterdata/invariants.ts`. Findet dieses Modul mehrere, nimmt es die
 * **später** beginnende: dieselbe Regel wie bei den Tarifzuordnungen in 5.1.2,
 * und sie macht aus einem Datenfehler eine nachvollziehbare Rechnung statt
 * einer zufälligen.
 */
function anlageAm(anlagen: readonly Preisanlage[], tag: Date): Preisanlage | null {
  const gueltige = anlagen.filter(
    (anlage) =>
      !istNachTag(anlage.validFrom, tag) && (anlage.validTo === null || !istVorTag(anlage.validTo, tag)),
  )
  const spaeteste = [...gueltige].sort((a, b) => b.validFrom.getTime() - a.validFrom.getTime())[0]
  return spaeteste ?? null
}

/**
 * Der Grundsatz zu einer Qualifikationsstufe (3.3).
 *
 * Eine **standortbezogene** Position geht der allgemeinen vor: 3.3 führt
 * `siteRef` als „standortabhängige Sätze", und ein Satz, der für diesen
 * Standort vereinbart ist, ist die engere Abrede.
 */
function grundsatz(eingabe: {
  readonly preispositionen: readonly Preisposition[]
  readonly rateCardId: string
  readonly qualificationLevel: string
  readonly siteId: string
}): Preisposition | null {
  const einschlaegig = eingabe.preispositionen.filter(
    (position) =>
      position.rateCardId === eingabe.rateCardId &&
      position.itemType === 'baseRate' &&
      position.qualificationLevel === eingabe.qualificationLevel &&
      (position.siteId === null || position.siteId === eingabe.siteId),
  )
  return (
    einschlaegig.find((position) => position.siteId === eingabe.siteId) ??
    einschlaegig.find((position) => position.siteId === null) ??
    null
  )
}

/** Der Zuschlagssatz einer Art aus der Preisanlage dieses Tages (3.3). */
function zuschlagssatz(eingabe: {
  readonly preispositionen: readonly Preisposition[]
  readonly rateCardId: string
  readonly premiumTypeId: string
}): Preisposition | null {
  return (
    eingabe.preispositionen.find(
      (position) =>
        position.rateCardId === eingabe.rateCardId &&
        position.itemType === 'premiumRate' &&
        position.premiumTypeId === eingabe.premiumTypeId &&
        position.premiumValue !== null,
    ) ?? null
  )
}

export interface Aufstellungssummen {
  readonly netAmount: number
  readonly feeBase: number
  readonly feeAmount: number
}

/**
 * Nettosumme und Gebührenbemessung einer Aufstellung (3.9, *abgeleitet*).
 *
 * `netAmount` ist die **Summe der gerundeten Positionen** (*Frage 53*).
 * `feeBase` ist dieselbe Summe — Grundleistung und Zuschläge **ohne**
 * Umsatzsteuer (1.2) —, und `feeAmount` der Anteil daraus, auf zwei Stellen
 * gerundet wie jeder Betrag. Die Gebühr wird **ausgewiesen, nicht gestellt**:
 * die Gebührenrechnung entsteht außerhalb des Systems.
 */
export function aufstellungssummen(
  positionen: readonly Aufstellungsposition[],
  feeRatePercent: number,
): Aufstellungssummen {
  const netAmount = runde2(positionen.reduce((summe, position) => summe + position.amount, 0))
  return {
    netAmount,
    feeBase: netAmount,
    feeAmount: runde2((netAmount * feeRatePercent) / 100),
  }
}

/**
 * Stimmen die Summen der Aufstellung mit ihren Positionen überein (4.5.2,
 * `created` → `inReview`: „Summen abgeleitet und mit den Journalen
 * abgeglichen")?
 *
 * Geprüft wird beides, was eine Aufstellung behaupten kann: dass ihre Summen
 * aus ihren Positionen folgen **und** dass ihre Mengen aus den Journalen
 * folgen. Das erste allein wäre eine in sich stimmige Aufstellung über fremde
 * Stunden.
 *
 * Verglichen wird mit einer Toleranz von einem Zehntausendstel — der
 * Nachkommastelle, mit der die Beträge geführt werden (3.3, 3.9). Ein
 * Gleichheitsvergleich auf Gleitkommazahlen wäre an dieser Stelle eine
 * Fehlerquelle ohne fachlichen Grund.
 */
export function summenStimmen(eingabe: {
  readonly positionen: readonly Aufstellungsposition[]
  readonly netAmount: number
  readonly feeBase: number
  readonly feeAmount: number
  readonly feeRatePercent: number
  readonly zeilen: readonly Abrechnungszeile[]
}): boolean {
  const erwartet = aufstellungssummen(eingabe.positionen, eingabe.feeRatePercent)
  if (!nahe(erwartet.netAmount, eingabe.netAmount)) return false
  if (!nahe(erwartet.feeBase, eingabe.feeBase)) return false
  if (!nahe(erwartet.feeAmount, eingabe.feeAmount)) return false

  for (const zeile of eingabe.zeilen) {
    for (const tag of zeile.tage) {
      const eigene = eingabe.positionen.filter(
        (position) =>
          position.timesheetId === zeile.timesheetId &&
          position.serviceDate.getTime() === tag.serviceDate.getTime(),
      )
      const grund = eigene.find((position) => position.premiumTypeId === null)
      if (!nahe(grund?.quantity ?? 0, tag.baseHours)) return false
      for (const zuschlag of tag.premiumHours) {
        if (zuschlag.hours <= 0) continue
        const position = eigene.find((eintrag) => eintrag.premiumTypeId === zuschlag.premiumTypeId)
        if (position === undefined || !nahe(position.quantity, zuschlag.hours)) return false
      }
    }
  }
  return true
}

/**
 * Kaufmännische Rundung auf zwei Nachkommastellen (3.9, *Frage 53*).
 *
 * `Math.round` rundet die Hälfte **aufwärts**, was für positive Beträge die
 * kaufmännische Rundung ist; Beträge einer Aufstellung sind positiv. Das
 * Aufaddieren eines Zehntausendstels vor dem Runden fängt die Fälle, in denen
 * die binäre Darstellung eine Hälfte knapp unterschreitet — `1.005` liegt als
 * Gleitkommazahl unter der Hälfte und würde sonst abgerundet.
 */
function runde2(betrag: number): number {
  const vorzeichen = betrag < 0 ? -1 : 1
  return (vorzeichen * Math.round(Math.abs(betrag) * 100 + 1e-9)) / 100
}

function nahe(a: number, b: number): boolean {
  return Math.abs(a - b) < 0.0001
}

/** Kalendertagsvergleiche ohne Uhrzeit — die Anlage gilt tageweise (3.3). */
function tagesnummer(wert: Date): number {
  return Date.UTC(wert.getUTCFullYear(), wert.getUTCMonth(), wert.getUTCDate())
}

function istNachTag(a: Date, b: Date): boolean {
  return tagesnummer(a) > tagesnummer(b)
}

function istVorTag(a: Date, b: Date): boolean {
  return tagesnummer(a) < tagesnummer(b)
}
