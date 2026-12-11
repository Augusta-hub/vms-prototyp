/**
 * Statusmodelle des Organisationsvertrags und der Preisanlage — SPEC **4.8.1**
 * und **4.8.3**, Objekte `masterAgreement` und `rateCard` (3.3).
 *
 * Zwei kleine Modelle in einer Datei, weil sie zusammengehören: die Preisanlage
 * ist die „Anlage 1" **zum Kundenvertrag** und hat ohne ihn keinen Sinn.
 *
 * ## Organisationsvertrag (4.8.1)
 *
 * `draft` → `active` → `expired` (Systemübergang) oder `terminated`. Er ist der
 * Vertrag zwischen Vendor Manager und **einem** anderen Mandanten: beim Kunden die
 * Beauftragung des Vendor Managers, beim Lieferanten die Teilnahme am Verfahren und
 * die Grundlage der Gebühr (1.2).
 *
 * **Keine Kettenwirkung auf die Überlassungsverträge der Gegenpartei.** Der
 * Organisationsvertrag ist Voraussetzung für das **Entstehen** eines AÜV
 * (4.8.2), nicht für dessen Fortbestand: einen Vertrag zwischen zwei Dritten
 * beendet der Vendor Manager nicht, indem er seinen eigenen beendet. Bestehen bei
 * der Kündigung noch aktive Überlassungsverträge, ist das ein Eskalationsanlass
 * und kein Automatismus.
 *
 * ## Preisanlage (4.8.3)
 *
 * `draft` → `active` → `expired`. **Status und Gültigkeit sind zweierlei:** der
 * Status sagt, ob die Anlage *vereinbart* ist, `validFrom` und `validTo` sagen,
 * für welche **Leistungstage** sie gilt. Eine Anlage darf `active` sein, bevor
 * sie gilt — eine Preisrunde wird vereinbart, bevor sie wirkt. Beides zu
 * vermischen wäre genau der Fehler, aus dem falsche Abrechnungen entstehen.
 *
 * Deshalb ist `draft` → `active` **kein** Systemübergang: in Kraft setzt die
 * Anlage ein Mensch, weil sie eine Vereinbarung ist. Der Systemübergang ist nur
 * der Ablauf, und er folgt der Regel aus 4.0, Regel 10 — „entzogen wird, nie
 * gewährt".
 *
 * **Eine Preisrunde ändert nichts, sie erzeugt** (3.3). Eine aktive oder
 * abgelaufene Anlage und ihre Positionen sind unveränderlich; das ist keine
 * Vorbedingung dieses Modells, sondern eine Invariante der Pflege
 * (`lib/masterdata/invariants.ts`) — ein Statusmodell kann eine Feldänderung
 * nicht verhindern, die niemand als Übergang anmeldet.
 */
import type { StatusModel, TransitionDefinition } from './machine'

/* ================================================================== */
/* 4.8.1 Organisationsvertrag                                          */
/* ================================================================== */

export type MasterAgreementState = 'draft' | 'active' | 'expired' | 'terminated'

export const MASTER_AGREEMENT_STATE_LABELS: {
  readonly [S in MasterAgreementState]: string
} = {
  draft: 'Entwurf',
  active: 'aktiv',
  expired: 'abgelaufen',
  terminated: 'gekündigt',
}

export interface MasterAgreementFacts {
  /** `agreementType`, `counterpartyRef` und `validFrom` sind gesetzt (3.3). */
  readonly mandatoryFieldsPresent: boolean
  /**
   * Bei `supplierAgreement` ist der **Gebührensatz** gesetzt (1.2, 3.3) — ohne
   * ihn ist die Gebührenbemessung an der Aufstellung nicht berechenbar (3.9).
   */
  readonly feeRatePresentIfSupplier: boolean
  /**
   * Keine zweite aktive Vereinbarung derselben Art mit derselben Gegenpartei
   * im überlappenden Zeitraum (4.8.1).
   */
  readonly noOverlappingActive: boolean
  /** `validTo` ist verstrichen (4.0, Regel 10). */
  readonly validityElapsed: boolean
  /** Pflicht bei Kündigung (3.3). */
  readonly terminationReason: string | null
}

