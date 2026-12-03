/**
 * Erzeugt den Prüfbogen für die fachliche Prüfung aus Kapitel 7 der SPEC.
 *
 * Der Bogen wird **nicht** von Hand gepflegt: er liest die Fragentabelle und
 * rendert daraus. Damit kann er nie von der Spezifikation abweichen, und eine
 * weitere Prüfrunde kostet einen Lauf statt einer Überarbeitung.
 *
 *   node scripts/pruefbogen.mjs   →   reports/pruefbogen.html
 *
 * `reports/` ist in `.gitignore`: das Ergebnis ist ein Artefakt, keine Quelle.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const WURZEL = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const STAND = '03.12.2026'

/** Die Fragen, die in dieser Runde entschieden wurden (Kapitel 7, Stand oben). */
const NEU = new Set([
  6, 10, 17, 24, 25, 26, 27, 29, 31, 32, 34, 35, 36, 37, 38, 41, 43, 44, 46, 51,
  52, 54, 55, 58, 60, 61, 62, 63, 64,
])

// ── Kapitel 7 lesen ────────────────────────────────────────────────────────

function fragenLesen() {
  const zeilen = readFileSync(resolve(WURZEL, 'SPEC.md'), 'utf8').split('\n')
  const start = zeilen.findIndex((z) => z.startsWith('## 7. Offene Fragen'))
  if (start < 0) throw new Error('Kapitel 7 nicht gefunden')
  const fragen = []
  for (const zeile of zeilen.slice(start)) {
    if (!zeile.startsWith('| ')) continue
    const felder = zeile.split('|')
    const nummer = Number(felder[1]?.trim())
    if (!Number.isInteger(nummer) || felder.length !== 6) continue
    fragen.push({
      nummer,
      frage: felder[2].trim(),
      betrifft: felder[3].trim(),
      urteil: felder[4].trim(),
      lage: lageVon(felder[4]),
    })
  }
  if (fragen.length === 0) throw new Error('keine Fragen gelesen')
  return fragen
}

function lageVon(urteil) {
  if (urteil.includes('**gegenstandslos')) return 'gegenstandslos'
  if (urteil.includes('**vertagt')) return 'vertagt'
  if (urteil.includes('**teilweise entschieden')) return 'teilweise'
  if (urteil.includes('**entschieden')) return 'entschieden'
  // Eine recherchierte Rechtslage ist geklaert, nicht entschieden (03.12.2026).
  if (urteil.includes('**geklärt')) return 'entschieden'
  return 'offen'
}

const LAGE_WORT = {
  entschieden: 'entschieden',
  teilweise: 'teilweise entschieden',
  vertagt: 'vertagt',
  gegenstandslos: 'gegenstandslos',
  offen: 'offen',
}

// ── Markdown der Tabellenzellen → HTML ─────────────────────────────────────

const esc = (s) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

function md(text) {
  let h = esc(text)
  h = h.replace(/&lt;br&gt;/g, '<br>')
  h = h.replace(/`([^`]+)`/g, '<code>$1</code>')
  h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  h = h.replace(/\*([^*]+)\*/g, '<em>$1</em>')
  return h
}

// ── Seite ──────────────────────────────────────────────────────────────────

function blatt(f, mitBogen) {
  return `
    <article class="blatt" data-nr="${f.nummer}">
      <header>
        <span class="nr">Frage ${f.nummer}</span>
        <span class="lage lage-${f.lage}">${LAGE_WORT[f.lage]}</span>
        <span class="betrifft">${md(f.betrifft)}</span>
      </header>
      <div class="frage">${md(f.frage)}</div>
      <div class="urteil"><span class="marke">Stand</span>${md(f.urteil)}</div>
      ${
        mitBogen
          ? `<footer class="bogen">
        <div class="wahl" role="group" aria-label="Urteil zu Frage ${f.nummer}">
          <button type="button" data-wahl="ok">Einverstanden</button>
          <button type="button" data-wahl="einwand">Einwand</button>
        </div>
        <textarea rows="2" placeholder="Anmerkung (optional)" aria-label="Anmerkung zu Frage ${f.nummer}"></textarea>
        <p class="vermerk" aria-live="polite"></p>
      </footer>`
          : ''
      }
    </article>`
}

function seite(fragen) {
  const neu = fragen.filter((f) => NEU.has(f.nummer) && f.lage !== 'offen')
  const offen = fragen.filter((f) => f.lage === 'offen')
  const frueher = fragen.filter((f) => !NEU.has(f.nummer) && f.lage !== 'offen')

  return `<title>Prüfbogen VMS-Entscheidungen</title>
