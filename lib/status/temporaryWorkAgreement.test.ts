/**
 * Tests des Überlassungsvertrags gegen SPEC **4.8.2**.
 *
 * Geprüft wird je Übergang: ein erlaubter Fall, die Spalte „Von", die
 * auslösende Rolle und jede Vorbedingung einzeln — dazu die fünf Fälle, die
 * 4.8.2 ausdrücklich **ausschließt**. Drei davon tragen eine Rechtsfolge und
 * stehen deshalb eigens hier: die Freigabe durch den Vendor Manager ([49]), der
 * Vertrag ohne Kennzeichnung (§ 9 Abs. 1 Nr. 1a AÜG) und der Vertrag ohne
 * festgeschriebene Urkunde (§ 126b BGB, § 9 Abs. 1 Nr. 1 AÜG).
 *
 * Diese Tests prüfen Anwendungscode und sind **nicht** die AÜG-Regeln; die
 * stehen als Gherkin in tests/aueg/ und werden hier nicht berührt.
 */
import { describe, expect, it } from 'vitest'
import type { ResourceRef } from '../authz/check'
import { CUSTOMER_TENANT, OPERATOR_TENANT, SUPPLIER_TENANT, subject } from '../testing/fixtures'
import { attemptTransition, isTerminal, transitionsFrom } from './machine'
import {
  TEMPORARY_WORK_AGREEMENT_MODEL,
  type TemporaryWorkAgreementFacts,
  type TemporaryWorkAgreementState,
} from './temporaryWorkAgreement'

function ressource(
  status: TemporaryWorkAgreementState | null,
  options: Partial<ResourceRef> = {},
): ResourceRef {
  return {
    type: 'temporaryWorkAgreement',
    tenantId: OPERATOR_TENANT,
    tenantType: 'operator',
    customerTenantId: CUSTOMER_TENANT,
    supplierTenantId: SUPPLIER_TENANT,
    disclosedToTenantIds: [CUSTOMER_TENANT, SUPPLIER_TENANT],
    ...(status === null ? {} : { status }),
    ...options,
  }
}

function facts(
  overrides: Partial<TemporaryWorkAgreementFacts> = {},
): TemporaryWorkAgreementFacts {
  return {
    mandatoryFieldsPresent: true,
    designatedAsTemporaryWork: true,
    permitValid: true,
    bothMasterAgreementsActive: true,
    rateForQualificationPresent: true,
    bothReleasesPresent: true,
    contractDocumentPresent: true,
    withdrawalReason: null,
    validityElapsed: false,
    terminationReason: null,
    terminationRequestedByParty: false,
    ...overrides,
  }
}

describe('Anlegen (— → draft, SPEC 4.8.2)', () => {
  it('legt der Vendor-Manager-Administrator den Entwurf an', () => {
    const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('operatorAdmin'),
      resource: ressource('draft'),
      facts: facts({ mandatoryFieldsPresent: false, designatedAsTemporaryWork: false }),
    })
    expect(outcome.applied).toBe(true)
    if (outcome.applied) expect(outcome.to).toBe('draft')
  })

  it('legt **keine** Partei ihn an — es ist ihr Vertrag, aber nicht ihr Verfahren ([49])', () => {
    for (const rolle of ['procurementController', 'supplierCoordinator'] as const) {
      const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'create', {
        currentStatus: null,
        subject: subject(rolle),
        resource: ressource('draft'),
        facts: facts(),
      })
      expect(outcome.applied, rolle).toBe(false)
    }
  })
})