type MasterAgreementTransition = TransitionDefinition<MasterAgreementState, MasterAgreementFacts>

const MASTER_TRANSITIONS = {
  create: {
    from: [],
    to: 'draft',
    label: 'Organisationsvertrag anlegen',
    roles: ['operatorAdmin'],
    specReference: 'SPEC 4.8.1, — → draft',
    preconditions: [
      {
        description:
          'Vertragsart, Gegenpartei und Laufzeitbeginn sind gesetzt; bei einem ' +
          'Lieferantenvertrag auch der Gebührensatz (3.3).',
        specReference: 'SPEC 3.3',
        isSatisfied: (facts) => facts.mandatoryFieldsPresent && facts.feeRatePresentIfSupplier,
      },
    ],
  },

  activate: {
    from: ['draft'],
    to: 'active',
    label: 'Organisationsvertrag in Kraft setzen',
    roles: ['operatorAdmin'],
    specReference: 'SPEC 4.8.1, draft → active',
    preconditions: [
      {
        description:
          'Mit derselben Gegenpartei besteht keine zweite aktive Vereinbarung derselben Art ' +
          'im überlappenden Zeitraum (4.8.1).',
        specReference: 'SPEC 4.8.1, draft → active',
        isSatisfied: (facts) => facts.noOverlappingActive,
      },
    ],
  },

  /** Systemübergang (4.0, Regel 10): er nimmt eine Möglichkeit. */
  expire: {
    from: ['active'],
    to: 'expired',
    label: 'Laufzeit abgelaufen',
    roles: [],
    specReference: 'SPEC 4.8.1, active → expired; 4.0, Regel 10',
    preconditions: [
      {
        description: 'Die Laufzeit des Vertrags ist verstrichen (3.3).',
        specReference: 'SPEC 4.8.1, active → expired',
        isSatisfied: (facts) => facts.validityElapsed,
      },
    ],
  },

  terminate: {
    from: ['draft', 'active'],
    to: 'terminated',
    label: 'Organisationsvertrag kündigen',
    roles: ['operatorAdmin'],
    specReference: 'SPEC 4.8.1, → terminated',
    preconditions: [
      {
        description: 'Der Kündigungsgrund ist Pflicht (4.8.1).',
        specReference: 'SPEC 4.8.1, → terminated',
        isSatisfied: (facts) =>
          facts.terminationReason !== null && facts.terminationReason.trim() !== '',
      },
    ],
  },
} as const satisfies Readonly<Record<string, MasterAgreementTransition>>

export type MasterAgreementTransitionName = keyof typeof MASTER_TRANSITIONS

export const MASTER_AGREEMENT_MODEL: StatusModel<
  MasterAgreementState,
  MasterAgreementFacts,
  typeof MASTER_TRANSITIONS
> = {
  object: 'Organisationsvertrag (3.3)',
  specReference: 'SPEC 4.8.1',
  states: ['draft', 'active', 'expired', 'terminated'],
  terminalStates: ['expired', 'terminated'],
  transitions: MASTER_TRANSITIONS,
}

/* ================================================================== */
/* 4.8.3 Preisanlage                                                   */
/* ================================================================== */

export type RateCardState = 'draft' | 'active' | 'expired'

export const RATE_CARD_STATE_LABELS: { readonly [S in RateCardState]: string } = {
  draft: 'Entwurf',
  active: 'aktiv',
  expired: 'abgelaufen',
}

