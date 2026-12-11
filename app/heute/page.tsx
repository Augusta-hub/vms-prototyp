/**
 * **Heute** — der Arbeitsvorrat als Startseite.
 *
 * Diese Seite ist die Antwort auf die einzige Frage, mit der jemand morgens
 * das Programm öffnet: *was liegt bei mir?* Sie führt keinen eigenen Vorgang
 * und löst keinen Übergang aus — jeder Posten verlinkt die Fachseite, auf der
 * entschieden wird. Der Arbeitsvorrat ist eine **Sicht** (SPEC 2.4, Regel 1:
 * der Ablauf einer Frist erzeugt keinen Statuswechsel, nur Arbeit).
 *
 * Gestaltung, anders als auf den Fachseiten: hier sind `className` erlaubt und
 * gewollt. Eine Fachseite bleibt Fachcode und wird über ihre Elemente
 * gestaltet; die Startseite **ist** Gestaltung — Kacheln, Zeilen, Fristbalken.
 *
 * Datentrennung: die Seite stellt keine eigene Abfrage. Sie zeigt, was
 * `loadWorklist` aus den Ladefunktionen der Fachdienste zusammengestellt hat,
 * und die haben `checkPermission` hinter sich (2.2, 2.3).
 */
import Link from 'next/link'
import { loadWorklist, type WorklistItem } from '../../lib/services/worklist'
import { currentIdentity } from '../identity'

export const dynamic = 'force-dynamic'

const WOCHENTAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag']
const MONATE = [
  'Januar',
  'Februar',
  'März',
  'April',
  'Mai',
  'Juni',
  'Juli',
  'August',
  'September',
  'Oktober',
  'November',
  'Dezember',
]

/** Der Stichtag in Worten: „Montag, 7. Dezember 2026". */
function datumInWorten(tag: string): string {
  const wert = new Date(`${tag}T00:00:00.000Z`)
  const wochentag = WOCHENTAGE[wert.getUTCDay()] ?? ''
  const monat = MONATE[wert.getUTCMonth()] ?? ''
  return `${wochentag}, ${wert.getUTCDate()}. ${monat} ${wert.getUTCFullYear()}`
}

/** Die Restzeit in Worten — „in 12 Tagen", „heute", „seit 3 Tagen überfällig". */
function fristInWorten(posten: WorklistItem): string {
  const rest = posten.remainingDays
  if (rest === null) return 'ohne Termin'
  if (rest < 0) return `seit ${Math.abs(rest)} Tag${Math.abs(rest) === 1 ? '' : 'en'} verstrichen`
  if (rest === 0) return 'heute fällig'
  if (rest === 1) return 'morgen fällig'
  return `in ${rest} Tagen`
}

const ART_WORT: { readonly [K in WorklistItem['kind']]: string } = {
  decision: 'Entscheidung',
  deadline: 'Frist',
  dispute: 'Hakt',
}

export default async function HeutePage() {
  const { identity, hint } = await currentIdentity()

  if (identity === null) {
    return (
      <>
        <h1>Heute</h1>
        <p className="hint">{hint}</p>
      </>
    )
  }

  const vorrat = await loadWorklist(identity)
  const name = identity.user.givenName

  return (
    <>
      <header className="heute__kopf">
        <div>
          <h1>Guten Tag, {name}</h1>
          <h2>{datumInWorten(vorrat.evaluationDate)}</h2>
        </div>
        <p className="heute__zahl">
          <b>{vorrat.items.length}</b>
          <span>
            {vorrat.items.length === 1 ? 'Posten' : 'Posten'} im Arbeitsvorrat
            <br />
            dieser Identität
          </span>
        </p>
      </header>

      <section className="kacheln" aria-label="Lage auf einen Blick">
        {vorrat.tiles.map((kachel) => (
          <article key={kachel.key} className={`kachel kachel--${kachel.tone}`}>
            <b>{kachel.count}</b>
            <strong>{kachel.label}</strong>
            <span className="hint">{kachel.hint}</span>
          </article>
        ))}
      </section>

      <h3>Arbeitsvorrat</h3>
      <p className="hint">
        Überfällig zuerst, dann nach Restzeit. Ein Posten entsteht als <strong>Entscheidung</strong>{' '}
        nur, wenn der Vorgang dieser Identität einen Übergang anbietet (SPEC 4.0) — eine{' '}
        <strong>Frist</strong> wird gezeigt, auch wenn ein anderer handelt (5.1.6). Jeder Titel
        führt auf <strong>den Vorgang</strong> und nicht auf die Liste; entschieden wird dort, diese
        Seite ändert nichts.
      </p>

      {vorrat.items.length === 0 ? (
        <p className="leer">
          Nichts offen. Kein Posten heißt nicht „keine Vorgänge" — es heißt: keiner, der eine
          Entscheidung oder eine Frist dieser Identität trägt.
        </p>
      ) : (
        <ol className="vorrat">
          {vorrat.items.map((posten) => (
            <li key={posten.key} className={`posten posten--${posten.urgency}`}>
              <div className="posten__kopf">
                <span className={`art art--${posten.kind}`}>{ART_WORT[posten.kind]}</span>
                <Link href={`${posten.path}#${posten.anchor}`} className="posten__titel">
                  {posten.subject}
                </Link>
                <span className="posten__frist">{fristInWorten(posten)}</span>
              </div>
              <p className="posten__anliegen">{posten.concern}</p>
              {posten.obstacle === null ? null : (
                <p className="posten__hindernis">{posten.obstacle}</p>
              )}
              <p className="posten__fuss">
                <span>{posten.area}</span>
                <span>{posten.statusLabel}</span>
                {posten.parties === null ? null : <span>{posten.parties}</span>}
                {posten.dueDate === null ? null : <span>Termin {posten.dueDate}</span>}
                <code>{posten.reference}</code>
              </p>
            </li>
          ))}
        </ol>
      )}
    </>
  )
}