describe('Freigabebitte (draft → inRelease, SPEC 4.8.2)', () => {
  const bitten = (teile: Partial<TemporaryWorkAgreementFacts> = {}) =>
    attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'requestRelease', {
      currentStatus: 'draft',
      subject: subject('operatorAdmin'),
      resource: ressource('draft'),
      facts: facts(teile),
    })

  it('gibt der Vendor Manager den vollständigen Entwurf zur Freigabe', () => {
    const outcome = bitten()
    expect(outcome.applied).toBe(true)
    if (outcome.applied) expect(outcome.to).toBe('inRelease')
  })

  it('verlangt die Pflichtfelder des § 12 AÜG (3.3)', () => {
    expect(bitten({ mandatoryFieldsPresent: false }).applied).toBe(false)
  })

  it('verlangt die Kennzeichnung als Arbeitnehmerüberlassung (§ 1 Abs. 1 Satz 5 AÜG)', () => {
    const outcome = bitten({ designatedAsTemporaryWork: false })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.reason).toContain('Arbeitnehmerüberlassung')
  })

  it('verlangt eine gültige Erlaubnis des Verleihers (P9, § 12 Abs. 1 Satz 3 AÜG)', () => {
    const outcome = bitten({ permitValid: false })
    expect(outcome.applied).toBe(false)
    // Die Sperre trägt die Regelkennung: so steht sie im Protokoll (3.12,
    // 4.0 Regel 5) und ist von einer Rechteverweigerung zu unterscheiden.
    if (!outcome.applied) expect(outcome.rejection.ruleRef).toBe('P9')
  })

  it('verlangt den aktiven Organisationsvertrag **beider** Parteien (4.8.1)', () => {
    expect(bitten({ bothMasterAgreementsActive: false }).applied).toBe(false)
  })

  it('verlangt einen Satz zur vereinbarten Qualifikation in der Preisanlage (3.3)', () => {
    expect(bitten({ rateForQualificationPresent: false }).applied).toBe(false)
  })
})

describe('Freigabe (inRelease → active, SPEC 4.8.2)', () => {
  const freigeben = (
    rolle: 'procurementController' | 'supplierCoordinator' | 'supplierAdmin' | 'operatorAdmin',
    teile: Partial<TemporaryWorkAgreementFacts> = {},
  ) =>
    attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'release', {
      currentStatus: 'inRelease',
      subject: subject(rolle),
      resource: ressource('inRelease', { targetStatus: 'active' }),
      facts: facts(teile),
    })

  it('setzt die **zweite** Freigabe den Vertrag in Kraft', () => {
    for (const rolle of ['procurementController', 'supplierCoordinator', 'supplierAdmin'] as const) {
      const outcome = freigeben(rolle)
      expect(outcome.applied, rolle).toBe(true)
      if (outcome.applied) expect(outcome.to).toBe('active')
    }
  })

  it('gibt der Vendor Manager **nicht** frei — auch nicht im Auftrag ([49], 4.8.2)', () => {
    // Die Zeile steht hier und nicht nur im Dienst: `MA` fehlt in `roles`,
    // und damit ist die Freigabe durch den Vendor Manager im Typsystem nicht
    // ausdrückbar. Es ist ihr Vertrag.
    expect(freigeben('operatorAdmin').applied).toBe(false)
  })

  it('wartet auf die zweite Partei: eine Freigabe allein wechselt den Status nicht', () => {
    expect(freigeben('procurementController', { bothReleasesPresent: false }).applied).toBe(false)
  })

  it('prüft die Erlaubnis **erneut** — zwischen Bitte und Freigabe können Wochen liegen', () => {
    const outcome = freigeben('supplierCoordinator', { permitValid: false })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.ruleRef).toBe('P9')
  })

  it('verlangt die festgeschriebene Urkunde (§ 126b BGB, 4.8.2)', () => {
    const outcome = freigeben('procurementController', { contractDocumentPresent: false })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.reason).toContain('126b')
  })
})

