/**
 * Stammdaten — SPEC 3.1, 3.2 und 3.3.
 *
 * Die Seite listet, was die gewählte Testidentität sehen darf, und zeigt nur
 * die Formulare, deren Anlegen die Matrix 2.2 dieser Rolle erlaubt. Eine Liste
 * ist keine Ausnahme von der Mandantengrenze (2.3, Grundsatz): gelistet wird,
 * was `checkPermission` für diese Identität erlaubt.
 *
 * Felder, die eine Fußnote dieser Rolle nicht zeigt, erscheinen als „nicht
 * sichtbar" — benannt, nicht als Lücke.
 */
import { loadAgreementStatus } from '../../lib/services/agreements'
import {
  loadMasterData,
  loadMasterDataOptions,
  type VisibleRow,
} from '../../lib/services/masterData'
import {
  loadSupplierStatus,
  reasonFieldFor,
  SUPPLIER_TRANSITION_LABELS,
  type SupplierStatusView,
} from '../../lib/services/supplierStatus'
import { currentIdentity } from '../identity'
import { anker } from '../../lib/worklist/items'
import { Meldung, Status, Verdeckt, Wert } from '../ui'
import {
  createComparableWageAction,
  createCostCenterAction,
  createCustomerAction,
  createPermitAction,
  createAgreementAction,
  createRateCardAction,
  createSiteAction,
  createTimeModelAction,
  transitionAgreementAction,
  transitionRateCardAction,
  createSupplierAction,
  transitionSupplierAction,
} from './actions'

export const dynamic = 'force-dynamic'

/**
 * Die 16 Länder für die Standortanlage (3.1).
 *
 * Der erste Eintrag ist leer und ausdrücklich benannt: ohne Bundesland gelten
 * nur die bundeseinheitlichen Feiertage (4.0), und das soll man wählen können,
 * ohne es zu raten.
 */
/**
 * Die gemeindegebundenen Feiertage (4.0, Entscheidung zu *Frage 59*).
 *
 * Drei Zeilen, und mehr werden es nicht: das sind die Tage, die in Deutschland
 * an einer Gemeinde hängen statt an einem Land. Die Beschreibung nennt, **wo**
 * sie gelten — sonst kreuzt jemand an, was er nicht prüfen kann.
 */
const GEMEINDEFEIERTAGE: readonly { readonly id: string; readonly label: string }[] = [
  { id: 'augsburgPeaceFestival', label: 'Augsburger Friedensfest (8. August, Stadt Augsburg)' },
  {
    id: 'assumptionDay',
    label: 'Mariä Himmelfahrt (15. August, überwiegend katholische Gemeinden in Bayern)',
  },
  { id: 'corpusChristi', label: 'Fronleichnam (einzelne Gemeinden in Sachsen und Thüringen)' },
]

const BUNDESLAENDER: readonly { readonly id: string; readonly label: string }[] = [
  { id: '', label: '— ohne Land (nur bundeseinheitliche Feiertage)' },
  { id: 'BW', label: 'BW — Baden-Württemberg' },
  { id: 'BY', label: 'BY — Bayern' },
  { id: 'BE', label: 'BE — Berlin' },
  { id: 'BB', label: 'BB — Brandenburg' },
  { id: 'HB', label: 'HB — Bremen' },
  { id: 'HH', label: 'HH — Hamburg' },
  { id: 'HE', label: 'HE — Hessen' },
  { id: 'MV', label: 'MV — Mecklenburg-Vorpommern' },
  { id: 'NI', label: 'NI — Niedersachsen' },
  { id: 'NW', label: 'NW — Nordrhein-Westfalen' },
  { id: 'RP', label: 'RP — Rheinland-Pfalz' },
  { id: 'SL', label: 'SL — Saarland' },
  { id: 'SN', label: 'SN — Sachsen' },
  { id: 'ST', label: 'ST — Sachsen-Anhalt' },
  { id: 'SH', label: 'SH — Schleswig-Holstein' },
  { id: 'TH', label: 'TH — Thüringen' },
]