<style>
  :root {
    --papier: #f6f7f9;
    --blatt: #ffffff;
    --text: #191d24;
    --text-leise: #5a6373;
    --linie: #dde2ea;
    --akzent: #1f4e79;
    --akzent-weich: #e9eff6;
    --ok: #1d6b4f;
    --ok-weich: #e3f1ea;
    --offen: #5b4a86;
    --offen-weich: #edeaf6;
    --warn: #8a5a12;
    --warn-weich: #fbf0db;
    --aus: #6b7280;
    --aus-weich: #eceef1;
  }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme='light']) {
      --papier: #10141a;
      --blatt: #171c24;
      --text: #e6eaf1;
      --text-leise: #98a3b4;
      --linie: #28303b;
      --akzent: #8ab6e0;
      --akzent-weich: #1b2532;
      --ok: #7fc8a5;
      --ok-weich: #15261e;
      --offen: #b7a8e0;
      --offen-weich: #201c31;
      --warn: #e0b265;
      --warn-weich: #2a2213;
      --aus: #9aa3b0;
      --aus-weich: #1d222a;
      color-scheme: dark;
    }
  }
  :root[data-theme='dark'] {
    --papier: #10141a; --blatt: #171c24; --text: #e6eaf1;
    --text-leise: #98a3b4; --linie: #28303b; --akzent: #8ab6e0;
    --akzent-weich: #1b2532; --ok: #7fc8a5; --ok-weich: #15261e;
    --offen: #b7a8e0; --offen-weich: #201c31; --warn: #e0b265;
    --warn-weich: #2a2213; --aus: #9aa3b0; --aus-weich: #1d222a;
    color-scheme: dark;
  }

  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--papier);
    color: var(--text);
    font: 16px/1.6 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif;
    -webkit-text-size-adjust: 100%;
  }
  .rand { max-width: 56rem; margin: 0 auto; padding: 2rem 1rem 5rem; }

  h1 { font-size: 1.6rem; line-height: 1.25; margin: 0 0 .4rem; letter-spacing: -.01em; }
  .stand { color: var(--text-leise); font-size: .9rem; margin: 0 0 1.5rem; }
  h2 {
    font-size: 1.05rem; margin: 2.5rem 0 .25rem;
    padding-bottom: .4rem; border-bottom: 2px solid var(--linie);
  }
  h2 .zahl { color: var(--text-leise); font-weight: 400; }
  .leit { color: var(--text-leise); font-size: .92rem; margin: .5rem 0 1.25rem; }

  .zaehler { display: flex; flex-wrap: wrap; gap: .5rem; margin: 0 0 1.5rem; padding: 0; list-style: none; }
  .zaehler li {
    background: var(--blatt); border: 1px solid var(--linie); border-radius: .5rem;
    padding: .5rem .75rem; font-size: .85rem;
  }
  .zaehler b { font-size: 1.15rem; display: block; line-height: 1.2; }

  .grund {
    background: var(--akzent-weich); border: 1px solid var(--akzent);
    border-left-width: 4px; border-radius: .6rem; padding: 1rem 1.1rem; margin: 0 0 1rem;
  }
  .grund h3 { margin: 0 0 .5rem; font-size: 1rem; }
  .grund p { margin: 0 0 .7rem; }
  .grund p:last-child { margin-bottom: 0; }
  .grund table { width: 100%; border-collapse: collapse; margin: .25rem 0 .8rem; font-size: .9rem; }
  .grund th, .grund td { text-align: left; padding: .35rem .5rem; border-bottom: 1px solid var(--linie); vertical-align: top; }

  .blatt {
    background: var(--blatt); border: 1px solid var(--linie); border-radius: .6rem;
    padding: 1rem 1.1rem; margin: 0 0 .9rem;
  }
  .blatt header { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem; margin-bottom: .6rem; }
  .nr { font-weight: 650; font-size: .9rem; }
  .betrifft { color: var(--text-leise); font-size: .8rem; }
  .lage {
    font-size: .72rem; font-weight: 600; text-transform: uppercase;
    letter-spacing: .04em; padding: .15rem .45rem; border-radius: .3rem;
  }
  .lage-entschieden { background: var(--ok-weich); color: var(--ok); }
  .lage-teilweise { background: var(--warn-weich); color: var(--warn); }
  .lage-vertagt { background: var(--warn-weich); color: var(--warn); }
  .lage-gegenstandslos { background: var(--aus-weich); color: var(--aus); }
  .lage-offen { background: var(--offen-weich); color: var(--offen); }

  .frage { margin: 0 0 .7rem; }
  .urteil {
    font-size: .94rem; background: var(--papier); border-radius: .4rem;
    padding: .7rem .8rem; border-left: 3px solid var(--linie);
  }
  .marke {
    display: block; font-size: .7rem; text-transform: uppercase; letter-spacing: .06em;
    color: var(--text-leise); margin-bottom: .2rem;
  }
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: .88em; background: var(--akzent-weich); padding: .05em .3em; border-radius: .25em;
  }

  .bogen { margin-top: .9rem; padding-top: .8rem; border-top: 1px dashed var(--linie); }
  .wahl { display: flex; gap: .5rem; flex-wrap: wrap; }
  .wahl button {
    font: inherit; font-size: .88rem; padding: .4rem .9rem; cursor: pointer;
    background: var(--blatt); color: var(--text);
    border: 1px solid var(--linie); border-radius: .4rem;
  }
  .wahl button:hover { border-color: var(--akzent); }
  .wahl button[aria-pressed='true'][data-wahl='ok'] {
    background: var(--ok-weich); border-color: var(--ok); color: var(--ok); font-weight: 600;
  }
  .wahl button[aria-pressed='true'][data-wahl='einwand'] {
    background: var(--warn-weich); border-color: var(--warn); color: var(--warn); font-weight: 600;
  }
  .bogen textarea {
    font: inherit; font-size: .9rem; width: 100%; margin-top: .5rem; padding: .5rem .6rem;
    background: var(--papier); color: var(--text);
    border: 1px solid var(--linie); border-radius: .4rem; resize: vertical;
  }
  .vermerk { margin: .35rem 0 0; font-size: .78rem; color: var(--text-leise); min-height: 1.1em; }
  body:not([data-schreiben='1']) .bogen { display: none; }
  .hinweis {
    font-size: .85rem; color: var(--text-leise); background: var(--blatt);
    border: 1px dashed var(--linie); border-radius: .5rem; padding: .7rem .8rem; margin: 0 0 1.25rem;
  }
  details { margin-top: .5rem; }
  summary { cursor: pointer; font-size: .92rem; color: var(--akzent); padding: .3rem 0; }
