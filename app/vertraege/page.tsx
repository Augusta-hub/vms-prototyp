/**
 * Überlassungsverträge — SPEC **3.3** (Objekt) und **4.8.2** (Statusmodell).
 *
 * Die Seite zeigt den Vertrag, aus dem überlassen wird: zwischen **einem**
 * Entleiher und **einem** Verleiher (§ 12 AÜG). Der Vendor Manager ist nicht
 * Partei (1.2) — er legt an, pflegt, bittet um Freigabe, zieht zurück und
 * erfasst die Kündigung; **freigeben** können nur die Parteien selbst
 * ([49]).
 *
 * Drei Dinge macht sie ausdrücklich sichtbar:
 *
 *  - **was einer Freigabebitte entgegensteht** — in der Sprache der
 *    Spezifikation, nicht als fehlender Knopf (dieselbe Linie wie 5.4.6),
 *  - **die beiden Freigabevermerke** mit Person und Tag: § 126b BGB verlangt
 *    die Nennung des Erklärenden,
 *  - **die Urkunde im Wortlaut**, sobald die zweite Freigabe sie
 *    festgeschrieben hat (3.10, Textform).
 */
import {
  loadTemporaryWorkAgreements,
  loadTemporaryWorkAgreementOptions,
  type TemporaryWorkAgreementOptions,
  type TemporaryWorkAgreementView,
} from '../../lib/services/temporaryWorkAgreements'
import { currentIdentity } from '../identity'
import { Meldung, Status, Wert } from '../ui'
import {
  createAgreementAction,
  transitionAgreementAction,
  updateAgreementAction,
} from './actions'

export const dynamic = 'force-dynamic'

export default async function VertraegePage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; fehler?: string }>
}) {
  const params = await searchParams
  const { identity, hint } = await currentIdentity()

  if (identity === null) {
    return (
      <>
        <h1>Überlassungsverträge</h1>
        <p className="hint">{hint}</p>
      </>
    )
  }

  const [agreements, options] = await Promise.all([
    loadTemporaryWorkAgreements(identity),
    loadTemporaryWorkAgreementOptions(identity),
  ])

  return (
    <>
      <h1>Überlassungsverträge (SPEC 3.3, 4.8.2)</h1>
      <p>
        Der <strong>AÜV</strong> nach § 12 AÜG — zwischen Entleiher und Verleiher, für alle
        Überlassungen dieses Paares. Er ist dreierlei zugleich: die{' '}
        <strong>Beauftragung</strong> (ohne ihn keine Einladung), die{' '}
        <strong>Kennzeichnung</strong> der Überlassung als Arbeitnehmerüberlassung (§ 1 Abs. 1
        Satz 5 AÜG, K1 in 5.3.3) und die Grundlage der <strong>Abrechnung</strong> (3.9). Der
        Vendor Manager führt ihn, ist aber <strong>nicht Partei</strong> — sonst wäre es Kettenverleih
        (§ 1 Abs. 1 Satz 3 AÜG, 1.2). <strong>Freigeben</strong> können nur die beiden Parteien,
        jede einmal; den Statuswechsel löst die <strong>zweite</strong> aus, und sie schreibt die
        Urkunde fest (§ 126b BGB).
      </p>

      <Meldung ok={params.ok} fehler={params.fehler} />

      <h2>Verträge</h2>
      {agreements.length === 0 ? (
        <p className="hint">
          Kein Überlassungsvertrag sichtbar. Das kann beides heißen: es gibt keinen, oder die
          Mandantengrenze zeigt ihn dieser Rolle nicht ([49], 2.3).
        </p>
      ) : (
        agreements.map((vertrag) => (
          <Vertrag key={vertrag.id} vertrag={vertrag} options={options} />
        ))
      )}

      {options.mayCreate ? <Anlegen options={options} /> : null}
    </>
  )
}

