/**
 * Statusmodell des Überlassungsvertrags — SPEC **4.8.2**, Objekt
 * `temporaryWorkAgreement` (3.3).
 *
 * `draft` → `inRelease` → `active`, von dort `expired` (Systemübergang) oder
 * `terminated`. Aus `inRelease` führt der Rückzug nach `draft`.
 *
 * **Angelegt vom Vendor Manager, in Kraft gesetzt von den Parteien** (Fußnote
 * [49]). `MA` pflegt den Vertrag, weil der Vendor Manager das Verfahren organisiert
 * und die Preisanlage führt — aber `active` wird er erst mit der Freigabe
 * **beider** Parteien. Es ist ihr Vertrag, nicht der des Vendor Managers, und das
 * ist der Grund, warum dieses Modell überhaupt existiert: eine Freigabe, die
 * kein Übergang ist, wäre eine Freigabe, die nicht protokolliert wird.
 *
 * **Die Freigabe ist ein Vorgang, den jede Partei einmal ausführt** — den
 * Statuswechsel löst die **zweite** aus. Einen Zustand „halb freigegeben" gibt
 * es deshalb nicht: `inRelease` deckt beides ab, und wer schon freigegeben hat,
 * steht im Vermerk. Das ist nicht Sparsamkeit, sondern Genauigkeit — die
 * Reihenfolge der beiden Freigaben hat keine fachliche Bedeutung, ein Zustand
 * je Reihenfolge hätte eine behauptet.
 *
 * Technisch heißt das: der Übergang `release` trägt **beide** Parteirollen und
 * verlangt als Vorbedingung, dass **nach** diesem Vorgang beide Vermerke
 * gesetzt sind (`bothReleasesPresent`). Der Aufrufer schreibt den eigenen
 * Vermerk und fragt den Übergang; fehlt der andere noch, bleibt der Vertrag in
 * `inRelease`, ohne dass ein Übergang nötig war.
 *
 * **Drei harte Vorbedingungen, und jede hat eine Rechtsfolge hinter sich:**
 *
 *  1. **Kennzeichnung** (`designatedAsTemporaryWork`). Ohne die ausdrückliche
 *     Bezeichnung als Arbeitnehmerüberlassung ist K1 in 5.3.3 nicht erfüllt
 *     und § 9 Abs. 1 Nr. 1a AÜG eröffnet.
 *  2. **Erlaubnis** des Verleihers, geprüft bei der Freigabebitte **und** bei
 *     der Freigabe (P9, 5.4). Zwischen beiden können Wochen liegen, und § 12
 *     Abs. 1 Satz 3 AÜG verlangt die Erklärung im Vertrag — eine Erklärung über
 *     eine erloschene Erlaubnis wäre keine.
 *  3. **Urkunde** (`contractDocumentPresent`). § 12 Abs. 1 Satz 1 AÜG verlangt
 *     seit dem 1.1.2025 **Textform** (Art. 55 BEG IV, BGBl. 2024 I Nr. 323),
 *     also § 126b BGB: eine lesbare, **dauerhafte** Wiedergabe in Schriftzeichen
 *     mit Nennung des Erklärenden, ohne Unterschrift. Zwei protokollierte
 *     Freigaben genügen dieser Form — aber nur, wenn der Vertragstext dauerhaft
 *     wiedergegeben ist. Eine Datenbanksicht, die sich mit dem nächsten
 *     Pflegevorgang ändert, ist das nicht. Deshalb schreibt die zweite Freigabe
 *     den Text als Dokument fest (3.10), und dasselbe Dokument belegt die
 *     zweite Anforderung des § 12: Vertragsschluss **vor** Beginn der
 *     Überlassung.
 *
 * **Der Rückzug löscht die Freigaben.** `inRelease` → `draft` ist kein
 * Schönheitsübergang: eine inhaltliche Änderung nach der Freigabe macht die
 * Freigabe gegenstandslos, weil die Partei etwas anderes freigegeben hat als
 * das, was dann gilt. Dass die Vermerke verfallen, ist die Nebenwirkung in
 * 4.8.2 — hier als Vorbedingung nicht prüfbar, sondern Sache des Vorgangs.
 *
 * **Keine Kettenwirkung.** Ein abgelaufener oder gekündigter Vertrag beendet
 * **keine** laufenden Einsätze. Ein Einsatz ohne gültigen Überlassungsvertrag
 * ist ein Befund (K1, 5.3.3), kein Automatismus: die Überlassung findet statt,
 * und das System darf sie nicht verschwinden lassen, nur weil der Vertrag
 * abgelaufen ist. Dieselbe Linie wie bei der erloschenen Erlaubnis (5.4.2 b)
 * — und § 2 Abs. 4 Satz 4 AÜG bestätigt sie: selbst dort läuft die Abwicklung
 * noch bis zu zwölf Monate weiter.
 *
 * Nicht vorhanden — und damit nicht ausdrückbar:
 *
 *  - **Freigabe durch den Vendor Manager**, für keine der beiden Parteien, auch
 *    nicht „im Auftrag" ([49], 3.3). `MA` steht in `roles` von `release`
 *    nicht.
 *  - **`draft` → `active`** ohne Freigabebitte. Wer nicht gefragt wurde, hat
 *    nicht zugestimmt.
 *  - **Inhaltliche Änderung in `inRelease` oder `active`.** Der Weg ist der
 *    Rückzug nach `draft` oder ein neuer Vertrag (3.3).
 *  - **Ein Weg aus `expired` oder `terminated`.** Eine Verlängerung durch
 *    Änderung von `validTo` nach Ablauf wäre ein neuer Vertrag.
 *
 * **Endzustände:** `expired` und `terminated`.
 */
