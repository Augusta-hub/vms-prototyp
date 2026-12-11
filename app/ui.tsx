/**
 * Kleine Bausteine der Oberfläche.
 *
 * `Wert` ist der wichtigste: er unterscheidet **drei** Fälle, weil die
 * Sichtbarkeitsregeln aus 2.3 sie unterscheiden — ein Feld ohne Wert, ein Feld
 * ohne Angabe und ein Feld, das diese Rolle **nicht sehen darf**. Das letzte
 * wird benannt und nicht als leer dargestellt: eine Fußnote aus 2.2 ist eine
 * Aussage, keine Lücke.
 */
import type { ReactNode } from 'react'

export function Meldung({
  ok,
  fehler,
}: {
  readonly ok?: string | undefined
  readonly fehler?: string | undefined
}): ReactNode {
  return (
    <>
      {ok !== undefined && ok !== '' ? <p className="meldung">{ok}</p> : null}
      {fehler !== undefined && fehler !== '' ? <p className="fehler">{fehler}</p> : null}
    </>
  )
}

/**
 * Ein Feldwert. `undefined` heißt: eine Fußnote der Zelle zeigt das Feld
 * dieser Rolle nicht (2.2, 2.3). `null` heißt: keine Angabe.
 */
export function Wert({ value }: { readonly value: string | null | undefined }): ReactNode {
  if (value === undefined) return <span className="verdeckt">nicht sichtbar</span>
  if (value === null || value === '') return <span className="verdeckt">—</span>
  return <>{value}</>
}

/** Die Felder, die eine Fußnote dieser Rolle nicht zeigt — ausdrücklich genannt. */
export function Verdeckt({ fields }: { readonly fields: readonly string[] }): ReactNode {
  if (fields.length === 0) return null
  return (
    <p className="hint">
      Für diese Rolle nicht sichtbar (SPEC 2.2, Fußnoten): <code>{fields.join(', ')}</code>
    </p>
  )
}

/**
 * Die Zustände aus Kapitel 4, nach ihrer **Lage** eingefärbt: erledigt,
 * wartend, hakend. Grau bleibt, was weder das eine noch das andere ist (ein
 * Entwurf wartet auf niemanden). Die Farbe ist Zugabe — der Zustand steht
 * ausgeschrieben daneben, weil Farbe allein keine Aussage trägt (2.3).
 */
const STATUS_TON: { readonly [bezeichnung: string]: 'gut' | 'warn' | 'krit' } = {
  aktiv: 'gut',
  freigegeben: 'gut',
  genehmigt: 'gut',
  anerkannt: 'gut',
  zugesagt: 'gut',
  bestätigt: 'gut',
  wirksam: 'gut',
  besetzt: 'gut',
  erfasst: 'warn',
  offen: 'warn',
  eingereicht: 'warn',
  'zur Freigabe eingereicht': 'warn',
  'in Prüfung': 'warn',
  'in Freigabe': 'warn',
  'in Auswahl': 'warn',
  beantragt: 'warn',
  eingeladen: 'warn',
  'dem Kunden vorgelegt': 'warn',
  'Angebot abgegeben': 'warn',
  'Interview vereinbart': 'warn',
  Onboarding: 'warn',
  unterbrochen: 'warn',
  beanstandet: 'krit',
  abgelehnt: 'krit',
  zurückgewiesen: 'krit',
  gesperrt: 'krit',
  abgelaufen: 'krit',
  gekündigt: 'krit',
  storniert: 'krit',
  abgesagt: 'krit',
  'vorzeitig beendet': 'krit',
}

export function Status({ value }: { readonly value: string }): ReactNode {
  const ton = STATUS_TON[value]
  return <span className={ton === undefined ? 'status' : `status status--${ton}`}>{value}</span>
}