export interface RateCardFacts {
  /**
   * Die Anlage hängt an einem **Kundenvertrag** (3.3) — eine Preisanlage zu
   * einem Lieferantenvertrag ist ein Datenfehler.
   */
  readonly belongsToCustomerAgreement: boolean
  /** `validFrom`, Währung und mindestens eine Position sind gesetzt (3.3). */
  readonly mandatoryFieldsPresent: boolean
  /**
   * Keine zweite aktive Anlage desselben Kunden mit demselben `validFrom`
   * (4.8.3).
   */
  readonly noDuplicateStart: boolean
  /**
   * Je Qualifikationsstufe und Standort höchstens **eine**
   * Grundleistungsposition (4.8.3) — sonst ist der Satz nicht eindeutig
   * auflösbar (3.9).
   */
  readonly baseRatesUnique: boolean
  /**
   * Eine Nachfolgeanlage desselben Kunden ist `active` und ihr `validFrom` ist
   * erreicht (4.8.3) — erst dann ist diese Anlage abgelaufen.
   */
  readonly successorInForce: boolean
}

type RateCardTransition = TransitionDefinition<RateCardState, RateCardFacts>

const RATE_CARD_TRANSITIONS = {
  create: {
    from: [],
    to: 'draft',
    label: 'Preisanlage anlegen',
    roles: ['operatorAdmin'],
    specReference: 'SPEC 4.8.3, — → draft',
    preconditions: [
      {
        description:
          'Die Anlage hängt an einem Kundenvertrag und trägt Gilt-ab, Währung und ' +
          'mindestens eine Position (3.3).',
        specReference: 'SPEC 3.3',
        isSatisfied: (facts) =>
          facts.belongsToCustomerAgreement && facts.mandatoryFieldsPresent,
      },
    ],
  },

  /**
   * `draft` → `active` (4.8.3): die Anlage ist vereinbart. **Kein**
   * Systemübergang — in Kraft setzt sie ein Mensch, weil sie eine Vereinbarung
   * ist, und `validFrom` sagt davon unabhängig, ab wann sie **gilt**.
   */
  activate: {
    from: ['draft'],
    to: 'active',
    label: 'Preisanlage in Kraft setzen',
    roles: ['operatorAdmin'],
    specReference: 'SPEC 4.8.3, draft → active',
    preconditions: [
      {
        description:
          'Für denselben Kunden ist keine zweite Anlage mit demselben Gilt-ab-Datum aktiv ' +
          '(4.8.3) — je Tag ist genau eine gültig.',
        specReference: 'SPEC 4.8.3, draft → active; 3.3',
        isSatisfied: (facts) => facts.noDuplicateStart,
      },
      {
        description:
          'Je Qualifikationsstufe und Standort führt die Anlage höchstens eine ' +
          'Grundleistungsposition (3.3) — sonst ist der Satz nicht eindeutig auflösbar.',
        specReference: 'SPEC 4.8.3, draft → active; 3.3',
        isSatisfied: (facts) => facts.baseRatesUnique,
      },
    ],
  },

  /** Systemübergang (4.0, Regel 10): die Nachfolgeanlage hat begonnen. */
  expire: {
    from: ['active'],
    to: 'expired',
    label: 'Nachfolgeanlage in Kraft',
    roles: [],
    specReference: 'SPEC 4.8.3, active → expired; 4.0, Regel 10',
    preconditions: [
      {
        description:
          'Eine Nachfolgeanlage desselben Kunden ist aktiv und ihr Gilt-ab-Datum ist ' +
          'erreicht (4.8.3). Für frühere Leistungstage bleibt diese Anlage maßgeblich.',
        specReference: 'SPEC 4.8.3, active → expired',
        isSatisfied: (facts) => facts.successorInForce,
      },
    ],
  },
} as const satisfies Readonly<Record<string, RateCardTransition>>

export type RateCardTransitionName = keyof typeof RATE_CARD_TRANSITIONS

export const RATE_CARD_MODEL: StatusModel<RateCardState, RateCardFacts, typeof RATE_CARD_TRANSITIONS> =
  {
    object: 'Preisanlage (3.3)',
    specReference: 'SPEC 4.8.3',
    states: ['draft', 'active', 'expired'],
    terminalStates: ['expired'],
    transitions: RATE_CARD_TRANSITIONS,
  }
