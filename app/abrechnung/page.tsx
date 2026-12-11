/**
 * Abrechnung — SPEC 3.9 (Objekte) und 4.5 (Statusmodelle).
 *
 * **Ein** Datensatz, zwei Sichten (3.9, Frage 62): die Aufstellung gehört
 * Entleiher und Verleiher gemeinsam, der Vendor Manager führt sie. Er erstellt,
 * prüft, gibt frei, klärt und storniert; **beide Parteien** beanstanden — `KE`
 * für den Entleiher ([31]), `LD` für den Verleiher ([32]) —, und **bestätigt**
 * wird nur von `LD`: die Rechnung stellt der Verleiher, also bestätigt er ihre
 * Grundlage. `KB` und `KG` sehen die Aufstellung nicht.
 *
 * Vier Dinge macht die Seite ausdrücklich sichtbar, weil sie fachlich tragen:
 *
 *  - die **Herkunft jeder Menge**: jede Position nennt ihr Stundenjournal,
 *    ihren Einsatz und ihren **Leistungstag**, und nichts davon ist eine
 *    Eingabe (3.9),
 *  - die **Herkunft jedes Preises**: kommt er aus der Preisanlage des Kunden
 *    (3.3) oder aus einem genehmigten abweichenden Satz am Einsatz (Frage 17)?
 *  - die **Befunde** aus Kapitel 5 (Q38 bis Q40) — an der Aufstellung **keine
 *    Sperre**, weil die Leistung erbracht ist (5.5.5),
 *  - den **Stand der Periode**: was ihrem Schluss noch entgegensteht, steht
 *    da, statt nur einen Knopf zu verstecken (Frage 24).
 */
import {
  loadBillingStatements,
  loadBillingOptions,
  loadBillingPeriods,
  type BillingStatementView,
  type BillingPeriodView,
} from '../../lib/services/billing'
import { currentIdentity } from '../identity'
import { anker } from '../../lib/worklist/items'
import { Meldung, Status, Wert } from '../ui'
import {
  cancelStatementAction,
  closePeriodAction,
  createStatementAction,
  openPeriodAction,
  transitionStatementAction,
} from './actions'

export const dynamic = 'force-dynamic'

/**
 * Beträge mit **zwei** Nachkommastellen (Entscheidung zu Frage 53: kaufmännisch
 * je Position, `netAmount` ist die Summe der gerundeten Positionen), Preise mit
 * bis zu **vier** — Konditionen werden mit vier Stellen geführt (3.3), gerundet
 * wird erst der Betrag.
 */
const EURO = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const SATZ = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 4 })