import type { Precondition, StatusModel, TransitionDefinition } from './machine'

export type TemporaryWorkAgreementState =
  | 'draft'
  | 'inRelease'
  | 'active'
  | 'expired'
  | 'terminated'

export const TEMPORARY_WORK_AGREEMENT_STATE_LABELS: {
  readonly [S in TemporaryWorkAgreementState]: string
} = {
  draft: 'Entwurf',
  inRelease: 'in Freigabe',
  active: 'aktiv',
  expired: 'abgelaufen',
  terminated: 'gekündigt',
}

/**
 * Die Tatsachen, die die Vorbedingungen aus 4.8.2 brauchen. Erhoben werden sie
 * vom Aufrufer (`lib/services/masterData.ts`); dieses Modul rechnet nicht und
 * liest nicht.
 */
export interface TemporaryWorkAgreementFacts {
  // — Freigabebitte (4.8.2, draft → inRelease) —
  /** Alle Pflichtfelder aus 3.3 sind gesetzt. */
  readonly mandatoryFieldsPresent: boolean
  /**
   * Die ausdrückliche Bezeichnung als Arbeitnehmerüberlassung ist bestätigt
   * (§ 1 Abs. 1 Satz 5 AÜG, K1 in 5.3.3).
   */
  readonly designatedAsTemporaryWork: boolean
  /**
   * Die erklärte Erlaubnis des Verleihers ist gültig und anerkannt (P9, 5.4;
   * § 12 Abs. 1 Satz 3 AÜG).
   */
  readonly permitValid: boolean
  /** Aktiver Organisationsvertrag mit **beiden** Parteien (4.8.1). */
  readonly bothMasterAgreementsActive: boolean
  /**
   * Eine aktive Preisanlage des Kunden führt eine Position zur vereinbarten
   * Qualifikation (3.3) — ohne Satz ist der Vertrag nicht durchführbar.
   */
  readonly rateForQualificationPresent: boolean

  // — Freigabe (4.8.2, inRelease → active) —
  /**
   * **Nach** diesem Vorgang liegen beide Freigabevermerke vor — der eigene mit
   * diesem Vorgang, der andere schon vorher (4.8.2).
   */
  readonly bothReleasesPresent: boolean
  /**
   * Der Vertragstext ist als Dokument festgeschrieben (3.10, Textform nach
   * § 126b BGB).
   */
  readonly contractDocumentPresent: boolean

  // — Rückzug (4.8.2, inRelease → draft) —
  /** Pflicht beim Rückzug (4.8.2). */
  readonly withdrawalReason: string | null

  // — Ablauf (4.8.2, active → expired; Systemübergang) —
  /** `validTo` ist verstrichen (4.0, Regel 10). */
  readonly validityElapsed: boolean

