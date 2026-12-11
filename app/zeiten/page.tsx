/**
 * Zeiten — SPEC 3.8 (Objekte) und 4.4 (Statusmodell).
 *
 * Die Seite zeigt, was die gewählte Testidentität sehen und auslösen darf: der
 * Lieferant erfasst und reicht ein ([27], [20]), die Kundenseite entscheidet
 * ihre Stufe ([29]), der Vendor Manager die seine. Welche Stufen es gibt, steht in
 * der Konfiguration des Kunden (3.1) — nicht hier.
 *
 * Drei Dinge macht die Seite ausdrücklich sichtbar, weil sie fachlich tragen:
 *
 *  - die **Erfassungsform** je Position (Tagessumme oder Abschnitt) und die
 *    **Herkunft** jedes Zuschlags (abgeleitet oder angegeben) — Entscheidung
 *    zu *Frage 16*,
 *  - die **Stufenfolge** mit Seite, Rolle und Entscheidung je Stufe, damit
 *    erkennbar ist, dass die Vendor-Manager-Stufe hinzutritt und nichts ersetzt,
 *  - die **Befunde** aus Kapitel 5 zur Zeile, die als Nächstes greift (4.7) —
 *    eine Sperre soll man sehen, bevor man sie auslöst (5.4.6).
 *
 * Eine **Abwesenheitsart** gibt es nicht: erfasst werden ausschließlich
 * produktive Zeiten (Entscheidung zu *Frage 21*).
 */
import {
  loadTimesheetOptions,
  loadTimesheets,
  type TimeEntryView,
  type TimesheetView,
} from '../../lib/services/timesheets'
import { currentIdentity } from '../identity'
import { anker } from '../../lib/worklist/items'
import { Meldung, Status, Wert } from '../ui'
import {
  addTimeEntryAction,
  importJournalAction,
  recordReceiptAction,
  createCorrectionAction,
  createTimesheetAction,
  decideStageAction,
  removeTimeEntryAction,
  reworkTimesheetAction,
  submitTimesheetAction,
} from './actions'

export const dynamic = 'force-dynamic'

