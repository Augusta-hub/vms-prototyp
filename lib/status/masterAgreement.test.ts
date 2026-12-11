/**
 * Organisationsvertrag und Preisanlage gegen SPEC **4.8.1** und **4.8.3**.
 *
 * Zwei kleine Modelle, zwei Punkte, an denen es fachlich klemmt — und genau
 * die werden hier geprüft:
 *
 *  - beim Vertrag die **Überlappung**: zwei aktive Vereinbarungen derselben
 *    Art mit derselben Gegenpartei darf es nicht geben, ein **Nachfolger**
 *    nach dem Ende aber sehr wohl;
 *  - bei der Anlage, dass **Status und Gültigkeit zweierlei** sind: aktiv
 *    sein darf sie, bevor sie gilt — abgelöst ist sie erst, wenn die
 *    Nachfolgerin wirklich gilt.
 *
 * Diese Tests prüfen Anwendungscode und sind **nicht** die AÜG-Regeln.
 */
import { describe, expect, it } from 'vitest'
import type { ResourceRef } from '../authz/check'
import { CUSTOMER_TENANT, OPERATOR_TENANT, SUPPLIER_TENANT, subject } from '../testing/fixtures'
import { attemptTransition, isTerminal, transitionsFrom } from './machine'
import {
  MASTER_AGREEMENT_MODEL,
  RATE_CARD_MODEL,
  type MasterAgreementFacts,
  type MasterAgreementState,
  type RateCardFacts,
  type RateCardState,
} from './masterAgreement'

function vertragRef(status: MasterAgreementState | null): ResourceRef {
  return {
    type: 'masterAgreement',
    tenantId: OPERATOR_TENANT,
    tenantType: 'operator',
    supplierTenantId: SUPPLIER_TENANT,
    disclosedToTenantIds: [SUPPLIER_TENANT],
    ...(status === null ? {} : { status }),
  }
}

function anlageRef(status: RateCardState | null): ResourceRef {
  return {
    type: 'rateCard',
    tenantId: OPERATOR_TENANT,
    tenantType: 'operator',
    customerTenantId: CUSTOMER_TENANT,
    disclosedToTenantIds: [CUSTOMER_TENANT],
    ...(status === null ? {} : { status }),
  }
}

function vertragstatsachen(teile: Partial<MasterAgreementFacts> = {}): MasterAgreementFacts {
  return {
    mandatoryFieldsPresent: true,
    feeRatePresentIfSupplier: true,
    noOverlappingActive: true,
    validityElapsed: false,
    terminationReason: null,
    ...teile,
  }
}

function anlagentatsachen(teile: Partial<RateCardFacts> = {}): RateCardFacts {
  return {
    belongsToCustomerAgreement: true,
    mandatoryFieldsPresent: true,
    noDuplicateStart: true,
    baseRatesUnique: true,
    successorInForce: false,
    ...teile,
  }
}

describe('Organisationsvertrag (4.8.1)', () => {
  it('entsteht als Entwurf und wird eigens in Kraft gesetzt', () => {
    const angelegt = attemptTransition(MASTER_AGREEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('operatorAdmin'),
      resource: vertragRef('draft'),
      facts: vertragstatsachen(),
    })
    expect(angelegt.applied).toBe(true)
    if (angelegt.applied) expect(angelegt.to).toBe('draft')

    const inKraft = attemptTransition(MASTER_AGREEMENT_MODEL, 'activate', {
      currentStatus: 'draft',
      subject: subject('operatorAdmin'),
      resource: vertragRef('draft'),
      facts: vertragstatsachen(),
    })
    expect(inKraft.applied).toBe(true)
  })

  it('verlangt beim Lieferantenvertrag den Gebührensatz (1.2, 3.3)', () => {
    const outcome = attemptTransition(MASTER_AGREEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('operatorAdmin'),
      resource: vertragRef('draft'),
      facts: vertragstatsachen({ feeRatePresentIfSupplier: false }),
    })
    expect(outcome.applied).toBe(false)
  })

  it('lässt keine zweite aktive Vereinbarung derselben Art mit derselben Gegenpartei zu', () => {
    const outcome = attemptTransition(MASTER_AGREEMENT_MODEL, 'activate', {
      currentStatus: 'draft',
      subject: subject('operatorAdmin'),
      resource: vertragRef('draft'),
      facts: vertragstatsachen({ noOverlappingActive: false }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.reason).toContain('überlappenden')
  })

  it('läuft ohne Benutzer ab (4.0, Regel 10) — und nur mit verstrichener Laufzeit', () => {
    expect(
      attemptTransition(MASTER_AGREEMENT_MODEL, 'expire', {
        currentStatus: 'active',
        resource: vertragRef('active'),
        facts: vertragstatsachen({ validityElapsed: true }),
      }).applied,
    ).toBe(true)
    expect(
      attemptTransition(MASTER_AGREEMENT_MODEL, 'expire', {
        currentStatus: 'active',
        resource: vertragRef('active'),
        facts: vertragstatsachen({ validityElapsed: false }),
      }).applied,
    ).toBe(false)
  })

  it('kündigt nur mit Grund — aus Entwurf und aus Aktiv', () => {
    for (const von of ['draft', 'active'] as const) {
      expect(
        attemptTransition(MASTER_AGREEMENT_MODEL, 'terminate', {
          currentStatus: von,
          subject: subject('operatorAdmin'),
          resource: vertragRef(von),
          facts: vertragstatsachen({ terminationReason: 'Zusammenarbeit beendet' }),
        }).applied,
        von,
      ).toBe(true)
    }
    expect(
      attemptTransition(MASTER_AGREEMENT_MODEL, 'terminate', {
        currentStatus: 'active',
        subject: subject('operatorAdmin'),
        resource: vertragRef('active'),
        facts: vertragstatsachen({ terminationReason: '   ' }),
      }).applied,
    ).toBe(false)
  })

  it('führt den Vertrag allein der Vendor Manager — keine Gegenpartei setzt ihn in Kraft', () => {
    for (const rolle of ['procurementController', 'supplierAdmin'] as const) {
      expect(
        attemptTransition(MASTER_AGREEMENT_MODEL, 'activate', {
          currentStatus: 'draft',
          subject: subject(rolle),
          resource: vertragRef('draft'),
          facts: vertragstatsachen(),
        }).applied,
        rolle,
      ).toBe(false)
    }
  })

  it('kennt `expired` und `terminated` als Endzustände', () => {
    expect(isTerminal(MASTER_AGREEMENT_MODEL, 'expired')).toBe(true)
    expect(isTerminal(MASTER_AGREEMENT_MODEL, 'terminated')).toBe(true)
    expect(transitionsFrom(MASTER_AGREEMENT_MODEL, 'expired')).toEqual([])
  })
})