describe('Rückzug (inRelease → draft, SPEC 4.8.2)', () => {
  it('zieht der Vendor Manager mit Begründung zurück', () => {
    const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'withdraw', {
      currentStatus: 'inRelease',
      subject: subject('operatorAdmin'),
      resource: ressource('inRelease'),
      facts: facts({ withdrawalReason: 'Arbeitsschutzangabe ergänzt' }),
    })
    expect(outcome.applied).toBe(true)
    if (outcome.applied) expect(outcome.to).toBe('draft')
  })

  it('verlangt die Begründung — ein leerer Text ist keine', () => {
    for (const grund of [null, '', '   ']) {
      const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'withdraw', {
        currentStatus: 'inRelease',
        subject: subject('operatorAdmin'),
        resource: ressource('inRelease'),
        facts: facts({ withdrawalReason: grund }),
      })
      expect(outcome.applied, String(grund)).toBe(false)
    }
  })

  it('zieht **keine** Partei zurück — Anlegen, Ändern und Zurückziehen bleibt beim Vendor Manager', () => {
    const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'withdraw', {
      currentStatus: 'inRelease',
      subject: subject('supplierCoordinator'),
      resource: ressource('inRelease'),
      facts: facts({ withdrawalReason: 'passt uns nicht' }),
    })
    expect(outcome.applied).toBe(false)
  })
})

describe('Ablauf (active → expired, Systemübergang nach 4.0 Regel 10)', () => {
  it('läuft ohne Benutzer ab, wenn die Laufzeit verstrichen ist', () => {
    const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'expire', {
      currentStatus: 'active',
      resource: ressource('active'),
      facts: facts({ validityElapsed: true }),
    })
    expect(outcome.applied).toBe(true)
    if (outcome.applied) expect(outcome.to).toBe('expired')
  })

  it('läuft **nicht** ab, solange die Laufzeit trägt', () => {
    const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'expire', {
      currentStatus: 'active',
      resource: ressource('active'),
      facts: facts({ validityElapsed: false }),
    })
    expect(outcome.applied).toBe(false)
  })
})

describe('Kündigung (→ terminated, SPEC 4.8.2)', () => {
  const kuendigen = (
    von: TemporaryWorkAgreementState,
    teile: Partial<TemporaryWorkAgreementFacts> = {},
  ) =>
    attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'terminate', {
      currentStatus: von,
      subject: subject('operatorAdmin'),
      resource: ressource(von),
      facts: facts({
        terminationReason: 'Standort geschlossen',
        terminationRequestedByParty: true,
        ...teile,
      }),
    })

  it('kündigt aus Entwurf, Freigabe und Aktiv', () => {
    for (const von of ['draft', 'inRelease', 'active'] as const) {
      expect(kuendigen(von).applied, von).toBe(true)
    }
  })

  it('verlangt den Grund **und** die kündigende Partei (3.3)', () => {
    expect(kuendigen('active', { terminationReason: null }).applied).toBe(false)
    expect(kuendigen('active', { terminationRequestedByParty: false }).applied).toBe(false)
  })
})

describe('Was 4.8.2 ausschließt', () => {
  it('führt aus `expired` und `terminated` kein Weg heraus — beides sind Endzustände', () => {
    expect(isTerminal(TEMPORARY_WORK_AGREEMENT_MODEL, 'expired')).toBe(true)
    expect(isTerminal(TEMPORARY_WORK_AGREEMENT_MODEL, 'terminated')).toBe(true)
    expect(transitionsFrom(TEMPORARY_WORK_AGREEMENT_MODEL, 'expired')).toEqual([])
    expect(transitionsFrom(TEMPORARY_WORK_AGREEMENT_MODEL, 'terminated')).toEqual([])
  })

  it('führt **kein** Weg von `draft` nach `active` — wer nicht gefragt wurde, hat nicht zugestimmt', () => {
    const outcome = attemptTransition(TEMPORARY_WORK_AGREEMENT_MODEL, 'release', {
      currentStatus: 'draft',
      subject: subject('procurementController'),
      resource: ressource('draft', { targetStatus: 'active' }),
      facts: facts(),
    })
    expect(outcome.applied).toBe(false)
  })

  it('kennt genau die fünf Zustände aus 4.8.2', () => {
    expect([...TEMPORARY_WORK_AGREEMENT_MODEL.states]).toEqual([
      'draft',
      'inRelease',
      'active',
      'expired',
      'terminated',
    ])
  })
})