  // — Kündigung (4.8.2, → terminated) —
  /** Pflicht bei Kündigung (3.3, 4.8.2). */
  readonly terminationReason: string | null
  /** **Welche Partei** gekündigt hat — Pflicht (3.3). */
  readonly terminationRequestedByParty: boolean
}

type AgreementPrecondition = Precondition<TemporaryWorkAgreementFacts>
type AgreementTransition = TransitionDefinition<
  TemporaryWorkAgreementState,
  TemporaryWorkAgreementFacts
>

/* ------------------------------------------------------------------ */
/* Vorbedingungen                                                      */
/* ------------------------------------------------------------------ */

/**
 * Die Erlaubnis des Verleihers (P9, 5.4).
 *
 * Geprüft **zweimal**: bei der Freigabebitte und bei der Freigabe. Das ist
 * keine Verdopplung, sondern die Antwort auf eine Lücke — zwischen Bitte und
 * Freigabe können Wochen liegen, und eine Erlaubniserklärung über eine
 * erloschene Erlaubnis ist keine Erklärung im Sinne des § 12 Abs. 1 Satz 3
 * AÜG.
 */
const permitValid: AgreementPrecondition = {
  description:
    'Die erklärte AÜG-Erlaubnis des Verleihers ist gültig und anerkannt (§ 12 Abs. 1 Satz 3 ' +
    'AÜG, P9 in 5.4).',
  specReference: 'SPEC 4.8.2; 5.4',
  isSatisfied: (facts) => facts.permitValid,
  ruleRef: 'P9',
}

const designated: AgreementPrecondition = {
  description:
    'Der Vertrag bezeichnet die Überlassung ausdrücklich als Arbeitnehmerüberlassung ' +
    '(§ 1 Abs. 1 Satz 5 AÜG) — ohne sie ist Kriterium K1 in 5.3.3 nicht erfüllt.',
  specReference: 'SPEC 4.8.2; 5.3.3, K1',
  isSatisfied: (facts) => facts.designatedAsTemporaryWork,
}