describe('Preisanlage (4.8.3)', () => {
  it('entsteht nur zu einem **Kundenvertrag** (3.3)', () => {
    expect(
      attemptTransition(RATE_CARD_MODEL, 'create', {
        currentStatus: null,
        subject: subject('operatorAdmin'),
        resource: anlageRef('draft'),
        facts: anlagentatsachen({ belongsToCustomerAgreement: false }),
      }).applied,
    ).toBe(false)
  })

  it('wird von einem **Menschen** in Kraft gesetzt — sie ist eine Vereinbarung', () => {
    const outcome = attemptTransition(RATE_CARD_MODEL, 'activate', {
      currentStatus: 'draft',
      subject: subject('operatorAdmin'),
      resource: anlageRef('draft'),
      facts: anlagentatsachen(),
    })
    expect(outcome.applied).toBe(true)
    // Und **nicht** vom System: der Übergang trägt eine auslösende Rolle.
    expect([...RATE_CARD_MODEL.transitions.activate.roles]).toEqual(['operatorAdmin'])
  })

  it('lässt zwei aktive Anlagen mit demselben Gilt-ab nicht zu', () => {
    const outcome = attemptTransition(RATE_CARD_MODEL, 'activate', {
      currentStatus: 'draft',
      subject: subject('operatorAdmin'),
      resource: anlageRef('draft'),
      facts: anlagentatsachen({ noDuplicateStart: false }),
    })
    expect(outcome.applied).toBe(false)
  })

  it('verlangt je Stufe und Standort **einen** Grundsatz — sonst ist er nicht auflösbar', () => {
    const outcome = attemptTransition(RATE_CARD_MODEL, 'activate', {
      currentStatus: 'draft',
      subject: subject('operatorAdmin'),
      resource: anlageRef('draft'),
      facts: anlagentatsachen({ baseRatesUnique: false }),
    })
    expect(outcome.applied).toBe(false)
  })

  it('läuft erst ab, wenn die Nachfolgeanlage **gilt** — nicht schon, wenn sie vereinbart ist', () => {
    expect(
      attemptTransition(RATE_CARD_MODEL, 'expire', {
        currentStatus: 'active',
        resource: anlageRef('active'),
        facts: anlagentatsachen({ successorInForce: false }),
      }).applied,
    ).toBe(false)
    expect(
      attemptTransition(RATE_CARD_MODEL, 'expire', {
        currentStatus: 'active',
        resource: anlageRef('active'),
        facts: anlagentatsachen({ successorInForce: true }),
      }).applied,
    ).toBe(true)
  })

  it('führt keinen Weg aus `expired` zurück — eine zurückgenommene Preisrunde ist eine neue Anlage', () => {
    expect(isTerminal(RATE_CARD_MODEL, 'expired')).toBe(true)
    expect(transitionsFrom(RATE_CARD_MODEL, 'expired')).toEqual([])
  })
})
