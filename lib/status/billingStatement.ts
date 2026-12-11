/**
 * Statusmodell der Abrechnungsaufstellung — SPEC **4.5.2**, Objekte
 * `billingStatement` und `billingStatementItem` (3.9).
 *
 * `created` → `inReview` → `released`, von dort `disputed` (und über die
 * Klärung zurück in die Prüfung) oder `confirmed`. Aus jedem dieser Zustände
 * führt `cancelled`.
 *
 * **Die Zustände haben den Umbau überlebt, die Seiten nicht** (*Frage 62*). Bis
 * zum 3. Dezember 2026 führte dieses Modell eine Spalte „Seite / Variante":
 * eine Verkaufsseite (der Vendor Manager stellt dem Kunden) und eine Einkaufsseite
 * im Gutschriftverfahren. Beides setzte voraus, dass der Vendor Manager Stunden
 * einkauft und weiterverkauft — Kettenverleih, und nach § 1 Abs. 1 Satz 3 AÜG
 * unzulässig (1.2). Geblieben ist der Lebenszyklus: zu prüfen, freizugeben, zu
 * beanstanden und zu stornieren ist an einer **Abrechnungsgrundlage** dasselbe
 * wie an einem Beleg. Falsch war nie der Zyklus, sondern wer den Beleg
 * ausstellt.
 *
 * **Ein Datensatz, zwei Sichten** (3.9). Die freigegebene Aufstellung ist für
 * den Lieferanten die **Rechnungsvorschau** — die Grundlage seiner eigenen
 * Rechnung an den Entleiher — und für den Kunden Teil seiner **Prüfliste**.
 * Beanstanden können deshalb **beide**: `KE` ([31]) und `LD` ([32]). Dafür
 * genügt **ein** Übergang mit zwei Rollen, und das ist der Unterschied zum
 * alten Modell, das zwei brauchte: damals durfte `KE` einen Einkaufsbeleg nicht
 * beanstanden, den sie nie sah. Heute sehen beide dieselbe Aufstellung.
 *
 * **Bestätigen kann nur der Lieferant** ([32], 4.5.2). Er ist derjenige, der
 * auf dieser Grundlage eine Rechnung schreibt; mit seiner Bestätigung steht
 * auch die Gebührenbemessung fest. Der Kunde hat mit [31] allein die
 * Beanstandung: seine Prüfliste ist ein **Vorlauf**, keine Abnahme — die
 * Rechnung trifft ihn ohnehin vom Verleiher. Ein Zustand „vom Kunden
 * akzeptiert" wäre eine Behauptung über eine Handlung, die niemand vorgenommen
 * hat.
 *
 * **Vier Augen bleiben, obwohl die Aufstellung kein Beleg ist.** Sie ist die
 * Grundlage einer Rechnung und einer Gebühr; wer sie erstellt, gibt sie nicht
 * frei ([30], 2.4 Regel 5).
 *
 * **Keine AÜG-Sperre an diesem Modell.** 4.7 ordnet der Aufstellung drei Zeilen
 * zu — **Q38** (P9, Erlaubnis im Leistungszeitraum), **Q39** (P4,
 * Vergleichsentgelt) und **Q40** (P5, Branchenzuschlagsstufe) —, und alle drei
 * sind Warnung oder Information, keine Sperre. Der Grund steht in 5.5.5: die
 * Leistung ist **erbracht**, und eine Sperre der Abrechnung verhindert keine
 * Überlassung mehr; sie würde dem Leiharbeitnehmer und dem Lieferanten das
 * Entgelt für einen Fehler vorenthalten, der vorher entstanden ist. Deshalb
 * trägt keine Vorbedingung dieses Modells eine `ruleRef` — die Befunde stehen
 * im Ergebnis des Dienstes.
 *
 * **Eine Vorbedingung ist dagegen hart und neu:** ohne im Leistungszeitraum
 * gültigen **Überlassungsvertrag** entsteht keine Aufstellung. Ohne AÜV fehlt
 * der Überlassung die vertragliche Grundlage (§ 12 AÜG); eine
 * Abrechnungsgrundlage dafür zu erzeugen hieße, eine Überlassung ohne Vertrag
 * zu dokumentieren. Das ist keine AÜG-Prüfung im Sinne von Kapitel 5, sondern
 * eine Vorbedingung des Vorgangs — und sie sperrt.
 *
 * Nicht vorhanden — und damit nicht ausdrückbar:
 *
 *  - **Ein Beleg des Vendor Managers über Überlassungsleistung.** In keinem
 *    Zustand: was dieses Modell führt, ist eine Grundlage, keine Forderung
 *    (1.2).
 *  - **Freigabe durch den Ersteller.** Vier-Augen-Prinzip ([30], 2.4 Regel 5).
 *    Die Vorbedingung prüft die **Person** und trifft damit auch `MA`, dessen
 *    Zelle in 2.2 keine Fußnote trägt.
 *  - **Eine Bestätigung durch den Kunden.** Siehe oben.
 *  - **`disputed` → `released`.** Die Klärung führt zurück in die **Prüfung**;
 *    freigegeben wird erneut, mit erneutem Vier-Augen-Prinzip.
 *  - **Eine Bestätigungsfiktion.** Der Ablauf von `billingReviewDeadlineDays`
 *    erzeugt Erinnerung und Eskalation, nie den Übergang (2.4, Regel 1).
 *  - **Eine Aufstellung aus nicht genehmigten Zeiten.** `created` setzt
 *    ausschließlich Journale in `approved` voraus (3.9, 4.4).
 *  - **Eine Änderung einer freigegebenen Aufstellung.** Korrekturen laufen über
 *    Storno und Nachaufstellung; die alte bleibt (3.9).
 *  - **Ein Weg aus `confirmed` oder `cancelled`.**
 *
 * **Endzustände:** `confirmed` und `cancelled`.
 */