const TRANSITIONS = {
  /** `— → draft` (4.8.2): der Vendor Manager erfasst den Vertrag. */
  create: {
    from: [],
    to: 'draft',
    label: 'Überlassungsvertrag anlegen',
    roles: ['operatorAdmin'],
    specReference: 'SPEC 4.8.2, — → draft',
    preconditions: [],
  },

  /** `draft` → `inRelease` (4.8.2): zur Freigabe an beide Parteien. */
  requestRelease: {
    from: ['draft'],
    to: 'inRelease',
    label: 'Zur Freigabe geben',
    roles: ['operatorAdmin'],
    specReference: 'SPEC 4.8.2, draft → inRelease',
    preconditions: [
      {
        description: 'Alle Pflichtfelder des Überlassungsvertrags sind gesetzt (3.3).',
        specReference: 'SPEC 3.3',
        isSatisfied: (facts) => facts.mandatoryFieldsPresent,
      },
      designated,
      permitValid,
      {
        description:
          'Mit beiden Parteien besteht ein aktiver Organisationsvertrag (4.8.1) — ohne ihn ' +
          'nimmt die Partei am Verfahren nicht teil (1.2).',
        specReference: 'SPEC 4.8.2, draft → inRelease; 4.8.1',
        isSatisfied: (facts) => facts.bothMasterAgreementsActive,
      },
      {
        description:
          'Eine aktive Preisanlage des Kunden führt eine Position zur vereinbarten ' +
          'Qualifikation (3.3) — ohne Satz ist der Vertrag nicht abrechenbar.',
        specReference: 'SPEC 4.8.2, draft → inRelease; 3.3',
        isSatisfied: (facts) => facts.rateForQualificationPresent,
      },
    ],
  },

  /**
   * `inRelease` → `active` (4.8.2) — ausgelöst von der **zweiten** freigebenden
   * Partei.
   *
   * `MA` steht hier nicht: der Vendor Manager gibt für keine der beiden Parteien
   * frei, auch nicht im Auftrag ([49]).
   */
  release: {
    from: ['inRelease'],
    to: 'active',
    label: 'Überlassungsvertrag freigeben',
    roles: ['procurementController', 'supplierCoordinator', 'supplierAdmin'],
    specReference: 'SPEC 4.8.2, inRelease → active',
    preconditions: [
      {
        description:
          'Beide Parteien haben freigegeben (4.8.2) — die zweite Freigabe löst den Übergang ' +
          'aus; fehlt sie noch, bleibt der Vertrag in Freigabe.',
        specReference: 'SPEC 4.8.2, inRelease → active',
        isSatisfied: (facts) => facts.bothReleasesPresent,
      },
      permitValid,
      designated,
      {
        description:
          'Der Vertragstext ist als Dokument festgeschrieben (3.10) — die Textform des ' +
          '§ 126b BGB verlangt eine dauerhafte Wiedergabe, eine Datenbanksicht ist keine.',
        specReference: 'SPEC 4.8.2, inRelease → active; 3.3, Textform',
        isSatisfied: (facts) => facts.contractDocumentPresent,
      },
    ],
  },

  /**
   * `inRelease` → `draft` (4.8.2): Rückzug zur Änderung. Die Freigabevermerke
   * verfallen — eine Änderung nach der Freigabe macht die Freigabe
   * gegenstandslos.
   */
  withdraw: {
    from: ['inRelease'],
    to: 'draft',
    label: 'Freigabe zurückziehen',
    roles: ['operatorAdmin'],
    specReference: 'SPEC 4.8.2, inRelease → draft',
    preconditions: [
      {
        description: 'Die Begründung des Rückzugs ist Pflicht (4.8.2).',
        specReference: 'SPEC 4.8.2, inRelease → draft',
        isSatisfied: (facts) =>
          facts.withdrawalReason !== null && facts.withdrawalReason.trim() !== '',
      },
    ],
  },

  /**
   * `active` → `expired` (4.8.2) — **Systemübergang** im Übergangslauf (4.0,
   * Regel 10). Er nimmt eine Möglichkeit und gewährt keine: kein neuer Einsatz
   * und keine neue Aufstellung zu diesem Paar. Laufende Einsätze laufen weiter.
   */
  expire: {
    from: ['active'],
    to: 'expired',
    label: 'Laufzeit abgelaufen',
    roles: [],
    specReference: 'SPEC 4.8.2, active → expired; 4.0, Regel 10',
    preconditions: [
      {
        description: 'Die Laufzeit des Vertrags ist verstrichen (3.3).',
        specReference: 'SPEC 4.8.2, active → expired',
        isSatisfied: (facts) => facts.validityElapsed,
      },
    ],
  },

  /**
   * `draft`, `inRelease`, `active` → `terminated` (4.8.2): die Kündigung einer
   * der beiden Parteien, erfasst vom Vendor Manager — wie die Beendigung eines
   * Einsatzes (3.7, *Frage 39*).
   */
  terminate: {
    from: ['draft', 'inRelease', 'active'],
    to: 'terminated',
    label: 'Überlassungsvertrag kündigen',
    roles: ['operatorAdmin'],
    specReference: 'SPEC 4.8.2, → terminated',
    preconditions: [
      {
        description: 'Der Kündigungsgrund ist Pflicht (3.3, 4.8.2).',
        specReference: 'SPEC 4.8.2, → terminated',
        isSatisfied: (facts) =>
          facts.terminationReason !== null && facts.terminationReason.trim() !== '',
      },
      {
        description:
          'Festgehalten ist, **welche Partei** gekündigt hat (3.3) — der Vendor Manager kündigt ' +
          'nicht, er erfasst.',
        specReference: 'SPEC 3.3; 4.8.2, → terminated',
        isSatisfied: (facts) => facts.terminationRequestedByParty,
      },
    ],
  },
} as const satisfies Readonly<Record<string, AgreementTransition>>

export type TemporaryWorkAgreementTransitionName = keyof typeof TRANSITIONS

export const TEMPORARY_WORK_AGREEMENT_MODEL: StatusModel<
  TemporaryWorkAgreementState,
  TemporaryWorkAgreementFacts,
  typeof TRANSITIONS
> = {
  object: 'Überlassungsvertrag (3.3)',
  specReference: 'SPEC 4.8.2',
  states: ['draft', 'inRelease', 'active', 'expired', 'terminated'],
  terminalStates: ['expired', 'terminated'],
  transitions: TRANSITIONS,
}