</style>

<div class="rand">
  <h1>Prüfbogen VMS-Entscheidungen</h1>
  <p class="stand">Erzeugt aus Kapitel 7 der Spezifikation · Stand ${STAND} · ${fragen.length} Fragen</p>

  <ul class="zaehler">
    <li><b>${neu.length}</b>neu entschieden</li>
    <li><b>${offen.length}</b>noch offen</li>
    <li><b>${frueher.length}</b>früher entschieden</li>
  </ul>

  <h2>Grundkorrektur — das Wichtigste zuerst</h2>
  <div class="grund">
    <h3>Der Betreiber ist nicht Teil der Überlassungskette</h3>
    <p>Überlassen wird vom <strong>Verleiher</strong> unmittelbar an den
      <strong>Entleiher</strong>; Grundlage ist der
      <strong>Arbeitnehmerüberlassungsvertrag</strong> zwischen diesen beiden. Der
      Betreiber organisiert — er schreibt aus, verteilt, prüft Fristen und
      Nachweise, nimmt die Zeiten auf und bereitet die Abrechnung vor —, aber er
      überlässt niemanden und kauft keine Stunden ein. Überlassen darf nur, wer
      <strong>Arbeitgeber</strong> des Leiharbeitnehmers ist (§ 1 Abs. 1 Satz 3
      AÜG); alles andere wäre <strong>Kettenverleih</strong>.</p>
    <table>
      <tr><th>Strecke</th><th>Gegenstand</th><th>Bedeutung</th></tr>
      <tr><td>Kunde ↔ Lieferant</td><td>Arbeitnehmerüberlassungsvertrag</td><td><strong>die maßgebliche</strong> — Verrechnungssätze, Zuschläge, alles Relevante</td></tr>
      <tr><td>Betreiber ↔ Kunde</td><td>Organisationsvertrag</td><td>Beauftragung; ohne ihn keine Ausschreibung</td></tr>
      <tr><td>Betreiber ↔ Lieferant</td><td>Organisationsvertrag</td><td>Teilnahme am Verfahren, Grundlage der Gebühr</td></tr>
    </table>
    <p><strong>Geldfluss.</strong> Der Verleiher rechnet selbst mit dem Entleiher
      ab. Der Betreiber erhält <strong>3 % der abgerechneten Nettosumme vom
      Lieferanten</strong>. Das System erzeugt die
      <strong>Rechnungsvorschau für den Lieferanten</strong> und die
      <strong>Prüfliste für den Kunden</strong>; die Gebührenrechnung entsteht
      außerhalb.</p>
    <p>Die Spezifikation führte bis zum 2. Dezember eine Einkaufs- und eine
      Verkaufsseite mit Gutschriftverfahren — also das Kettenmodell. Kapitel 1.2
      stellt das richtig, und am 3. Dezember sind die Kapitel 3.3, 3.7, 3.9 und
      4.5 darauf umgebaut (<em>Frage 62</em>): der
      <strong>Überlassungsvertrag</strong> als eigenes Objekt mit dem Feldsatz
      des § 12 AÜG, <strong>eine Preisanlage je Kunde</strong> statt zweier
      Preislisten, die <strong>Abrechnungsaufstellung</strong> statt des Belegs
      und ein Statusmodell für die Verträge (4.8). Der <strong>Code folgt noch
      dem alten Modell</strong> — das ist die nächste Arbeitseinheit.</p>
  </div>

  <h2>Neu entschieden <span class="zahl">— bitte gegenprüfen</span></h2>
  <p class="leit">Jede Zeile nennt die Frage und die Entscheidung. Einverstanden
    oder Einwand genügt; eine Anmerkung nur, wo sie nötig ist.</p>
  <p class="hinweis" id="hinweis">Der Bogen lädt …</p>
  ${neu.map((f) => blatt(f, true)).join('')}

  <h2>Noch offen <span class="zahl">— ${offen.length}</span></h2>
  <p class="leit">Von den fünf juristischen Fragen sind am 3. Dezember <b>drei durch Recherche geklärt</b> (26, 29, 64) — sie stehen jetzt unter „neu
    entschieden". Übrig sind: Frage 25 (Datenschutz, Entwurf liegt vor, braucht
    die Freigabe des Datenschutzbeauftragten), Frage 27 (tariflicher Wert bei
    Tarifwechsel — dazu gibt es keine Fundstelle, die Frage gehört an Verband
    oder Fachanwalt) und Frage 63 (kaufmännisch: Preisrunde gegen genehmigte
    Abweichung).</p>
  ${offen.map((f) => blatt(f, true)).join('')}

  <h2>Früher entschieden <span class="zahl">— ${frueher.length}</span></h2>
  <details>
    <summary>Zum Nachlesen aufklappen</summary>
    ${frueher.map((f) => blatt(f, false)).join('')}
  </details>
