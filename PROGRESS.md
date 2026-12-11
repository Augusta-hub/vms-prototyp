# Fortschritt

Chronologisches Arbeitsprotokoll. Neueste Einträge oben. Pro Arbeitseinheit:
was gemacht wurde, welche Entscheidungen gefallen sind, was offen bleibt.

---

## 2026-12-07 — Fünf Konzepte, nicht fünf Anstriche

### Gemacht

Berechtigter Einwand zum vorigen Eintrag: fünf Stile waren fünfmal **dieselbe**
Antwort in anderer Farbe. Der Unterschied gehört in den Aufbau, nicht in die
Oberfläche. Also [design/fuenf-konzepte.html](design/fuenf-konzepte.html):
fünf **Ordnungsprinzipien**, dieselben erfundenen Daten, dieselben drei
Rollen — und bewusst **ein** Aussehen für alle fünf, damit man einen
Unterschied im Aufbau nicht mit einem Unterschied in der Farbe verwechselt.

| Konzept | Ordnet nach | Beantwortet sofort | Verschweigt |
|---|---|---|---|
| 1 Posteingang | Dringlichkeit | was jetzt zu entscheiden ist — Zweispalter, Entscheidung am Beleg | jeden Bestand |
| 2 Bestand | Gegenstandsart | wie viele wovon | wo es stockt und mit wem |
| 3 Prozesskette | Prozessstufe | wo es stockt, Durchsatz je Stufe | die eigene Aufgabe |
| 4 Partner | Gegenpartei | mit wem es ein Problem gibt, Erlaubnislage eingeschlossen | die Reihenfolge |
| 5 Zeitachse | Datum | was in den nächsten Wochen kommt | alles ohne Datum |

Dazu zwei Tabellen im Dokument: dieselben sieben Fragen, fünfmal beantwortet
(grün/gelb/grau), und was jedes Konzept an Abfragen, Bauteilen und
**fachlich Neuem** kostet.

### Entscheidungen

| Thema | Entscheidung |
|---|---|
| Vergleichsweise | Aussehen konstant halten, nur den Aufbau variieren |
| Vorschlag | Posteingang als Startseite, Partnersicht als zweite Fläche |
| Prozesskette | Leitungssicht des MSP, kein Tagesgeschäft des Kunden |
| Zeitachse | fachlich am stimmigsten (das AÜG ist Fristenrecht), aber zweiter Ausbau |

### Fachlich offen geworden

- **Posteingang:** die Übergänge müssten aus der Startseite heraus auslösbar
  sein. Bisher gilt: „diese Seite ändert nichts." Das wäre eine Änderung an
  SPEC 2.4 und keine Kleinigkeit.
- **Prozesskette:** der Begriff **Stau** ist neu. Ab wann gilt ein Vorgang als
  stockend? Gehört nach SPEC 2.4, nicht in den Code.
- **Zeitachse:** braucht einen gemeinsamen **Terminbegriff** über Fristen,
  Einsatzenden, Periodenschlüsse und Interviews. Den gibt es im Datenmodell
  nicht.

### Beim Bauen gefunden

- `.punkte li span` traf auch den Aufzählungspunkt; dessen `margin-left: auto`
  schob die ganze Zeile in die Mitte. Jetzt `span:not(.pz)`.
- Die Pfeile der Prozesskette standen als eigene Reihe unter den Bahnen statt
  zwischen ihnen — jetzt als `::before` der folgenden Bahn auf der Fuge.

### Offen

- **Die Wahl des Konzepts.** Erst danach wieder über Optik reden.

---

## 2026-12-07 — Fünf Stile zur Wahl

### Gemacht

Der ausgearbeitete Entwurf traf den Ton noch nicht. Also nicht weiter
nachjustieren, sondern auffächern: [design/fuenf-stile.html](design/fuenf-stile.html)
zeigt **dieselbe Anordnung, dieselben Daten, dieselben Bauteile** in fünf
Gestaltungssprachen, umschaltbar zusammen mit Rolle und Dichte.

| Stil | Prinzip | Preis dafür |
|---|---|---|
| 1 Ruhig | Weiße Karten auf hellem Papier, Haarlinie, ein weicher Schatten | Bei dreißig Posten wird die Seite zum Kachelteppich |
| 2 Luft | Keine Karten; Abstand trennt, größere Schrift, blauer Akzent | Braucht Platz; dichte Listen verlieren Zeilen an Weißraum |
| 3 Nacht | Von Anfang an dunkel: tiefe Flächen, Linien aus 7 % Weiß, Lichtkante statt Schatten | Helles Büro, Ausdrucke, Geschmack |
| 4 Werkbank | Die Tafel ist die Fläche: schmale Zeilen, feste Spalten, Monospace-Zahlen | Nüchtern bis streng für Gelegenheitsnutzer |
| 5 Kontor | Warmes Papier, Serifen in Überschrift und Titel, gedeckter Akzent | Gediegen statt „modern" |

Gemeinsames Gerüst, fünf Variablenblöcke mit den Namen aus
[app/globals.css](app/globals.css) — der gewählte Block ist als Ganzes
übernehmbar. Nur zwei Stile brauchen zusätzlich Code: **Werkbank** stellt den
Arbeitsvorrat als Tabelle statt als Zeilenkarten dar, **Kontor** braucht eine
zweite Schriftfamilie.

### Entschieden beim Bauen

- **Die Tafel bekommt feste Spaltenbreiten** (`table-layout: fixed` plus
  `colgroup`). Ohne das wuchs sie über ihre Spalte hinaus und schob sich unter
  die Seitenspalte.
- **Spalte „Bereich" gestrichen.** Sie sagte dasselbe wie der
  Navigationspunkt und nahm dem Vorgangstitel die Breite, die er zum Lesen
  braucht.
- **Umschalter hören nur auf Knöpfe.** `document.querySelectorAll('[data-stil]')`
  traf auch `<html>` — der Zuhörer hing am Wurzelelement, und nach einem Klick
  stand kein Knopf mehr als gewählt da.

### Offen

- **Die Wahl.** Mischen ist ausdrücklich vorgesehen: etwa Luft als Grundhaltung
  mit der Werkbank-Tafel auf den langen Fachseiten.
- Danach unverändert: Bestandsabfrage je Rolle für die Seitenspalte,
  Prozesskette für den MSP, Mandantenwahl, Reihenfolge des Umbaus auf L2.

---

## 2026-12-07 — Variante B, gestalterisch zu Ende gebracht

### Gemacht

Die Grundausrichtung ist entschieden: **Variante B** — Bestand oben,
Arbeitsvorrat darunter. Die Anordnung stand, die Gestaltung nicht. Also ein
ausgearbeiteter Entwurf: [design/variante-b.html](design/variante-b.html).

Vorher wurde gelesen, was gut gemachte Software anders macht. Übernommen sind
**Grundsätze, keine Dateien** — kein fremdes Markup, kein fremder Code, kein
fremder Text:

| Gelesen bei | Grundsatz | Hier daraus geworden |
|---|---|---|
| Linear, Vercel | Grundschrift 13–14 px, Hierarchie aus Stärke und Abstand statt Farbe | 13,5 px, drei Tintenstufen, zwei Stärken, Titel mit −0,02 em Laufweite |
| Stripe | Die Tabelle ist die Oberfläche; Zahlen dürfen nicht springen | `tabular-nums` auf allen Kennzahlen, Fristen und Restzeiten; Fristspalte auf einer Kante |
| Personio | Personalsoftware zeigt Personen, nicht Zeichenketten | Initialenkreise mit fester Tönung je Person — Seitenspalte, Postenfuß, eigene Zeile |
| Candis | Ein Stapel wird abgearbeitet; der Rest bleibt sichtbar | Arbeitsvorrat nach Lage gruppiert: Überfällig / Diese Woche / Später, mit Anzahl |
| Notion, Raycast | Suche mit Tastenkürzel schlägt Navigation, sobald die Zahl wächst | `⌘K` in der Kopfzeile, über allen Mandanten |
| Fieldglass (Nutzerkritik) | Häufigster Vorwurf an bestehende VMS: zu viele Klicks, verschachtelte Masken | Harte Regel: ein Klick vom Posten zur Entscheidung — im Programm bereits gebaut |
| Beeline (Nutzerlob) | Man findet den Weg ohne Einarbeitung | Seitenleiste nach Tätigkeit gruppiert, nicht nach Datenmodell, mit Anzahl an der Position |

Acht konkrete Änderungen gegenüber dem Prototyp: selbst gezeichneter
Zeichensatz (20 Symbole, 20er-Raster, 1,6 px Strich) statt grauer Punkte;
Fristbalken statt Prosa; Gruppen statt einer langen Liste; eine Seitenspalte
für den Bestand, damit die Kacheln leicht bleiben; weniger Linien, mehr Luft;
Tabellenziffern; eine arbeitende Kopfzeile; ein dunkles Thema aus eigenen
Flächenstufen statt invertierter Grauwerte.

### Entscheidungen

| Thema | Entscheidung |
|---|---|
| Grundausrichtung | Variante B für alle drei Rollen — ein Bauteil, drei Beschriftungen |
| Tiefenstrategie | Haarlinie plus **ein** weicher Schatten, nur auf gehobenen Flächen; Zeilen heben beim Überfahren nicht ab |
| Schrift | Inter für die Oberfläche, IBM Plex Mono für Kennungen und Zahlen in Fußzeilen |
| Zeichensatz | selbst gezeichnet, keine Fremdbibliothek |
| Gruppierung | nach Lage (überfällig / diese Woche / später), nicht nach Fachgebiet |

### Offen

- Der Entwurf ist noch nicht eingebaut. Der Variablensatz ist namensgleich mit
  [app/globals.css](app/globals.css) und als Block übernehmbar; Code brauchen
  nur vier Dinge: Zeichensatz, Initialenkreise, Gruppierung des Arbeitsvorrats
  und Fristbalken (Restzeit durch Vorlauf — beides liegt in
  [lib/worklist/items.ts](lib/worklist/items.ts) vor).
- Die Seitenspalte braucht je Rolle eine **Bestandsabfrage**. Das ist die
  einzige Stelle, die Arbeit an den Diensten auslöst, und die offene Frage aus
  dem vorigen Entwurf.
- Weiter offen: Prozesskette als eigene Fläche für den MSP, Mandantenwahl in
  der Kopfzeile, Reihenfolge des Umbaus auf L2, Hausfarben und Logo.

---

## 2026-12-07 — Die Posten führen auf den Vorgang

### Gemacht

Ein Posten des Arbeitsvorrats führte auf die Fachseite — und dort suchte man
den Vorgang wieder. Jetzt führt er auf **die Sache**.

- **`anker(objectType, id)`** in [lib/worklist/items.ts](lib/worklist/items.ts)
  ist die eine Vorschrift für beide Seiten des Sprungs: der Vorrat baut die
  Adresse damit, die Fachseite schreibt dieselbe Kennung an ihr Element. Zwei
  Stellen mit derselben Regel würden auseinanderlaufen, und der Fehler wäre
  ein Link, der stumm auf den Seitenanfang führt.
- Jeder Posten trägt ein Feld `anchor`; die Startseite verlinkt
  `${path}#${anchor}`.
- Anker in acht Fachseiten, am jeweiligen Wurzelelement des Vorgangs:
  Journal (`section`), Periode (`tr`), Aufstellung (`section`), Bedarfsanfrage
  und Ausschreibung (`fieldset`, `details`), Einladung, Profilvorschlag,
  Einsatz und Verlängerung (`table`), Nachweis, Lieferant.
- **[app/navigation.tsx](app/navigation.tsx)**: der Baustein `Sprungziel`.

### Warum ein Baustein und nicht nur CSS

`:target` schien zu reichen — tut es aber nicht. Der Browser pflegt `:target`
nur bei einem echten Sprung im Dokument; der Weg von „Heute" auf eine
Fachseite ist eine Navigation **im Programm**: die Adresse wechselt samt
Rautenteil, ohne dass die Seite neu geladen wird, und `:target` bleibt leer.
Im Browser nachgemessen: gesprungen wurde, markiert war nichts.

`Sprungziel` setzt deshalb `data-sprungziel` an das Element mit der gesuchten
Kennung; [app/globals.css](app/globals.css) zeichnet beide Fälle gleich, und
`:target` bleibt als Rückfall für den vollen Seitenaufruf ohne JavaScript.
Dazu `scroll-margin-top: 108px` — Kopfzeile (60) plus klebender Tabellenkopf
(42) plus Luft; ohne das landet der Sprung **unter** dem Ziel. Der klebende
Tabellenkopf saß noch auf der alten Kopfzeilenhöhe und sitzt jetzt auf 60 px.

Die Markierung verblasst nach drei Sekunden von selbst. Bei
`prefers-reduced-motion: reduce` bleibt sie stehen, statt zu blinken — der
Rahmen steht außerhalb der Animation, die dortige Regel schaltet nur diese ab.

### Geprüft

- `lib/worklist/items.test.ts`: zwölfter Fall — jeder Posten nennt sein
  Sprungziel, und **zwei** Posten zum selben Einsatz (Höchstüberlassungsdauer,
  Equal Pay) führen an dieselbe Stelle: die Frist ist zweierlei, der Vorgang
  ist einer.
- `tests/services/worklist.test.ts`: das Sprungziel trägt die Kennung des
  Nachweises aus der Datenbank — dieselbe, die `app/nachweise/page.tsx` an
  sein `fieldset` schreibt.
- Im Browser gesprungen, auf alle drei Elementarten: `details` (Ausschreibung),
  `tr` (Abrechnungsperiode, Zeile eingefärbt) und `fieldset` (Nachweis,
  Rahmen). Gemessen: Ziel bei 108 px, klebender Tabellenkopf endet bei 39 px —
  nichts verdeckt.
- `npm test` 1 330 · `npm run test:services` 417 · `npm run test:aueg` 267
  Szenarien (120 grün, unverändert) · `tsc --noEmit` · `npm run build`.

### Offen

- `/vertraege`, `/identitaeten` und `/protokoll` haben noch keine Anker; der
  Arbeitsvorrat verlinkt sie bisher auch nicht.
- Fristbalken und Gruppierung nach Fläche in der Liste; Mandantenwahl in der
  Kopfzeile.

---

## 2026-12-07 — Startseite „Heute": der Arbeitsvorrat, und eine ruhigere Oberfläche

### Gemacht

Die Anwendung hatte zwölf Flächen und keinen Anfang. Jetzt hat sie einen:
**Heute** — was liegt bei mir.

- **[lib/worklist/items.ts](lib/worklist/items.ts)** rechnet den Arbeitsvorrat.
  Es lädt nicht, dieselbe Linie wie `lib/nightly/` und `lib/billing/items.ts`:
  es bekommt die Vorgänge in der Fassung, die der Aufrufer **für diese
  Identität** geladen hat, und ordnet sie zu Posten. Vorlaufwerte kommen aus
  dem `REGELWERK` (5.0, 5.4.4) — keine Zahl steht im Modul.
- **[lib/services/worklist.ts](lib/services/worklist.ts)** lädt und übersetzt.
  Es stellt **keine eigene Abfrage**, sondern ruft neun vorhandene
  Ladefunktionen der Fachdienste auf.
- **[app/heute/page.tsx](app/heute/page.tsx)**: vier Kacheln für die Lage,
  darunter der Vorrat als Karten — farbige Kante für die Frist, ein Wort für
  die Art, die Fundstelle im Fuß. Die Seite ändert nichts; entschieden wird auf
  der verlinkten Fachseite.
- Neu erster Eintrag der Navigationsgruppe „Arbeitsvorrat"; der Markenlink in
  der Kopfzeile führt jetzt dorthin. `/` bleibt „Identität und Rechte".

### Entschieden

**Die Datentrennung wird geerbt, nicht nachgebaut.** Der naheliegende Weg wäre
eine Abfrage über alle offenen Vorgänge mit einer Mandantenbedingung gewesen —
und damit eine **zweite Quelle** für eine Grenze, die schon in
`checkPermission` steht (2.2, 2.3). Zwei Quellen laufen auseinander, und dieser
Fehler sieht sich nicht an: er fällt erst auf, wenn jemand Fremdes liest. Der
Vorrat lädt deshalb ausschließlich über die Ladefunktionen, die ihre Prüfung
schon hinter sich haben. Der Preis sind neun Abfragen auf einer Seite; das ist
die richtige Seite des Tauschs.

**Entscheidung und Frist sind zweierlei.** Eine **Entscheidung** entsteht nur,
wenn der Vorgang dieser Identität einen Übergang anbietet (4.0) — die
Startseite nennt keine Arbeit, die ein anderer tun muss. Eine **Frist** wird
gezeigt, auch wenn ein anderer handelt (5.1.6): wer den Einsatz sieht, soll
sehen, dass die Höchstüberlassungsdauer abläuft.

**Kein Statuswechsel.** Der Arbeitsvorrat ist eine Sicht. Er stellt fest, was
offen ist (2.4, Regel 1: der Ablauf einer Frist erzeugt keinen Statuswechsel,
nur Arbeit), und verlinkt die Stelle, an der entschieden wird.

### Gestaltung: von der Dichte zur Ruhe

Vorgabe aus dem Gespräch: modern, aufgeräumt, man soll gern damit arbeiten —
Personio und Candis als Vorbild aus anderen Branchen. Das Designsystem hat
deshalb seinen ersten Grundsatz getauscht: **Ruhe vor Dichte**. Wer viel sehen
will, schaltet auf die kompakte Dichte; die Vorbelegung ist Übersicht.

| Vorher (Carbon-Linie) | Jetzt |
|---|---|
| Zeilenpolster 10 px, Spalten 16 px | 13 px / 18 px; kompakt weiter 32-px-Zeilen |
| Radien 7–10 px | Token `--rund` 14 px, `--rund-klein` 9 px, Pillen für Chips |
| Spaltenköpfe in Versalien, 10,5 px | Satzschrift, 12 px — liest sich wie eine Liste, nicht wie ein Formular |
| Feldnamen in Versalien | Wörter, 12,5 px, Normalschnitt |
| `legend` als Pille | Kartenüberschrift aus Text |
| Trennlinie über jeder `h2` | Weißraum; `h1` auf 26 px |
| harte Linien (#d2d9d6) | weiche Linien (#e3e9e7), hellerer Grund, weicherer Schatten |
| Statuschips mit Rahmen | randlose Pillen, Fokusring in der Akzentfarbe |

Die Fachseiten wurden dafür **wieder nicht angefasst** — der Umbau liegt
vollständig in [app/globals.css](app/globals.css). Nur die Startseite hat
eigene Klassen, und das ist Absicht: eine Fachseite bleibt Fachcode, die
Startseite **ist** Gestaltung.

### Geprüft

- `lib/worklist/items.test.ts` (11 Fälle, ohne Datenbank): Entscheidung nur mit
  Übergang, Frist auch ohne, Vorlauf aus dem Regelwerk (eine Nachweisart **ohne**
  Vorlauf läuft nicht ab), Equal Pay nur ohne Vergleichsentgelt, überfällig
  zuerst, Kachelzählung.
- `tests/services/worklist.test.ts` (3 Fälle, echte Datenbank): der Disponent
  des zweiten Lieferanten sieht die ablaufende Urkunde des ersten **nicht**,
  der Vendor Manager und der eigene Lieferant sehen sie.
- `npm test` 1 329 · `npm run test:services` 417 · `npm run test:aueg` 267
  Szenarien (120 grün, 147 ausstehend, unverändert) · `tsc --noEmit` ·
  `npm run build` (17 Routen).
- Im Browser: `/heute`, `/zeiten`, `/abrechnung` in hell und dunkel, keine
  Konsolenmeldung.

### Offen

- Die Posten verlinken die **Fachseite**, nicht den einzelnen Vorgang: die
  Seiten haben keine Anker je Objekt. Nächster Schritt dorthin.
- Fristbalken und Gruppierung nach Fläche in der Liste; Mandantenwahl in der
  Kopfzeile (aus der vorigen Einheit offen).
- Hausfarben und Logo weiterhin offen.

---

## 2026-12-07 — Die Anwendung bekommt die Gestalt des Entwurfs

### Gemacht

Die laufende Anwendung sah aus wie eine Prüfoberfläche, weil sie eine war.
Jetzt trägt sie das Designsystem aus [design/oberflaeche.html](design/oberflaeche.html):

- **[app/globals.css](app/globals.css)** als Designsystem: Farbtoken für hell
  und dunkel, Zeilenraster, Tabellen, Formularteile, Hinweise, Status,
  Aufklappen. Der Kniff: die Fachseiten schreiben fast kein `className`
  (123-mal `hint`, 116-mal `field`, sonst nichts), gestaltet wird deshalb über
  die **Elemente** — `table`, `fieldset`, `label.field`, `details`. Keine der
  5 346 Zeilen Fachcode in `app/*/page.tsx` musste dafür angefasst werden.
- **[app/layout.tsx](app/layout.tsx)** als Gerüst: linke Navigation in vier
  Gruppen, Kopfzeile mit Identität, Darstellung und Dichte.
- **[app/navigation.tsx](app/navigation.tsx)**: Markierung der offenen Fläche,
  **Befehlsleiste** (Strg+K) über alle Arbeitsflächen samt Stichwörtern, und
  die beiden Schalter. Die Wahl steht am Wurzelelement und wird im Browser
  behalten; ein kleines Skript setzt sie vor dem ersten Bild, sonst blitzt die
  helle Fassung auf.
- **[app/bereiche.ts](app/bereiche.ts)**: die Arbeitsflächen als eine Liste,
  aus der Navigation und Befehlsleiste zugleich entstehen.
- **`Status`** in [app/ui.tsx](app/ui.tsx) ist jetzt ein Chip, dessen Farbe die
  **Lage** zeigt (erledigt, wartend, hakend). Der Zustand steht weiter
  ausgeschrieben daneben — Farbe allein trägt keine Aussage (2.3). Alle zwölf
  Seiten benutzen den Baustein und profitieren sofort.

### Woran die Maße hängen

Recherchiert statt geraten:

| Quelle | Übernommen |
|---|---|
| IBM Carbon, Data table (Stand 30.09.2026) | Zeilenhöhen 40 px normal / 32 px kompakt, Kopfzeile in Zeilenhöhe, 14 px Zeilentext, 16 px Spaltenabstand |
| Erhebungen zu Werkzeugoberflächen 2026 | Dichte ja, aber mit Rangfolge; Farbe bleibt dem Zustand; Zusammenfassung vor Detail; Befehlsleiste **neben** dem Menü, nicht an seiner Stelle |
| Nutzerstimmen zu zvoove (ex-Landwehr) | als komplex, nicht immer logisch aufgebaut und optisch veraltet beschrieben, mit hohem Schulungsaufwand — die Lücke, die diese Oberfläche nicht wiederholen soll |

### Geprüft

`tsc --noEmit` sauber · `npm test` 1318 grün · `npm run build` baut alle
14 Routen · im Browser angesehen: Zeiten, Abrechnung, Überlassungsverträge,
hell und dunkel, Befehlsleiste mit „urkunde" findet die Überlassungsverträge.

Zwei Dinge fielen dabei auf und wurden behoben: Knöpfe in Tabellenzeilen waren
als gefüllte Hauptaktion zu laut (Zeilenaktionen bleiben jetzt leise), und ein
`span.hint` in einer Zelle lief aus der Tabelle heraus.

### Offen

- Eine **Startseite „Heute"** mit dem Arbeitsvorrat gibt es im Entwurf, in der
  Anwendung noch nicht; die Startseite zeigt weiter Identität und Rechte
- Mandantenwahl in der Kopfzeile fehlt (der Entwurf zeigt sie)
- Kacheln, Freigabestufen und Fristbalken aus dem Entwurf sind noch nicht in
  den Fachseiten; dafür müssten die Seiten selbst angefasst werden
- Hausfarben und Logo weiterhin offen

---

## 2026-12-07 — Vom „Betreiber" zum **Vendor Manager**

### Gemacht

Die Partei, die das Programm führt, hieß „Betreiber". Das Wort klingt nach
Hausmeisterei und sagt nichts über die Aufgabe. Sie heißt jetzt durchgehend
**Vendor Manager** — der Begriff, den der Markt für diese Rolle nutzt.

**909 Ersetzungen in 113 Dateien**: SPEC.md, PROGRESS.md, CLAUDE.md,
Oberfläche, Dienste, Kommentare, Fixtures, Seed, der Entwurf unter
`design/` und die vier `.feature`-Dateien.

Formen: „des Betreibers" → „des Vendor Managers", Komposita mit Bindestrich
(`Vendor-Manager-Stufe`, `-Mandant`, `-Administrator`), „Betreibermodell" →
„Vendor-Management-Modell".

### Was ausdrücklich **nicht** mitgewandert ist

| Bleibt | Grund |
|---|---|
| Bezeichner `operator`, `operatorAdmin`, `operatorCoordinator` | Englisch und richtig; das Glossar bildet „Vendor Manager → `operator`" ab. Ein Umbenennen hieße Enum-Werte in der Datenbank und eine Migration ohne fachlichen Gewinn |
| Rollennamen `MSP-Administrator`, `MSP-Disponent` | 347 Stellen, und die Kürzel **MA** und **MD** hängen daran. MSP ist ein zutreffendes Zweitwort für dieselbe Partei |
| Kürzel MA, MD, KE, KB, LA, LD | unverändert |

### Änderung an `tests/aueg/` — Begründung nach CLAUDE.md, Regel 1

In den vier `.feature`-Dateien wurde „der Betreiber" zu „der Vendor Manager".
Das ist **keine** Änderung an einer AÜG-Regel, sondern eine Änderung der
Spezifikation beim Begriff: SPEC.md führt den neuen Namen im Glossar, die
Szenarien folgen ihm. Kein Szenario hat seinen Inhalt geändert, keines wurde
grün gemacht. Stand danach wie davor: 267 Szenarien, 120 grün, 147
ausstehend.

### Geprüft

`tsc --noEmit` sauber · `npm test` 1318 grün · `npm run test:services` 414
grün · `npm run test:aueg` unverändert. Zwei Testvariablen hießen
`beimBetreiber` und `fuerBetreiber` und wurden zu `beimVendorManager` und
`fuerVendorManager` — deutsche Bezeichner, die es nach CLAUDE.md ohnehin
nicht geben sollte.

### Offen

- Wenn die Rollen mitziehen sollen: `MSP-Administrator` → `Vendor-Manager-Administrator`
  wäre eine zweite Runde über 347 Stellen, die Kürzel MA und MD blieben
- Hausfarben und Logo weiterhin offen

---

## 2026-12-07 — Entwurf der Oberfläche

### Gemacht

Ein **Entwurf, wie die Anwendung später aussehen soll** —
[design/oberflaeche.html](design/oberflaeche.html), eine einzelne Seite zum
Durchklicken, unabhängig von der laufenden Anwendung. Sie zeigt neun
Arbeitsflächen: Heute, Zeiten und Journale, Abrechnung, Überlassungsverträge,
Einsätze, Bedarfsanfragen, Stammdaten, Nachweise, Protokoll.

Anlass: die gebaute Oberfläche ist eine Prüfoberfläche für die Fachlogik, mit
ihr lässt sich nichts beurteilen. Zuerst die Gestalt klären, dann umbauen.

### Entscheidungen im Entwurf

| Thema | Entscheidung |
|---|---|
| Grundriss | feste linke Navigation in drei Gruppen, Kopfzeile mit Mandant und Identität, rechts Liste und Beleg |
| Dichte | Arbeitswerkzeug, nicht Marketingseite: kleine Schrift, Tabellen, wenig Fläche |
| Farbe | kühle Graustufen, Blaugrün als einzige Akzentfarbe, Ampelfarben nur für Zustände |
| Schrift | IBM Plex Sans, Condensed für Titel und Spaltenköpfe, Mono für alle Zahlen und Nummern |
| Zustände | immer als Form **und** Text (Chip, Randstreifen, Balken), nie nur als Farbe |
| Fachlichkeit | jede Besonderheit steht als „Warum?" am Ort, mit Verweis auf SPEC und Gesetz |
| Datentrennung | die Identität oben rechts schaltet die Ansicht um; was einer Partei nicht zusteht, ist nicht da |
| Dunkel und hell | beide vollständig, nicht invertiert |
| Hausfarben | vorerst neutral, Augustas Farben und Logo sind nachträglich einsetzbar |

### Offen

- Rückmeldung zur Richtung, dann die laufende Anwendung darauf umbauen
- Hausfarben, Logo und Schrift von Augusta oder bewusst neutral — nicht entschieden
- Handy bisher nur lesend gedacht, Tablet mitgeplant
- Frage 17 (Ablauf der Satzabweichung) bleibt offen; der Entwurf zeigt sie
  bereits so, wie sie gedacht ist: zwei Genehmigungen, bis dahin der Satz der
  Preisanlage

---

## 2026-12-04 — Kapitel 4.8 zu Ende: Organisationsvertrag und Preisanlage

### Gemacht

Die beiden letzten Objekte aus Kapitel 4, die ein Statusmodell hatten, aber
keinen Weg, es auszulösen: **Organisationsvertrag** (4.8.1) und
**Preisanlage** (4.8.3). Beide gepflegt wurden sie bisher nur im Seed. Jetzt
gibt es [agreements.ts](lib/services/agreements.ts) — anlegen, in Kraft
setzen, kündigen, und die beiden **Systemübergänge** im Übergangslauf. Damit
laufen **alle sieben** aus 4.0 Regel 10.

Auf der Stammdatenseite steht unter jeder der beiden Listen jetzt ein
Abschnitt „Führen" mit Zustand, möglichen Übergängen und dem, was einem
Inkraftsetzen entgegensteht — in der Sprache der Spezifikation, nicht als
fehlender Knopf.

### Drei Dinge, die fachlich tragen

**1. Keine Kettenwirkung** (4.8.1). Die Kündigung eines Organisationsvertrags
beendet **keinen** Überlassungsvertrag der Gegenpartei: einen Vertrag zwischen
zwei Dritten beendet der Vendor Manager nicht, indem er seinen eigenen beendet
(1.2). Bestehen noch aktive, eskaliert der Dienst an `MA` — und zwar nur
dann; die Bedingung steht in 4.8.1 und kann im Katalog nicht stehen, weil der
die Verträge nicht kennt.

**2. Status und Gültigkeit sind zweierlei** (4.8.3). Das Inkraftsetzen einer
Preisanlage **befristet die Vorgängerin** auf den Tag davor, lässt sie aber
`active`: abgelöst ist sie erst, wenn die neue wirklich gilt — und das besorgt
der Systemübergang. Am Beispielstand zu sehen: PL-K-1001-2026 gilt bis
31.12.2026 und ist aktiv, PL-K-1001-2027 gilt ab 01.01.2027 und ist es auch.
Für Leistungstage vor dem Stichtag bleibt die alte maßgeblich (3.9).

**3. Eine Preisrunde erzeugt, sie ändert nicht.** Es gibt deshalb keine
Änderungsfunktion für eine Anlage — die neue Anlage ist der Weg. Die Sätze
kommen als Zeilen „Stufe;Satz", dieselbe Form wie die gelieferten Zeilen im
Stundeneingang; ein Formular je Satz wäre eine Oberfläche, die 3.3 nicht
fordert.

### Ein Widerspruch im eigenen Code

Die Ablauf-Übergänge trugen in meinem Benachrichtigungskatalog „keine
Nachricht" — begründet damit, dass 4.8.1 bis 4.8.3 in der Spalte
„Nebenwirkungen" nur die Wirkung nennen. **Das war zu kurz gelesen:** die
Tabelle zu 4.0 Regel 10 ist ebenfalls Kapitel 4 und nennt sie ausdrücklich —
beim Organisationsvertrag und bei der Preisanlage an `MA`, beim
Überlassungsvertrag an `MA`, `KE` und `LD`. Alle drei Zeilen sind berichtigt;
die gestrige Zeile zum AÜV war derselbe Fehler.

Dazu eine Lücke im Datenmodell: 4.8.1 macht den **Kündigungsgrund** zur
Vorbedingung, das Objekt führte ihn nicht. Drei Spalten ergänzt
([Migration](prisma/migrations/20261204090000_vertragskuendigung/migration.sql),
datenerhaltend).

### Prüfungen

| Lauf | Ergebnis |
|---|---|
| `npm test` | 1 318 Prüfungen (**+15**: die beiden Statusmodelle) |
| `npm run test:services` | 414 Prüfungen (**+16**: Anlage, Überlappung, Kündigung ohne Kettenwirkung, Preisrunde, Ablösung) |
| `npm run test:aueg` | 267 Szenarien, kein Fehlschlag |
| `npx tsc --noEmit` | sauber |

### Offen

- **Die Genehmigung der Satzabweichung** (*Frage 17*): Felder ja, Ablauf nein.
- **Die Unterrichtung nach § 12 Abs. 2 AÜG** ist spezifiziert, nicht gebaut.
- **Zuschlagssätze** legt der Preisanlagendienst noch nicht an — nur
  Grundleistungssätze; die Zuschlagspositionen kommen weiterhin aus dem Seed.
- **Die Lieferung als Datei** im Stundeneingang (*offene Fragen 1 und 2*).
- Rund 70 Kommentarstellen sagen weiter „offene Frage N" für entschiedene
  Fragen.

---

## 2026-12-03 — Der Stundeneingang: Zeiten und Freigabe aus einer Lieferung

### Gemacht

Die erste der drei Schnittstellen aus *Frage 7* — „der Kunde liefert die
Zeiten als Stundenjournal, das System liest sie ein". Sie hing am Zeitmodell
und ist jetzt gebaut, zusammen mit dem, was in derselben Lieferung steckt: der
**Freigabe**. „Das Zumailen der Stundenjournale entspricht gleich der Freigabe
der Stunden durch den Entleihbetrieb" (fachliche Prüfung, 27.11.2026) —
*Frage 47*, die damit ebenfalls umgesetzt ist.

**Ein Vorgang, vier Dinge** ([journalIntake.ts](lib/services/journalIntake.ts)):
aus den gelieferten Zeilen entstehen **Zeitpositionen**, aus dem gelieferten
Schriftstück ein **Dokument** (3.10, neue Nachweisart `timesheetJournal`),
aus beidem der **Journaleingang** (3.8) — und das Journal wird eingereicht,
wobei die **Kundenstufe entschieden entsteht**.

### Vier Entscheidungen, die im Bauen fielen

**1. Die Kundenstufe trägt keine entscheidende Person.** Sie entsteht als
`approved`, mit dem Eingang als Vermerk und `decidedBy = null`. Das ist der
genaue Sachverhalt: die Entscheidung ist die des Kunden und liegt im
gesendeten Journal; **niemand im System** hat sie getroffen. Den Vendor Manager
dort einzutragen wäre die Behauptung, er habe für den Kunden entschieden — und
genau das verbietet 2.1.

**2. Ohne Eingang wird nicht eingereicht.** Führt der Kunde
`customerApprovalMode = journalReceipt`, verweigert `submitTimesheet` die
Einreichung, solange kein Eingang erfasst ist: die Kundenstufe hätte sonst
keine Grundlage. Und die Stufenfolge muss **mindestens eine Vendor-Manager-Stufe**
tragen — sonst entschiede der Eingang das ganze Journal, und das
Vier-Augen-Prinzip (2.4 Regel 5) wäre weg statt verschoben.

**3. Die Sperre steht in 4.4, nicht im Pflichtkatalog.** Der erste Entwurf
hatte sie in 5.4.4 als Katalogzeile — dort prüft P10 aber Nachweise an
Lieferant, Kandidat und Einsatz, nicht die Freigabeform eines Kunden. Dieselbe
Regel an zwei Stellen zu führen heißt, sie irgendwann zweimal verschieden zu
haben. Die Katalogzeile ist jetzt Information, die Sperre steht am Einreichen.

**4. Was unter einem Schichtmodell mit gelieferten Uhrzeiten geschieht, wird
gesagt.** Die Stunden sind dort die Sollzeit des Fensters — „unabhängig davon,
wann eingestempelt wurde" (3.8). Eine Zeile mit Uhrzeiten wird deshalb nicht
übernommen; der Eingang **meldet** das je Zeile, statt es stillschweigend zu
tun. Wer eine Lieferung schickt, soll erfahren, was aus ihr wurde.

**Eine fehlerhafte Zeile macht die Lieferung nicht unbrauchbar**: sie wird mit
ihrer Nummer benannt, die übrigen bleiben erfasst — und das Journal wird
**nicht** eingereicht. Eine Lieferung mit Lücke einzureichen hieße, eine
Erklärung über Zeiten abzugeben, die nicht gelesen werden konnten.

### Am laufenden Stand vorgeführt

Lieferung zu E-2026-0005 (Nachtschicht Halle 2), drei Zeilen aus nur einem
Datum je Zeile:

| | |
|---|---|
| Eingelesen | 3 Zeilen → 3 Sollzeitpositionen, je 8,00 h aus dem Fenster 22:00–06:30 abzüglich Pause |
| Zuschlag | NACHT 6,50 h je Tag — die Pause um 02:00 liegt im Zuschlagsfenster (Frage 50) |
| Eingang | DOK-2026-0008, „Zeitwirtschaft Nordwerk, Frau Keller", 02.12.2026 |
| Kundenstufe | **genehmigt am 2026-12-02**, Vermerk „Journaleingang vom 2026-12-02 …" |
| Vendor-Manager-Stufe | offen — sie tritt hinzu, sie ersetzt nicht |

Eine zweite Lieferung (E-2026-0003) hat der Einreichung widersprochen: in den
Zeitraum fällt eine **Unterbrechung** des Einsatzes, und in ihr wird keine
Arbeitsleistung erbracht (4.3). Der Eingang blieb erfasst, das Journal
`erfasst` — genau so soll es sein.

### Prüfungen

| Lauf | Ergebnis |
|---|---|
| `npm test` | 1 303 Prüfungen (**+11**: die gelieferten Zeilen) |
| `npm run test:services` | 398 Prüfungen (**+9**: Einlesen, Eingang, Kundenstufe, Sichtbarkeit) |
| `npm run test:aueg` | 267 Szenarien, kein Fehlschlag |
| `npx tsc --noEmit` | sauber |

Der Beispielstand zeigt jetzt **beide** Freigabeformen: Nordwerk über den
Journaleingang (Vorbelegung), Südharz im System.

### Offen

- **Die Lieferung als Datei.** Der Prototyp liest Text; eine Ablage hat er
  nicht (*offene Fragen 1 und 2*). An der Fachlichkeit ändert das nichts — eine
  CSV-Datei aus einer Zeitwirtschaft hat dieselben Spalten.
- **Die Genehmigung der Satzabweichung** (*Frage 17*): Felder ja, Ablauf nein.
- **Organisationsvertrag (4.8.1) und Preisanlage (4.8.3)** haben Statusmodelle,
  aber keinen Dienst; ihre beiden Systemübergänge fehlen im Übergangslauf.
- **Die Unterrichtung nach § 12 Abs. 2 AÜG** ist spezifiziert, nicht gebaut.

---

## 2026-12-03 — Das Zeitmodell gebaut: Sollzeiten, Pausenlage, Rundung

### Gemacht

Die *Fragen 60 und 61* waren seit dem 2. Dezember entschieden, aber das
Zeitmodell gab es nur auf dem Papier: in 3.8 beschrieben, im Schema nicht
vorhanden. Damit hingen drei weitere Entscheidungen in der Luft — die
Stundenrundung (*Frage 48*), die Pausenlage für die Zuschläge (*Frage 50*)
und die Sollzeiten selbst. Alle vier sind jetzt umgesetzt.

**Das Objekt** (`TimeModel` mit `TimeModelWindow` und `TimeModelBreak`,
Migration
[20261203150000_zeitmodell](prisma/migrations/20261203150000_zeitmodell/migration.sql)):
die Vorgabe des Kunden je Standort, mit Arbeitszeit- und Pausenfenstern je
Wochentag und zwei Erfassungsarten. Gepflegt wird es auf der Stammdatenseite,
gewählt am Einsatz (Vorbelegung) und je Zeitposition (änderbar).

**Die Rechnung** steht in zwei neuen Modulen, die nichts lesen und nichts
schreiben — dieselbe Linie wie `lib/aueg/`:
[rundung.ts](lib/timetracking/rundung.ts) (Einheit, Richtung, Ebene) und
[zeitmodell.ts](lib/timetracking/zeitmodell.ts) (Sollzeit eines Tages,
Pausenlage). Die Zuschlagsableitung schneidet die Pause jetzt **aus dem
Zuschlagsfenster heraus**, statt sie pauschal abzuziehen.

### Vier Entscheidungen, die im Bauen fielen

**1. Die Sollzeit ist keine Eingabe.** Trägt die Position ein Schichtmodell,
kommen Beginn, Ende, Pause und Stunden aus dem Fenster des Wochentags — was
jemand eintippt, zählt nicht. Führt das Modell für diesen Tag kein Fenster,
wird die Position **zurückgewiesen**: ein Tag ohne Schicht ist kein
Schichttag, und eine Sollzeit von null Stunden wäre etwas anderes als keine.

**2. Mehrarbeit und Minderzeit sind eigene Positionen** (*Frage 61*), mit
einer neuen Spalte `entryKind`. Das **Vorzeichen** steht dort und nicht an
`hours`: eine negative Stundenzahl in der Datenbank wäre eine Menge, über die
jede Rechnung zweimal nachdenken müsste. Die Minderzeit ist eine
**Tagessumme** — ein Abschnitt innerhalb des Fensters würde mit der Sollzeit
überlappen (Invariante 4) —, und sie nennt **keinen Grund**: ein
Abwesenheitsgrund käme sonst durch die Hintertür zurück, den die Entscheidung
zu *Frage 21* ausdrücklich ausschließt.

**3. Die Rundungsebene „je Journal" ist entfallen.** *Frage 48* nannte drei
Ebenen; seit dem Umbau zu *Frage 62* führt die Aufstellung **eine Position je
Leistungstag** (3.9), und eine Rundung auf der Journalsumme ließe sich darauf
nur mit einer erfundenen Verteilungsregel zurückrechnen. Lieber eine Ebene
weniger als eine Regel, die niemand entschieden hat. Einheit und Richtung sind
unverändert; die Begründung steht in 3.3 und in der Migration.

**4. Wo gerundet wird, hängt an der Ebene.** Bei `segment` trägt die Position
die gerundete Dauer, bei `calendarDay` die genaue — und gerundet wird erst die
Tagessumme der Abrechnung. Die Minuten vorher wegzuwerfen wäre ein zweiter
Fehler. Dafür rechnet die Abrechnung die Leistungstage jetzt an **einer**
Stelle (`tageDesJournals`): zwei Fassungen derselben Rechnung — eine beim
Erstellen, eine beim Abgleich (4.5.2) — wären irgendwann auseinandergelaufen,
und der Abgleich hätte einen Fehler gemeldet, den es nicht gibt.

### Zwei Fehler, die die Tests gefunden haben

**Die Pause der Nachtschicht verschwand.** Ein Fenster von 22:00 bis 06:30
liegt auf der 48-Stunden-Achse bei 1320–1830; die Pause um 02:00 steht im
Modell als 120–150 und gehört zum **Folgetag**. Ohne Verschiebung fiel sie aus
dem Fenster heraus — die Sollzeit wäre eine halbe Stunde zu lang gewesen und
der Nachtzuschlag eine halbe Stunde zu hoch.

**Die Zehntelstunde rundete falsch.** `7,2 / 0,1` ergibt in Gleitkomma
71,99999999999999, und „abrunden" hätte daraus 7,1 gemacht — eine verlorene
Zehntelstunde aus reiner Darstellung. Gerundet wird deshalb auf einer
eingenordeten Schrittzahl.

### Am laufenden Stand vorgeführt

Der Seed führt jetzt drei Zeitmodelle: Frühschicht (06:00–14:30, Pause 09:00),
Nachtschicht (22:00–06:30, Pause **02:00** — mitten im Zuschlagsfenster) und
eine minutengenaue Erfassung im Lager. Durch die Oberfläche gegangen, Journal
zu E-2026-0005 (Nachtschicht):

| Position | Art | Form | Stunden | Zuschlag |
|---|---|---|---|---|
| 02.11. | Sollzeit | Abschnitt 22:00–06:30, Pause 30 min | 8,00 | NACHT **6,50** h abgeleitet |
| 02.11. | Mehrarbeit | Abschnitt 06:30–08:30 | 2,00 | — |
| 02.11. | Minderzeit | Tagessumme | **−**1,00 | — |
| | | **Summe des Journals** | **9,00** | |

Die 6,50 sind der Beweis für *Frage 50*: das Nachtfenster 23:00–06:00 deckt
sieben Stunden, die halbe Stunde Pause um 02:00 liegt darin und geht ab. Ohne
Modell wären es sieben gewesen.

### Prüfungen

| Lauf | Ergebnis |
|---|---|
| `npm test` | 1 292 Prüfungen (54 Dateien, **+21**: Rundung und Zeitmodell) |
| `npm run test:services` | 389 Prüfungen (**+10**: Sollzeit, Abweichung, Rundung, Standortbindung) |
| `npm run test:aueg` | 267 Szenarien, kein Fehlschlag |
| `npx tsc --noEmit` | sauber |

### Offen

- **Der Stundeneingang** (*Frage 7*): die Schnittstelle, die Zeiten einliest,
  hing am Zeitmodell — sie ist jetzt baubar.
- **Die Genehmigung der Satzabweichung** (*Frage 17*): Felder ja, Ablauf nein.
- **Organisationsvertrag (4.8.1) und Preisanlage (4.8.3)** haben Statusmodelle,
  aber keinen Dienst; ihre beiden Systemübergänge fehlen im Übergangslauf.
- **Die Unterrichtung nach § 12 Abs. 2 AÜG** ist spezifiziert, nicht gebaut.
- Ein Zeitmodell wird **abgelöst**, nicht geändert (3.0) — eine
  Änderungsfunktion gibt es deshalb nicht. Ob der Prototyp ein Ablösen mit
  einem Griff anbieten soll (neues Modell, altes befristen), ist offen.

---

## 2026-12-03 — Pflege und Freigabe des Überlassungsvertrags, mit Urkunde

### Gemacht

Der AÜV war seit heute Vormittag ein Objekt mit Statusmodell, aber ohne Dienst:
anlegen, pflegen und freigeben konnte ihn niemand, und die **Urkunde**, die
4.8.2 zur Vorbedingung der Freigabe macht, erzeugte nichts. Beides ist gebaut.

**Der Dienst** ([lib/services/temporaryWorkAgreements.ts](lib/services/temporaryWorkAgreements.ts)):
anlegen, Entwurf ändern, zur Freigabe geben, freigeben, zurückziehen, kündigen
— und der Systemübergang `active` → `expired`, der jetzt im Übergangslauf
mitläuft (4.0 Regel 10; von den sieben fehlen noch Organisationsvertrag und
Preisanlage). Dazu die Seite
[/vertraege](app/vertraege/page.tsx) mit dem vollständigen Feldsatz des § 12
AÜG, beiden Freigabevermerken, der Urkunde im Wortlaut und dem, was einer
Freigabebitte heute entgegensteht.

### Drei Entscheidungen, die im Bauen fielen

**1. Die erste Freigabe ist kein Übergang.** 4.8.2 kennt `inRelease` →
`active`, aber keinen Zustand „halb freigegeben" und keinen Übergang
`inRelease` → `inRelease`. Die erste Freigabe schreibt deshalb **nur ihren
Vermerk** und wird als Änderung protokolliert (3.12, `update` mit
`changedFields`); den Statuswechsel löst die zweite aus. Einen Übergang
hinzuzuerfinden, den Kapitel 4 nicht nennt, verbietet CLAUDE.md — und er wäre
auch fachlich falsch: die Reihenfolge der beiden Freigaben hat keine Bedeutung.

**2. Die Urkunde entsteht als `submitted`, nicht als `accepted`.** Die
Anerkennung ist die Handlung des Vendor Managers ([34], 5.4.3); ein System erkennt
sein eigenes Schriftstück nicht an, und `verifiedBy` mit der freigebenden
Partei zu füllen wäre eine Behauptung über einen Prüfvorgang, den es nicht gab.
Für die Textform ist das ohne Belang — § 126b BGB verlangt eine dauerhafte
Wiedergabe, keine Prüfung durch einen Dritten —, und der Katalog in 5.4.4 gibt
`agreementDocument` keine Sperre. In 4.8.2 nachgetragen.

**3. Die Urkunde trägt ihren Wortlaut.** Neues Feld `contentText` am Dokument
(3.10, Migration
[20261203131122_urkunde_wortlaut](prisma/migrations/20261203131122_urkunde_wortlaut/migration.sql),
datenerhaltend). Ohne es wäre die „dauerhafte Wiedergabe" eine Behauptung
gewesen: der Prototyp hat keine Dateiablage (offene Fragen 1 und 2), und eine
Datenbanksicht schließt § 126b BGB ausdrücklich aus. Der Text wird **einmal**
geschrieben, mit dem Übergang, und nennt beide Parteien, beide Erklärenden mit
Zeitpunkt, die Erlaubnis des Verleihers, die Angaben des Entleihers nach § 12
Abs. 1 Satz 4 AÜG und den Arbeitsschutz nach § 11 Abs. 6 AÜG.

### Zwei Lücken, die dabei auffielen

**`temporaryWorkAgreement` fehlte als Bezugsobjektart.** 3.10 führte sechs
Arten, das Schema sieben, und 3.3 behauptete die Beziehung „1
Überlassungsvertrag : n Dokumente". Die Spezifikation ist nachgezogen, die
Invariante in [lib/masterdata/invariants.ts](lib/masterdata/invariants.ts) und
der Nachweisdienst ebenfalls.

**Die Urkunde wäre für beide Parteien unsichtbar gewesen.** Die Invariante zu
3.10 verbot `assignmentParties` für jede Vertragsunterlage — begründet mit
Fußnote [35], die aber von Vertragsunterlagen **des Lieferanten** spricht. Die
Urkunde des AÜV ist keine: sie ist die gemeinsame Urkunde der beiden Parteien
([49]). Eine Urkunde, die eine Vertragspartei nicht lesen darf, wäre keine
Wiedergabe im Sinne des § 126b BGB. Ausnahme eingebaut, eng gefasst auf
`agreementDocument` am Überlassungsvertrag.

### Am laufenden Stand vorgeführt

Der Seed führt jetzt **fünf** AÜV: vier aktive wie bisher und einen
**Entwurf** — den Nachfolger des auslaufenden Vertrags zwischen Südharz
Logistik und Rheinpersonal (dessen Laufzeit endet dafür am 31.12.2027). Ohne
ihn wäre der Weg nicht vorführbar: je Paar ist einer gültig (3.3), und alle
vier Kombinationen waren belegt.

Durch die Oberfläche gegangen: Vendor Manager gibt zur Freigabe → Einkauf von
Südharz gibt frei (Vermerk, **kein** Statuswechsel) → Disponent von
Rheinpersonal gibt frei → `aktiv`, Urkunde **DOK-2026-0007** festgeschrieben.
Der Vendor Manager bekam die Freigabe gemeldet, der Entleiher ebenfalls — die
Partei, die gerade freigegeben hat, nicht.

### Prüfungen

| Lauf | Ergebnis |
|---|---|
| `npm test` | 1 271 Prüfungen (52 Dateien, **+24**: das Statusmodell 4.8.2) |
| `npm run test:services` | 379 Prüfungen (13 Dateien, **+20**: der Dienst) |
| `npm run test:aueg` | 267 Szenarien, kein Fehlschlag |
| `npx tsc --noEmit` | sauber |

Der Diensttest prüft den ganzen Weg gegen eine echte Datenbank: Anlage,
Überlappungssperre, die benannten Hindernisse der Freigabebitte, P9 bei Bitte
**und** Freigabe, die erste Freigabe ohne Statuswechsel, die zweite mit
Urkunde, den Rückzug samt Verfall beider Vermerke, die Kündigung mit Partei
und Grund, den Ablauf im Übergangslauf und die Sichtbarkeit nach [49].

### Offen

- **Die Genehmigung der Satzabweichung** (*Frage 17*): Felder ja, Ablauf nein.
- **Organisationsvertrag (4.8.1) und Preisanlage (4.8.3)** haben Statusmodelle,
  aber keinen Dienst — sie werden weiter direkt gepflegt, und ihre beiden
  Systemübergänge fehlen im Übergangslauf.
- **Die Stundenrundung** aus dem AÜV wirkt erst mit dem Zeitmodell (3.8,
  Fragen 60 und 61).
- **Die Unterrichtung nach § 12 Abs. 2 AÜG** (Wegfall der Erlaubnis) ist
  spezifiziert, nicht gebaut.
- Die Urkunde liegt als Text in der Datenbank, nicht als Datei: eine Ablage
  hat der Prototyp nicht (offene Fragen 1 und 2).

---

## 2026-12-03 — Die Oberfläche auf die Aufstellung umgebaut, am laufenden Stand bewiesen

### Gemacht

Der Umbau vom Vormittag hatte die **Oberfläche** nicht erreicht: die Dienste
rechneten netto mit Gebühr, die Seite `/abrechnung` fragte weiter nach einem
**Steuersatz** und nannte das Ergebnis „Beleg". Das ist nachgezogen — und
dabei kamen zwei Stellen heraus, an denen nicht nur der Text, sondern das
**Verhalten** noch dem alten Zwei-Seiten-Modell folgte.

**Die Abrechnungsseite** (`app/abrechnung/page.tsx`): Aufstellung statt Beleg,
Entleiher und Verleiher als **Pflichtangaben** (es gibt eine Aufstellung je
Periode und Paar), kein Steuersatzfeld mehr, eine Spalte **Leistungstag** in
der Positionstabelle, „Preisanlage" statt „Preisposition" als Preisherkunft,
und zwei Zahlenformate statt einem: Beträge mit zwei, Preise mit bis zu vier
Nachkommastellen (Frage 53 gegenüber 3.3).

**Die Stammdatenseite**: „Organisationsverträge" mit einer Spalte
**Gebührensatz**, „Preisanlagen" statt „Preislisten". Der Hinweis dort sagte
bis heute, es gebe **zwei** Vertragsstrecken und „ein Direktvertrag zwischen
Kunde und Lieferant ist nicht vorgesehen" — das Gegenteil von 1.2: genau
dieser Vertrag ist der Überlassungsvertrag, und ohne ihn wäre der Vendor Manager
Partei der Überlassungskette. Dazu die Startseite, die Nachweisseite und die
Zeitenseite, auf der noch „Gerundet wird nicht (offene Frage 48)" stand.

### Zwei Verhaltensfehler, keine Textfehler

**1. Fußnote [2] verdeckte dem Kunden den Satz, den er genehmigen muss.** Die
Fußnote hing `agreedHourlyRate`, `agreedRateCardItemRef` und
`rateDeviationReason` in ihre verdeckte Feldliste, begründet mit der
**Marge**: die Differenz zwischen Einkaufs- und Verkaufsseite ging
Kundenrollen nichts an. Die Marge gibt es nicht mehr ([48] an der Stelle von
[41] und [42]), und die Abweichung nach oben genehmigt nach *Frage 17* der
**Genehmiger des Kunden selbst**. Ein Feld zu verdecken, das dieselbe Rolle
genehmigen muss, ist kein Schutz, sondern ein Widerspruch. Verdeckt bleibt nur
noch die Personenidentität ([43]).

**2. Fußnote [7] verdeckte Felder, die es nicht mehr gibt.**
`customerRateCardItemRef` und `customerHourlyRate` sind mit der Migration vom
03.12.2026 verschwunden; die Kostenstelle bleibt verdeckt (3.7, [14]).

Beide Stellen sind mitsamt ihren Tests in `lib/visibility/staffing.test.ts`
berichtigt — die Tests prüften die alte Sichtbarkeit und wären sonst zum
Beweis einer entfallenen Regel geworden. (Das sind Tests **neben** dem Code;
die AÜG-Tests in `tests/aueg/` sind unberührt.) Dazu kleiner: das
Periodenmodell sagt „Abrechnungsaufstellung" statt „Abrechnungsbeleg" in der
Vorbedingung, die auch in der Oberfläche erscheint.

### Am laufenden Stand bewiesen

Die Migration ist auf die Entwicklungsdatenbank angewandt (eigener Eintrag
unten), und der ganze Weg ist danach **durch die Oberfläche** gegangen:
Stundenjournal zu Einsatz E-2026-0005 angelegt, zwei Zeitpositionen
(Tagessumme 8 h am 02.11., Nachtschicht 22:00–06:30 mit 30 min Pause am
03.11., daraus **ein abgeleiteter** Nachtzuschlag), eingereicht, in zwei
Stufen genehmigt (Bedarfsträgerin des Kunden, dann Vendor-Manager-Koordinator),
Aufstellung erstellt:

| | |
|---|---|
| Aufstellung | AS-000001, Nordwerk Metall ← Rheinpersonal, Überlassungsvertrag AUEV-1001-2001 |
| Positionen | 3, je Leistungstag und Leistung: 02.11. Grundleistung 8 h × 31,90 = 255,20 · 03.11. NACHT 7 h × 7,975 = **55,83** · 03.11. Grundleistung 8 h × 31,90 = 255,20 |
| Nettosumme | 566,23 EUR — die Summe der **gerundeten** Positionen (Frage 53) |
| Gebühr | 16,99 EUR = 3 % von 566,23, ausgewiesen und nicht gestellt |

Der Zuschlagsbetrag ist der Beweis für die Rundungsregel: 7 × 7,975 = 55,825,
kaufmännisch 55,83 — und der Preis steht mit vier Stellen daneben, ungerundet.

**Ein Datensatz, zwei Sichten** — geprüft: dieselbe Aufstellung beim
Lieferanten (`LD`, Rheinpersonal) zeigt dieselben Beträge und dieselben drei
Positionen, aber die **Kostenstelle leer**, dazu den Vermerk „Zugriff über die
Mandantengrenze (2.3) — protokolliert".

### Entschieden

*Frage 53* ist in Kapitel 7 von „Umsetzung offen" auf **umgesetzt** gesetzt:
`runde2` in `lib/billing/items.ts` rundet je Position, `netAmount` ist die
Summe der gerundeten Positionen. *Frage 17* bleibt „Umsetzung offen" — die
Felder stehen im Schema, aber kein Dienst verlangt die beiden
Genehmigungsvermerke, und die Oberfläche bietet sie nicht an.

### Offen

- **Die Genehmigung der Satzabweichung** (*Frage 17*): Felder ja, Ablauf nein.
- Die übrigen Punkte aus dem Eintrag unten stehen unverändert: die Urkunde zur
  Textform (4.8.2), die Stundenrundung mit dem Zeitmodell, die Abwicklungsfrist
  nach § 12 Abs. 2 AÜG.
- Kommentarstellen in `lib/` beschreiben an einigen Stellen weiter das
  Zwei-Seiten-Modell (`lib/notifications/uebergaenge.ts`,
  `lib/authz/matrix.ts`, `lib/nightly/befunde.ts`). Sie sind ohne Wirkung auf
  das Verhalten und werden mit der jeweiligen Einheit mitgezogen.

---

## 2026-12-03 — Der Code auf Frage 62 umgebaut

### Gemacht

Die Spezifikation vom Vormittag ist im Code angekommen: Datenmodell,
Statusmodelle, Preisauflösung, Abrechnung, K1 und die Berechtigungsmatrix.
**47 Dateien**, rund 3 700 Zeilen hinzugekommen, 2 700 entfallen. Alle drei
Testläufe grün:

| Lauf | Ergebnis |
|---|---|
| `npm test` (ohne Datenbank) | 1 247 Prüfungen, 51 Dateien |
| `npm run test:services` (eigene Testdatenbank) | 359 Prüfungen, 12 Dateien |
| `npm run test:aueg` (Gherkin) | 267 Szenarien, **kein** Fehlschlag |
| `npx tsc --noEmit` | sauber |

Der Dienst-Lauf legt seine Datenbank selbst an und wendet `prisma migrate
deploy` an — die neue Migration ist damit **vollständig durchgespielt**, von
leer bis zum Prüflauf.

### Die vier Umbauten

**1. Der Überlassungsvertrag ist ein Objekt.** `TemporaryWorkAgreement` mit dem
Feldsatz des § 12 AÜG, Statusmodell in
[lib/status/temporaryWorkAgreement.ts](lib/status/temporaryWorkAgreement.ts):
`draft` → `inRelease` → `active`. Die Freigabe ist **ein** Vorgang, den jede
Partei einmal ausführt; den Statuswechsel löst die **zweite** aus. Einen Zustand
„halb freigegeben" gibt es nicht — die Reihenfolge der Freigaben hat keine
fachliche Bedeutung, ein Zustand je Reihenfolge hätte eine behauptet. Dazu
[lib/status/masterAgreement.ts](lib/status/masterAgreement.ts) für
Organisationsvertrag und Preisanlage (4.8.1, 4.8.3).

**2. Der Einsatz speichert keinen Preis mehr.** Die beiden Preispositionen sind
weg; geblieben sind `temporaryWorkAgreementId` und `qualificationLevel`. Der
Satz wird **je Leistungstag** aus der Preisanlage des Kunden aufgelöst
([lib/billing/items.ts](lib/billing/items.ts)). Dafür lädt die Abrechnung jetzt
die **Zeitpositionen** und nicht die Journalsummen: die Gliederung der
Aufstellung ist der Kalendertag. Der Test, der das trägt, ist die Preisrunde
mitten in der Periode — 8 Stunden am 14. Oktober zu 33,90, 8 Stunden am 15. zu
36,00. Vorher wäre der ganze Monat mit dem alten Satz abgerechnet worden.

**3. Aus dem Beleg wird die Aufstellung.** `BillingStatement`: eine je Periode,
Kunde und Lieferant, netto, mit `feeRatePercent`, `feeBase` und `feeAmount`. Das
**Statusmodell ist fast unverändert** — weggefallen ist die Belegseite, und aus
den zwei Beanstandungsübergängen ist **einer mit zwei Rollen** geworden. Das war
der aufschlussreichste Teil des Umbaus: zu prüfen, freizugeben, zu beanstanden
und zu stornieren ist an einer Abrechnungsgrundlage dasselbe wie an einem Beleg.

**4. K1 prüft jetzt das richtige Dokument.** Die Kennzeichnung nach § 1 Abs. 1
Satz 5 AÜG hing am Rahmenvertrag zwischen **Vendor Manager und Lieferant** — ein
Vertrag, der sie nicht tragen kann, weil der Vendor Manager nicht überlässt. Der Weg
führt jetzt über `assignment.temporaryWorkAgreementRef`, und K1 prüft zusätzlich
`designatedAsTemporaryWork`: ein aktiver Vertrag ohne die ausdrückliche
Bezeichnung kennzeichnet nichts, und genau daran knüpft § 9 Abs. 1 Nr. 1a AÜG
die Unwirksamkeit.

### Entscheidungen im Umbau

| Was | Entscheidung | Warum |
|---|---|---|
| Sichtbarkeit der Preisanlage | **beide** Parteien, Fußnote [48] statt [41]/[42] | Es gibt einen Satz je Qualifikation: der Verleiher stellt ihn in Rechnung, der Entleiher zahlt ihn — keiner darf ihn erst auf der Rechnung erfahren |
| Sichtbarkeit der Aufstellung | **beide** Parteien, ein Datensatz | Der Lieferant liest seine Rechnungsvorschau, der Kunde seine Prüfliste (3.9) |
| Kostenstelle | gespeichert, in der **Lieferantensicht** verdeckt | Eine Feldeinschränkung, keine Objektgrenze: vorher trug das die Belegseite, es gab einen Beleg, den er nie sah |
| Beanstandende Partei | aus `disputedBy` **am Datensatz**, nicht aus dem Handelnden | Die Klärung vollzieht der Vendor Manager, und er ist nicht die beanstandende Seite |
| Gebührensatz | in die Aufstellung geschrieben, nicht zur Laufzeit gelesen | Eine Satzänderung darf abgeschlossene Perioden nicht rückwirkend verschieben |
| Nummernkreis | **einer**, Kürzel `AS`, gesperrte Zeile bleibt | Die steuerliche Lückenlosigkeit entfällt mit dem Beleg; eine fortlaufende Nummer ist im Prüfgespräch trotzdem leichter zu verfolgen |
| Mehrere gültige Preisanlagen an einem Tag | die **später** beginnende gilt | Dieselbe Regel wie bei den Tarifzuordnungen (5.1.2) — aus einem Datenfehler wird eine nachvollziehbare Rechnung statt einer zufälligen |

### Geänderte AÜG-Feature-Datei — mit Begründung (CLAUDE.md, Regel 1)

`tests/aueg/revolving-door-and-strike.feature` ist geändert: die Szenarien zu K1
beschrieben den „Rahmenvertrag der Lieferantenseite". Zulässig ist das nach
Regel 1, weil sich die **Spezifikation** geändert hat (SPEC 5.3.3, K1, am
03.12.2026 mit Frage 62) — und nötig, weil die Datei sonst das **falsche
Dokument** prüft: einen Vertrag, der die Kennzeichnung nach § 1 Abs. 1 Satz 5
AÜG nicht tragen kann. Geändert wurden die Grundlage (ein Überlassungsvertrag
zwischen Entleiher und Verleiher, der die Überlassung ausdrücklich als
Arbeitnehmerüberlassung bezeichnet) und fünf Szenarien, die auf ihn Bezug
nehmen. **Kein Szenario wurde entfernt, keine Zusicherung abgeschwächt**, und
die Zahl der Szenarien ist gleich geblieben (267).

### Migration

[20261203090000_ueberlassungsvertrag_preisanlage_aufstellung](prisma/migrations/20261203090000_ueberlassungsvertrag_preisanlage_aufstellung/migration.sql)
— **nicht datenerhaltend** und deshalb mit einem Hinweis im Kopf: `Assignment`
und `BillingStatement` bekommen Pflichtspalten, für die es in bestehenden Zeilen
keinen richtigen Wert gibt. Einen zu erfinden wäre eine stille Falschangabe über
einen Vertrag, den es nicht gab.

`prisma migrate dev` wollte die Entwicklungsdatenbank zurücksetzen — nicht wegen
dieser Änderung, sondern weil eine früher angewandte Migration
(`20261126120000_lesbare_benennung`) nach der Anwendung verändert wurde und die
Prüfsumme nicht mehr passt. Die Migration ist deshalb **von Hand geschrieben**
(aus `prisma migrate diff`, mit Kopfkommentar, partiellem Index und
Nummernkreis) und im Dienst-Lauf gegen eine leere Datenbank vollständig
durchgespielt.

**Angewandt** ist sie mit `npx prisma migrate reset` auf ausdrückliche Weisung
des Auftraggebers: alle zwanzig Migrationen von leer an, danach der Seed. Der
Beispielstand steht — vier Überlassungsverträge im Status `active`, je eine
Preisanlage pro Kunde mit sieben Positionen, 3 % Gebührensatz an beiden
Lieferanten-Organisationsverträgen, fünf Einsätze mit Vertragsbezug und
Qualifikationsstufe, ein Nummernkreis bei 0.

**Ein Fehler im Seed kam dabei heraus:** der Aufräumblock löschte den
Überlassungsvertrag nicht, also schlug jeder **zweite** Lauf an der
Fremdschlüsselschranke von `Customer` fehl. Gegen eine leere Datenbank — so
läuft er im Dienst-Test — fiel das nicht auf. `temporaryWorkAgreement` wird
jetzt nach Einsatz, Aufstellung und Urkunde gelöscht und vor Kunde und
Lieferant; der Lauf ist wieder wiederholbar. Das Zählwerk am Ende nennt die
Objekte außerdem bei ihrem Namen aus 3.3 (Organisationsvertrag,
Überlassungsvertrag, Preisanlage, Abrechnungsaufstellung).

### Offen

- **Die Urkunde zur Textform** (§ 126b BGB, 4.8.2): der Übergang `inRelease` →
  `active` verlangt sie als Vorbedingung
  (`contractDocumentPresent`), und das Statusmodell führt sie. **Erzeugt** wird
  sie noch nicht — es gibt keinen Dienst, der einen Überlassungsvertrag anlegt
  und freigibt. Das ist die nächste Einheit an 3.3: Pflege und Freigabe des AÜV
  in `lib/services/masterData.ts`, mit Dokumenterzeugung.
- **Die Stundenrundung** (*Frage 48*) steht als Konfiguration am AÜV und wird
  **nicht angewandt** — sie gehört zum Zeitmodell (3.8, Fragen 60 und 61), das
  noch nicht gebaut ist.
- **Die Abwicklungsfrist und die Unterrichtung nach § 12 Abs. 2 AÜG** aus der
  Recherche zu Frage 29 sind spezifiziert, nicht gebaut.
- Rund 70 Kommentarstellen sagen weiter „offene Frage N" für entschiedene
  Fragen. Sie werden mit der jeweiligen Umsetzung mitgezogen.

---

## 2026-12-03 — Die juristischen Fragen recherchiert statt weitergegeben

### Anlass

Rückfrage des Auftraggebers: „Bezüglich der Rechtlichen Fragen. Was genau
erwartest du von mir? Bitte informiere dich doch über die aktuelle gesetzliche
Rechtsprechung." Der Einwand trifft. Fünf Fragen lagen als „juristisch zu
prüfen" beim Auftraggeber — **drei davon waren keine Entscheidungen, sondern
Nachschlagefragen.** Sie als seine Aufgabe zu führen war bequem, nicht richtig.

### Geklärt

**Frage 64 — Form des Überlassungsvertrags.** § 12 Abs. 1 Satz 1 AÜG verlangt
seit dem **1. Januar 2025** nur noch **Textform**; geändert durch Artikel 55 des
Vierten Bürokratieentlastungsgesetzes (BGBl. 2024 I Nr. 323). Textform ist
§ 126b BGB: lesbare, dauerhafte Wiedergabe in Schriftzeichen mit Nennung des
Erklärenden, **ohne** Unterschrift. Zwei protokollierte Freigaben genügen damit
— **wenn** der Vertragstext dauerhaft wiedergegeben ist. Daraus folgt eine
Vorbedingung, die vorher nicht in 4.8.2 stand: der Übergang `inRelease` →
`active` **schreibt den Vertragstext als Dokument fest**. Eine Datenbanksicht,
die sich mit dem nächsten Pflegevorgang ändert, ist keine dauerhafte Wiedergabe.

**Frage 26 — Unterbrechungen und die 18 Monate.** Die Fachlichen Weisungen der
Bundesagentur für Arbeit zum AÜG halten fest, dass kurzzeitige Unterbrechungen
„keinen Einfluss auf die Berechnung der Überlassungsdauer" haben und die
Überlassungszeiten bei Unterbrechungen von höchstens drei Monaten **addiert**
werden. Das ist die additive Lesart, die 5.1.3 und 5.2.3 ohnehin rechnen. Mit
geprüft und bestätigt: exakt drei Monate setzen **nicht** zurück, und das
Fristende folgt §§ 187 Abs. 2, 188 Abs. 2 BGB — deckungsgleich mit dem
Rechenbeispiel der Weisungen. `lib/aueg/regeln/p1Hoechstdauer.ts` rechnet so und
hat für den Grenzfall einen eigenen Test. Einschränkung im Dokument: die
Weisungen sind Verwaltungsanweisung, keine Rechtsprechung.

**Frage 29 — Erlöschen der Erlaubnis.** § 2 Abs. 4 Satz 4 AÜG: die Erlaubnis
gilt für die **Abwicklung** der erlaubt geschlossenen Verträge als fortbestehend,
höchstens **zwölf Monate**; § 4 Abs. 1 Satz 2 (Rücknahme) und § 5 Abs. 2 Satz 2
(Widerruf) verweisen darauf. Laufende Überlassungen enden also nicht von selbst
— das Systemverhalten in 5.4.2 b) war richtig, und eine automatische Beendigung
wäre falsch gewesen. Zwei Ergänzungen folgen daraus: eine **Abwicklungsfrist**
je Erlaubnissatz und die **Unterrichtung des Entleihers** nach § 12 Abs. 2 AÜG
(unverzüglich über den Wegfall, bei Nichtverlängerung, Rücknahme und Widerruf
zusätzlich über das voraussichtliche Ende der Abwicklung). Beides kann das
System auslösen; Umsetzung offen.

### Berichtigt

Die Satznummern des § 12 AÜG in 3.3 waren um eins verschoben: die
Erlaubniserklärung ist **Satz 3**, die Angaben des Entleihers **Satz 4** —
dazwischen steht Satz 2, und der ist inhaltlich wichtig: *widersprechen sich
Vertrag und tatsächliche Durchführung, ist die Durchführung maßgebend.* Das ist
der Grund, warum ein VMS Zeiten, Tätigkeit und Fristen führen muss und nicht nur
Verträge verwaltet.

Schwerer: die **Arbeitsschutzangabe** am AÜV war mit § 12 Abs. 2 AÜG begründet.
§ 12 Abs. 2 regelt etwas völlig anderes, nämlich die Unterrichtung über den
Wegfall der Erlaubnis. Richtige Fundstelle ist **§ 11 Abs. 6 AÜG**. Die falsche
Fundstelle stand keine 24 Stunden im Dokument, war aber frei erfunden.

### Offen — und nur noch das

| Frage | Was gebraucht wird |
|---|---|
| 25 Datenschutz | Entwurf liegt vor: Vendor Manager als **eigener** Verantwortlicher, Art. 6 Abs. 1 lit. f (lit. c trägt nur Verleiher und Entleiher, weil § 1 Abs. 1b AÜG nur diese verpflichtet), Informationspflicht nach Art. 14. Zu entscheiden: wer informiert den Leiharbeitnehmer, und die Löschfrist. Braucht die **Freigabe des Datenschutzbeauftragten** |
| 27 Tarifwert bei Tarifwechsel | **Keine Fundstelle** — weder Weisungen noch zugängliche Kommentarliteratur. Gehört an Verband (iGZ/BAP) oder Fachanwalt. Ein Anhaltspunkt für „Wert am Kettenbeginn": die Weisungen rechnen die Equal-Pay-Frist vom Beginn der Überlassung, nicht von einem laufenden Stichtag |
| 63 Preisrunde gegen Abweichung | Kaufmännisch, drei Lesarten in 3.3 benannt |

Die Lehre, als Regel formuliert: **„juristisch zu prüfen" ist erst dann eine
Frage an den Auftraggeber, wenn Gesetzestext, Verwaltungsanweisung und
Kommentarliteratur sie nicht beantworten.** Vorher ist es eine Rechercheaufgabe.

---

## 2026-12-03 — Frage 62: der Überlassungsvertrag, die Preisanlage, die Abrechnung

### Gemacht

Die Grundkorrektur vom 2. Dezember hat vier Kapitel als veraltet
zurückgelassen. Diese Einheit baut sie um — **in der Spezifikation**, nicht im
Code. Kein Anwendungscode geändert; Tests unverändert grün (1 243
Vitest-Prüfungen, alle AÜG-Features ohne Fehlschlag).

**Der Überlassungsvertrag (AÜV) ist jetzt ein eigenes Objekt**
(`temporaryWorkAgreement`, SPEC 3.3), je Kunde-Lieferant-Paar, mit dem Feldsatz,
den § 12 AÜG verlangt: Bezeichnung als Arbeitnehmerüberlassung, Erlaubnis-
erklärung des Verleihers, Tätigkeitsmerkmale, erforderliche Qualifikation,
wesentliche Arbeitsbedingungen einschließlich Vergleichsentgelt, Angaben zum
Arbeitsschutz. Dazu, weil sie zwischen diesen beiden wirken: Stundenrundung und
Zahlungsziel.

Drei Entscheidungen darin, die über den Feldsatz hinausgehen:

1. **Angelegt vom Vendor Manager, in Kraft gesetzt von den Parteien.** Frage 62
   hatte „vermutlich der Vendor Manager" vermutet. Richtig ist beides zugleich: der
   Vendor Manager pflegt den Vertrag, weil er das Verfahren organisiert, aber
   **wirksam** wird er erst mit der Freigabe beider Parteien (Statusmodell
   4.8.2, Fußnote [49]). Es ist ihr Vertrag.
2. **Die Erlaubniserklärung verweist auf den geführten Erlaubnissatz.** § 12
   Abs. 1 Satz 2 AÜG verlangt die Erklärung des Verleihers, er besitze die
   Erlaubnis. Als Freitext wäre sie eine Behauptung; als Verweis auf
   `supplierPermit` kann P9 sie prüfen — bei der Freigabebitte und erneut bei
   der Freigabe, weil dazwischen Wochen liegen können.
3. **Die Preise hängen nicht am AÜV, sondern am Kunden.** Eine **Preisanlage**
   („Anlage 1" zum Kundenvertrag) je Kunde, je Tag genau eine gültige; der AÜV
   nimmt sie in Bezug. Grund ist die Entscheidung zu Frage 37: ein Satz je
   Qualifikation für alle Lieferanten. Pflege je Kunde-Lieferant-Paar würde
   genau das möglich machen, was damit ausgeschlossen ist.

**Der Einsatz speichert keinen Preis mehr.** „Eine Preisänderung gilt ab dem
vereinbarten Zeitpunkt für alle Einsätze" — daraus folgt zwingend, dass der Satz
**nicht** am Einsatz konserviert werden darf. Der Einsatz trägt seine
Qualifikationsstufe, die Aufstellungsposition ihren **Leistungstag**, und der
Satz wird je Tag aus der an diesem Tag gültigen Anlage aufgelöst. Eine
abgeschlossene Periode rechnet damit weiter mit dem Satz ihrer Zeit, ohne dass
irgendwo ein Preis eingefroren wird. An die Stelle der beiden Preispositionen am
Einsatz treten der Verweis auf den AÜV und die Qualifikationsstufe.

**Aus dem Abrechnungsbeleg wird die Abrechnungsaufstellung**
(`billingStatement`, 3.9): je Periode, Kunde und Lieferant **eine**, netto, mit
ausgewiesener Gebührenbemessung (`feeBase`, `feeRatePercent`, `feeAmount`). Sie
ist **ein** Datensatz mit zwei Sichten — Rechnungsvorschau für den Lieferanten,
Prüfliste für den Kunden. Zwei Objekte wären zwei Wahrheiten über dieselben
Stunden, und die Beanstandung hätte dann zwei Gegenstände.

**Das Statusmodell des Belegs ist fast unverändert geblieben** (4.5.2) —
erstellt, in Prüfung, freigegeben, beanstandet, bestätigt, storniert. Weggefallen
ist nur die Spalte „Seite / Variante". Das ist der aufschlussreichste Teil des
Umbaus: zu prüfen, freizugeben und zu beanstanden ist an einer
Abrechnungsgrundlage dasselbe wie an einem Beleg. Falsch war nicht der
Lebenszyklus, sondern **wer den Beleg ausstellt**.

**Kapitel 4.8 ist neu**: Statusmodelle für Organisationsvertrag,
Überlassungsvertrag und Preisanlage. Drei Stellen in 3.3 vermerkten seit Monaten
„Kapitel 4 führt heute kein Modell … ist dort nachzutragen"; der Anlass, es
endlich zu tun, war die zweiseitige Freigabe — eine Freigabe, die kein Übergang
ist, wäre eine Freigabe, die nicht protokolliert wird. Das Kapitel steht hinter
4.7, weil ein Einschub 4.6 und 4.7 umnummeriert hätte.

### Entscheidungen

| Was | Entscheidung | Begründung |
|---|---|---|
| Objekt für den AÜV | eigenes Objekt `temporaryWorkAgreement`, nicht `agreementType` am `masterAgreement` | andere Parteien, anderer Feldsatz (§ 12 AÜG), andere Freigabe |
| Freigabe | beide Parteien; der Vendor Manager legt nur an | es ist ihr Vertrag, nicht der des Vendor Managers |
| Zustand „halb freigegeben" | **keiner** — `inRelease` deckt beides ab | die Reihenfolge der Freigaben hat keine fachliche Bedeutung; ein Zustand je Reihenfolge würde eine behaupten |
| Ort der Preise | Preisanlage je **Kunde**, vom AÜV in Bezug genommen | ein Satz je Qualifikation für alle Lieferanten (Frage 37) |
| Preis am Einsatz | **keiner** — Auflösung je Leistungstag | eine Preisrunde gilt ab Stichtag für alle Einsätze |
| Zuschlagssätze | werden in jede neue Anlage **übernommen**, nicht aus der alten gelesen | eine Vertragsanlage wird als Dokument ausgetauscht und muss für sich lesbar sein |
| Positionsbezogene Laufzeit | **entfallen** | sie würde „je Kunde an einem Tag genau eine gültige Anlage" aushöhlen |
| Rechnungsvorschau und Prüfliste | **ein** Objekt, zwei Sichten | zwei Objekte wären zwei Wahrheiten über dieselben Stunden |
| Umsatzsteuer | **keine** an der Aufstellung | sie gehört auf die Rechnung des Verleihers; er kennt seinen Steuerstatus, das System nicht |
| Gebührensatz | `feeRatePercent` am Lieferantenvertrag, vorbelegt 3 %, je Lieferant vereinbar | Konfiguration, kein Festwert im Code; zur Aufstellung **zum Aufstellungsdatum** übernommen, damit eine Satzänderung abgeschlossene Perioden nicht verschiebt |
| Ort der Stundenrundung | **Überlassungsvertrag**, nicht Organisationsvertrag | sie wirkt zwischen Entleiher und Verleiher (Ort von Frage 48 richtig gestellt, Entscheidung unverändert) |
| Kettenwirkung von Kündigungen | **keine** | einen Vertrag zwischen zwei Dritten beendet der Vendor Manager nicht, indem er seinen eigenen beendet; ein Einsatz ohne gültigen AÜV ist ein Befund (K1), kein Automatismus |

### Berichtigt

**K1 (Kennzeichnung, SPEC 5.3.3) war rechtlich falsch verankert.** Das Kriterium
prüfte bisher einen „aktiven **Rahmenvertrag der Lieferantenseite**" über den Weg
`assignment.agreedRateCardItemRef` → `rateCard.masterAgreementRef` — also den
Vertrag zwischen **Vendor Manager und Lieferant**. § 1 Abs. 1 Satz 5 AÜG verlangt die
ausdrückliche Bezeichnung als Arbeitnehmerüberlassung aber im Verhältnis
**Verleiher ↔ Entleiher**. Ein Organisationsvertrag kann sie nicht tragen, weil
der Vendor Manager nicht überlässt. K1 verweist jetzt auf
`assignment.temporaryWorkAgreementRef` und auf `designatedAsTemporaryWork`.
Das ist keine Verschärfung, sondern die Prüfung des richtigen Dokuments — und
sie hat die schärfste Rechtsfolge des AÜG hinter sich (§ 9 Abs. 1 Nr. 1a, § 10
Abs. 1).

**Frage 52 (Steuersatz) ist gegenstandslos.** Die Antwort „betreiberweite
Einstellung" betraf `taxRate` am Beleg. Das Feld ist entfallen, weil die
Aufstellung netto ist. Die Antwort bleibt notiert für den Fall, dass die
Rechnungsvorschau später eine Steuerzeile zur Information zeigen soll.

**Der Deckungsbeitrag je Einsatz ist aus 3.15 b) entfernt.** Er setzte eine
Spanne zwischen Einkauf und Verkauf voraus, die es nicht gibt. An seine Stelle
tritt das **Gebührenvolumen** je Lieferant und Periode.

**Die Löschfristen (6.5) stehen anders als gedacht.** Die handels- und
steuerrechtliche Aufbewahrungspflicht trifft die Rechnung des Verleihers, und
die entsteht außerhalb des Systems. Was bleibt, ist die eigene Nachweisfrist der
Gebührenbemessung — zu bestimmen, nicht aus § 147 AO abzuschreiben.

### Offen

**Zwei neue Fragen**, weil beide echte Entscheidungen sind und nicht geraten
werden:

- **Frage 63** (kaufmännisch): Was geschieht mit einem genehmigten
  Abweichungssatz, wenn eine Preisrunde den Regelsatz **über** ihn hinaushebt?
  Dann würde der Mangelberuf billiger abgerechnet als der Regelfall. Bis zur
  Antwort gilt der Wortlaut der Vereinbarung — die Abweichung bleibt stehen —,
  und 3.3 nennt den Fall ausdrücklich, statt ihn zu verschweigen.
- **Frage 64** (juristisch, für den Auftraggeber): Genügt die Freigabe beider
  Parteien im System der Form des § 12 Abs. 1 Satz 1 AÜG (seit dem
  Bürokratieentlastungsgesetz IV Textform statt Schriftform)? Erfüllt sie sie
  nicht, ist der Vertrag formunwirksam und § 9 Abs. 1 Nr. 1 AÜG macht aus der
  Überlassung ein Arbeitsverhältnis beim Entleiher. Der Feldsatz trägt beide
  Fälle: `documentRefs` nimmt eine Urkunde außerhalb auf.

**Der Umbau des Codes ist die nächste Arbeitseinheit** und größer als diese. Was
noch dem alten Modell folgt, ist benannt — in 1.2 und in der Zelle zu Frage 62:

| Stelle | Was zu tun ist |
|---|---|
| `prisma/schema.prisma` | `TemporaryWorkAgreement` neu; `rateCardScope` und `minimumHours` entfernen; am `Assignment` die beiden Preispositionen durch `temporaryWorkAgreementRef` und `qualificationLevel` ersetzen; `BillingDocument` → `BillingStatement` mit `serviceDate` an der Position |
| `lib/services/billing.ts`, `lib/billing/items.ts` | Preisauflösung je Leistungstag statt gespeichertem Satz; Gebührenbemessung; keine Steuerfelder |
| `lib/status/billingDocument.ts` | auf 4.5.2 umstellen (Zustände bleiben, die Seiten fallen weg) |
| neu: Statusübergänge zu 4.8 | drei Modelle, darunter die zweiseitige Freigabe und drei neue Systemübergänge im Übergangslauf |
| `lib/aueg/regeln/p8Konkretisierung.ts`, `lib/aueg/lesen/konkretisierungslage.ts` | K1 auf den Überlassungsvertrag umstellen |
| `tests/aueg/revolving-door-and-strike.feature` | **Änderung einer AÜG-Feature-Datei** — zulässig nach CLAUDE.md Regel 1, weil sich die **Spezifikation** geändert hat: die Szenarien zu K1 (Zeilen um 436, 455, 468, 528) prüfen den „Rahmenvertrag der Lieferantenseite" und müssen den Überlassungsvertrag prüfen. Die Begründung steht hier, der Testlauf erfolgt mit dem Umbau — nicht, um Tests grün zu bekommen, sondern weil sie das falsche Dokument prüfen |
| `lib/services/common.ts` | Beauftragung aus dem Überlassungsvertrag statt aus den Einladungen (Frage 36) |
| 2.2-Matrix im Code (`lib/authz/matrix.ts`, `footnotes.ts`) | neue Zeile Überlassungsvertrag, Fußnoten [48] und [49], [41]/[42] gegenstandslos |

Rund 70 Kommentarstellen im Code sagen weiter „offene Frage N" für inzwischen
entschiedene Fragen. Sie werden mit der jeweiligen Umsetzung mitgezogen, nicht
in einem Umbenennungslauf.

---

## 2026-12-02 — Die offenen Fragen beantwortet, das Betriebsmodell berichtigt

### Gemacht

Der Auftraggeber hat die 24 offenen Fragen aus Kapitel 7 **selbst** beantwortet,
in sechs Blöcken. Zwanzig sind entschieden; die vier juristischen (25, 26, 27,
29) klärt er selbst, bis dahin rechnet das System in der dokumentierten Lesart.
Vier Antworten waren Rückfragen — und jede einzelne hat etwas aufgedeckt, das
ohne sie falsch geblieben wäre.

**Die Grundkorrektur: der Vendor Manager ist nicht Teil der Überlassungskette.** Auf
die Frage, wie der Vendor Manager an einer Überlassung verdient, kam: „wir gehen hier
in die völlig falsche richtung. Das ist kettenverleih und ist verboten. wir
organisieren das zeitarbeitsgeschäft für den kunden. Dafür bekommen wir 3% der
abgerechneten Summe." Das ist richtig, und die Spezifikation war an dieser
Stelle falsch gebaut:

| Stand bisher | Richtig |
|---|---|
| 3.9: **Kundenseite** (Vendor Manager stellt dem Kunden) und **Lieferantenseite** (Vendor Manager gutschreibt dem Lieferanten, *Frage 6*) | Der **Verleiher stellt dem Entleiher die Rechnung selbst**. Der Vendor Manager erzeugt Rechnungsvorschau und Prüfliste und erhält 3 % der Nettosumme **vom Lieferanten** |
| 3.7: zwei Preispositionen je Einsatz — Einkaufs- und Verkaufsseite | **Ein** Verrechnungssatz je Qualifikation, im AÜV zwischen Kunde und Lieferant vereinbart, für alle Lieferanten gleich |
| 3.3: „Ein Direktvertrag zwischen Kunde und Lieferant ist **nicht** vorgesehen" | Der AÜV zwischen Entleiher und Verleiher ist der **maßgebliche** Vertrag und gehört ins System |

Überlassen darf nur, wer **Arbeitgeber** des Leiharbeitnehmers ist (§ 1 Abs. 1
Satz 3 AÜG). Ein Vendor Manager, der Stunden einkauft und weiterverkauft, wäre
Verleiher ohne Arbeitsverhältnis.

**Wie das entstehen konnte — die Lehre dieser Einheit.** Kapitel 1.2
(„Vendor-Management-Modell") stand seit dem ersten Tag als **TODO**. Das Betriebsmodell
war damit nie aufgeschrieben, und die Abrechnungskapitel sind auf einer
unausgesprochenen Annahme gewachsen: der MSP kauft ein und verkauft. Auch
CLAUDE.md trug sie — dort stand „Sub-Verleiher", was genau die Kette
beschreibt. Ein als TODO offengelassenes Kapitel ist keine Lücke in der
Dokumentation; es ist eine **ungeprüfte Annahme, auf der der Rest des Dokuments
weiterbaut**. Je grundlegender das Kapitel, desto teurer die Lücke: hier hat sie
vier Kapitel und den gebauten Abrechnungscode gekostet. Die Reihenfolge
„Spezifikation vor Code" hilft nicht, wenn die Spezifikation ihr Fundament
auslässt.

**Eingearbeitet:** 1.2 ist jetzt geschrieben (Vertragsstrecken, Geldfluss, was
das System erzeugt) und bindend. Die Kapitel 3.3, 3.7, 3.9 und 4.5 tragen je
einen Hinweis, dass sie das überholte Kettenmodell führen — samt Nennung des
betroffenen Codes, damit niemand darauf weiterbaut. Die Entscheidung zu
*Frage 6* (Gutschriftverfahren) ist **gegenstandslos**. Der Umbau steht als
**neue Frage 62** in Kapitel 7. CLAUDE.md ist berichtigt.

**Die drei weiteren Rückfragen.** Zur *Mindestabrechnung* („was ist damit
gemeint? Der Entleiher zahlt nur geleistete Stunden") — es gibt sie nicht,
`minimumHours` entfällt ersatzlos, und damit auch die Entscheidung vom
27.11.2026 über ihre Bezugseinheit: das war die Antwort auf eine Frage, die sich
nicht stellt. Zum *Steuersatz* („wir sind in deutschland und arbeiten nur mit
deutschen unternehmen") — eine betreiberweite Einstellung genügt. Zur
*AÜG-Sperre* („was ist MA und was genau wird gesperrt", „was ist ein Vorgang?")
— die Frage war in Rollenkürzeln und Fachsprache gestellt; beantwortet wurde sie
erst, nachdem die gesperrten Handlungen einzeln benannt waren.

**Berichtigt:** Der Fragetext von *Frage 34* behauptete, „die
Höchstüberlassungsdauer einer Person läuft über Kundengrenzen". Der Auftraggeber
hat widersprochen, und er hat recht: § 1 Abs. 1b AÜG zählt je **Entleiher**,
und 5.1 rechnet auch so. Der Satz ist gestrichen und die Berichtigung am Ort
vermerkt. Kundenübergreifend läuft nicht die Frist, sondern die
**Personenidentität über Lieferanten hinweg** (*Frage 18*).

**Prüfbogen.** Neu **erzeugt statt handgeschrieben**:
`scripts/pruefbogen.mjs` liest Kapitel 7 und rendert daraus
`reports/pruefbogen.html` (in `.gitignore`, das Ergebnis ist ein Artefakt).
Damit kann der Bogen nicht mehr von der Spezifikation abweichen, und die nächste
Runde kostet einen Lauf. Urteil und Anmerkung je Frage werden über die
`db`-Fähigkeit des Artefakts gespeichert; der Bogen bleibt lesbar, wenn sie
fehlt.

### Entscheidungen

| Frage | Entscheidung |
|---|---|
| 6 | **gegenstandslos** — kein Gutschriftverfahren, weil der Vendor Manager nichts einkauft |
| 10 | AÜG-Sperre übersteuert der Administrator, mit Pflichtgrund und **Befristung**; danach greift sie von selbst wieder |
| 17 | **neu gefasst:** ein Verrechnungssatz je Qualifikation; eine Abweichung genehmigen **beide Seiten** — der Genehmiger des Kunden und der Vendor-Manager-Administrator |
| 24 | bleibt: kein Periodenschluss mit hängendem Journal |
| 25, 26, 27, 29 | juristisch, **vom Auftraggeber selbst** zu klären |
| 31 | der **Nachweiskatalog** gewinnt; ein fehlender Qualifikationsnachweis warnt und sperrt nicht |
| 32 | **neun Monate**, wenn kein Branchenzuschlagstarif die stufenweise Annäherung regelt (§ 8 Abs. 4 AÜG) |
| 34 | alle Lieferanten bleiben sichtbar (wie gebaut) |
| 35 | die Standortschranke gilt nur für Vorgänge mit Standort (wie gebaut) |
| 36 | die Beauftragung ist der **Vertrag**, nicht die Einladung — ohne Vertrag keine Ausschreibung |
| 37 | der Genehmiger braucht nicht die Preisliste, sondern die **Abweichung** vom vertraglich festen Satz; Zuschläge stehen im Vertrag |
| 38 | „im Auftrag angelegt von" ist der **Auftraggeber** (wie gebaut) |
| 41 | der unterbrochene Einsatz zählt als besetzt (wie gerechnet) |
| 43 | Aufhebungs- und Reaktivierungsgrund **beides**: Feld am Lieferanten und Protokolleintrag |
| 44 | beim abgelehnten Versuch bleiben die Pflichtangaben leer, die es nicht gibt (wie gebaut) |
| 46 | der Disponent **sieht** das Protokoll zu seinen Lieferanten — Fußnote [39] wird erweitert |
| 51 | Feiertagszuschlag wird aus dem eigenen Kalender **abgeleitet** (der von *Frage 59*) |
| 52 | Steuersatz als **betreiberweite Einstellung**, nicht im Code |
| 54 | `minimumHours` **entfällt ersatzlos** |
| 55 | **kein Schlusstermin**; an seine Stelle tritt `reminderAfterDays` nach Periodenende |
| 58 | die Nachricht erreicht die **Person**, einmal — nicht die Rolle |
| 60 | Zeitmodell **am Einsatz** als Vorbelegung, **je Zeitposition änderbar** |
| 61 | Abweichung von der Sollzeit als **eigene Zeitposition daneben** |
| 62 | **neu, offen:** Feldsatz, Preisanlage, Pflege und Freigabe des AÜV — und der Umbau von 3.3, 3.7, 3.9, 4.5 |

### Umsetzungsstand

Diese Einheit hat **die Spezifikation** geändert, **keinen Anwendungscode**. Das
ist bewusst: 22 Entscheidungen auf einmal umzusetzen wäre keine Arbeitseinheit
mehr, und die größte von ihnen (*Frage 62*) ist selbst noch nicht spezifiziert.

| Aufwand | Fragen |
|---|---|
| nichts zu tun, so gebaut | 24, 34, 35, 38, 41, 44 |
| nur Spezifikation nachziehen | 31 (Zeilen in 4.7), 32 (Rangfolge in 5.2.2), 41 (`interrupted` in 4.1), 43 (Felder in 3.2) |
| Code, klein | 46 (Sichtbarkeit und ihr Test), 52 (Einstellung statt Angabe), 54 (Feld entfernen), 58 (Adressierung) |
| Code, eigene Einheit | 10 (Befristung), 17 (zwei Genehmigungen), 51 (Zuschlag ableiten), 55 (`reminderAfterDays`), 60 und 61 (Zeitmodell), **62 (AÜV und Abrechnung)** |

**Benannt, nicht stillschweigend:** etwa 70 Kommentar- und Teststellen im Code
sagen weiter „offene Frage N" für jetzt entschiedene Fragen. Sie werden mit der
jeweiligen Umsetzung mitgezogen, nicht in einem Umbenennungslauf — einige davon
sind Zusicherungen in Tests, die mit der Entscheidung ihren Inhalt ändern (etwa
`tests/services/audit.test.ts` zu *Frage 46*, das heute das Gegenteil der
Entscheidung prüft).

**Geprüft:** `npx tsc --noEmit` ohne Befund. Die drei Testläufe und der Build
sind nicht gelaufen, weil kein Anwendungscode berührt wurde; neu ist allein
`scripts/pruefbogen.mjs`, ein eigenständiges Skript außerhalb der Anwendung.

### Offen / als Nächstes

- **Frage 62 spezifizieren** — der AÜV als Objekt: Feldsatz, Preisanlage mit
  Gilt-ab-Datum, wer anlegt und freigibt. Danach der Umbau von 3.3, 3.7, 3.9 und
  4.5 samt `lib/services/billing.ts`, `lib/billing/items.ts` und
  `lib/status/billingDocument.ts`. Die größte Einheit, die das Projekt noch vor
  sich hat.
- **Zeitmodell** (60, 61) — damit wird der Stundeneingang aus *Frage 7* baubar.
- Die kleinen Nachzüge aus der Tabelle oben.
- Prüfbogen an die fachliche Prüfung: Artefakt Version 4, noch **privat** — die
  Freigabe liegt beim Auftraggeber.

## 2026-12-01 — Umbenennung Stundenzettel → Stundenjournal

### Gemacht

Die Arbeitseinheit, die der Eintrag von heute Vormittag als nächste nannte.
Der Fachbegriff ist **Stundenjournal** (Entscheidung zu *Frage 47*); „Stundenzettel"
kommt in Dokument, Code und Oberfläche nicht mehr vor. Drei Schritte, in dieser
Reihenfolge:

**1. Bezeichner** — 362 Umbenennungen in 15 Dateien: `zettel` → `journal`,
`Zettellage` → `Journallage`, `legeGenehmigtenZettelAn` →
`legeGenehmigtesJournalAn`, `LEERE_ZETTELTATSACHEN` → `LEERE_JOURNALTATSACHEN`,
die React-Komponente `Zettel` → `Journal`. Dieser Schritt ist **vollständig
compilergeprüft**: bleibt `tsc` still, ist er konsistent.

Dazu die **Objektart** im AÜG-Querschnitt: `'stundenzettel'` →
`'stundenjournal'` in `lib/aueg/querschnitt.ts` und im Gherkin-Lauf, samt dem
Muster `/Stundenzettel/`, das die deutschen Szenariotexte auf diesen Schlüssel
abbildet. Es ist eine Vokabel im Speicher, keine Spalte in der Datenbank — der
Audit-Eintrag führt weiter `objectType = 'timesheet'`.

**2. Prosa** — 48 Dateien. Das war die eigentliche Arbeit, denn der Begriff
**wechselt das Genus**: „der Stundenzettel" (maskulin) wird „das
Stundenjournal" (neutrum), und der Plural lautet „Journale". Ein Wortersatz
hätte „mehrere Stundenjournal" und „ein genehmigter Journal" erzeugt. Statt
dessen eine geordnete Regeltabelle, die Artikel, Demonstrativa,
Adjektivketten und Numerus mitzieht und den **Genitiv Plural** („der zugrunde
liegenden Journale" = mehrere) vor dem gleichlautenden Nominativ Singular
(„das Journal" = eines) prüft.

**3. Durchsicht** — und die war nötig. Siehe unten.

### Der Fehler, der dabei aufgefallen ist

Die Regeltabelle lief, die Testläufe waren grün, und die **Audits meldeten
nichts**. Beim Lesen des Diffs standen dann Sätze wie „1 Stundenjournale : n
Zeitpositionen", „Unbekannter Stundenjournal" und „Der ersetzte Journale".

Ursache: jedes Prüfmuster hieß `(?:Stunden)?Journal` — und das trifft
„Journal" und „StundenJournal", aber **nie** „Stundenjournal" mit kleinem j.
Die Hälfte aller Fundstellen war für die Prüfung unsichtbar. Richtig ist
`(?:Stundenj|J)ournal`. Damit gefunden und berichtigt: 13 Kardinalitäten und
Artikel, 6 Fehlermeldungen der Oberfläche, 19 einzelne Sätze.

**Was daraus folgt:** eine Prüfung, die nichts meldet, ist kein Beweis — sie
kann auch am falschen Ort suchen. Der Diff-Durchgang hat gefunden, was das
Muster übersah; ohne ihn wäre die Umbenennung mit falschem Deutsch grün
durchgelaufen.

Zusätzlich von Hand: 14 maskuline **Pronomen** („er", „ihn" → „es"), vier
Fundstellen über einen Zeilenumbruch hinweg und ein Possessivpronomen. Die
vier verbliebenen „er" in der Nähe von „Journal" zeigen auf den Kunden, den
Beleg, den Verweis und den Vorgang — die bleiben maskulin.

### Entscheidungen

| Thema | Entscheidung | Grund |
|---|---|---|
| Bezeichner | `timesheet` bleibt, auch `timesheetApproval` und das Prisma-Modell | „timesheet" trägt beide Benennungen; eine Umbenennung im Datenmodell wäre Aufwand ohne fachlichen Gewinn |
| Deutsche Bezeichner im Code | ziehen mit (`journal`, `Journallage`, …) | sie sind die deutsche Benennung im Code und sollen nicht auf den alten Begriff zeigen; der Compiler prüft es vollständig |
| `tests/aueg/*.feature` | mit umbenannt | **keine** Änderung, um einen Test grün zu bekommen (CLAUDE.md, Regel 1), sondern eine Begriffsänderung der Spezifikation. 267 Szenarien, 120 grün, 0 rot — vor und nach der Umbenennung dieselbe Zahl |
| Migrationsordner | `20261111093518_zeiterfassung_3_8_stundenzettel` bleibt | angewandte Historie: der Name steht in `_prisma_migrations` und darf sich nicht ändern |

### Wo „Stundenzettel" absichtlich stehen bleibt

Fünf Fundstellen, alle gewollt:

- das **Zitat** der fachlichen Prüfung („Stundenzettel an sich gibt es keine …")
  in SPEC *Frage 47* und im Eintrag von heute Vormittag — ein Zitat wird nicht
  umgeschrieben,
- die **Glossarzeile** in 1.5, die den alten Begriff als ältere Benennung nennt,
- das **Vorwort zu 3.8**, das jetzt in einem Satz sagt, dass er nicht mehr
  vorkommt,
- der **Name dieser Arbeitseinheit** im Eintrag von heute Vormittag,
- der **Migrationsordner**.

### Geprüft

`npx tsc --noEmit` still · `npm test` 1243 · `npm run test:services` 359 ·
`npm run test:aueg` 267 Szenarien (120 grün, 0 rot) · `npm run build`
erfolgreich. Alle vier Zahlen sind dieselben wie vor der Umbenennung — das ist
der Punkt: eine Umbenennung darf nichts bewegen.

### Offen / als Nächstes

Unverändert das, was der Eintrag von heute Vormittag nennt — Zeitmodell und
Journaleingang (hängen an den Fragen 60 und 61), die drei Schnittstellen aus
Frage 7, die Fragen 34 und 35 neu stellen, Frage 17, Frage 22, die zwei
fehlenden Statusmodelle, Kapitel 6 und das Reporting aus 3.15.

---

## 2026-12-01 — Die fachliche Prüfung ausgewertet (acht Fragen)

### Gemacht

Ein Fachkollege hat den **Prüfbogen** (44 Fragen: 20 entschiedene, 24 offene)
ausgefüllt zurückgegeben — am 27.11.2026, digital, als JSON und als Ausdruck.
Ergebnis: **14 Bestätigungen**, 4 „fragwürdig", **2 „falsch"**, und zu
zwölf offenen Fragen eine Auskunft. Vier Commits haben daraus Spezifikation
gemacht:

**1. Fünf Fragen entschieden** (`93f1237`)

- **Frage 7** war **falsch beantwortet.** „Schnittstellen muss es geben, da
  Stunden überspielt/eingespielt werden." Entschieden sind drei und nur drei:
  **Stundeneingang** vom Kunden, **Verteilung an die Lieferanten**,
  **Rechnungsvorschau**. Keine Anbindung an ERP, Zeitwirtschaft oder HR4YOU —
  die Übergabe an Lohn und Buchhaltung bleibt außerhalb. Die elf Stellen, die
  „keine Schnittstelle im Prototyp" sagten, sind nachgezogen.
- **Frage 39:** Das Enddatum gibt in der Regel der Vendor Manager ein. Damit ist der
  **Feldsatz** entschieden und kein eigener Antragsvorgang nötig; 3.7 trägt die
  Genehmigung der Kundenseite jetzt als Feld.
- **Frage 49:** Die Nacharbeit eines abgelehnten Journals läuft **ausschließlich
  über den Vendor Manager** und erst auf einer Grundlage von der Kundenseite — ihre
  Zustimmung oder ein neues, korrigiertes Journal. 4.4 streicht `LD`, der
  Übergang verlangt den Beleg, und er steht im Protokoll.
- **Frage 54:** Die Mindestabrechnung bezieht sich auf **das Journal**. Offen
  bleibt, ob sie auch auf die Zuschlagspositionen wirkt — das ist jetzt als
  **Annahme** benannt, nicht als Entscheidung.
- **Frage 30** bleibt vertagt, jetzt mit Grund: ein Arbeitskampf am Einsatzort
  ist bisher nicht vorgekommen.

**2. Kapitel 6.4 ausgearbeitet** (`6155d30`)

**Frage 40** war die zweite **falsche** Antwort. Vor der Zusage sind dem Kunden
Vorname, erster Buchstabe des Nachnamens, Geburtsdatum, Geburtsort,
Vorbeschäftigung, Qualifikation und Verfügbarkeit zu zeigen; verdeckt bleiben
nur **Nachname und Kontaktdaten**. Fußnote [23] verdeckt entsprechend weniger,
und das Pseudonym wird aus Vorname und Initiale vorbelegt.

6.4 ist damit kein TODO mehr: Feldliste, Bildungsregel des Pseudonyms und die
**Abwägung ausdrücklich** — Vorname, Initiale, volles Geburtsdatum und
Geburtsort zusammen machen eine Person oft bestimmbar, es ist fast der
Merkmalssatz der Personenidentität. Die Pseudonymisierung **schwächt die
Zuordenbarkeit ab, sie anonymisiert nicht**. Die strengere Fassung bleibt als
Variante dokumentiert.

Die Rückfrage aus der Prüfung — „wie erfolgt dann der Abgleich, ob dieser
Kandidat bereits vorgeschlagen wurde?" — war schon beantwortet: **beim
Vendor Manager** über die Personenidentität, nicht beim Kunden (2.3 Regel 4, 4.2.3).
Für den Doppelvorschlag ist die Feldliste also nicht zu lockern; 6.4 sagt das
jetzt.

**3. Gemeindegebundene Feiertage** (`69234a8`)

**Frage 59:** „Alle Feiertage (u. a. auch das Augsburger Friedensfest) müssen
entsprechend berücksichtigt werden." Sie gelten. Geführt werden sie **am
Standort** (`municipalHolidays`) und nicht in einer Gemeindeschlüsseltabelle:
ob Mariä Himmelfahrt gilt, hängt in Bayern an der Konfession der Mehrheit in
über 2 000 Gemeinden, und eine unvollständige Pflegeliste wäre ein
stillschweigend falscher Kalender. Das Bundesland bleibt die
Plausibilitätsschranke.

Der Kalender rechnet jetzt mit einem **Einsatzort** statt mit einem Land — ein
Land ist ein Ort ohne Gemeindefeiertage, deshalb gelten alle bisherigen Aufrufe
unverändert weiter.

**4. Zeitmodell und Journaleingang** (`df8aadc`)

Drei Hinweise zeigten auf einen Begriff, den die Spezifikation **nicht kannte**.
Das ist der wertvollste Teil der Prüfung:

- „Stundenzettel an sich gibt es keine. Es gibt **Stundenjournale** … Das
  Zumailen der Stundenjournale entspricht gleich der Freigabe der Stunden durch
  den Entleihbetrieb." Eine **Unterschrift gibt es nicht**.
- „Mal gibt es **Schichtmodelle**, bei denen die Arbeitszeiten definiert sind,
  unabhängig um wie viel früher man einstempelt. Mal … minutengenaue
  Zeiterfassung."
- „Vorgabe der **Zeitmodelle** (Arbeits- u. Pausenzeiten) durch den Kunden."

Daraus zwei neue Objekte in 3.8 — **Zeitmodell** (Arbeits- und Pausenfenster
am Standort, Erfassungsart `shiftSchedule` oder `actualMinutes`) und
**Journaleingang** (Absender, Zeitpunkt, Dokument) — und eine neue
Konfiguration am Kunden: `customerApprovalMode` entscheidet, ob die Kundenstufe
**im System angeklickt** oder **durch den Journaleingang erfüllt** wird;
vorbelegt ist der Journaleingang, weil so die Praxis arbeitet.

Das klärt drei Fragen auf einmal: die **Rundung** (48) stellt sich nur bei
minutengenauer Erfassung — ein Schichtmodell rundet nicht, es vereinbart; die
**Lage der Pause** (50) kommt aus den Pausenfenstern und macht die
Zuschlagsfenster exakt rechenbar; die **kundenseitige Freigabestufe** (47) hat
einen Beleg statt eines Hakens ohne Grundlage.

### Entscheidungen

| Thema | Entscheidung | Grund |
|---|---|---|
| Schnittstellen (7) | Stundeneingang, Verteilung an Lieferanten, Rechnungsvorschau | Stunden werden ein- und überspielt; ohne diesen Weg ist der Prozess nicht abbildbar |
| Pseudonymisierung (40) | verdeckt nur Nachname und Kontaktdaten | der Entleiher trägt die Auswahlverantwortung mit und wählt nach Eignung, Verfügbarkeit und Vorbeschäftigung |
| Nacharbeit (49) | nur Vendor Manager, nur auf Grundlage der Kundenseite | die Nacharbeit setzt eine Kundenentscheidung um, sie ist keine Handlung der erfassenden Seite |
| Feiertage (59) | gemeindegebunden am Standort geführt | eine unvollständige Gemeindetabelle wäre ein stillschweigend falscher Kalender |
| Fachbegriff | **Stundenjournal**, Bezeichner bleibt `timesheet` | „timesheet" trägt beide Benennungen; eine Umbenennung des Bezeichners wäre Aufwand ohne Gewinn |
| Kundenstufe (47) | `customerApprovalMode`, vorbelegt `journalReceipt` | die Freigabe geschieht außerhalb des Systems; führbar ist ihr **Beleg** |
| Erfassungsart (48) | am Zeitmodell, nicht am Vertrag | die Frage „wie wird gerundet" stellt sich nur bei minutengenauer Erfassung |

### Offen / als Nächstes

- **Zeitmodell und Journaleingang umsetzen** — Datenmodell, Dienste,
  Statusmodell 4.4, Rundung je Erfassungsart. Eigene Arbeitseinheit, und sie
  hängt an den **neuen Fragen 60 und 61**: welches Modell bei mehreren
  Schichten für eine Zeitposition gilt, und was bei Abweichung von der
  Sollzeit geschieht. Beides ist nicht zu raten (CLAUDE.md, Regel 5).
- **Die drei Schnittstellen bauen** (Frage 7) — Stundeneingang, Verteilung,
  Rechnungsvorschau. Der Stundeneingang hängt am Zeitmodell.
- **Umbenennung Stundenzettel → Stundenjournal** in Dokument, Code und
  Oberfläche: rund 900 Fundstellen, und die deutschen Pluralformen machen es zu
  mehr als einem `sed`-Lauf. Eigene Arbeitseinheit; bis dahin stehen beide
  Benennungen im Dokument, und 3.8 sagt das im Vorwort.
- **Fragen 34 und 35 neu stellen** — beide Formulierungen wurden nicht
  verstanden und sind jetzt umgeschrieben; die Antworten fehlen weiter.
- Unverändert offen aus dem Fragendurchgang: **Frage 17** (Genehmigung des
  abweichenden Satzes durch `MA`), **Frage 22** (Sperrfrist — braucht Kapitel
  6.5/6.6), die beiden fehlenden Statusmodelle (Rahmenvertrag, Preisliste),
  Kapitel 6 im Übrigen und die Umsetzung des Reportings aus 3.15.
- Der **Prüfbogen** ist neu zu erzeugen: acht Fragen haben jetzt einen anderen
  Status, zwei sind neu (60, 61), zwei sind neu formuliert (34, 35).

---

## 2026-11-27 — Frage 11 umgesetzt: der Kunde sieht den Lieferanten (2.3)

### Gemacht

Die erste Arbeit aus dem Fragendurchgang. Drei Fußnoten verdeckten die
Lieferantenidentität gegenüber Kundenrollen; alle drei geben sie jetzt frei:

- **[2]** am Einsatz (3.7): `supplier`, `supplierId`, `supplierTenantId` sind
  nicht mehr verdeckt. Verdeckt bleiben die **Einkaufsseite**
  (`agreedHourlyRate`, `agreedRateCardItem…`, `rateDeviationReason`) — das ist
  die Marge des Vendor Managers ([41]) — und die **Personenidentität** ([43]).
- **[15]** am Fortschritt der Ausschreibung: der Lieferant ist sichtbar,
  verdeckt bleibt die **Einladungsliste**. Das ist nicht die Identität des
  liefernden Lieferanten, sondern der Wettbewerb um ihn, und den zeigt 2.3
  keiner Seite.
- **[23]** am Profilvorschlag: der Lieferant ist sichtbar — er hing nie an der
  Zusage. Verdeckt bleibt die **Kandidatennummer**: die interne Kennung des
  Lieferanten sagt dem Kunden nichts zur Auswahl (6.4).

### Entscheidungen

1. **Sichtbar ist die Identität, nicht der Wettbewerb.** Frage 11 fragt, ob
   der Kunde erfährt, *wer* liefert — nicht, wie viele angeboten haben. Die
   Einladungsliste bleibt deshalb verdeckt, und 2.3 Regel 4 (kein Lieferant
   erfährt etwas über andere) ist unberührt.
2. **Die Marge bleibt verdeckt.** Dass der Kunde den Verleiher kennt, heißt
   nicht, dass er dessen Einkaufspreis kennt — das wäre eine andere Frage und
   steht in [41].

### Gefunden

- **Die drei Fußnoten begründeten die Verdeckung mit Frage 11**, jede mit
  eigenem Kommentar. Beim Umbau fiel auf, dass [23] sie „auf beiden Stufen"
  verdeckte, [2] dagegen nur an der Einsatzzeile — dieselbe Regel, zwei
  Bauarten. Jetzt steht an einer Stelle, warum sie **nicht** mehr verdeckt
  wird, und an den anderen, was weiter verdeckt bleibt.
- **Der neue Test für [15] war zuerst falsch gebaut**: [15] hängt an der Zeile
  „Ausschreibung, Einladung (3.5)", nicht an der Bedarfsanfrage, und ohne
  `disclosedToTenantIds` kommt eine Kundenrolle über die Mandantengrenze nicht
  an das Vendor-Manager-Objekt. Beides steht jetzt als Kommentar im Test.

### Geprüft

- `npm test` **1228 grün** (+1), `npm run test:services` **356 grün**,
  `npm run test:aueg` 267 Szenarien / **120 grün / 0 rot**, `npx tsc --noEmit`
  und `npm run build` sauber.
- **4 Mutationen, alle gefangen**: „Einladungsliste wieder sichtbar",
  „Kandidatennummer sichtbar", „Marge am Einsatz sichtbar" — die erste erst,
  nachdem der Test für [15] dazugekommen war; vorher deckte sie niemand ab.

---

## 2026-11-26 — Acht weitere Fragen beantwortet, 3.15 Kennzahlen (Kapitel 7)

### Gemacht

Zweiter Durchgang: Fragen **9, 13, 14, 28, 30, 33, 40, 42** entschieden. Von
ursprünglich 44 offenen sind **24** übrig, davon vier „juristisch zu prüfen".

| Frage | Antwort |
|---|---|
| 9 Reporting | **beide Gruppen, AÜG zuerst** — neues Kapitel **3.15** |
| 13 Doppelrolle Kunde/Lieferant | **ausgeschlossen**; dieselbe Firma erhält zwei Mandanten |
| 14 Zuständigkeit auf Standorte | **ja**, gepflegt vom Vendor Manager — ist umgesetzt |
| 28 Tatsächliches Entgelt | **nein**; keine Lohndaten einer natürlichen Person im System |
| 30 Arbeitskampf | **vertagt**: Behelf als `document` bleibt, P7 bleibt unauswertbar, N4 fehlt |
| 33 Anmeldekennung | **systemweit** eindeutig — ist umgesetzt |
| 40 Datenminimierung | Feldliste wie umgesetzt; Qualifikationen bleiben sichtbar |
| 42 Nachweis durch `KB` | **nein** — 5.4.3 streicht ihn, die Matrix behält recht |

- **Neu: Kapitel 3.15 „Kennzahlen (Reporting)"** mit sieben Kennzahlen der
  AÜG-Überwachung samt Grundlage, dazu die Gruppe Betriebssteuerung ohne
  Definitionen — ausdrücklich, weil eine Kennzahl ohne Definition eine Zahl
  ohne Aussage ist. Jede Kennzahl ist je Kunde, je Lieferant und in der
  Quersicht zu lesen; die Mandantengrenze gilt auch im Reporting.
- **Frage 42 ist die erste Antwort, die Code geändert hat:** `DOCUMENT_MODEL`
  nennt `demandOwner` nicht mehr unter den auslösenden Rollen des Einstellens,
  und 5.4.3 streicht ihn ebenfalls. Der Widerspruch zwischen 2.2 und 5.4.3 —
  seit Monaten als Verweigerung mit Fundstelle gebaut — ist damit aufgelöst.

### Entscheidungen

1. **Die Verweigerung wandert vom Rollenrecht in das Statusmodell.** Vorher
   kannte der Übergang `KB` und die Matrix verweigerte ihn (`notPermitted`,
   SPEC 2.2); jetzt kennt ihn der Übergang nicht (`roleNotTriggering`,
   SPEC 5.4.3). Zwei Tests nennen die neue Fundstelle, mit Begründung im
   Kommentar.
2. **Frage 30 steht als „vertagt"**, nicht beantwortet: die Folge ist, dass P7
   unauswertbar bleibt und N4 im nächtlichen Lauf fehlt. Das steht jetzt in der
   Antwort, damit es nicht als Versehen gelesen wird.

### Geprüft

- `npm test` **1227 grün**, `npm run test:services` **356 grün**,
  `npm run test:aueg` 267 Szenarien / **120 grün / 0 rot**, `npx tsc --noEmit`
  und `npm run build` sauber.

---

## 2026-11-26 — Zwölf offene Fragen beantwortet (Kapitel 7)

### Gemacht

Durchgang durch die offenen Fragen, zwölf davon entschieden. Von 44 offenen
sind **32** übrig, davon vier „juristisch zu prüfen" (25–27, 29).

| Frage | Antwort |
|---|---|
| 2 Hoster | **vertagt** — Prototyp läuft lokal; Zustellung und Planer bleiben unkonfiguriert |
| 4 Zugang für Leiharbeitnehmer | **keiner**; erfasst wird im Namen ([27]), die Journalfrist beginnt bei `LD` |
| 7 Fremdsysteme | **keine** Schnittstelle; `externalReference` bleibt vorbereitet |
| 8 Instanzen | **eine** Instanz, getrennt über 2.3 |
| 11 Lieferantenidentität | **sichtbar** für den Kunden — Umsetzung folgt |
| 12 Kundenseitige Benutzer | **Vendor Manager**; eigene Vertretung bei geplanter Abwesenheit selbst (2.4 Regel 7) |
| 17 Abweichender Satz | **zulässig** mit Begründung, genehmigt von `MA`, protokolliert |
| 22 Audit-Aufbewahrung | **zehn Jahre**, danach Sperrung statt Löschung (Art. 17 Abs. 3 b DSGVO) |
| 45 Granularität Leseprotokoll | **je Objekt, nur personenbezogen** — wie gebaut |
| 47 Erste Freigabestufe | **`KB`** in der Vorbelegung |
| 48 Stundenrundung | **je Rahmenvertrag**; Vorbelegung Viertelstunde, kaufmännisch, je Kalendertag |
| 53 Geldrundung | **zwei Stellen je Belegposition**, `netAmount` = Summe der gerundeten Positionen |

- Kapitel 7 trägt jede Antwort mit Begründung. Dazu sind **alle** Verweise im
  Korpus nachgezogen: Glossar, Blockzitate in 2.0, 3.6, 3.8, 3.12, die
  Fußnoten [4], [6], [15], [27], [38], [45], acht `externalReference`-Zeilen,
  die Eskalationsanlässe in 2.4 und die Übergänge des Stundenjournals in 4.4.
- **3.9** hat jetzt den Abschnitt „Rundung der Beträge" mit der entschiedenen
  Regel; 3.0 Festlegung 1 verwies dafür schon hierher.

### Entscheidungen jenseits der Antworten

1. **Zu Frage 48 habe ich die Vorbelegung gesetzt**, weil die Antwort „je
   Rahmenvertrag konfigurierbar" eine braucht: Viertelstunde, kaufmännisch, je
   Kalendertag. Begründung in Kapitel 7 und in 4.4.
2. **Frage 2 steht als „vertagt"**, nicht als beantwortet. Das ist ehrlicher:
   die Wahl ist zu treffen, bevor das System Daten außerhalb des
   Entwicklungsrechners führt.

### Offen — Arbeit, die aus den Antworten folgt

- **Frage 11** ist die größte: der Code verdeckt die Lieferantenidentität heute
  ([3], [14]). Zu ändern sind die Fußnoten, die Projektion der Listen und ihre
  Tests. Eigene Arbeitseinheit.
- **Frage 17**: Genehmigung des abweichenden Satzes durch `MA` samt Protokoll.
- **Frage 48 und 53**: die Rundung rechnet noch ungerundet — Konfiguration am
  Rahmenvertrag (3.3) und Rundung in 3.8/3.9.
- **Frage 22**: die Sperrfrist braucht Kapitel 6.5 und 6.6, die noch TODO sind.

### Geprüft

- `npm test` **1227 grün**, `npm run test:aueg` 267 Szenarien / **120 grün /
  0 rot**. Keine Codeänderung in dieser Einheit — nur SPEC.

---

## 2026-11-26 — Klardaten-Zugriffe vollständig protokollieren (3.12, Nr. 3)

### Gemacht

3.12 Nummer 3 verlangt die Protokollierung lesender Zugriffe auf Klardaten von
Kandidaten „**unabhängig vom Mandanten**". Der Code tat zwei Dinge anders, und
ein Test hielt eines davon ausdrücklich fest:

- Er protokollierte nur die **Kundenseite** („bei Vendor Manager und Lieferant waren
  die Daten nie verdeckt"). Das ist eine plausible Begründung, steht aber gegen
  den Wortlaut. **Spezifikation vor Code** — jetzt löst jeder Zugriff den
  Eintrag aus, bei dem der Name tatsächlich herausgegeben wurde.
- Er protokollierte nur den **Profilvorschlag**. Die **Kandidatenliste** und die
  **Einsatzliste** zeigen den Namen ebenso und schrieben nichts. Beide tun es
  jetzt.
- **SPEC 3.12** sagt die Lesart jetzt genau: maßgeblich ist die Herausgabe,
  protokolliert wird je Kandidat, und eine verdeckende Fußnote ([23]) heißt
  kein Eintrag.

### Entscheidungen

1. **Je Kandidat, nicht je Aufruf.** Eine Liste mit zehn Namen legt zehn Namen
   offen; ein Sammeleintrag könnte nicht sagen, welche.
2. **Die Bedingung liest die Fußnote ab**, statt sie nachzubauen: verdeckt
   [23] den Namen, ist nichts herausgegeben. So bleibt die Protokollpflicht an
   dieselbe Entscheidung gebunden wie die Anzeige.
3. **Der Preis ist gewollt.** Ein Zugriffsprotokoll für personenbezogene Daten
   ist nur vollständig etwas wert; Lesezugriffe auf **nicht** personenbezogene
   Daten im eigenen Mandanten bleiben unprotokolliert (3.12, letzter Absatz).

### Geprüft

- `npm test` **1227 grün**, `npm run test:services` **356 grün** (+3),
  `npx tsc --noEmit` und `npm run build` sauber.
- **4 Mutationen, alle gefangen**: „nur die Kundenseite protokolliert",
  „verdeckte Felder ignoriert", „Kandidatenliste ohne Protokoll",
  „Einsatzliste ohne Protokoll".
- Eine fünfte Mutation war **untauglich** (ein `.valueOf()` hinter dem `push`
  ändert nichts) — als Mutation nachgebessert und dann gefangen.

### Offen

- Ob das Protokoll in dieser Vollständigkeit im Betrieb tragbar ist, hängt am
  Aufkommen: jede geöffnete Liste schreibt je gezeigten Namen einen Eintrag.
  Das ist der Wortlaut von 3.12 Nr. 3; eine Begrenzung wäre eine Änderung
  dieses Kapitels und keine der Umsetzung.

---

## 2026-11-26 — Protokoll je Eskalationsstufe im Lauf (2.4, Regel 4)

### Gemacht

2.4 Regel 4 verlangt: „Jede Stufe wird als Audit-Eintrag erfasst, mit
**Anlass, Adressat und Zeitpunkt**." Bei den Übergängen war das umgesetzt (die
Sperre des Lieferanten trägt ihre Stufe), im nächtlichen Lauf nicht: dort stand
**ein** Eintrag je Befund, und der nannte den Adressaten nicht.

- Der Lauf schreibt jetzt je **Stufe** einer Eskalation einen eigenen Eintrag
  mit Rolle, Organisation, Anlass und Zeitpunkt. Der Eintrag zum Prüfergebnis
  (5.5.2 Nr. 1) bleibt daneben — der eine nennt das Ergebnis, der andere den
  Empfänger.
- **SPEC 3.14** sagt das jetzt ausdrücklich, damit die Lesart nicht nur im Code
  steht.

### Entscheidungen

1. **Nur `escalation` trägt Stufeneinträge.** Eine Information oder Warnung ist
   keine Stufe einer Eskalation, und ihr Ergebnis steht schon im Eintrag nach
   5.5.2 Nr. 1. Das ist dieselbe Lesart, die der Übergangsweg seit 3.14 führt —
   sie ist jetzt an beiden Stellen dieselbe und in der SPEC nachzulesen.

### Gefunden

- **Meine Erwartung im Test war falsch, nicht der Code.** Ich hatte für ein
  überschrittenes Fristende drei Stufen angenommen; es sind **vier** (`MD`,
  `MA`, `KB`, `LD`, kumulativ nach 5.1.6). Der Test nennt sie jetzt alle und
  prüft die Organisation je Stufe mit.

### Geprüft

- `npm test` **1227 grün**, `npm run test:services` **353 grün** (+2),
  `npm run test:aueg` 267 Szenarien / **120 grün / 0 rot**, `npx tsc --noEmit`
  und `npm run build` sauber.
- **3 Mutationen, alle gefangen**: „keine Stufeneinträge", „Stufeneintrag auch
  bei Information", „Adressat fehlt im Eintrag".

---

## 2026-11-26 — Der Vorgang wird lesbar benannt (3.14)

### Gemacht

Der Betreff einer zugestellten Benachrichtigung lautete „… — cmwta0v8q00anca…".
Die technische Kennung ist der richtige **Verweis** (derselbe Zuschnitt wie im
Protokoll, 3.12), aber als Betreff sagt sie dem Empfänger nichts.

- **`objectLabel`** an der Benachrichtigung (3.14, Migration
  `20261126120000_lesbare_benennung`): „Bedarfsanfrage BA-2026-0007".
- Alle drei Quellen füllen sie: die Übergänge aus ihrer `bezeichnung`, die
  Warnungen aus 4.7 (neues Pflichtfeld an `Warnungsmeldung`, damit keine
  Quelle sie vergisst) und die **vierzehn** Befunde des nächtlichen Laufs
  (neues Pflichtfeld am `Nachtbefund`).
- **Betreff und Text** des Briefes nehmen die Benennung; der Text führt den
  Verweis in einer eigenen Zeile. Die Postfachliste zeigt beides: Benennung
  oben, Objektart und Kennung als Hinweis darunter.

### Entscheidungen

1. **Pflichtfeld in den Quellen, optional am Objekt.** `Nachtbefund` und
   `Warnungsmeldung` verlangen die Benennung — so kann keine neue Quelle sie
   vergessen. Am gespeicherten Objekt ist sie optional, weil Nachrichten aus
   der Zeit davor keine haben.
2. **Die Kennung bleibt.** Sie verschwindet nicht aus dem Brief, sie zieht nur
   in die Zeile „Verweis": ohne sie wäre eine Nachricht nicht mehr eindeutig
   einem Vorgang zuzuordnen.
3. **Nur, was jeder Beteiligte sehen darf** (2.4, Regel 3). Die Benennungen
   sind Nummern und Firmennamen — kein Kandidatenname, auch nicht beim
   Profilvorschlag.

### Gefunden

- **Eine Migration war als angewandt verbucht, obwohl sie leer war.** Beim
  Anlegen entstand zuerst ein leeres `migration.sql` (der Diff lief, bevor das
  Schema geändert war), und ein `db:deploy` hat es verbucht. Die Datei im Repo
  trägt jetzt die richtige Anweisung — eine frische Datenbank bekommt die
  Spalte daraus —, meiner Entwicklungsdatenbank fehlte sie. Nachgezogen mit
  genau dieser einen Anweisung; ein `migrate reset` wäre das größere Mittel
  gewesen.

### Geprüft

- `npm test` **1227 grün** (+2), `npm run test:services` **351 grün** (+1),
  `npm run test:aueg` 267 Szenarien / **120 grün / 0 rot**, `npx tsc --noEmit`
  und `npm run build` sauber.
- **3 Mutationen, alle gefangen**: „Betreff nimmt die Kennung", „Verweis fehlt
  im Text", „Benennung wird nicht gespeichert".
- **Am laufenden Prototyp**: der Lauf zum 2026-11-26 schrieb 14
  Benachrichtigungen mit Benennungen wie „Lieferant Elbe Zeitarbeit GmbH" und
  „Einsatz E-2026-0003"; der Brief trägt jetzt den Betreff „… — Profilvorschlag
  PV-2026-0004" und darunter „Verweis: candidateSubmission cmwxgqu…".

---

## 2026-11-26 — „P11: P11" im Protokoll (5.5.2 Nr. 1)

### Gemacht

Der seit drei Einheiten notierte Schönheitsfehler ist weg. Die Begründung des
Protokolleintrags zu einer Warnung setzte das Prüfungskürzel immer vorn — die
Regeln in `lib/aueg/regeln/` formulieren ihre Meldung aber schon mit ihrem
Kürzel, und so stand dort „P11: P11: …".

- **`mitPruefung`** in `lib/services/notifications.ts` setzt es nur, wo es
  fehlt. Der Eintrag nennt die Prüfung damit weiter — er soll ohne die
  Nachricht lesbar sein —, aber einmal.

### Entscheidungen

1. **Verglichen wird mit dem Doppelpunkt** (`P11:`), nicht mit dem Kürzel
   allein: sonst hielte `P1` die Meldung von `P11` für seine eigene.
2. **Die Regel wird für sich geprüft.** Alle heutigen Regelmeldungen tragen ihr
   Kürzel, der andere Zweig hätte also keinen Fall im Bestand — ein
   Mutationstest überlebte deshalb zuerst. Drei Zusicherungen prüfen die
   Funktion jetzt direkt, beide Zweige und den Grenzfall `P1`/`P11`.

### Geprüft

- `npm test` **1225 grün**, `npm run test:services` **350 grün** (+3),
  `npm run test:aueg` 267 Szenarien / **120 grün / 0 rot**, `npx tsc --noEmit`
  und `npm run build` sauber.
- **2 Mutationen, beide gefangen**: „Präfix nie gesetzt", „Vergleich ohne
  Doppelpunkt".

---

## 2026-11-26 — Übergangslauf: die zeitgesteuerten Systemübergänge (4.0 Regel 10)

### Korrektur zur vorigen Einheit

Die Notiz „die Bindefrist bleibt ohne Umsetzung" war **falsch**. Ein
Fristenlauf existierte längst — `runSystemDeadlineRun` in
`lib/services/demand.ts` — und vollzog Einladung, Angebot und Bedarfsanfrage
auf `expired`. Ich hatte die SPEC-Tabelle gelesen und den Code nicht. Gefehlt
haben drei andere Dinge, und die sind jetzt da.

### Gemacht

- **Die Kaskade aus 4.2.2 fehlte**: lief die Bindefrist ab, blieben die offenen
  Profilvorschläge des Angebots stehen. Jetzt werden sie **abgeleitet**
  abgelehnt — neuer Übergang `expireWithOffer` im Statusmodell (4.2.3), mit
  Fristbegründung ohne Fremdbezug, ohne Benutzer, und mit Nachricht an `LD`
  über `MD`.
- **Der Lauf hing nur an einem Knopf.** Jetzt führt ihn der nächtliche Lauf
  **vor** seinen Befunden aus und nennt ihn in seiner Meldung; der Knopf auf
  der Bedarfsseite bleibt, damit er vorführbar ist.
- **Das Systemkennzeichen stand an der falschen Stelle.** Die vier Einträge
  gaben `uebergangsEintrag` eine Benutzerkennung mit, die der Eintrag nicht
  verwendet („Die Kennung wird mitgegeben, aber nicht verwendet"). Neu:
  `systemUebergangsEintrag` in `lib/audit/transitions.ts` — ein Übergang hat
  einen Handelnden oder keinen.
- **SPEC 4.0 Regel 10** führt jetzt die **vier** Systemübergänge in einer
  Tabelle und sagt, wann sie laufen: im **Übergangslauf**
  (`deadlineTransitionRun`), vor dem Prüflauf. 4.2.3 hat die Übergangszeile und
  einen geschärften Ausschluss; 5.5.1 c verweist darauf; Glossar 1.5 trägt den
  Begriff.

### Entscheidungen

1. **Ein eigener Durchgang, nicht im Prüflauf.** 5.5.1 c sagt, der Prüflauf
   erzeugt keinen Statuswechsel — das bleibt wahr. Der Übergangslauf läuft
   davor, und der Prüflauf findet die Lage vor, die er hinterlassen hat.
2. **Die eben abgelaufene Einladung wird weiter gemeldet.** Der Übergang ist
   ein Ereignis, die Eskalation eine Folge von Stufen (2.4, Regel 6) — hörte
   die Meldung mit dem Ablauf auf, käme sie nie über Stufe 1.
3. **Reihenfolge trägt**: erst die Angebote, dann ihre Vorschläge. Die
   abgeleitete Ablehnung hat das abgelaufene Angebot zur Vorbedingung.
4. **Der Entwurf bleibt stehen.** Ein Vorschlag in `draft` ist beim
   Lieferanten und hat den Vendor Manager nie erreicht; 4.2.3 gibt ihm `withdrawn`,
   nicht `rejected`.
5. **„Kein zeitgesteuerter Übergang nach `rejected`" gilt weiter** — für die
   **eigene** Uhr des Vorschlags. Die Bindefrist ist die Uhr des *Angebots*,
   und 4.2.2 nennt die Folge ausdrücklich. Der Modelltest, der früher „jeder
   Übergang nennt eine Rolle" forderte, prüft jetzt genau das: `expireWithOffer`
   ist der **einzige** ohne Rolle.
6. **Begründungen im Protokoll.** Jeder der vier Systemeinträge nennt jetzt den
   Anlass („Angebotsfrist verstrichen", „Bindefrist abgelaufen",
   „Bedarfsbeginn verstrichen") — vorher stand dort nichts.

### Geprüft

- `npm test` **1225 grün** (+4), `npm run test:services` **347 grün** (+9, neue
  Datei `tests/services/uebergangslauf.test.ts`), `npm run test:aueg` 267
  Szenarien / **120 grün / 0 rot**, `npx tsc --noEmit` und `npm run build`
  sauber.
- **5 Mutationen, alle gefangen**: „Kaskade nimmt auch den Entwurf", „Kaskade
  ohne abgelaufenes Angebot", „Kaskade ohne Fristbegründung", „Kaskade setzt
  einen Benutzer", „Übergangslauf läuft nach den Befunden".
- Eine der fünf überlebte zuerst: der Testaufbau ließ `createdById` am
  Profilvorschlag leer, damit war „setzt einen Benutzer" vom Ergebnis nicht zu
  unterscheiden. Der Aufbau setzt die Kennung jetzt — danach gefangen.

### Offen

- Die **Bedarfsanfrage auf `expired`** schließt ihre offenen Vorschläge nicht
  mit: 4.2.3 („Abschluss offener Vorschläge") weist das ausdrücklich `MD` zu,
  nicht dem System — „ein Übergang mit Auslöser, kein Zeitablauf". Das bleibt
  eine Handlung und ist keine Lücke.
- Unverändert offen: gemeindegebundene Feiertage (*Frage 59*), Hoster und
  Mailbetreiber (*Frage 2*), Fremdsystem (*Frage 7*), **P7** ohne Rechenweg
  (*Frage 30*) und **Q02** ohne Adressatenliste.

---

## 2026-11-26 — Die achte Prozessfrist: Einladung ohne Kenntnisnahme (4.0, 4.2)

### Gemacht

Beim Schreiben der Tabelle in 5.5.1 c fiel die Lücke auf: **4.0 nennt acht
Prozessfristen, der Lauf prüfte sieben.** Die Kenntnisnahme einer Einladung
hatte eine Frist (`invitationViewDeadlineDays`, 1 Arbeitstag ab `invitedAt`)
und eine Wirkung („Erinnerung an `LD`, dann `LA`"), aber keinen Befund.

- **`befundeEinladungOhneKenntnisnahme`** in `lib/nightly/befunde.ts`: meldet
  Einladungen in `invited` bei offener Ausschreibung, Stufen `LD` → `LA`.
- Neuer Anlass `invitationNotViewed` (Migration
  `20261126090000_einladung_ohne_kenntnisnahme`).
- **SPEC 5.5.1 c** führt jetzt alle acht Zeilen und sagt, warum diese eine
  anders ist.

### Entscheidungen

1. **Zwei Stufen, nicht drei.** 4.0 schreibt „Erinnerung an `LD`, dann `LA`",
   und 2.4 führt für diesen Fall **keinen** Eskalationsanlass. Eine nicht
   geöffnete Einladung bleibt deshalb beim Lieferanten — läuft die
   Angebotsfrist ab, greift der eigene Anlass „Ausschreibung ohne Angebot",
   und der geht bis `MD`.
2. **Eine Information, keine Warnung.** 4.0 nennt es eine Erinnerung; ohne
   Eskalationsanlass in 2.4 wäre `warning` eine Verschärfung, die kein Kapitel
   deckt.
3. **Nur der Status `invited`.** Mit dem ersten lesenden Zugriff endet die
   Erinnerungsfrist (4.2); abgesagt oder beantwortet ist sie ohnehin erledigt.
4. **Die Meldung nennt die Angebotsfrist mit** — eine Erinnerung ohne den
   Termin, auf den sie zielt, wäre nicht einzuordnen.

### Geprüft

- `npm test` **1221 grün** (+6), `npm run test:services` **338 grün** (+1),
  `npm run test:aueg` 267 Szenarien / **120 grün / 0 rot**, `npx tsc --noEmit`
  und `npm run build` sauber.
- **5 Mutationen, alle gefangen**: „Erinnerung erreicht auch `MD`",
  „Erinnerung ist eine Warnung", „geöffnete Einladung wird erinnert",
  „Erinnerung auch bei geschlossener Ausschreibung", „Erinnerungsfrist ab
  Angebotsfrist statt Zustellung".

### Offen

- ~~Die **Bindefrist eines Angebots** bleibt ohne Umsetzung.~~ **Falsch** —
  siehe die Einheit „Übergangslauf" vom selben Tag: die Übergänge gab es
  längst (`runSystemDeadlineRun`), nur die Kaskade zu den Profilvorschlägen
  fehlte und der Lauf hing an einem Knopf.
- Unverändert offen: gemeindegebundene Feiertage (*Frage 59*), Hoster und
  Mailbetreiber (*Frage 2*), Fremdsystem (*Frage 7*), **P7** ohne Rechenweg
  (*Frage 30*) und **Q02** ohne Adressatenliste.

---

## 2026-11-23 — Arbeitstage und die vier fehlenden Fristanlässe (4.0, 2.4)

Zwei Commits, eine Arbeitseinheit: erst der Arbeitstagbegriff, dann die vier
Anlässe, die ihn brauchen.

### Gemacht — `ea205fb` Arbeitstage

- **SPEC 4.0** sagt jetzt, **was ein Arbeitstag ist**: Montag bis Freitag ohne
  Feiertag des Bundeslands am **Standort des Vorgangs** (3.1). Dazu die
  Feiertagstabelle (neun bundeseinheitliche, acht landesgebundene) und der
  Satz, dass **Befund und Stufe verschieden zählen** — der Befund entsteht mit
  dem Kalendertag nach dem Fristablauf, die Stufe zählt Arbeitstage.
- **`federalState`** am Standort (Prisma-Katalog `FederalState`, Migration
  `20261123090000_bundesland_am_standort`), optional. Stammdatenseite und Seed
  führen es; die Liste zeigt es.
- **`lib/process/arbeitstage.ts`** rechnet Ostersonntag (gregorianische
  Osterformel), die Feiertage je Land, Arbeitstage und Fristen darin.
- **Neue offene Frage 59**: gemeindegebundene Feiertage — Augsburger
  Friedensfest, Mariä Himmelfahrt in Teilen Bayerns, Fronleichnam in einzelnen
  Gemeinden Sachsens und Thüringens. Das Bundesland trägt sie nicht.

### Gemacht — die vier Anlässe

- **`lib/nightly/befunde.ts`** hat vier neue Befunde, je mit Stufenfolge aus
  2.4 (ohne die Vertretung, Regel 6):
  **Bedarfsanfrage nicht freigegeben** (`KG` → `KB` → `MD`),
  **Ausschreibung ohne Angebot** (`LD` → `LA` → `MD`, je Einladung),
  **Profil ohne Rückmeldung** (`KB` → `KG` → `MD`),
  **Verlängerung nicht entschieden** (`KG` → `KE` → `MD`).
- **SPEC 5.5.1 c** führt die **sieben** Fristanlässe aus 2.4 in einer eigenen
  Tabelle — sie tragen keine `N`-Nummer, weil sie keine Prüfung aus Kapitel 5
  sind. 3.4 hat `submittedAt`, 4.0 den zweiten Schlüssel der Verlängerung
  (`extensionApprovalLatestDaysBeforeEnd`).
- **Prisma**: `DemandRequest.submittedAt` und vier Anlasswerte (Migration
  `20261123100000_vier_fristanlaesse`); `transitionDemandRequest` setzt den
  Zeitpunkt beim Einreichen.

### Entscheidungen

1. **Das Bundesland hängt am Standort des Vorgangs**, nicht am Sitz des
   Lieferanten oder des Vendor Managers: der Vorgang hat einen Einsatzort, und der
   ist für alle Beteiligten derselbe.
2. **Optional, nicht Pflicht.** Ohne Land gelten nur die bundeseinheitlichen
   Feiertage — ein geratener Wert wäre schlechter als keiner, und die Lücke ist
   in der Liste sichtbar.
3. **Ostersonntag wird gerechnet.** Eine Tabelle müsste jedes Jahr erweitert
   werden; ein fehlendes Jahr wäre ein stillschweigend falscher Kalender.
4. **Befund und Stufe zählen verschieden.** „Die Frist ist überschritten" ist
   am Samstag so wahr wie am Montag; die Eskalationsuhr einer Arbeitstagfrist
   läuft am Wochenende aber nicht weiter.
5. **Keine Bedarfsanfrage ohne `submittedAt`.** Eine Frist ohne Beginn ist
   keine, und `createdAt` wäre der Entwurf — der Lauf meldet sie nicht.
6. **Die Ausschreibung wird je Einladung gemeldet.** Zuständig ist `LD` des
   eingeladenen Lieferanten; eine Nachricht an „die Lieferanten" gibt es nicht,
   jeder erfährt nur von seiner Einladung (2.3). Abgelehnte Einladungen und
   geschlossene Ausschreibungen erzeugen keinen Befund.
7. **Bei der Verlängerung gilt der frühere Termin.** Das ist der Sinn des
   „spätestens 10 Kalendertage vor Einsatzende": eine Verlängerung nach dem
   Einsatzende verlängert nichts mehr.
8. **Die Meldung zum Profil nennt den Vorschlag, nicht den Kandidaten** — der
   Name gehört nicht in eine Nachricht, die auch der Vendor Manager liest, solange
   2.3 ihn nicht verlangt.

### Gefunden

- **Ein Entwurf hatte plötzlich ein Einreichungsdatum.** Ein Skriptlauf über
  die Saatsätze der Bedarfsanfragen hat beim letzten Satz über die Liste hinaus
  gegriffen und dem Profilvorschlag `PV-2026-0001` (Status `draft`) ein
  `submittedAt` gesetzt. Gefunden durch eine vollständige Nachprüfung aller
  Saatsätze (Status gegen Zeitpunkt); korrigiert. SPEC 3.6 sagt dazu: im
  Entwurf bleibt der Zeitpunkt leer.

### Geprüft

- `npm test` **1215 grün** (+38), `npm run test:services` **337 grün** (+5),
  `npm run test:aueg` 267 Szenarien / **120 grün / 0 rot**, `npx tsc --noEmit`
  und `npm run build` sauber.
- **25 Mutationen, alle gefangen** — darunter „Samstag gilt als Arbeitstag",
  „Feiertage zählen nicht", „Landesfeiertage gelten überall", „Ostern um einen
  Tag verschoben", „Buß- und Bettag auf den 23. gelegt", „Ausgangstag zählt
  mit", „Befund schon am Tag des Fristablaufs", „Anfrage ohne `submittedAt`
  wird gemeldet", „abgelehnte Einladung wird gemeldet", „spätere Grenze gewinnt
  bei der Verlängerung".
- **Am laufenden Prototyp**: der Lauf zum 2026-11-23 prüfte 13 Vorgänge und
  meldete unter anderem `demandApprovalOverdue` auf **Stufe 1** an `approver`
  (eingereicht am 16. November, Frist am 19. abgelaufen, ein Arbeitstag
  seither) und `submissionFeedbackOverdue` auf **allen drei Stufen** (dem
  Kunden seit dem 7. Oktober vorgelegt). Zustellung: 13 Briefe.

### Offen

- **`tenderNoOffer` und `extensionApprovalOverdue` sind im Seed nicht zu
  sehen**: alle Einladungen haben ein Angebot oder sind abgelehnt, und die
  beantragte Verlängerung ist auf den 20. Dezember datiert — eine Frist, die
  noch nicht begonnen hat, kann nicht überschritten sein. Beide Wege deckt
  `tests/services/nightly.test.ts` gegen eine echte Datenbank ab.
- **Arbeitstage gibt es nur bei den Prozessfristen** (4.0). Die AÜG-Fristen
  bleiben in Kalendertagen (5.0) — das ist dort ausdrücklich so festgelegt.
- Unverändert offen: gemeindegebundene Feiertage (*Frage 59*), Mailbetreiber
  und Planer am Hoster (*Frage 2*), Fremdsystem (*Frage 7*), **P7** ohne
  Rechenweg (*Frage 30*), **Q02** ohne Adressatenliste, der Doppelpräfix
  „P11: P11: …" im Audit-Eintrag.

---

## 2026-11-23 — Stufenabstand der Eskalation (2.4 Regel 6, 4.0, Frage 57)

### Gemacht

*Frage 57* ist beantwortet: **je Anlass ein eigener Stufenabstand**, als
Vorbelegung in 4.0 und je Kunde übersteuerbar. Damit erreichen die Anlässe aus
den Prozessfristen endlich ihre zweite und dritte Stufe — bisher blieb es bei
der zuständigen Rolle.

- **SPEC 2.4** hat die neue **Regel 6** „Stufenabstand": Stufe 1 mit dem
  Befund, jede weitere nach einem vollen Abstand, kumulativ, und nie mehr
  Stufen, als die Stufenfolge nennt. Regel 2 und die Anlässe-Tabelle sagen nun
  ausdrücklich, dass die **Vertretung keine eigene Stufe** ist.
- **SPEC 4.0** hat eine Spalte „Stufenabstand" mit einem Schlüssel je Zeile
  (`…EscalationStepDays`, 1 bis 7 Tage) und eine neue Zeile „Klärung einer
  Beanstandung" — der einzige Anlass aus 2.4, der ohne Frist entsteht. Dazu ein
  Absatz, wie der Abstand gelesen wird. Glossar 1.5 trägt den Bezeichner.
- **`lib/process/fristen.ts`** (neu) hält die Vorbelegungen aus 4.0 an *einer*
  Stelle und liest den Wert des Kunden: `prozessfristTage`, `eskalationsstufe`,
  `stufenkreis`. Zwei gleichnamige lokale Leser in `nightly.ts` und
  `billing.ts` sind dadurch verschwunden.
- **`lib/nightly/befunde.ts`**: die drei Anlässe aus 2.4 bauen ihre Adressaten
  jetzt über `stufenkreis` — `LD` → `LA` → `MD` beim nicht eingereichten
  Journal, die offene Freigabestufe → `KE` → `MD` (bei einer Vendor-Manager-Stufe
  → `MA`) beim nicht genehmigten, `MD` → `MA` beim beanstandeten Beleg.

### Entscheidungen

1. **Je Anlass, nicht ein Takt für alle.** Ein Stundenjournal kurz vor
   Periodenschluss drängt anders als die Prüfung eines Abrechnungsbelegs: dort
   ein Kalendertag, hier sieben.
2. **Je Kunde übersteuerbar** (2.4, Regel 5) — über `processDeadlineConfig`,
   denselben Weg, den die übrigen Prozessfristen schon gehen. Ein Festwert wie
   in 5.0 hätte 2.4 Regel 5 widersprochen.
3. **Die Vertretung ist keine eigene Stufe.** Eine Benachrichtigung ist an eine
   Rolle in einer Organisation adressiert (3.14); „die Vertretung von `KG`" ist
   darin nicht ausdrückbar — und nötig ist es nicht, weil die Vertretung die
   Nachricht ihrer Stufe über den Zustellweg erhält (Frage 56). Die Stufen sind
   die Rollen der Spalte „Eskalation an" ohne sie.
4. **Kumulativ**, wie in Kapitel 5: die höhere Stelle tritt hinzu, die
   zuständige bleibt adressiert — sie ist es, die entscheiden muss.
5. **Tag 0 ist der Tag des Befundes**, nicht der des Fristablaufs: am Tag des
   Ablaufs ist die Frist noch gewahrt. Wo es keine Frist gibt, ist es der Tag
   des Ereignisses — bei der Beanstandung der Tag, an dem sie erhoben wurde.
6. **Eine Rolle steht nie zweimal in der Stufenfolge.** Trägt die offene
   Freigabestufe selbst `KE`, `MD` oder `MA`, entfällt sie als weitere Stufe:
   eine Eskalation an sich selbst wäre keine.
7. **Ein unbrauchbarer Konfigurationswert fällt auf die Vorbelegung zurück**
   und hält das Verfahren nicht auf. Null und negative Werte sind unbrauchbar —
   eine Frist von null Tagen wäre keine, ein negativer Abstand eine Eskalation
   vor dem Befund.

### Gefunden

- **Prettier gehört nicht zu diesem Projekt.** Ein `npx prettier --write` auf
  sechs Dateien hat sie nach Prettier-Vorgaben umformatiert (doppelte
  Anführungszeichen, Semikolons) — es gibt weder eine Konfiguration noch die
  Abhängigkeit. Die vier betroffenen Bestandsdateien sind auf den Stand aus
  `HEAD` zurückgesetzt und die Änderungen von Hand erneut angewandt; die
  Formatierung bleibt handgepflegt (einfache Anführungszeichen, keine
  Semikolons, Zeilen um 100).

### Geprüft

- `npm test` **1177 grün** (+21), `npm run test:services` **332 grün** (+2),
  `npm run test:aueg` 267 Szenarien / **120 grün / 0 rot**, `npx tsc --noEmit`
  und `npm run build` sauber.
- **9 Mutationen, alle gefangen** — darunter „Stufe schon am Tag des Befundes
  zwei", „Stufenfolge ist keine Obergrenze", „nicht kumulativ, nur die
  erreichte Stufe", „Kundenwert wird ignoriert", „Null als Stufenabstand
  durchgelassen", „Tag des Fristablaufs schon Tag 1", „Vendor-Manager-Stufe
  eskaliert über den Kunden", „Rolle zweimal in der Stufenfolge".
- Die drei Stufen am echten Vorgang stehen in `tests/services/nightly.test.ts`:
  ein nicht eingereichtes Journal erreicht am ersten Tag nach Fristablauf nur
  `LD`, später `LD`/`LA`/`MD` mit `MD` im Vendor-Manager-Mandanten, und ein
  Stufenabstand von 30 Tagen beim Kunden hält es bei `LD`.
- Die Oberfläche erklärt den Stufenabstand; am laufenden Prototyp geprüft.
  Ein Durchlauf mit echten Stufen braucht Stundenjournale, die der Seed nicht
  anlegt — den Weg deckt der Diensttest ab.

### Offen

- **Vier Anlässe aus 2.4 haben noch keinen Befund im nächtlichen Lauf**:
  Bedarfsanfrage zur Freigabe, Ausschreibung ohne Angebot, Profil ohne
  Rückmeldung, Entscheidung über eine Verlängerung. Ihre Stufenabstände stehen
  in 4.0, gelesen werden sie noch nicht — und ihr Takt läuft in
  **Arbeitstagen**, wofür der Lauf den Kalender aus `lib/aueg/kalender.ts`
  braucht.
- **`AN` bleibt ohne Zugang** (*Frage 4*): beim nicht eingereichten Journal
  beginnt die Stufenfolge deshalb bei `LD`.
- Unverändert offen: Mailbetreiber und Planer am Hoster (*Frage 2*),
  Fremdsystem (*Frage 7*), **P7** ohne Rechenweg (*Frage 30*), **Q02** ohne
  Adressatenliste, der Doppelpräfix „P11: P11: …" im Audit-Eintrag.

---

## 2026-11-18 — Zustellung und Lesevermerk (3.14, Frage 56)

### Gemacht

*Frage 56* ist beantwortet: **beide Wege, beide immer** — Postfach im System
*und* E-Mail mit der Meldung. Die Benachrichtigung bleibt davon unberührt; alles
Neue steht **neben** ihr.

- **SPEC 3.14** hat drei neue Abschnitte: „Zustellweg", „Zustellung
  (`notificationDelivery`)" und „Lesevermerk (`notificationRead`)". Glossar 1.5
  trägt die sieben Bezeichner, 5.0 den Festwert `deliveryAttemptLimit` (3), und
  Kapitel 6.8/6.9 nennen den Mailbetreiber als **Auftragsverarbeiter** samt
  Transportverschlüsselung. Frage 56 steht als *entschieden* in Kapitel 7.
- **Prisma**: `NotificationDelivery` (Zustand `pending`/`sent`/`failed`/
  `suppressed`, Versuche, Zeitpunkte, Grund) und `NotificationRead`
  (Benachrichtigung × Person × `readAt`), je eindeutig je Paar. Migration
  `20261118090000_zustellung_und_lesevermerk`.
- **`lib/notifications/brief.ts`** baut Betreff und Text — rein, ohne Datenbank
  und ohne Versand. **`lib/notifications/versand.ts`** liest den Mailweg aus der
  Umgebung: Relay über `https` oder Dateiausgang für die Entwicklung, sonst
  keiner. **`lib/notifications/bezeichnungen.ts`** hält Art und Anlass in Worten
  — aus `nightly.ts` herausgezogen, weil Anzeige *und* Brief sie brauchen und
  dieselbe Nachricht in beiden gleich heißen muss.
- **`lib/services/zustellung.ts`**: Empfänger bestimmen, Aufträge anlegen,
  Postausgang abarbeiten, Lesevermerk setzen, eigenen Stand und Zahlen lesen.
- **`schreibeBenachrichtigung`** in `lib/services/notifications.ts` ist jetzt
  die **einzige** Stelle, die eine Benachrichtigung anlegt — alle drei Quellen
  (Übergang, Warnung aus 4.7, nächtlicher Lauf) gehen durch sie und bekommen
  damit ihre Zustellaufträge.
- **`POST`/`GET /api/zustellung`** für den Planer; die Prüfung des geteilten
  Geheimnisses steht jetzt in `lib/api/planer.ts` und wird von beiden Adressen
  genutzt. Der nächtliche Lauf arbeitet den Postausgang am Ende selbst ab.
- **Oberfläche**: Abschnitt „Postausgang" (Mailweg, Zahlen, Knopf) für `MA`,
  Spalten „Zustellung" und „gelesen" an jeder Nachricht.

### Entscheidungen

1. **Das Postfach bekommt kein Objekt.** Es ist eine Sicht auf die
   Benachrichtigungen selbst, geprüft nach [47]. Ein Eintrag je Person und
   Nachricht wäre eine Kopie, die auseinanderlaufen kann.
2. **„Gelesen" gehört der Person, nicht der Nachricht.** Deshalb ein eigenes
   Objekt: die Zeile „Benachrichtigung" in 2.2 trägt nur `L`, und das bleibt
   richtig. Je Person und nicht je Rolle — dass ein Koordinator gelesen hat,
   sagt nichts über die Vertretung oder den zweiten Koordinator. Belegt: der
   Lauf erzeugte sechs Aufträge zu fünf Nachrichten, weil `MD` zwei Träger hat,
   und der Vermerk des einen ließ den des anderen offen.
3. **Die Vertretung ist Adressat der ersten Stufe.** 2.4 Regel 2 überträgt ihr
   die Rechte der Zuweisung; wäre der Rolleninhaber abwesend und sie nicht
   adressiert, erreichte die Nachricht niemanden, der handeln kann. Die Stufe
   „an deren Vertretung" aus der Stufenfolge ist etwas anderes — eine eigene
   Erinnerung, weil nichts geschehen ist.
4. **Wer nur kraft Aufsicht liest, erhält keine E-Mail.** `MA` sieht das
   Aufkommen des Betriebs ([47], letzter Satz); ein Leserecht macht niemanden
   zum Adressaten.
5. **Geprüft wird zweimal** — beim Anlegen und unmittelbar vor dem Versand.
   Zwischen beidem liegt Zeit, und ohne die zweite Prüfung überholt eine
   wartende E-Mail die Rechtelage (2.3). Der Auftrag endet dann als
   `suppressed`: unterblieben, nicht gescheitert.
6. **Ohne Mailweg wird nichts angefasst.** Kein Versuch, kein Zustand: ein
   Auftrag, der ohne Weg als erledigt gilt, wäre eine Zusage über eine E-Mail,
   die niemand gesendet hat. Gemeldet wird es trotzdem, damit „nichts
   zugestellt" nicht wie „alles zugestellt" aussieht.
7. **Die Adresse ist die Anmeldekennung** (3.11) — sie *ist* eine
   E-Mail-Adresse. Kein zweites Adressfeld: eine abweichende Zustelladresse
   wäre eine zweite Wahrheit über die Person, die kein Kapitel verlangt.
8. **Unverschlüsselt geht nichts hinaus.** `MAIL_RELAY_URL` wird nur über
   `https` genutzt, Ausnahme ist der eigene Rechner (6.8).
9. **Ein Geheimnis für beide Planeraufrufe.** Es ist derselbe Anrufer; ein
   zweites wäre eine zweite Stelle, an der es fehlen kann, ohne einen Fall zu
   trennen.
10. **Kein Audit-Eintrag je E-Mail.** Die Zustellung *ist* die Spur des
    Versands — Empfänger, Zeitpunkt, Zustand, Grund. Die Eskalationsstufe nach
    2.4 Regel 4 ist beim Anlegen der Nachricht längst protokolliert.

### Gefunden

- **Der Seed kannte die neuen Tabellen nicht.** `prisma/seed.ts` löschte die
  Benachrichtigungen „ganz zuerst", die Fremdschlüssel der Zustellung stehen
  aber auf `RESTRICT` — das Aufsetzen brach ab. Behoben: Zustellung und
  Lesevermerk gehen voran.

### Geprüft

- `npm test` **1156 grün** (+20), `npm run test:services` **330 grün** (+25),
  `npm run test:aueg` 267 Szenarien / **120 grün / 0 rot**, `npx tsc --noEmit`
  und `npm run build` sauber.
- **12 Mutationen, alle gefangen** — darunter „Vertretung erhält keinen
  Auftrag", „zweite Prüfung entfällt", „ohne Mailweg gelten Aufträge als
  unterblieben", „ein Versuch zu viel bis endgültig", „Lesevermerk ohne
  Rechteprüfung", „Lesevermerk überschreibt den Zeitpunkt", „eigener Stand
  nimmt eine fremde Zustellung", „Relay auch unverschlüsselt".
- **Am laufenden Prototyp** mit Dateiausgang: der Lauf erzeugte 5
  Benachrichtigungen und 6 Zustellungen, alle 6 Briefe wurden geschrieben
  (Betreff mit Art voran, Meldung, Vorgang, Stufe, Prüfung, Lauftag, der Satz
  aus 2.4 Regel 1 und der Weg ins Postfach). `POST /api/zustellung` ohne
  Geheimnis 401, mit Geheimnis 200 und beim zweiten Mal `betrachtet: 0` — nichts
  doppelt. Der Vermerk „gelesen" setzte sich für Holger Pietsch und ließ die
  Nachricht an Mirjam Kaluza ungelesen.

### Offen

- **Welcher Mailbetreiber** den Transport leistet, hängt wie der Planer am
  Hoster — *offene Frage 2*. Im Repository steht kein Anbietername; `.env`
  entscheidet, `.env.example` trägt nur Platzhalter.
- **Die Übergabe an ein Fremdsystem** bleibt *Frage 7*: ein dritter Weg, kein
  Ersatz.
- **`objectRef` ist beim Lieferanten die technische Kennung**, und sie steht
  damit im Betreff der E-Mail. Fachlich richtig — 3.14 nimmt denselben Zuschnitt
  wie der Audit-Eintrag (3.12) —, zu lesen ist sie nicht. Eine Änderung wäre
  eine Änderung dieses Zuschnitts und gehört nicht in diese Einheit.
- **P7** bleibt ohne Rechenweg (*Frage 30*), **Q02** ohne Adressatenliste, und
  der Abstand der Eskalationsstufen für die Prozessfristen ist *Frage 57*.
- Der Doppelpräfix in der Begründung eines Audit-Eintrags zu einer Warnung
  („P11: P11: …") besteht weiter; er betrifft nur den Eintrag.

---

## 2026-11-16 — Der ausgebliebene Lauf wird gemeldet (5.5.1, 2.4)

### Gemacht

Die vorige Einheit machte die Lücke zwischen zwei Läufen **sichtbar**; sie fiel
aber nur auf, wenn jemand hinsah. Jetzt meldet sie sich.

- **SPEC 5.5.1** hat den Abschnitt „Der ausgebliebene Lauf wird gemeldet": ab
  einem ausgefallenen Tag eine Information an `MD`, ab
  `nightlyRunMissingWarningDays` (3) eine Warnung mit Eskalation an `MA`. Der
  Schwellenwert ist Festwert des Regelwerks und in 5.0 verzeichnet; 2.4 hat den
  Eskalationsanlass „Nächtlicher Lauf ausgeblieben", Glossar 1.5 den Bezeichner.
- **`ausfallstufe`** in `lib/nightly/zeitplan.ts` stuft, **`befundLaufAusgefallen`**
  in `lib/nightly/befunde.ts` baut den Befund. Beide Wege des Laufs melden ihn —
  der Planer und der Knopf.
- Neuer Anlass `nightlyRunMissed` (Prisma-Enum, Migration
  `20261116090000_ausgebliebener_lauf`).
- **`GET /api/naechtlicher-lauf`** gibt jetzt auch `faellig` und `ausfallstufe`
  aus; die Seite zeigt die Stufe an der Lücke.

### Entscheidungen

1. **Das System kann sein eigenes Schweigen nicht melden.** Die Nachricht über
   einen ausgebliebenen Lauf entsteht **im** Lauf — also erst, wenn er wieder
   läuft. Bleibt er weg, bleibt auch sie weg. Das steht als Grenze in der SPEC,
   neben der nicht eingetragenen Erlaubnis: ein Verfahren erkennt nicht, was
   ihm niemand sagt. Wer den Ausfall *während* des Ausfalls bemerken will,
   braucht eine Überwachung **außerhalb**; das System stellt ihr die Tatsachen.
2. **Die Überwachung bekommt das Urteil, nicht nur die Zahl.** Der Zugang gibt
   `ausfallstufe` mit aus, damit eine Überwachung die Schwelle aus 5.5.1 nicht
   nachbaut — sonst gäbe es sie an zwei Stellen, und die zweite wäre außerhalb
   dieses Repositorys.
3. **Der Status bleibt 200, auch wenn Läufe fehlen.** Die Anwendung antwortet;
   der Planer ist das Problem. Das Urteil gehört in den Inhalt, nicht in den
   Statuscode — ein 503 hieße, die Anwendung sei kaputt.
4. **Gestuft, nicht binär.** Eine ausgefallene Nacht ist eine Wartung, drei
   sind ein defekter Zeitplan. Die Stufung folgt 5.1.6 und 5.4.4: kumulative
   Adressaten, die Warnung **zusätzlich** an `MA`.
5. **Die Meldung nennt die Tage, nicht nur ihre Zahl.** Eine Frist, die in
   dieser Zeit erreicht wurde, ist nachzusehen; „drei Tage" allein sagt nicht,
   welche.
6. **Kennung des Befunds ist der Stichtag.** So entsteht je Lauf genau eine
   Meldung, und ein wiederholter Lauf desselben Tages verdoppelt sie nicht
   (3.14, Eindeutigkeit).

### Nachweis

`npm test` 1136 grün (11 neue), `npm run test:services` 305 grün (7 neue),
`npm run test:aueg` 267 Szenarien / 120 grün / **0 rot**, `npx tsc --noEmit`
und `npm run build` sauber, `npm run db:deploy` und `npm run db:seed` laufen.
**10 Mutationen, alle gefangen** — darunter „Schwelle exklusiv statt inklusiv",
„Warnung nur an MA (nicht kumulativ)", „Tage nicht genannt", „Lauf von Hand
meldet die Lücke nicht" und „Zugang gibt die Stufe nicht aus".

Am laufenden Prototyp belegt: bei drei Tagen Lücke meldet `GET`
`ausfallstufe: "warnung"` mit den Tagen 2026-11-13 bis 15, der Lauf erzeugt
daraus zwei Nachrichten — `MD` auf Stufe 1 und `MA` auf Stufe 2, beide mit
Lauftag und ohne Statuswechsel — und einen Protokolleintrag als Systemlauf.
Die Seite zeigt an der Lücke „3 Tag(e): … Warnung (5.5.1)".

Die **Gherkin-Suite ohne Übersprungene** (das Werkzeug außerhalb des
Repositorys) wurde nicht erneut gefahren: ihre Datei lag im Arbeitsverzeichnis
der Sitzung und ist dort nicht mehr. Diese Einheit berührt keine Regel in
`lib/aueg/regeln/`; `npm run test:aueg` weist 0 rot aus.

### Offen

- **Welche Überwachung** außerhalb fragt, bleibt wie der Planer *offene
  Frage 2* (Hoster).
- **Zustellung** bleibt *Frage 56*, **P7** ohne Rechenweg *Frage 30*,
  **Q02** ohne Adressatenliste.

---

## 2026-11-13 — Zeitplan des nächtlichen Laufs (5.5.1)

### Gemacht

Der nächtliche Lauf war bisher ein **Knopf**. 5.5.1 sagt „einmal täglich,
Stichtag ist der Tag des Laufs" — mehr stand dort nicht, und das Fehlende ist
jetzt spezifiziert und umgesetzt.

- **SPEC 5.5.1** hat einen Abschnitt „Zeitplan des Laufs": Fälligkeitszeit
  `nightlyRunTime` (03:00), Zeitzone `nightlyRunTimeZone` (`Europe/Berlin`),
  beides Festwerte des Regelwerks und in 5.0 verzeichnet. Dazu die Regel für
  ausgefallene Tage und die Frage, wer den Lauf auslöst. Glossar 1.5 erweitert.
- **`lib/nightly/zeitplan.ts`** rechnet ohne Datenbank: Stichtag als
  Kalendertag der Zone, Fälligkeit als Weltzeit zu einer Wanduhrzeit, Lücke
  zwischen zwei Läufen.
- **`runNightlyScheduled`** ist der Lauf ohne Benutzer; `ladeLaufstand` gibt
  den Stand für Oberfläche und Planer.
- **`POST /api/naechtlicher-lauf`** ist der Zugang für einen Planer außerhalb
  des Systems, mit geteiltem Geheimnis aus `.env` (`NIGHTLY_RUN_TOKEN`, leerer
  Platzhalter in `.env.example`). `GET` gibt denselben Stand aus, ohne etwas
  auszulösen.
- Die Seite **Benachrichtigungen** zeigt Zeitplan, fälligen Stichtag, nächste
  Fälligkeit und ausgefallene Tage.

### Entscheidungen

1. **Ein ausgefallener Lauf wird nicht nachgeholt.** Der Stichtag ist nach
   5.5.1 der Tag des Laufs; ein Lauf von heute kann deshalb nicht der von
   gestern sein. Fachlich trägt das: N1 bis N6 prüfen **Spannen** („innerhalb
   des Vorlaufs oder erreicht"), keine Kanten — was gestern fällig war, findet
   der Lauf von heute noch. Der ausgefallene Tag wird deshalb **ausgewiesen**
   statt erzeugt. Das ist genau der Zweck, den `nightlyRuleRun` schon hatte:
   „nichts gemeldet" von „nicht gelaufen" zu unterscheiden.
2. **Das System führt keine eigene Uhr.** Ein Anwendungsprozess ist kein
   Planer, und ein zweiter Prozess, der wartet, wäre eine zweite Quelle der
   Wahrheit über die Zeit. Es gibt eine Adresse, die ein beliebiger Planer
   aufruft; welcher, hängt vom Hoster ab (*offene Frage 2*) und steht nicht im
   Anwendungscode.
3. **Der Aufruf ist eine Nachfrage, kein Befehl.** Ob gelaufen wird,
   entscheidet der Zeitplan und nicht der Anrufer: zu früh oder zweimal löst
   nichts aus. Deshalb genügt am Zugang ein geteiltes Geheimnis — eine
   Rollenprüfung gibt es nicht, weil es keinen Benutzer gibt. Ohne gesetztes
   Geheimnis ist der Zugang **zu**.
4. **Der Planer bekommt keinen erfundenen Benutzer.** `startedById` bleibt
   leer; im Protokoll ist der Handelnde ohnehin der Systemlauf (4.0,
   Regel 10). Ein eingesetzter Benutzer würde eine Entscheidung vortäuschen,
   die niemand getroffen hat.
5. **Gerechnet wird in der Zeitzone des Vendor Managers**, nicht nach Weltzeit. Die
   Kalendertage dieses Verfahrens sind deutsche Geschäftstage; ein Lauf nach
   Weltzeit läge an zwei Tagen des Jahres auf dem falschen Kalendertag.
   Stichtage bleiben als UTC-Mitternacht geführt — das ist eine Darstellung,
   keine Zeitzone.

### Gefunden

**Der Stichtag wurde an zwei Stellen gerechnet.** Der erste Entwurf ließ den
Stand den fälligen Stichtag bestimmen und den Lauf noch einmal — mit dem
Ergebnis, dass ein Aufruf um 02:00 Berliner Zeit den Lauf des Vortags auslöste
und ihn mit dem Stichtag von **heute** verbuchte. Ein Test hat es gezeigt.
Jetzt gibt es genau eine Stelle: der Stichtag ist der heutige Kalendertag der
Zone, und vor der Fälligkeitszeit ist sein Lauf schlicht noch nicht dran — er
wird nicht zum Lauf von gestern.

### Nachweis

`npm test` 1125 grün (18 neue zum Zeitplan), `npm run test:services` 298 grün
(14 neue), `npm run test:aueg` 267 Szenarien / 120 vollständig geprüft / **0
verletzte Zusicherungen**, `npx tsc --noEmit` und `npm run build` sauber
(die neue Route ist als `ƒ /api/naechtlicher-lauf` gebaut), `npm run db:seed`
läuft. **13 Mutationen, alle gefangen** — darunter „Stichtag nach Weltzeit",
„Versatz nur einmal gelesen", „Zugang ohne Geheimnis offen" und „Planer
schreibt einen Benutzer". Eine überlebende Mutation („Lauf nimmt den Stichtag
des Aufrufzeitpunkts") ist **gleichwertiger Code**: seit der Korrektur oben
sind beide Ausdrücke dasselbe. Eine zweite („Mitternacht als Stunde 24
gelesen") betraf eine Abfangzeile, die es jetzt nicht mehr gibt —
`hourCycle: 'h23'` ist auf 00 bis 23 festgelegt, und ein Sonderfall, den man
abfangen müsste, ist besser ein Sonderfall, den es nicht gibt.

Am laufenden Prototyp belegt: `GET` meldet den offenen Stichtag, `POST` löst
den Lauf aus (5 Vorgänge, 3 Befunde, 5 Nachrichten), der zweite `POST`
antwortet „Kein Lauf fällig", ein falsches Geheimnis mit 401. Die Oberfläche
zeigt danach „gelaufen" und — mit einer gesetzten Lücke — „3 Tag(e):
2026-11-10, 2026-11-11, 2026-11-12".

### Offen

- **Welcher Planer** den Lauf aufruft, bleibt *offene Frage 2* (Hoster). Für
  den Betrieb fehlt außerdem eine Überwachung, die meldet, wenn der Lauf
  mehrere Tage ausbleibt — die Lücke ist sichtbar, aber niemand wird auf sie
  hingewiesen. Das wäre eine Benachrichtigung über den Lauf selbst und gehört
  erst in die SPEC.
- **Zustellung** bleibt *Frage 56*, **P7** ohne Rechenweg *Frage 30*.

---

## 2026-11-13 — Befundliste für Vorschlag, Einsatz und Verlängerung (4.7)

### Gemacht

Die vorige Einheit ließ elf Zeilen aus 4.7 stumm, weil drei Dienste **keine
Befundliste** führten: ihr `Regelstand` speiste nur die Vorbedingungen. Jetzt
führen sie eine — `StaffingFinding` in `lib/services/staffing.ts` — und melden:

- **Profilvorschlag** (4.2.3): **P1** an Q07, **P6** an Q08, **P11** an Q09 bei
  der Sichtung; **P6** an Q12 und **P11** an Q13 bei der Zusage.
- **Einsatz** (4.3.1): **P6** an Q15, **P11** an Q17, **P4** an Q18 beim
  Anlegen.
- **Verlängerung** (4.3.2): **P1** an Q28 und **P3** an Q29 bei der
  Genehmigung, **P4** an Q32 bei der Wirksamkeit.

Zwei Rechnungen fehlten dafür. **P6** wurde am Vorschlag gar nicht gerechnet —
`regelstandFuerVorschlag` lud den Konzernverbund des Entleihers nicht, obwohl
Q08 und Q12 nach Vorbeschäftigung „beim Entleiher **oder im Konzern**" fragen
(§ 18 AktG, 5.3.1). Am Einsatz wurde der Drehtürstand zwar gerechnet, aber
nicht weitergereicht: der `Regelstand` behielt nur die Tatsache, nicht den
Befund. **P11** gab seine Adressaten nicht heraus; sie standen in der Regel
(`adressatenArbeitsverhaeltnis`) und endeten an der Brücke. `Arbeitsverhaeltnis‐
stand` in `lib/aueg/anbindung.ts` trägt sie jetzt wie die anderen Stände.

### Entscheidungen

1. **Q18 misst nicht, was Q36 misst.** Naheliegend wäre
   `comparableWageUsable` gewesen — die Tatsache aus 5.2.4. Sie trägt aber die
   **Sperre** aus Q36 und verlangt dafür zwei Teile: Fälligkeit erreicht *und*
   kein verwendbarer Eintrag. Beim Anlegen liegt die Fälligkeit regelmäßig in
   der Zukunft; an ihr gemessen wäre Q18 immer erfüllt und die Zeile ohne
   Wirkung — derselbe Fehler, den die vorige Einheit an Q37 gefunden hat. 4.7
   schreibt für Q18 die andere Bedingung: „Vergleichsentgelt hinterlegt".
   Gemessen wird deshalb `verwendbar`. Q32 misst dagegen **doch**
   `comparableWageUsable`, weil 4.7 dort ausdrücklich „für den Zeitraum ab
   Equal-Pay-Fälligkeit" schreibt.
2. **Die Sperre aus Q12 steht nicht in der Liste.** 4.7 nennt für Q12
   „Warnung bei Treffer, **Sperre** bei fehlender Erklärung". Die Sperre ist
   die Vorbedingung `hasPreviousEmploymentDeclaration` aus 4.2.3 — sie hat den
   Übergang verhindert, bevor ein Befund entsteht. Ein Befund beschreibt, was
   bei einem **vollzogenen** Übergang festgestellt wurde.
3. **Q07 misst die Schwelle, nicht die Überschreitung.** `maxDurationExceeded`
   ist die Sperre aus Q11. Q07 warnt **vor** ihr, also an den Stufen `warnung`
   und `erreicht` aus 5.1.6. `hinweis` bleibt draußen: 5.1.6 gibt ihm die
   Ergebnisart Information, und eine Information erzeugt nach 5.5.2 keine
   Nachricht.
4. **P4 an der Verlängerung wird nur einmal entschieden.** Zuerst stand die
   Bedingung zweimal da — beim Rechnen (`transition === 'makeEffective'`) und
   beim Melden. Eine Mutation zeigte, dass die zweite wirkungslos war. Zwei
   Stellen, die dasselbe entscheiden, widersprechen sich irgendwann; die
   Entscheidung fällt jetzt beim Rechnen, und `befundeVerlaengerung` meldet,
   was vorliegt.
5. **Der Prüfzeitpunkt von P11 ist der erste Überlassungstag, nicht der Tag
   der Entscheidung** (5.3.4): am Vorschlag `availableFrom`, am Einsatz der
   geplante Beginn. Ein Kandidat, der zwischen Sichtung und erstem Tag
   eingestellt wird, löst deshalb keine Warnung aus.

### Nachweis

`npm test` 1107 grün, `npm run test:services` 284 grün (13 neue),
`npm run test:aueg` 267 Szenarien / 120 vollständig geprüft / **0 verletzte
Zusicherungen**, `npx tsc --noEmit` und `npm run build` sauber, `npm run
db:seed` läuft. **17 Mutationen, alle gefangen** — darunter „Q18 an der Sperre
aus Q36 gemessen", „Vorschlag ohne Konzernverbund", „P11 ohne Adressaten" und
„P11 am Tag der Entscheidung statt am ersten Tag". Drei Mutationen überlebten
zunächst; zwei waren falsch formuliert, die dritte (Q28 umgedreht) deckte eine
echte Lücke auf und hat jetzt ihren Test.

In der Oberfläche auf Musterdaten belegt: Profilvorschlag PV-2026-0001
(Bewerber ohne Arbeitsverhältnis) vom Lieferanten vorgelegt und vom Vendor Manager
gesichtet. Die Sichtung erzeugt neben der Nachricht aus Kapitel 4 die Warnung
aus Q09 an `MD` **und** `LD`, jede in ihrer Organisation, mit
`submitted → reviewed` und ohne Lauftag — und einen Protokolleintrag (5.5.2
Nr. 1).

### Offen

- **P7** hat weiterhin keinen Rechenweg (*Frage 30*), **P8** und Q02 keine
  Adressatenliste. Damit bleiben aus 4.7 nur noch Zeilen offen, denen die
  Fachgrundlage fehlt — keine mehr, der nur die Anbindung fehlte.
- Der Protokolleintrag zu einer Warnung liest sich als „P11: P11: …": die
  Meldung der Regel trägt ihr Kürzel schon, und `benachrichtigeWarnung` stellt
  es noch einmal voran. Kosmetisch, betrifft nur den Eintrag, und es gilt
  ebenso für die Warnungen der vorigen Einheit — deshalb hier nur notiert.
- **Zustellung** bleibt *Frage 56*, der **Zeitplan** des nächtlichen Laufs
  fehlt weiterhin (heute ein Knopf).

---

## 2026-11-13 — Warnungen aus 4.7 als Benachrichtigung (5.5.2, 3.14)

### Gemacht

4.7 sagt zu jeder **Warnung**: „Der Übergang findet statt, erzeugt aber eine
Benachrichtigung an die zuständige Rolle und einen Eskalationsanlass." Die
vorige Einheit löste das für **P1** am Stundenjournal ein; jetzt tun es alle
Warnungen, die ein Fachdienst an seinem Übergang rechnet:

- **Stundenjournal** (4.4): **P3** an Q34, **P10** an Q37 — zusätzlich zu P1 an
  Q33 und Q35. Q34 gehört dem Systemübergang `submitted` → `inApproval` und
  wird jetzt **vor** der Transaktion gerechnet, damit seine Warnung mit ihm
  entsteht und nicht nach ihm.
- **Abrechnungsbeleg** (4.5.2): **P9** an Q38 und **P4** an Q39. Q40 (P5) ist
  eine Information und erzeugt nach 5.5.2 keine Nachricht.

Dafür geben die Brücken in `lib/aueg/anbindung.ts` jetzt die **Adressaten**
heraus, die die Regeln ohnehin rechnen — `Entgeltstand`, `EqualPaystand`,
`Drehtuerstand`, `Erlaubnisstand` und `Nachweisstand` tragen sie wie
`Hoechstdauerstand` schon vorher. Welche Rolle ein Befund angeht, steht damit
in Kapitel 5 und in der Regelwerkkonfiguration, nicht im Fachdienst.

Die Belegprüfungen laufen jetzt auf der **Ableitung** statt auf dem
gespeicherten Beleg: Q38 bis Q40 gehören dem Übergang „— → `created`", und zu
diesem Zeitpunkt gibt es den Beleg noch nicht. `befunde` nimmt deshalb Journal-
und Einsatzkennungen entgegen (`Belegbezug`), nicht die geladene Zeile.

### Entscheidungen

1. **Ein Befund aus Q37 war nie unerfüllt.** Der Dienst maß ihn an
   `mandatoryDocumentsPresent` — der Tatsache, die eine **Vorbedingung** liest
   („nicht gesperrt", 5.4.4). Q37 trägt aber eine Warnung, und eine Warnung ist
   nach 5.4.4 keine Sperre: an jener Tatsache gemessen war die Zeile immer
   erfüllt und damit wirkungslos. Erfüllt ist sie jetzt, wenn der Pflichtkatalog
   **keinen** Mangel nennt. Das ist ein Fehler im Code gewesen, nicht in der
   Spezifikation — korrigiert wurde der Code (CLAUDE.md, Regel 1).
2. **Welche der beiden Equal-Pay-Listen gilt, entscheidet der Vorgang.** 5.0
   nennt `adressatenEqualPayHinweis` für „`equalPayNoticeDays` erreicht", 2.4
   die Warnung „Equal-Pay-Frist erreicht, **Vergleichsentgelt fehlt**". Q34
   kennt beide Tatsachen: liegt das Entgelt am Einsatz, ist die Fälligkeit ein
   Hinweis an `MD` und `KE`; fehlt es, tritt `MA` hinzu. Gewählt wird nach der
   Bedingung, die in der Konfiguration selbst steht — nicht nach Gefühl.
3. **Eine Stelle entscheidet, was gemeldet wird.** `warnungsbefunde` in
   `lib/notifications/uebergaenge.ts` ist der eine Filter für beide Dienste:
   gemeldet wird, was **unerfüllt** ist und die Ergebnisart **Warnung** trägt.
   Die Information erzeugt nach 5.5.2 keine Nachricht, und die Sperre hat den
   Übergang verhindert. Vorher stand derselbe Satz zweimal im Code — und ein
   Satz, der zweimal dasteht, steht irgendwann verschieden da.
4. **Der Beispielstand zeigt die Warnungen jetzt an echten Daten.** Zwei
   Zeilen im Seed: die Unterweisung von E-2026-0005 läuft vor dem Ende des
   Einsatzes ab (Q37), und **ein** Vergleichsentgelt-Eintrag trägt die
   Tätigkeit eines Einsatzes wörtlich. Ohne den zweiten sperrte P4 jede
   Genehmigung (Q36) — es gab im Beispielstand kein genehmigtes Journal, keine
   Abrechnung und damit auch keine der Warnungen zu sehen. Die übrigen Einträge
   bleiben bewusst unpassend: die Sperre aus Q36 ist an ihnen genauso zu sehen.

### Offen

- **Einsatz, Verlängerung und Profilvorschlag** melden ihre Warnungen noch
  nicht (Q07, Q08, Q09, Q12 bis Q15, Q17, Q18, Q28, Q29, Q32). Der Grund ist
  nicht die Anbindung — die Adressaten liegen jetzt vor —, sondern dass diese
  drei Dienste **keine Befundliste** führen: ihr Regelstand speist nur die
  Vorbedingungen. Eine Liste dort einzuführen ändert, wie diese Übergänge
  berichten, und gehört in eine eigene Einheit.
- **P7 und P8** bleiben außen vor: P7 hat keinen Rechenweg (*Frage 30*), und
  P8 führt an der Bedarfsanfrage (Q02) eine Warnung, deren Adressaten 5.3.3
  nur für die Kriterien am Einsatz nennt.
- Zustellung gibt es weiterhin nicht (*Frage 56*).

### Geprüft

- `npm test` **1107 grün** (5 neu), `npm run test:services` **271 grün**
  (5 neu), `npm run test:aueg` unverändert **267 Szenarien / 120 grün /
  0 rot**, Kontrolllauf ohne Überspringen **0 verletzte Zusicherungen**.
- `npx tsc --noEmit` und `npm run build` sauber, `npm run db:seed` läuft.
- **12 Mutationen, 0 überlebt** — darunter „Q37 misst wieder die Sperre statt
  des Mangels", „Q34 adressiert immer nur den Hinweis", „Q34 hängt am falschen
  Übergang", „P4/P9/P10 geben ihre Adressaten nicht heraus" und vier am Beleg.
  Zwei Mutationen am Filter überlebten zunächst in den Fachdiensten; sie sind
  der Grund, warum er jetzt an **einer** Stelle steht und dort eigene Tests hat.
- In der Oberfläche: ein Novemberjournal zu E-2026-0005, vom Lieferanten
  erfasst und eingereicht, vom Bedarfsträger und vom Vendor Manager genehmigt. Die
  Genehmigung erzeugt die Warnung aus Q37 — „Der Nachweis ist am 2026-11-01
  abgelaufen" — an `KB` **und** `LD`, jeden in seiner Organisation, neben der
  Nachricht aus Kapitel 4 („ist genehmigt"). Beide tragen den Statuswechsel
  `inApproval` → `approved` und keinen Lauftag.

---

## 2026-11-12 — Benachrichtigungen aus den Übergängen (Kapitel 4, 3.14)

### Gemacht

Jeder Übergang aus Kapitel 4 erzeugt jetzt die Nachrichten, die seine Spalte
**„Nebenwirkungen"** nennt — und nur die. Der Katalog steht in
`lib/notifications/uebergaenge.ts` und ist eine **Abschrift** von Kapitel 4:
elf Statusmodelle, 71 Übergänge, je Zeile die Adressaten oder die Begründung,
warum es keine gibt. Geschrieben wird in `lib/services/notifications.ts`, in
**derselben Transaktion** wie der Übergang; angebunden sind alle Fachdienste,
die Kapitel 4 führt — Bedarf, Einladung, Angebot, Profilvorschlag, Einsatz,
Verlängerung, Zeiterfassung, Abrechnung, Lieferantenstatus und Nachweis.

Die Spezifikation hat dafür in **3.14** einen neuen Abschnitt
„Benachrichtigung aus einem Übergang": Katalog, Art und Stufe, die Tabelle der
**relativen Adressaten** („an den Antragsteller", „an die Gegenseite", „an die
Rolle der nächsten Stufe"), die Lesart von „über `MD`", und wo die
Pflichtbegründung in die Meldung gehört. 4.0 Regel 8 verweist darauf.

**Neue Dateien:** `lib/notifications/uebergaenge.ts(.test.ts)`,
`lib/services/notifications.ts`, `tests/services/notifications.test.ts`,
Migration `20261112170000_benachrichtigung_aus_uebergaengen`.

### Entscheidungen

1. **Die Eindeutigkeitsbedingung aus 3.14 gilt nur für den Lauf.** Sie war für
   den nächtlichen Lauf gebaut, der täglich über denselben Bestand läuft. Eine
   Nachricht aus einem Übergang entsteht einmal mit ihrem Übergang — und
   derselbe Übergang kann sich wiederholen: 4.4 führt `inApproval` →
   `inApproval` je Freigabestufe, und ein Beleg kann nach geklärter
   Beanstandung erneut freigegeben und erneut beanstandet werden (4.5). Der
   partielle Index auf `runDate IS NULL` hätte genau die zweite Nachricht
   verschluckt — die, auf die jemand wartet. Er ist aufgehoben; 3.14 sagt das
   jetzt ausdrücklich.
2. **Eine leere Adressatenliste ist eine Aussage, keine Lücke.** 21 der 71
   Übergänge erzeugen keine Nachricht, und jeder trägt im Katalog den Wortlaut
   von Kapitel 4, der das begründet — „keine Benachrichtigung an andere
   Lieferanten" (4.2.2), das planmäßige Ende eines Einsatzes, die Bestätigung
   eines Belegs. Ein Test erzwingt diese Begründung, und ein zweiter vergleicht
   den Katalog mit **allen** Übergangstabellen: ein neuer Übergang ohne
   Entscheidung über seine Nachricht fällt auf, bevor er in den Betrieb kommt.
3. **Die Benachrichtigung ist ihre eigene Spur.** 3.14 sagt das; ein
   zusätzlicher Audit-Eintrag entsteht deshalb nur, wo ein Kapitel ihn eigens
   verlangt — 2.4 Regel 4 für jede Eskalations**stufe** (aus einem Übergang ist
   das allein die Sperre des Lieferanten, 4.6) und 5.5.2 Nr. 1 für jedes
   Prüfergebnis. Für die Information über einen vollzogenen Übergang genügt der
   Eintrag des Übergangs selbst (4.0 Regel 3); ein zweiter je Adressat würde
   das Protokoll vervielfachen, ohne eine Frage zu beantworten.
4. **Relative Adressaten werden aufgelöst, nicht geraten.** „An die jeweils
   andere Seite" ohne Antragsteller, „an die Gegenseite" ohne Belegseite, `KE`
   in einem Vorgang ohne Kunden: in allen drei Fällen entfällt die Nachricht,
   statt an irgendwen zu gehen (2.3). Die Rolle des Antragstellers liest sich
   an seinem **Mandanten** ab — [25] gibt den Antrag `KB`, `LD` und `MD`, und
   in jeder dieser Organisationen gibt es dafür genau eine Rolle.
5. **„Über `MD`" ist kein Weiterleitungsmechanismus.** 4.2.3 schreibt
   „Benachrichtigung an `LD` über `MD`". Beide Rollen erhalten die Nachricht,
   jede auf Stufe 1 in ihrer Organisation; der Zusatz sagt, wer sie
   verantwortet, nicht, auf welchem Weg sie läuft.
6. **Die Warnung aus 4.7 ist ein eigener Anlass.** `trigger = ruleWarning`,
   `kind = warning`, mit `ruleRef` — sie tritt neben die Nachricht aus der
   Spalte „Nebenwirkungen", sie ersetzt sie nicht: die eine sagt, dass der
   Vorgang weitergegangen ist, die andere, womit.

### Offen

- **Die Warnungen aus 4.7 sind erst zur Hälfte angebunden.** Gemeldet wird
  **P1** am Stundenjournal (Q33 und Q35), weil 5.1.6 für genau diesen Befund
  die Adressaten nennt. **P3**, **P10** (Journal) und **P9**, **P4**, **P5**
  (Beleg) fehlen: ihre Adressaten hängen an einer **Stufe** (5.0 für Equal Pay,
  5.4.4 je Nachweisart), und die trägt der Befund in `TimesheetFinding` bzw.
  in der Belegprüfung nicht. Sie durch `lib/aueg/anbindung.ts` zu führen ist
  die nächste Arbeitseinheit; eine geratene Rolle wäre eine Entscheidung über
  die Belastung einer Organisation.
- **Zustellung gibt es weiterhin nicht** (*Frage 56*): die Nachricht entsteht
  als Objekt und wird angezeigt, mehr nicht.
- **Ein Zeitplan für den nächtlichen Lauf** fehlt weiter; heute startet ihn
  eine Schaltfläche.
- **Neue offene Frage 58:** welche Rolle „der Antragsteller" ist, wenn eine
  Person mehrere Rollen in derselben Organisation trägt. Die Umsetzung nimmt
  bis zur Antwort die erste nach der Reihenfolge in 2.1 — deterministisch und
  innerhalb der Organisation, also ohne Offenlegung über 2.3 hinaus.

### Geprüft

- `npm test` **1102 grün** (42 neu), `npm run test:services` **286 grün**
  (21 neu), `npm run test:aueg` unverändert **267 Szenarien / 120 grün /
  0 rot**, Kontrolllauf ohne Überspringen **0 verletzte Zusicherungen**.
- `npx tsc --noEmit` und `npm run build` sauber, `npm run db:seed` läuft.
- **18 Mutationen, 0 überlebt** — darunter vertauschte Seiten bei „an die
  jeweils andere Seite", `KE` beim Lieferanten, nur der erste von mehreren
  Lieferanten adressiert, Eskalationsstufe nicht protokolliert, Statuswechsel
  vertauscht, Begründung immer in der Meldung. Die Mutation „Beleg: Seite
  immer Verkauf" überlebte zunächst — die Prüfung war nur auf der
  Verkaufsseite; ein Test für die Gutschrift der Einkaufsseite kam dazu.
- In der Oberfläche: die Sperre eines Lieferanten erzeugt zwei Nachrichten —
  `LA` Stufe 1 als Information, `MA` Stufe 2 als Warnung mit Eskalation, beide
  mit `active → blocked` und ohne Lauftag. Die Lieferantenadministratorin sieht
  **nur ihre eigene**; die Genehmigerin des Kunden sieht **nur** die
  eingereichte Bedarfsanfrage ihres Mandanten ([47], 2.3).

---

## 2026-11-12 — Nächtlicher Lauf und Benachrichtigungen (5.5.1, 3.14, 2.4)

### Gemacht

Der **nächtliche Lauf** aus 5.5.1 c rechnet und meldet: **N1** (P9, Ablauf der
AÜG-Erlaubnis), **N2** (P1, Höchstüberlassungsdauer), **N3** (P3/P4,
Equal-Pay-Fälligkeit ohne Vergleichsentgelt), **N5** (P10, Ablauf eines
Nachweises) und **N6** (P2, Unterbrechung über drei Monate). Dazu drei
Eskalationsanlässe aus 2.4, die an einer Frist hängen: Stundenjournal nicht
eingereicht, Stundenjournal nicht genehmigt vor Periodenschluss, Beleg
beanstandet und nicht geklärt.

Damit sie einen Gegenstand haben, führt die Spezifikation jetzt ein Objekt für
die Nachricht: **3.14 Benachrichtigung und Eskalation**, mit Matrixzeile und
Fußnote **[47]**. Kapitel 4 nennt „Benachrichtigung an `KB`" in fast jeder
Zeile, und 2.4 verlangt zu jeder Eskalationsstufe einen Eintrag mit Anlass,
Adressat und Zeitpunkt — ohne Objekt war das eine Zusage ohne Gegenstand.

**Neue Dateien:** `lib/nightly/befunde.ts(.test.ts)`,
`lib/services/nightly.ts`, `app/benachrichtigungen/page.tsx(actions.ts)`,
`tests/services/nightly.test.ts`, Migration
`20261112140000_benachrichtigung_3_14_und_naechtlicher_lauf`. In
`lib/aueg/anbindung.ts` kamen die Brücken `erlaubnisVorlauf`,
`nachweisVorlauf` und `unterbrechungsstand` hinzu; `hoechstdauerstand` gibt
jetzt auch Restbudget, Schwelle und Adressaten heraus.

### Entscheidungen

1. **Die Stufe kommt aus der Restzeit, nicht aus einem Takt.** 5.4.4, 5.1.6 und
   5.0 nennen Vorlaufwerte je Stufe, und die Adressaten sind **kumulativ**: die
   Warnung geht *zusätzlich* an `LD`, nicht statt an `LA`. Die Eskalationsstufe
   der Benachrichtigung ist deshalb die **Stellung in dieser Liste** — sie wird
   abgelesen und nicht gezählt. Für die Prozessfristen aus 4.0 gibt es nur
   einen Termin und danach eine Reihenfolge ohne Abstand; dort erzeugt der Lauf
   nur die Stufe der zuständigen Rolle (*Frage 57*).
2. **Adressiert wird eine Rolle in einer Organisation, nicht eine Person.** 2.4
   sagt „Erinnerung an die zuständige Rolle"; wer sie gerade trägt, steht in
   den Rollenzuweisungen (3.11). Daraus folgt [47]: lesen darf, wessen
   Zuweisung Rolle **und** Mandant trifft. Eine Rolle, die der Vorgang nicht
   verortet — `KE` an einem Vorgang ohne Kunden —, wird **nicht** adressiert;
   die Nachricht entfällt, statt an irgendwen zu gehen.
3. **Der Lauf ist wiederholbar.** Je Anlass, Vorgang, Adressat, Stufe und
   Lauftag entsteht **eine** Benachrichtigung (3.14). Ein zweiter Lauf am
   selben Tag findet dieselben Befunde und legt nichts doppelt an. Das ist
   keine Bequemlichkeit: ein Verfahren, das Fristen überwacht, muss nach einem
   Abbruch neu startbar sein.
4. **Der Lauf wird festgehalten, auch wenn er nichts findet.** Ohne die Zeile
   `nightlyRuleRun` wäre „nichts gemeldet" nicht von „nicht gelaufen" zu
   unterscheiden — und das ist der wichtigere der beiden Fälle.
5. **Anstoßen darf ihn nur, wer alle Nachrichten sieht.** Gefragt wird das über
   einen Vorgang **ohne Adressaten**: [47] verlangt, dass die Nachricht an die
   eigene Zuweisung gerichtet ist, und eine ohne Adressaten ist das für
   niemanden. `MA` trägt die Fußnote nicht und kommt durch. Wer nur die eigenen
   Nachrichten sieht, kann keinen Lauf verantworten, der fremde erzeugt.
6. **Der Lauf ist eine Systemhandlung.** Seine Protokolleinträge werden **als
   Systemlauf gebaut** und nicht über einen Benutzer ohne Entscheidung: so
   steht die Systemhandlung im Aufbau des Eintrags und nicht in einem
   Kennzeichen, das eine Benutzerkennung überschreiben könnte (4.0, Regel 10).
7. **N4 fehlt, und zwar benannt.** Die Zeile verlangt P7, und für die
   Arbeitskampfanzeige führt Kapitel 3 kein Feld (*Frage 30*); 5.3.2 sagt
   selbst, die Regel sei „prüfbar, aber nicht auswertbar". Der Katalog der
   Anlässe führt sie deshalb nicht — ein Katalogwert ohne Erzeuger wäre eine
   Zusicherung, die nichts einlöst.

### Nebenbefund: der Seed widersprach 3.7

Die Einsätze des Seeds hatten **keine** abgeleiteten Fristenfelder:
`maxDurationEndDate`, `countedDurationDays` und `equalPayDueDate` standen leer,
weil der Seed die Einsätze direkt anlegt und die Übergänge umgeht, an denen
5.1.3 und 5.2.3 sie fortschreiben. Ein aktiver Einsatz ohne Fristenstand ist
nach 3.7 ein Datenfehler — und der nächtliche Lauf hätte ihn als „nichts zu
prüfen" gelesen. Der Seed rechnet die drei Felder jetzt mit denselben
Rechenwegen wie der Dienst.

Damit der Lauf an den Beispieldaten etwas zu melden **hat**, tragen drei
Zeilen jetzt Termine, die bald erreicht sind: die Erlaubnis des zweiten
Lieferanten (N1), eine Unterweisung mit Enddatum (N5) und eine laufende
Unterbrechung über drei Monate (N6). Das ist dieselbe Haltung wie bei den
Zuschlagsarten in M5 — die Beispieldaten zeigen den Fall, nicht nur die
Abwesenheit des Falls.

### Geprüft

- `npm test`: **1060** grün in 45 Dateien (38 neu).
- `npm run test:services`: **245** grün in 8 Dateien (19 neu).
- `npm run test:aueg`: **267 Szenarien, 120 grün, 0 rot** — unverändert;
  `git status` auf `tests/aueg/` ist leer (CLAUDE.md, Regel 1).
- Kontrolllauf **ohne Überspringen**: 120 vollständig geprüft, 147 ausstehend,
  **0 verletzte** — unverändert.
- `npx tsc --noEmit` und `npm run build` fehlerfrei, `npm run db:seed` zweimal
  hintereinander.
- **Mutationstests:** 15 Mutationen, alle gefangen — **drei erst nach einer
  Korrektur**. Zwei davon waren kein Testmangel, sondern **toter Code**: die
  Prüfung „sieht alle Nachrichten" trug eine zweite Bedingung, die nie etwas
  entschied, und der Protokolleintrag des Laufs nahm eine Benutzerkennung
  entgegen, die `handelnder()` bei `decision = null` ohnehin verwirft. Beides
  ist entfernt; die Systemhandlung steht jetzt im Aufbau des Eintrags. Die
  dritte — [47] ohne Mandantenprüfung — überlebte, weil die Mandantengrenze
  denselben Fall schon abfängt; die Fußnote hat jetzt eigene Tests, die die
  Schicht erreichen, statt sich auf die Grenze zu verlassen.
- **Gegenprüfung durch die Oberfläche**: der Lauf meldet an den Beispieldaten
  fünf Nachrichten aus drei Befunden — N1 **zweistufig** an `LA` und `LD`
  (23 Tage Restzeit), N5 an `KB` und `LD` (13 Tage), N6 als **Information** an
  `MD`. Ein zweiter Lauf am selben Tag erzeugt **0 neue**. Die
  Lieferantenadministratorin des zweiten Lieferanten sieht **genau eine**
  Nachricht — die an `LA` ihrer eigenen Organisation —, keinen Lauf und keinen
  Knopf.

### Neu offen

- **Frage 56 — auf welchem Weg wird benachrichtigt, und gilt eine Nachricht
  als gelesen?** Die Umsetzung erzeugt das Objekt und zeigt es im System an;
  sie versendet nichts und führt keinen Lesezustand. Die **Eskalation** braucht
  ihn nicht — sie läuft nach Zeit (2.4, Regel 2).
- **Frage 57 — in welchem Abstand rückt eine Eskalation auf die nächste
  Stufe?** Für Kapitel 5 steht die Stufe in der Restzeit; für die
  Prozessfristen aus 4.0 fehlt der Takt. Bis zur Antwort erzeugt der Lauf dort
  nur die Stufe der zuständigen Rolle.

### Offen

- **Die Benachrichtigungen aus den Übergängen** (Kapitel 4) fehlen weiterhin:
  „Benachrichtigung an `MD`" beim Einreichen eines Angebots, an `KB` beim
  Vorlegen eines Profils, an `LD` beim Zuschlag. Das Objekt trägt sie — der
  Zuschnitt ist derselbe, nur mit leerem `runDate` —, aber kein Dienst erzeugt
  sie. Das ist die nächste Arbeitseinheit und berührt jeden Fachdienst.
- **Ein Zeitplan** fehlt: den Lauf stößt heute ein Knopf an. Am Verfahren
  ändert das nichts (Stichtag, Systemkennzeichen, Wiederholbarkeit sind
  dieselben), an der Betriebssicherheit schon.
- **N4** bleibt ohne Rechenweg, solange *Frage 30* offen ist.
- Die **Eskalationsanlässe** „Bedarfsanfrage nicht entschieden",
  „Ausschreibung ohne Angebot" und „Profil ohne Rückmeldung" aus 2.4 sind nicht
  umgesetzt: sie hängen an Prozessfristen, deren Stufenfolge *Frage 57*
  braucht, und an Fristfeldern, die der Lauf heute nicht liest.

---

## 2026-11-12 — M6 gebaut: Abrechnung (3.9, 4.5)

### Gemacht

Die Abrechnung ist umgesetzt — **Abrechnungsbeleg** und **Belegposition** samt
Statusmodell 4.5.2, der **Periodenschluss** aus 4.5.1 und die drei
Querschnittszeilen, die 4.7 dem Beleg zuordnet: **Q38** (P9, Erlaubnis im
Leistungszeitraum), **Q39** (P4, Vergleichsentgelt) und **Q40** (P5,
Branchenzuschlagsstufe). Alle drei sind **Warnung oder Information** — am Beleg
sperrt keine Prüfung.

Dazu die **Korrekturfassung** aus 4.4: sie stand bisher nur im Statusmodell,
der Dienst legte keine an. Sie gehört hierher, weil 4.5.2 sie zur Vorbedingung
der Klärung macht („wenn sich die Zeiten ändern: Korrekturfassung genehmigt").

**Neue Dateien:** `lib/status/billingDocument.ts(.test.ts)`,
`lib/status/billingPeriod.ts(.test.ts)`, `lib/billing/items.ts(.test.ts)`,
`lib/services/billing.ts`, `app/abrechnung/page.tsx(actions.ts)`,
`tests/services/billing.test.ts`, Migration
`20261112093000_abrechnung_3_9_beleg_und_periodenschluss`. Mit der Zeile
„Abrechnungsbeleg, Belegposition (3.9)" ist **jede** Zeile der Matrix 2.2
belegt; die Fußnoten [30], [31] und [32] sind hinterlegt.

### Entscheidungen

1. **Am Beleg sperrt keine Prüfung — und das steht im Typsystem.** 4.7 gibt
   Q38 bis Q40 nur Warnung und Information, weil die Leistung **erbracht** ist
   (5.5.5): eine Sperre der Abrechnung verhindert keine Überlassung mehr, sie
   hält dem Leiharbeitnehmer und dem Lieferanten das Entgelt für einen Fehler
   vor, der vorher entstanden ist. Keine Vorbedingung dieses Modells trägt
   deshalb eine `ruleRef` — und ein Test hält genau das fest. Der Gegensatz zu
   4.4, wo Q36 die einzige Sperre ist, ist beabsichtigt.
2. **Zwei Beanstandungsübergänge statt eines.** 4.5.2 führt `released` →
   `disputed` zweimal, je Seite, mit verschiedenen Rollen: `KE` ([31]) auf der
   Verkaufsseite, `LD` ([32]) auf der Einkaufsseite. Ein Übergang mit beiden
   Rollen ließe `KE` eine Gutschrift beanstanden, die sie nie sieht. Dieselbe
   Bauart wie die zwei Genehmigungsübergänge in 4.4.
3. **Das Öffnen einer Periode ist ein Übergang, keine Anlage.** 4.5.1 nennt
   „`MA` (anlegen), `MD` öffnet ([33])", und die Matrix gibt `MD` auf dieser
   Zeile **kein** `A`, sondern `L S[33]` — [33] lautet „Öffnen und Schließen".
   Der Übergang trägt deshalb `operation: 'transition'`; ohne diese Angabe
   könnte `MD` keine Periode öffnen, obwohl 4.5.1 und [33] es beide sagen.
4. **Die Mengen kommen aus den Journalen, die Preise aus den Preislisten.** Der
   Grundsatz wird am Einsatz **gelesen** (3.7 führt beide Seiten als Verweis),
   nicht aus Qualifikation und Standort neu gesucht — dieselbe Linie wie bei P1
   und P3. Gesucht wird nur der Zuschlagssatz, und zwar in der Preisliste
   **derselben** Seite: die Differenz der beiden Seiten ist die Marge des
   Vendor Managers ([41], [42]), und eine Suche über beide würde sie vermischen.
5. **Ein fehlender Zuschlagssatz ist ein Mangel, keine Lücke.** Der
   `defaultValue` der Zuschlagsart (3.8) tritt **nicht** an die Stelle der
   Preisposition: er ist die Vorbelegung für deren Anlage, keine Vereinbarung
   zwischen den Parteien. Ein Betrag aus dem Katalog statt aus der Preisliste
   wäre eine erfundene kaufmännische Abrede; 4.5.2 macht die Preisposition
   ausdrücklich zur Vorbedingung.
6. **Ein Journal wird nicht zweimal abgerechnet — auf derselben Seite.** Das
   sagt 3.9 nicht ausdrücklich, folgt aber zwingend aus ihm. Die **andere**
   Seite rechnet dasselbe Journal sehr wohl ab: Kundenrechnung und
   Lieferantengutschrift beruhen auf denselben Stunden zu verschiedenen
   Preisen. Ein **Storno** gibt die Journale wieder frei — dafür ist er da.
7. **Der Storno bucht gegen, er löscht nicht.** Der stornierte Beleg bleibt
   und bekommt einen neuen Beleg mit `cancellationOf` und **negativen** Mengen
   (3.9): so bleibt jede Zeile bis zur Zeitposition nachvollziehbar, und die
   Summe beider Belege ist null. Die Belegnummern bleiben lückenlos, weil sie
   wie die Protokollnummer aus einer **gesperrten Zeile** kommen und nicht aus
   einer Datenbanksequenz (3.12, dieselbe Begründung).
8. **Die Prüffrist begrenzt eine Handlung, sie löst keine aus.** 4.5.2 macht
   „innerhalb der Prüffrist" zur Vorbedingung der Beanstandung; nach ihrem
   Ablauf bleibt der Beleg `released` und gilt als akzeptiert, **ohne** dass
   ein Übergang das feststellt. Keine Bestätigungsfiktion (2.4, Regel 1). Die
   Frist kommt aus `processDeadlineConfig` des Kunden (3.1), sonst aus der
   Vorbelegung von 14 Kalendertagen (4.0).

### Ein Fehler in M5, den die Abrechnung aufgedeckt hat

**Q36 las zu milde.** Das Journal-Dienst prüfte für P4 den Wert **am Einsatz**
(`comparableWage !== null`), während 4.7 und 5.2.4 vom **Eintrag des
Standorts** sprechen: „kein verwendbarer Vergleichsentgelt-Eintrag" (5.5.5).
Beides ist P4, und zwei Lesarten derselben Prüfung in einem Programm sind eine
zu viel — aufgefallen ist es, weil Q39 am Beleg dieselbe Prüfung braucht.

Korrigiert wurde der **Code**, nicht die Spezifikation (CLAUDE.md,
„Spezifikation vor Code"): `entgeltstand()` in `lib/aueg/anbindung.ts` ruft
jetzt die echte Regel `pruefeVergleichsentgelt` (5.2.4) auf, und beide Dienste
lesen sie durch **eine** Funktion. Die Sperre greift damit auch, wenn der
Eintrag am Standort fehlt oder mehrdeutig ist — und sie greift weiterhin
**nicht** vor der Fälligkeit und **nicht** bei einer Schätzung (`estimate` ist
nach 3.3 verwendbar). Vier neue Dienst-Tests halten die Unterscheidung fest;
eine Mutation, die die alte Lesart wiederherstellt, wird gefangen.

### Geprüft

- `npm test`: **1022** grün in 44 Dateien (91 neu).
- `npm run test:services`: **226** grün in 7 Dateien (61 neu).
- `npm run test:aueg`: **267 Szenarien, 120 grün, 0 rot** — unverändert;
  `git status` auf `tests/aueg/` ist leer (CLAUDE.md, Regel 1).
- Kontrolllauf **ohne Überspringen** (außerhalb des Repos): 120 vollständig
  geprüft, 147 mit ausstehenden Zusicherungen, **0 verletzte** — unverändert.
- `npx tsc --noEmit` und `npm run build` fehlerfrei, `npm run db:seed` zweimal
  hintereinander.
- **Mutationstests:** 14 Mutationen, alle gefangen — **zwei erst nach einer
  Testkorrektur**. Beide Male war der Grund derselbe: der Test traf die
  **erste** Schicht (Mandantengrenze, Fußnote) und nie die zweite
  (Vorbedingung des Modells). Die Seitenprüfungen von `confirm` und
  `disputeBySales` werden jetzt mit einem Vorgang geprüft, der die Grenze
  passiert, und Tatsachen, die die andere Seite nennen. Die dritte Mutation —
  die Suche des Zuschlagssatzes über **beide** Preislisten — überlebte, weil
  der Satz der eigenen Seite zufällig zuerst in der Liste stand; jetzt steht
  der fremde zuerst **und** beginnt später, gewänne also über beide Wege.
- **Gegenprüfung durch die Oberfläche**: ein Journal über eine Nachtschicht
  22:00–06:00 ergibt 7,50 Arbeitsstunden und 7,00 Stunden Nachtzuschlag; der
  Verkaufsbeleg daraus trägt 183,75 EUR Grundleistung (7,50 h zu 24,50) und
  42,875 EUR Zuschlag (25 % von 24,50), netto 226,625 EUR **ungerundet**. Dem
  **Ersteller** bietet die Seite „prüfen" und „stornieren" an, aber **nicht**
  „freigeben" ([30]); der Kunde sieht den Beleg mit Prüffrist und **nur** die
  Beanstandung ([31]). Alle vier Schreibwege stehen im Protokoll, die
  Beanstandung mit dem Vermerk „über die Mandantengrenze". Nebenbei bestätigt:
  ein zweiter Disponent **ohne** Betreuungszuordnung für diesen Kunden sieht
  den Beleg gar nicht (2.3).

### Entschieden, was offen war

Nichts — M6 hat keine offene Frage beantwortet. Die Umsetzung folgt den
Entscheidungen zu *Frage 6* (Gutschriftverfahren) und *Frage 5*
(Freigabestufen), die schon standen.

### Neu offen

- **Frage 52 — woher kommt der Steuersatz?** 3.9 macht `taxAmount` zur Pflicht
  und zum *abgeleiteten* Wert; abgeleitet wird er aus einem Satz, den kein
  Kapitel führt. Bis zur Antwort trägt der Beleg ihn als **eigene Angabe**
  (`taxRate`): ein Satz im Code wäre ein Festwert ohne Fundstelle, und 0 % wäre
  eine stillschweigende Behauptung über die Steuerpflicht.
- **Frage 53 — wie werden Geldbeträge gerundet, und auf welcher Ebene?** 3.0
  verweist die Regel ausdrücklich an 3.9, und 3.9 entscheidet sie nicht.
  Gerechnet wird **ungerundet** mit vier Nachkommastellen; die Differenz bleibt
  sichtbar. Gehört zu *Frage 48*, die dasselbe für die Stunden offen lässt.
- **Frage 54 — worauf bezieht sich die Mindestabrechnung?** `minimumHours`
  (3.3) geht nicht in den Beleg ein, weil „mindestens vier Stunden" je Tag, je
  Journal und je Periode verschiedene Beträge ergeben.
- **Frage 55 — wie sieht ein Lieferant die Periode, deren Schlusstermin seine
  Frist ist?** 2.2 gibt ihm `L[7]`, und [7] verlangt „die eigene
  Lieferantenorganisation" — die Periode gehört aber dem Vendor Manager und nennt
  **keinen** Lieferanten. Die Umsetzung folgt dem Wortlaut und verweigert;
  dieselbe Bauart wie *Frage 42* und *Frage 49*.

### Offen

- **Variante B (Rechnungseingang)** ist nicht umgesetzt und auch nicht als
  Übergang vorhanden: 4.5.2 führt sie als dokumentierte Variante, und mit der
  Entscheidung zu *Frage 6* bleibt die Matrix wie sie ist. Ein Übergang, den
  die Prüffunktion in jedem Fall verweigert, wäre eine Zeile ohne Weg.
- **Benachrichtigungen und der nächtliche Lauf** fehlen weiterhin. 4.5 nennt
  sie in jeder Zeile („Benachrichtigung an `KE` bzw. `LD`"), und die Prüffrist
  des Belegs wird heute nur **geprüft**, nicht erinnert.
- **`externalReference` und die ERP-Übergabe** (*Frage 7*) sind am Beleg
  besonders naheliegend und bleiben leer.
- **P5 bleibt halb angebunden:** die Stufenfolge des Branchenzuschlagsschemas
  ist Konfiguration (3.3), die Kapitel 3 nicht führt. Ohne sie bleibt die Stufe
  offen, und die Frage, ob die abgerechneten Zuschlagsarten zu ihr passen
  (5.2.5, Schritt 4), ist nicht beantwortbar — sichtbar, nicht stillschweigend.
- **Die Zuständigkeit am Beleg** (3.11): er fasst mehrere Kostenstellen
  zusammen und trägt deshalb keine. Ob eine kostenstellenbezogene Zuständigkeit
  ihn teilweise sichtbar machen soll, gehört zu *Frage 14*.

---

## 2026-11-11 — M5 gebaut: Zeiterfassung und Freigabe (3.8, 4.4)

### Gemacht

Die Zeiterfassung ist umgesetzt — Stundenjournal, Zeitposition, Freigabeschritt
und Zuschlagsart samt Statusmodell 4.4 und den fünf Querschnittszeilen, die 4.7
dem Journal zuordnet: **Q33** (P1 beim Einreichen), **Q34** (P3 beim Eröffnen
der Freigabe), **Q35** (P1 bei der Genehmigung), **Q36** (P4, **Sperre**) und
**Q37** (P10 Unterweisung).

Dazu die **Abrechnungsperiode** aus 3.9, soweit 4.4 sie braucht: 3.9 nennt
`open`/`closed` ausdrücklich den „fachlichen Mindestumfang", und ohne offene
Periode wird nicht erfasst. Der Beleg und das vollständige Modell aus 4.5
bleiben M6.

**Neue Dateien:** `lib/status/timesheet.ts(.test.ts)`,
`lib/timetracking/premiums.ts(.test.ts)`, `lib/services/timesheets.ts`,
`app/zeiten/page.tsx(actions.ts)`, `tests/services/timesheets.test.ts`. Dazu
die Migrationen `20261111093518_zeiterfassung_3_8_stundenzettel` und
`20261111094343_zuschlagsart_wochentage`. Die Zeilen zu **3.8** und zur
**Abrechnungsperiode** in 2.2 sind belegt, mit den Fußnoten [27], [28], [29],
[33] und [44].

### Entscheidungen

1. **Zwei Übergänge aus `inApproval`, nicht einer mit Verzweigung.**
   `approveStage` bleibt in `inApproval`, `approve` führt nach `approved`.
   Welcher greift, entscheidet die Lage (`remainingOpenStages`) und nicht der
   Aufrufer — und beide stehen als eigene Zeile im Typsystem, weil 4.4 sie als
   zwei Zeilen führt (4.0, Regel 1).
2. **P1 und P3 werden gelesen, nicht neu gerechnet.** `maxDurationEndDate` und
   `equalPayDueDate` stehen nach 5.1.3 und 5.2.3 am Einsatz und werden an
   dessen Übergängen fortgeschrieben. Sie hier ein zweites Mal aus der
   Überlassungskette zu rechnen wäre eine zweite Fassung derselben Regel — und
   eine der beiden wäre falsch. Gerechnet wird nur, was das Journal hergibt: ob
   Positionen **nach** dem Fristende liegen, und ob die Fälligkeit **in** den
   Journalzeitraum fällt.
3. **Der Prüfzeitraum ist der Journalzeitraum, nicht „heute".** 5.0 führt dafür
   eine eigene Zeile. Ein Journal für den Oktober wird im November genehmigt,
   und geprüft wird der Oktober.
4. **Die Stunden eines Abschnitts werden gerechnet, nicht übernommen.**
   Invariante 3 verlangt, dass `hours` die Dauer ist. Die Eingabe zu nehmen und
   dann zu beanstanden wäre eine Fehlermeldung über etwas, das das Programm
   selbst besser weiß. Bei einer Tagessumme ist die Menge die Eingabe — dort
   gibt es keine Dauer.
5. **Das Rollenkürzel wird in den Freigabeschritt kopiert.** Ein Test hält das
   fest: ändert sich die Konfiguration des Kunden, behält ein laufendes Journal
   seine Folge. Eine getroffene Entscheidung gehört nicht nachträglich einer
   anderen Rolle.
6. **Die Zuschlagsart trägt ihre Ableitungsgrundlage als Daten.** `timeOfDay`
   mit Fenster, `calendarDay` mit Wochentagen — beides Konfiguration, keine
   Konstanten im Code (CLAUDE.md). Der **Feiertag** bleibt ohne Kalender nicht
   ableitbar und damit `declared`; das ist *Frage 51*, und der Seed führt ihn
   bewusst ohne Wochentage.
7. **Die Pause wird brutto gerechnet und auf die bezahlten Stunden begrenzt.**
   Wo im Abschnitt sie lag, führt 3.8 nicht (*Frage 50*) — mehr
   Zuschlagsstunden als Arbeitsstunden wären aber in jedem Fall falsch.
8. **Zwei Vorbedingungen filtern die Oberfläche mit**, weil keine Eingabe sie
   heilt: die offene Stufe muss der handelnden Person zugewiesen sein, und wer
   erfasst oder eingereicht hat, entscheidet keine Stufe. Für `KB` und `KG`
   prüft das schon Fußnote [29]; die Zelle des `MD` trägt in 2.2 ein `S`
   **ohne** Fußnote — dort hing der Filter zunächst allein an der
   Vorbedingung, und die Seite bot dem Erfasser einen Knopf an, der nie trägt.
   Gefunden hat das die Gegenprüfung durch die Oberfläche.

### Belege

Gemessen: **930** Einheitentests in 40 Dateien (84 neue), **165** Dienst-Tests
in 6 Dateien (45 neue), AÜG-Suite unverändert **267 Szenarien, 120 grün, 0
rot**, `npx tsc --noEmit` und `npm run build` fehlerfrei, `npm run db:seed`
zweimal hintereinander.

**Acht Mutationen, acht Befunde — einer davon in einem Test.** Die Mutation
„Vier-Augen nur gegen den Erfasser" überlebte die **Dienst**-Tests: dort war
der Erfasser immer auch der Einreicher, und die Prüfung auf den Erfasser allein
trug den Fall. Die Einheitentests fingen sie. Der Dienst-Test prüft jetzt den
Fall, in dem beide **verschiedene** Personen sind — und tötet die Mutation
auch dort.

**Durch die Oberfläche gegengeprüft.** Eine Nachtschicht 22:00–06:00 mit 30
Minuten Pause ergibt **7,50 Stunden** Arbeit und **7,00 Stunden**
Nachtzuschlag, Herkunft **abgeleitet**. Dieselbe Menge als **Tagessumme**
ergibt **keinen** Zuschlag, mit der Meldung, dass er anzugeben wäre — der Kern
der Entscheidung zu *Frage 16*. Eine Sonntags-Tagessumme ergibt dagegen einen
**abgeleiteten** Sonntagszuschlag: `calendarDay` braucht keine Uhrzeit. Beim
Einreichen entstehen für **Südharz** die konfigurierten Stufen (`approver`,
`operatorCoordinator`), für **Nordwerk** die Vorbelegung (`demandOwner`,
`operatorCoordinator`). Stufe 1 durch den Genehmiger lässt das Journal in
„in Prüfung" stehen, Stufe 2 durch einen **zweiten** Disponenten führt nach
„genehmigt" — dem Erfasser wird sie nicht angeboten. Alle vier Schreibwege
stehen im Protokoll (3.12), der Systemübergang `openApproval` mit
Systemkennzeichen.

### Offen

- **Korrekturfassung** (`approved` → `corrected`): das Statusmodell trägt den
  Übergang und er ist geprüft, aber der **Dienst** legt noch keine
  Korrekturfassung an. Solange genehmigte Zeiten nur gelesen werden, fehlt
  nichts; mit 4.5 (Belegstorno) wird sie gebraucht.
- Das **Schließen** der Abrechnungsperiode gehört zu 4.5 und zu *Frage 24* und
  ist nicht umgesetzt. Die Prüfung auf `open` greift trotzdem — ein Test setzt
  die Periode dafür unmittelbar.
- **P5** (Zuschlagsstufe) und der Teil von **P4** am Eintrag des Standorts
  bleiben unangebunden; **P7** wartet weiter auf *Frage 30*.
- Neue offene Fragen: **49** (darf `LD` ein abgelehntes Journal nacharbeiten —
  4.4 nennt ihn, [20] deckt es nicht), **50** (Verteilung der Pause auf die
  Zuschlagsfenster), **51** (Feiertagskalender).
- Benachrichtigungen fehlen weiter; der nächtliche Lauf hat keinen Scheduler.

---

## 2026-11-11 — Zeiten: die drei Fragen zu 3.8 und 4.4 entschieden

### Gemacht

Die drei Fragen, die M5 blockiert haben, sind beantwortet und in die
Spezifikation eingearbeitet — **kein** Anwendungscode, wie es
[CLAUDE.md](CLAUDE.md) vorgibt: Änderungen an der Fachlogik beginnen in
SPEC.md.

**Frage 5 — Freigabestufen.** Die Stufenfolge ist **Konfiguration je Kunde**
(`timesheetApprovalConfig`, neu in 3.1). Vorbelegung sind **zwei** Stufen:
zuerst die Kundenseite, die bestätigt, dass die Zeiten erbracht wurden — das
weiß nur sie —, dann der Vendor Manager, der sie gegen Einsatz, Preisposition und
Periode prüft, bevor beide Belegseiten daraus entstehen (4.5).

**Frage 16 — Granularität.** **Beide** Formen. Eine Zeitposition ist entweder
eine **Tagessumme** oder ein **Abschnitt**; mehrere Abschnitte je Tag sind
erlaubt.

**Frage 21 — Abwesenheit.** **Nur produktive Zeiten.** `absenceType` entfällt
ersatzlos.

Geändert wurden: 1.5 (Glossar), 2.1 (Aufgaben `KG`), 2.2 (Fußnote [29]), 2.4
(Eskalationstabelle), 3.1 (neues Konfigurationsfeld), 3.7 (Querverweis
Unterbrechungsgrund), 3.8 (Stundenjournal, Freigabeschritt, Zeitposition,
Zuschlagsart), 4.4 (Kasten, Zustände, Übergänge, Ausschlüsse, Diagramm) und
Kapitel 7 (Fragen 5, 16, 21 entschieden; 47 und 48 neu).

### Entscheidungen

1. **Die Vendor-Manager-Stufe tritt hinzu, sie ersetzt nichts.** 4.4 schloss eine
   Freigabe durch den Vendor Manager zuvor **ganz** aus, mit Verweis auf 2.1 und
   2.4 Regel 3 („Der Vendor Manager ersetzt keine Kundenentscheidung"). Die Antwort
   verlangt eine Vendor-Manager-Stufe — der Ausschluss war zu weit gefasst: der
   Grundsatz verbietet, die Kundenentscheidung zu **ersetzen**, nicht, ihr eine
   zweite Prüfung **hinzuzufügen**. Daraus folgt dreierlei, und alles drei
   steht jetzt unter „Ausgeschlossen": jede Stufenfolge enthält mindestens eine
   Kundenstufe; eine offene Kundenstufe wird nie übersprungen, delegiert oder
   durch Fristablauf ersetzt, sondern eskaliert; und hat die Kundenseite
   abgelehnt, kann eine folgende Vendor-Manager-Stufe die Ablehnung nicht aufheben.
2. **Das Rollenkürzel wird in den Freigabeschritt kopiert, nicht verwiesen.**
   Sonst hinge ein laufendes Journal an der Konfiguration, und eine Änderung
   der Stufenfolge würde es rückwirkend umhängen — eine Entscheidung, die
   getroffen wurde, gehört nicht nachträglich einer anderen Rolle.
3. **Eine Sperre an der letzten Stufe nimmt die früheren nicht zurück.**
   Erreicht das Journal die letzte Stufe und sperrt dort Q36, bleibt es in
   `inApproval` (4.0, Regel 5) — die schon getroffenen Stufenentscheidungen
   bleiben gültig. Sie sind Tatsachen mit Zeitpunkt und Person, kein
   Zwischenergebnis. Genau deshalb steht die Entscheidung am Freigabeschritt
   und nicht am Journal.
4. **Die Erfassungsform entscheidet über die Rechenbarkeit, nicht über die
   Darstellung.** Aus einer Tagessumme folgt kein Nachtzuschlag — sie trägt
   keine Uhrzeit. Deshalb trägt jeder Zuschlag an einer Position seine
   **Herkunft** (`derived` oder `declared`), und die Zuschlagsart nennt ihre
   **Ableitungsgrundlage** (`timeOfDay`, `calendarDay`, `weeklyTotal`,
   `manual`). Ohne diese Angabe wäre an jeder Rechenstelle neu zu entscheiden,
   was ableitbar ist — und eine dieser Stellen wäre falsch. Ein
   `declared`-Zuschlag ist zulässig, aber er ist eine **Angabe**, und sie trägt
   bis in den Abrechnungsbeleg: wer einen Betrag prüft, muss sehen, ob die
   Stunden aus einer Uhrzeit folgen oder ob jemand sie eingetragen hat.
5. **Vier Invarianten statt zweier Tabellen.** Beide Formen stehen in
   **einer** Tabelle, zusammengehalten von Bedingungen über mehrere Felder:
   Beginn und Ende beide oder keines; Pause nur beim Abschnitt (an einer
   Tagessumme wäre sie doppelt abgezogen); `hours` beim Abschnitt gleich der
   gerundeten Dauer, weil zwei Quellen für dieselbe Menge auseinanderlaufen
   können; und Abschnitte desselben Tages überlappen nicht.
6. **Nur produktive Zeiten ist mehr als ein weggelassenes Feld.** Damit
   gelangt über die Zeiterfassung **kein** Gesundheitsdatum nach Art. 9 DSGVO
   in das System — nicht als Katalogwert, nicht als Rechenergebnis. Die
   Datenminimierung aus 6.4 wird hier nicht durch eine Regel hergestellt,
   sondern dadurch, dass das Datum nicht entsteht. Das ist die belastbarere
   Form.
7. **Was das System dadurch nicht weiß, steht ausdrücklich da.** Ein Tag ohne
   Position heißt „nicht gearbeitet" **oder** „noch nicht erfasst" — das
   System kann die beiden nicht unterscheiden. Eine Vollständigkeitsprüfung
   des Journals ist deshalb **nicht ableitbar**: die Einreichung ist eine
   **Erklärung** der erfassenden Seite, und die Stufen entscheiden über das,
   was vorliegt. Dass ein Journal ausbleibt, fängt die Eskalation aus 2.4 ab,
   nicht eine Rechnung. Diese Folge aufzuschreiben ist wichtiger als das Feld,
   das entfällt.
8. **Eine veraltete Aussage in 6.3 berichtigt.** Die Datenkategorie des
   Stundenjournals sagte, es ergebe „zusammen mit dem Einsatz ein vollständiges
   Bild von Anwesenheit **und Abwesenheit**". Mit Entscheidung 6 ist das nicht
   mehr wahr — das Journal ist kein Bild der Abwesenheit, und aus einem Tag
   ohne Position folgt nichts über die Person.

### Offen

- **Frage 47** (neu): Welche Kundenrolle trägt die erste Stufe in der
  **Vorbelegung** — `KB` oder `KG`? 2.2 gibt beiden `S[29]`, beide sind
  zulässig. Die Spezifikation belegt `KB` vor, weil die erste Stufe die
  **Leistung** bestätigt und nicht das Budget; jeder Kunde kann es
  überschreiben. Blockiert die Umsetzung nicht.
- **Frage 48** (neu): Wie wird gerundet, wenn Stunden aus einem Abschnitt
  folgen? Einheit (Viertel-, Zehntel-, halbe Stunde), Richtung (auf, ab,
  kaufmännisch) und **Ebene** (je Abschnitt, je Tag, erst auf der Summe) —
  die drei Ebenen ergeben verschiedene Beträge. Bis zur Antwort rechnet die
  Umsetzung **ungerundet** und hält die Minutendifferenz sichtbar.
- Unverändert offen in diesem Bereich: **Frage 4** (eigener Zugang für
  Leiharbeitnehmer — bestimmt, wer erfasst) und **Frage 24** (Periodenschluss
  bei hängendem Journal).
- M5 ist damit **implementierbar**: 3.8 und 4.4 haben keine offene Frage mehr,
  die ein Feld oder einen Übergang betrifft.

---

## 2026-11-10 — Protokoll 3.12: das fachliche Protokoll greift

### Gemacht

Der **Audit-Eintrag** aus 3.12 ist umgesetzt — und damit das, was in vier
Arbeitseinheiten hintereinander als fehlend in diesem Protokoll stand. Jede
schreibende Operation der sechs Fachdienste erzeugt jetzt einen Eintrag, in
**derselben** Transaktion wie die Handlung: 29 Schreibwege in `masterData.ts`,
`demand.ts`, `documents.ts`, `staffing.ts`, `supplierStatus.ts` und
`workerIdentity.ts`.

**Neue Dateien:** `lib/audit/entry.ts(.test.ts)`, `lib/audit/record.ts`,
`lib/audit/transitions.ts`, `lib/services/audit.ts`, `app/protokoll/page.tsx`,
`tests/services/audit.test.ts`. Dazu die Migrationen
`20261110153356_protokoll_3_12_audit_eintrag` (Tabelle, Zähler und der
Unveränderlichkeits-Trigger) und `20261110161051_protokoll_3_12_verweise_schuetzen`.

Die Zeile „Audit-Eintrag (3.12)" in 2.2 ist belegt, mit Fußnote **[39]** — und
sie ist die **einzige** Zeile der Matrix ohne `MA_FULL`: nur `L`, in jeder
Spalte.

### Entscheidungen

1. **Lückenlosigkeit braucht einen Zähler, keine Sequenz.** 3.12 nennt Lücken
   in der Nummernfolge „ein Befund, kein Betriebszustand". Eine
   Datenbanksequenz leistet das nicht — sie zieht bei jedem Rollback eine
   Nummer, die niemand mehr verwendet. Die Nummer kommt deshalb aus einer
   einzigen Zeile (`AuditSequence`), die der schreibende Vorgang mit
   `SELECT ... FOR UPDATE` sperrt: gleichzeitige Vorgänge warten aufeinander,
   und ein Rollback gibt die Nummer zurück.
2. **Der Eintrag teilt das Schicksal seiner Handlung — außer bei der
   Ablehnung.** Ein erfolgreicher Eintrag liegt in derselben Transaktion:
   protokolliert wird, was geschehen ist. Ein **abgelehnter** Zugriff rollt die
   Handlung ja gerade zurück, und 3.12 verlangt den Eintrag trotzdem — er
   braucht deshalb eine **eigene** Transaktion (`protokolliereGetrennt`). Wäre
   er in derselben, wäre die Spur genau dort blind, wo sie am meisten taugt.
3. **Verweigerung und Sperre sind zwei Ergebnisse, nicht eines.** 4.0 Regel 5
   unterscheidet sie: eine Sperre aus Kapitel 5 verhindert eine Handlung, die
   die Rolle **durfte**. Erkennbar ist sie an der neuen `ruleRef` an der
   Vorbedingung — nur eine Vorbedingung, die auf eine Prüfung aus Kapitel 5
   zeigt, wird als `blocked` protokolliert; eine fehlende Pflichtangabe oder
   das Vier-Augen-Prinzip ist `denied`. Die `ruleRef` steht jetzt an allen
   17 Vorbedingungen der Statusmodelle, die eine Prüfung P1 bis P11 nennen.
4. **Unveränderlichkeit in zwei Schichten.** Die Matrix nennt für 3.12 keine
   schreibende Operation ([39]) — und die Migration legt zusätzlich einen
   Trigger an, der `UPDATE` und `DELETE` auf der Tabelle verweigert. Ohne ihn
   wäre die Unveränderlichkeit eine Zusage der Anwendung über sich selbst. Der
   Trigger hat sofort zugeschlagen: der **Seed** scheiterte an ihm, weil er
   Benutzer löscht und der Fremdschlüssel die Einträge stillschweigend auf
   `NULL` gesetzt hätte. Die Verweise stehen deshalb jetzt auf `Restrict`, und
   der Seed leert das Protokoll mit `TRUNCATE` — dem Verwaltungsweg, der keine
   Zeilentrigger auslöst.
5. **Geprüft wird vor dem Schreiben, nicht mitten in der Transaktion.**
   `createCustomer` und `createSupplier` prüften das Recht **nachdem** sie den
   Mandanten angelegt hatten; der verweigerte Versuch hätte seinen eigenen
   Protokolleintrag mit zurückgerollt. Beide prüfen jetzt vorher, mit einer
   Platzhalterkennung für den noch nicht angelegten Mandanten — wie
   `createSite` es ohnehin tat.
6. **Lesezugriffe nur in den drei Fällen, die 3.12 nennt.** Protokolliert
   werden die Offenlegung von **Klardaten** nach der Zusage (Nummer 3; 4.2.3,
   6.4) und der Zugriff auf **einzeln** geladene Objekte über die
   Mandantengrenze (Nummer 2). Lesezugriffe innerhalb des eigenen Mandanten auf
   nicht personenbezogene Daten bleiben ungeschrieben — 3.12 schließt sie
   ausdrücklich aus. Dass `objectRef` in 3.12 Pflicht ist und eine Liste damit
   einen Eintrag **je Zeile und je Seitenaufruf** ergäbe, ist *offene Frage 45*.
7. **Die Verknüpfungshistorie aus 3.6 ersetzt das Protokoll nicht.** Sie ist
   ein Fachobjekt mit Begründung und Rückholbarkeit, der Audit-Eintrag der
   Nachweis, wer sie geschrieben hat. `confirmLink` und `detachLink` schreiben
   deshalb beides.

### Belege

Gemessen: **846** Einheitentests in 38 Dateien (28 neue), **120** Dienst-Tests
in 5 Dateien (22 neue), AÜG-Suite unverändert **267 Szenarien, 120 grün, 0
rot**, Kontrolllauf ohne Überspringen **0 verletzte Zusicherungen**,
`npx tsc --noEmit` und `npm run build` fehlerfrei, `npm run db:seed` zweimal
hintereinander.

**Acht Mutationen, acht Befunde — einer davon in einem Test.** Dass der Eintrag
nicht geschrieben wird, dass der Zähler außerhalb der Transaktion zieht, dass
die Ablehnung nicht protokolliert wird, dass jede Ablehnung `denied` heißt, dass
der Vertretungsvermerk verschwiegen wird, dass [39] dem Vendor Manager alles zeigt,
dass die Klardaten-Protokollierung die Seite nicht prüft, dass der Trigger
fehlt, dass `update` ohne geänderte Felder geduldet wird — jede dieser
Verfälschungen macht punktgenau die Tests rot, die sie betrifft.

**Die Mutation zum Zähler überlebte zuerst.** Der Test hieß „gibt die Nummer
zurück, wenn der Vorgang zurückrollt", prüfte aber nur, dass eine Anlage, die
**vor** dem Eintrag scheitert, keinen Eintrag hinterlässt — weil die
Fachdienste den Eintrag als letzte Anweisung schreiben. Der Test heißt jetzt,
was er prüft, und ein zweiter stellt den eigentlichen Fall von Hand her:
Eintrag geschrieben, danach scheitert der Vorgang. Erst der tötet die Mutation.

**Durch die Oberfläche gegengeprüft.** `MD` sperrt L-2001 mit Pflichtbegründung
und sieht auf `/protokoll` anschließend: „1 Eintrag, Nummern 1 bis 1. Keine
Lücke." — und **keinen** Eintrag. Genau das sagt [39]: die Lückenprüfung läuft
über den ganzen Bestand, der Inhalt folgt der Sichtbarkeit (*offene Frage 46*).
`MA` sieht beide Einträge mit Handelndem, Funktion, Mandant des Objekts,
Statuswechsel und Begründung. Der Versuch, L-2002 mit nur eingereichter
Erlaubnis freizuschalten, steht als Nummer 3 mit Ergebnis **„gesperrt"** und
**„Regel: P9"** im Protokoll, während der Lieferant unverändert auf
`onboarding` bleibt.

### Offen

- **Eskalationsstufen** (3.12, Nummer 4) und **Übersteuerungen einer
  AÜG-Sperre** (Nummer 5) sind nicht protokolliert — beide Vorgänge hat der
  Prototyp nicht. Benachrichtigungen fehlen weiter.
- `clientContext` bleibt leer: den Umfang legt **6.8** fest, und IP-Adressen
  sind personenbezogen.
- Drei neue offene Fragen: **44** (die Pflichtfelder des Eintrags setzen einen
  erfolgreichen Zugriff auf ein bestehendes Objekt voraus), **45**
  (Granularität der Lesezugriffe), **46** (sieht `MD` das Protokoll zu den
  Lieferanten, die er steuert?). *Frage 43* ist fortgeschrieben: die
  Begründungen liegen jetzt an beiden Stellen, am Objekt und im Eintrag.
- Die Aufbewahrung der Einträge und ihr Verhältnis zum Löschanspruch bleibt
  *Frage 22*. Mit `Restrict` an den Verweisen ist die Spannung jetzt sichtbar:
  ein Benutzer, der gehandelt hat, lässt sich nicht mehr physisch löschen.
- Aus M4 unverändert offen: **P7** (*Frage 30*) und die Teile, die auf die
  Statusmodelle 4.4 und 4.5 warten.

---

## 2026-11-10 — Lieferantenstatus 4.6: Q41 bis Q44 greifen

### Gemacht

Das **letzte Statusmodell des Kernprozesses** ist umgesetzt: `onboarding` →
`active` ↔ `blocked`, aus allen dreien `inactive`, und aus `inactive` zurück.
Damit greifen die vier Querschnittszeilen, die 4.7 dem Lieferanten zuordnet —
**Q41** (P9 beim Freischalten), **Q42** (P10 beim Freischalten), **Q43** (beide
beim Entsperren) und **Q44** (beide bei der Reaktivierung).

**Drei Wege nach `active`, drei Namen.** 4.6 führt sie in drei Zeilen mit
**verschiedenen** Vorbedingungen: freischalten (Rahmenvertrag, Tarifbindung,
P9, P10), entsperren (Aufhebungsgrund, Vier-Augen-Prinzip, P9, P10) und
reaktivieren (Begründung, dazu alles vom Freischalten). Ein gemeinsamer
Übergang „nach aktiv" hätte die Unterschiede verschluckt.

**Die Anlage läuft jetzt auch über das Modell.** `createSupplier` prüfte
Nummer, Namen und Ansprechpartner von Hand — eine zweite Fassung der Zeile
`— → onboarding`. Sie ruft jetzt `attemptTransition`, und `common.ts` trägt
dafür `TransitionRejected`: eine abgelehnte **Handlung** (4.0) ist fachlich
etwas anderes als ein verweigerter **Zugriff** (2.3), auch wenn beide aus einer
Transaktion zurückrollen müssen.

**Neue Dateien:** `lib/status/supplier.ts(.test.ts)`,
`lib/services/supplierStatus.ts`, `tests/services/supplierStatus.test.ts`. Dazu
die Migration `20261110091628_lieferantenstatus_4_6_begruendungen`.

### Entscheidungen

1. **Der Stichtag ist der Tag des Übergangs, nicht „heute".** 5.0 führt dafür
   eine eigene Zeile („Lieferant `onboarding` / `blocked` / `inactive` →
   `active`"). Beides fällt im Betrieb meist zusammen — deshalb prüft ein
   eigener Test mit einem Übergangstag **vier Monate in der Zukunft**, dass die
   Erlaubnis gegen ihn und nicht gegen den Tag des Aufrufs gerechnet wird.
   Ohne diesen Test wäre die Vertauschung unsichtbar gewesen.
2. **Der Rahmenvertrag muss am Stichtag gelten, nicht nur `active` heißen.**
   5.0 sagt: „Zeitraumbezogene Stammdaten werden mit dem Stichtag gelesen."
   Ein ausgelaufener Vertrag im Status `active` ist nach 3.0 Festlegung 2 kein
   gültiger Vertrag — der Status allein wäre die halbe Antwort.
3. **Die Entsperrung verlangt keinen Rahmenvertrag.** 4.6 nennt dort
   ausdrücklich nur „Erlaubnis gültig und anerkannt": die Entsperrung hebt eine
   Sperre auf, sie ist nicht das erstmalige Freischalten. Ein Vertrag, der
   zwischenzeitlich ausgelaufen ist, wirkt über P9 an jedem Vorgang — nicht
   hier. Ein Test hält das fest, damit es nicht als Lücke „korrigiert" wird.
4. **Das Vier-Augen-Prinzip filtert die Oberfläche mit.** Die angebotenen
   Übergänge folgen Zustand, Rolle und Recht — **nicht** den Vorbedingungen:
   eine fehlende Vorbedingung ist behebbar, und die Seite soll sagen, was
   fehlt, statt den Weg zu verstecken (5.4.6). Zwei Angaben filtern trotzdem
   mit, weil kein Eingabefeld sie heilt: ein laufender Einsatz und die Frage,
   ob der Zugreifende selbst gesperrt hat.
5. **Die offenen Vorbedingungen stehen im Klartext**, gelesen aus dem Modell
   und nicht in der Oberfläche aufgezählt — so kann die Liste nicht veralten.
   Die **Begründungen** gelten dabei als gegeben: sie sind Eingaben des
   Übergangs, und „der Aufhebungsgrund ist Pflicht" vor dem Ausfüllen des
   Feldes zu melden wäre kein Befund, sondern Rauschen.
6. **Der Sperrvermerk bleibt nach dem Entsperren stehen.** 3.2 macht ihn
   Pflicht **bei** `blocked`, nicht verboten danach; ohne ihn wäre später nicht
   mehr zu sehen, wer gesperrt hatte und weshalb aufgehoben wurde. Die
   Reaktivierung setzt dagegen `validTo` zurück: ein Ende in der Vergangenheit
   würde dem Status `active` widersprechen.
7. **P10 am Lieferanten prüft die Zeile des jeweiligen Übergangs** — Q42, Q43
   oder Q44. Welche Nachweisarten der Katalog prüft, hängt am Prüfzeitpunkt
   (5.4.4); die Zeile steht deshalb in der Meldung, und zwei Tests lesen sie
   dort.

### Was Q42 bis Q44 heute nicht leisten

4.7 trägt für P10 an diesen Zeilen eine **Sperre**, der Pflichtkatalog in 5.4.4
führt für den Lieferanten aber nur die **Unbedenklichkeitsbescheinigung** — und
die trägt „nie Sperre". Die Tatsache ist deshalb in der Regel erfüllt, auch
wenn der Nachweis fehlt. Das ist *offene Frage 31*, und sie hält ausdrücklich
fest, dass die Rechnung dem Katalog folgt. Die Vorbedingung steht trotzdem im
Modell: sie ist der Ort, an dem eine andere Antwort wirksam würde, ohne das
Modell zu ändern. Gesperrt wird heute über **P9** — und das ist die Sperre, die
3.10 und 5.4.4 für die AÜG-Erlaubnis vorsehen.

### Zwei Felder über 3.2 hinaus

4.6 verlangt den Sperrgrund „behoben **und dokumentiert**" und bei der
Reaktivierung eine Begründung; beide legt es als Nebenwirkung in den
**Protokolleintrag**. 3.2 führt dafür kein Feld, und das Protokoll aus 3.12 ist
nicht umgesetzt — ohne Feld wäre die Vorbedingung nicht prüfbar und die
Dokumentation nicht vorhanden. Das Schema trägt deshalb `unblockReason` und
`reactivationReason`, wie 3.7 den Genehmigungsvermerk trägt (*Frage 39*). Neu
als *offene Frage 43*.

### Das Fixture war wieder nicht rechtmäßig

Beide Lieferanten der Testwelt stehen auf `active`, trugen aber **keine**
Tarifbindung (`supplierCollectiveAgreement`) — nach 3.2 Pflicht ab genau diesem
Status, und nach 4.6 Vorbedingung des Freischaltens. Die Zuordnung lag vor, nur
der Verweis am Lieferanten fehlte. Gefunden hat es die Invariante
`pruefeLieferant`, die mit der letzten Arbeitseinheit entstanden ist; das
Entfernen der Verleiherzuordnungen löst den Verweis jetzt zuerst.

### Gemessen

- `npm test`: **818 grün** in 37 Dateien, davon 30 neue zum Statusmodell.
- `npm run test:services`: **98 grün** gegen PostgreSQL in 4 Dateien, davon 27
  neue zu 4.6.
- `npm run test:aueg`: **267 Szenarien, 120 grün, 0 rot** — unverändert; auch
  der Kontrolllauf ohne Überspringen bleibt bei **0 verletzten Zusicherungen**.
- `npm run typecheck`, `npm run build`, `npm run db:seed` (zweimal
  hintereinander): fehlerfrei.
- Keine der vier Dateien in `tests/aueg/` wurde angefasst.
- **Sieben Mutationen**, jede gefangen: Vier-Augen-Prinzip entfernt (1 Modell,
  1 Dienst), `MD` darf entsperren (1 Modell — der Dienst bleibt grün, weil
  Fußnote [5] ihn über den Zielstatus zusätzlich verweigert), Beendigung ohne
  Einsatzprüfung (1 + 1), Stichtag „heute" statt Tag des Übergangs (1),
  Rahmenvertrag nur nach Status (1), P10 immer an Q42 (2), angebotene Übergänge
  ohne Rechteprüfung (2).
- Durch die Oberfläche belegt: `MD` sperrt L-2001 mit Grund, sieht danach
  **keinen** Übergang mehr; `MA` entsperrt mit Aufhebungsgrund, und die Seite
  meldet P9 und P10 an **Q43**. Beide Gründe bleiben lesbar. Ein Lieferant in
  `onboarding`, dessen Erlaubnis nur eingereicht ist, lässt sich **nicht**
  freischalten: „Vorbedingung nicht erfüllt: P9: AÜG-Erlaubnis anerkannt und am
  Tag des Übergangs gültig (5.4.1)" — und die Seite nennt daneben den Grund im
  Klartext („die Anerkennung … steht noch aus"). Danach neu geseedet.

### Offen

- **Keine Benachrichtigungen** und **kein Protokolleintrag**: 4.6 nennt beide
  in jeder Zeile (3.12 ist nicht umgesetzt).
- Die Nebenwirkungen „Zugänge des Lieferantenmandanten werden gesperrt" (3.11)
  und „offene Einladungen und Angebote enden" (4.2) sind **nicht** umgesetzt.
  Die Wirkung der Sperre auf **neue** Vorgänge trägt bereits das Statusmodell
  der Einladung (4.2.1 prüft den Lieferantenstatus); das Beenden offener
  Einladungen beim Übergang nach `inactive` fehlt.
- Der **nächtliche Lauf N1** (5.5.1 c) würde den Ablauf der Erlaubnis
  feststellen und das Sperren **vorschlagen**; der Prototyp hat keinen
  Zeitgeber.
- M4 ist damit bis auf **P7** (*offene Frage 30*) und die Teile, die auf die
  Statusmodelle 4.4 und 4.5 warten, geschlossen.

---

## 2026-11-06 — Nachweisfluss 5.4.3: Dienst, Sichtbarkeit und Oberfläche

### Gemacht

Der **Nachweisfluss** aus SPEC 5.4.3 ist umgesetzt: einstellen, anerkennen,
zurückweisen — mit Dienst, Sichtbarkeitsprojektion und Oberfläche. Bis zu
dieser Arbeitseinheit entstanden Nachweise nur im Seed und wurden gelesen.

**Das Statusmodell liegt in `lib/status/document.ts`**, obwohl Kapitel 4 kein
Modell für das Dokument führt. 3.10 sagt das ausdrücklich und verweist für den
Lebenszyklus auf 5.4.3; die **Mechanik** ist aber dieselbe wie bei den Modellen
aus Kapitel 4 — geschlossene Übergangsmenge, auslösende Rollen,
Vorbedingungen. Die Datei trägt deshalb 5.4.3 als Fundstelle und nutzt
`lib/status/machine.ts`. Nicht ausdrückbar sind damit die drei Wege, die 5.4.3
ausschließt: zurück nach `submitted`, ein Statuswechsel durch Zeitablauf und
die Anerkennung durch den Einsteller.

**Die Zeile „Dokument / Nachweis (3.10)" ist in der Matrix belegt**
(`lib/authz/matrix.ts`), zusammen mit der fehlenden Fußnote **[35]**. Damit
trägt 2.2 jetzt die Zeilen zu 3.1 bis 3.7, 3.10 und 3.11.

**Neue Dateien:** `lib/status/document.ts(.test.ts)`,
`lib/services/documents.ts`, `app/nachweise/page.tsx`, `app/nachweise/actions.ts`,
`tests/services/documents.test.ts`, `tests/services/masterData.test.ts`.

### Entscheidungen

1. **`confidentiality` ist die Tatsache, nicht das Recht.** 3.10 sagt, das Feld
   „setzt [35] und [36] um". Es steht deshalb im `ResourceRef` und wird von den
   Fußnoten ausgewertet — es erteilt nichts. Zusätzlich entscheidet die
   **Nachweisart** mit: eine Erlaubnisurkunde ist für Kundenrollen nie
   einsatzbezogen, auch wenn jemand die Klasse falsch setzt. Dieselbe Grenze
   steht als Invariante in `lib/masterdata/invariants.ts` — die Fußnote
   verhindert die Sicht, die Invariante die Zeile.
2. **„Einsatzbezogen zum eigenen Kunden" ([35]) heißt je Bezugsobjekt etwas
   anderes.** Beim Einsatz dessen Kunde, beim **Kandidaten die Kunden seiner
   Einsätze**, beim Standort der eigene. Ein einzelnes `customerTenantId` wäre
   hier eine Verkürzung: ein Kandidat kann bei mehreren Kunden im Einsatz sein.
   Die Ableitung steht in `documentRef` an einer Stelle (*offene Frage 36*).
3. **Die Erlaubnisurkunde erreicht `KE` unabhängig von der
   Sichtbarkeitsklasse.** 2.2 gibt ihm `L[36]`, und 3.10 sagt denselben Satz.
   Die Grenze lässt ihn deshalb heran; **was** er sieht, beschneidet die
   Fußnote auf Anerkennungsstatus und Ablaufdatum. Dieselbe Fußnote trägt zwei
   Matrixzeilen, und die Felder heißen dort verschieden — ihre Feldliste hängt
   jetzt am Objekt.
4. **Beim Einstellen gibt es keinen Eigentümer.** 3.10 macht den Einsteller zum
   Eigentümer, und `documentRef` legt ihm das bestehende Dokument offen. Beim
   Anlegen wäre das der Zugreifende selbst — eine Offenlegung, die sich der
   Zugreifende selbst erteilt, trägt die Mandantengrenze aus 2.3 nicht. Wer
   einstellen darf, muss den Vorgang über sein **Bezugsobjekt** erreichen.
5. **Das Vier-Augen-Prinzip ist eine Vorbedingung, keine Rollenfrage.** 5.4.3
   schließt die Anerkennung durch den Einsteller aus, „auch wenn beide beim
   Vendor Manager liegen". `MA` darf beides — nur nicht an demselben Dokument.
6. **Die Oberfläche bietet nur Übergänge an, die diese Rolle wirklich
   auslösen kann.** Geprüft wird mit `checkPermission` und dem **Zielstatus**,
   genau wie es der Übergang später tut ([34] liest ihn). Ein Knopf, der sicher
   scheitert, ist eine Einladung in eine Verweigerung.
7. **`mandatory` und `blocking` werden je Zeile gerechnet.** Die Oberfläche
   zeigt sie mit ihrer Begründung aus dem Katalog; Spalten gibt es nicht, und
   ein Dienst-Test fragt das Schema danach ab.
8. **Beim Anlass „Speicherung" (5.5.1 b) wird nur die geänderte Nachweisart
   neu gerechnet.** Die Sammelprüfung über alle Pflichtarten gehört zum
   Übergang (Q21), wo sie auch sperren darf. Bei der Speicherung würde sie
   Mängel melden, die mit diesem Nachweis nichts zu tun haben — und sperren
   darf sie dort ohnehin nie: „gesperrt werden Handlungen, nicht
   Feststellungen." `pruefeNachweise` nimmt dafür eine Artenliste.

### Die Abweichung des Schemas ist aufgelöst

Die letzte Arbeitseinheit hat sie benannt: das Schema verwies an fünf Stellen
auf `lib/masterdata/invariants.ts`, während die Prüfungen teils inline in
`lib/services/masterData.ts` standen und teils **nirgends**. Jetzt stehen dort
`pruefeAnsprechpartner` (3.1, 3.2), `pruefeLieferant` (3.2, Tarifbindung ab
`active`), `pruefeErlaubnis` (3.2), `pruefeRahmenvertrag` (3.3) und
`pruefePreisposition` (3.3), jede mit Tests. `createSupplierPermit` ruft
`pruefeErlaubnis` auf — die anderen vier haben heute **keinen** Schreibweg mit
freier Eingabe; der Aufruf kommt mit dem Schreibweg, nicht umgekehrt. Das steht
im Kopf der Datei.

Dabei fiel auf: die Preispositionen des Fixtures trugen weder
Qualifikationsstufe noch Verrechnungssatz, obwohl 3.3 beides bei `baseRate`
verlangt. Auch das war die Datenlage, nicht die Regel — korrigiert.

### Ein Widerspruch in der Spezifikation, nicht im Code

5.4.3 nennt `KB` unter den Rollen, die einen einsatzbezogenen Nachweis
einstellen; die Zeile in 2.2 gibt ihm nur `L[35]` und **kein** `A`. Geraten
wird hier nichts (*neue offene Frage 42*): der Übergang nennt die Rolle wie
5.4.3, und die Prüffunktion verweigert sie anhand der Matrix. Der Widerspruch
ist damit eine Verweigerung mit Fundstelle — in einem Einheitentest und einem
Dienst-Test festgehalten.

### Zwei Datenfehler im Bestand

- Die Unterweisungen im **Seed** lagen im Kundenmandanten, obwohl ihr
  Bezugsobjekt der Einsatz ist und der dem Vendor Manager gehört (3.10: „der Mandant
  folgt dem Bezugsobjekt"). Dass der Kunde sie sieht, trägt die
  Sichtbarkeitsklasse, nicht der Mandant.
- Dasselbe im **Fixture**: `legeNachweisAn` legte jedes Dokument in den
  Vendor-Manager-Mandanten. Es liest den Mandanten jetzt aus dem Bezugsobjekt.

Außerdem trug die Sammelmeldung von P10 ihr Kennzeichen „P10:" doppelt, weil
die Einzelmeldungen es schon führen — korrigiert, die AÜG-Suite bleibt
unverändert.

### Gemessen

- `npm test`: **788 grün** in 36 Dateien, weiter ohne Datenbank.
- `npm run test:services`: **71 grün** gegen PostgreSQL in 3 Dateien, davon 23
  neue zu 5.4.3 und 4 zur AÜG-Erlaubnis im Stammdatendienst.
- `npm run test:aueg`: **267 Szenarien, 120 grün, 0 rot** — unverändert.
- `npm run typecheck`, `npm run build`, `npm run db:seed` (zweimal
  hintereinander): fehlerfrei.
- Keine der vier Dateien in `tests/aueg/` wurde angefasst.
- Die Beispieldaten aus dem Seed verletzen **keine** der sechs Invarianten
  (einmalig gegen die Entwicklungsdatenbank geprüft).
- **Sieben Mutationen**, jede von den richtigen Tests gefangen: Vier-Augen-
  Prinzip entfernt (2 rot), [35] ohne Sichtbarkeitsklasse und Nachweisart
  (2 rot), [36] verdeckt am Dokument nichts (2 rot), die Oberfläche bietet
  Übergänge nach Status statt nach Recht (2 rot), der Einsteller legt sich
  selbst offen (1 rot), das Neurechnen über den ganzen Katalog (1 rot), die
  Erlaubnisinvariante im Stammdatendienst abgeschaltet (3 rot).
- Durch die Oberfläche belegt: `MD` sieht alle sechs Nachweise, `KB` nur die
  drei einsatzbezogenen seines Kunden, `KE` nur die beiden Erlaubnisurkunden
  mit 16 verdeckten Feldern, `LA` nur die eigenen. `LA` stellt einen
  Qualifikationsnachweis ein (`DOK-2026-0007`, eingereicht), `MD` erkennt ihn
  an und die Seite meldet das Neurechnen von P10; eine
  Unbedenklichkeitsbescheinigung als „einsatzbezogen" lehnt die Invariante mit
  Fundstelle ab. Danach neu geseedet.

### Offen

- **Keine Ablage.** `fileRef` ist ein Platzhalter, hinter dem keine Datei liegt
  (*offene Fragen 1 und 2*). Die Oberfläche sagt es, der Dienst behauptet
  nichts anderes.
- **Keine Benachrichtigungen.** 5.4.3 nennt sie in jeder Zeile; der Prototyp
  hat keinen Versand. Die Adressaten stehen im Ergebnis, damit sie nicht
  verloren gehen.
- **Kein Ändern und kein Löschen** des Nachweises bis zur Anerkennung ([37]).
  Die Matrix trägt die Rechte, der Dienst hat die Wege noch nicht.
- **`certificateDocumentRef` bleibt ein Textfeld** und nach 3.2 Pflicht,
  obwohl das Schema ihn optional führt. Das ist eine Spalte, die Prisma
  ausdrücken könnte — die Nachbesserung ist eine Migration und ein eigener
  Schritt.
- Der **nächtliche Lauf N5** (5.5.1 c) mit den Vorlaufstufen aus 5.4.4 ist
  gerechnet (`pruefeNachweisVorlauf`), aber nicht angebunden: der Prototyp hat
  keinen Zeitgeber.
- `demand.ts` hat weiter keine Dienst-Tests; `masterData.test.ts` prüft bisher
  nur die AÜG-Erlaubnis.
- **P7**, **Q37, Q38 und Q41 bis Q44** unverändert offen (siehe Eintrag unten).

---

## 2026-11-06 — P9 und P10 an den Übergängen; SPEC 3.10 modelliert

### Gemacht

**P9** (AÜG-Erlaubnis, 5.4.1) und **P10** (Pflichtnachweise, 5.4.4) greifen
jetzt an den Übergängen, die 4.7 ihnen zuordnet und für die es ein Statusmodell
gibt: P9 an **Q04, Q06, Q16, Q20 und Q31**, P10 an **Q10 und Q21**.

**Dafür musste erst SPEC 3.10 modelliert werden.** P10 prüft Nachweise, und
Nachweise gab es im Datenmodell nicht — das `document` aus 3.10 fehlte
vollständig. Ohne es hätte P10 nichts zu lesen gehabt, und P9 hätte die
**Urkunde** zur Erlaubnis nie prüfen können (3.2, E25). Neu sind deshalb das
Prisma-Modell `Document` mit drei Enums, die Migration
`20261106085004_nachweise_dokumente_3_10` und `lib/masterdata/invariants.ts`.

`mandatory` und `blocking` sind **keine** Spalten geworden. 3.10 führt sie
ausdrücklich als *abgeleitete* Felder: „sie folgen aus dem Katalog in 5.4 und
werden nicht am einzelnen Dokument gesetzt". Als Spalten wären sie eine zweite,
frei setzbare Quelle neben dem Pflichtkatalog — und zwei Quellen für dieselbe
Aussage laufen auseinander. Gerechnet werden sie in `p10Nachweise.ts`.

**Eine zweite Fassung des Gesetzes gefunden und entfernt.** `lib/services/
demand.ts` prüfte die Erlaubnis an Q04 und Q06 mit einem **eigenen** Prädikat:
drei Zeilen, die Anerkennung und Gültigkeit an einem Tag verglichen. Es war
milder als 5.4.1 — ohne Urkunde, ohne hinterlegte Datei, ohne tagesgenaue
Deckung des Prüfzeitraums, ohne Nachfolgesätze. `lib/aueg/anbindung.ts` trug
die richtige Rechnung bereits, aber niemand rief sie: `hatErlaubnisAmStichtag`
und `hatAnerkannteGueltigeErlaubnis` waren nur von Einheitentests benutzt. Die
Dokumentation behauptete trotzdem, Q04 und Q06 seien angebunden. Beide Zeilen
laufen jetzt über die Regel.

**Neue Dateien:** `lib/masterdata/invariants.ts(.test.ts)`. Dazu
`erlaubnisstand`, `nachweisstand` und `alsNachweiszeile` in `anbindung.ts`,
die Nachweise im Seed und im Fixture, und zwölf neue Dienst-Tests.

### Entscheidungen

1. **Der Prüfbezug kommt aus 5.0, nie aus dem Tag des Aufrufs.** An Q16 der
   geplante Zeitraum, an Q20 der `actualStartDate`, an Q31 der **verlängerte**
   Zeitraum, an Q04 der Tag des Übergangs bis zur **Angebotsfrist**. Eine
   Erlaubnis, die mitten im geplanten Zeitraum abläuft, deckt ihn nicht — auch
   wenn sie heute gültig ist. Ein eigener Dienst-Test hält genau das fest.
2. **Der Verweis auf die Urkunde ist kein Nachweis.** `certificateDocumentRef`
   wird aufgelöst: zeigt er auf nichts oder auf ein Dokument ohne `fileRef`,
   fehlt die Datei, und der Satz ist nach 5.4.5 nicht deckungsfähig. Das
   Vorhandensein des Verweises dafür zu nehmen wäre die bequeme Hälfte.
3. **P10 am Einsatz prüft drei Bezugsobjekte, nicht eines.** Der Katalog in
   5.4.4 führt die Unterweisung am Einsatz, Arbeitserlaubnis und Qualifikation
   am Kandidaten, die Unbedenklichkeitsbescheinigung am Lieferanten. Die Zeilen
   tragen ihren eigenen `subjectRef` mit; eine Eingrenzung auf **ein**
   Bezugsobjekt würde die Nachweise der anderen beiden verwerfen (5.4.5).
4. **Eine Warnung aus dem Katalog sperrt nicht.** `mandatoryDocumentsPresent`
   ist genau dann falsch, wenn das strengste Einzelergebnis eine **Sperre** ist.
   Ein fehlender Qualifikationsnachweis ist ein Befund, der den Übergang
   zulässt (5.4.4, 5.5.2) — ein eigener Test hält das fest.
5. **Ein rückwärts laufender Prüfzeitraum wird auf den Tag des Übergangs
   zurückgenommen.** Er enthält keinen Tag, und ein Zeitraum ohne Tage gilt als
   gedeckt — die mildeste denkbare Antwort auf eine unsinnige Eingabe. Er
   entsteht an Q04, wenn die Angebotsfrist schon verstrichen ist.
6. **`certificateDocumentRef` bleibt ein Textfeld**, obwohl 3.10 jetzt
   modelliert ist. Eine Relation daraus zu machen berührt Oberfläche,
   Sichtbarkeitsprojektionen und Fußnoten; das ist ein eigener Schritt und
   keine Nebenwirkung dieser Arbeitseinheit. Aufgelöst wird der Verweis
   trotzdem — gegen die Dokumente, die geladen sind.

### Zwei Fixtures und der Seed waren nicht rechtmäßig

Nach der Anbindung fielen 18 von 29 Dienst-Tests aus. Der Grund war in beiden
Fällen die Datenlage, nicht die Regel:

- Das Fixture hatte **gar keine** AÜG-Erlaubnis, obwohl seine Lieferanten
  `active` sind. Nach 3.2 ist das ein Datenfehler — und nach 5.4.1 darf ohne
  anerkannte Erlaubnis niemand überlassen werden.
- Der Standort des Fixtures verlangt eine Unterweisung
  (`safetyBriefingRequired`), es gab aber keine. Der Pflichtkatalog in 5.4.4
  sperrt dafür den Einsatzstart.

Beide sind jetzt Teil der Grundlage; `legeEinsatzAn` legt die Unterweisung mit
an und lässt sie auf Wunsch weg — das ist die Lage, die der Sperrtest braucht.
Dasselbe im Seed: die beiden Erlaubnisse tragen ihre Urkunde, die Einsätze an
Standorten mit Unterweisungspflicht ihre Unterweisung, und der eine Kandidat
mit `workPermitRequired` seine Arbeitserlaubnis.

### Gefunden, nicht behoben

Das Schema verweist an sechs Stellen auf `lib/masterdata/invariants.ts` — an
`customer`, `supplier`, `supplierPermit`, `masterAgreement` und `rateCardItem`.
Die Datei gab es bis heute **nicht**; ihre Prüfungen stehen inline in
`lib/services/masterData.ts`. Mit dem Dokument ist die Datei entstanden und
trägt dessen Invarianten. Die älteren dorthin zu verschieben ist ein Umbau des
Stammdatendienstes und gehört nicht nebenbei erledigt; der Kommentar in der
neuen Datei benennt die Abweichung.

### Gemessen

- `npm test`: **734 grün** in 35 Dateien, weiter ohne Datenbank.
- `npm run test:services`: **44 grün** gegen PostgreSQL, davon 15 neue zu P9,
  P10 und der Ausschreibung.
- `npm run test:aueg`: **267 Szenarien, 120 grün, 0 rot** — unverändert; diese
  Arbeitseinheit hat die Anbindung geändert, nicht die Rechenwege.
- `npm run typecheck`, `npm run build`, `npm run db:seed` (zweimal
  hintereinander): fehlerfrei.
- Keine der vier Dateien in `tests/aueg/` wurde angefasst.
- **Fünf Mutationen**, jede von den richtigen Tests gefangen: P9 am Einsatz
  fest auf `true` (4 Tests rot), P10 am Einsatz fest auf `true` (5 rot), die
  Verlängerung auf „heute" statt auf den verlängerten Zeitraum (1 rot), und das
  alte, mildere Prädikat in `demand.ts` wieder eingesetzt (erst **0** rot —
  die Lücke, die dann zwei neue Tests zu Q04 und Q06 geschlossen haben, 2 rot).
- Durch die Oberfläche belegt: E-2026-0002 startet mit Urkunde und ohne
  Unterweisungspflicht; nach Entfernen der Urkunde meldet die Seite
  „Vorbedingung nicht erfüllt: P9: AÜG-Erlaubnis des Lieferanten anerkannt und
  gültig (5.4.1)", und mit Unterweisungspflicht am Standort „P10:
  Pflichtnachweise vorhanden (5.4.4)". Danach neu geseedet.

### Offen

- **P7** bleibt ohne Anbindung: Kapitel 3 führt für die Arbeitskampfanzeige
  kein Feld (*offene Frage 30*).
- **Q37, Q38 und Q41 bis Q44** warten auf die Statusmodelle 4.4 (Stundenjournal),
  4.5 (Beleg) und 4.6 (Lieferantenstatus). Die Rechenwege liegen bereit.
- Für Nachweise gibt es **keinen Dienst und keine Oberfläche**: sie entstehen
  im Seed und werden gelesen. Einstellen, Anerkennen und Zurückweisen (5.4.3)
  sind der nächste Schritt, zusammen mit einer Sichtbarkeitsprojektion für
  `confidentiality` ([35], [36]).
- P4 am Eintrag des Standorts (Q18, Q36) und die Zuschlagsstufe aus P5 rechnen,
  ihre Eingangsdaten sind an den Übergängen nicht geladen.
- `demand.ts` und `masterData.ts` haben weiter keine eigenen Dienst-Tests; die
  Ausschreibung ist seit heute über `tests/services/staffing.test.ts` gedeckt.
- SPEC Kapitel 6 (Datenschutz, Löschfristen) ist Gliederung; 32 der 41 Fragen
  sind offen, vier davon für eine anwaltliche Prüfung.

---

## 2026-11-05 — P7 und P8: alle elf AÜG-Prüfungen rechnen

### Gemacht

Die letzten beiden Prüfungen aus SPEC 5.3 sind umgesetzt: **P7** (Einsatzverbot
bei Arbeitskampf, 5.3.2) und **P8** (Kennzeichnungs- und
Konkretisierungspflicht, 5.3.3). Damit hat **jede** der elf Prüfungen aus der
Querschnittstabelle 4.7 einen Rechenweg.

**P7 kehrt den Grundsatz aus 5.0 um — als einzige Regel des Kapitels.** Sonst
wirkt eine fehlende Angabe wie ein Treffer. Hier nicht: ohne Arbeitskampfanzeige
gibt es **keinen** Treffer. 5.3.2 begründet das ausdrücklich — eine fehlende
Anzeige bedeutet im Regelfall, dass kein Arbeitskampf läuft, und der Grundsatz
würde jeden Einsatzstart sperren. Der Preis steht in 5.5.1: die Regel ist nur so
gut wie die Meldedisziplin des Entleihers. Das steht nicht nur im Kommentar,
sondern im **Befund**, damit wer das Ergebnis liest weiß, was es nicht sagt.
Eine Mutation, die diese Ausnahme entfernt, macht genau die drei Szenarien rot,
die sie zusichern.

Zwei Milderungen senken die Sperre auf eine Warnung, und nur nach unten: die
**Zusicherung nach § 11 Abs. 5 Satz 2 AÜG** (die gesetzliche Ausnahme, sie geht
vor) und die **Teilbetroffenheit** — nennt die Anzeige Bereiche, die die
Tätigkeit des Einsatzes nicht abdecken, entscheidet der Entleiher über die
unmittelbare Betroffenheit, nicht das System. Der Textvergleich, der dahinter
steht, kann deshalb nie eine Sperre erzeugen, nur eine aufheben.

**P8 ist formal, und das ist die Entscheidung.** Die Regel mit der schärfsten
Rechtsfolge im AÜG (§ 9 Abs. 1 Nr. 1a, § 10 Abs. 1) hat die schwächste
Datengrundlage: das System kann die Form eines Vertrags nicht beurteilen.
Deshalb prüft P8 die fünf Kriterien K1 bis K5 und sagt **nie**, die
Konkretisierung sei inhaltlich erfüllt — es sagt, was geprüft wurde (5.3.3
Nr. 4). Drei Prüfstufen, weil drei Zeitpunkte verschieden viel können: die
Bedarfsanfrage (nur die Vorläufer von K3, Information bzw. Warnung), das Anlegen
(K1 bis K4, Sperre) und der Start (K5 und K1 bis K4 erneut, Sperre — der letzte
Zeitpunkt, an dem die Prüfung etwas verhindern kann).

**Neue Dateien:** `lib/aueg/regeln/p7Arbeitskampf.ts(.test.ts)`,
`p8Konkretisierung.ts(.test.ts)`, `lib/aueg/lesen/arbeitskampflage.ts(.test.ts)`,
`konkretisierungslage.ts(.test.ts)`. Dazu die sieben Querschnittzeilen Q01, Q02,
Q05, Q22, Q45, Q46 und N4 in `querschnitt.ts`, fünf Adressatenlisten in
`regelwerk.ts` und `konkretisierungsstand` in `anbindung.ts`.

**P8 greift am Übergang, P7 nicht — und das ist kein Zeitmangel.** 5.3.2 hält
fest, dass Kapitel 3 für die Arbeitskampfanzeige **kein Feld** am Standort und
für die Zusicherung **kein Objekt** führt; beides ist behelfsweise ein
`document`. Die SPEC sagt dazu selbst: „damit ist die Regel prüfbar, aber
**nicht auswertbar**". Ein Feld zu erfinden hieße, *offene Frage 30* im Code zu
entscheiden. `noIndustrialActionAtSite` bleibt deshalb in
`RULE_CHECKS_PENDING` — mit dieser Begründung an der Stelle, nicht als Lücke.

`concretizationComplete` dagegen wird gerechnet. K1 führt über
`agreedRateCardItemRef` → `rateCard.masterAgreementRef` zum Rahmenvertrag der
Lieferantenseite, K5 vergleicht den Tag der Anlage mit dem ersten
Überlassungstag.

### Entscheidungen

1. **`createdAt` ist der Tag des Übergangs nach `planned` (K5).** 4.3.1 kennt
   genau einen Weg dorthin — „— → `planned`" —, der Einsatz **entsteht** also in
   diesem Zustand. Das ist keine Annäherung an den Audit-Eintrag aus 3.12,
   sondern derselbe Tag; 3.12 ist nur noch nicht als Tabelle modelliert.
2. **Der Gherkin-Leser belegt die Kriterien vor, der Rechenweg nicht.** Die
   Grundlage der Feature-Datei sagt: „die Angaben dieser Grundlage gelten,
   soweit ein Szenario nichts anderes sagt", und ein Szenariogrundriss, der
   **ein** nicht erfülltes Kriterium nennt, behauptet damit, dass die anderen
   erfüllt sind. `konkretisierungslage.ts` liest deshalb eine **erzählte** Lage
   und setzt an, bis ein Satz wegnimmt. `p8Konkretisierung.ts` hält sich ohne
   Ausnahme an 5.0: ein `null` ist dort ein Treffer. Gegen echte Daten läuft
   dieselbe Regel in `staffing.ts`, und dort gibt es keine Vorbelegung — belegt
   durch vier neue Dienst-Tests gegen PostgreSQL.
3. **Adressaten werden abgeleitet, nicht geraten.** 5.3.2 und 5.3.3 nennen für
   die Sperren keine; 2.4 führt für „AÜG-Sperre blockiert einen Vorgang" `MD`
   mit Eskalation an `MA`. Für P7 steht die Kundenseite **nicht** in der Liste:
   wer die Zusicherung abgeben darf, ist *offene Frage 30*, und eine Rolle zu
   raten hieße, die Frage zu entscheiden (CLAUDE.md, Regel 5).
4. **Die Bremse bleibt, obwohl sie leer läuft.** „Ein Vorgang, zu dem eine
   Prüfung ohne Rechenweg gehört, bleibt ganz unbeurteilt" (5.5.2 Nr. 2) fängt
   jetzt nichts mehr. Sie bleibt stehen und wird über
   `pruefungenOhneRechenweg()` weiter geprüft: sie ist die Haltung, nicht eine
   Übergangslösung, und die nächste Prüfung braucht sie wieder.

### Drei Fehleinordnungen im Runner — gefunden, nicht vermutet

Die Gegenprobe ohne cucumbers Überspringen hat drei Zusicherungsarten gefunden,
die **nie** geprüft wurden:

1. **`kriterium` war als auswertbar geführt, hatte aber keinen
   Auswertungszweig** und fiel in den Vorgabefall. Bei P8 sind K1 bis K5 die
   ganze Prüfung — jede Zusicherung über sie blieb stillschweigend ausstehend.
   Verglichen wird jetzt auf der **Nummer** des Kriteriums: die Szenarien kürzen
   („K2 Person"), 5.3.3 schreibt aus („K2 Konkretisierung der Person"). Die
   Spanne „K1 bis K4" wird aufgelöst, sonst prüfte der Satz nur die Ränder.
2. **„ist der 20.09.2026 ein betroffener Tag" galt als Prosa.** Der Befund führt
   die geprüften Tage; die neue Art `betroffenheit` vergleicht sie.
3. **Der Protokolleintrag war erfüllt, sobald irgendein Befund irgendeine
   Begründung trug.** „mit der Prüfung »industrialActionCheck« und dem Ergebnis
   »blocked«" nennt zwei Felder des Audit-Eintrags (3.12); sie werden jetzt
   verglichen. Das betrifft **alle** Feature-Dateien, nicht nur 5.3.

### Zwei Fixtures waren nicht rechtmäßig

Nach der Anbindung fielen 18 von 25 Dienst-Tests aus — zu Recht:

- Die Einsätze des Fixtures entstanden **nach** ihrem eigenen ersten
  Überlassungstag (`createdAt` = jetzt, Beginn im Januar). Das ist genau der
  Verstoß, den K5 verhindert. `legeEinsatzAn` setzt `createdAt` deshalb auf den
  ersten Überlassungstag; der Seed tat das über `SEED_DATE` schon, bis auf einen
  Einsatz, der vor dem Stichtag der Demonstrationsdaten begann.
- Der Einsatz über den **zweiten** Lieferanten verwies auf den Rahmenvertrag des
  ersten. 5.3.3 sagt im Grenzfall „Lieferantenwechsel": der neue Einsatz braucht
  einen eigenen aktiven Rahmenvertrag des neuen Lieferanten. Das Fixture hat
  jetzt einen.

Beide Male war das Fixture der Fehler, nicht die Regel — dieselbe Lage wie bei
der fehlenden Verleiher-Tarifzuordnung in der Arbeitseinheit davor.

### Gemessen

- `npm run test:aueg`: **267 Szenarien — 120 grün, 0 rot, 147 ausstehend**
  (vorher 105/0/162). P7 5 von 14, P8 10 von 20.
- Gegenprobe ohne Überspringen: **559 Zusicherungen erfüllt, 0 verletzt, 239
  ausstehend**. Nur noch **13** Szenarien haben überhaupt keinen Befund, und das
  sind genau die ohne Prüfungszuordnung.
- `npm test`: **706 grün** in 34 Dateien, weiter ohne Datenbank.
- `npm run test:services`: **29 grün** gegen PostgreSQL, davon vier neue zu P8.
- `npm run typecheck` und `npm run build`: fehlerfrei.
- Keine der vier Dateien in `tests/aueg/` wurde angefasst.
- **Fünf Mutationen**, jede von genau den richtigen Tests gefangen: die
  P7-Ausnahme entfernt (3 Szenarien rot), K5 auch beim Anlegen geprüft (2
  Szenarien rot), K3 ohne Titelvergleich (1 Szenario rot, darunter durch die
  neue `kriterium`-Auswertung), ein falscher `ruleRef` (1 Szenario rot durch die
  neue Protokollprüfung), `concretizationComplete` fest auf `true` (3
  Dienst-Tests rot).
- Durch die Oberfläche belegt: E-2026-0002 lässt sich mit aktivem Rahmenvertrag
  starten; nach dessen Kündigung meldet die Seite „Vorbedingung nicht erfüllt:
  P8: Konkretisierung vollständig und rechtzeitig (5.3.3)" und der Einsatz
  bleibt `planned`. Danach neu geseedet.

### Offen

- **P7 ist nicht an die Übergänge gebunden**, weil Kapitel 3 das Feld dafür
  nicht führt (*offene Frage 30*). Das ist die nächste Entscheidung, die vom
  Auftraggeber kommen muss, nicht aus dem Code.
- P4 am Eintrag des Standorts (Q18, Q36), die Zuschlagsstufe aus P5 und P9/P10
  am Einsatz rechnen, ihre Eingangsdaten sind an den Übergängen nicht geladen.
- Drei P5-Szenarien hängen an der Stufenfolge des `industryPremiumScheme` —
  Konfiguration nach 3.3, im Prototyp nicht gepflegt.
- `demand.ts` und `masterData.ts` haben weiter keine Dienst-Tests.
- SPEC Kapitel 6 (Datenschutz, Löschfristen) ist Gliederung; das Glossar 1.5
  kennt seine Begriffe nicht. 32 der 41 Fragen sind offen, vier davon für eine
  anwaltliche Prüfung.

---

## 2026-11-05 — Equal Pay: P3, P4 und P5 rechnen, P3 greift am Übergang

### Gemacht

Der Equal-Pay-Block aus SPEC 5.2 ist umgesetzt: **P3** (Fälligkeit, 5.2.3),
**P4** (Vergleichsentgelt, 5.2.4) und **P5** (Branchenzuschlag, 5.2.5). Damit
rechnen **neun von elf** Prüfungen; ohne Rechenweg stehen nur noch P7 und P8.

**Die Kette wird nicht zweimal gebaut.** 5.2.1 sagt „dieselbe Kette, andere
Frist": die Anrechnungsregel des § 8 Abs. 4 Satz 4 ist die des § 1 Abs. 1b
Satz 2. `p1Hoechstdauer.ts` exportiert deshalb `bildeKette`, `zaehleDauer` und
`tagFuerBudget`, und `p3EqualPayFrist.ts` rechnet auf ihnen. Zwei Fassungen
derselben Kette würden auseinanderlaufen — und die Lückenverschiebung, die
5.2.6 verlangt, fällt so ohne eine Zeile Sonderlogik richtig aus.

**Die Frist kommt von der Verleiherseite** (5.2.2), nicht von der
Einsatzbranche wie die Grenze in 5.1.2. Beide stehen in derselben Tabelle;
`kettenlage.ts` liest ausdrücklich **nicht** die Verleiherzuordnung, der neue
Leser `entgeltlage.ts` liest ausschließlich sie. Alle sechs Fälle sind
abgebildet, mit einer Reihenfolge, die begründet ist: Fall 5 (über der
Regelfrist **ohne** Schema) wird **vor** Fall 6 (über der Obergrenze) geprüft.
18 Monate ohne Schema ergeben deshalb 9, nicht 15 — die Obergrenze gilt der
stufenweisen Annäherung, die dort fehlt.

**Neue Dateien:** `lib/aueg/regeln/p3EqualPayFrist.ts(.test.ts)`,
`p4Vergleichsentgelt.ts(.test.ts)`, `p5Branchenzuschlag.ts(.test.ts)`,
`lib/aueg/lesen/entgeltlage.ts`, `tests/aueg-runner/support/auswertung.test.ts`.
Dazu die elf Querschnittzeilen Q18, Q19, Q27, Q29, Q32, Q34, Q36, Q39, Q40, Q48
und N3 in `querschnitt.ts`, die Equal-Pay-Festwerte in `regelwerk.ts` und
`equalPaystand` in `anbindung.ts`.

**P3 greift am Übergang.** `equalPayDueDate` war seit M4 das leere Feld, das auf
P3 gewartet hat; es wird jetzt in derselben Transaktion wie der Übergang an
**jedem** Einsatz der Kette fortgeschrieben. `equalPayDueFromFirstDay` hat
seitdem zwei Quellen — den Treffer der Drehtürklausel (P6) und eine Fälligkeit
am oder vor dem ersten Überlassungstag (P3, Fall 1). Zusammen mit
`comparableWagePresent` ist das die Sperre aus **Q48**.

### Entscheidungen

1. **P5 erfindet keine Stufenfolge.** 5.2.5 sagt: „P5 nennt keine Prozentsätze,
   keine Stufengrenzen und keine Branchenzuordnung." Ohne hinterlegte
   Stufenfolge bleibt die Stufe deshalb `null`, mit Vermerk — die Rechnung nennt
   die Eingangsgröße (Überlassungstage der Kette), nicht einen geratenen Wert.
   Drei Szenarien bleiben dadurch ausstehend. Das ist richtig so: eine
   Stufengrenze im Code wäre ein Tarifwert im Code.
2. **Der Vorlauf gehört dem nächtlichen Lauf.** `equalPayNoticeDays` und
   `equalPayWarningDays` (5.0) beschreiben, wie früh das System auf eine
   kommende Fälligkeit hinweist. An einem Übergang entscheidet allein 5.2.3
   Schritt 4. Eine Fälligkeit 15 Tage **nach** dem Prüfzeitraum ist dort eine
   Information, keine Warnung — sonst wären Q29 und Q34 falsch.
3. **Nur die fehlende Personenidentität hebt das Ergebnis an.** 5.2.6 gibt der
   begrenzten Zählgrundlage „mindestens eine Warnung", dem unbestätigten
   maschinellen Vorschlag aber nur „zählt nicht". Erst war meine Bedingung zu
   weit und machte das zweite Szenario rot; der Unterschied ist sachlich: die
   begrenzte Kette **rechnet** mit zu wenigen Tagen, der unbestätigte Vorschlag
   wird gar nicht angerechnet.
4. **Das Fixture der Dienst-Tests bekommt eine Verleiherzuordnung.** Nach der
   Anbindung sperrten neun der 18 Dienst-Tests — zu Recht: ihr Lieferant hatte
   keine Tarifzuordnung, also galt Fall 1 und Q48 griff. Nach 3.2 ist die
   Zuordnung ab Status `active` **Pflicht**; eine Welt ohne sie ist kein
   gültiger Testfall, sondern ein Datenfehler. Das Fixture führt sie jetzt, und
   ein eigener Test entfernt sie absichtlich, um Fall 1 zu prüfen.

### Vier verdeckte Fehler, die cucumber nicht gezeigt hat

cucumber **überspringt** die Schritte nach einem ausstehenden Schritt. Eine
falsch ausgewertete Zusicherung bleibt dadurch unsichtbar, bis ein früherer
Schritt grün wird — und wird dann rot, an einer Stelle, die niemand angefasst
hat. Alle Zusicherungen wurden deshalb zusätzlich **ohne** das Überspringen
durchgerechnet. Das fand vier Fälle:

| Fund | Art | Behandlung |
|---|---|---|
| „eine Warnung **statt einer Sperre**" las der Runner als Sperre | Runner | `leseErgebnisart` kennt die Wendung jetzt als Verneinung, wie „keine Sperre" |
| Der gesperrte Vorgang „Genehmigung des Stundenjournals" war nicht abgebildet | Anwendungscode | `leseGesperrtenVorgang` kennt ihn (Q36, bleibt in `inApproval`) |
| Der Stichtag einer **Berichtigung** wurde nicht gelesen | Anwendungscode | „am 20.11.2026 wird … nachgetragen" ist der Stichtag des zweiten Prüfanlasses (5.5.1 b) |
| **Fachlogik fehlte:** 5.2.6 verlangt bei begrenzter Zählgrundlage und fehlendem Entgelt „mindestens eine Warnung" | Fachlogik | `mindestensWarnung` in P3, angehoben in `pruefwerk.ts` |

Dazu zwei Lücken im Runner, die **ungeprüfte** Zusicherungen waren: er verglich
nur Tageszahlen und Datumsangaben, **keine Monatsangaben** — „gilt die
gesetzliche Regelfrist von 9 Monaten" blieb ausstehend, obwohl die Fachlogik 9
rechnete. Und „es entsteht keine Überlassungs**kette**" las er als verweigerten
Statusübergang; eine Kette ist aber kein Vorgang, der Übergang nach
`terminatedEarly` findet statt. Beides ist behoben und in
`tests/aueg-runner/support/auswertung.test.ts` festgenagelt.

### Geprüft

**Gemessen:** `npm run test:aueg` → 267 Szenarien, **105 grün, 0 rot, 162
ausstehend** (vorher 82/0/185) · `npm test` → 612 grün in 30 Dateien, weiter
ohne Datenbank · `npm run test:services` → **25 grün** (vorher 18) ·
`npm run typecheck` → Exit 0 · `npm run build` → kompiliert ·
`tests/aueg/*.feature` null geändert · `.env` nicht im Index.

**Alle Zusicherungen ohne Überspringen:** 460 erfüllt, **0 verletzt**, 308
ausstehend über alle vier Feature-Dateien.

**Die Rechnungen sind gegen die Spezifikation nachgerechnet**, nicht nur gegen
den Code: 15.01.2026 + 9 Monate − 1 Tag = 14.10.2026, Fristbudget 273 Tage,
Fälligkeit 15.10.2026 (5.2.3, Schritt 3); 6 Monate → 181 Tage, 15.07.2026; 15
Monate → 455 Tage, 15.04.2027; und die Unterbrechung von exakt drei Monaten
schiebt die Fälligkeit um 91 Lückentage vom 01.07. auf den 30.09.2026.

**Durch die Oberfläche gegengeprüft:** `planned` → `active` an E-2026-0002
schreibt `equalPayDueDate = 2027-11-15` nach PostgreSQL und zeigt es an —
Beginn 15.02.2027 plus 9 Monate, erster Tag mit Equal-Pay-Pflicht. Die
Entwicklungsdatenbank ist danach neu geseedet; alle abgeleiteten Felder sind
wieder leer.

### Offen

- **P4 und P5 sind an den Übergängen nur zum Teil angebunden.** Was P4 über den
  Vergleichsentgelt-**Eintrag** des Standorts prüft (Q18, Q36) und die
  Zuschlagsstufe aus P5 brauchen Eingangsdaten, die dort nicht geladen sind.
  Die Sperre aus Q48 greift, weil sie nur `equalPayDueDate` und
  `comparableWage` braucht.
- **P7 (Arbeitskampf, 14 Szenarien) und P8 (Kennzeichnung, 20) haben keinen
  Rechenweg.** Sie sind die letzten beiden.
- Die drei ausstehenden P5-Szenarien hängen an der Stufenfolge, die
  Konfiguration am Schema ist (3.3) und im Prototyp nicht gepflegt wird.
- `demand.ts` und `masterData.ts` haben weiter keine Dienst-Tests.

---

## 2026-11-05 — Dienst-Tests: die Anbindung ist jetzt belegt, nicht behauptet

### Gemacht

Der Eintrag darunter nennt als größte offene Lücke, dass für `lib/services/`
**kein** automatisierter Test existiert: die Dienste laden inzwischen die
Überlassungskette, den Konzernverbund und die Tarifzuordnungen und schreiben in
derselben Transaktion — belegt war das nur von Hand. Diese Lücke ist zu.

**Ein eigener Lauf mit eigener Datenbank** (`npm run test:services`):

- `tests/services/umgebung.ts` leitet die Verbindung aus `DATABASE_URL` ab und
  hängt `_test` an den Namen der Datenbank. Verbindungsdaten stehen in keiner
  Datei (CLAUDE.md, Regel 2); ausgegeben wird nichts davon.
- `tests/services/aufbau.ts` legt die Testdatenbank an und migriert sie einmal
  je Lauf; `fixture.ts` leert sie vor **jedem** Test und baut die synthetische
  Welt: ein Vendor Manager, ein Kunde mit Standort und Kostenstelle, ein zweites
  Unternehmen desselben Konzerns, zwei Lieferanten und eine Person mit je einem
  Kandidatensatz je Lieferant.
- `vitest.services.config.ts` und das Skript `test:services` halten den Lauf von
  `npm test` getrennt.

**18 Tests gegen echte Übergänge**, alle grün:

| Was geprüft wird | Fundstelle |
|---|---|
| Die Kette zählt über **Lieferanten hinweg** und der Stand wird an **jedem** Einsatz der Kette fortgeschrieben | § 1 Abs. 1b Satz 2; 5.0, 5.1.3 |
| Eine Sperre schreibt **nichts** — der Einsatz bleibt in `planned` | 4.0, Regel 5 |
| Der Start **am** Fristende ist zulässig, einen Tag später nicht | 5.1.5, Q23 |
| Standort vor Kunde, Verleiherseite nie, sonst Regelgrenze; die spätere Zuordnung derselben Ebene gewinnt | 5.1.2 |
| Die Drehtür sperrt den Start ohne Vergleichsentgelt — auch für einen Arbeitgeber aus dem Konzern; nicht vor dem Fenster, nicht für einen Dritten | 5.3.1, § 18 AktG |
| Das Arbeitsverhältnis am ersten Überlassungstag: Bewerber gesperrt, ein Tag zu spät gesperrt, **am** ersten Tag genügt | 5.3.4, Q47 |
| Die Verlängerung über das Fristende hinaus wird nicht wirksam; innerhalb wird sie wirksam und schreibt den Stand neu | 4.3.2, Q30, 5.5.1 b |
| Ein Einsatz **ohne** bestätigte Personenidentität gehört nicht zur Kette | 5.0, Entscheidung zu Frage 18 |

**Gemessen:** `npm run test:services` → **18 grün** · `npm test` → 554 grün in
26 Dateien, weiterhin **ohne** Datenbank · `npm run typecheck` → Exit 0 (die
neuen Dateien sind erfasst, mit einem absichtlichen Typfehler gegengeprüft) ·
`npm run build` → kompiliert · `npm run test:aueg` → 82 grün, 0 rot ·
die Entwicklungsdatenbank ist unverändert: fünf Einsätze, alle abgeleiteten
Felder leer.

### Entscheidungen

1. **Eigene Datenbank statt Transaktions-Rollback.** Die Dienste öffnen ihre
   **eigenen** Transaktionen (`prisma.$transaction`); ein Test, der alles in
   eine äußere Transaktion packt und zurückrollt, sähe die Schreibvorgänge der
   Dienste gar nicht. Deshalb eine echte Datenbank, die vor jedem Test geleert
   wird.
2. **`npm test` bleibt ohne Datenbank.** Die Fachlogik ist in `lib/aueg/` ohne
   Prisma geprüft, und das soll so bleiben: ein schneller Lauf, der überall
   durchläuft, ist mehr wert als ein vollständiger, den niemand startet. Die
   Dienst-Tests laufen wie die AÜG-Suite über ein eigenes Skript.
3. **`TRUNCATE` über das Schema statt einer Modellliste.** Eine Liste veraltet
   bei jedem neuen Modell, und ein vergessenes Modell macht den nächsten Test
   unberechenbar.
4. **Der Genehmiger gehört zur Kundenseite.** Die Verlängerung wird von `KG`
   genehmigt (4.3.2, Fußnote [26]), nicht von `MD` — das Fixture führt deshalb
   einen eigenen Benutzer im Kundenmandanten. Beim ersten Lauf hat genau das
   den Test zurückgewiesen, und das ist der Beweis, dass die
   Berechtigungsprüfung im Lauf wirklich greift.

### Gegengeprüft

Jede Zahl oben ist hier noch einmal gemessen worden, und die Rechnungen sind
gegen die Spezifikation nachgerechnet: 15.01.2026 plus 18 Monate minus einen Tag
ist der 14.07.2027 (5.1.3), 17 + 28 + 31 + 30 + 31 + 1 = 138 angerechnete Tage
über beide Einsätze, und das Rückschaufenster der Drehtür reicht bei einem Start
am 01.09.2026 vom 01.03. bis zum 31.08.2026 (5.3.1).

**Ein grüner Lauf ist noch kein Beweis, dass er etwas prüft.** Deshalb zwei
absichtliche Mutationen in `lib/services/staffing.ts`, jede einzeln:

| Mutation | Erwartet rot | Gemessen |
|---|---|---|
| Der Standort fällt aus der Abfrage der Tarifzuordnungen (5.1.2, Rang 1) | „nimmt die Zuordnung des Standorts vor der des Kunden" | genau dieses eine Szenario rot, 17 grün |
| Der Konzernverbund wird nicht geladen (§ 18 AktG) | „greift auch für einen Arbeitgeber desselben Konzerns" | genau dieses eine Szenario rot, 17 grün |

Beide Mutationen sind zurückgenommen; `lib/services/staffing.ts` ist unverändert
gegenüber `c962e1e`.

**Die Trennung der Datenbanken ist nachgesehen, nicht angenommen:** neben
`vms_prototyp` liegt jetzt `vms_prototyp_test`, und die Entwicklungsdatenbank ist
nach dem Lauf zeichengleich wie davor — fünf Mandanten, 14 Benutzer, fünf
Einsätze mit leeren abgeleiteten Feldern, acht Bedarfe, sieben Kandidaten. Die
neuen Dateien enthalten keine Verbindungsdaten (durchsucht nach
Verbindungsstrings, Passwörtern, Tokens und Schlüsseln), und keine der vier
`tests/aueg/*.feature` ist angefasst.

### Offen

- **`demand.ts` und `masterData.ts` haben keine Tests.** Das Muster steht jetzt;
  die Arbeit ist dieselbe.
- **P9 und P10 sind am Einsatz und an der Verlängerung nicht angebunden.** Ihre
  Sperren gehören in diesen Lauf, sobald die Erlaubnissätze und Nachweise dort
  geladen werden.
- Der Lauf braucht eine laufende PostgreSQL-Instanz. Ohne `DATABASE_URL` bricht
  er mit einer benannten Meldung ab — ein Dienst-Test ohne Datenbank ist kein
  bestandener Test, sondern ein übersprungener.

---

## 2026-11-05 — Vier weitere AÜG-Prüfungen und ihre Anbindung an die Statusmodelle

### Gemacht

**P1 (Höchstüberlassungsdauer) und P2 (Unterbrechung) nach SPEC 5.1.** Die
Überlassungskette aus 5.0 wird gebildet, über Lieferanten und Kunden hinweg und
an der **bestätigten** Personenidentität (Entscheidung zu Frage 18 — ein nur
vorgeschlagener Treffer zählt nicht). Daraus: `chainStartDate`, das Tagebudget
aus der Monatsgrenze, `countedDurationDays`, `maxDurationEndDate` und das
Restbudget mit den Schwellen aus 5.1.6. Die Drei-Monats-Regel aus 5.1.4 schneidet
die Kette, und **exakt** drei Monate setzen die Zählung nicht zurück.

- `lib/aueg/regeln/p1Hoechstdauer.ts` — Rechenweg P1 und Lückenbewertung P2
- `lib/aueg/lesen/kettenlage.ts` — Sachverhaltsleser, fünf dokumentierte Lesarten
- `lib/aueg/kalender.ts` trägt jetzt `monatsversatz` und `monatsfristEnde`
  (§§ 187 Abs. 2, 188 Abs. 2 **und 3** BGB)

**P6 (Drehtürklausel) und P11 (Arbeitsverhältnis beim Verleiher) nach SPEC 5.3.**
P6 rechnet das Rückschaufenster von sechs Monaten vor dem Überlassungsbeginn,
wertet die Erklärung aus 3.6 aus, prüft den Konzernbezug und setzt als
Rechtsfolge Equal Pay ab dem ersten Überlassungstag — **keine** Sperre. P11
prüft das Arbeitsverhältnis am ersten Überlassungstag; `employedSince` gleich
dem ersten Tag genügt.

- `lib/aueg/regeln/p6Drehtuer.ts`, `lib/aueg/regeln/p11Arbeitsverhaeltnis.ts`
- `lib/aueg/lesen/kandidatenlage.ts` — ein Leser für beide, weil beide denselben
  Gegenstand lesen: den Kandidatensatz beim Verleiher
- `lib/aueg/querschnitt.ts` trägt jetzt Q03, Q07 bis Q09, Q11 bis Q15, Q17,
  Q23 bis Q28, Q30, Q33, Q35, Q47 sowie N2 und N6

**Angebunden an die Statusmodelle 4.2.3 und 4.3.** `RULE_CHECKS_PENDING` in
`lib/services/staffing.ts` war die eine Stelle, an der die noch nicht
gerechneten Prüfergebnisse herkamen. Für P1, P6 und P11 kommen sie jetzt aus dem
Regelwerk:

- `lib/aueg/anbindung.ts` trägt neben `hatAnerkannteGueltigeErlaubnis` (P9, Q04
  und Q06) jetzt `hoechstdauerstand`, `haeltVerlaengerungDieFrist`,
  `drehtuerstand` und `bestehtArbeitsverhaeltnisAmErstenTag`. Das Modul
  **rechnet, es lädt nicht**: jede Funktion nimmt die Zeilen, die der Dienst
  geladen hat, und gibt die Tatsache zurück, die das Statusmodell verlangt.
  Damit bleibt die Umrechnung zwischen Datenmodell und Regelwerk ohne Prisma
  prüfbar.
- Der Dienst lädt die **Überlassungskette** (alle Einsätze derselben
  bestätigten Personenidentität bei demselben Kunden samt Unterbrechungen), die
  **Tarifzuordnungen** von Standort und Kunde (5.1.2, die Verleiherseite wird
  nicht geladen) und den **Konzernverbund** des Entleihers (3.1, § 18 AktG).
- `maxDurationEndDate` und `countedDurationDays` werden an **jedem** Einsatz der
  Kette fortgeschrieben (5.1.3, „Ergebnisfelder") — beim Anlegen, bei jedem
  Übergang am Einsatz und wenn eine Verlängerung wirksam wird, jeweils in
  derselben Transaktion wie der Übergang (5.5.1 b).
- Der Stichtag kommt aus der Tabelle in 5.0 und ist **nie** der Tag des
  Aufrufs: beim Start `actualStartDate`, beim Unterbrechen `interruptionFrom`,
  bei der Wiederaufnahme `interruptionTo` + 1 Tag, beim Abschluss
  `actualEndDate`, beim Anlegen der geplante Zeitraum.
- `employmentOnFirstDay` hat die Regel aus 5.3.4 ein zweites Mal kodiert und
  reicht die Felder jetzt an P11 weiter. Das Gesetz steht an einer Stelle.

**Nicht angebunden** bleiben P9 und P10 an den Zeilen am Einsatz, an der
Verlängerung, am Beleg und am Lieferantenstatus: ihre Eingangsdaten
(Erlaubnissätze, Nachweise) sind dort nicht geladen. P7 und P8 haben keinen
Rechenweg. Beide behalten in `RULE_CHECKS_PENDING` den benannten, **nicht
sperrenden** Wert.

**Gemessen** (`npm run test:aueg`): **267 Szenarien — 82 grün, 0 rot, 185
ausstehend** (vorher 42 grün, 0 rot). P1 19/56, P2 6/9, P6 8/23, P9 29/44,
P10 15/23, P11 7/18. 99 der ausstehenden Szenarien haben **keinen** Befund,
weil ihre Prüfung keinen Rechenweg hat; die anderen 86 haben einen und warten
nur auf eine Zusicherung, die der Runner nicht maschinell prüft. Der Runner ist
in derselben Arbeitseinheit parallel verbessert worden; die Zahl ist deshalb
eine Momentaufnahme, kein Endstand.

`npm test` → 541 grün in 26 Dateien — neu sind die Einheitentests zu P1 und P2,
zu P6 und P11, zu den beiden Lesern und zur Monatsfristenarithmetik ·
`npm run typecheck` → Exit 0 · `npm run build` → kompiliert.
`tests/aueg/*.feature` ist unverändert.

**Die Anbindung ist gegen die Entwicklungsdatenbank gemessen**, nicht nur
getippt: `loadAssignments` und `loadSubmissions` lesen die fünf Einsätze und
acht Profilvorschläge des Seeds fehlerfrei, und die Rechnung liefert auf echten
Zeilen plausible Werte — eine Kette über zwei Einsätze desselben Kunden
(Kettenbeginn 01.09.2025, 182 angerechnete Tage, Grenze 24 Monate aus der
Kundenzuordnung), eine greifende Drehtürklausel an einem Einsatz und ein
Kandidat, dessen Arbeitsverhältnis am ersten Überlassungstag **nicht** besteht.
Kein Einsatz ist überschritten, kein Übergang wird durch die Anbindung neu
gesperrt. Der Schreibpfad ist in einer **abgebrochenen** Transaktion geprüft:
fünf Zeilen geschrieben, zurückgelesen, Transaktion verworfen — die
Entwicklungsdatenbank ist unverändert.

### Entscheidungen

1. **Eine Zeile aus 4.7 mit zwei Prüfungen beurteilt den Übergang zusammen.**
   4.7 führt Q27 mit „P1, P3" und Q43/Q44 mit „P9, P10". Nach 5.5.2 Nr. 2 ist
   das Ergebnis das **strengste** der Einzelergebnisse — und das lässt sich
   nicht bestimmen, solange einem von ihnen der Rechenweg fehlt. Der Übergang
   bleibt deshalb unbeurteilt und liefert **keinen** Befund
   (`Querschnittzeile.weiterePruefungen`, Prüfung in `pruefwerk.ts`). Ein halb
   beurteilter Übergang sähe aus wie ein zulässiger. Betrifft heute die drei
   Q27-Szenarien; mit P3 fällt die Bremse von selbst weg.
2. **Zeilen mit zwei Ergebnisarten werden als zwei Werte abgeschrieben, nicht
   im Code entschieden.** Q26 trägt „Sperre, wenn das Fristende am
   Wiederaufnahmetag erreicht ist; sonst Warnung"
   (`trefferartStichtagErreicht`), Q12 und Q15 tragen „Warnung bei Treffer,
   Sperre bei fehlender Erklärung" (`trefferartOhneGrundlage`). Beides steht in
   4.7 wörtlich so.
3. **Die Vorlaufschwellen aus 5.1.6 greifen nur vorausschauend.** Q27, Q33 und
   Q35 stellen fest, was erbracht ist (5.5.5: „Die Zeiten sind **erbracht**",
   „Abschlussstand, Dokumentationszweck"); dort warnt nichts vor einer
   Überlassung, die nicht mehr kommt. Die Zeilen tragen dafür `rueckschau`.
4. **Eine Zeile ohne Ausgangsstatus gilt dem Übergang unabhängig vom
   Ausgangszustand.** 4.7 schreibt Q11, Q14, Q16 und Q27 als „→ accepted" bzw.
   „→ planned"; `zeileFuerUebergang` nimmt sie jetzt auch, wenn der Vorgang
   einen Ausgangsstatus nennt, zu dem es keine eigene Zeile gibt.
5. **P6 ist nicht übersteuerbar** (5.3.6). Der Treffer ist keine Sperre; die
   Sperre bei fehlender Erklärung wird durch Beibringen der Erklärung
   aufgelöst, nicht durch eine Abweichung von der Regel. P1 und P11 sind
   übersteuerbar, und die Übersteuerung ist **nicht vertretbar** (2.4, Regel 8):
   nur der MSP-Administrator selbst.
6. **Berichtigt: `monatsfristEnde`.** Die erste Fassung zog stumpf einen Tag
   ab. Fehlt die Tageszahl im Zielmonat, ist das einen Tag zu früh — 31.01. plus
   einen Monat endet nach § 188 Abs. 3 BGB am **28.02.**, nicht am 27.02.; so
   steht es auch in 5.0. Der eigene Test hat es aufgedeckt.
7. **Tarif- und Fristwerte bleiben Konfiguration.** `regelwerk.ts` trägt die
   gesetzlichen Werte (18, 3 und 6 Monate; 90 und 30 Tage Vorlauf) und die
   Adressatenlisten aus 5.1.6; eine **tarifliche** Abweichung kommt aus der
   Tarifzuordnung (3.3) und erreicht die Regel als Eingangsdatum. Die
   Verleiherseite wird für 5.1 nicht gelesen.

**Keine neue offene Frage für SPEC Kapitel 7.** 5.1, 5.3.1 und 5.3.4 sind
vollständig genug, dass jede Rechnung eine Fundstelle hat; geraten wurde nichts.

### Offen

- **86 der 185 ausstehenden Szenarien warten nicht auf Fachlogik**, sondern auf
  die Signaturtabelle des Runners: in ihnen ist das Prüfergebnis zugesichert und
  grün, ausstehend bleibt eine fachliche Feststellung in Prosa. Vier Befunde aus
  dieser Arbeitseinheit haben den Runner selbst verbessert — die Verneinung in
  `leseErgebnisart` („eine Warnung, **keine** Sperre" wurde als Sperre
  gelesen), die Einordnung von „die Übersteuerung wird … geführt" als
  Zurückweisung, die Einheit „Lückentage" in `leseMengen` und die Auswertung
  der Ja/Nein-Zusicherungen gegen `zaehlwirksam` und `vorlaeufig`. Sie sind von
  der Session, die den Runner führt, noch in derselben Arbeitseinheit behoben
  worden.
- **P2 ist fachlich vollständig.** Der Rechenweg aus 5.1.4 rechnet
  Lückenbeginn, Lückenende, Dreimonatsende, Lückentage, Zählwirksamkeit, den
  vorläufigen Vermerk und den Beginn der neuen Kette; er steht in allen neun
  Szenarien unter Zusicherung und ist in allen neun grün. Dass die Prüfung bei
  **6 von 9** steht und nicht bei 9, liegt an drei Sätzen, die kein
  Rechenergebnis sind: „die Zeiterfassung für den Unterbrechungszeitraum ist
  gesperrt" (gehört zu M5, die Zeiterfassung gibt es noch nicht), „der Vermerk
  wird bei der Wiederaufnahme endgültig" und „die Information nennt, dass die
  Zählung mit der Wiederaufnahme zurückgesetzt wird". Die 3 sind **keine
  offene Fachlogik.**
- **P3, P4, P5, P7 und P8 haben keinen Rechenweg.** Sie sind in `REGELN`
  eingetragen und liefern **keinen** Befund; ihre Szenarien bleiben ausstehend.
- **Für `lib/services/` gibt es weiter keinen automatisierten Test.** Die
  Rechnung der Anbindung ist in `lib/aueg/anbindung.test.ts` ohne Prisma
  geprüft, der Lade- und Schreibpfad nur von Hand gegen die
  Entwicklungsdatenbank (siehe oben) und vom Typsystem. Ein Fixture-Test für
  die Dienste ist eine eigene Arbeitseinheit und die nächste, die ich
  empfehlen würde.
- **`equalPayDueDate` bleibt leer.** Die Drehtür setzt die Fälligkeit nach
  5.3.1 Schritt 5 auf den Kettenbeginn; das abgeleitete Feld selbst rechnet
  P3 (5.2.3) und steht aus. Angebunden ist bisher nur die **Tatsache**
  `equalPayDueFromFirstDay`, die 4.3 als Vorbedingung nennt.
- **Die Liste rechnet je Zeile.** `loadAssignments` und `loadSubmissions`
  laden Kette, Tarifzuordnungen und Konzernverbund je Vorgang. Bei fünf
  Einsätzen ist das richtig und unauffällig; bei einer langen Liste wäre eine
  gemeinsame Abfrage nachzuziehen. Die Richtigkeit ändert das nicht.

---

## 2026-11-05 — Der Runner als Messgerät: vier Fehleinordnungen behoben

**Gemacht**

Diese Einheit hat **keine Fachlogik** angefasst, sondern den Lauf, der sie
messt — `tests/aueg-runner/support/`. Zwei der vier Fehler hat die parallel
arbeitende Regelwerk-Session gemeldet, zwei fielen beim Nachsehen auf.

- **`leseErgebnisart` liest die Verneinung mit.** „eine Warnung, keine Sperre"
  galt als Sperre, weil `/\bSperre\b/` zuerst prüfte. Das sind genau die zwei
  Sätze, mit denen SPEC 5.5.5 für P6 und P11 entschieden hat, dass die Zusage
  **warnt** und nicht sperrt — der Lauf machte aus der richtigen Fachlogik ein
  rotes Szenario. Dass die Regelwerk-Session dem Fehlalarm **nicht** nachgegeben
  hat, war richtig: eine Anpassung dort hätte eine Rechtsentscheidung
  umgedreht, um einen Testlauf zu beruhigen.
- **Die Signatur der zurückgewiesenen Übersteuerung ist eingeengt.**
  `Übersteuerung (?:wird|…)` fing „die Übersteuerung **wird** in der
  Übersteuerungsübersicht des Vendor Managers geführt" (Q11) und verlangte dann,
  dass kein Befund den Übergang vollzieht — das Gegenteil einer wirksamen
  Übersteuerung (5.5.4, Invariante 5). Über `Übergang (?:wird|wegen)` fing sie
  zusätzlich „der Übergang wird am 15.12.2026 ausgelöst", einen Auslöser.
- **`wertePruefbarkeit` wertet den Mangel aus.** „ist die Prüfung P6 nicht
  prüfbar" und „ist die Überlassungskette nicht bildbar" sind keine Prosa — der
  Befund führt `pruefbar` und `mangel`. Führt **kein** Befund einen der beiden
  Schlüssel, bleibt der Satz ausstehend; Q45 (Kriterium K1, P8) läuft deshalb
  weiter korrekt ins „kein Befund vor".
- **Ja/Nein-Zusicherungen und Einheiten in Zusammensetzungen.** „die
  Unterbrechung ist (nicht) zählwirksam" wird gegen `zaehlwirksam` geprüft, der
  Vermerk gegen `vorlaeufig`, und die drei Werte des Szenariogrundrisses Q25
  („Reset", „kein Reset", „keine Lücke") gegen `zaehlwirksam` und `keineLuecke`
  — eine geschlossene Menge aus 5.1.4. Eine nicht abgebildete vierte Bewertung
  bliebe ausstehend statt geraten. `leseMengen` liest „die 91 Lückentage"
  jetzt als 91 **Tage**; die Einheit steckte im Wort, der Satz galt deshalb als
  unvergleichbar. Die Signatur kannte außerdem nur das kleingeschriebene
  `zählwirksam`, nicht „Zählwirksamkeit".
- **Der Runner steht jetzt unter Test** — `erwartung.test.ts` und
  `werte.test.ts`, 30 Fälle, dazu `tests/aueg-runner/**/*.test.ts` in
  `vitest.config.ts` (die Ausnahme für `tests/aueg/**` aus harter Regel 1
  bleibt). Darunter ausdrücklich die Sätze, die Prosa bleiben **müssen**.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Fehlalarm im Lauf | wird im Lauf behoben, nie in der Fachlogik — sonst richtet sich die Regel nach dem Messgerät |
| Zeile der 4.7 mit zwei Prüfungen, eine ohne Rechenweg | bleibt **unbeurteilt** und liefert keinen Befund; ohne beide Einzelergebnisse ist das strengste nach 5.5.2 Nr. 2 nicht bestimmbar. Keine Lücke, nicht zu „reparieren" |
| Tests auf dem Runner | Pflicht. Beide gemeldeten Fehler lagen monatelang unentdeckt, weil auf dem Messgerät kein Test lag |
| Zielzahlen vor der Messung | werden nicht genannt. Bei P9 lag eine Vorhersage falsch; gemessen wird am Ende |

**Geprüft**

- `npm run test:aueg` → **267 Szenarien: 82 grün, 0 rot, 185 ausstehend**
  (vorher 76 grün / 2 rot / 189 ausstehend). Die zwei roten wurden **nicht**
  grün, sondern ausstehend: dahinter stehen weitere Prosa-Sätze, die der
  Fehlschlag verdeckt hatte. Q12 hängt an „die tarifliche Equal-Pay-Frist ist
  für diese Überlassung nicht anwendbar", Q13 an „die Sperre greift erst am
  Einsatzstart".
- `npm test` → **554 grün** · `npm run typecheck` → Exit 0 · `npm run build`
  → kompiliert · `tests/aueg/*.feature` **unverändert** (0 geänderte Dateien)
- **Phase 3 der Regelwerk-Session durch die Oberfläche gegengeprüft**, nicht
  nur aus dem Bericht übernommen: der Übergang `planned` → `active` an
  E-2026-0002 lief durch und schrieb `maxDurationEndDate` = 14.08.2028 und
  `countedDurationDays` = 1 in die Datenbank — Beginn 15.02.2027 plus 18
  Monate (die gesetzliche Regelgrenze; PI-0002 ist nur **vorgeschlagen** mit
  dem zweiten Lieferanten verknüpft, die Kette besteht daher aus einem
  Einsatz). Kein Übergang wurde neu gesperrt. Danach neu geseedet, der
  Demo-Stand ist wiederhergestellt.
- Vor dieser Prüfung war die Entwicklungsdatenbank unverändert — alle
  abgeleiteten Felder `null`, Zeilenzahlen genau wie der Seed. Die
  abgebrochene Transaktion der Regelwerk-Session hat nichts hinterlassen.

**Offen / als Nächstes**

- **Für `lib/services/` gibt es keinen automatisierten Test.** Die Dienste sind
  nur von Hand und über die Oberfläche belegt — ein Fixture-Test wäre die
  nächste Arbeitseinheit.
- P3 bis P5, P7 und P8 stehen ohne Rechenweg in der Registry. `equalPayDueDate`
  bleibt leer, bis P3 läuft.
- In `RULE_CHECKS_PENDING` bleiben P9 und P10 am Einsatz und an der
  Verlängerung — zwei Includes, keine neue Fachlogik.
- Ein Teil der ausstehenden Sätze wäre weiter prüfbar (Meldungsinhalte, die der
  Befund führt). Das bleibt eine Verbesserung am Runner, nicht an der
  Fachlogik.

---

## 2026-11-04 — M4: die Besetzung von der Kandidatenvorlage bis zum Einsatz

**Gemacht**

- **Datenmodell zu SPEC 3.6 und 3.7** (`prisma/schema.prisma`, Migration
  `20261104083158_besetzung_kandidat_profilvorschlag_einsatz`): Kandidat mit
  Qualifikationen, Profilvorschlag, Personenidentität mit Verknüpfung und
  Verknüpfungshistorie, Einsatz, Verlängerung und Unterbrechung — je mit den
  Standardfeldern aus 3.0. Elf neue Enums für die Wertebereiche, darunter die
  Zustände aus 4.2.3, 4.3.1 und 4.3.2.
- **Die Personenidentität ist nach der Entscheidung zu Frage 18 gebaut, nicht
  danebengebaut.** Der Stand der Verknüpfung steht am Satz
  (`proposed` / `confirmed` / `detached`), und `Candidate.workerIdentityId` ist
  **nur** bei bestätigter Verknüpfung gesetzt. Ein maschineller Treffer bleibt
  damit folgenlos: er steht in `WorkerIdentityLink` und nirgends sonst. Der
  Abgleich selbst (`lib/workerIdentity/matching.ts`) ist eine reine Funktion,
  die **vorschlägt** und nichts schreibt; der Merkmalssatz im Typ ist
  abschließend (Name, Geburtsdatum, Geburtsort).
- **Statusmodelle 4.2.3 und 4.3 als geschlossene Übergangsmenge**
  (`lib/status/candidateSubmission.ts`, `assignment.ts`,
  `assignmentExtension.ts`), nach dem Muster der vorhandenen Modelle: je
  Übergang `from`, `to`, auslösende Rollen, Vorbedingungen und Kapitelverweis.
  Die drei Festlegungen aus Kapitel 4 sind umgesetzt und je mit einem Test
  belegt: „verlängert" ist **kein** Zustand des Einsatzes (die wirksame
  Verlängerung verschiebt `plannedEndDate` und lässt ihn `active`), der
  beantragte Beendigungsvorgang hat **keinen** Zustand, und die Rücknahme vor
  Beginn läuft über `terminatedEarly` (kein `planned` → `completed`).
- **Drei neue Matrixzeilen aus 2.2** (`lib/authz/matrix.ts`): Kandidat /
  Profilvorschlag, Personenidentität, Einsatz. Dazu die Fußnoten [22], [23],
  [24], [25], [26] und [43]. Belegt sind damit die Zeilen zu 3.1 bis 3.7.
- **Die Datenminimierung aus 6.4 läuft über die bestehende Projektion.**
  Fußnote [23] trägt jetzt eine **vom Vorgang abhängige** Feldliste: solange
  die Offenlegungsstufe `pseudonymized` ist, verdeckt sie am Profilvorschlag
  die Klardaten; mit der Zusage gibt sie sie frei. Dafür war eine Erweiterung
  nötig — `fieldScope.hidden` darf eine Funktion über denselben
  `ConstraintContext` sein, und `checkPermission` legt das Ergebnis als
  `concealedFields` an die Entscheidung. Eine zweite Mechanik für 6.4 gibt es
  nicht.
- **Fachdienste** `lib/services/staffing.ts` (Kandidat, Profilvorschlag,
  Einsatz, Verlängerung, Unterbrechung) und `lib/services/workerIdentity.ts`
  (vorschlagen, bestätigen, trennen, Identität für einen Einzelsatz anlegen).
  Muster unverändert: laden → `checkPermission` je Zeile → `project` → Übergang
  über das Modell → schreiben.
- **Die vier Zählungen, die M3b offen gelassen hat, sind gefüllt**
  (`lib/services/demand.ts`): `releasedSubmissionCount`, `openSubmissionCount`,
  `effectiveAssignmentCount` und `acceptedSubmissionCount`. Damit sind die
  Übergänge `tendered` → `inSelection`, `inSelection` → `tendered` / `filled`
  (4.1) und `reviewed` → `accepted` (4.2.2) erreichbar, statt an einer
  Vorbedingung zu scheitern, die niemand erhoben hat. Die **Beauftragung** aus
  den Fußnoten [3], [6] und [36] wird jetzt zusätzlich aus den **Einsätzen**
  abgeleitet — der stärkeren Grundlage (offene Frage 36).
- **Oberfläche**: `/besetzung` (Kandidat anlegen, Profilvorschlag einreichen,
  sichten, freigeben, Interview, Zu- und Absage, Zurückziehen), `/einsaetze`
  (Einsatz anlegen, Beginn bestätigen, unterbrechen, fortsetzen, beenden,
  vorzeitig beenden, Verlängerung beantragen, genehmigen, ablehnen, wirksam
  setzen) und `/identitaeten` (nur Vendor Manager: Abgleich, Bestätigung, Trennung,
  Historie). Kein Feld wird in der Seite gefiltert — was eine Rolle nicht sehen
  darf, steht als „nicht sichtbar" da.
- **Seed erweitert**: 7 Kandidaten bei beiden Lieferanten, 4
  Personenidentitäten mit 5 bestätigten und 1 nur vorgeschlagenen Verknüpfung,
  11 Historieneinträge, 8 Profilvorschläge (je ein Zustand aus 4.2.3), 5
  Einsätze (je ein Zustand aus 4.3.1, einer mit laufender Unterbrechung), 5
  Verlängerungen (je ein Zustand aus 4.3.2), 2 Unterbrechungen. Unter den
  Anfragen in `inSelection` und `filled` liegen jetzt die Objekte, die 4.1
  dafür verlangt — zwei neue Ausschreibungen mit Einladungen und Angeboten.
- **124 neue Unit-Tests** neben dem Code: die drei Übergangsmengen (je
  erlaubter, abgelehnter, an der Rolle gescheiterter Übergang und die
  Mandantengrenze), die Sichtbarkeit in der Besetzung einschließlich 6.4 vor
  und nach der Zusage, und der Identitätsabgleich.
- **Durchgeklickt, nicht nur gebaut.** Der Ablauf ist im Browser geprüft: Der
  Kunde sieht am vorgelegten Profil Pseudonym und Qualifikationen und
  **keine** Klardaten; nach seiner Zusage sieht er Name und Geburtsdatum, die
  Lieferanten- und die Personenidentität weiterhin nicht. Der Einsatz zu einem
  Kandidaten mit **nur vorgeschlagener** Verknüpfung wurde abgewiesen
  („Ein nur vorgeschlagener Treffer genügt nicht"); nach der Bestätigung der
  Verknüpfung ließ er sich anlegen. Eine wirksame Verlängerung verschob das
  geplante Ende von 2027-03-31 auf 2027-09-30, **ohne** den Zustand des
  Einsatzes zu ändern (er blieb `interrupted`). Ein Antrag der Kundenseite ohne
  Genehmigung wurde abgewiesen, mit Genehmigung angenommen — und der Einsatz
  lief danach unverändert weiter, bis die Beendigung wirksam gesetzt wurde.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Verknüpfung als eigenes Objekt | 3.6 führt `linkedCandidates` als Liste und `confirmedAt` an der Identität. Weil eine Identität gleichzeitig eine **bestätigte** und eine **nur vorgeschlagene** Verknüpfung tragen kann (genau der Fall, den der Seed zeigt), braucht der Stand einen Platz **je Verknüpfung**: `WorkerIdentityLink`. `Candidate.workerIdentityId` bleibt das Feld aus 3.6 und ist nur bei bestätigter Verknüpfung gesetzt — so ist „zählt für 5.1" eine Eigenschaft des Kandidatensatzes und keine Abfrage über drei Tabellen |
| Historie zusätzlich zum Stand | `mergeHistory` ist ein eigenes, fortschreibendes Objekt, obwohl die Verknüpfung Zeitstempel trägt. 3.6 verlangt, dass eine falsche Verknüpfung rückholbar ist, **ohne die Historie zu verlieren** — eine getrennte und erneut bestätigte Verknüpfung hätte sonst ihre Vorgeschichte überschrieben |
| Kein unscharfer Abgleich | Verglichen wird nach Normalisierung von Leerraum und Schreibweise auf **Gleichheit**. Eine Ähnlichkeitsrechnung erzeugt Treffer, die eine Person beim Vendor Manager nicht nachprüfen kann; ein unbestätigter Treffer hat ohnehin keine Wirkung. Ein Tippfehler im Namen ist deshalb kein Treffer, sondern ein Fall für die manuelle Zusammenführung |
| Abgleich nur lieferantenübergreifend | 3.6 begründet das Objekt mit Sätzen „verschiedener Lieferanten". Zwei Sätze **desselben** Lieferanten sind eine Doppelerfassung in seinen Daten; der Vendor Manager würde sie sonst für ihn bereinigen und dabei Daten zusammenführen, die er nicht pflegt |
| Identität auch für Einzelsätze | 3.7 macht `workerIdentityRef` ab `planned` zur Pflicht, und 5.1 zählt darüber. Ein Kandidat ohne zweiten Satz braucht die Identität also trotzdem; 3.6 lässt das zu (`linkedCandidates`: „mindestens einer"). Sie wird von einer Person beim Vendor Manager angelegt und ist von Anfang an bestätigt — der Seed führt zwei solche Fälle, und die Oberfläche hat dafür eine eigene Handlung |
| Ablehnung des Profilvorschlags als **zwei** Übergänge | 4.2.3 führt sie in einer Zeile, weist sie aber rollenabhängig zu (`MD` vor der Vorlage, `KB` danach) — und die Zustandsmengen sind verschieden. Eine Vorbedingung sieht die auslösende Rolle nicht, also sind zwei Namen (`rejectByOperator`, `rejectByCustomer`) die einzige Form, in der eine geschlossene Übergangsmenge das ausdrückt. Das Zustandsdiagramm in 4.2.3 trennt sie ebenso |
| Keine Zusage durch den Vendor Manager | 4.2.3 nennt bei `accepted` „`KB` entscheidet, wirksam gegenüber dem Lieferanten durch `MD`". Der Übergang trägt deshalb **nur** `KB`; die Wirksamkeit gegenüber dem Lieferanten ist Statusführung und Benachrichtigung, kein zweiter Übergang. Dass der Vendor Manager nicht zusagt, ist in 4.2.3 ausdrücklich ausgeschlossen und als Test belegt |
| Fußnote [17] gilt in **zwei** Zeilen verschieden | „Annehmen, ablehnen oder zur Auswahl an den Kunden weiterleiten" trifft am Angebot (4.2.2) auf `reviewed`, `accepted`, `rejected`, am Profilvorschlag (4.2.3) auf `reviewed`, `releasedToCustomer`, `rejected`. Die Fußnote lässt deshalb alle vier Zielzustände zu; **welchen** Übergang eine Rolle wann auslöst, entscheidet ohnehin Kapitel 4 |
| `operation` am Übergang | Der Antrag auf Verlängerung ist in 2.2 ein `S[25]` für `KB` und `LD` und ausdrücklich **kein** `A`. Die Vorbelegung des Prüfwerks („`from: []` heißt `create`") passt dort nicht. Statt die Matrix um ein `A` zu erweitern, das 2.2 nicht vorsieht, nennt der Übergang die Operation selbst (`operation: 'transition'`) — ablesbar an der Stelle, an der die Abweichung herkommt |
| Antragstellende Seite wird **abgeleitet** | 3.7 führt mit `terminationRequestedBy` einen Verweis auf den Benutzer; ob der Antrag der Kundenseite zuzurechnen ist, sagt dessen Mandant (3.11). Ein zweites Feld dafür könnte dem ersten widersprechen |
| Feldsichtbarkeit am Einsatz hängt an [2] und [7] | Die Zeile zu 3.7 ist die einzige, die beide Seiten zugleich zugänglich macht, und ihre Zellen tragen je **eine** Fußnote. Die Felder, die 3.7 und 3.3 ausdrücklich ausnehmen, hängen deshalb dort, beschränkt auf diese Zeile: der Lieferant sieht Kostenstelle und Kundenpreisposition nicht ([14], [42]), der Kunde die Einkaufsseite nicht ([41]) und die Lieferantenidentität nicht (Frage 11), und **keine** der beiden Seiten die Personenidentität ([43]) |
| Prüfergebnisse als benannte Tatsachen | Die Vorbedingungen aus 4.2.3 und 4.3 nennen die Ergebnisse von P1, P4, P6 bis P11. Dieses Modul rechnet keine davon: `RULE_CHECKS_PENDING` in `lib/services/staffing.ts` ist die **eine** Stelle, an der sie bis zur Anbindung herkommen, mit dem nicht sperrenden Wert — dieselbe Lösung, mit der 4.1 und 4.2.1 vor P9 gearbeitet haben. Zwei Tatsachen sind davon ausgenommen, weil sie reine Feldabfragen aus 3.6 sind und keine Regel: das **Vorliegen** der Erklärung zur Vorbeschäftigung und das Bestehen des Arbeitsverhältnisses am ersten Überlassungstag. Beides ist nicht P6 bzw. P11 — Fenster, Konzernbezug, Entgeltfolge, Ergebnisart und die Behandlung fehlender Daten stehen aus |
| Seed-Zustände bleiben Daten | Wie bei den Bedarfsanfragen legt der Seed Profilvorschläge und Einsätze **in** dem Zustand an, den Kapitel 4 beschreibt. Er ist kein Weg um Kapitel 4 herum: die Übergangsmengen in `lib/status/` bleiben die einzige Stelle, an der ein Zustand **wechselt** |

**Daten, die jetzt für P1, P6 und P11 bereitstehen**

Das Regelwerk ist **nicht** Teil dieser Arbeitseinheit; `lib/aueg/` und
`tests/aueg/` sind unberührt. Was die drei Prüfungen brauchen, liegt jetzt vor:

- **P1 (Höchstüberlassungsdauer, 5.1)** braucht die Überlassungskette derselben
  Person bei demselben Entleiher. Vorhanden: `Assignment` mit `customerId`,
  `plannedStartDate` / `plannedEndDate`, `actualStartDate` / `actualEndDate` und
  `status`, die `AssignmentInterruption` mit Zeitraum und dem abgeleiteten Feld
  `countsAsReset` (P2), die Verlängerungen mit `newEndDate` und Wirksamkeit,
  und als Schlüssel über Lieferanten und Kunden hinweg
  `Assignment.workerIdentityId`. **Entscheidend:** dieses Feld trägt nur eine
  **bestätigte** Identität; `isSamePerson` in
  `lib/workerIdentity/matching.ts` ist die Frage, die 5.1 stellt. Der Seed
  führt beide Fälle — eine Person mit zwei bestätigten Sätzen (PI-0001, zählt
  zusammen) und eine mit einem bestätigten und einem nur vorgeschlagenen
  (PI-0002, zählt **nicht** zusammen). Die abgeleiteten Felder
  `maxDurationEndDate` und `countedDurationDays` sind angelegt und leer.
- **P6 (Drehtürklausel, 5.3.1)** braucht die Erklärung des Kandidaten.
  Vorhanden als die vier Felder, die 5.3.1 abschließend nennt:
  `previousEmploymentDeclaredAt`, `previousEmploymentExisted`,
  `previousEmploymentEndedOn`, `previousEmploymentEmployer` — dazu der Stichtag
  aus `assignment.plannedStartDate` bzw. `candidateSubmission.availableFrom`
  und die Konzernzugehörigkeit aus `customer.corporateGroup` (3.1, schon da).
  Der Seed führt einen Treffer (Henrik Saalfeld, Austritt bei Nordwerk Metall
  zum 31.08.2026) und einen Fall ohne Erklärung (Tomáš Kříž).
- **P11 (Arbeitsverhältnis beim Verleiher, 5.3.4)** braucht
  `candidate.employmentStatusWithSupplier` und `candidate.employedSince` gegen
  den ersten Überlassungstag. Beides vorhanden; der Seed führt einen Bewerber
  ohne Arbeitsverhältnis.
- **Die Übergänge warten an benannten Stellen.** Jede Vorbedingung, die ein
  Prüfergebnis braucht, trägt dessen Namen im `Facts`-Typ des Modells
  (`maxDurationExceeded`, `hasPreviousEmploymentDeclaration`,
  `employmentRelationshipOnFirstDay`, `concretizationComplete`,
  `noIndustrialActionAtSite`, `mandatoryDocumentsPresent`,
  `hasAcceptedValidPermit`, `equalPayDueFromFirstDay`, `comparableWagePresent`,
  `newEndWithinMaxDuration`, `hasAcceptedValidPermitForNewPeriod`). Anzubinden
  ist **eine** Datei: `RULE_CHECKS_PENDING` in `lib/services/staffing.ts`.

**Geprüft**

- `npm test` → **408 grün** (vorher 281; 124 neue, 3 bestehende Dateien
  erweitert) · `npm run typecheck` → Exit 0 · `npm run build` → kompiliert
- `npm run test:aueg` → **267 Szenarien: 42 grün, 0 rot, 225 ausstehend** —
  unverändert gegenüber dem Stand vom 03.11.2026, keine Verschlechterung.
  P9: 29 von 44 grün, P10: 15 von 23 grün. `tests/aueg/` und `lib/aueg/` sind
  **unberührt**.
- Migration und Seed sind **gegen die lokale Datenbank gelaufen**:
  `prisma migrate dev` hat `20261104083158_besetzung_kandidat_profilvorschlag_einsatz`
  angelegt und angewendet, `prisma db seed` danach zweimal fehlerfrei (einmal
  nach dem Durchklicken, um die Demo-Daten zurückzusetzen).
- Ein bestehender Test in `lib/authz/check.test.ts` war anzupassen: er belegte
  „eine Zeile ohne Eintrag in der Matrix verweigert jeden Zugriff" am
  Kandidaten — die Zeile ist jetzt belegt. Er steht nun auf der Zeile zu 3.8.
- **Gegengeprüft durch Durchklicken** (alle Zahlen eigenhändig nachgemessen,
  nicht übernommen): `prisma migrate status` meldet „Database schema is up to
  date!" bei drei Migrationen. Fußnote [23] greift wirklich — der Bedarfsträger
  bei Südharz sieht zu PV-2026-0004/0005/0006 „nicht sichtbar" statt Vorname,
  Name, Geburtsdatum und Kontakt, zu PV-2026-0008 (zugesagt) dagegen die
  Klardaten; Fußnote [43] hält `workerIdentity` in **beiden** Fällen verdeckt.
  Der Lieferantendisponent bei Rheinpersonal sieht nur die eigenen vier
  Kandidaten und vier Profilvorschläge — die des zweiten Lieferanten nicht —,
  und `/identitaeten` sagt ihm, dass er die Personenidentität nicht sieht, ohne
  Datensätze zu nennen. Keine Konsolenfehler.
- **Zwei Korrekturen danach**: Der Einstiegstext und die Matrixnotiz auf `/`
  nannten Kandidat (3.6) und Einsatz (3.7) weiter als „noch nicht umgesetzt" —
  jetzt richtiggestellt, mit P9 und P10 als dem, was aus Kapitel 5 läuft. Im
  Seed war der nur vorgeschlagene Treffer zu PI-0002 auf den **2026-12-02**
  datiert, einen Monat in der Zukunft; steht jetzt auf 2026-10-20. Seed danach
  erneut gegen die Datenbank gelaufen, `typecheck` und `build` erneut Exit 0.
- Nichts committet.

**Offen / als Nächstes**

- **Drei neue offene Fragen in SPEC Kapitel 7** (39 bis 41), keine davon im
  Code beantwortet:
  - **39** ist eine echte Lücke in 2.2 und 3.7, die 4.3.2 selbst benennt: für
    den **Antrag** auf vorzeitige Beendigung gibt es weder einen Übergang noch
    ein Änderungsrecht der antragstellenden Rolle, und für die Genehmigung des
    Genehmigers führt 3.7 kein Feld. Der Prototyp lässt den Antrag über den
    Vendor Manager laufen und trägt `terminationApprovedAt` /
    `terminationApprovedById` **über 3.7 hinaus** nach — sonst wäre die
    Vorbedingung aus 4.3.1 nicht prüfbar. Das ist die einzige Stelle, an der
    das Schema über Kapitel 3 hinausgeht; sie ist im Schema kommentiert.
  - **40**: Kapitel 6.4 ist noch nicht ausgearbeitet. Die **Mechanik** der
    Datenminimierung steht in 3.6 und 4.2.3 und ist umgesetzt; die **Feldliste**
    ist eine Auslegung und steht an Fußnote [23].
  - **41**: zählt ein unterbrochener Einsatz als „wirksamer Einsatz" (4.1)? Die
    Umsetzung zählt ihn mit.
- **Nicht umgesetzt, bewusst:** die AÜG-Prüfungen P1, P6 und P11 (eigene
  Arbeitseinheit, siehe oben), der Lieferantenstatus als Übergangsmenge (4.6),
  das Dokument / der Nachweis als Objekt (3.10), das Protokoll (3.12) und damit
  der Audit-Eintrag zu jedem Übergang (4.0, Regel 3), die Benachrichtigungen
  und der Fristenlauf aus Kapitel 4. Jede dieser Nebenwirkungen ist an ihrer
  Stelle im Code als Kommentar benannt.
- **Zwei Felder verweisen auf noch nicht modellierte Objekte** und sind als
  benannte Skalare geführt: `CandidateQualification.documentRef` (3.10) und
  `Assignment.shiftModel` (Katalogwert, 3.7).
- **Der Abgleich läuft nicht von selbst.** Im Betrieb gehörte er in den
  nächtlichen Lauf (5.5.1); im Prototyp startet ihn der Vendor Manager auf
  `/identitaeten`. Beim Anlegen eines Kandidaten läuft er **nicht** mit — das
  ist im Dienst kommentiert.
- **Das Zusammenführen zweier bestehender Identitäten** schlägt der Abgleich
  nicht vor: er überspringt Treffer, deren Sätze schon zu verschiedenen
  bestätigten Identitäten gehören, und sagt das im Ergebnis. Diese Handlung
  bleibt einer Person beim Vendor Manager vorbehalten und hat noch keine
  Oberfläche.

---

## 2026-11-03 — P10 läuft: Pflichtnachweise, zweite AÜG-Prüfung

**Gemacht**

- **P10 (Pflichtnachweise, SPEC 5.4.4) ist umgesetzt** und als **eine Zeile**
  in die Registry von `lib/aueg/pruefwerk.ts` eingehängt:
  `regeln/p10Nachweise.ts` als Rechenweg, `lesen/nachweislage.ts` für den
  Sachverhalt, der Pflichtkatalog als Konfiguration in `regelwerk.ts`, die
  Zeilen Q10, Q21, Q37, Q42, Q43, Q44 und N5 in `querschnitt.ts`.
- **Der gemeinsame Teil der beiden Leser liegt jetzt in
  `lesen/vorgangslage.ts`**: Anlass, Stichtag, Status, Zeitangaben, Standorte,
  Einladungen, Sperrvorzustand und die drei Bedingungen der Übersteuerung. P9
  und P10 setzen nur noch ihre eigenen Objekte darauf. Die 21 Lesetests zu P9
  waren der Beweis, dass die Umstellung nichts verschoben hat.
- **Der gestufte Vorlauf N5** (60 / 30 / 7 Tage vor Ablauf der
  Arbeitserlaubnis) rechnet wie N1 bei P9, mit den Werten aus 5.4.4.
- **Die Speicherung aus 5.5.1 b wird bedient**: wird am Standort nachträglich
  eine Unterweisung verlangt, rechnet P10 neu und meldet eine Warnung an
  Bedarfsträger und Lieferantendisponent. Vorher lieferte P10 für diesen Anlass
  **gar keinen** Befund — eine Lücke, die der Lauf sichtbar gemacht hat.
- **Vier Lesefehler behoben**, alle von der Suite oder den eigenen Tests
  aufgedeckt:
  - Ein Standort, über dessen Unterweisungspflicht nichts gesagt war, wurde mit
    „nein" vorbelegt. Das ist die mildere Annahme und hätte eine Sperre
    umgangen; nach 5.4.6 wird eine **fehlende** Angabe wie „ja" gerechnet.
  - „Am Standort wird eine Unterweisung verlangt" nennt den Standort nicht beim
    Namen und wirkte deshalb nicht.
  - Der **Entleiher** wurde als Lieferant mitgezählt — beide tragen eine
    Firmenbezeichnung, sind aber verschiedene Objekte (3.1 gegen 3.2). Wer ihn
    mitzählt, prüft am Ende die Erlaubnis des Kunden.
  - Nennt ein Vorgang keinen Lieferanten, wurde der zuletzt erwähnte genommen.
    Jetzt kommt nur ein Lieferant mit Erlaubnissätzen in Betracht, und nur wenn
    es genau einer ist; sonst wird **nicht geraten**.
- **Zwei Auswertungen im Runner ergänzt** (`support/auswertung.ts`,
  `support/erwartung.ts`): die Prüfbarkeit („wird die fehlende Angabe wie »ja«
  gerechnet" — verglichen wird die Pflichtangabe, die der Befund mitführt) und
  Sätze, die **mehrere** Prüfungen nennen („die Ergebnisse der Prüfungen P9 und
  P10 sind Informationen" — jede genannte Prüfung muss dieses Ergebnis tragen,
  ein `some` über alle Befunde würde die eine durch die andere decken).
- **146 neue Unit-Tests**; `tests/aueg/*.feature` ist **unverändert**.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Ergebnisart aus dem Katalog, nicht aus 4.7 | Wo 4.7 einem Übergang eine Sperre zuordnet, der Katalog in 5.4.4 der konkreten Nachweisart aber „nie Sperre" gibt (Q21 mit `qualificationCertificate`, Q42 bis Q44 mit `clearanceCertificate`), folgt die Rechnung dem **Katalog**. Das ist nicht geraten: *offene Frage 31* hält ausdrücklich fest, dass die Szenarien so rechnen. Die Zeilen in `querschnitt.ts` tragen dafür `ergebnisartAusKatalog` und behalten den Wert aus 4.7 als Vorschlag |
| Eine nie verpflichtende Art schweigt | `qualificationCertificate` und `clearanceCertificate` sind nach dem Katalog nie Pflicht. Ihr Fehlen wird nur dann zum Befund, wenn der Vorgang es **ausdrücklich** feststellt. Sonst wäre jede nicht erwähnte Art eine Warnung, und „alle Pflichtnachweise liegen vor" könnte nie eintreten |
| Ein Befund je Feststellung, einer für die Summe | 5.4.4 nennt als Sammelergebnis das strengste Einzelergebnis, 5.5.2 Nr. 2 verlangt, dass jede Feststellung ihre Nachweisart und ihr Bezugsobjekt nennt. Beides zusammen heißt: ein Befund je Mangel **und** einer für die Summe — ein Sammelergebnis „drei Befunde" wäre nicht abarbeitbar |
| Ohne Stichtag nur Vorliegen und Anerkennung | 5.4.4 führt „fehlt oder nicht anerkannt" und „abgelaufen am Stichtag" in **getrennten** Spalten. Nennt ein Vorgang keinen Tag, ist das Erste geprüft und das Zweite nicht; der Befund führt das als `gueltigkeitGeprueft` mit. Ohne Tag gibt es keinen Tag, für den ein Nachweis unbrauchbar wäre (5.4.3) |
| **P9 berichtigt:** ein ungenannter Stichtag ist kein Rechtsmangel | Bisher war ein nicht bestimmbarer Prüfzeitraum bei P9 ein Treffer. Das war falsch: der Grundsatz aus 5.0 („eine fehlende Rechengrundlage wirkt wie ein Treffer") gilt den **Eingangsdaten der Regel** — Erlaubnissatz, Anerkennung, Urkunde —, und 5.4.6 führt den Stichtag nicht unter den fehlenden Daten. Im Betrieb trägt jeder Übergang seinen Tag (5.0). P9 verhält sich jetzt wie P10: liegt ein deckungsfähiger Satz vor und nennt der Vorgang keinen Tag, sind Anerkennung und Datenstand geprüft und die Gültigkeit nicht (`deckungGeprueft = false`). Fehlt der Satz selbst oder seine Anerkennung, bleibt es ein Treffer |
| Speicherung ist ein eigener Anlass | 5.5.1 b: „Eine Prüfung sperrt niemals das Speichern." Der Katalog trägt dafür den Schlüssel `Speicherung` mit Warnung oder Information — gesperrt werden Handlungen, nicht Feststellungen |

**Geprüft**

- `npm run test:aueg` → **267 Szenarien: 42 grün, 0 rot, 225 ausstehend**.
  P9: 29 grün, 0 rot, 15 ausstehend von 44. P10: 15 grün, 0 rot, 8 ausstehend
  von 23. Keine andere Feature-Datei ist rot geworden.
- `npm test` → **281 grün** · `npm run typecheck` → Exit 0 ·
  `npm run build` → kompiliert
- Nichts committet.

**Offen / als Nächstes**

- **Die 23 ausstehenden Szenarien zu P9 und P10 scheitern nicht am Rechenweg.**
  In jedem ist das Prüfergebnis selbst zugesichert und grün; ausstehend bleibt
  ein anderer Satz desselben Szenarios — 22 Prosa, einer ohne vergleichbaren
  Wert. Die Liste mit Grund je Szenario steht in
  [tests/aueg/README.md](tests/aueg/README.md).
- **Die Signaturtabelle in `support/erwartung.ts` ist der nächste Hebel.**
  Mehrere Sätze wären gegen den Befund prüfbar und sind nur als Prosa
  eingeordnet („deckt der Satz keinen Tag", „die Sperre nennt die Nachweisart
  »safetyBriefing«"). Das betrifft alle vier Feature-Dateien und gehört in eine
  eigene Arbeitseinheit am Runner.
- **Anbindung an die Übergänge:** unverändert wie bei P9 — Q04 und Q06 sind
  angebunden (`lib/aueg/anbindung.ts`). Für Q10 (Profilvorschlag, 3.6), Q21
  (Einsatz, 4.3), Q37 (Stundenjournal, 4.4), Q42 bis Q44 (Lieferantenstatus,
  4.6) gibt es **keine** Übergangsmenge in `lib/status/`; P10 rechnet diese
  Zeilen, es hängt nur kein Übergang daran.
- **Nicht umgesetzt und nicht angefangen:** P1 bis P8 und P11. Die Zeilen stehen
  in `pruefwerk.ts` ohne Rechenweg und liefern **keinen** Befund.
- **Keine neue offene Frage für SPEC Kapitel 7.** Der eine Widerspruch, den P10
  berührt — Ergebnisart aus 4.7 gegen Katalog in 5.4.4 —, ist als *Frage 31*
  schon erfasst und dort in der Lesart entschieden, der die Szenarien folgen.

---

## 2026-11-03 — P9 läuft: erste grüne AÜG-Szenarien

**Gemacht**

- **P9 (AÜG-Erlaubnis, SPEC 5.4.1) ist umgesetzt** in `lib/aueg/`:
  `pruefwerk.ts` als einzige Eingangsstelle, `regeln/p9Erlaubnis.ts` als
  Rechenweg, `lesen/erlaubnislage.ts` für den Sachverhalt, `querschnitt.ts`
  für die Ergebnisart nach 4.7, `regelwerk.ts` für die Festwerte und
  `kalender.ts` für die Fristenarithmetik aus 5.0.
- **Der Runner wertet jetzt aus, statt nur zu sammeln.** Neu:
  `tests/aueg-runner/support/auswertung.ts`. Bis hierher prüfte `welt.ts` nur
  die Ergebnisart; jede andere Zusicherung meldete `ausstehend`, auch wenn ein
  Befund vorlag — **kein Szenario hätte je grün werden können.** Ausgewertet
  werden jetzt Deckung, Vorgangsstatus, Protokolleintrag, gerechnete Werte,
  Adressierung und die zurückgewiesene Übersteuerung.
- **Q04 und Q06 sind an die Übergänge angebunden** (`lib/aueg/anbindung.ts`):
  `lib/status/demandRequest.ts` und `lib/status/tenderInvitation.ts` führten die
  Vorbedingung aus 5.4 schon als Tatsache `hasAcceptedValidPermit`, ohne dass
  jemand den Wert gerechnet hätte. Er kommt jetzt aus dem Rechenweg.
- **91 Unit-Tests neben dem Code** (`lib/aueg/**/*.test.ts`): Fristenarithmetik
  aus 5.0, die sechs Schritte des Rechenwegs aus 5.4.1, die Grenzfälle aus
  5.4.5 und das Verhalten bei fehlenden Daten aus 5.4.6, die Stufenfolge des
  nächtlichen Laufs aus 5.4.4, die Abschrift von 4.7 und die Lesarten des
  Sachverhaltslesers. Sie sind die schnelle Rückmeldung; die Gherkin-Suite
  bleibt der fachliche Nachweis.
- **Zwei Lesefehler im Sachverhaltsleser behoben**, beide von der Suite
  aufgedeckt: „Der Nachfolgesatz »EP-2« ist ab dem 02.07.2026 gültig" enthält
  das Wort *Erlaubnis* nicht und wurde deshalb übersprungen; und „der
  Einkaufsbeleg zur Periode Juli 2026" wird jetzt in den Kalendermonat
  übersetzt, wenn der Vorgang keinen Leistungszeitraum nennt (3.9 führt
  `periodFrom` / `periodTo`, die Vorrang haben).
- **Zwei Auswertungen im Runner nachgezogen**, damit sie prüfen, was die
  Szenarien zusichern: der Vorgangsstatus wird gegen `statusNachher` des
  Befundes verglichen statt nur gegen „irgendein Übergang fand statt", und
  eine Deckungszusicherung mit genanntem Tag prüft **diesen Tag** gegen die
  Liste der ungedeckten Tage statt nur deren Anzahl.
- **Lauf vom 03.11.2026: 27 grün, 0 rot, 240 ausstehend** (vorher 0/0/267).
  P9 selbst: **27 grün, 0 rot, 17 ausstehend von 44.**
- `tests/aueg/*.feature` ist **unverändert**.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Zwei Implementierungen zusammengeführt | In `lib/aueg/` lagen am Ende zwei Fassungen nebeneinander: eine schlanke von mir und die ausgebaute mit Querschnitt, Regelwerk und Kalender. Behalten wurde die **ausgebaute**; meine drei Dateien (`sachlage.ts`, `vertrag.ts`, `p9Erlaubnis.ts`) sind ersatzlos entfernt. Sie waren unreferenziert, und zwei Rechenwege für dieselbe Regel sind schlimmer als einer |
| Rollen werden auf Kürzeln verglichen | Der Befund nennt `LA`, `LD`, `MD`, `MA` wie die Matrix in 2.1; die Szenarien schreiben die Rolle aus. Die Zuordnung liegt im Runner, nicht in der Fachlogik |
| Übersteuerung liefert zwei Befunde | Nach 5.5.4 Invariante 5 wird die bestandene Sperre **und** der vollzogene Übergang protokolliert. Der Vorgang gilt deshalb als vollzogen, wenn **ein** Befund ihn vollzieht — nicht wenn alle es tun |
| Je Einladung auswerten | Q04 prüft je eingeladenem Lieferanten (5.4.1). Nennt eine Zusicherung eine Firma, wird sie nur gegen deren Befund geprüft — sonst verdeckt die zulässige Einladung des einen die gesperrte des anderen |
| Prosa bleibt ausstehend | Fachliche Feststellungen („die Übersteuerung heilt die Rechtslage nicht") werden **nicht** maschinell als erfüllt gemeldet. Lieber 18 ausstehende Szenarien als 18 falsch grüne |
| Vorgangsstatus über `statusNachher` | „Der Status des Einsatzes ist »active«" ist eine Aussage über **diesen** Status. Geprüft wird deshalb der Zielzustand im Befund, nicht nur, dass ein Übergang stattfand — bei einer Sperre bleibt der Vorgang in seinem Zustand (4.0 Regel 5) |
| Deckung tagesgenau zusichern | Nennt ein Szenario einen Tag („der 01.07.2026 ist nicht gedeckt"), wird dieser Tag gegen die Liste der ungedeckten Tage geprüft. Eine Zusicherung, der jede beliebige Lücke genügt, prüft weniger als das Szenario zusichert (5.4.1 Schritt 3) |
| Ergebnisart kommt aus 4.7, nicht aus dem Rechenweg | `querschnitt.ts` ist die Abschrift der Querschnittstabelle; der Rechenweg sagt nur, *ob* ein Treffer vorliegt. Dieselbe nicht gedeckte Erlaubnis sperrt am Einsatzstart (Q20) und warnt am Einkaufsbeleg (Q38) — das steht in 4.7 und darf nicht im Rechenweg verschwinden (5.5.1 a) |
| Fehlende Rechengrundlage vor fehlendem Zeitraum | Gibt es keinen deckungsfähigen Erlaubnissatz, entscheidet **sein** Mangel über die Meldung, nicht der Zeitraum. Nur so unterscheidet die Meldung „die Anerkennung steht aus" von „der Nachweis fehlt" — worauf 5.4.6 ausdrücklich Wert legt |
| Vier Lesarten offengelegt | Der Sachverhaltsleser legt fest, was die SPEC nicht sagt, weil es den Vorgang betrifft und nicht die Rechtslage: neue Sätze gelten als anerkannt mit Urkunde, bis der Vorgang widerspricht; ohne Erlaubnisart folgt sie dem Enddatum; ein ungenannter Übergangstag wird **nicht geraten**; und ein Satz über die Welt außerhalb des Systems („besteht nachweislich", „ist nicht erfasst") ändert keine Daten — sonst schlösse die Übersteuerung die Lücke, die sie überbrücken soll |

**Geprüft**

- `npm run test:aueg` → **267 Szenarien: 27 grün, 0 rot, 240 ausstehend**;
  P9 davon 27 grün, 0 rot, 17 ausstehend von 44. Keine andere Feature-Datei ist
  rot geworden — P1 bis P8, P10 und P11 melden weiter `ausstehend`.
- `npm test` → **234 grün** (143 vorher + 91 neue) · `npm run typecheck` →
  Exit 0 · `npm run build` → kompiliert
- Nichts committet.

**Offen / als Nächstes**

- **Die 17 ausstehenden P9-Szenarien scheitern nicht am Rechenweg.** In jedem
  ist das P9-Ergebnis selbst zugesichert und grün; ausstehend bleibt ein
  anderer Satz desselben Szenarios. 16 davon sind fachliche Feststellungen in
  Prosa („die Übersteuerung gilt nur für diesen einen Übergang", „das System
  beendet den Einsatz nicht"), eines nennt keinen vergleichbaren Wert
  („entfallen die Unterbrechungstage aus dem Prüfzeitraum"). Die Liste mit
  Grund je Szenario steht in [tests/aueg/README.md](tests/aueg/README.md).
- **Vier dieser Sätze wären prüfbar** und sind nur von der Signaturtabelle in
  `tests/aueg-runner/support/erwartung.ts` als Prosa eingeordnet: „deckt der
  Satz keinen Tag" ist eine Deckungsaussage, „die Meldung nennt, dass die
  Anerkennung aussteht" eine über den Meldungstext, den der Befund führt. Das
  ist die nächste Verbesserung am **Runner**, nicht an der Fachlogik; sie
  betrifft alle vier Feature-Dateien und gehört deshalb in eine eigene
  Arbeitseinheit.
- **Zwei Szenarien (Q43 und Q44 im Informationsfall) brauchen P10**: sie
  sichern „die Ergebnisse der Prüfungen P9 und P10 sind Informationen" zu.
  Sie können erst mit P10 grün werden und sind kein P9-Rest.
- **Die Anbindung an die Übergänge ist unvollständig, und zwar absichtlich.**
  `querschnitt.ts` trägt alle neun P9-Zeilen aus 4.7. Ein Statusmodell gibt es
  in `lib/status/` aber nur für die Bedarfsanfrage (4.1) und die Einladung
  (4.2.1) — also für **Q04 und Q06**, und die sind angebunden: beide
  Statusmodelle führten die Vorbedingung schon als Tatsache
  (`hasAcceptedValidPermit`, Kommentar „5.4, Prüfung P9"), ohne dass jemand den
  Wert gerechnet hätte. `lib/aueg/anbindung.ts` rechnet ihn jetzt mit demselben
  Rechenweg, den die Suite prüft — ein Boolescher Wert, den irgendwer von Hand
  füllt, ist genau das stille Durchlassen, das 5.0 verbietet.
  Für Q16, Q20 (Einsatz, 4.3), Q31 (Verlängerung, 4.3.2), Q38 (Beleg, 4.5) und
  Q41, Q43, Q44 (Lieferantenstatus, 4.6) gibt es **keine** Übergangsmenge; das
  Prüfwerk rechnet diese Zeilen, aber es hängt kein Übergang daran. Nicht
  vorgebaut.
- **Nicht umgesetzt und nicht angefangen:** P1 bis P8, P10 und P11. Die Zeilen
  stehen in `pruefwerk.ts` ohne Rechenweg und liefern **keinen** Befund — eine
  nicht umgesetzte Prüfung soll nicht wie eine erfüllte aussehen.
- Als Nächstes liegt **P10** nahe (23 Szenarien, Pflichtnachweise): derselbe
  Abschnitt 5.4, der Pflichtkatalog aus 5.4.4 steht, und `regelwerk.ts` führt
  die Vorlaufstufen aller sieben Nachweisarten bereits.
- **Keine neue offene Frage für SPEC Kapitel 7.** Die Szenarien widersprechen
  der Spezifikation an keiner Stelle, und P9 musste nichts raten: 5.4.1 trägt
  den Rechenweg, 5.4.5 und 5.4.6 die Grenzfälle, 4.7 und 5.5.5 die
  Ergebnisart, 5.0 den Prüfzeitraum. Die offenen Fragen 7 (kein Register),
  10 (Genehmigung einer Übersteuerung) und 29 (Rechtsfolge des Erlöschens)
  berühren P9, sind aber in 5.4 und 5.5 schon so beantwortet, dass das
  Systemverhalten jede Antwort verträgt.

---

## 2026-11-03 — Gherkin-Runner angebunden, AÜG-Suite läuft (rot)

**Gemacht**

- Die 254 Szenarien in `tests/aueg/` sind erstmals **ausführbar**. Der Runner
  liegt in `tests/aueg-runner/`: `@cucumber/cucumber` über `tsx`, Konfiguration
  in `cucumber.cjs`, Step-Definitions in `schritte.ts`, Hilfsmodule unter
  `support/`.
- Zwei neue Skripte, getrennt von `npm test`, damit die rote AÜG-Suite die
  grüne Unit-Suite nicht blockiert:
  - `npm run test:aueg` — Suite ausführen, mit Kurzbericht
  - `npm run test:aueg:report` — Bericht neu erzeugen
- **Lauf vom 03.11.2026: 267 Szenarien, alle 267 ausstehend.** Kein Szenario
  ist grün. 3735 Schritte, davon 2670 bestanden (Sachverhalt aufbauen), 798
  übersprungen, 267 ausstehend.
- Jeder Schritt ohne Fachlogik meldet `ausstehend` mit dem Hinweis auf das
  fehlende Modul `lib/aueg/pruefwerk` und der erwarteten Prüfung — **kein
  Schritt wird stillschweigend als erfüllt gemeldet.** Genau das war das Ziel
  dieser Arbeitseinheit.
- Bericht nach Prüfung P1 bis P11 (`reports/aueg-bericht.md`, nicht im
  Repository). Der Fortschrittsmesser für M4 und M5.
- `tests/aueg/README.md` um Ausführung, Tag-Filter und den Stand des
  Regelwerks ergänzt. `tests/aueg/*.feature` ist **unverändert**.

**Zahlen aus dem Lauf**

| Prüfung | Szenarien | | Prüfung | Szenarien |
|---|---|---|---|---|
| P1 | 56 | | P7 | 14 |
| P2 | 9 | | P8 | 20 |
| P3 | 21 | | P9 | 44 |
| P4 | 26 | | P10 | 23 |
| P5 | 5 | | P11 | 18 |
| P6 | 23 | | ohne Zuordnung | 13 |

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Runner | `@cucumber/cucumber` statt eines Vitest-Adapters: deutschsprachiges Gherkin und Tag-Filter werden nativ unterstützt, und die Szenariogrundrisse expandieren ohne Zutun. Eine neue Abhängigkeit, nur als devDependency |
| Getrennte Suiten | `test:aueg` läuft **nicht** in `npm test`. Eine dauerhaft rote Suite im Hauptlauf würde die Rückmeldung der 143 Unit-Tests entwerten |
| Ausstehend statt rot | Fehlende Fachlogik wird als `pending` gemeldet, nicht als Fehlschlag: so unterscheidet der Bericht „noch nicht gebaut" von „gebaut und falsch". Das wird mit M4 wichtig |
| Ansatzpunkt | Die Suite greift auf **ein** Modul zu, `lib/aueg/pruefwerk` mit `pruefe()`. Solange es fehlt, bleibt der Typecheck heil, weil die Step-Definition den Import abfängt |
| 254 gegen 267 | Beide Zahlen bleiben stehen und sind erklärt: 254 Szenarien wie geschrieben, 267 wie ausgeführt (Grundrisse expandiert, 63+3, 49, 68+7, 69+8) |

**Geprüft**

- `npm run test:aueg` → 267 ausstehend, 0 grün, 0 falsch grün
- `npm test` → 143 grün
- `npm run typecheck` → Exit 0
- `npm run build` → kompiliert

**Offen / als Nächstes**

- Die vorige Arbeitseinheit hatte PROGRESS und README nicht mehr geschrieben;
  dieser Eintrag holt das nach. Der Code selbst war vollständig.
- **13 Szenarien ohne Prüfungszuordnung** (nächtlicher Lauf N1–N6,
  Fristeskalation) erscheinen im Bericht in einer Sammelzeile. Sie sind nicht
  verloren, aber auch nicht je Prüfung messbar — beim nächsten Durchgang ist zu
  entscheiden, ob sie eigene Kennungen bekommen.
- M4 kann beginnen und hat jetzt einen Fortschrittsmesser: jede implementierte
  Prüfung schlägt sich unmittelbar in der Tabelle nieder.

---

## 2026-10-20 — Stammdaten, Bedarfsanfrage und Ausschreibung (M3, zweite Hälfte)

**Gemacht**

- **Datenmodell zu SPEC 3.1 bis 3.5**, 17 neue Objekte im Prisma-Schema, dazu
  15 Enums für die Wertebereiche aus Kapitel 3 und 4:

  | Kapitel | Objekte |
  |---|---|
  | 3.1 | `Customer`, `Site`, `CostCenter`, `ContactPerson` |
  | 3.2 | `Supplier`, `SupplierPermit` |
  | 3.3 | `MasterAgreement`, `RateCard`, `RateCardItem`, `CollectiveAgreementAssignment`, `ComparableWageEntry` |
  | 3.4 | `DemandRequest`, `DemandRequestQualification` |
  | 3.5 | `Tender`, `TenderInvitation`, `SupplierOffer`, `SupplierOfferItem` |

  Jedes mandantengebundene Objekt trägt die Standardfelder aus 3.0 und
  `tenantId`; Historisierung über `validFrom`/`validTo`, halb offen. Migration
  `20261020135457_stammdaten_bedarf_ausschreibung` ist gegen die lokale
  Datenbank **gelaufen** (`prisma migrate status`: „Database schema is up to
  date!", 24 Tabellen).
- **Berechtigungsmatrix um zwölf Objektzeilen ergänzt** (`lib/authz/matrix.ts`):
  Kunde, Standort, Kostenstelle, Lieferant, AÜG-Erlaubnis, Rahmenvertrag,
  Preisliste, Tarifzuordnung, Vergleichsentgelt, Bedarfsanfrage, Ausschreibung
  und Lieferantenangebot — Zelle für Zelle aus 2.2, mit dem Wortlaut der Zeile
  als Kommentar darüber. Dazu **26 neue Fußnoten** mit Wortlaut **und**
  Prädikat ([1], [3]–[6], [8]–[21], [34], [36], [37], [40]–[42], [46]). Das
  Rechtemodell wurde **benutzt, nicht neu gebaut**: jeder Zugriff läuft über
  `checkPermission`.
- **Zwei Erweiterungen am `ResourceRef`**, beide in 2.2 und 3.5 begründet:
  - `disclosedToTenantIds` — die Fälle, in denen Kapitel 2 und 3 einem
    **anderen** Mandanten ausdrücklich Zugang gewähren: die Einladung gehört
    dem Vendor Manager, „ist aber dem Lieferanten zugänglich" (3.5, `L[16] S[46]`),
    der Kunde sieht den Fortschritt zur eigenen Anfrage (`L[15]`), das Angebot
    gehört dem Lieferanten und ist dem Kunden im Umfang von [18] zugänglich.
    Ohne diesen benannten Ausnahmeweg hätte die Mandantengrenze Rechte
    verweigert, die 2.2 ausdrücklich vergibt. Die Fußnote prüft danach
    **erneut**, ob es der eigene Vorgang ist, und der Zugriff bleibt
    `crossTenant`.
  - `status`, `targetStatus`, `customerTenantId`, `supplierTenantId`,
    `engagementTenantIds`, `requestedById`, `rateCardScope`,
    `inApprovalContext` — die Angaben, die die neuen Fußnoten brauchen.
- **Feldbezogene Sichtbarkeit** (`lib/visibility/projections.ts`): Fußnoten,
  die nicht den Zugriff, sondern die **Felder** einschränken, tragen ihre
  Feldliste ([14], [15], [18], [36]). Aus der Entscheidung der Prüffunktion
  wird damit die sichtbare Fassung eines Vorgangs. Die Oberfläche schreibt
  „nicht sichtbar" und nennt die Felder — eine Fußnote ist eine Aussage, keine
  Lücke.
- **Statusmodelle 4.1 und 4.2.1 als geschlossene Übergangsmenge**
  (`lib/status/`), dazu 4.2.2, weil 4.2.1 es braucht: die Einladung wechselt
  nach `offerSubmitted` ausschließlich als Folge von `draft` → `submitted` am
  Angebot.
  - Ein Übergang wird über seinen **Namen** angefordert; die Namen sind die
    Schlüssel der Übergangstabelle. Ein Übergang, den Kapitel 4 nicht nennt,
    hat keinen Namen und ist im Typsystem nicht ausdrückbar (CLAUDE.md).
  - Geprüft wird in der Reihenfolge aus 4.0: genannter Übergang aus diesem
    Zustand → auslösende Rolle → `checkPermission` (bei der Anlage mit `A`,
    sonst mit `S`) → Vorbedingungen. Für die Rollenprüfung wird das Subjekt auf
    die in Kapitel 4 genannten Rollen eingeschränkt, damit keine zweite Rolle
    derselben Person einen Übergang trägt (2.1: Rollen erben nicht).
  - Fußnote [46] ist umgesetzt: der Lieferantendisponent sagt die **eigene**
    Einladung selbst ab, mit Pflichtbegründung; der MSP-Disponent kann das
    nicht.
  - Die Systemübergänge (`viewed`, `offerSubmitted`, `expired`) werden **ohne
    Subjekt** angefordert und von einer Benutzerhandlung abgewiesen (4.0,
    Regel 10). Der Fristenlauf ist als Schaltfläche vorführbar; gestartet wird
    der Lauf, nicht der einzelne Übergang.
- **Fachdienste** (`lib/services/`): Stammdaten lesen und anlegen, Bedarfsanfrage
  anlegen und wechseln, Ausschreibung veröffentlichen, Einladung absagen,
  Angebot einreichen und führen. Jede Liste läuft durch die Prüffunktion und
  die Projektion — ein verweigerter Vorgang erscheint **nicht** als leere
  Zeile, sondern nicht (2.3).
- **Oberfläche, durchklickbar** (`app/stammdaten`, `app/bedarf`,
  `app/einladungen`, Navigation im Rahmen). Angezeigt werden nur die Übergänge,
  die diese Rolle an diesem Vorgang auslösen darf; eine unerfüllte Vorbedingung
  bleibt sichtbar und wird beim Versuch mit SPEC-Verweis benannt.
- **Seed erweitert:** 5 Mandanten, 14 Benutzer, 2 Kunden mit 3 Standorten und
  3 Kostenstellen, 2 Lieferanten mit anerkannter gültiger Erlaubnis, 4
  Rahmenverträge, 4 Preislisten **beider** Seiten mit 7 Positionen, 4
  Tarifzuordnungen, 3 Vergleichsentgelte, **8 Bedarfsanfragen — eine je Zustand
  aus 4.1**, dazu eine Ausschreibung mit zwei Einladungen (eine mit Angebot,
  eine abgesagt). Seed ist gegen die lokale Datenbank gelaufen.
- **Die beiden offenen Punkte aus der vorigen Arbeitseinheit sind behoben:**
  - `AccountAssignment` führt den ersten MSP-Disponenten jetzt für **beide**
    Kunden; ein zweiter Disponent ist bewusst auf einen Kunden eingeschränkt,
    damit die Betreuungszuordnung am Seed als Einschränkung sichtbar bleibt.
  - `ResponsibilityScope` bleibt **leer**, solange offene Frage 14 offen ist —
    im Seed als Kommentar festgehalten, mit dem Hinweis, wohin das Beispiel
    gehört, sobald die Frage entschieden ist.
  - Zusätzlich geschlossen: `Tenant.organizationId` wird jetzt gesetzt, und
    `assertOrganizationRefPresent` läuft im Seed mit `enforce: true`.
- **Durchgeklickt** (lokaler Entwicklungsserver, alle Rollen über die
  Testidentität): Bedarf anlegen → einreichen (KB) → freigeben (KG) →
  ausschreiben mit zwei Einladungen (MD) → Einladung als Lieferant öffnen
  (Übergang nach `viewed`) → Angebot einreichen (LD 1) → Einladung absagen
  (LD 2). Dabei geprüft: Lieferant 2 sieht das Angebot von Lieferant 1 nicht,
  der Lieferant sieht keine Kostenstelle, keinen internen Vermerk und keinen
  Kostenrahmen, der Kunde sieht keinen Einkaufssatz, Einkauf/Controlling sieht
  an der Erlaubnis nur Anerkennung und Ablaufdatum, und der eingeschränkte
  MSP-Disponent sieht nur seinen betreuten Kunden.
- **`tests/aueg/` unberührt** (`git status tests/` ist leer). Diese
  Arbeitseinheit implementiert **keine** AÜG-Prüfung; die 254 Szenarien bleiben
  rot. Die Stellen, an denen Kapitel 5 greift, sind im Code benannt.

**Prüfergebnisse** (tatsächlich gelaufen, nicht beabsichtigt)

| Befehl | Ergebnis |
|---|---|
| `npx prisma migrate dev` | Migration `20261020135457_stammdaten_bedarf_ausschreibung` angelegt und angewendet |
| `npx prisma migrate status` | „Database schema is up to date!", 2 Migrationen, 24 Tabellen |
| `npx prisma db seed` | durchgelaufen; Zählung siehe oben |
| `npm test` | **143 Tests grün** (vorher 56), 6 Dateien |
| `npm run typecheck` | Exit 0, keine Meldung |
| `npm run build` | Exit 0, fünf Routen |

Die 87 neuen Tests: 27 zu 4.1, 19 zu 4.2.1, 20 zu 4.2.2 und 21 zur
Sichtbarkeit. Je Statusmodell mindestens ein erlaubter Übergang, einer, der an
der Vorbedingung scheitert, einer, der an der Rolle scheitert, einer, den
Kapitel 4 nicht nennt, und die Mandantengrenze.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Geschlossene Übergangsmenge | Ein Übergang wird über seinen **Namen** aus der Übergangstabelle angefordert. Ein in Kapitel 4 nicht genannter Übergang ist damit nicht ausdrückbar, statt zur Laufzeit abgewiesen zu werden |
| Anlage ist `A`, nicht `S` | „— → draft" in Kapitel 4 ist die Anlage des Vorgangs; die Prüffunktion wird dafür mit `create` aufgerufen, für jeden anderen Übergang mit `transition` (2.2, Lesart) |
| 4.2.2 mit umgesetzt | Ohne das Angebot wäre 4.2.1 nur halb umgesetzt: die Einladung wechselt nach `offerSubmitted` nur als Folge des Übergangs am Angebot. `reviewed` → `accepted` ist genannt und scheitert an seiner Vorbedingung, weil der Profilvorschlag (3.6) fehlt |
| Zustände `inSelection` und `filled` im Seed | Beide setzen 3.6 bzw. 3.7 voraus und sind über die Oberfläche nicht erreichbar. Der Seed legt sie als **Daten** an, damit 4.1 vollständig vorführbar ist — kein Weg um Kapitel 4 herum, denn gewechselt wird ausschließlich über die Statusmodelle |
| Unterobjekte ohne eigenen `tenantId` | Preisposition, Anforderung, Angebotsposition und Ansprechpartner gehören zum Mandanten ihres Hauptobjekts und teilen nach 2.2 auch dessen Matrixzeile; der Mandant wird über das Hauptobjekt gelesen, nicht doppelt geführt |
| Beauftragung aus Einladungen abgeleitet | Fußnoten [3], [6] und [36] setzen eine Beauftragung voraus, für die Kapitel 3 kein Objekt führt. Abgeleitet wird sie aus den Einladungen, je Kunde **und je Standort** ([3] nennt „Kunden und Standorte"), gekapselt in einer Funktion → **neue offene Frage 36** |
| Fußnote [8] verweigert ohne Entscheidungszusammenhang | `KG` sieht die Preisliste nur „für die Kostenwirkung des zu genehmigenden Vorgangs". Ohne benannte Verbindung ist das nicht prüfbar; die Umsetzung verlangt ein ausdrückliches Kennzeichen und verweigert sonst → **neue offene Frage 37** |
| `createdOnBehalfOf` ist der Auftraggeber | Der Handelnde steht schon in `createdBy` (3.0); das Feld trägt deshalb den Bedarfsträger des Kunden und wird nur bei Anlage durch den Vendor Manager gesetzt → **neue offene Frage 38** |
| Rechteprüfung beim Anlegen eines Mandanten | Kunde und Lieferant entstehen **mit** ihrem Mandanten (3.1, 3.2). Die Prüfung läuft in der Transaktion, nachdem der Mandant existiert — nur dann prüft sie auf dem wirklichen Mandanten; ein verweigerter Zugriff rollt zurück |
| Fristenlauf als Schaltfläche | Die zeitgesteuerten Übergänge brauchen einen Auslöser, um vorführbar zu sein. Gestartet wird der **Lauf** (5.5.1, nächtlicher Lauf), die Übergänge selbst werden ohne Subjekt angefordert und tragen keinen Benutzer |

**Offen / als Nächstes**

- **Drei neue offene Fragen in SPEC Kapitel 7:** 36 (woran bemisst sich die
  Beauftragung?), 37 (wie erreicht die Kostenwirkung den Genehmiger?), 38 (wen
  benennt `createdOnBehalfOf`?). Nicht im Code entschieden, die vorläufige
  Auslegung steht jeweils an der Fundstelle **und** in der Fragentabelle.
- **Abweichungen von der SPEC, benannt statt stillschweigend:**
  1. `SupplierPermit.certificateDocumentRef` ist nach 3.2 **Pflicht**
     („Urkunde: Verweis auf `document`"), bleibt aber optional, solange 3.10
     nicht modelliert ist. Dasselbe gilt für `Site.worksCouncilAgreementRef`,
     `CollectiveAgreementAssignment.documentRef` und
     `RateCardItem.premiumTypeRef` (Zuschlagsart, 3.8) — alle vier sind
     benannte Skalare mit Kommentar, kein Fremdschlüssel.
  2. `SupplierOfferItem` führt die Liste `premiumRates` aus 3.5 **nicht**: sie
     verweist auf die Zuschlagsart aus 3.8.
  3. Die Nebenwirkungen aus Kapitel 4 — Benachrichtigungen, Fristenlauf,
     Audit-Eintrag (4.0, Regel 3) — sind **nicht** umgesetzt und im Code an
     ihrer Stelle als Kommentar benannt. Sie hängen an 3.12.
  4. Fußnote [1] (nur Felder ohne kaufmännische Wirkung) trägt ihre Feldliste
     als `writable`-Angabe, wirkt aber noch nicht: die Oberfläche dieser
     Arbeitseinheit legt an und liest, sie ändert nicht. Sobald ein
     Änderungspfad entsteht, ist `writableFields` dort anzuwenden.
  5. 4.6 (Lieferantenstatus) ist **nicht** als Übergangsmenge umgesetzt. Der
     Lieferant trägt seinen Status als Feld, und die Einladung prüft ihn als
     Vorbedingung; Freischalten, Sperren und Entsperren gehören zur
     Arbeitseinheit, die 4.6 umsetzt. Fußnote [5] ist vorbereitet.
- **Widerspruch, aufgefallen in 2.2:** die Zeile „Vergleichsentgelt (3.3)"
  trägt für `MA` `A L Ä X`, aber das Objekt gehört nach 3.3 dem
  **Kundenmandanten** und wird vom Entleiher gepflegt. Der Vendor Manager darf nach
  2.2 also anlegen und ändern, was 3.3 ausdrücklich dem Kunden zuweist („nur er
  kennt es"). Die Umsetzung folgt der Matrix; fachlich wäre zu klären, ob `MA`
  dort nur lesen soll.
- Die Betreuungszuordnung wirkt jetzt auch auf Vorgänge des Vendor Managers, die
  einen Kunden **betreffen** (Ausschreibung, Einladung) — sonst ließe sich die
  Einschränkung über ein Vendor-Manager-Objekt umgehen. Das ist eine Auslegung von
  2.3, Bedingung 2 und mit offener Frage 34 verwandt.
- Danach M4: Kandidat und Profilvorschlag (3.6) mit 4.2.3 und der
  Datenminimierung aus 6.4, dann der Einsatz (3.7) mit 4.3 — und erst damit
  werden `inSelection` und `filled` über die Oberfläche erreichbar. Die
  AÜG-Prüfungen aus Kapitel 5 kommen in einer eigenen Arbeitseinheit; erst sie
  machen die 254 Szenarien in `tests/aueg/` grün.
- `.claude/launch.json` ist neu und nicht in `.gitignore`: eine
  Startkonfiguration für den Entwicklungsserver. Falls sie nicht ins
  Repository gehört, gehört sie in `.gitignore`.

---

## 2026-10-20 — Entwicklungsdatenbank eingerichtet, Schema bewiesen

**Gemacht**

- **PostgreSQL 18.6 über Homebrew** installiert (`postgresql@18`) und als
  lokalen Dienst gestartet. Datenbank `vms_prototyp` angelegt, Zugriff über
  lokale Trust-Authentifizierung ohne Passwort.
- `DATABASE_URL` in der lokalen `.env` gesetzt — die Datei bleibt durch
  `.gitignore` ausgeschlossen, geprüft mit `git check-ignore`.
- **Die Lücke aus der vorigen Arbeitseinheit ist geschlossen:** Migration und
  Seed sind erstmals gegen eine echte Datenbank gelaufen.
  - `npx prisma migrate deploy` → `20261020120000_init` angewendet, ohne Fehler
  - `npx prisma db seed` → 5 Mandanten, 8 Benutzer, 8 Rollenzuweisungen,
    1 Betreuungszuordnung, 1 Vertretung
  - `npm run build` → Exit 0
  - `npm test` → 56 Tests grün
- Das Schema ist damit nicht mehr nur typgeprüft, sondern tatsächlich
  angelegt: Enum-Namen, Unique-Constraints und Fremdschlüssel halten.

**Lokale Einrichtung** (für die nächste Arbeitseinheit)

```bash
brew services start postgresql@18
export PATH="/opt/homebrew/opt/postgresql@18/bin:$PATH"
createdb vms_prototyp          # nur beim ersten Mal
npx prisma migrate deploy
npx prisma db seed
npm run dev                    # App auf http://localhost:3000
npm test                       # Unit-Tests (vitest)
```

`DATABASE_URL` muss in `.env` stehen, Form siehe `.env.example`. Den Dienst
beendet `brew services stop postgresql@18`.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Entwicklungsdatenbank | PostgreSQL über Homebrew als lokaler Dienst. Kein Docker (nicht installiert, größerer Eingriff), keine gehostete Dev-Datenbank — auch synthetische Daten sollen nicht bei einem Dritten liegen, solange das Hosting-Ziel DE/EU ist (SPEC 6.9, offene Frage 2) |
| Autostart | `brew services` startet den Dienst auch bei der Anmeldung. Das ist eine dauerhafte Änderung an der Maschine, bewusst so gewählt, damit die nächste Arbeitseinheit nicht daran scheitert |

**Offen / als Nächstes**

- **Zwei Beobachtungen am Seed**, nicht stillschweigend geändert:
  1. `ResponsibilityScope` hat **0 Zeilen** — Zuständigkeiten auf Standort- und
     Kostenstellenebene sind nicht geseedet. Passt zu **offener Frage 14**, die
     noch unbeantwortet ist; sobald sie entschieden ist, gehört ein Beispiel in
     den Seed.
  2. `AccountAssignment` hat **1 Zeile**, obwohl zwei Kunden und zwei
     Lieferanten angelegt sind. Für eine Demo der Mandantentrennung sollte der
     Vendor Manager für **beide** Kunden eine Betreuungszuordnung haben — sonst
     lässt sich 2.3 am Seed nicht zeigen.
- Die Einrichtungsschritte stehen bisher nur hier im Protokoll. Ein `README.md`
  mit dem lokalen Setup wäre der bessere Ort.
- Danach M3b: Kunden, Standorte, Lieferanten inkl. Erlaubnisnachweis und die
  Bedarfsanfrage von Anlegen bis Ausschreiben.

---

## 2026-10-20 — Projektsetup, Mandanten-, Benutzer- und Rollenmodell (M3, erste Hälfte)

**Gemacht**

- **Erster Anwendungscode des Projekts.** Next.js (App Router) mit TypeScript
  im Wurzelverzeichnis, Prisma auf PostgreSQL, Vitest für die Unit-Tests.
  Verbindungsdaten ausschließlich über `DATABASE_URL` aus `.env`;
  `.env.example` um `DATABASE_URL`-Form und `VMS_TEST_IDENTITY` ergänzt.
  `package-lock.json` liegt im Repository, `node_modules/` bleibt ignoriert.
  **Nichts committet.**

  | Bereich | Dateien |
  |---|---|
  | Projektsetup | `package.json`, `tsconfig.json`, `next.config.ts`, `vitest.config.ts` |
  | Datenmodell | `prisma/schema.prisma`, `prisma/migrations/20261020120000_init/` |
  | Rechtemodell | `lib/authz/roles.ts`, `resources.ts`, `operations.ts`, `footnotes.ts`, `matrix.ts`, `check.ts`, `grants.ts` |
  | Tests | `lib/authz/check.test.ts` (35), `lib/authz/grants.test.ts` (21) |
  | Oberfläche | `app/layout.tsx`, `app/page.tsx`, `app/actions.ts`, `app/globals.css` |
  | Identität, Hilfsmittel | `lib/prisma.ts`, `lib/identity/testIdentity.ts`, `lib/identity/loadSubject.ts`, `lib/tenants/invariants.ts` |
  | Demo-Daten | `prisma/seed.ts` |

- **Prisma-Schema zu SPEC 3.11:** `Tenant`, `User`, `RoleAssignment`,
  `ResponsibilityScope`, `AccountAssignment`, `Delegation` — jedes mit den
  Standardfeldern aus 3.0 (`id`, `tenantId` bei mandantengebundenen Objekten,
  `createdAt`/`createdById`, `updatedAt`/`updatedById`,
  `deactivatedAt`/`deactivatedById`, dazu `externalReference` aus der Notiz zu
  Frage 7). Die Mandantenzuordnung ist das Feld `tenantId` am Benutzer — 3.11
  führt dafür kein eigenes Objekt. Rollen sind das Enum `RoleCode` mit den acht
  Kürzeln aus 2.1, **keine** pflegbare Tabelle.
- **Berechtigungsmatrix 2.2 als Code**, an einer Stelle:
  `lib/authz/matrix.ts` ist `Objektzeile → Rolle → Operation → Fußnoten`.
  Alle 24 Objektzeilen aus 2.2 sind als Typ benannt, belegt sind die beiden
  Zeilen zu 3.11. Die Fußnoten `[2]`, `[7]`, `[38]` und `[45]` tragen ihren
  Wortlaut aus 2.2 **und** ein Prädikat, das gegen den Vorgang auswertet; die
  übrigen 42 kommen mit ihren Zeilen, die Struktur trägt sie unverändert.
- **Prüffunktion `checkPermission`** mit der Reihenfolge aus 2.3:
  **Mandantengrenze → Rollenrecht → Fußnoten → Zuständigkeit**. Ein Zugriff,
  den die Matrix nicht ausdrücklich nennt, wird verweigert; eine unbelegte
  Zeile verweigert alles. Die Entscheidung nennt die Begründung mit
  SPEC-Verweis, trägt den Vertretungsvermerk aus 2.4 Regel 6 und weist
  mandantenübergreifende Zugriffe als `crossTenant` aus, damit die
  Protokollpflicht aus 2.3 bedient werden kann, sobald 3.12 steht.
- **56 Unit-Tests, alle grün** (`lib/authz/*.test.ts`, nicht in `tests/aueg/`):
  je Rolle ein erlaubter und ein verweigerter Zugriff auf die Zeilen zu 3.11,
  die Mandantengrenze zwischen Kunden, zwischen Lieferanten und gegenüber dem
  Vendor Manager, die Betreuungszuordnung als Einschränkung der Querschnittssicht
  und die Vertretungsregeln aus 2.4: befristet, personenbezogen, keine Ketten,
  keine Rechteerweiterung, nicht vertretbare Rolle, vorzeitiges Ende.
- **Synthetischer Seed:** ein Vendor Manager, zwei Kunden, zwei Lieferanten, je ein
  Benutzer pro Rolle (acht), dazu eine Betreuungszuordnung (der MSP-Disponent
  betreut nur Kunde 1) und eine Vertretung (der Genehmiger wird zwölf Tage
  vertreten). Erfundene Organisationen, dieselben Namen wie in
  `tests/aueg/*.feature`; E-Mail-Adressen in der reservierten Domain
  `.example`. Keine Passwörter, keine Hashes, keine Token — der Prototyp
  modelliert keine Anmeldedaten (3.0, Festlegung 4).
- **Umschaltbare Testidentität statt Authentifizierung:** die handelnde Person
  steht in einem Cookie, Vorbelegung über `VMS_TEST_IDENTITY`. Die Startseite
  zeigt die wirksamen Rechte dieser Identität und die belegten Matrixzeilen,
  gelesen aus dem Code.
- **`tests/aueg/` unberührt.** Diese Arbeitseinheit implementiert keine
  AÜG-Regel; die 254 Szenarien sind weiterhin ohne Runner (siehe „Offen").

**Lokal starten**

```
npm install
# DATABASE_URL in .env auf eine erreichbare PostgreSQL-Datenbank setzen
npm run db:migrate     # legt das Schema an (prisma migrate dev)
npm run db:seed        # synthetische Demo-Daten
npm run dev            # http://localhost:3000
```

Ohne Datenbank startet die Anwendung trotzdem: die Startseite zeigt die
Berechtigungsmatrix und sagt, dass keine Datenbank erreichbar ist.

**Tests ausführen**

```
npm test               # Unit-Tests (Vitest), 56 Tests, ohne Datenbank
npm run typecheck      # tsc --noEmit
npm run build          # Produktionsbuild
```

Die Gherkin-Dateien in `tests/aueg/` werden von Vitest ausdrücklich nicht
eingesammelt (`vitest.config.ts`); sie brauchen einen eigenen Runner.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Rechte sind Code, nicht Daten | 3.11 sagt es ausdrücklich: die Rechte einer Rolle sind keine pflegbaren Daten. Deshalb gibt es keine Tabelle für Rolle, Operation oder Berechtigung — die acht Rollen sind ein Enum, Bezeichnung und `appliesToTenantType` stehen im Katalog in `lib/authz/roles.ts` |
| Fehlender Eintrag heißt „kein Zugriff" | Die Matrix ist ein partielles Abbild: fehlende Zeile, fehlende Rolle oder fehlende Operation verweigern. Das ist die positive Festlegung aus 2.3 im Typsystem — ein Recht entsteht nur durch einen Eintrag, nie durch eine Lücke |
| Fußnoten sind Prädikate, keine Prosa | Jede Fußnote trägt ihren Wortlaut und eine Funktion über (Operation, Benutzer, Rollenzuweisung, Vorgang). Eine Fußnote kann ein Recht nur verkleinern. `undefined` und `[]` sind verschieden: `undefined` = nicht erlaubt, `[]` = erlaubt ohne Einschränkung |
| Mandantengrenze vor allem anderen | `checkPermission` prüft sie als erstes und kennt nur eine Ausnahme: den Vendor-Manager-Mandanten, und den nur im Rahmen seiner Betreuungszuordnungen. Ein verweigerter Zugriff über die Grenze nennt `tenantBoundary`, nicht das fehlende Rollenrecht — die Begründung soll die Regel sagen, die wirklich greift |
| Vertretung kann strukturell nicht erweitern | `Grant`s entstehen ausschließlich in `lib/authz/grants.ts`. Ein Vertretungs-`Grant` übernimmt Rolle, Mandant und Zuständigkeiten unverändert aus der vertretenen Rollenzuweisung (2.4 Regel 2); eine Vertretung belebt kein abgelaufenes Recht und überschreitet keine Organisationsgrenze |
| Stichtag wird übergeben, nie „heute" | Wie in 5.0 für das Regelwerk festgelegt, nimmt `buildSubject` ein `evaluationDate`. Damit sind Vertretungszeiträume und Laufzeiten reproduzierbar prüfbar |
| Kein `status` auf den Objekten aus 3.11 | 3.0 verlangt `status` nur, „wo ein Statusmodell existiert"; 3.11 nennt für jedes Objekt dieses Kapitels „Statusmodell: keines". Aktiv/inaktiv läuft über `deactivatedAt`, die Wirksamkeit einer Vertretung über ihren Zeitraum und `revokedAt` |
| `temporaryWorker` gehört zum Lieferantenmandanten | `appliesToTenantType = supplier`. Begründung aus 2.1: ohne eigenen Zugang übernimmt der Lieferantendisponent alle Vorgänge dieser Rolle **in seinem Namen** — die Rolle sitzt also in der Lieferantenorganisation. Entfällt mit Frage 4, falls kein eigener Zugang kommt |
| Testidentität statt Authentifizierung | Umschaltbar über Cookie, Vorbelegung über `VMS_TEST_IDENTITY`. Kein Anmeldeverfahren, keine Anmeldedaten im Modell (3.0, Festlegung 4; Auftrag dieser Arbeitseinheit) |
| Vitest, Tests neben dem Code | Leichtgewichtig, TypeScript ohne Zusatzschritt, kein Browser nötig. `vitest.config.ts` sammelt nur `lib/**/*.test.ts` und schließt `tests/aueg/` ausdrücklich aus |
| Initiale Migration ohne laufende Datenbank erzeugt | `prisma migrate diff --from-empty --to-schema-datamodel` schreibt `prisma/migrations/20261020120000_init/migration.sql`. So liegt die Migration im Repository, obwohl hier keine PostgreSQL-Instanz läuft (siehe „Offen") |

**Offen**

- **Migration und Seed sind nicht gegen eine Datenbank gelaufen.** Auf dieser
  Maschine gibt es weder PostgreSQL noch Docker. Geprüft sind: `prisma
  validate`, `prisma generate`, die erzeugte Migration als SQL,
  `npx tsc --noEmit`, `next build`, die ausgelieferte Startseite (HTTP 200,
  Matrix sichtbar) und die 56 Unit-Tests. **Nicht** geprüft sind: das
  Anwenden der Migration, der schreibende Seed und die Seite mit Daten.
  Nächster Schritt dafür: PostgreSQL lokal bereitstellen (z. B.
  `brew install postgresql@17`, `brew services start postgresql@17`,
  `createdb vms_dev`), `DATABASE_URL` setzen, `npm run db:migrate` und
  `npm run db:seed`.
- **Widerspruch 2.2 ↔ 3.11 beim Statuswechsel.** Die Zeile „Benutzer,
  Rollenzuweisung, Mandantenzuordnung, Zuständigkeit" gibt `MA` ein `S` und
  `LA` ein `S[7]`, aber 3.11 sagt für jedes Objekt dieses Kapitels
  „Statusmodell: keines". Die Matrix im Code ist der SPEC treu geblieben (die
  Operation `transition` steht dort), das Schema hat kein `status`-Feld — damit
  ist das Recht derzeit ohne Gegenstand. Entweder meint `S` dort die
  Aktivierung/Deaktivierung, dann gehört das in 3.11, oder die Zelle ist zu
  streichen. **Nicht selbst entschieden.**
- **Die Betreuungszuordnung hat in 2.2 keine Zeile.** 3.11 führt
  `accountAssignment` als eigenes Objekt, die Matrix nennt es nicht. Der Code
  ordnet es der Zeile „Benutzer, Rollenzuweisung, …" zu, weil 2.1 die
  Verwaltung der Zuordnungen dem `MA` zuweist. Entweder bekommt 2.2 eine Zeile
  oder 3.11 sagt ausdrücklich, dass das Objekt die Benutzerzeile teilt.
- **Drei Verweise zeigen auf Objekte, die es noch nicht gibt** — benannt, nicht
  stillschweigend umgebogen:
  `Tenant.organizationId` (3.11: Pflicht außer beim Vendor Manager) bleibt leer und
  ohne Fremdschlüssel, die Prüfung dazu ist in
  `lib/tenants/invariants.ts` abschaltbar und steht auf „aus";
  `AccountAssignment.customerTenantId` zeigt auf den **Kundenmandanten** statt
  auf `customer` (3.1); `ResponsibilityScope.scopeRef` ist ein Skalar ohne
  Fremdschlüssel, und der Seed legt deshalb **keine** Zuständigkeit an. Mit
  3.1 und 3.2 sind alle drei auf echte Beziehungen zu ziehen.
- **`createdById` ist nullable, 3.0 verlangt es als Pflicht.** Der erste
  Mandant und der erste Benutzer entstehen mit der Einrichtung des Systems; es
  gibt dafür keinen anlegenden Benutzer. Das Feld bleibt nur für diese
  systemseitig angelegten Sätze leer. Entweder nimmt 3.0 das auf, oder die
  Einrichtung erhält einen technischen Systembenutzer.
- **`updatedAt` wird von Prisma schon beim Anlegen gesetzt**, 3.0 verlangt den
  Wert erst „ab der ersten Änderung". Entweder wird 3.0 gelockert oder das Feld
  ohne `@updatedAt` selbst gesetzt. Fachliche Wirkung hat es nur dort, wo
  „nie geändert" von „einmal geändert" unterschieden werden soll.
- **Für `AN` ist kein erlaubter Zugriff getestet**, weil beide Zeilen zu 3.11
  für den Leiharbeitnehmer `–` tragen — das ist die Festlegung aus 2.2, keine
  Lücke im Test. Der Test prüft stattdessen, dass **alle** Operationen auf
  beiden Zeilen verweigert werden. Ein erlaubter Zugriff für `AN` ist zu
  ergänzen, sobald eine Zeile mit `AN`-Zelle belegt wird (3.7, 3.8, 3.10).
- **Auslegung in Fußnote [45]:** „keine Ketten" wird nur beim **Anlegen** einer
  Vertretung geprüft. Lesen und Beenden der eigenen Vertretung bleibt dem
  Vertreter im Rahmen der vertretenen Rollenzuweisung erlaubt, weil 2.4 Regel 4
  das Bestimmen eines Untervertreters verbietet, nicht jede Handlung an einer
  Vertretung. Falls das anders gemeint ist, ändert sich ein Prädikat.
- **Drei neue offene Fragen in SPEC Kapitel 7: 33, 34 und 35** (damit 27 von 35
  offen) — Eindeutigkeit der Anmeldekennung, Reichweite der Betreuungszuordnung
  gegenüber Lieferanten, Wirkung einer Zuständigkeit auf Objekte ohne Standort
  und Kostenstelle. Alle drei sind beim Schreiben des Codes aufgefallen und
  **nicht selbst entschieden**; die Umsetzung nennt ihre vorläufige Auslegung
  an der Fundstelle im Code und in der Fragentabelle.
- **`tests/aueg/` bleibt ohne Runner.** Die 254 Szenarien sind weiterhin nicht
  ausführbar — es fehlen Step-Definitions und ein Cucumber-Runner, und die
  AÜG-Regeln selbst sind nicht Teil dieser Arbeitseinheit. Der Runner gehört
  zu dem Meilenstein, der die Regeln umsetzt (M4).
- **Installationsskripte sind in `package.json` freigegeben** (`allowScripts`
  für `prisma`, `@prisma/client`, `@prisma/engines`, `esbuild`). npm 11
  verlangt das ausdrücklich; ohne die Freigabe fehlen Prisma-Engines und die
  esbuild-Binärdatei.

## 2026-10-20 — Gherkin-Szenarien für die AÜG-Regeln (M2)

**Gemacht**

- **Vier `.feature`-Dateien in `tests/aueg/` geschrieben, 254 Szenarien**, alle
  48 Zeilen der Querschnittstabelle 4.7 belegt. Geändert wurden nur
  `tests/aueg/*.feature`, `tests/aueg/README.md`, `PROGRESS.md`,
  `MILESTONES.md` und die Fragentabelle in Kapitel 7 der SPEC. **Kein
  Anwendungscode, keine Step-Definitions, kein Runner** — das Projektsetup
  existiert noch nicht (Frage 1 ist entschieden, M3 setzt um). Nichts
  committet.

| Datei | SPEC | Prüfungen | Szenarien |
|---|---|---|---|
| `max-assignment-duration.feature` | 5.1 | P1, P2 | 64 |
| `equal-pay.feature` | 5.2 | P3, P4, P5 | 49 |
| `revolving-door-and-strike.feature` | 5.3 | P6, P7, P8, P11 | 70 |
| `permit-and-deadlines.feature` | 5.4 | P9, P10 | 71 |

- **Je Prüfpunkt mindestens zwei Szenarien** (Prüfung geht durch / Prüfung
  spricht an). Bei den 23 sperrenden Zeilen kommt ein drittes hinzu: die
  dokumentierte Übersteuerung nach 5.5.4, wo die Prüfung übersteuerbar ist
  (P1, P2, P9, P10, P11), und der **zurückgewiesene Versuch**, wo sie es nicht
  ist (P4, P6, P7, P8).
- **Die Rechenwege sind mit Zahlen hinterlegt**, nicht nur beschrieben:
  Tagebudget 546 Tage für eine lückenlose Kette ab 15.01.2026 (Fristende
  14.07.2027), Equal-Pay-Fristbudget 273 Tage (Fälligkeit 15.10.2026), die
  Verschiebung um 91 Lückentage bei einer Unterbrechung von exakt drei Monaten,
  die Vorlaufschwellen 90/30 und 60/30 als Stichtage. Jede Zahl ist aus 5.1.3
  bzw. 5.2.3 nachgerechnet.
- **Grenzfälle als eigene Szenarien**, wie in 4.7 verlangt: Tag genau auf der
  Grenze (Fristende, Equal-Pay-Fälligkeit, Rückschaufenster der Drehtür,
  `employedSince`, `validTo` der Erlaubnis), Unterbrechung exakt drei Monate
  (als Szenariogrundriss mit den drei Rechenbeispielen aus 5.1.4),
  Lieferantenwechsel mitten im Einsatz (in allen vier Dateien, weil er je Regel
  anders wirkt), rückwirkende Korrektur, gleichzeitige Einsätze mit
  überlappenden Tagen, fehlende und nur vorgeschlagene Personenidentität,
  Zeitraum ohne Tarifzuordnung, fehlendes Vergleichsentgelt und
  `wageSource = estimate`.
- **Fristablauf hat eigene Szenarien** mit der Erwartung „Status unverändert,
  Eskalation ausgelöst": die nicht entschiedene Verlängerung bleibt in
  `requested`, der nicht genehmigte Stundenjournale bleibt in `inApproval`, und
  eine AÜG-Sperre hebt sich nicht durch Zeitablauf auf.
- **Der nächtliche Lauf ist abgedeckt** (N1 bis N6), jeweils mit der
  Erwartung, dass er keinen Statuswechsel und keine Sperre erzeugt — N1 mit
  der Stufenfolge 90/30/14 Tage als Szenariogrundriss.
- **Sichtbarkeit ist Teil der Erwartung** (4.7, Regel 3): die Warnung an den
  Lieferanten nennt nur den eigenen Einsatz, nie die Historie bei anderen
  Lieferanten; der Kunde erhält den Fristenstand, nicht die Historie bei
  anderen Kunden; der Lieferant erhält den Einsatzwert des Vergleichsentgelts,
  nicht den Katalog des Standorts; die Personenidentität wird nie offengelegt.
- **Tags durchgängig vergeben:** Abschnitt (`@spec-5.1`), Prüfpunkt (`@q07`),
  Prüfung (`@p1`), Ergebnisart (`@information` / `@warnung` / `@sperre`) und
  Zweck (`@grenzfall`, `@rueckwirkend`, `@uebersteuerung`,
  `@keine-uebersteuerung`, `@nachtlauf`, `@frist-eskalation`,
  `@sichtbarkeit`, `@rechenweg`, `@nachweisfluss`), dazu die Norm.
- **`tests/aueg/README.md` um den Abschnitt „Vorhandene Dateien"** mit Tabelle
  und Tagkonvention ergänzt.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Erwartung ist immer eine Ergebnisart | Jedes Szenario nennt `Information`, `Warnung` oder `Sperre` und den Status **nach** dem Übergang — nie „nicht erlaubt". Ein Szenario, in dem die Prüfung durchgeht, erwartet eine **Information**, weil es nach 5.5.2 keinen Zustand „Prüfung nicht durchgeführt" gibt |
| Keine Step-Definitions | Die Dateien sind Spezifikation in ausführbarer Form. Ein Runner käme vor dem Projektsetup, und die Bindung an eine Technik würde die fachliche Lesbarkeit schwächen, die der Zweck dieser Dateien ist |
| Tarifwerte als Vorbedingung | `maxAssignmentDurationMonths`, `equalPayDeadlineMonths` und `industryPremiumScheme` werden **im Szenario gesetzt** (Beispielwerte, Schemata „Beispieltarif E1/E2/E3", „Beispieltarif Z1", „Beispielschema B1"). Im Erwartungsteil steht kein Tarifwert, nur gesetzliche Werte (18, 15, 9, 6, 3 Monate) |
| Synthetische Stammdaten, wiederverwendet | Dieselben erfundenen Organisationen und Personen über alle vier Dateien: „Nordwerk Metall GmbH" mit „Werk Süd" und „Werk Nord", „Nordwerk Service GmbH" im Konzern, die Lieferanten „Rheinpersonal GmbH", „Elbe Zeitarbeit GmbH" und „Saale Personal GmbH", die Kandidaten „Jana Behrens", „Tobias Krohn", „Miriam Falk" und „Lennart Voß". Keine echten Namen, keine echten Entgelte |
| Rollen ausgeschrieben | In den Szenarien stehen „der MSP-Disponent", „der Genehmiger", „der Lieferantendisponent" statt der Kürzel `MD`, `KG`, `LD` — ein Disponent oder Jurist soll das Szenario ohne die Matrix aus 2.2 lesen können. Die Kürzel bleiben der SPEC |
| „Fristende erreicht" heißt „überschritten" | Q23 und Q26 sprechen von „Fristende bereits erreicht". Gelesen wird das nach **5.1.5**: `maxDurationEndDate` ist der **letzte zulässige** Überlassungstag, ein Start oder eine Wiederaufnahme **an** diesem Tag geht durch (mit Warnung, weil das Restbudget danach null ist), erst der Folgetag ist gesperrt. Sonst widersprächen sich 5.1.5 und 4.7 |
| Q04 wirkt je Einladung | Nach 5.4.1 modelliert: der nicht gedeckte Lieferant wird nicht eingeladen, der Übergang nach `tendered` findet statt, solange eine zulässige Einladung bleibt; nur wenn **kein** Lieferant zulässig ist, bleibt die Anfrage in `approved` |
| Arbeitskampf fachlich formuliert | Anzeige und Zusicherung werden als Sachverhalt benannt („für den Standort ist eine Arbeitskampfanzeige vom … bis … erfasst"), **ohne ein Feld zu erfinden** — die Datenlücke bleibt Frage 30, die Szenarien bleiben gültig, sobald sie entschieden ist |

**Offen**

- **Zwei neue offene Fragen, 31 und 32** (damit 24 von 32 offen). Beide sind
  beim Schreiben der Szenarien als **Abweichung zwischen 4.7 und Kapitel 5**
  aufgefallen und **nicht selbst entschieden** worden:
  - **31** Sammelprüfung P10 gegen Pflichtkatalog 5.4.4: 4.7 ordnet Q21, Q42,
    Q43 und Q44 eine **Sperre** zu, der Katalog führt `qualificationCertificate`
    und `clearanceCertificate` aber als „nie Sperre"; umgekehrt bleibt Q10
    **Information**, während der Katalog einen fehlenden Qualifikationsnachweis
    als Warnung führt. Die Szenarien rechnen nach dem **Katalog**, weil 5.4.6
    für fehlende Nachweise ausdrücklich dorthin verweist, und benennen die
    Abweichung im Kommentar über dem Szenario
    (`permit-and-deadlines.feature`).
  - **32** Rangfolge in 5.2.2: bei `equalPayDeadlineMonths` über 15 **ohne**
    Branchenzuschlagsschema treffen Fall 5 (9 Monate) und Fall 6 (15 Monate)
    beide zu, eine Rangfolge nennt die Tabelle nicht. Diese Kombination ist in
    `equal-pay.feature` **ausgelassen**; geprüft werden nur die eindeutigen
    Fälle 1 bis 5 und die Begrenzung auf 15 mit Schema.
- **Dokumentarische Unschärfe in 3.6, keine Fachfrage:** das Feld
  `previousEmploymentDeclaration` ist dort „optional; vor dem Übergang des
  Einsatzes nach `planned` erforderlich", während 5.3.1 und Q12 die Sperre
  schon bei der **Zusage** des Profilvorschlags setzen. Die Szenarien folgen
  5.3.1 (Sperre bei Q12 und Q15); die Klammerbemerkung in 3.6 sollte beim
  nächsten Durchgang durch Kapitel 3 nachgezogen werden.
- **Kein Runner, keine Step-Definitions** — bis zum Projektsetup (M3) sind alle
  Szenarien formal „rot" im Sinne von „nicht ausgeführt". Dass sie ausführbar
  werden, ist ein Punkt von M3, nicht von M2.
- **Noch nicht abgeleitet:** die Zeilen des nächtlichen Laufs sind abgedeckt,
  die Prüfungen bei der **Speicherung** (5.5.1 b) nur dort, wo eine
  rückwirkende Änderung sie auslöst. Ein eigener Satz Szenarien „Speichern
  sperrt nie" je Feld ist bewusst nicht entstanden — die Regel ist in drei
  Szenarien belegt, eine Vervollständigung gehört zu M4.
- **Kapitel 6 (Datenschutz) ist weiter Gliederung**; Löschfristen und
  Aufbewahrung berühren die Aufzeichnungspflichten aus 5.4.7 (Frage 22).

## 2026-10-20 — SPEC Kapitel 5: AÜG-Regeln (M2)

**Gemacht**

- **Kapitel 5 vollständig ausgearbeitet**, 5.0 bis 5.5, rund 1.500 Zeilen. Die
  Gliederungspunkte mit `TODO` sind ersetzt; in Kapitel 5 steht kein `TODO`
  mehr. Nur `SPEC.md`, `PROGRESS.md` und `MILESTONES.md` geändert, nichts
  committet. Kein Anwendungscode, **keine Testdateien** — `tests/aueg/` ist
  unberührt, die Szenarien sind der nächste Schritt.
- **Neuer Abschnitt 5.0 „Konventionen für alle Regeln"** (analog 3.0 und 4.0):
  Lesart, Stichtag und Prüfzeitraum je Prüfanlass als Tabelle,
  Fristenarithmetik nach §§ 187 Abs. 2, 188 Abs. 2 und 3 BGB, die
  **Überlassungskette** als gemeinsame Rechengrundlage von 5.1 und 5.2, der
  Grundsatz für fehlende Daten, die Festwerte des Regelwerks und eine Liste
  dessen, was das Kapitel nicht tut.
- **5.1 Höchstüberlassungsdauer** (P1, P2): Rangfolge der Grenze
  (Standort → Kunde → Regelgrenze 18 Monate, Verleiherseite ausdrücklich
  irrelevant), siebenschrittige Berechnungsvorschrift mit Eingangsdaten E1–E7,
  Tagebudget und Ableitung von `maxDurationEndDate`, die Drei-Monats-Regel in
  einer Formel mit drei Rechenbeispielen, zwölf Grenzfälle, Schwellen und
  Eskalation, Rechtsfolge nach §§ 9, 10, 16 AÜG, sieben Fälle fehlender Daten.
- **5.2 Equal Pay** (P3, P4, P5): sechs Datenlagen für die Frist, darunter die
  wichtigste — **ohne Verleihertarif gilt Equal Pay ab dem ersten
  Überlassungstag**, nicht nach neun Monaten. Berechnung von `equalPayDueDate`,
  Verwendbarkeitsprüfung des Vergleichsentgelts samt `estimate`-Behandlung,
  Stufenbestimmung des Branchenzuschlags ohne eine einzige Tarifzahl, elf
  Grenzfälle.
- **5.3 Drehtür, Arbeitskampf, Kennzeichnung** (P6, P7, P8, P11): Herkunft und
  Form der Erklärung zur Vorbeschäftigung festgelegt (3.6 verwies hierher), die
  fünf Prüfkriterien K1–K5 der Konkretisierung, der Prüfzeitpunkt für P11
  festgelegt (3.6 verwies hierher), Abgrenzung zu Werk- und Dienstvertrag.
- **5.4 Erlaubnis und Nachweise** (P9, P10): tagesgenaue Deckungsprüfung über
  die historisierten Erlaubnissätze, die **zwei Entscheidungen, die 4.6 offen
  gelassen hatte**, der **Nachweisfluss des Dokuments** (3.10 und 4.0 verwiesen
  hierher), der Pflichtkatalog um Prüfzeitpunkt, Fristen und Ablaufbehandlung je
  Art erweitert, Aufzeichnungspflichten nach §§ 7, 17 AÜG.
- **5.5 Regelwerk-Mechanik**: drei Prüfanlässe (Statusübergang, Speicherung,
  nächtlicher Lauf mit den Zeilen N1–N6), die drei Ergebnisarten bestätigt und
  um sechs Festlegungen ergänzt, Stichtagslogik und sieben Regeln R1–R7 für
  rückwirkende Änderungen, die Übersteuerung mit sechs Invarianten und einer
  Übersteuerbarkeitstabelle je Prüfung.
- **Die Spalte „Ergebnisart" in 4.7 ist entschieden** (M2-Punkt): alle 44 Zeilen
  durchgegangen, **38 bestätigt mit Begründung, 6 geändert, 4 neu**. 4.7 ist
  nachgezogen — Spaltenname ohne „Vorschlag", geänderte Zeilen mit Vermerk
  *(geändert, 5.5.5)*, Q45–Q48 ergänzt.
- **Kapitel 4 nachgezogen**, wo 5.5 etwas ändert: 4.0 (Nachweis-Vorlauf,
  Statusmodell des Dokuments), 4.2.3 und seine Prüfungstabelle, 4.3.1
  (Vorbedingungen von → `planned` und `planned` → `active`,
  `interrupted` → `active`, Beendigung aus Rechtsgründen), 4.3 Prüfungstabelle,
  4.4 (Journalgenehmigung), 4.6 (automatische Sperre, laufende Einsätze), 4.7
  (Szenarienregel 1, Abschlussabsatz).
- **Kapitel 3 nachgezogen**, wo es auf Kapitel 5 verwies: 3.2 (`supplierPermit`
  Statusmodell), 3.6 (`previousEmploymentDeclaration`), 3.7 (Unterbrechung),
  3.10 (Statusmodell des Dokuments). **Kein Feld hinzugefügt** — Kapitel 3
  bleibt führend.
- **Glossar 1.5 um 23 Einträge** ergänzt (Rechen- und Prüfbegriffe), in dieselbe
  Tabelle. Der TODO-Marker an 1.5 ist auf „TODO (Kapitel 6)" reduziert.
- **Kapitel 7 um die Fragen 26 bis 30** ergänzt, davon drei als „juristisch zu
  prüfen" gekennzeichnet. Die Tabelle war zwischen Zeile 24 und 25 in zwei
  Tabellen zerfallen — zusammengeführt. Status von Frage 10 um den Hinweis
  erweitert, dass 5.5.4 jede Antwort verträgt.
- **Kopfzeile der SPEC** von „Status: Gliederung" auf „Status: in Arbeit" mit
  Angabe der ausgearbeiteten Kapitel umgestellt — die alte Aussage war mit
  4.800 Zeilen nicht mehr richtig.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Zählgröße | **Überlassungstage, nicht Monate.** Die Monatsgrenze wird nach BGB-Fristenarithmetik in ein **Tagebudget** ab Kettenbeginn umgerechnet; gezählt werden Kalendertage. Keine Umrechnung Monat → 30 Tage, keine Rundung |
| Gemeinsame Rechengrundlage | 5.1 und 5.2 rechnen auf **derselben Überlassungskette** — § 8 Abs. 4 Satz 4 wiederholt die Drei-Monats-Regel des § 1 Abs. 1b Satz 2. Das ist die Struktur des Gesetzes und hält die Szenarien konsistent |
| Lückentage | Verbrauchen **Kalenderzeit, aber kein Fristbudget**: `maxDurationEndDate` und `equalPayDueDate` verschieben sich um die Lückentage nach hinten. Additive Lesart; die kalendarische wäre strenger → **Frage 26**, juristisch zu prüfen |
| Exakt drei Monate | **Kein Reset.** „Nicht mehr als drei Monate" schließt den Grenzfall ein; Formel und drei Rechenbeispiele stehen in 5.1.4 |
| Welche Tarifseite gilt | **5.1 liest die Entleiherseite** (Standort, dann Kunde) — die Öffnungsklausel des § 1 Abs. 1b ist eine Regelung der Einsatzbranche. **5.2 liest die Verleiherseite** — die Abweichung vom Gleichstellungsgrundsatz ist eine Regelung des Zeitarbeitstarifs |
| Ohne Verleihertarif | **Equal Pay ab dem ersten Überlassungstag**, nicht nach neun Monaten. Die Frist setzt den Tarifvertrag voraus (§ 8 Abs. 2, 4 AÜG). Die Regelfrist 9 gilt nur, wenn eine Zuordnung besteht und keinen abweichenden Wert nennt |
| Gesetzliche Schranken | 15 Monate (§ 8 Abs. 4 Satz 2) und die Bindung der Verlängerung über 9 Monate an ein Branchenzuschlagsschema sind **Gesetzeswerte** und werden erzwungen: ein höherer oder unzulässig konfigurierter Wert wird begrenzt und erzeugt eine Warnung an `MA` |
| Fehlende Daten | **Eine fehlende Rechengrundlage wirkt wie ein Treffer, nicht wie ein Freibrief.** Einzige Ausnahme: eine fehlende Arbeitskampfanzeige (sonst wäre jeder Einsatzstart gesperrt) — die Ausnahme ist benannt und begründet |
| Fehlende Tarifzuordnung | Der einzige Fall mit definiertem Ersatzwert, weil das Gesetz ihn liefert: 18 Monate (5.1), bzw. Equal Pay ab Tag eins (5.2). Immer mit Information, damit eine vergessene Zuordnung nicht als Entscheidung durchgeht |
| Lieferantenwechsel | Ein Einsatz gehört zu genau einem Lieferanten — ein Wechsel ist `terminatedEarly` plus **neuer** Einsatz. Die Kette läuft über beide (§ 1 Abs. 1b Satz 2: „denselben oder einen anderen Verleiher"), die Equal-Pay-Frist kann sich ändern, weil sie vom Verleihertarif kommt |
| Kriterium für Sperren | **Eine Sperre ist nur dort richtig, wo ein Weg offensteht, sie rechtmäßig aufzulösen.** Dieses eine Kriterium trägt alle sechs Änderungen in 4.7 |
| Drehtürklausel (Q12, Q15) | **Von Sperre auf Warnung.** § 8 Abs. 3 AÜG untersagt die Überlassung nicht — er nimmt die tarifliche Abweichung. Rechtsfolge ist Equal Pay ab dem ersten Tag. **Sperre bleibt nur bei fehlender Erklärung**, weil dann die Tatsachengrundlage fehlt |
| Arbeitsverhältnis (Q13, Q17) | **Von Sperre auf Warnung.** Es muss am ersten Überlassungstag bestehen, nicht bei der Zusage oder Einsatzplanung — ein Kandidat als `applicant` ist der Regelfall der Branche. Die Sperre wandert in die neue Zeile **Q47** (Einsatzstart) |
| Wiederaufnahme (Q26) | **Von Warnung auf Sperre**, wenn das Fristende erreicht ist. `interrupted` → `active` ist ein Überlassungsbeginn wie `planned` → `active`, und dort sperrt Q23 — eine Warnung wäre ein Widerspruch im selben Statusmodell |
| Journalgenehmigung (Q35) | **Von Sperre auf Warnung mit Pflicht-Eskalation.** Die Zeiten sind erbracht; die Sperre verhindert keine Überlassung, sondern nur die Abrechnung geleisteter Arbeit, belastet Leiharbeitnehmer und Lieferant für einen Fehler des Vendor Managers und erzeugt ein hängendes Journal (Frage 24) |
| Vergleichsentgelt (Q36) | **Sperre bestätigt**, aber präzisiert: nur bei **keinem verwendbaren** Eintrag. `wageSource = estimate` lässt den Übergang zu und warnt (3.3). Unterschied zu Q35: hier steht ein zumutbarer Weg offen, und ihn zu gehen ist die Pflicht des Entleihers |
| Vier neue Zeilen | **Q45, Q46** (Kennzeichnung und Konkretisierung am Einsatz und am Einsatzstart — die schärfste Rechtsfolge des AÜG war in 4.7 nur an der Bedarfsanfrage geprüft), **Q47** (Arbeitsverhältnis am Einsatzstart), **Q48** (Vergleichsentgelt, wenn Equal Pay ab Tag eins geschuldet ist). Keine Zeile entfernt, keine umbenannt |
| Erlaubnis sperrt nicht automatisch (4.6, Frage a) | **Nein, kein automatischer Übergang nach `blocked`.** Die Wirkung tritt ohne Statuswechsel über P9 ein; der nächtliche Lauf eskaliert mit dem Vorschlag zu sperren, den Übergang vollzieht ein Mensch mit `blockReason`. Ein Systemübergang würde die Pflichtbegründung und das Vier-Augen-Prinzip aus [5] unterlaufen |
| Laufender Einsatz bei Erlöschen (4.6, Frage b) | **Das System beendet ihn nicht.** Einsatzstart und Verlängerung sind gesperrt, der laufende Einsatz erzeugt eine tägliche Warnung mit Pflicht-Eskalation, der Übergang `terminatedEarly` aus Rechtsgründen steht bereit. Die Rechtsfolge hängt vom Erlöschensgrund ab → **Frage 29** |
| Sperre je Einladung | Q04 wirkt **je Lieferant**: ein gesperrter Lieferant wird nicht eingeladen, die Ausschreibung findet statt, solange eine zulässige Einladung bleibt. Nur wenn kein Lieferant zulässig ist, ist der Übergang gesperrt |
| Prüfung sperrt nie das Speichern | Gesperrt werden **Handlungen** (Statusübergänge), nicht **Feststellungen**. Eine Korrektur der Wahrheit darf nicht daran scheitern, dass die Wahrheit unbequem ist |
| Rückwirkende Änderungen | Neuberechnung ja, Rückbau von Übergängen nein. Ein Verstoß in der Vergangenheit wird **festgestellt und eskaliert**, nicht gesperrt — es gibt nichts mehr zu sperren. Genehmigte Journale und freigegebene Belege werden nicht entwertet |
| Übersteuerung (Frage 10) | **Dreiteiliger Grundsatz:** die Angabe ist nachweislich unrichtig, die Berichtigung nicht rechtzeitig möglich, **und** die Überlassung wäre nach richtiger Datenlage zulässig. Fehlt das Dritte, ist die Sperre nicht übersteuerbar. Eine Übersteuerung korrigiert eine falsche Datenlage, sie erlaubt keine rechtswidrige Überlassung. P4, P6, P7 und P8 sind **nicht** übersteuerbar |
| Vorlauffristen | **Festwerte des Regelwerks**, nicht je Kunde konfigurierbar und keine Tarifwerte: sie beschreiben, wie früh gewarnt wird, nicht was rechtlich gilt. Sie stehen in 5.0 und 5.4.4, nicht in `processDeadlineConfig` |
| Grenze der Prüfbarkeit | Ausdrücklich benannt statt stillschweigend überspielt: das System kann nicht feststellen, ob Equal Pay **gezahlt** wurde (kein Entgelt im Modell → **Frage 28**), ob eine Tätigkeitsbeschreibung die Wirklichkeit trifft, ob eine Überlassung verdeckt läuft, oder ob eine Erlaubnis widerrufen wurde, ohne dass es jemand einträgt |

**Offen**

- **Fünf neue offene Fragen, 26 bis 30** (damit 22 von 30 offen):
  - **26** *(juristisch)* Zählen Unterbrechungen bis drei Monate als
    Überlassungsdauer mit? 5.1.3 und 5.2.3 rechnen additiv; bei anderer Antwort
    ändert sich nur je ein Rechenschritt.
  - **27** *(juristisch)* Welche Grenze gilt, wenn sich der Monatswert während
    einer laufenden Kette ändert? Heute: Wert am Stichtag.
  - **28** Soll der Verleiher das tatsächliche Entgelt melden, damit Equal Pay
    prüfbar wird? Betrifft 5.2, 6.3, 6.4.
  - **29** *(juristisch)* Rechtsfolge des Erlöschens der Erlaubnis für laufende
    Überlassungen (Abwicklungszeitraum, Erlöschensgrund) und wer die Beendigung
    entscheidet.
  - **30** Wie wird ein Arbeitskampf erfasst, und wer gibt die Zusicherung nach
    § 11 Abs. 5 Satz 2 AÜG ab?
- **Widerspruch zu Kapitel 3, nicht stillschweigend aufgelöst: 3.1 führt kein
  Feld für die Arbeitskampfanzeige** und 3.7 kein Objekt für die Zusicherung,
  obwohl 4.7 sie in Q05 und Q22 voraussetzt. 5.3.2 beschreibt die benötigten
  Angaben, **erfindet aber kein Feld** und nennt den Behelf (`document` mit
  `documentCategory = other`). Der Feldsatz gehört nach 3.1 bzw. 3.7 und ist mit
  **Frage 30** zu entscheiden. Dies ist die einzige echte Datenlücke, die
  Kapitel 5 gefunden hat.
- **Spannung zu 3.12:** Die Übersteuerung wird heute nur als Audit-Eintrag mit
  `reason` geführt. Braucht sie ein eigenes Objekt mit Antrag, Entscheidung und
  Nachfrist, entscheidet die Antwort auf **Frage 10**; 5.5.4 hält die Stelle
  offen und nennt, was sich dann in Kapitel 2 und 3 ändert.
- **Frage 24 ist entschärft, nicht gelöst:** mit der Änderung von Q35 entfällt
  ein Anlass für hängende Stundenjournale (eine AÜG-Sperre an der
  Journalgenehmigung), der Grundkonflikt zwischen Periodenschluss und
  unentschiedenen Journalen bleibt.
- **Als Nächstes: die Szenarien in `tests/aueg/`** — 48 Zeilen aus 4.7, sechs
  Zeilen N1–N6 aus 5.5.1 und die Grenzfalltabellen aus 5.1.5, 5.2.6, 5.3 und
  5.4.5. Je Zeile mindestens zwei Szenarien, bei übersteuerbaren Sperren ein
  drittes, bei nicht übersteuerbaren ein Szenario, das den Versuch zurückweist.
  Erst danach Anwendungscode.
- **Nicht angefasst**, weil nicht Auftrag dieser Arbeitseinheit: die weiter
  fehlenden Statusmodelle für Rahmenvertrag und Preisliste (3.3, 4.0) und
  Kapitel 1 und 6.
- Noch offen: 2, 4, 5, 7–14, 16, 17, 21, 22, 24–30.

---

## 2026-10-20 — Fragen 15, 18, 19, 20 entschieden (M2-Vorbereitung)

**Gemacht**

- Die vier Fragen, die Kapitel 5 blockierten, sind entschieden und an allen
  betroffenen Stellen eingearbeitet. Mit der neuen Frage 25 sind jetzt 17 von
  25 Fragen offen.
- **Neues Objekt `comparableWageEntry` in 3.3** (Frage 15): Vergleichsentgelt
  je Tätigkeit und Standort, mit Gültigkeitszeitraum und Herkunftsangabe
  (`wageSource`). Dazu eine neue Matrixzeile „Vergleichsentgelt (3.3)" und die
  Umstellung von `comparableWage` in 3.7 auf „erbt aus dem Standorteintrag,
  begründet übersteuerbar". Die Kapitelüberschrift 3.3 ist erweitert.
- **3.6 Personenidentität** (Frage 18): Merkmalssatz abschließend festgelegt,
  Verfahren in vier Punkten beschrieben (Vorschlag statt Verknüpfung, manuelle
  Bestätigung, enge Zweckbindung, Unsichtbarkeit für Kunden und Lieferanten).
  `workerIdentityRef` am Einsatz ist von optional auf „Pflicht ab `planned`"
  gezogen; die Abhängigkeitsnotiz in 4.2 ist durch eine Präzisierung ersetzt.
- **3.10 Pflichtkatalog** (Frage 20): Tabelle mit sechs Nachweisarten und
  gestufter Wirkung; `mandatory` und `blocking` sind jetzt **abgeleitete**
  Felder, die dem Katalog in 5.4 folgen und nicht am Dokument gesetzt werden.
  Die acht `(offene Frage 20)`-Marken in 4.3, 4.6 und 4.7 sind entfernt, weil
  die Ergebnisarten damit verbindlich sind.
- **5.1, 5.2 und 5.4**: die betroffenen Gliederungspunkte tragen jetzt die
  Festlegung und nur noch den Rest als TODO.
- Glossar um fünf Einträge ergänzt.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Vergleichsentgelt (Frage 15) | **Je Tätigkeit am Standort**, gepflegt vom Entleiher (`KE`), mit Herkunftsangabe. Der Einsatz erbt den Wert und kann ihn begründet übersteuern. `wageSource = estimate` ist eine Warnung, kein Nachweis |
| Sichtbarkeit des Entgeltgefüges | Der Katalog ist für **Lieferantenrollen nicht sichtbar** — der Verleiher erhält den Wert nur für den konkreten Einsatz über `comparableWage` (3.7), nicht das Entgeltgefüge des Entleihers insgesamt |
| Personenidentität (Frage 18) | **Wird geführt.** Abgleich ausschließlich über Name, Geburtsdatum, Geburtsort — keine Sozialversicherungs-, Steuer- oder Ausweisnummern |
| Maschineller Treffer ist keine Identität | Ein nur vorgeschlagener, nicht bestätigter Treffer löst **keine** AÜG-Prüfung aus; bis zur Bestätigung zählt der Kandidatensatz als eigene Person |
| Gleichzeitige Einsätze (Frage 19) | **Zulässig.** Gezählt werden Kalendertage der Überlassung an denselben Entleiher über die Personenidentität; überlappende Tage zählen genau einmal. Keine Stundenzählung, keine Summierung je Einsatz |
| Pflichtnachweise (Frage 20) | **Fester Katalog, gestufte Wirkung.** Sperre: AÜG-Erlaubnis, Arbeitserlaubnis, Unterweisung am Standort. Warnung: Qualifikationsnachweis, Unbedenklichkeitsbescheinigung. Information: sonstige. Kein kundenindividueller Katalog im Prototyp |
| Rechtliches wird nicht mitentschieden | Die fachliche Entscheidung zu Frage 18 steht, die datenschutzrechtliche Absicherung ist als **Frage 25** ausdrücklich offen und als juristisch zu prüfen gekennzeichnet — nicht implizit mit abgehakt |

**Offen / als Nächstes**

- **Neue offene Frage 25:** Rechtsgrundlage der Personenidentität —
  Verantwortlichkeit im MSP-Modell, Rechtsgrundlage nach Art. 6 DSGVO,
  Informationspflicht gegenüber dem Leiharbeitnehmer, Löschfrist. Betrifft
  3.6, 6.1, 6.3, 6.5 und braucht juristische Prüfung.
- Kapitel 5 ist jetzt ausarbeitbar: 5.1, 5.2 und 5.4 haben ihre
  Datengrundlage, 5.3 hängt an keiner offenen Frage mehr, 5.5 braucht noch
  Frage 10 (Genehmigung von Ausnahmen).
- Danach M2: die Gherkin-Szenarien aus der 44-zeiligen Tabelle in 4.7
  ableiten.
- Noch offen: 2, 4, 5, 7–14, 16, 17, 21, 22, 24, 25.

---

## 2026-10-20 — Blocker entschieden, fünf Widersprüche aufgelöst (M1)

**Gemacht**

- **Vier offene Fragen entschieden** (1, 3, 6, 23) und die Entscheidungen an
  allen betroffenen Stellen eingearbeitet, nicht nur in Kapitel 7. Damit sind
  20 der 24 Fragen noch offen.
- **Die fünf Widersprüche aus der Kapitel-4-Übergabe sind erledigt:**
  1. *2.2 ↔ 3.5 (Absage einer Einladung)* — `LD` erhält in der Matrix
     `S[46]`: ein eng begrenztes Statusrecht auf die **eigene** Einladung.
     Neue Fußnote [46]; der Hinweis in 4.2.1 und die Übergangszeile
     `invited`/`viewed` → `declined` sind nachgezogen.
  2. *3.4 ohne Feld für den Rückweisungsgrund* — neues Feld
     `rejectionReason` in 3.4, Pflicht bei Rückweisung und für den
     Bedarfsträger sichtbar. Der Audit-Eintrag entsteht zusätzlich, ersetzt
     das Feld nicht.
  3. *3.6 `submittedAt` als unbedingte Pflicht* — korrigiert auf „Pflicht ab
     Status eingereicht", mit Verweis auf `X[21]`.
  4. *2.2 ↔ Rechnungseingang* — entfällt mit der Entscheidung für das
     Gutschriftverfahren; die Matrix bleibt unverändert, Fußnote [32]
     begründet jetzt, **warum** die Zeile kein `A` trägt.
  5. *3.7 ohne eigenen Beendigungsvorgang* — bleibt bewusst asymmetrisch zur
     Verlängerung; die Begründung steht jetzt als Hinweis in 3.7 statt nur im
     Protokoll.
- `CLAUDE.md`: Abschnitt Tech-Stack von „noch nicht entschieden" auf die
  getroffene Wahl umgestellt, mit zwei Leitsätzen für die Umsetzung
  (Statusübergänge typisiert, Tarifwerte als Konfiguration).
- `MILESTONES.md`: die beiden Blocker unter M1 auf ✅.
- Kein Anwendungscode.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Tech-Stack (Frage 1) | Next.js (App Router) mit TypeScript, PostgreSQL über Prisma. Kürzester Weg zu M3/M4; die Statusmodelle aus Kapitel 4 werden als typisierte Übergänge abgebildet |
| Tarifwerk (Frage 3) | **Konfiguration, nicht verdrahtet.** Fristen, Abweichungen und Zuschlagsstufen sind Daten an der Tarifzuordnung (3.3); Kapitel 5 spezifiziert nur die Mechanik. Ein konkretes Tarifwerk wird als erste Belegung angelegt, die Szenarien in `tests/aueg/` prüfen gegen eine synthetische Beispielbelegung |
| Abrechnung (Frage 6) | **Gutschriftverfahren.** Der Vendor Manager erstellt `supplierCreditNote`, der Lieferant bestätigt oder beanstandet. Der Rechnungseingang bleibt als Variante „Einkauf B" in 4.5 dokumentiert, wird im Prototyp aber nicht umgesetzt |
| Absage einer Einladung (Frage 23) | `LD` sagt selbst ab, analog [20] auf den eigenen Vorgang begrenzt. Annahme, Fristverlängerung und Ausschreibungsfortschritt bleiben beim Vendor Manager |
| Dokumentierte, nicht umgesetzte Varianten | Werden **nicht** aus der SPEC entfernt, sondern als solche gekennzeichnet — so bleibt nachvollziehbar, was bewusst weggelassen wurde und was es kosten würde, es nachzuziehen |

**Offen / als Nächstes**

- Noch offen: Fragen 2, 4, 5, 7–22, 24 (20 Stück). Für M2 blockierend sind vor
  allem **18** (Personenidentität über Lieferanten hinweg — ohne sie keine
  Zählung nach 5.1), **15** (Vergleichsentgelt für Equal Pay) und **20**
  (Pflichtnachweise und ihre Sperrwirkung).
- Kapitel 5 (AÜG-Regeln) ist jetzt nicht mehr durch die Tarifvertragsfrage
  blockiert und kann ausgearbeitet werden — 5.1 und 5.2 brauchen aber die
  Antworten auf 15, 18 und 19.
- Mit der Stack-Entscheidung ist M3 entsperrt: Projektsetup, Mandanten- und
  Rollenmodell, danach die klickbare Demo.
- Statusmodelle, die weiter fehlen (aus der Kapitel-4-Übergabe): Rahmenvertrag
  und Preisliste (3.3), Dokument/Nachweis (3.10, gehört nach 5.4), Kunde /
  Standort / Kostenstelle (3.1, nur aktiv/inaktiv).

---

## 2026-10-20 — SPEC Kapitel 4: Statusmodelle (M1)

**Gemacht**

- Kapitel 4 in `SPEC.md` vollständig ausgearbeitet, TODO-Marker der
  Unterpunkte 4.1–4.7 entfernt:
  - **4.0** (neu): Konventionen für alle Statusmodelle — zehn Regeln (nur
    genannte Übergänge, dreifach bedingte Berechtigung, Protokollpflicht, kein
    genehmigender Übergang durch Fristablauf, Sperren sind keine Zustände,
    Vier-Augen, keine Vendor-Manager-Entscheidung anstelle des Kunden,
    Sichtbarkeit von Benachrichtigungen, Endgültigkeit von Endzuständen,
    Systemübergänge), die Namenskonvention der Statusbezeichner, die Tabelle
    der **Prozessfristen** mit Vorbelegungen (2.4 Regel 5 verlangt sie hier)
    und die Liste der Statusmodelle, die dieses Kapitel **nicht** führt
  - **4.1–4.6**: je Modell eine Zustandstabelle (deutscher Begriff, englischer
    Bezeichner, fachliche Bedeutung), eine Übergangstabelle (Von, Nach,
    auslösende Rolle mit Fußnotenbezug auf 2.2, Vorbedingungen,
    Nebenwirkungen: Benachrichtigung, Sperre, Protokolleintrag, Fristenlauf),
    die Endzustände, eine ausdrückliche Liste der Übergänge, die es **nicht**
    gibt, ein `stateDiagram-v2` und die ausgelösten AÜG-Prüfungen
  - **4.7**: Querschnitt — elf benannte Prüfungen P1–P11 mit englischem
    Bezeichner, die drei Ergebnisarten mit ihrer Wirkung im Statusmodell, eine
    Tabelle über 44 Zeilen (Q01–Q44) Statusübergang → Prüfung → Prüfgegenstand
    → Ergebnisart und ein Ableitungsmuster für die Gherkin-Szenarien
- Zehn Statusmodelle statt der sechs aus der Gliederung: 4.2 und 4.3 und 4.5
  enthalten je zwei bzw. drei Modelle, weil Einladung, Angebot und
  Profilvorschlag (4.2), Einsatz und Verlängerung (4.3) sowie
  Abrechnungsperiode und Abrechnungsbeleg (4.5) **verschiedene** Objekte mit
  eigenem Lebenszyklus sind (Kapitel 3). Zwei der sieben von Kapitel 3
  gemeldeten Lücken sind damit geschlossen (Einladung, Abrechnungsperiode).
- Glossar 1.5 um 67 Status-, Übergangs- und Prüfbegriffe auf **165 Einträge**
  ergänzt — in **dieselbe** Tabelle. Statuswerte stehen einmal mit allen
  Modellen, in denen sie vorkommen, nicht je Modell erneut. Der TODO-Marker an 1.5 ist auf
  „TODO (Kapitel 5–6)" reduziert.
- `MILESTONES.md`: „SPEC Kapitel 4.1–4.3 (Statusmodelle des Kernprozesses)
  ausgearbeitet" unter M1 auf ✅
- Kein Anwendungscode, keine Testdateien, keine neuen Verzeichnisse — nur
  `SPEC.md`, `MILESTONES.md`, `PROGRESS.md`. Nichts committet.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Aufgabenteilung 2.2 ↔ 4 | Die Matrix sagt, *wer überhaupt* einen Status wechseln darf (`S`); Kapitel 4 sagt, *welchen Übergang wann*. Kapitel 4 darf einschränken, nie erweitern |
| Geschlossene Übergangsmenge | Was nicht in Kapitel 4 steht, ist unzulässig. Jedes Modell nennt deshalb ausdrücklich die Übergänge, die es **nicht** gibt — das ist der prüfbare Teil |
| Fristablauf | Zeitgesteuerte Übergänge gibt es nur, wo sie **entziehen** (`expired` bei Bedarfsanfrage, Einladung, Angebot). Kein `approved`, `confirmed`, `active` oder `completed` durch Zeitablauf (2.4 Regel 1) |
| Sperren sind keine Zustände | Ein Prüfergebnis „Sperre" verhindert den Übergang; der Vorgang bleibt stehen. Einzige Ausnahme ist `blocked` beim Lieferanten — das beschreibt die Organisation, nicht ein Prüfergebnis |
| Prozessfristen | Vorbelegungen in 4.0, je Kunde über `processDeadlineConfig` konfigurierbar, ohne rechtliche Wirkung. AÜG-Fristen bleiben ausschließlich in Kapitel 5 |
| Statusbezeichner | modellübergreifend einheitlich: gleiche Bedeutung, gleicher Bezeichner. Deshalb `filled` für die besetzte Anfrage und `completed` für den beendeten Einsatz |
| „Eingereicht" als eigener Zustand (4.1) | Die Gliederung kannte nur Entwurf → freigegeben. Fußnoten [12] und [13] trennen Einreichen (`KB`) und Freigeben (`KG`); ohne `submitted` gäbe es den Eskalationsanlass aus 2.4 nicht |
| Teilbesetzung | kein eigener Zustand: bei `headcount > 1` bleibt die Anfrage in `inSelection`, bis die letzte Stelle besetzt ist |
| `filled` ist Endzustand | Eine Nachbesetzung nach vorzeitiger Beendigung ist eine **neue** Bedarfsanfrage, keine Wiederöffnung — sonst verliert die Historie den Bezug zwischen Anfrage, Angebot und Einsatz |
| „verlängert" ist **kein** Zustand des Einsatzes | Eine wirksame Verlängerung verschiebt `plannedEndDate` und lässt den Einsatz in `active`. Der Vorgang hat seinen eigenen Lebenszyklus (4.3.2) — sonst würden Zeiterfassung und Fristenlauf für einen Verwaltungsakt unterbrochen |
| Antrag auf Beendigung ist **kein** Zustand | Ein offener Antrag ändert nichts; erst die Wirksamkeit führt nach `terminatedEarly` (2.4 Regel 1) |
| Rücknahme vor Beginn | wird als `terminatedEarly` geführt, nicht als eigener Zustand — so bleibt die Pflichtbegründung erhalten und erkennbar, dass keine Arbeitsleistung erbracht wurde |
| Genehmigung nach [26] | Verlängerung: **immer** durch `KG`, unabhängig vom Antragsteller (Kostenwirkung). Vorzeitige Beendigung: durch `KG` nur bei Antrag der Kundenseite; auf Antrag des Lieferanten keine Genehmigung, nur Unterrichtung — der Verleiher entscheidet über den Einsatz seines Arbeitnehmers |
| Stundenjournal und offene Frage 5 | Die Stufenzahl steht in den Daten (`timesheetApproval`), nicht im Statusmodell. `inApproval` trägt eine wie fünf Stufen; mit der Antwort ändert sich nur `assignedRoleCode` |
| Keine Zeitfreigabe durch den Vendor Manager | `MD` darf erfassen und korrigieren ([27], [28]), aber keine Freigabestufe entscheiden — die Zeitfreigabe ist eine Kundenentscheidung |
| Korrektur genehmigter Zeiten | ausschließlich über eine Korrekturfassung, die den vollen Zyklus durchläuft; erst ihre Genehmigung setzt das alte Journal auf `corrected`. Die Regel „ein Journal je Einsatz und Periode" (3.13) meint den jeweils **gültigen** Journals |
| „Offen" gehört zur Periode, nicht zum Beleg | Die Gliederung nannte „offen → erstellt" als Belegzustände. `open` ist der Zustand der Abrechnungsperiode (4.5.1); der Beleg beginnt mit `created` |
| Belegmodell trägt offene Frage 6 | Gutschriftverfahren und Rechnungseingang haben **dieselben** Zustände; unterschiedlich ist nur die auslösende Rolle. Die Übergangstabelle führt dafür die Spalte „Seite / Variante" (Verkauf, Einkauf A, Einkauf B) |
| `confirmed` nur auf der Einkaufsseite | 2.2 gibt `KE` mit [31] nur die Beanstandung, keine Bestätigung. Auf der Verkaufsseite ist `released` der Ruhezustand — ohne Bestätigungsfiktion durch Fristablauf |
| Kein Wiederöffnen einer Periode | Nachträgliche Zeiten laufen über eine Korrekturfassung in der nächsten offenen Periode, nachträgliche Beträge über Storno und Nachbeleg |
| Lieferantensperre beendet keinen Einsatz | `blocked` verhindert neue Vorgänge; laufende Einsätze, Zeiterfassung und Abrechnung laufen weiter. Ob der Entzug der Erlaubnis einen laufenden Einsatz beendet, entscheidet 5.4 — der Übergang liegt in 4.3.1 bereit |
| `inactive` ist reaktivierbar | einzige Ausnahme von „Endzustände sind endgültig", und zwar nur durch `MA` — so steht es in Fußnote [5] |
| Ergebnisarten in 4.7 sind ein **Vorschlag** | Welche Prüfung sperrt und welche nur warnt, ist ein offener Punkt von M2 und wird in 5.5 bestätigt oder geändert — dort, nicht im Code |
| 4.7 als Testvorlage | Jede der 44 Zeilen ergibt mindestens zwei Szenarien (Prüfung geht durch / spricht an), bei Sperren ein drittes für die Übersteuerung nach 5.5. Fristablauf bekommt ein eigenes Szenario mit der Erwartung „Status unverändert, Eskalation ausgelöst" |

**Offen / als Nächstes**

- **Neue offene Fragen 23 und 24** in `SPEC.md`:
  - **23** — Darf der Lieferantendisponent eine Einladung selbst absagen? 3.5
    sieht `declined`, `declineReason` und `respondedAt` vor, die Matrix 2.2
    gibt `LD` auf der Zeile „Ausschreibung, Einladung (3.5)" aber nur `L[16]`:
    kein `S`, kein `Ä`. Entweder erhält `LD` ein eng begrenztes Statusrecht auf
    die **eigene** Einladung (analog [20]) oder der `MD` erfasst die Absage auf
    Meldung. Das ist eine Entscheidung über Kapitel 2.
  - **24** — Darf eine Abrechnungsperiode geschlossen werden, solange einzelne
    Stundenjournal nicht entschieden sind? Die Vorbedingung in 4.5.1 verlangt
    heute, dass alle Journale entschieden sind — strenge Folge aus 2.4 Regel 1,
    mit dem Preis, dass ein hängendes Journal die ganze Periode aufhält.
- **Widersprüche und Lücken, die bei der Ausarbeitung aufgefallen sind** und
  bewusst **nicht** stillschweigend aufgelöst wurden. Sie stehen jeweils als
  Hinweis an der betroffenen Stelle in `SPEC.md`:
  1. **2.2 ↔ 3.5 (Absage einer Einladung)** — siehe offene Frage 23.
  2. **3.4 ohne Feld für den Rückweisungsgrund.** Die Rückweisung
     `submitted` → `draft` (4.1) verlangt eine Begründung; 3.4 führt nur
     `cancellationReason` für den Storno. Bis zur Entscheidung steht die
     Begründung im Audit-Eintrag (`reason`, 3.12). Entweder erhält 3.4 ein
     eigenes Feld, oder die Protokolllösung wird ausdrücklich festgeschrieben.
  3. **3.6 `submittedAt` als unbedingte Pflicht.** Die Matrix setzt mit `X[21]`
     („nur im Status Entwurf") einen Zustand `draft` des Profilvorschlags
     voraus, 3.6 führt `submittedAt` aber als Pflichtfeld ohne Einschränkung.
     Richtig wäre „Pflicht ab Status eingereicht" — eine Wortkorrektur in 3.6,
     die diese Arbeitseinheit nicht vorgenommen hat, weil nur Kapitel 4
     geändert werden sollte.
  4. **2.2 ↔ offene Frage 6 (Rechnungseingang).** Reicht der Lieferant seine
     Rechnung selbst ein (Variante B), muss er einen Beleg **anlegen** können.
     Die Matrix gibt `LD` auf der Belegzeile nur `L[7] S[32]` — kein `A`. Mit
     der Antwort auf Frage 6 ist in 2.2 ein `A[7]` nachzutragen und [32] um das
     Einreichen zu erweitern.
  5. **3.7 führt die vorzeitige Beendigung nicht als eigenen Vorgang** (anders
     als die Verlängerung), sondern als Felder am Einsatz. Ein beantragter,
     noch nicht entschiedener Beendigungsvorgang hat deshalb keinen eigenen
     Zustand. Für den Prototyp genügt das; soll die Beendigung mehrstufig
     genehmigt werden, ist in 3.7 ein Vorgang analog `assignmentExtension`
     nachzutragen.
- **Statusmodelle, die weiter fehlen** (aus der Übergabe von Kapitel 3):
  Rahmenvertrag und Preisliste (3.3) brauchen ein vollständiges Modell mit
  Übergängen und auslösender Rolle; Dokument/Nachweis (3.10) gehört mit
  Anerkennung, Fristen und Sperrwirkung nach **5.4**; Kunde, Standort und
  Kostenstelle (3.1) haben nur aktiv/inaktiv, die Matrix hält `S` für `MA`
  frei. Die Ausschreibung (3.5) braucht kein eigenes Modell — der Fortschritt
  ergibt sich aus 4.1 und den Einladungen. Alle vier Punkte stehen als Tabelle
  in 4.0.
- **Offene Frage 18 bleibt die wichtigste.** Die Prüfungen P1
  (Höchstüberlassungsdauer) und P6 (Drehtür) in 4.2, 4.3 und 4.4 setzen voraus, dass
  der Vendor Manager dieselbe Person über Lieferanten hinweg erkennt
  (`workerIdentity`). Wird Frage 18 mit „nein" beantwortet, prüfen diese
  Übergänge nur innerhalb eines Lieferanten. Die Zustände und Übergänge
  ändern sich dadurch nicht — die Aussagekraft der Prüfungen schon.
- **Offene Fragen 4, 5, 6, 15, 16, 20 und 21 wirken in Kapitel 4 hinein.** Das
  Kapitel trägt beide Antworten; die Stellen sind mit *(offene Frage n)*
  gekennzeichnet. Besonders: Frage 5 betrifft nur `assignedRoleCode` je
  Freigabeschritt, Frage 6 nur die Spalte „Seite / Variante" in 4.5.2.
- **Als Nächstes M2:** Kapitel 5.1, 5.2 und 5.4 ausformulieren und die
  `.feature`-Dateien in `tests/aueg/` aus der Tabelle 4.7 ableiten. Dort ist
  auch die Spalte „Ergebnisart" zu bestätigen — M2 nennt sie als eigene
  Entscheidung („welche Prüfung sperrt und welche nur warnt").
- Glossar 1.5 um die Rechenbegriffe aus Kapitel 5 und die Datenschutzbegriffe
  aus Kapitel 6 ergänzen, dann den TODO-Marker entfernen.
- **Hinweis zu M5 und M6.** Beide nennen „SPEC Kapitel 3.8 und 4.4" bzw.
  „3.9 und 4.5" als ein Paket. Mit dieser Arbeitseinheit sind beide
  Spezifikationshälften fertig; die Punkte sind in `MILESTONES.md` aber
  **nicht** umgestellt worden, weil der Auftrag dieser Arbeitseinheit nur den
  Punkt unter M1 nannte. Nachzuziehen, sobald es jemand bestätigt.

---

## 2026-10-16 — SPEC Kapitel 3: Objekte / Datenmodell (M1)

**Gemacht**

- Kapitel 3 in `SPEC.md` vollständig ausgearbeitet, TODO-Marker der
  Unterpunkte 3.1–3.13 entfernt:
  - **3.0** (neu): Konventionen für alle Objekte — Standardfelder, Geldbeträge,
    Gültigkeitszeiträume, abgeleitete Felder, und die ausdrücklichen Verbote
    (keine Anmeldedaten, keine Zahlungsdaten, keine Echtdaten im Modell)
  - **3.1–3.12**: je Objekt Zweck und Abgrenzung, Attributtabelle (deutscher
    Fachbegriff, englischer Bezeichner, Typ/Wertebereich, Pflicht/optional,
    Bemerkung), Mandantenzugehörigkeit und Eigentümer, Beziehungen mit
    Kardinalität, Verweis auf das Statusmodell in Kapitel 4 und — bei
    personenbezogenen Objekten — der Hinweis auf die Datenkategorie für 6.3
  - **3.13**: Beziehungsübersicht in vier Strängen, Tabelle der fünf fachlich
    entscheidenden Kardinalitäten und ein `erDiagram` über 36 Objekte mit
    63 Beziehungen
- Drei Objekte sind gegenüber der Gliederung **hinzugekommen**, weil Kapitel 2
  und 5 sie voraussetzen: `supplierPermit` (3.2, eigenes Objekt statt Feld am
  Lieferanten, weil es historisiert und anerkannt wird), `workerIdentity`
  (3.6, mandantenübergreifende Personenidentität beim Vendor Manager) und
  `timesheetApproval` (3.8, Freigabeschritt, damit die Stufenzahl aus offener
  Frage 5 nicht im Modell festgeschrieben ist). Dazu die Unterobjekte
  `tenderInvitation`, `supplierOfferItem`, `assignmentExtension`,
  `assignmentInterruption`, `rateCardItem` und `billingDocumentItem`.
- Glossar 1.5 um 67 Objekt- und Attributbegriffe auf 98 Einträge ergänzt — in **dieselbe**
  Tabelle, wie in der Übergabenotiz zu Kapitel 2 gefordert. Der TODO-Marker ist
  auf „TODO (Kapitel 4–6)" reduziert: die Objektbezeichner sind vollständig,
  die Statusnamen aus Kapitel 4, die Rechenbegriffe aus Kapitel 5 und die
  Datenschutzbegriffe aus Kapitel 6 fehlen noch. Vollständig ist das Glossar
  damit **nicht**, deshalb bleibt der Marker in reduzierter Form stehen.
- Berechtigungsmatrix 2.2 verfeinert, ohne eine dort getroffene Entscheidung zu
  kippen: aus 17 Objektzeilen sind 21 geworden, dazu sechs neue Fußnoten
  [40]–[45]. Die Lesart erklärt jetzt zusätzlich, dass Unterobjekte die Zeile
  ihres Hauptobjekts teilen.
- `MILESTONES.md`: „SPEC Kapitel 3.1–3.7 (Stammdaten bis Einsatz)
  ausgearbeitet" unter M1 auf ✅; „Glossar DE → EN angelegt" auf 🟨
- Kein Anwendungscode, kein Datenbankschema, keine neuen Verzeichnisse — nur
  `SPEC.md`, `MILESTONES.md`, `PROGRESS.md`. Nichts committet.

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Granularität | Kapitel 3 beschreibt fachliche Objekte, keine Tabellen: keine Datentypen, keine Schlüsselstrategie, keine Indizes, keine Migrationen (offene Frage 1 bleibt unberührt) |
| Standardfelder | `id`, `tenantId`, `created*`, `updated*`, `deactivatedAt`, `status` gelten für jedes Objekt und stehen einmal in 3.0, nicht in jeder Tabelle |
| Historisierung statt Überschreiben | Stammdatenänderungen mit Wirkung für die Zukunft erzeugen einen neuen Gültigkeitszeitraum; das gilt für AÜG-Erlaubnis, Preisliste, Tarifzuordnung und Rahmenvertrag |
| Zwei Vertragsstrecken | Nur Vendor Manager ↔ Kunde und Vendor Manager ↔ Lieferant. Ein Direktvertrag Kunde ↔ Lieferant ist nicht vorgesehen |
| Preisseiten getrennt | Einkaufspreisliste (Vendor Manager ↔ Lieferant) und Kundenpreisliste (Vendor Manager ↔ Kunde) sind verschiedene Objekte; die Marge ist für beide Gegenseiten unsichtbar (neue Fußnoten [41], [42]) |
| Einsatz im Vendor-Manager-Mandanten | Einsatz und Stundenjournal gehören dem Vendor Manager, weil sie beide Seiten verbinden; Kunde und Lieferant sehen jeweils nur ihren Umfang |
| Ausschreibungsrunden | Eine Wiederholung ist eine neue Ausschreibung mit erhöhter Rundennummer, keine Änderung der alten; je Einladung höchstens ein Angebot |
| Angebot ohne Kandidat | Zulässig — ein Angebot kann zunächst nur Verfügbarkeit und Preis melden, Profilvorschläge sind eigene Objekte |
| Zuschläge | Die Zuschlagsart (Katalog beim Vendor Manager) sagt *dass und wie* gerechnet wird, die Preisposition *wie viel* |
| Keine Statusdoppelung | Die Zeitposition trägt keinen Status — genehmigt wird das Stundenjournal (neue Fußnote [44]) |
| Rückverfolgbarkeit | Jede Belegposition verweist auf genau ein Stundenjournal und einen Einsatz, damit jeder Betrag bis zur genehmigten Zeit zurückverfolgbar ist |
| Rechte sind kein Datenbestand | Die Rechte einer Rolle stehen in der Matrix 2.2 und sind Teil des Regelwerks; eine frei konfigurierbare Rechteverwaltung ist im Prototyp nicht vorgesehen |
| Rollen als fester Katalog | Acht Rollencodes aus 2.1; `temporaryWorker` entfällt ersatzlos, falls offene Frage 4 mit „kein Zugang" beantwortet wird |
| Keine Geheimnisse im Modell | Passwörter, Hashes, Token und Zwei-Faktor-Geheimnisse sind nicht Teil des Datenmodells und auch nicht der Beispieldaten (CLAUDE.md Regel 2) |
| Keine Zahlungsdaten | Bankverbindungen und Mandate sind nicht vorgesehen; Zahlungsabwicklung und Mahnwesen sind nach 1.4 nicht im Umfang |
| Besondere Datenkategorien | Das Kandidatenobjekt führt keine Gesundheitsdaten; arbeitsmedizinische und ähnliche Nachweise nur als Vorliegen und Gültigkeit (3.10), nicht inhaltlich |
| Protokollumfang | Protokolliert werden alle schreibenden Operationen, lesende Zugriffe über Mandantengrenzen, lesende Zugriffe auf Kandidaten-Klardaten, Vertretungen, Eskalationsstufen und Übersteuerungen — nicht lesende Zugriffe im eigenen Mandanten auf nicht personenbezogene Daten |
| Audit-Zweckbindung | Audit-Einträge dienen Nachweis, Fehlersuche und Berechtigungsreview, nicht der Leistungs- oder Verhaltenskontrolle |
| Fremdsysteme | Jedes Objekt trägt ein optionales `externalReference` ohne fachliche Wirkung; eine Schnittstellenbeschreibung ist das nicht (offene Frage 7) |

**Verfeinerung der Berechtigungsmatrix 2.2 — was genau geändert wurde**

| Alte Zeile | Neu | Begründung |
|---|---|---|
| (keine) | `AÜG-Erlaubnis (3.2)` | 3.2 trennt Erlaubnisdaten vom Lieferanten; Rechte unterscheiden sich (LA pflegt, MD erkennt an, KE sieht nur den Gültigkeitsstatus über [36]) |
| `Rahmenvertrag, Preisliste, Tarifzuordnung (3.3)` | drei Zeilen | Die Rechte unterscheiden sich tatsächlich. `KG` behält `L[8]` nur bei der Preisliste, weil [8] ausdrücklich „nur die Kostenwirkung des zu genehmigenden Vorgangs" meint — bei Rahmenvertrag und Tarifzuordnung entfällt die Zeile für KG (vermerkt in [40]) |
| (keine) | `Personenidentität (3.6)` | neues Objekt, ausschließlich Vendor Manager ([43]) |
| `Stundenjournal, Zeitposition (3.8)` | zwei Zeilen | KB und KG genehmigen das Journal, nicht die Position; die Position trägt keinen Status ([44]) |
| `Benutzer, Rolle, Mandantenzuordnung (3.11)` | zusätzlich `Vertretung (3.11)` | 2.4 Regel 7 lässt jeden Rolleninhaber die **eigene** Vertretung einrichten — das war in der Matrix nicht abgebildet ([45]) |
| Zeilenbeschriftungen 3.5, 3.7, 3.9 | ergänzt um die Unterobjekte | Angebotsposition, Verlängerung, Unterbrechung, Freigabeschritt und Belegposition teilen die Zeile ihres Hauptobjekts (neue Lesart-Regel) |

Keine bestehende Berechtigung wurde entzogen oder erweitert; alle Buchstaben
der 17 alten Zeilen sind in den 21 neuen wiederzufinden.

**Offen / als Nächstes**

- **Neue offene Fragen 15–22** in `SPEC.md`: Vergleichsentgelt (15),
  Zeiterfassungsgranularität (16), einsatzindividuelle Konditionen (17),
  Personenidentität über Lieferanten hinweg (18), gleichzeitige Einsätze
  derselben Person (19), Pflichtnachweise (20), Abwesenheitsart im
  Stundenjournal (21), Aufbewahrung der Audit-Einträge (22).
  **Frage 18 ist die wichtigste:** wird sie mit „nein" beantwortet, entfällt
  `workerIdentity` und mit ihr die lieferantenübergreifende Zählung aus 5.1 —
  dann braucht Kapitel 5 einen anderen Weg. Das ist keine Einzelheit, sondern
  eine Grundsatzentscheidung über die Leistungsfähigkeit des Regelwerks.
- Die bestehenden offenen Fragen 4, 5, 6, 7, 8, 11, 12, 13 und 14 wirken in
  Kapitel 3 hinein. Das Kapitel trägt beide Antworten; die Stellen sind im Text
  mit *(offene Frage n)* gekennzeichnet. Jede nicht gewählte Antwort lässt das
  betroffene Feld oder Objekt ersatzlos entfallen, ohne dass ein anderes Objekt
  nachzuziehen ist.
- **Lücken in Kapitel 4, die Kapitel 3 aufgedeckt hat.** Sieben Objekte haben
  einen fachlichen Lebenszyklus, für den Kapitel 4 heute kein Statusmodell
  führt: Rahmenvertrag, Preisliste, Ausschreibung, Einladung,
  Abrechnungsperiode, Dokument/Nachweis (gehört zu 5.4) und Kunde/Standort
  (nur aktiv/inaktiv). Im Text ist jeweils vermerkt, wohin das Modell gehört.
  Bei der Ausarbeitung von Kapitel 4 nachzutragen.
- Kapitel 6.3 kann jetzt objektweise aufgebaut werden: jedes personenbezogene
  Objekt in Kapitel 3 trägt den Hinweis auf seine Datenkategorie.
- M5 und M6 nennen „SPEC Kapitel 3.8 und 4.4" bzw. „3.9 und 4.5" als ein
  Paket. Die Objekthälfte ist jetzt fertig, die Statusmodelle 4.4 und 4.5
  fehlen — die Meilensteinpunkte bleiben deshalb offen.
- Glossar 1.5 um die Begriffe aus Kapitel 4–6 ergänzen, dann den TODO-Marker
  entfernen.

---

## 2026-10-16 — SPEC Kapitel 2: Rollen und Berechtigungen (M1)

**Gemacht**

- Kapitel 2 in `SPEC.md` ausgearbeitet, TODO-Marker der Unterpunkte 2.2–2.4
  entfernt:
  - **2.1**: die acht Rollen je mit Zweck, typischen Aufgaben und Abgrenzung
    zu den benachbarten Rollen
  - **2.2**: Berechtigungsmatrix Rolle × Objekt × Operation (anlegen, lesen,
    ändern, Status wechseln, löschen) über 17 Objektzeilen entlang Kapitel 3,
    mit 39 Fußnoten für Feld- und Statuseinschränkungen
  - **2.3**: Sichtbarkeitsregeln — Grundsatz, zwischen Lieferanten (inkl.
    Rückschlussverboten über Aggregate, Benachrichtigungen, Statusverläufe und
    Doppelvorschläge), zwischen Kunden eines MSP, Querschnittssicht des
    Vendor Managers, Leiharbeitnehmer, Unabhängigkeit von der Betriebsform
  - **2.4**: Vertretung (9 Regeln) und Eskalation (5 Regeln plus Tabelle der
    Eskalationsanlässe mit Zuständigkeit und Stufenfolge)
- Glossar 1.5 angelegt als Auszug mit den 31 Begriffen aus Kapitel 2
  (Rollen, Berechtigung, Mandant, Vertretung, Eskalation); Objektbezeichner
  bleiben Kapitel 3 vorbehalten, damit es keine doppelte Pflege gibt. Der
  TODO-Marker an 1.5 bleibt deshalb stehen.
- `MILESTONES.md`: „SPEC Kapitel 2 (Rollen) ausgearbeitet" unter M1 auf ✅
- Kein Anwendungscode, kein Stackbezug — nur `SPEC.md`, `MILESTONES.md`,
  `PROGRESS.md`

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Berechtigungsmodell | Wirksames Recht = Schnittmenge aus Rolle, Mandantenzuordnung und Zuständigkeit; keine Rollenvererbung |
| Rollenbegriff | Rollen sind Funktionen, nicht Personen; Mehrfachrollen nur innerhalb **einer** Organisation |
| Mandantengrenze | geht dem Rollenrecht vor und gilt für Listen, Suche, Berichte, Benachrichtigungen und Exporte, nicht nur für Detailansichten |
| Sichtbarkeit | positiv festgelegt — fehlt eine Regel, ist das Objekt nicht sichtbar |
| Löschen | in der Matrix grundsätzlich Deaktivierung/Stornierung; physische Löschung nur über das Löschkonzept (6.6) |
| Audit-Einträge | entstehen nur durch das System, für jede Rolle unveränderlich (kein `Ä`, kein `X`) |
| Vendor Manager vs. Kunde | der Vendor Manager ersetzt keine Kundenentscheidung, auch nicht in Vertretung — liegengebliebene Freigaben werden eskaliert, nicht übernommen |
| Vertretung | befristet, personenbezogen, nur innerhalb einer Organisation, ohne Ketten, mit Vertretungsvermerk; Vier-Augen-Prinzip bleibt erhalten |
| Eskalation | keine Genehmigungsfiktion — Fristablauf löst nie einen Statuswechsel aus |
| Benchmarking | kundenübergreifende Vergleichsauswertungen im Prototyp nicht vorgesehen |
| Offene Fragen 4 und 8 | Kapitel 2 trägt beide Antworten; betroffene Stellen sind im Text gekennzeichnet, die Spalte `AN` der Matrix entfällt ersatzlos, falls Leiharbeitnehmer keinen Zugang erhalten |

**Offen / als Nächstes**

- Neue offene Fragen in `SPEC.md` (11–14): Sichtbarkeit der Lieferantenidentität
  für den Kunden, kundenseitige Benutzer- und Vertretungsverwaltung,
  Organisation in Doppelrolle Kunde/Lieferant, Pflege der Zuständigkeit auf
  Standort- und Kostenstellenebene
- Die Matrixzeilen zu 3.3 (Konditionen) und 3.8 (Zeitobjekte) bleiben so grob
  wie Kapitel 3 — sie sind mit Kapitel 3 zu verfeinern, nicht in Kapitel 2
- Glossar 1.5 um die Objektbezeichner aus Kapitel 3 ergänzen
- Offene Frage 5 (Genehmigungsstufen) wirkt direkt auf die Matrixzeile
  Stundenjournal und auf die Eskalationstabelle

---

## 2026-10-16 — Projektgerüst (M0)

**Gemacht**

- Repository-Struktur angelegt: `CLAUDE.md`, `SPEC.md`, `MILESTONES.md`,
  `PROGRESS.md`, `tests/aueg/`, `.gitignore`, `.env.example`
- `SPEC.md` als reine Gliederung: Rollen, Objekte, Statusmodelle, AÜG-Regeln,
  Datenschutz/Löschfristen, Offene Fragen
- `CLAUDE.md` mit den Arbeitsregeln (Tests in `tests/aueg/` unantastbar, keine
  Zugangsdaten außerhalb `.env`, Fortschrittspflicht hier)
- `tests/aueg/README.md` mit Konventionen für die Gherkin-Szenarien
- Kein Anwendungscode — wie vereinbart

**Entscheidungen**

| Thema | Entscheidung |
|---|---|
| Vendor-Management-Modell | MSP / Personaldienstleister steuert mehrere Kunden und Lieferanten |
| Umfang | Stammdaten & Anfragen, Kandidaten & Besetzung, Zeiterfassung & Freigabe, Abrechnung & Reporting |
| AÜG-Regeln im Prototyp | Höchstüberlassungsdauer, Equal Pay, Drehtür & Streik, Erlaubnis & Fristen |
| Testformat | Gherkin-`.feature`-Dateien, stack-neutral |
| Sprache | Doku Deutsch, Code Englisch, Glossar in SPEC.md |
| Hosting-Ziel | Hoster mit Serverstandort Deutschland/EU, AVV-fähig |
| Meilensteine | klickbare Demo zuerst (Stammdaten → Anfrage → Besetzung) |
| Tech-Stack | **bewusst offen gelassen** |

**Offen / als Nächstes**

- Tech-Stack entscheiden (offene Frage 1 in SPEC.md) — blockiert M3
- Tarifvertrag klären (offene Frage 3) — blockiert Equal-Pay-Spezifikation
- Offene Fragen 2 und 4–10 in SPEC.md beantworten
- M1: Rollen und Kernobjekte in SPEC.md ausarbeiten