export default async function ZeitenPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; fehler?: string }>
}) {
  const params = await searchParams
  const { identity, hint } = await currentIdentity()

  if (identity === null) {
    return (
      <>
        <h1>Zeiten</h1>
        <p className="hint">{hint}</p>
      </>
    )
  }

  const [timesheets, options] = await Promise.all([
    loadTimesheets(identity),
    loadTimesheetOptions(identity),
  ])

  return (
    <>
      <h1>Zeiten (SPEC 3.8, 4.4)</h1>
      <p>
        Stundenjournal, Zeitposition, Freigabeschritt und Zuschlagsart. Das Journal ist der
        Gegenstand der Genehmigung — die Zeitposition trägt <strong>keinen</strong> eigenen Status
        (Fußnote [44]). Erfasst werden <strong>ausschließlich produktive Zeiten</strong>: eine
        Abwesenheitsart gibt es nicht, und damit entsteht hier kein Gesundheitsdatum nach Art. 9
        DSGVO.
      </p>
      <p className="hint">
        Eine Position ist <strong>entweder</strong> eine Tagessumme <strong>oder</strong> ein
        Abschnitt mit Beginn und Ende. Die Form entscheidet, welche Zuschläge sich{' '}
        <strong>ableiten</strong> lassen: aus einer Tagessumme folgt kein Nachtzuschlag — er wäre
        anzugeben, und steht dann als <code>angegeben</code> in der Liste. Die{' '}
        <strong>Rundung</strong> steht im Überlassungsvertrag (Frage 48) — vorbelegt Viertelstunde,
        kaufmännisch, je Kalendertag (3.3) — und wirkt nur bei <strong>minutengenauer</strong>{' '}
        Erfassung: ein <strong>Schichtmodell</strong> rundet nicht, es vereinbart. Auf der Ebene „je
        Kalendertag" steht hier die genaue Dauer und gerundet wird die Tagessumme der Abrechnung
        (3.9).
      </p>
      <Meldung ok={params.ok} fehler={params.fehler} />

      <h2>Stundenjournal</h2>
      {timesheets.length === 0 ? (
        <p className="hint">
          Keine Stundenjournale für diese Identität sichtbar. Das kann beides heißen: es gibt keine,
          oder die Mandantengrenze und die Fußnoten aus 2.2 zeigen sie dieser Rolle nicht (2.3).
        </p>
      ) : (
        timesheets.map((journal) => (
          <Journal
            key={journal.id}
            journal={journal}
            modelle={options.timeModels.find(
              (eintrag) => eintrag.assignmentId === journal.assignmentId,
            )}
          />
        ))
      )}

      <h2>Stundeneingang (3.8, Frage 7)</h2>
      <p className="hint">
        Die erste der drei Schnittstellen:{' '}
        <strong>der Kunde liefert die Zeiten als Stundenjournal, das System liest sie ein</strong>.
        Derselbe Vorgang bringt beides mit — die <strong>Zeiten</strong> und die{' '}
        <strong>Freigabe</strong>: „Das Zumailen der Stundenjournale entspricht gleich der Freigabe
        der Stunden durch den Entleihbetrieb" (Frage 47). Eine{' '}
        <strong>Unterschrift gibt es nicht</strong>; belegt wird der Eingang mit Absender, Zeitpunkt
        und dem eingegangenen Schriftstück. Der Vendor Manager <strong>erfasst</strong> die
        Freigabe, er trifft sie nicht (4.4).
      </p>
      {options.mayCreate ? (
        <form action={importJournalAction}>
          <div className="grid">
            <label className="field">
              Einsatz
              <select name="assignmentId" required>
                {options.assignments.map((einsatz) => (
                  <option key={einsatz.id} value={einsatz.id}>
                    {einsatz.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Abrechnungsperiode
              <select name="billingPeriodId" required>
                {options.periods.map((periode) => (
                  <option key={periode.id} value={periode.id}>
                    {periode.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Eingegangen am
              <input name="receivedAt" type="date" required />
            </label>
            <label className="field">
              Absender beim Kunden
              <input name="senderName" required placeholder="Name oder Stelle" />
            </label>
            <label className="field">
              Eingegangenes Schriftstück (Dateiname)
              <input name="fileName" required placeholder="stundenjournal-2026-11.csv" />
            </label>
            <label className="field">
              Bemerkung (optional)
              <input name="comment" />
            </label>
          </div>
          <label className="field">
            Gelieferte Zeilen
            <textarea
              name="zeilen"
              rows={6}
              required
              placeholder={'2026-11-02;22:00;06:30;30\n2026-11-03;8,5\n2026-11-04'}
            />
          </label>
          <button type="submit">Journal einlesen und einreichen</button>
          <p className="hint">
            Eine Zeile je Tag, getrennt durch Semikolon: <code>Tag;Beginn;Ende;Pause</code>,{' '}
            <code>Tag;Stunden</code> oder nur <code>Tag</code> — dann kommt die{' '}
            <strong>Sollzeit</strong> aus dem Zeitmodell des Einsatzes (3.8). Leerzeilen und Zeilen
            mit <code>#</code> werden übergangen. Jede Zeile durchläuft dieselben Invarianten wie
            eine von Hand erfasste Position; scheitert eine, wird sie <strong>benannt</strong> und
            das Journal bleibt erfasst — eine Lieferung mit Lücke wird nicht eingereicht.
          </p>
        </form>
      ) : null}

      <h2>Anlegen (4.4, — → erfasst)</h2>
      {!options.mayCreate ? (
        <p className="hint">
          Diese Rolle legt keine Stundenjournale an. Nach 2.2 tun das <code>AN</code> (offene Frage
          4), <code>LD</code> und <code>MD</code> im Namen des Leiharbeitnehmers ([27]).
        </p>
      ) : options.periods.length === 0 ? (
        <p className="hint">
          Keine offene Abrechnungsperiode. Ohne sie wird nicht erfasst (3.9, 4.4).
        </p>
      ) : (
        <form action={createTimesheetAction}>
          <p>
            <label htmlFor="assignmentId">Einsatz: </label>
            <select id="assignmentId" name="assignmentId" required>
              {options.assignments.map((einsatz) => (
                <option key={einsatz.id} value={einsatz.id}>
                  {einsatz.label}
                </option>
              ))}
            </select>{' '}
            <label htmlFor="billingPeriodId">Periode: </label>
            <select id="billingPeriodId" name="billingPeriodId" required>
              {options.periods.map((periode) => (
                <option key={periode.id} value={periode.id}>
                  {periode.label}
                </option>
              ))}
            </select>{' '}
            <button type="submit">Stundenjournal anlegen</button>
          </p>
          <p className="hint">
            Der Zeitraum des Journals ist der Schnitt aus Periode und Einsatz: ein Einsatz, der
            mitten in der Periode beginnt, trägt keine Zeiten davor.
          </p>
        </form>
      )}

      <h2>Zuschlagsarten (3.8, Katalog)</h2>
      {options.premiumTypes.length === 0 ? (
        <p className="hint">Kein Katalog sichtbar — die Zeile zu 3.8 gibt dieser Rolle kein `L`.</p>
      ) : (
        <table>
          <caption>
            Die <strong>Ableitungsgrundlage</strong> sagt, woraus sich die Zuschlagsstunden rechnen
            lassen. <code>weeklyTotal</code> und <code>manual</code> sind aus einer einzelnen
            Position nie ableitbar; <code>calendarDay</code> ohne Wochentage — der Feiertag — hier
            noch nicht: entschieden ist er als <strong>abgeleitet</strong> aus dem Kalender, den das
            System seit Frage 59 selbst führt (Frage 51, 4.0), angewandt wird das noch nicht. Bis
            dahin ist der Feiertagszuschlag <code>angegeben</code>.
          </caption>
          <thead>
            <tr>
              <th>Kürzel</th>
              <th>Bezeichnung</th>
              <th>Ableitungsgrundlage</th>
            </tr>
          </thead>
          <tbody>
            {options.premiumTypes.map((art) => (
              <tr key={art.id}>
                <td>
                  <code>{art.code}</code>
                </td>
                <td>{art.name}</td>
                <td>
                  <code>{art.derivationBasis}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}

/** Die Positionsart in Worten (3.8, *Frage 61*). */
const ART_TEXT: Readonly<Record<TimeEntryView['kind'], string>> = {
  work: 'Arbeitszeit',
  shiftTarget: 'Sollzeit',
  additionalWork: 'Mehrarbeit',
  shortTime: 'Minderzeit',
}

function Journal({
  journal,
  modelle,
}: {
  readonly journal: TimesheetView
  readonly modelle:
    | {
        readonly defaultId: string | null
        readonly models: readonly { readonly id: string; readonly label: string }[]
      }
    | undefined
}) {
  const stufeOffen = journal.approvals.find((stufe) => stufe.decision === null)
  const kannEntscheiden = journal.availableTransitions.some(
    (uebergang) =>
      uebergang.name === 'approve' ||
      uebergang.name === 'approveStage' ||
      uebergang.name === 'reject',
  )
  const kannEinreichen = journal.availableTransitions.some(
    (uebergang) => uebergang.name === 'submit',
  )
  const kannNacharbeiten = journal.availableTransitions.some(
    (uebergang) => uebergang.name === 'rework',
  )
  // Eine Korrekturfassung entsteht nur zu einem **genehmigten** Journals und nur
  // einmal (4.4, 3.13). Sie ist ein eigener Vorgang und deshalb kein Übergang
  // in `availableTransitions`: für sie gilt `A`, nicht `Ä` ([28]).
  const kannKorrigieren = journal.status === 'approved' && !journal.hasCorrection

  return (
    <section id={anker('timesheet', journal.id)}>
      <h3>
        {journal.timesheetNumber} <Status value={journal.statusLabel} />
      </h3>
      <p>
        Einsatz {journal.assignmentNumber} · {journal.candidate} · {journal.customer} ·{' '}
        {journal.supplier}
        <br />
        Zeitraum {journal.period} in Periode {journal.periodNumber} (
        {journal.periodStatus === 'open' ? 'offen' : 'geschlossen'}) · erfasst von{' '}
        {journal.recordedBy}
        <br />
        <strong>{journal.totalHours.toFixed(2)} Stunden</strong>
        {journal.totalPremiumHours.length === 0
          ? ''
          : ` · Zuschläge: ${journal.totalPremiumHours
              .map((summe) => `${summe.code} ${summe.hours.toFixed(2)} h`)
              .join(', ')}`}
        {journal.crossTenant ? (
          <>
            <br />
            <span className="hint">Zugriff über die Mandantengrenze (2.3) — protokolliert</span>
          </>
        ) : null}
        {journal.isCorrectionOf === null ? null : (
          <>
            <br />
            <span className="hint">Korrekturfassung eines früheren Journals ([28], 4.4)</span>
          </>
        )}
      </p>

      <table>
        <caption>Zeitpositionen (3.8)</caption>
        <thead>
          <tr>
            <th>Tag</th>
            <th>Art</th>
            <th>Zeitmodell</th>
            <th>Form</th>
            <th>Beginn</th>
            <th>Ende</th>
            <th>Pause</th>
            <th>Stunden</th>
            <th>Zuschläge</th>
            <th>Bemerkung</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {journal.entries.length === 0 ? (
            <tr>
              <td colSpan={11}>
                Keine Position. Ein Journal ohne Position lässt sich nicht einreichen (4.4).
              </td>
            </tr>
          ) : (
            journal.entries.map((position) => (
              <tr key={position.id}>
                <td>{position.workDate}</td>
                <td>
                  <code>{ART_TEXT[position.kind]}</code>
                </td>
                <td>
                  <Wert value={position.timeModel} />
                </td>
                <td>
                  <code>{position.form === 'interval' ? 'Abschnitt' : 'Tagessumme'}</code>
                </td>
                <td>
                  <Wert value={position.startTime} />
                </td>
                <td>
                  <Wert value={position.endTime} />
                </td>
                <td>
                  <Wert
                    value={position.breakMinutes === null ? null : `${position.breakMinutes} min`}
                  />
                </td>
                <td>
                  {position.kind === 'shortTime' ? '−' : ''}
                  {position.hours.toFixed(2)}
                </td>
                <td>
                  {position.premiums.length === 0 ? (
                    <Wert value={null} />
                  ) : (
                    <ul>
                      {position.premiums.map((zuschlag) => (
                        <li key={zuschlag.code}>
                          {zuschlag.code} {zuschlag.hours.toFixed(2)} h —{' '}
                          <code>{zuschlag.origin === 'derived' ? 'abgeleitet' : 'angegeben'}</code>
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
                <td>
                  <Wert value={position.note} />
                  {position.violations.length === 0 ? null : (
                    <ul>
                      {position.violations.map((verletzung) => (
                        <li key={verletzung} className="fehler">
                          {verletzung}
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
                <td>
                  {journal.status === 'recorded' ? (
                    <form action={removeTimeEntryAction}>
                      <input type="hidden" name="timeEntryId" value={position.id} />
                      <button type="submit">entfernen</button>
                    </form>
                  ) : null}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {journal.approvals.length === 0 ? null : (
        <table>
          <caption>
            Freigabestufen (3.1, 4.4) — die Folge kommt aus der Konfiguration des Kunden; das
            Rollenkürzel ist beim Einreichen kopiert worden.
          </caption>
          <thead>
            <tr>
              <th>Stufe</th>
              <th>Seite</th>
              <th>Rolle</th>
              <th>Entscheidung</th>
              <th>am</th>
              <th>Bemerkung</th>
            </tr>
          </thead>
          <tbody>
            {journal.approvals.map((stufe) => (
              <tr key={stufe.level}>
                <td>{stufe.level}</td>
                <td>{stufe.side === 'customer' ? 'Kunde' : 'Vendor Manager'}</td>
                <td>
                  <code>{stufe.roleCode}</code>
                </td>
                <td>
                  {stufe.decision === null ? (
                    <span className="hint">offen</span>
                  ) : (
                    <Status value={stufe.decision === 'approved' ? 'genehmigt' : 'abgelehnt'} />
                  )}
                </td>
                <td>
                  <Wert value={stufe.decidedAt} />
                </td>
                <td>
                  <Wert value={stufe.comment} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {journal.findings.length === 0 ? null : (
        <ul>
          {journal.findings.map((befund) => (
            <li
              key={`${befund.check}-${befund.row}`}
              className={befund.satisfied ? 'hint' : 'fehler'}
            >
              <strong>
                {befund.row} ({befund.effect})
              </strong>
              : {befund.message}
            </li>
          ))}
        </ul>
      )}

      {journal.receipt === null ? (
        journal.customerApprovalMode === 'journalReceipt' ? (
          <p className="hint">
            <strong>Kein Journaleingang.</strong> Dieser Kunde führt die Kundenstufe über den
            Eingang (3.1, 4.4): er prüft die Stunden selbst und sendet das Journal. Ohne erfassten
            Eingang lässt sich das Journal nicht einreichen — die Kundenstufe hätte keine Grundlage.
          </p>
        ) : null
      ) : (
        <p className="meldung">
          <strong>Journaleingang:</strong> {journal.receipt.senderName} am{' '}
          {journal.receipt.receivedAt}, Schriftstück <code>{journal.receipt.documentNumber}</code>
          {journal.receipt.comment === null ? null : ` — ${journal.receipt.comment}`}. Damit ist die
          Kundenstufe belegt (4.4, Frage 47); eine Unterschrift gibt es nicht.
        </p>
      )}

      {journal.status === 'recorded' && journal.receipt === null ? (
        <details>
          <summary>Journaleingang erfassen (3.8)</summary>
          <form action={recordReceiptAction}>
            <input type="hidden" name="timesheetId" value={journal.id} />
            <div className="grid">
              <label className="field">
                Eingegangen am
                <input name="receivedAt" type="date" required />
              </label>
              <label className="field">
                Absender beim Kunden
                <input name="senderName" required />
              </label>
              <label className="field">
                Eingegangenes Schriftstück (Dateiname)
                <input name="fileName" required />
              </label>
              <label className="field">
                Bemerkung (optional)
                <input name="comment" />
              </label>
            </div>
            <button type="submit">Eingang erfassen</button>
          </form>
          <p className="hint">
            Der Eingang wird <strong>vor</strong> dem Einreichen erfasst: die Freigabestufen
            entstehen mit der Einreichung, und er trägt die Kundenstufe (4.4).
          </p>
        </details>
      ) : null}

      {journal.status === 'recorded' ? (
        <form action={addTimeEntryAction}>
          <input type="hidden" name="timesheetId" value={journal.id} />
          <p>
            <label htmlFor={`workDate-${journal.id}`}>Tag: </label>
            <input id={`workDate-${journal.id}`} name="workDate" type="date" required />{' '}
            <label htmlFor={`timeModelId-${journal.id}`}>Zeitmodell: </label>
            <select
              id={`timeModelId-${journal.id}`}
              name="timeModelId"
              defaultValue={modelle?.defaultId ?? ''}
            >
              <option value="">— keines (erfasste Zeiten) —</option>
              {(modelle?.models ?? []).map((modell) => (
                <option key={modell.id} value={modell.id}>
                  {modell.label}
                </option>
              ))}
            </select>{' '}
            <label htmlFor={`entryKind-${journal.id}`}>Art: </label>
            <select id={`entryKind-${journal.id}`} name="entryKind">
              <option value="">— nach Modell —</option>
              <option value="shiftTarget">Sollzeit aus dem Fenster</option>
              <option value="additionalWork">Mehrarbeit (zählt hinzu)</option>
              <option value="shortTime">Minderzeit (zieht ab)</option>
              <option value="work">Arbeitszeit (ohne Schichtmodell)</option>
            </select>{' '}
            <label htmlFor={`startTime-${journal.id}`}>Beginn: </label>
            <input
              id={`startTime-${journal.id}`}
              name="startTime"
              placeholder="22:00"
              size={5}
            />{' '}
            <label htmlFor={`endTime-${journal.id}`}>Ende: </label>
            <input id={`endTime-${journal.id}`} name="endTime" placeholder="06:00" size={5} />{' '}
            <label htmlFor={`breakMinutes-${journal.id}`}>Pause (min): </label>
            <input id={`breakMinutes-${journal.id}`} name="breakMinutes" size={4} />{' '}
            <label htmlFor={`hours-${journal.id}`}>oder Stunden: </label>
            <input id={`hours-${journal.id}`} name="hours" size={5} placeholder="8" />{' '}
            <label htmlFor={`note-${journal.id}`}>Bemerkung: </label>
            <input id={`note-${journal.id}`} name="note" size={20} />{' '}
            <button type="submit">Position anlegen</button>
          </p>
          <p className="hint">
            Beginn und Ende <strong>beide oder keines</strong>. Mit beiden entsteht ein Abschnitt,
            und die Stunden werden gerechnet — das Feld „Stunden" bleibt dann leer. Ohne beide
            entsteht eine Tagessumme, und dann ist „Stunden" die Menge.
          </p>
          <p className="hint">
            Unter einem <strong>Schichtmodell</strong> kommt die <strong>Sollzeit</strong> aus dem
            Fenster des Wochentags abzüglich der Pausenfenster — Beginn, Ende und Stunden sind dann
            keine Eingabe (3.8, <em>Frage 61</em>). Weicht der Tag ab, wird die Abweichung als{' '}
            <strong>eigene Position</strong> erfasst: Mehrarbeit zählt hinzu, Minderzeit zieht ab,
            und die Sollzeit bleibt stehen. Bei <strong>minutengenauer</strong> Erfassung gilt die
            Rundung aus dem Überlassungsvertrag (3.3, <em>Frage 48</em>).
          </p>
        </form>
      ) : null}

      {kannEinreichen ? (
        <form action={submitTimesheetAction}>
          <input type="hidden" name="timesheetId" value={journal.id} />
          <p>
            <button type="submit">einreichen (4.4)</button>{' '}
            <span className="hint">
              Die Einreichung ist zugleich die Erklärung, dass der Zeitraum vollständig erfasst ist
              — ableitbar ist das nicht (Entscheidung zu Frage 21).
            </span>
          </p>
        </form>
      ) : null}

      {kannNacharbeiten ? (
        <form action={reworkTimesheetAction}>
          <input type="hidden" name="timesheetId" value={journal.id} />
          <p>
            <label htmlFor={`basis-${journal.id}`}>Grundlage: </label>
            <select id={`basis-${journal.id}`} name="basis" defaultValue="customerJournal">
              <option value="customerJournal">neues, korrigiertes Stundenjournal des Kunden</option>
              <option value="customerConsent">Zustimmung des Kunden</option>
            </select>{' '}
            <label htmlFor={`note-${journal.id}`}>Belegt durch: </label>
            <input id={`note-${journal.id}`} name="note" size={28} required />{' '}
            <button type="submit">nacharbeiten (4.4)</button>
          </p>
          <p>
            <span className="hint">
              Die Nacharbeit läuft über den Vendor Manager und setzt eine Grundlage von der
              Kundenseite voraus (Entscheidung zu Frage 49). Die Freigabeschritte werden dabei
              verworfen.
            </span>
          </p>
        </form>
      ) : null}

      {kannKorrigieren ? (
        <form action={createCorrectionAction}>
          <input type="hidden" name="timesheetId" value={journal.id} />
          <p>
            <label htmlFor={`reason-${journal.id}`}>Begründung der Korrektur: </label>
            <input id={`reason-${journal.id}`} name="reason" size={32} required />{' '}
            <button type="submit">Korrekturfassung anlegen (4.4)</button>
          </p>
          <p className="hint">
            Der einzige Weg, genehmigte Zeiten zu ändern ([28]). Die Positionen werden übernommen;
            das ersetzte Journal bleibt genehmigt, bis die Fassung genehmigt ist — dann steht es auf
            „korrigiert", und ein Beleg über die alten Zeiten ist zu stornieren (4.5.2).
          </p>
        </form>
      ) : null}

      {kannEntscheiden && stufeOffen !== undefined ? (
        <form action={decideStageAction}>
          <input type="hidden" name="timesheetId" value={journal.id} />
          <p>
            Offene Stufe {stufeOffen.level} (<code>{stufeOffen.roleCode}</code>):{' '}
            <label htmlFor={`comment-${journal.id}`}>Bemerkung: </label>
            <input id={`comment-${journal.id}`} name="comment" size={24} />{' '}
            <label htmlFor={`rejectionReason-${journal.id}`}>Ablehnungsgrund: </label>
            <input id={`rejectionReason-${journal.id}`} name="rejectionReason" size={24} />
          </p>
          <p>
            <button type="submit" name="decision" value="approved">
              Stufe genehmigen
            </button>{' '}
            <button type="submit" name="decision" value="rejected">
              ablehnen
            </button>{' '}
            <span className="hint">
              Ob daraus „Stufe genehmigen" oder „genehmigen" wird, entscheidet die Lage: nur die
              letzte offene Stufe führt nach „genehmigt" (4.4).
            </span>
          </p>
        </form>
      ) : null}
    </section>
  )
}