export default async function AbrechnungPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; fehler?: string }>
}) {
  const params = await searchParams
  const { identity, hint } = await currentIdentity()

  if (identity === null) {
    return (
      <>
        <h1>Abrechnung</h1>
        <p className="hint">{hint}</p>
      </>
    )
  }

  const [statements, periods, options] = await Promise.all([
    loadBillingStatements(identity),
    loadBillingPeriods(identity),
    loadBillingOptions(identity),
  ])

  return (
    <>
      <h1>Abrechnung (SPEC 3.9, 4.5)</h1>
      <p>
        Abrechnungsperiode, Abrechnungsaufstellung und Aufstellungsposition. Die Aufstellung bildet
        ab, was <strong>genehmigte</strong> Zeiten und die Preisanlage ergeben; sie ist{' '}
        <strong>kein Zahlungsvorgang</strong> und <strong>keine Rechnung</strong> (1.4) — die
        Rechnung stellt der Verleiher dem Entleiher selbst, auf Grundlage des Überlassungsvertrags
        (1.2). Es gibt <strong>eine</strong> Aufstellung je Periode, Kunde und Lieferant, mit zwei
        Sichten: der Vendor Manager erstellt und führt sie, der Lieferant bestätigt, beide Parteien
        beanstanden (3.9, 4.5.2).
      </p>

      <Meldung ok={params.ok} fehler={params.fehler} />

      <h2>Abrechnungsperioden (3.9, 4.5.1)</h2>
      {periods.length === 0 ? (
        <p className="hint">Keine Periode sichtbar.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nummer</th>
              <th>Kunde</th>
              <th>Zeitraum</th>
              <th>Schlusstermin</th>
              <th>Status</th>
              <th>offene Journale</th>
              <th>nicht abgegebene Aufstellungen</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {periods.map((periode) => (
              <Periode key={periode.id} periode={periode} />
            ))}
          </tbody>
        </table>
      )}

      {options.mayOpenPeriod ? (
        <form action={openPeriodAction}>
          <p>
            <label htmlFor="periodNumber">Nummer: </label>
            <input id="periodNumber" name="periodNumber" required placeholder="2026-12" />{' '}
            <label htmlFor="periodFrom">von: </label>
            <input id="periodFrom" name="periodFrom" type="date" required />{' '}
            <label htmlFor="periodTo">bis: </label>
            <input id="periodTo" name="periodTo" type="date" required />{' '}
            <label htmlFor="closingDate">Schlusstermin: </label>
            <input id="closingDate" name="closingDate" type="date" required />{' '}
            <button type="submit">Periode öffnen</button>
          </p>
          <p className="hint">
            Das Öffnen ist ein <strong>Übergang</strong> und keine Anlage: Fußnote [33] nennt
            „Öffnen und Schließen" ausdrücklich als Statusvorgang, und die Matrix gibt dem{' '}
            <code>MD</code> auf dieser Zeile kein <code>A</code>. Geschlossen ist ein{' '}
            <strong>Endzustand</strong> — es gibt keinen Weg zurück (4.5.1).
          </p>
        </form>
      ) : null}

      {options.mayCreate ? (
        <>
          <h2>Aufstellung erstellen (4.5.2)</h2>
          {options.billable.length === 0 ? (
            <p className="hint">
              In keiner offenen Periode liegen genehmigte, noch nicht abgerechnete Stundenjournale.
              Eine Aufstellung entsteht ausschließlich aus genehmigten Journalen (3.9, 4.4).
            </p>
          ) : (
            <table>
              <caption>
                Was abzurechnen ist: gezählt, nicht geschätzt — je Periode, Kunde und Lieferant. Ein
                Journal, das schon auf einer nicht stornierten Aufstellung steht, ist abgerechnet;
                ein Storno gibt es wieder frei (4.5.2).
              </caption>
              <thead>
                <tr>
                  <th>Periode</th>
                  <th>Kunde</th>
                  <th>Lieferant</th>
                  <th>Journal</th>
                </tr>
              </thead>
              <tbody>
                {options.billable.map((zeile) => (
                  <tr key={`${zeile.periodId}-${zeile.customerId}-${zeile.supplierId}`}>
                    <td>{zeile.periodNumber}</td>
                    <td>{zeile.customer}</td>
                    <td>{zeile.supplier}</td>
                    <td>{zeile.timesheetCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <form action={createStatementAction}>
            <p>
              <label htmlFor="billingPeriodId">Periode: </label>
              <select id="billingPeriodId" name="billingPeriodId" required>
                {options.periods.map((periode) => (
                  <option key={periode.id} value={periode.id}>
                    {periode.label}
                  </option>
                ))}
              </select>
            </p>
            <p>
              <label htmlFor="customerId">Entleiher: </label>
              <select id="customerId" name="customerId" required>
                {options.customers.map((kunde) => (
                  <option key={kunde.id} value={kunde.id}>
                    {kunde.label}
                  </option>
                ))}
              </select>{' '}
              <label htmlFor="supplierId">Verleiher: </label>
              <select id="supplierId" name="supplierId" required>
                {options.suppliers.map((lieferant) => (
                  <option key={lieferant.id} value={lieferant.id}>
                    {lieferant.label}
                  </option>
                ))}
              </select>{' '}
              <button type="submit">Aufstellung erstellen</button>
            </p>
            <p className="hint">
              <strong>Beide Parteien sind Pflicht</strong>, denn abgerechnet wird je Periode,
              Entleiher und Verleiher — und der <strong>Überlassungsvertrag</strong> der beiden muss
              den Zeitraum decken, sonst entsteht keine Aufstellung (3.9, 4.5.2). Einen{' '}
              <strong>Steuersatz gibt es nicht</strong>: die Aufstellung ist netto, die Umsatzsteuer
              gehört auf die Rechnung des Verleihers (1.2, Frage 52 damit gegenstandslos). Beträge
              werden <strong>je Position</strong> kaufmännisch auf zwei Nachkommastellen gerundet
              (Frage 53).
            </p>
          </form>
        </>
      ) : null}

      <h2>Abrechnungsaufstellungen (3.9, 4.5.2)</h2>
      {statements.length === 0 ? (
        <p className="hint">Keine Aufstellung sichtbar.</p>
      ) : (
        statements.map((aufstellung) => (
          <Aufstellung key={aufstellung.id} aufstellung={aufstellung} />
        ))
      )}
    </>
  )
}

function Periode({ periode }: { readonly periode: BillingPeriodView }) {
  return (
    <tr id={anker('period', periode.id)}>
      <td>{periode.periodNumber}</td>
      <td>
        <Wert value={periode.customer} />
      </td>
      <td>{periode.period}</td>
      <td>{periode.closingDate}</td>
      <td>
        <Status value={periode.statusLabel} />
      </td>
      <td>{periode.undecidedTimesheets}</td>
      <td>{periode.unfinishedStatements}</td>
      <td>
        {periode.status === 'closed' ? null : periode.mayClose ? (
          <form action={closePeriodAction}>
            <input type="hidden" name="billingPeriodId" value={periode.id} />
            <button type="submit">schließen (4.5.1)</button>
          </form>
        ) : (
          <span className="hint">
            <Wert value={periode.closeObstacle} />
          </span>
        )}
      </td>
    </tr>
  )
}

function Aufstellung({ aufstellung }: { readonly aufstellung: BillingStatementView }) {
  const kann = (name: string) => aufstellung.availableTransitions.some((u) => u.name === name)
  const beanstandung = aufstellung.availableTransitions.find((u) => u.name === 'dispute')

  return (
    <section id={anker('statement', aufstellung.id)}>
      <h3>
        {aufstellung.statementNumber} <Status value={aufstellung.statusLabel} />
      </h3>
      <p>
        {aufstellung.customer} ← {aufstellung.supplier} · Überlassungsvertrag{' '}
        <code>{aufstellung.agreementNumber}</code>
        <br />
        Periode {aufstellung.periodNumber} (
        {aufstellung.periodStatus === 'open' ? 'offen' : 'geschlossen'}) · Aufstellungsdatum{' '}
        {aufstellung.issueDate} · erstellt von {aufstellung.createdBy}
        <br />
        <strong>
          {EURO.format(aufstellung.netAmount)} {aufstellung.currency} netto
        </strong>{' '}
        — ohne Umsatzsteuer: die Rechnung stellt der Verleiher selbst (1.2). Gebühr des Vendor
        Managers {EURO.format(aufstellung.feeAmount)} {aufstellung.currency} (
        {aufstellung.feeRatePercent} % von {EURO.format(aufstellung.feeBase)}), ausgewiesen und
        nicht gestellt.
        <br />
        Stundenjournal: {aufstellung.timesheetNumbers.join(', ')}
        {aufstellung.releasedAt === null ? null : (
          <>
            <br />
            Freigegeben am {aufstellung.releasedAt} · Prüffrist bis{' '}
            <Wert value={aufstellung.reviewDeadline} />
            {aufstellung.withinReviewDeadline
              ? ''
              : ' — abgelaufen: die Aufstellung gilt als akzeptiert, solange keine Beanstandung erfolgte (4.5.2)'}
          </>
        )}
        {aufstellung.cancellationOf === null ? null : (
          <>
            <br />
            <span className="hint">Stornoaufstellung zu {aufstellung.cancellationOf} (3.9)</span>
          </>
        )}
        {aufstellung.cancelledBy === null ? null : (
          <>
            <br />
            <span className="hint">Storniert durch {aufstellung.cancelledBy} (3.9)</span>
          </>
        )}
        {aufstellung.replacedTimesheets.length === 0 ? null : (
          <>
            <br />
            <span className="fehler">
              Ersetzte Journale: {aufstellung.replacedTimesheets.join(', ')} — eine Korrekturfassung
              ist genehmigt worden. Die Aufstellung ist zu stornieren und neu zu erstellen (4.5.2).
            </span>
          </>
        )}
        {aufstellung.crossTenant ? (
          <>
            <br />
            <span className="hint">Zugriff über die Mandantengrenze (2.3) — protokolliert</span>
          </>
        ) : null}
      </p>

      <table>
        <caption>
          Aufstellungspositionen (3.9) — eine Position je <strong>Leistungstag</strong> und
          Leistung: jede Menge kommt aus einem Stundenjournal, jeder Preis aus der Preisanlage, die
          an diesem Tag galt, oder aus einem genehmigten abweichenden Satz am Einsatz. Eine
          Preisrunde wirkt damit vom Stichtag an, ohne die Tage davor zu verändern (3.3).
        </caption>
        <thead>
          <tr>
            <th>Leistungstag</th>
            <th>Stundenjournal</th>
            <th>Einsatz</th>
            <th>Leistung</th>
            <th>Menge</th>
            <th>Einzelpreis</th>
            <th>Betrag</th>
            <th>Kostenstelle</th>
            <th>Preisherkunft</th>
          </tr>
        </thead>
        <tbody>
          {aufstellung.items.map((position, index) => (
            <tr
              key={`${position.timesheetNumber}-${position.serviceDate}-${
                position.premium ?? 'grund'
              }-${index}`}
            >
              <td>{position.serviceDate}</td>
              <td>{position.timesheetNumber}</td>
              <td>{position.assignmentNumber}</td>
              <td>{position.premium === null ? 'Grundleistung' : position.premium}</td>
              <td>{position.quantity.toFixed(2)} h</td>
              <td>{SATZ.format(position.unitPrice)}</td>
              <td>{EURO.format(position.amount)}</td>
              <td>
                <Wert value={position.costCenter} />
              </td>
              <td>
                <code>{position.fromRateCard ? 'Preisanlage' : 'abweichender Satz'}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {aufstellung.findings.length === 0 ? null : (
        <ul>
          {aufstellung.findings.map((befund) => (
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

      {aufstellung.disputeReason === null ? null : (
        <p className="fehler">
          Beanstandung: {aufstellung.disputeReason}
          {aufstellung.disputeResolutionNote === null ? null : (
            <>
              <br />
              Klärung: {aufstellung.disputeResolutionNote}
            </>
          )}
        </p>
      )}
      {aufstellung.cancellationReason === null ? null : (
        <p className="hint">Stornogrund: {aufstellung.cancellationReason}</p>
      )}

      {kann('review') || kann('release') || kann('confirm') ? (
        <form action={transitionStatementAction}>
          <input type="hidden" name="billingStatementId" value={aufstellung.id} />
          <p>
            {kann('review') ? (
              <>
                <button type="submit" name="transition" value="review">
                  prüfen (4.5.2)
                </button>{' '}
              </>
            ) : null}
            {kann('release') ? (
              <>
                <button type="submit" name="transition" value="release">
                  freigeben (4.5.2)
                </button>{' '}
              </>
            ) : null}
            {kann('confirm') ? (
              <>
                <button type="submit" name="transition" value="confirm">
                  Aufstellung bestätigen ([32])
                </button>{' '}
              </>
            ) : null}
          </p>
          {kann('release') ? (
            <p className="hint">
              Die Freigabe trägt das Vier-Augen-Prinzip: wer die Aufstellung erstellt hat, gibt sie
              nicht frei ([30], 2.4 Regel 5). Dem Ersteller wird der Knopf deshalb nicht angeboten.
            </p>
          ) : null}
        </form>
      ) : null}

      {beanstandung === undefined ? null : (
        <form action={transitionStatementAction}>
          <input type="hidden" name="billingStatementId" value={aufstellung.id} />
          <input type="hidden" name="transition" value={beanstandung.name} />
          <p>
            <label htmlFor={`disputeReason-${aufstellung.id}`}>Beanstandungsgrund: </label>
            <input
              id={`disputeReason-${aufstellung.id}`}
              name="disputeReason"
              size={32}
              required
            />{' '}
            <button type="submit">{beanstandung.label}</button>
          </p>
          <p className="hint">
            Die Statusführung bleibt beim Vendor Manager ([31], [32]) — eine Partei beanstandet, sie
            führt die Aufstellung nicht. Nach Ablauf der Prüffrist ist das nicht mehr möglich
            (4.5.2).
          </p>
        </form>
      )}

      {kann('clarify') ? (
        <form action={transitionStatementAction}>
          <input type="hidden" name="billingStatementId" value={aufstellung.id} />
          <input type="hidden" name="transition" value="clarify" />
          <p>
            <label htmlFor={`resolution-${aufstellung.id}`}>Klärung: </label>
            <input
              id={`resolution-${aufstellung.id}`}
              name="disputeResolutionNote"
              size={32}
              required
            />{' '}
            <button type="submit">Beanstandung klären (4.5.2)</button>
          </p>
          <p className="hint">
            Die Klärung führt zurück in die <strong>Prüfung</strong>, nicht in die Freigabe:
            freigegeben wird erneut, mit erneutem Vier-Augen-Prinzip. Haben sich die Zeiten
            geändert, muss die Korrekturfassung genehmigt sein (4.4).
          </p>
        </form>
      ) : null}

      {kann('cancel') ? (
        <form action={cancelStatementAction}>
          <input type="hidden" name="billingStatementId" value={aufstellung.id} />
          <p>
            <label htmlFor={`cancellationReason-${aufstellung.id}`}>Stornogrund: </label>
            <input
              id={`cancellationReason-${aufstellung.id}`}
              name="cancellationReason"
              size={32}
              required
            />{' '}
            <button type="submit">stornieren (4.5.2)</button>
          </p>
          <p className="hint">
            Der Storno erzeugt eine <strong>neue</strong> Aufstellung mit der Gegenbuchung — auch
            Nettosumme, Gebührenbemessung und Gebühr kehren das Vorzeichen; die alte bleibt
            erhalten, und die Nummern bleiben lückenlos (3.9). Die Stundenjournale sind danach
            wieder abrechenbar.
          </p>
        </form>
      ) : null}
    </section>
  )
}