export default async function StammdatenPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; fehler?: string }>
}) {
  const params = await searchParams
  const { identity, hint } = await currentIdentity()

  if (identity === null) {
    return (
      <>
        <h1>Stammdaten</h1>
        <p className="hint">{hint}</p>
      </>
    )
  }

  const data = await loadMasterData(identity)
  const options = await loadMasterDataOptions(identity)
  const mayCreate = options.mayCreate
  const supplierStatus = await loadSupplierStatus(identity)
  const vertragsstand = await loadAgreementStatus(identity)

  return (
    <>
      <h1>Stammdaten</h1>
      <p>
        Kunde, Standort und Kostenstelle (SPEC 3.1), Lieferant und AÜG-Erlaubnis (3.2),
        Organisationsvertrag, Preisanlage, Tarifzuordnung und Vergleichsentgelt (3.3).
      </p>
      <Meldung ok={params.ok} fehler={params.fehler} />

      <h2>Kunden (3.1)</h2>
      <Liste
        rows={data.customers}
        columns={[
          ['Kundennummer', 'customerNumber'],
          ['Firmenname', 'legalName'],
          ['Ort', 'addressCity'],
          ['Branche', 'industrySector'],
          ['Konzern', 'corporateGroup'],
          ['Ansprechpartner', 'contacts'],
          ['gültig ab', 'validFrom'],
        ]}
      />
      {mayCreate.customer ? (
        <form action={createCustomerAction}>
          <fieldset>
            <legend>Kunde anlegen — legt auch den Kundenmandanten an (3.1, 3.11)</legend>
            <div className="grid">
              <Feld name="customerNumber" label="Kundennummer" required />
              <Feld name="legalName" label="Firmenname" required />
              <Feld name="addressStreet" label="Straße" />
              <Feld name="addressPostalCode" label="PLZ" />
              <Feld name="addressCity" label="Ort" />
              <Feld name="industrySector" label="Branche" />
              <Feld name="contactName" label="Ansprechpartner" required />
              <Feld name="validFrom" label="gültig ab" type="date" required />
            </div>
            <button type="submit">Kunde anlegen</button>
          </fieldset>
        </form>
      ) : null}

      <h2>Standorte (3.1)</h2>
      <Liste
        rows={data.sites}
        columns={[
          ['Standortnummer', 'siteNumber'],
          ['Bezeichnung', 'name'],
          ['Kunde', 'customer'],
          ['Ort', 'addressCity'],
          ['Bundesland', 'federalState'],
          ['Regelarbeitszeit', 'standardWeeklyHours'],
          ['Unterweisung nötig', 'safetyBriefingRequired'],
          ['gültig ab', 'validFrom'],
        ]}
      />
      {mayCreate.site && options.customers.length > 0 ? (
        <form action={createSiteAction}>
          <fieldset>
            <legend>Standort anlegen (3.1)</legend>
            <div className="grid">
              <Auswahl name="customerId" label="Kunde" options={options.customers} />
              <Feld name="siteNumber" label="Standortnummer" required />
              <Feld name="name" label="Bezeichnung" required />
              <Feld name="addressStreet" label="Straße" />
              <Feld name="addressPostalCode" label="PLZ" />
              <Feld name="addressCity" label="Ort" />
              <Auswahl
                name="federalState"
                label="Bundesland (Feiertage, 4.0)"
                options={BUNDESLAENDER}
              />
              <fieldset className="grid">
                <legend>Gemeindegebundene Feiertage (4.0)</legend>
                {GEMEINDEFEIERTAGE.map((feiertag) => (
                  <label key={feiertag.id}>
                    <input type="checkbox" name="municipalHolidays" value={feiertag.id} />{' '}
                    {feiertag.label}
                  </label>
                ))}
                <span className="hint">
                  Nur ankreuzen, wo der Tag an diesem Standort tatsächlich gilt. Mariä Himmelfahrt
                  gilt im Saarland und Fronleichnam in sechs Ländern ohnehin landesweit — dort ist
                  die Angabe nicht nötig.
                </span>
              </fieldset>
              <Feld name="standardWeeklyHours" label="Regelarbeitszeit (Std./Woche)" />
              <Auswahl
                name="safetyBriefingRequired"
                label="Unterweisung erforderlich"
                options={[
                  { id: 'ja', label: 'ja' },
                  { id: 'nein', label: 'nein' },
                ]}
              />
              <Feld name="validFrom" label="gültig ab" type="date" required />
            </div>
            <button type="submit">Standort anlegen</button>
          </fieldset>
        </form>
      ) : null}

      <h2>Zeitmodelle (3.8)</h2>
      <p className="hint">
        Die Vorgabe des <strong>Kunden</strong>, wann an einem Standort gearbeitet und wann Pause
        gemacht wird (<em>Frage 50</em>). Sie entscheidet zweierlei: ob die Stunden aus{' '}
        <strong>Sollzeiten</strong> kommen oder minutengenau erfasst werden (<em>Frage 48</em>), und{' '}
        <strong>wo die Pause liegt</strong> — eine halbe Stunde um 01:00 verringert die
        Nachtstunden, eine um 19:00 nicht. Ein Modell wird nie geändert, sondern{' '}
        <strong>abgelöst</strong> (3.0).
      </p>
      {data.timeModels.length === 0 ? (
        <p className="hint">Kein Zeitmodell sichtbar.</p>
      ) : (
        <Liste
          rows={data.timeModels}
          columns={[
            ['Bezeichnung', 'name'],
            ['Standort', 'site'],
            ['Kunde', 'customer'],
            ['Erfassungsart', 'recordingMode'],
            ['Arbeitszeitfenster', 'windows'],
            ['Pausenfenster', 'breaks'],
            ['gültig ab', 'validFrom'],
          ]}
        />
      )}
      {options.mayCreate.timeModel ? (
        <form action={createTimeModelAction}>
          <fieldset>
            <legend>Zeitmodell anlegen (3.8)</legend>
            <div className="grid">
              <label className="field">
                Standort
                <select name="siteId" required>
                  {options.sites.map((standort) => (
                    <option key={standort.id} value={standort.id}>
                      {standort.label}
                    </option>
                  ))}
                </select>
              </label>
              <Feld name="name" label="Bezeichnung" required />
              <label className="field">
                Erfassungsart
                <select name="recordingMode">
                  <option value="shiftSchedule">
                    Schichtmodell — Sollzeit aus dem Fenster, keine Rundung
                  </option>
                  <option value="actualMinutes">
                    minutengenau — Rundung nach dem Überlassungsvertrag
                  </option>
                </select>
              </label>
              <Feld name="fromTime" label="Arbeitszeit von (z. B. 06:00)" />
              <Feld name="toTime" label="Arbeitszeit bis (z. B. 14:30)" />
              <Feld name="breakFromTime" label="Pause von (optional)" />
              <Feld name="breakToTime" label="Pause bis (optional)" />
              <Feld name="validFrom" label="gültig ab" type="date" required />
              <Feld name="validTo" label="gültig bis (optional)" type="date" />
            </div>
            <fieldset>
              <legend>Wochentage</legend>
              {[
                [1, 'Montag'],
                [2, 'Dienstag'],
                [3, 'Mittwoch'],
                [4, 'Donnerstag'],
                [5, 'Freitag'],
                [6, 'Samstag'],
                [0, 'Sonntag'],
              ].map(([wert, bezeichnung]) => (
                <label key={String(wert)} className="field">
                  <input
                    type="checkbox"
                    name="weekdays"
                    value={String(wert)}
                    defaultChecked={typeof wert === 'number' && wert >= 1 && wert <= 5}
                  />{' '}
                  {bezeichnung}
                </label>
              ))}
            </fieldset>
            <button type="submit">Zeitmodell anlegen</button>
          </fieldset>
          <p className="hint">
            Dasselbe Fenster gilt für alle angekreuzten Tage. Ein Ende <strong>vor</strong> dem
            Beginn heißt Überschreitung von Mitternacht — die Nachtschicht gehört dem Tag ihres
            Beginns (3.8). Das Pausenfenster muss <strong>innerhalb</strong> der Arbeitszeit liegen;
            ein Schichtmodell ohne Arbeitszeitfenster hätte keine Sollzeit und wird zurückgewiesen.
          </p>
        </form>
      ) : null}

      <h2>Kostenstellen (3.1)</h2>
      <p className="hint">
        Die Kostenstelle ist eine interne Zuordnung des Kunden und für Lieferanten nie sichtbar
        (Fußnote [14] in 2.2).
      </p>
      <Liste
        rows={data.costCenters}
        columns={[
          ['Nummer', 'costCenterNumber'],
          ['Bezeichnung', 'name'],
          ['Kunde', 'customer'],
          ['Standort', 'site'],
          ['Budget', 'budgetAmount'],
          ['gültig ab', 'validFrom'],
        ]}
      />
      {mayCreate.costCenter && options.customers.length > 0 ? (
        <form action={createCostCenterAction}>
          <fieldset>
            <legend>Kostenstelle anlegen (3.1)</legend>
            <div className="grid">
              <Auswahl name="customerId" label="Kunde" options={options.customers} />
              <Feld name="costCenterNumber" label="Kostenstellennummer" required />
              <Feld name="name" label="Bezeichnung" required />
              <Auswahl
                name="siteId"
                label="Standort (optional)"
                options={[{ id: '', label: '— keiner —' }, ...options.sites]}
              />
              <Feld name="validFrom" label="gültig ab" type="date" required />
            </div>
            <button type="submit">Kostenstelle anlegen</button>
          </fieldset>
        </form>
      ) : null}

      <h2>Lieferanten (3.2)</h2>
      <Liste
        rows={data.suppliers}
        columns={[
          ['Lieferantennummer', 'supplierNumber'],
          ['Firmenname', 'legalName'],
          ['Ort', 'addressCity'],
          ['Status (4.6)', 'status'],
          ['Verleihertarif', 'collectiveAgreement'],
          ['Ansprechpartner', 'contacts'],
          ['gültig ab', 'validFrom'],
        ]}
      />
      {mayCreate.supplier ? (
        <form action={createSupplierAction}>
          <fieldset>
            <legend>
              Lieferant anlegen — entsteht in <code>onboarding</code> (4.6) mit eigenem Mandanten
            </legend>
            <div className="grid">
              <Feld name="supplierNumber" label="Lieferantennummer" required />
              <Feld name="legalName" label="Firmenname" required />
              <Feld name="addressStreet" label="Straße" />
              <Feld name="addressPostalCode" label="PLZ" />
              <Feld name="addressCity" label="Ort" />
              <Feld name="contactName" label="Ansprechpartner" required />
              <Feld name="validFrom" label="gültig ab" type="date" required />
            </div>
            <button type="submit">Lieferant anlegen</button>
          </fieldset>
        </form>
      ) : null}

      <h2>Lieferantenstatus (4.6)</h2>
      <p className="hint">
        Vier Zustände: <code>onboarding</code> → <code>active</code> ↔ <code>blocked</code>, und aus
        allen dreien <code>inactive</code>. Die AÜG-Erlaubnis ist dabei{' '}
        <strong>Vorbedingung, nicht Zustand</strong> — ihr Ablauf wechselt keinen Status (5.4.2 a),
        sondern sperrt jede neue Einladung und jeden Einsatzstart über P9. Beim Freischalten,
        Entsperren und Reaktivieren rechnen P9 und P10 (4.7, Q41 bis Q44); was fehlt, steht unten im
        Klartext und nicht nur als fehlender Knopf.
      </p>
      {supplierStatus.length === 0 ? (
        <p className="hint">Kein Lieferant sichtbar.</p>
      ) : (
        supplierStatus.map((supplier) => (
          <Lieferantenstatus key={supplier.id} supplier={supplier} />
        ))
      )}

      <h2>AÜG-Erlaubnis (3.2)</h2>
      <p className="hint">
        Einkauf/Controlling des Kunden sieht nur Gültigkeitsstatus und Ablaufdatum der beauftragten
        Lieferanten, nicht die Urkunde (Fußnote [36], 3.2).
      </p>
      <Liste
        rows={data.permits}
        columns={[
          ['Lieferant', 'supplier'],
          ['Erlaubnisnummer', 'permitNumber'],
          ['Behörde', 'issuingAuthority'],
          ['Art', 'permitType'],
          ['gültig ab', 'validFrom'],
          ['gültig bis', 'validTo'],
          ['Anerkennung', 'verificationStatus'],
          ['Urkunde', 'certificateDocumentRef'],
        ]}
      />
      {mayCreate.supplierPermit && options.suppliers.length > 0 ? (
        <form action={createPermitAction}>
          <fieldset>
            <legend>Erlaubnis einreichen — Anerkennung durch den MSP-Disponenten (5.4.3)</legend>
            <div className="grid">
              <Auswahl name="supplierId" label="Lieferant" options={options.suppliers} />
              <Feld name="permitNumber" label="Erlaubnisnummer" required />
              <Feld name="issuingAuthority" label="Erlaubnisbehörde" required />
              <Auswahl
                name="permitType"
                label="Erlaubnisart"
                options={[
                  { id: 'fixedTerm', label: 'befristet' },
                  { id: 'unlimited', label: 'unbefristet' },
                ]}
              />
              <Feld name="issuedOn" label="erteilt am" type="date" required />
              <Feld name="validFrom" label="gültig ab" type="date" required />
              <Feld name="validTo" label="gültig bis (nur befristet)" type="date" />
              <Feld name="certificateDocumentRef" label="Urkunde (Verweis, 3.10)" />
            </div>
            <button type="submit">Erlaubnis einreichen</button>
          </fieldset>
        </form>
      ) : null}

      <h2>Organisationsverträge (3.3)</h2>
      <p className="hint">
        Drei Vertragsstrecken gibt es (3.3): der <strong>Organisationsvertrag</strong> zwischen
        Vendor Manager und Kunde, derselbe zwischen Vendor Manager und Lieferant — beide hier — und
        der <strong>Überlassungsvertrag</strong> zwischen Entleiher und Verleiher, auf dessen
        Grundlage überlassen wird. Der Vendor Manager ist dort <strong>nicht Partei</strong>, sonst
        wäre es Kettenverleih (§ 1 Abs. 1 Satz 3 AÜG, 1.2); er führt den Vertrag und erhält eine
        Gebühr vom Lieferanten. Pflege und Freigabe des Überlassungsvertrags sind noch nicht gebaut
        (4.8.2).
      </p>
      <Liste
        rows={data.agreements}
        columns={[
          ['Vertragsnummer', 'agreementNumber'],
          ['Art', 'agreementType'],
          ['Gegenpartei', 'counterparty'],
          ['gültig ab', 'validFrom'],
          ['gültig bis', 'validTo'],
          ['Zahlungsziel (Tage)', 'paymentTermsDays'],
          ['Gebührensatz (%)', 'feeRatePercent'],
          ['Status', 'status'],
        ]}
      />

      {vertragsstand.agreements.length === 0 ? null : (
        <>
          <h3>Führen (4.8.1)</h3>
          <p className="hint">
            Der Organisationsvertrag entsteht als <strong>Entwurf</strong> und wird eigens in Kraft
            gesetzt — er verpflichtet erst dann. Eine Kündigung wirkt <strong>nicht</strong> auf die
            Überlassungsverträge der Gegenpartei: einen Vertrag zwischen zwei Dritten beendet der
            Vendor Manager nicht, indem er seinen eigenen beendet (4.8.1). Bestehen noch aktive, ist
            das ein Eskalationsanlass.
          </p>
          <table>
            <thead>
              <tr>
                <th>Vertrag</th>
                <th>Gegenpartei</th>
                <th>Laufzeit</th>
                <th>Status</th>
                <th>aktive AÜV</th>
                <th>was fehlt</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {vertragsstand.agreements.map((vertrag) => (
                <tr key={vertrag.id}>
                  <td>{vertrag.agreementNumber}</td>
                  <td>{vertrag.counterparty}</td>
                  <td>
                    {vertrag.validFrom}
                    {vertrag.validTo === null ? ' (unbefristet)' : ` bis ${vertrag.validTo}`}
                  </td>
                  <td>
                    <Status value={vertrag.statusLabel} />
                  </td>
                  <td>{vertrag.activeTemporaryWorkAgreements}</td>
                  <td>
                    {vertrag.status === 'draft' && vertrag.blockers.length > 0 ? (
                      <span className="fehler">{vertrag.blockers.join(' · ')}</span>
                    ) : (
                      <Wert value={vertrag.terminationReason} />
                    )}
                  </td>
                  <td>
                    {vertrag.availableTransitions.map((uebergang) =>
                      uebergang.name === 'activate' ? (
                        <form key={uebergang.name} action={transitionAgreementAction}>
                          <input type="hidden" name="id" value={vertrag.id} />
                          <input type="hidden" name="transition" value="activate" />
                          <button type="submit">in Kraft setzen</button>
                        </form>
                      ) : (
                        <form key={uebergang.name} action={transitionAgreementAction}>
                          <input type="hidden" name="id" value={vertrag.id} />
                          <input type="hidden" name="transition" value="terminate" />
                          <input
                            name="terminationReason"
                            size={18}
                            required
                            placeholder="Kündigungsgrund"
                          />{' '}
                          <button type="submit">kündigen</button>
                        </form>
                      ),
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {vertragsstand.mayCreate ? (
        <form action={createAgreementAction}>
          <fieldset>
            <legend>Organisationsvertrag anlegen (4.8.1, — → Entwurf)</legend>
            <div className="grid">
              <Feld name="agreementNumber" label="Vertragsnummer" required />
              <label className="field">
                Art
                <select name="agreementType">
                  <option value="customerAgreement">Kundenvertrag</option>
                  <option value="supplierAgreement">Lieferantenvertrag (mit Gebührensatz)</option>
                </select>
              </label>
              <label className="field">
                Gegenpartei
                <select name="counterpartyId" required>
                  {[...vertragsstand.customers, ...vertragsstand.suppliers].map((partei) => (
                    <option key={partei.id} value={partei.id}>
                      {partei.label}
                    </option>
                  ))}
                </select>
              </label>
              <Feld name="validFrom" label="gültig ab" type="date" required />
              <Feld name="validTo" label="gültig bis (optional)" type="date" />
              <Feld name="paymentTermsDays" label="Zahlungsziel (Tage)" />
              <Feld name="feeRatePercent" label="Gebührensatz in % (nur Lieferantenvertrag)" />
            </div>
            <button type="submit">Vertrag anlegen</button>
          </fieldset>
          <p className="hint">
            <strong>Genau eine</strong> Gegenpartei: der Organisationsvertrag läuft zwischen dem
            Vendor Manager und einem anderen Mandanten. Der Vertrag zwischen Kunde und Lieferant ist
            ein eigenes Objekt — der <strong>Überlassungsvertrag</strong> (3.3, 1.2). Beim
            Lieferantenvertrag ist der <strong>Gebührensatz</strong> Pflicht: ohne ihn ist die
            Gebührenbemessung an der Aufstellung nicht berechenbar (3.9).
          </p>
        </form>
      ) : null}

      <h2>Preisanlagen (3.3)</h2>
      <p className="hint">
        Es gibt <strong>eine</strong> Anlage je Kunde, nicht je Seite: ein Verrechnungssatz je
        Qualifikationsstufe gilt für alle Lieferanten dieses Kunden (Frage 37). Beide Parteien sehen
        sie — der Kunde, weil er sie zahlt, der Lieferant mit aktivem Überlassungsvertrag, weil er
        danach abrechnet ([48]). Die Fußnoten [41] und [42] zur getrennten Einkaufs- und
        Verkaufsseite sind damit gegenstandslos; der Vendor Manager verdient an der{' '}
        <strong>Gebühr</strong>, nicht an einer Spanne (1.2).
      </p>
      {data.rateCards.length === 0 ? (
        <p className="hint">Keine Preisanlage sichtbar.</p>
      ) : (
        data.rateCards.map((rateCard) => (
          <div key={rateCard.id}>
            <h3>
              <Wert value={rateCard.fields.rateCardNumber} /> für{' '}
              <Wert value={rateCard.fields.counterparty} /> (
              <Wert value={rateCard.fields.status} />)
            </h3>
            <table>
              <thead>
                <tr>
                  <th>Positionsart</th>
                  <th>Qualifikationsstufe</th>
                  <th>Verrechnungssatz</th>
                  <th>Zuschlagswert</th>
                </tr>
              </thead>
              <tbody>
                {rateCard.items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <Wert value={item.fields.itemType} />
                    </td>
                    <td>
                      <Wert value={item.fields.qualificationLevel} />
                    </td>
                    <td>
                      <Wert value={item.fields.hourlyRate} />
                    </td>
                    <td>
                      <Wert value={item.fields.premiumValue} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      )}

      {vertragsstand.rateCards.length === 0 ? null : (
        <>
          <h3>Führen (4.8.3)</h3>
          <p className="hint">
            <strong>Status und Gültigkeit sind zweierlei:</strong> der Status sagt, ob die Anlage{' '}
            <em>vereinbart</em> ist, das Gilt-ab sagt, für welche <strong>Leistungstage</strong> sie
            gilt. Eine Anlage darf aktiv sein, bevor sie gilt — eine Preisrunde wird vereinbart,
            bevor sie wirkt. Das Inkraftsetzen befristet die Vorgängeranlage auf den Tag davor;{' '}
            <strong>abgelöst</strong> wird sie erst, wenn die neue wirklich gilt (Systemübergang,
            4.0 Regel 10).
          </p>
          <table>
            <thead>
              <tr>
                <th>Anlage</th>
                <th>Kunde</th>
                <th>gilt ab</th>
                <th>gilt bis</th>
                <th>Status</th>
                <th>Sätze</th>
                <th>was fehlt</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {vertragsstand.rateCards.map((anlage) => (
                <tr key={anlage.id}>
                  <td>{anlage.rateCardNumber}</td>
                  <td>{anlage.customer}</td>
                  <td>{anlage.validFrom}</td>
                  <td>
                    <Wert value={anlage.validTo} />
                  </td>
                  <td>
                    <Status value={anlage.statusLabel} />
                  </td>
                  <td>
                    {anlage.baseRates.map((satz) => `${satz.level}: ${satz.rate}`).join(' · ') ||
                      anlage.itemCount}
                  </td>
                  <td>
                    {anlage.status === 'draft' && anlage.blockers.length > 0 ? (
                      <span className="fehler">{anlage.blockers.join(' · ')}</span>
                    ) : (
                      <Wert value={null} />
                    )}
                  </td>
                  <td>
                    {anlage.availableTransitions.length === 0 ? null : (
                      <form action={transitionRateCardAction}>
                        <input type="hidden" name="id" value={anlage.id} />
                        <button type="submit">in Kraft setzen</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {vertragsstand.mayCreate ? (
        <form action={createRateCardAction}>
          <fieldset>
            <legend>Preisanlage anlegen (4.8.3, — → Entwurf)</legend>
            <div className="grid">
              <label className="field">
                Kundenvertrag
                <select name="masterAgreementId" required>
                  {vertragsstand.customerAgreements.map((vertrag) => (
                    <option key={vertrag.id} value={vertrag.id}>
                      {vertrag.label}
                    </option>
                  ))}
                </select>
              </label>
              <Feld name="rateCardNumber" label="Nummer der Anlage" required />
              <Feld name="validFrom" label="gilt ab" type="date" required />
              <Feld name="currency" label="Währung" />
            </div>
            <label className="field">
              Verrechnungssätze — je Zeile „Qualifikationsstufe;Satz"
              <textarea
                name="baseRates"
                rows={4}
                required
                placeholder={'Helfer;19,80\nFachkraft Metall;33,90'}
              />
            </label>
            <button type="submit">Preisanlage anlegen</button>
          </fieldset>
          <p className="hint">
            Eine <strong>Preisrunde erzeugt eine neue Anlage</strong>, sie ändert keine bestehende
            (3.3): für Leistungstage vor ihrem Gilt-ab bleibt die alte maßgeblich. Je
            Qualifikationsstufe trägt die Anlage <strong>einen</strong> Satz — er gilt für alle
            Lieferanten dieses Kunden (<em>Frage 37</em>).
          </p>
        </form>
      ) : null}

      <h2>Tarifzuordnungen (3.3)</h2>
      <Liste
        rows={data.collectiveAgreements}
        columns={[
          ['Tarifvertrag', 'collectiveAgreement'],
          ['gilt für', 'appliesToType'],
          ['Zielobjekt', 'target'],
          ['Höchstüberlassung (Monate)', 'maxAssignmentDurationMonths'],
          ['Equal-Pay-Frist (Monate)', 'equalPayDeadlineMonths'],
          ['Branchenzuschlagsschema', 'industryPremiumScheme'],
          ['gültig ab', 'validFrom'],
        ]}
      />

      <h2>Vergleichsentgelte (3.3)</h2>
      <p className="hint">
        Geführt je Tätigkeit am Standort, gepflegt vom Entleiher; für Lieferantenrollen ist der
        Katalog nicht sichtbar (3.3, Entscheidung zu Frage 15).
      </p>
      <Liste
        rows={data.comparableWages}
        columns={[
          ['Standort', 'site'],
          ['Tätigkeit', 'activityKey'],
          ['Vergleichsentgelt', 'comparableWage'],
          ['Währung', 'currency'],
          ['Herkunft', 'wageSource'],
          ['gültig ab', 'validFrom'],
          ['gemeldet am', 'reportedAt'],
        ]}
      />
      {mayCreate.comparableWageEntry && options.sites.length > 0 ? (
        <form action={createComparableWageAction}>
          <fieldset>
            <legend>Vergleichsentgelt melden (3.3, Grundlage für Equal Pay 5.2)</legend>
            <div className="grid">
              <Auswahl name="siteId" label="Standort" options={options.sites} />
              <Feld name="activityKey" label="Tätigkeit / Entgeltgruppe" required />
              <Feld name="comparableWage" label="Vergleichsentgelt je Stunde" required />
              <Auswahl
                name="wageSource"
                label="Herkunft der Angabe"
                options={[
                  { id: 'collectiveAgreement', label: 'Tarifvertrag' },
                  { id: 'companyAgreement', label: 'Betriebsvereinbarung' },
                  { id: 'individualContract', label: 'Einzelvertrag' },
                  { id: 'estimate', label: 'Schätzung (nur Warnung, 5.2)' },
                ]}
              />
              <Feld name="validFrom" label="gültig ab" type="date" required />
            </div>
            <button type="submit">Vergleichsentgelt melden</button>
          </fieldset>
        </form>
      ) : null}
    </>
  )
}

function Liste<T extends object>({
  rows,
  columns,
}: {
  readonly rows: readonly VisibleRow<T>[]
  readonly columns: readonly (readonly [string, keyof T & string])[]
}) {
  if (rows.length === 0) {
    return <p className="hint">Für diese Rolle ist hier nichts sichtbar (2.3, Grundsatz).</p>
  }
  const concealed = rows[0]?.concealed ?? []
  return (
    <>
      <table>
        <thead>
          <tr>
            {columns.map(([label]) => (
              <th key={label}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map(([label, field]) => (
                <td key={label}>
                  <Wert value={row.fields[field] as string | null | undefined} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Verdeckt fields={concealed} />
    </>
  )
}

function Feld({
  name,
  label,
  type = 'text',
  required = false,
}: {
  readonly name: string
  readonly label: string
  readonly type?: string
  readonly required?: boolean
}) {
  return (
    <label className="field">
      {label}
      <input name={name} type={type} required={required} />
    </label>
  )
}

function Auswahl({
  name,
  label,
  options,
}: {
  readonly name: string
  readonly label: string
  readonly options: readonly { readonly id: string; readonly label: string }[]
}) {
  return (
    <label className="field">
      {label}
      <select name={name}>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

/**
 * Ein Lieferant mit seinem Status, den Handlungen, die 4.6 dieser Rolle aus
 * diesem Zustand zulässt, und den Befunden aus Kapitel 5.
 *
 * Angeboten wird nur, was die Rolle auslösen **darf** — die Vorbedingungen
 * stehen daneben als Text. Ein Knopf, den eine fehlende Vorbedingung
 * verschwinden lässt, würde die Lage verschweigen (5.4.6: die Meldung nennt
 * Nachweisart und Bezugsobjekt, nicht „Nachweise unvollständig").
 */
function Lieferantenstatus({ supplier }: { readonly supplier: SupplierStatusView }) {
  return (
    <fieldset id={anker('supplier', supplier.id)}>
      <legend>
        {supplier.supplierNumber} — {supplier.legalName} · <Status value={supplier.stateLabel} />
      </legend>

      {supplier.blockReason === null ? null : (
        <p>
          Sperrgrund: <Wert value={supplier.blockReason} />
          {supplier.unblockReason === null ? null : (
            <>
              {' '}
              · Aufhebungsgrund: <Wert value={supplier.unblockReason} />
            </>
          )}
        </p>
      )}
      {supplier.reactivationReason === null ? null : (
        <p>
          Reaktivierungsgrund: <Wert value={supplier.reactivationReason} />
        </p>
      )}
      {supplier.validTo === null ? null : (
        <p>
          Beauftragung endet: <Wert value={supplier.validTo} />
        </p>
      )}

      <ul>
        {supplier.findings.map((finding) => (
          <li key={finding.check}>
            <strong>{finding.check}</strong> {finding.satisfied ? '✓' : '✗'} — {finding.message}
          </li>
        ))}
      </ul>

      {supplier.blockers.length > 0 ? (
        <p className="hint">
          Offene Vorbedingungen für den nächsten Übergang nach <code>active</code>:{' '}
          {supplier.blockers.join(' · ')}
        </p>
      ) : null}
      {supplier.runningAssignments > 0 ? (
        <p className="hint">
          {supplier.runningAssignments} laufender Einsatz bzw. laufende Einsätze — die Beauftragung
          lässt sich erst beenden, wenn sie beendet sind (4.6, 4.3).
        </p>
      ) : null}

      {supplier.availableTransitions.length === 0 ? (
        <p className="hint">Diese Rolle löst aus diesem Zustand keinen Übergang aus (2.2, 4.6).</p>
      ) : (
        supplier.availableTransitions
          .filter((transition) => transition !== 'create')
          .map((transition) => {
            const reason = reasonFieldFor(transition as Exclude<typeof transition, 'create'>)
            return (
              <form key={transition} action={transitionSupplierAction}>
                <input type="hidden" name="supplierId" value={supplier.id} />
                <input type="hidden" name="transition" value={transition} />
                {reason === null ? null : (
                  <label className="field">
                    Begründung (Pflicht, 4.6)
                    <input name={reason} required />
                  </label>
                )}
                {transition === 'deactivate' ? (
                  <label className="field">
                    Ende der Beauftragung (`validTo`, Pflicht)
                    <input type="date" name="validTo" required />
                  </label>
                ) : null}
                <button type="submit">
                  {SUPPLIER_TRANSITION_LABELS[transition as Exclude<typeof transition, 'create'>]}
                </button>
              </form>
            )
          })
      )}
    </fieldset>
  )
}