</div>

<script>
  (async () => {
    const hinweis = document.getElementById('hinweis')
    const sagen = (t) => { if (hinweis) hinweis.textContent = t }
    const db = await claude.use('db')
    if (!db) {
      sagen('Dieser Bogen lässt sich hier nur lesen — zum Eintragen bitte angemeldet öffnen.')
      return
    }
    const nutzer = await claude.use('user')
    const darfSchreiben = (await nutzer?.can('data.write')) ?? null
    if (darfSchreiben === false) {
      sagen('Dieser Bogen lässt sich hier nur lesen.')
      return
    }
    document.body.dataset.schreiben = '1'
    sagen('Eintragungen werden sofort gespeichert und sind für beide Seiten sichtbar.')

    const blaetter = new Map()
    for (const el of document.querySelectorAll('.blatt')) {
      if (el.querySelector('.bogen')) blaetter.set(el.dataset.nr, el)
    }

    const zeichnen = (el, stand) => {
      for (const b of el.querySelectorAll('.wahl button')) {
        b.setAttribute('aria-pressed', String(stand?.urteil === b.dataset.wahl))
      }
      const feld = el.querySelector('textarea')
      if (document.activeElement !== feld) feld.value = stand?.kommentar ?? ''
      el.querySelector('.vermerk').textContent = stand?.urteil
        ? (stand.urteil === 'ok' ? 'Einverstanden' : 'Einwand') + ' — gespeichert'
        : ''
    }

    const uhr = setTimeout(
      () => sagen('Die gespeicherten Eintragungen sind noch nicht erreichbar — Eingetragenes kann veraltet sein.'),
      10000,
    )
    db.collection('runde3').onSnapshot(
      (schnapp) => {
        if (!schnapp.metadata.fromCache) clearTimeout(uhr)
        const gesehen = new Set()
        for (const d of schnapp.docs) {
          gesehen.add(d.id)
          const el = blaetter.get(d.id)
          if (el) zeichnen(el, d.data())
        }
        for (const [nr, el] of blaetter) if (!gesehen.has(nr)) zeichnen(el, null)
      },
      (e) => {
        clearTimeout(uhr)
        sagen('Die Eintragungen sind nicht erreichbar (' + e.code + ').')
      },
    )

    let läuft = Promise.resolve()
    const sichern = (nr, daten, el) => {
      läuft = läuft
        .then(() => db.collection('runde3').doc(nr).set(daten))
        .catch((e) => {
          el.querySelector('.vermerk').textContent =
            e.code === 'invalid_argument'
              ? 'Nicht gespeichert — dieser Zugang darf nur lesen.'
              : 'Nicht gespeichert (' + e.code + ').'
        })
    }

    for (const [nr, el] of blaetter) {
      const feld = el.querySelector('textarea')
      const jetzt = () => ({
        urteil:
          el.querySelector('.wahl button[aria-pressed="true"]')?.dataset.wahl ?? '',
        kommentar: feld.value.trim(),
        zuletzt: new Date().toISOString(),
      })
      for (const b of el.querySelectorAll('.wahl button')) {
        b.addEventListener('click', () => {
          for (const g of el.querySelectorAll('.wahl button')) {
            g.setAttribute('aria-pressed', String(g === b))
          }
          sichern(nr, jetzt(), el)
        })
      }
      let halt
      feld.addEventListener('input', () => {
        clearTimeout(halt)
        halt = setTimeout(() => sichern(nr, jetzt(), el), 700)
      })
    }
  })().catch((e) => console.error(e))
</script>
`
}

const fragen = fragenLesen()
mkdirSync(resolve(WURZEL, 'reports'), { recursive: true })
const ziel = resolve(WURZEL, 'reports/pruefbogen.html')
writeFileSync(ziel, seite(fragen), 'utf8')
console.log(
  `Prüfbogen erzeugt: ${ziel}\n` +
    `${fragen.length} Fragen · ${fragen.filter((f) => NEU.has(f.nummer) && f.lage !== 'offen').length} neu entschieden · ` +
    `${fragen.filter((f) => f.lage === 'offen').length} offen`,
)