import type { Precondition, StatusModel, TransitionDefinition } from './machine'

export type BillingStatementState =
  | 'created'
  | 'inReview'
  | 'released'
  | 'disputed'
  | 'confirmed'
  | 'cancelled'

export const BILLING_STATEMENT_STATE_LABELS: {
  readonly [S in BillingStatementState]: string
} = {
  created: 'erstellt',
  inReview: 'in Prüfung',
  released: 'freigegeben',
  disputed: 'beanstandet',
  confirmed: 'bestätigt',
  cancelled: 'storniert',
}

/**
 * Die Tatsachen, die die Vorbedingungen aus 4.5.2 brauchen. Erhoben werden sie
 * vom Aufrufer (`lib/services/billing.ts`); dieses Modul rechnet nicht und
 * liest nicht.
 */
export interface BillingStatementFacts {
  // — Anlage (4.5.2, — → created) —
  /** Zahl der zugrunde liegenden Stundenjournale; 3.9 verlangt mindestens einen. */
  readonly timesheetCount: number
  /** Alle zugrunde liegenden Journale stehen auf `approved` (3.9, 4.4). */
  readonly allTimesheetsApproved: boolean
  /** Zustand der Abrechnungsperiode (4.5.1). */
  readonly billingPeriodStatus: 'open' | 'closed'
  /**
   * Der **Überlassungsvertrag** war im gesamten Leistungszeitraum gültig
   * (4.5.2, 3.3). Ohne AÜV fehlt der Überlassung die vertragliche Grundlage
   * (§ 12 AÜG).
   */
  readonly agreementCoversPeriod: boolean
  /**
   * Zu jedem **Leistungstag** gibt es eine gültige Preisanlage mit passender
   * Position — oder einen genehmigten abweichenden Satz am Einsatz (3.3, 3.7).
   */
  readonly ratesPresent: boolean
  /** Mindestens eine Aufstellungsposition ist entstanden. */
  readonly itemCount: number
  /**
   * Es gibt keine andere nicht stornierte Aufstellung für dieselbe Periode,
   * denselben Kunden und denselben Lieferanten (3.9) — sonst gäbe es zwei
   * Rechnungsgrundlagen für dieselben Stunden.
   */
  readonly noLivingDuplicate: boolean

  // — Prüfung (4.5.2, created → inReview) —
  /** Summen abgeleitet und mit den Journalen abgeglichen (4.5.2). */
  readonly amountsMatchTimesheets: boolean

  // — Freigabe (4.5.2, inReview → released) —
  readonly actingUserId: string
  readonly createdById: string