function Vertrag({
  vertrag,
  options,
}: {
  readonly vertrag: TemporaryWorkAgreementView
  readonly options: TemporaryWorkAgreementOptions
}) {
  const kann = (name: string) => vertrag.availableTransitions.some((u) => u.name === name)

  return (
    <section>
      <h3>
        {vertrag.agreementNumber} <Status value={vertrag.statusLabel} />
      </h3>
      <p>
        <strong>{vertrag.customer}</strong> (Entleiher) ← <strong>{vertrag.supplier}</strong>{' '}
        (Verleiher)
        <br />
        Laufzeit ab {vertrag.validFrom}
        {vertrag.validTo === null ? ' (unbefristet)' : ` bis ${vertrag.validTo}`}
        {vertrag.crossTenant ? (
          <>
            <br />
            <span className="hint">Zugriff über die Mandantengrenze (2.3) — protokolliert</span>
          </>
        ) : null}
      </p>

      <table>
        <caption>
          Der Feldsatz des § 12 AÜG (3.3). Die Angaben unter „Entleiher" sind seine — § 12 Abs. 1
          Satz 4 AÜG —, die Erlaubniserklärung ist die des Verleihers (Satz 3), und der
          Arbeitsschutz steht in § 11 Abs. 6 AÜG.
        </caption>
        <tbody>
          <tr>
            <th>Als Arbeitnehmerüberlassung bezeichnet (§ 1 Abs. 1 Satz 5)</th>
            <td>
              {vertrag.designatedAsTemporaryWork ? (
                'ja'
              ) : (
                <span className="fehler">
                  nein — ohne sie ist K1 nicht erfüllt (5.3.3) und § 9 Abs. 1 Nr. 1a AÜG eröffnet
                </span>
              )}
            </td>
          </tr>
          <tr>
            <th>Erklärte AÜG-Erlaubnis (§ 12 Abs. 1 Satz 3)</th>
            <td>
              <Wert value={vertrag.permitNumber} />
            </td>
          </tr>
          <tr>
            <th>Besondere Merkmale der Tätigkeit (Satz 4)</th>
            <td>
              <Wert value={vertrag.activityRequirements} />
            </td>
          </tr>
          <tr>
            <th>Erforderliche Qualifikation (Satz 4)</th>
            <td>
              <Wert value={vertrag.requiredQualification} />
            </td>
          </tr>
          <tr>
            <th>Wesentliche Arbeitsbedingungen (Satz 4)</th>
            <td>
              <Wert value={vertrag.essentialWorkingConditions} />
            </td>
          </tr>
          <tr>
            <th>Arbeitsschutz (§ 11 Abs. 6 AÜG)</th>
            <td>
              <Wert value={vertrag.safetyConditionsNote} />
            </td>
          </tr>
          <tr>
            <th>Zuschlagsvereinbarung</th>
            <td>
              <Wert value={vertrag.premiumTerms} />
            </td>
          </tr>
          <tr>
            <th>Stundenrundung (Frage 48)</th>
            <td>{vertrag.hourRounding}</td>
          </tr>
          <tr>
            <th>Zahlungsziel / Kündigungsfrist</th>
            <td>
              <Wert
                value={
                  vertrag.paymentTermsDays === null ? null : `${vertrag.paymentTermsDays} Tage`
                }
              />
              {' / '}
              <Wert
                value={
                  vertrag.noticePeriodDays === null ? null : `${vertrag.noticePeriodDays} Tage`
                }
              />
            </td>
          </tr>
          <tr>
            <th>Freigabe Entleiher ([49])</th>
            <td>
              <Wert value={vertrag.customerReleased} />
            </td>
          </tr>
          <tr>
            <th>Freigabe Verleiher ([49])</th>
            <td>
              <Wert value={vertrag.supplierReleased} />
            </td>
          </tr>
          {vertrag.terminated === null ? null : (
            <tr>
              <th>Gekündigt</th>
              <td>
                {vertrag.terminated} · beantragt von{' '}
                <Wert value={vertrag.terminationRequestedBy} /> · Grund:{' '}
                <Wert value={vertrag.terminationReason} />
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <p className="hint">{vertrag.permitFinding}</p>

      {vertrag.urkunde === null ? (
        <p className="hint">
          <strong>Keine Urkunde.</strong> Sie entsteht mit der <strong>zweiten</strong> Freigabe
          (4.8.2): § 12 Abs. 1 Satz 1 AÜG verlangt seit dem 1. Januar 2025 Textform, und § 126b
          BGB versteht darunter eine dauerhafte Wiedergabe — eine Datenbanksicht ist keine.
        </p>
      ) : (
        <details>
          <summary>
            Urkunde {vertrag.urkunde.documentNumber} — festgeschrieben am{' '}
            {vertrag.urkunde.uploadedAt} ({vertrag.urkunde.verificationStatus})
          </summary>
          <p className="hint">
            Der <strong>Wortlaut</strong> (3.10, <code>contentText</code>): lesbar, dauerhaft und
            mit Nennung der Erklärenden — die drei Merkmale des § 126b BGB. Er ändert sich nicht
            mehr; eine Änderung am Vertrag wäre ein neuer Vertrag (4.8.2).
          </p>
          <pre>{vertrag.urkunde.contentText}</pre>
        </details>
      )}

      {vertrag.blockers.length === 0 ? null : (
        <ul>
          {vertrag.blockers.map((grund) => (
            <li key={grund} className="fehler">
              {grund}
            </li>
          ))}
        </ul>
      )}

      {kann('requestRelease') ? (
        <form action={transitionAgreementAction}>
          <input type="hidden" name="id" value={vertrag.id} />
          <input type="hidden" name="transition" value="requestRelease" />
          <p>
            <button type="submit">zur Freigabe geben (4.8.2)</button>
          </p>
          <p className="hint">
            Geprüft werden dabei die Pflichtfelder des § 12 AÜG, die Erlaubnis des Verleihers (P9,
            5.4), der aktive Organisationsvertrag <strong>beider</strong> Parteien und ein Satz
            zur vereinbarten Qualifikation in der Preisanlage des Kunden (3.3).
          </p>
        </form>
      ) : null}

      {kann('release') ? (
        <form action={transitionAgreementAction}>
          <input type="hidden" name="id" value={vertrag.id} />
          <input type="hidden" name="transition" value="release" />
          <p>
            <button type="submit">Vertrag freigeben ([49])</button>
          </p>
          <p className="hint">
            Die Freigabe ist <strong>die eigene</strong>, nicht die des Vertrags: hat die andere
            Partei noch nicht freigegeben, bleibt er „in Freigabe" und nur der Vermerk entsteht.
            Die <strong>zweite</strong> Freigabe setzt ihn in Kraft und schreibt die Urkunde fest.
          </p>
        </form>
      ) : null}

      {kann('withdraw') ? (
        <form action={transitionAgreementAction}>
          <input type="hidden" name="id" value={vertrag.id} />
          <input type="hidden" name="transition" value="withdraw" />
          <p>
            <label htmlFor={`withdraw-${vertrag.id}`}>Grund des Rückzugs: </label>
            <input id={`withdraw-${vertrag.id}`} name="withdrawalReason" size={32} required />{' '}
            <button type="submit">zurückziehen (4.8.2)</button>
          </p>
          <p className="hint">
            Der Rückzug <strong>löscht beide Freigabevermerke</strong>: wer freigegeben hat, hat
            einen bestimmten Text freigegeben — nach einer Änderung wäre der Vermerk eine
            Zustimmung zu etwas anderem.
          </p>
        </form>
      ) : null}

      {kann('terminate') ? (
        <form action={transitionAgreementAction}>
          <input type="hidden" name="id" value={vertrag.id} />
          <input type="hidden" name="transition" value="terminate" />
          <p>
            <label htmlFor={`party-${vertrag.id}`}>Gekündigt hat: </label>
            <select id={`party-${vertrag.id}`} name="terminationRequestedBy" required>
              <option value="customer">{vertrag.customer} (Entleiher)</option>
              <option value="supplier">{vertrag.supplier} (Verleiher)</option>
            </select>{' '}
            <label htmlFor={`terminate-${vertrag.id}`}>Grund: </label>
            <input id={`terminate-${vertrag.id}`} name="terminationReason" size={28} required />{' '}
            <button type="submit">Kündigung erfassen (4.8.2)</button>
          </p>
          <p className="hint">
            Der Vendor Manager <strong>kündigt nicht</strong>, er <strong>erfasst</strong> — deshalb
            ist die beantragende Partei Pflicht (3.3, wie bei der vorzeitigen Beendigung eines
            Einsatzes). Laufende Einsätze laufen weiter: ein Einsatz ohne gültigen Vertrag ist ein
            Befund (K1, 5.3.3), kein Automatismus.
          </p>
        </form>
      ) : null}

      {vertrag.status === 'draft' && options.mayCreate ? (
        <Bearbeiten vertrag={vertrag} options={options} />
      ) : null}
    </section>
  )
}

function Bearbeiten({
  vertrag,
  options,
}: {
  readonly vertrag: TemporaryWorkAgreementView
  readonly options: TemporaryWorkAgreementOptions
}) {
  const lieferant = options.suppliers.find((eintrag) => eintrag.label.includes(vertrag.supplier))
  const stufen =
    options.qualificationLevels.find((eintrag) =>
      options.customers.some(
        (kunde) => kunde.id === eintrag.customerId && kunde.label.includes(vertrag.customer),
      ),
    )?.levels ?? []

  return (
    <details>
      <summary>Entwurf bearbeiten (4.8.2 — nur im Entwurf)</summary>
      <form action={updateAgreementAction}>
        <input type="hidden" name="id" value={vertrag.id} />
        <div className="grid">
          <label className="field">
            Laufzeit bis (leer = unbefristet)
            <input name="validTo" type="date" defaultValue={vertrag.validTo ?? ''} />
          </label>
          <label className="field">
            Als Arbeitnehmerüberlassung bezeichnet (§ 1 Abs. 1 Satz 5 AÜG)
            <select
              name="designatedAsTemporaryWork"
              defaultValue={vertrag.designatedAsTemporaryWork ? 'ja' : 'nein'}
            >
              <option value="ja">ja</option>
              <option value="nein">nein</option>
            </select>
          </label>
          <label className="field">
            Erklärte AÜG-Erlaubnis (§ 12 Abs. 1 Satz 3 AÜG)
            <select
              name="permitDeclaredId"
              defaultValue={
                (lieferant?.permits ?? []).find((erlaubnis) =>
                  erlaubnis.label.startsWith(`${vertrag.permitNumber ?? '\u0000'} `),
                )?.id ?? ''
              }
            >
              <option value="">— keine —</option>
              {(lieferant?.permits ?? []).map((erlaubnis) => (
                <option key={erlaubnis.id} value={erlaubnis.id}>
                  {erlaubnis.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Erforderliche Qualifikation (§ 12 Abs. 1 Satz 4 AÜG)
            <select
              name="requiredQualification"
              defaultValue={vertrag.requiredQualification ?? ''}
            >
              <option value="">— keine —</option>
              {stufen.map((stufe) => (
                <option key={stufe} value={stufe}>
                  {stufe}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Zahlungsziel (Tage)
            <input name="paymentTermsDays" defaultValue={vertrag.paymentTermsDays ?? ''} />
          </label>
          <label className="field">
            Kündigungsfrist (Tage)
            <input name="noticePeriodDays" defaultValue={vertrag.noticePeriodDays ?? ''} />
          </label>
        </div>
        <label className="field">
          Besondere Merkmale der Tätigkeit (§ 12 Abs. 1 Satz 4 AÜG)
          <input name="activityRequirements" defaultValue={vertrag.activityRequirements ?? ''} />
        </label>
        <label className="field">
          Wesentliche Arbeitsbedingungen einschließlich Arbeitsentgelt (§ 12 Abs. 1 Satz 4 AÜG)
          <input
            name="essentialWorkingConditions"
            defaultValue={vertrag.essentialWorkingConditions ?? ''}
          />
        </label>
        <label className="field">
          Angaben zum Arbeitsschutz (§ 11 Abs. 6 AÜG)
          <input name="safetyConditionsNote" defaultValue={vertrag.safetyConditionsNote ?? ''} />
        </label>
        <label className="field">
          Zuschlagsvereinbarung (maschinenlesbar in der Preisanlage, 3.3)
          <input name="premiumTerms" defaultValue={vertrag.premiumTerms ?? ''} />
        </label>
        <button type="submit">Entwurf speichern</button>
      </form>
    </details>
  )
}

function Anlegen({ options }: { readonly options: TemporaryWorkAgreementOptions }) {
  const stufen = [...new Set(options.qualificationLevels.flatMap((eintrag) => eintrag.levels))]
  const erlaubnisse = options.suppliers.flatMap((lieferant) =>
    lieferant.permits.map((erlaubnis) => ({
      id: erlaubnis.id,
      label: `${lieferant.label} — ${erlaubnis.label}`,
    })),
  )

  return (
    <>
      <h2>Überlassungsvertrag anlegen (4.8.2, — → Entwurf)</h2>
      <form action={createAgreementAction}>
        <div className="grid">
          <label className="field">
            Vertragsnummer (betreiberweit eindeutig)
            <input name="agreementNumber" required placeholder="AUEV-1001-2001-2" />
          </label>
          <label className="field">
            Entleiher (Kunde)
            <select name="customerId" required>
              {options.customers.map((kunde) => (
                <option key={kunde.id} value={kunde.id}>
                  {kunde.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Verleiher (Lieferant)
            <select name="supplierId" required>
              {options.suppliers.map((lieferant) => (
                <option key={lieferant.id} value={lieferant.id}>
                  {lieferant.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Laufzeit ab
            <input name="validFrom" type="date" required />
          </label>
          <label className="field">
            Laufzeit bis (leer = unbefristet)
            <input name="validTo" type="date" />
          </label>
          <label className="field">
            Als Arbeitnehmerüberlassung bezeichnet (§ 1 Abs. 1 Satz 5 AÜG)
            <select name="designatedAsTemporaryWork">
              <option value="ja">ja</option>
              <option value="nein">nein</option>
            </select>
          </label>
          <label className="field">
            Erklärte AÜG-Erlaubnis (§ 12 Abs. 1 Satz 3 AÜG)
            <select name="permitDeclaredId">
              <option value="">— noch keine —</option>
              {erlaubnisse.map((erlaubnis) => (
                <option key={erlaubnis.id} value={erlaubnis.id}>
                  {erlaubnis.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Erforderliche Qualifikation (§ 12 Abs. 1 Satz 4 AÜG)
            <select name="requiredQualification">
              <option value="">— noch keine —</option>
              {stufen.map((stufe) => (
                <option key={stufe} value={stufe}>
                  {stufe}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            Zahlungsziel (Tage)
            <input name="paymentTermsDays" placeholder="30" />
          </label>
          <label className="field">
            Kündigungsfrist (Tage)
            <input name="noticePeriodDays" placeholder="30" />
          </label>
        </div>
        <label className="field">
          Besondere Merkmale der Tätigkeit (§ 12 Abs. 1 Satz 4 AÜG)
          <input name="activityRequirements" />
        </label>
        <label className="field">
          Wesentliche Arbeitsbedingungen einschließlich Arbeitsentgelt (§ 12 Abs. 1 Satz 4 AÜG)
          <input name="essentialWorkingConditions" />
        </label>
        <label className="field">
          Angaben zum Arbeitsschutz (§ 11 Abs. 6 AÜG)
          <input name="safetyConditionsNote" />
        </label>
        <label className="field">
          Zuschlagsvereinbarung (maschinenlesbar in der Preisanlage, 3.3)
          <input name="premiumTerms" />
        </label>
        <button type="submit">Entwurf anlegen</button>
      </form>
      <p className="hint">
        <strong>Je Kunde-Lieferant-Paar ist einer gültig</strong>; mehrere folgen zeitlich
        aufeinander (3.3). Ein Entwurf darf unvollständig sein — die Pflichtangaben des § 12 AÜG
        prüft erst die Freigabebitte (4.8.2). Was die Parteien dort lesen, schreibt die zweite
        Freigabe als Urkunde fest.
      </p>
    </>
  )
}