  // — Beanstandung (4.5.2, released → disputed) —
  /** Pflicht bei Beanstandung (3.9, 4.5.2). */
  readonly disputeReason: string | null
  /** Die Prüffrist `billingReviewDeadlineDays` läuft noch (4.0, 4.5.2). */
  readonly withinReviewDeadline: boolean

  // — Bestätigung (4.5.2, released → confirmed) —
  /** Eine erhobene und **nicht geklärte** Beanstandung (4.5.2). */
  readonly openDispute: boolean

  // — Klärung (4.5.2, disputed → inReview) —
  /** Pflicht bei der Rückführung (4.5.2: „Klärung dokumentiert"). */
  readonly disputeResolutionNote: string | null
  /** Ein zugrunde liegendes Journal ist nicht mehr der gültige (4.4). */
  readonly timesheetsChanged: boolean
  /** Zu jedem geänderten Journal ist die Korrekturfassung genehmigt (4.4). */
  readonly correctionsApproved: boolean

  // — Storno (4.5.2, → cancelled) —
  /** Pflicht bei Storno (4.5.2). */
  readonly cancellationReason: string | null

  /**
   * Stichtag: Prüfzeitraum des Belegs ist „frühester `periodFrom` bis
   * spätester `periodTo` der zugrunde liegenden Journale" (5.0).
   */
  readonly evaluationDate: Date
}

type BillingPrecondition = Precondition<BillingStatementFacts>
type BillingTransition = TransitionDefinition<BillingStatementState, BillingStatementFacts>

/* ------------------------------------------------------------------ */
/* Vorbedingungen                                                      */
/* ------------------------------------------------------------------ */

/**
 * Vier-Augen-Prinzip der Freigabe (2.4 Regel 5, Fußnote [30]).
 *
 * Geprüft wird die **Person**, nicht die Rolle — und deshalb trifft die Regel
 * auch `MA`, dessen Zelle in 2.2 ein `S` ohne Fußnote trägt. Fußnote [30]
 * prüft dasselbe noch einmal an der Zelle des `MD`: zwei Schichten, damit
 * keine allein hält.
 */
const fourEyes: BillingPrecondition = {
  description:
    'Die freigebende Person hat die Aufstellung nicht erstellt — Vier-Augen-Prinzip ' +
    '(2.4, Regel 5; Fußnote [30]).',
  specReference: 'SPEC 4.5.2, inReview → released; 2.4, Regel 5',
  isSatisfied: (facts) => facts.actingUserId !== facts.createdById,
}

/** Die Beanstandung trägt ihren Grund (3.9, 4.5.2). */
const disputeReasonGiven: BillingPrecondition = {
  description: 'Der Beanstandungsgrund ist Pflicht (3.9).',
  specReference: 'SPEC 4.5.2, released → disputed; 3.9',
  isSatisfied: (facts) =>
    facts.disputeReason !== null && facts.disputeReason.trim() !== '',
}

/**
 * Die Beanstandung liegt in der Prüffrist (4.5.2: „innerhalb der Prüffrist").
 *
 * `billingReviewDeadlineDays` ist eine **Prozessfrist** (4.0): ihr Ablauf
 * erzeugt Erinnerung und Eskalation, nie einen Übergang. Hier wirkt sie
 * andersherum — sie begrenzt eine Handlung, statt eine auszulösen. Das ist
 * kein Widerspruch zu 2.4 Regel 1: die Aufstellung bleibt nach Fristablauf
 * `released`, und 4.5.2 nennt diesen Ruhezustand ausdrücklich als „gilt als
 * akzeptiert, solange keine Beanstandung erfolgt".
 */
const withinReviewDeadline: BillingPrecondition = {
  description:
    'Die Prüffrist der Aufstellung läuft noch (`billingReviewDeadlineDays`, 4.0) — nach ihrem ' +
    'Ablauf gilt die freigegebene Aufstellung als akzeptiert (4.5.2).',
  specReference: 'SPEC 4.5.2, released → disputed; 4.0, Prozessfristen',
  isSatisfied: (facts) => facts.withinReviewDeadline,
}

const TRANSITIONS = {
  /**
   * `— → created` (4.5.2). Die Positionen werden aus den Journalen
   * **abgeleitet**, nicht eingegeben (3.9) — je Journal und Leistungstag eine
   * Grundleistungsposition und je Zuschlagsart eine weitere.
   */
  create: {
    from: [],
    to: 'created',
    label: 'Aufstellung erstellen',
    roles: ['operatorCoordinator', 'operatorAdmin'],
    specReference: 'SPEC 4.5.2, — → created',
    preconditions: [
      {
        description: 'Mindestens ein zugrunde liegendes Stundenjournal (3.9).',
        specReference: 'SPEC 3.9',
        isSatisfied: (facts) => facts.timesheetCount > 0,
      },
      {
        description:
          'Alle zugrunde liegenden Stundenjournale stehen auf „genehmigt" (3.9, 4.4) — ' +
          'aus nicht genehmigten Zeiten entsteht kein Beleg.',
        specReference: 'SPEC 4.5.2, — → created; 4.4',
        isSatisfied: (facts) => facts.allTimesheetsApproved,
      },
      {
        description: 'Die Abrechnungsperiode ist offen (4.5.1).',
        specReference: 'SPEC 4.5.2, — → created; 4.5.1',
        isSatisfied: (facts) => facts.billingPeriodStatus === 'open',
      },
      {
        description:
          'Der Überlassungsvertrag war im gesamten Leistungszeitraum gültig (3.3) — ohne ' +
          'AÜV fehlt der Überlassung die vertragliche Grundlage (§ 12 AÜG), und eine ' +
          'Abrechnungsgrundlage dafür zu erzeugen hieße, eine Überlassung ohne Vertrag zu ' +
          'dokumentieren.',
        specReference: 'SPEC 4.5.2, — → created; 3.3',
        isSatisfied: (facts) => facts.agreementCoversPeriod,
      },
      {
        description:
          'Zu jedem Leistungstag liegt eine gültige Preisanlage mit passender Position vor ' +
          'oder am Einsatz ein genehmigter abweichender Satz (3.3, 3.7) — ohne Satz gibt es ' +
          'keinen Betrag.',
        specReference: 'SPEC 4.5.2, — → created; 3.3',
        isSatisfied: (facts) => facts.ratesPresent,
      },
      {
        description: 'Mindestens eine Aufstellungsposition ist entstanden (3.9).',
        specReference: 'SPEC 3.9',
        isSatisfied: (facts) => facts.itemCount > 0,
      },
      {
        description:
          'Für diese Periode, diesen Kunden und diesen Lieferanten gibt es keine andere ' +
          'nicht stornierte Aufstellung (3.9) — zwei wären zwei Rechnungsgrundlagen für ' +
          'dieselben Stunden.',
        specReference: 'SPEC 3.9, Beziehungen',
        isSatisfied: (facts) => facts.noLivingDuplicate,
      },
    ],
  },

  /** `created` → `inReview` (4.5.2). */
  review: {
    from: ['created'],
    to: 'inReview',
    label: 'Aufstellung prüfen',
    roles: ['operatorCoordinator', 'operatorAdmin'],
    specReference: 'SPEC 4.5.2, created → inReview',
    preconditions: [
      {
        description:
          'Die Summen sind abgeleitet und stimmen mit den Stundenjournalen überein (4.5.2).',
        specReference: 'SPEC 4.5.2, created → inReview',
        isSatisfied: (facts) => facts.amountsMatchTimesheets,
      },
    ],
  },

  /** `inReview` → `released` (4.5.2). */
  release: {
    from: ['inReview'],
    to: 'released',
    label: 'Aufstellung freigeben',
    roles: ['operatorCoordinator', 'operatorAdmin'],
    specReference: 'SPEC 4.5.2, inReview → released',
    preconditions: [fourEyes],
  },

  /**
   * `released` → `disputed` (4.5.2) — **ein** Übergang für beide Parteien.
   *
   * Vor dem Umbau (*Frage 62*) gab es zwei, weil es zwei Belege gab und `KE`
   * den Einkaufsbeleg nie sah. Heute sehen beide **dieselbe** Aufstellung: der
   * Lieferant als Rechnungsvorschau, der Kunde in seiner Prüfliste (3.9).
   * Zwei Übergänge mit identischen Vorbedingungen wären jetzt eine
   * Unterscheidung ohne Unterschied. Die Statusführung bleibt in beiden Fällen
   * beim Vendor Manager ([31], [32]).
   */
  dispute: {
    from: ['released'],
    to: 'disputed',
    label: 'Aufstellung beanstanden',
    roles: ['procurementController', 'supplierCoordinator'],
    specReference: 'SPEC 4.5.2, released → disputed',
    preconditions: [disputeReasonGiven, withinReviewDeadline],
  },

  /**
   * `released` → `confirmed` (4.5.2) — **nur der Lieferant**.
   *
   * Er ist derjenige, der auf dieser Grundlage eine Rechnung schreibt; mit
   * seiner Bestätigung steht auch die Gebührenbemessung fest. Der Kunde hat mit
   * [31] allein die Beanstandung: seine Prüfliste ist ein Vorlauf, keine
   * Abnahme. Die Rolle steht in `roles` — eine Vorbedingung, die die „Seite"
   * prüft, braucht es nicht mehr, weil es keine gibt.
   */
  confirm: {
    from: ['released'],
    to: 'confirmed',
    label: 'Aufstellung bestätigen',
    roles: ['supplierCoordinator'],
    specReference: 'SPEC 4.5.2, released → confirmed',
    preconditions: [
      {
        description: 'Keine offene Beanstandung (4.5.2).',
        specReference: 'SPEC 4.5.2, released → confirmed',
        isSatisfied: (facts) => !facts.openDispute,
      },
    ],
  },

  /**
   * `disputed` → `inReview` (4.5.2): die Klärung führt zurück in die
   * **Prüfung**, nicht in die Freigabe — freigegeben wird erneut, mit erneutem
   * Vier-Augen-Prinzip.
   */
  clarify: {
    from: ['disputed'],
    to: 'inReview',
    label: 'Beanstandung klären',
    roles: ['operatorCoordinator', 'operatorAdmin'],
    specReference: 'SPEC 4.5.2, disputed → inReview',
    preconditions: [
      {
        description: 'Die Klärung ist dokumentiert (4.5.2).',
        specReference: 'SPEC 4.5.2, disputed → inReview',
        isSatisfied: (facts) =>
          facts.disputeResolutionNote !== null && facts.disputeResolutionNote.trim() !== '',
      },
      {
        description:
          'Haben sich die Zeiten geändert, ist die Korrekturfassung des Stundenjournals ' +
          'genehmigt (4.4) — ein Beleg über ersetzte Zeiten wäre ein Beleg über Zeiten, ' +
          'die niemand genehmigt hat.',
        specReference: 'SPEC 4.5.2, disputed → inReview; 4.4',
        isSatisfied: (facts) => !facts.timesheetsChanged || facts.correctionsApproved,
      },
    ],
  },

  /**
   * `created`, `inReview`, `released`, `disputed` → `cancelled` (4.5.2).
   *
   * **Ein** Übergang mit vier Ausgangszuständen, weil 4.5.2 ihn in **einer**
   * Zeile führt. Der stornierte Beleg bleibt erhalten; der Storno erzeugt
   * einen neuen Beleg mit `cancellationOf` (3.9), und die Belegnummern bleiben
   * lückenlos.
   */
  cancel: {
    from: ['created', 'inReview', 'released', 'disputed'],
    to: 'cancelled',
    label: 'Aufstellung stornieren',
    roles: ['operatorCoordinator', 'operatorAdmin'],
    specReference: 'SPEC 4.5.2, → cancelled',
    preconditions: [
      {
        description: 'Der Stornogrund ist Pflicht (4.5.2).',
        specReference: 'SPEC 4.5.2, → cancelled',
        isSatisfied: (facts) =>
          facts.cancellationReason !== null && facts.cancellationReason.trim() !== '',
      },
    ],
  },
} as const satisfies Readonly<Record<string, BillingTransition>>

export type BillingStatementTransitionName = keyof typeof TRANSITIONS

export const BILLING_STATEMENT_MODEL: StatusModel<
  BillingStatementState,
  BillingStatementFacts,
  typeof TRANSITIONS
> = {
  object: 'Abrechnungsaufstellung (3.9)',
  specReference: 'SPEC 4.5.2',
  states: ['created', 'inReview', 'released', 'disputed', 'confirmed', 'cancelled'],
  terminalStates: ['confirmed', 'cancelled'],
  transitions: TRANSITIONS,
}
