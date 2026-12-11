/**
 * Tests der Abrechnungsaufstellung gegen SPEC 4.5.2.
 *
 * Geprüft wird je Übergang: ein erlaubter Fall, die Spalte „Von", die
 * auslösende Rolle und jede Vorbedingung einzeln. Dazu die Fälle, die 4.5.2
 * ausdrücklich **ausschließt** — die Freigabe durch den Ersteller, die
 * Bestätigung durch den Kunden, der Weg von `disputed` direkt nach `released`,
 * die Bestätigungsfiktion — und die Eigenheit dieses Modells: es trägt **keine**
 * AÜG-Sperre, weil 4.7 der Aufstellung nur Warnungen und Informationen
 * zuordnet (5.5.5).
 *
 * **Die Seiten sind entfallen** (*Frage 62*): es gibt eine Aufstellung, die
 * beide Parteien sehen. Die Tests, die früher prüften, dass die Kundenseite
 * keinen Einkaufsbeleg beanstandet, sind damit gegenstandslos — an ihre Stelle
 * tritt der Nachweis, dass **beide** dieselbe Aufstellung beanstanden dürfen.
 *
 * Diese Tests prüfen Anwendungscode und sind **nicht** die AÜG-Regeln; die
 * stehen als Gherkin in tests/aueg/ und werden hier nicht berührt.
 */
import { describe, expect, it } from 'vitest'
import type { ResourceRef } from '../authz/check'
import {
  CUSTOMER_TENANT,
  DAY,
  OPERATOR_TENANT,
  SUPPLIER_TENANT,
  subject,
} from '../testing/fixtures'
import {
  BILLING_STATEMENT_MODEL,
  type BillingStatementFacts,
  type BillingStatementState,
} from './billingStatement'
import {
  attemptTransition,
  isTerminal,
  transitionsFrom,
  type TransitionDefinition,
} from './machine'

const TODAY = DAY('2026-11-12')
const ERSTELLER = 'user-operatorCoordinator'
const ANDERE_PERSON = 'user-operatorAdmin'

/**
 * Die Aufstellung — **ein** Datensatz, offengelegt an **beide** Parteien (3.9).
 *
 * Vor dem Umbau gab es hier zwei Hilfsfunktionen, eine je Belegseite. Dass es
 * jetzt eine ist, ist der Kern der Änderung: der Kunde und der Lieferant sehen
 * dasselbe.
 */
function resource(
  status: BillingStatementState,
  options: Partial<ResourceRef> = {},
): ResourceRef {
  return {
    type: 'billingStatement',
    tenantId: OPERATOR_TENANT,
    tenantType: 'operator',
    customerTenantId: CUSTOMER_TENANT,
    supplierTenantId: SUPPLIER_TENANT,
    status,
    createdById: ERSTELLER,
    disclosedToTenantIds: [CUSTOMER_TENANT, SUPPLIER_TENANT],
    ...options,
  }
}

function facts(overrides: Partial<BillingStatementFacts> = {}): BillingStatementFacts {
  return {
    timesheetCount: 2,
    allTimesheetsApproved: true,
    billingPeriodStatus: 'open',
    agreementCoversPeriod: true,
    ratesPresent: true,
    itemCount: 3,
    noLivingDuplicate: true,
    amountsMatchTimesheets: true,
    actingUserId: ANDERE_PERSON,
    createdById: ERSTELLER,
    disputeReason: null,
    withinReviewDeadline: true,
    openDispute: false,
    disputeResolutionNote: null,
    timesheetsChanged: false,
    correctionsApproved: true,
    cancellationReason: null,
    evaluationDate: TODAY,
    ...overrides,
  }
}

describe('Erstellen (— → created, SPEC 4.5.2)', () => {
  it('erstellt den Beleg aus genehmigten Journalen in einer offenen Periode', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('operatorCoordinator'),
      resource: resource('created'),
      facts: facts(),
    })
    expect(outcome.applied).toBe(true)
    if (outcome.applied) expect(outcome.to).toBe('created')
  })

  it('verweigert ihn aus nicht genehmigten Zeiten (3.9, 4.4)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('operatorCoordinator'),
      resource: resource('created'),
      facts: facts({ allTimesheetsApproved: false }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('precondition')
  })

  it('verweigert ihn ohne Stundenjournal — 3.9 verlangt mindestens einen', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('operatorCoordinator'),
      resource: resource('created'),
      facts: facts({ timesheetCount: 0 }),
    })
    expect(outcome.applied).toBe(false)
  })

  it('verweigert ihn in einer geschlossenen Periode (4.5.1)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('operatorCoordinator'),
      resource: resource('created'),
      facts: facts({ billingPeriodStatus: 'closed' }),
    })
    expect(outcome.applied).toBe(false)
  })

  it('verweigert ihn ohne Preisposition der eigenen Seite (3.3)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('operatorCoordinator'),
      resource: resource('created'),
      facts: facts({ ratesPresent: false }),
    })
    expect(outcome.applied).toBe(false)
  })

  it('verweigert einen Beleg ohne Position', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('operatorCoordinator'),
      resource: resource('created'),
      facts: facts({ itemCount: 0 }),
    })
    expect(outcome.applied).toBe(false)
  })

  it('verweigert sie ohne im Leistungszeitraum gültigen Überlassungsvertrag (3.3, § 12 AÜG)', () => {
    // Die härteste neue Vorbedingung (*Frage 62*): ohne AÜV fehlt der
    // Überlassung die vertragliche Grundlage, und eine Abrechnungsgrundlage
    // dafür wäre die Dokumentation einer Überlassung ohne Vertrag.
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('operatorCoordinator'),
      resource: resource('created'),
      facts: facts({ agreementCoversPeriod: false }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('precondition')
  })

  it('verweigert eine zweite lebende Aufstellung für dasselbe Paar und dieselbe Periode (3.9)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('operatorCoordinator'),
      resource: resource('created'),
      facts: facts({ noLivingDuplicate: false }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('precondition')
  })

  it('verweigert sie dem Lieferanten — seine Rechnung schreibt er selbst, außerhalb ([32])', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('supplierCoordinator'),
      resource: resource('created'),
      facts: facts(),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('roleNotTriggering')
  })

  it('verweigert ihn der Kundenseite — `KE` trägt nur `L[2] S[31]`', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'create', {
      currentStatus: null,
      subject: subject('procurementController'),
      resource: resource('created'),
      facts: facts(),
    })
    expect(outcome.applied).toBe(false)
  })
})

describe('Prüfen (created → inReview, SPEC 4.5.2)', () => {
  it('führt den Beleg in die Prüfung, wenn die Summen stimmen', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'review', {
      currentStatus: 'created',
      subject: subject('operatorCoordinator'),
      resource: resource('created'),
      facts: facts(),
    })
    expect(outcome.applied).toBe(true)
  })

  it('verweigert sie, wenn die Summen nicht zu den Journalen passen (4.5.2)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'review', {
      currentStatus: 'created',
      subject: subject('operatorCoordinator'),
      resource: resource('created'),
      facts: facts({ amountsMatchTimesheets: false }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('precondition')
  })

  it('läuft auch durch den Ersteller — geprüft werden darf der eigene Beleg', () => {
    // Das Vier-Augen-Prinzip aus [30] gilt der **Freigabe**, nicht der
    // Prüfung: 4.5.2 nennt es nur in der Zeile `inReview` → `released`.
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'review', {
      currentStatus: 'created',
      subject: subject('operatorCoordinator'),
      resource: resource('created'),
      facts: facts({ actingUserId: ERSTELLER }),
    })
    expect(outcome.applied).toBe(true)
  })
})

describe('Freigeben (inReview → released, SPEC 4.5.2)', () => {
  it('gibt den Beleg durch eine andere Person als den Ersteller frei', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'release', {
      currentStatus: 'inReview',
      subject: subject('operatorAdmin'),
      resource: resource('inReview'),
      facts: facts(),
    })
    expect(outcome.applied).toBe(true)
    if (outcome.applied) expect(outcome.to).toBe('released')
  })

  it('verweigert die Freigabe durch den Ersteller — beim `MD` schon die Fußnote [30]', () => {
    // Zwei Schichten, und hier greift die **erste**: die Prüffunktion wertet
    // [30] an der Zelle des `MD` aus, bevor die Vorbedingungen laufen (4.0,
    // Reihenfolge der Prüfung). Deshalb `notPermitted` und nicht
    // `precondition`.
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'release', {
      currentStatus: 'inReview',
      subject: subject('operatorCoordinator'),
      resource: resource('inReview'),
      facts: facts({ actingUserId: ERSTELLER }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('notPermitted')
  })

  it('verweigert sie auch dem Vendor-Manager-Administrator — hier trägt die Vorbedingung', () => {
    // Die Zelle des `MA` trägt in 2.2 **keine** Fußnote. Fiele die
    // Vorbedingung aus dem Modell weg, könnte er seinen eigenen Beleg
    // freigeben — die zweite Schicht ist deshalb nicht Zierde.
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'release', {
      currentStatus: 'inReview',
      subject: subject('operatorAdmin'),
      resource: resource('inReview', { createdById: ANDERE_PERSON }),
      facts: facts({ actingUserId: ANDERE_PERSON, createdById: ANDERE_PERSON }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('precondition')
  })

  it('führt nicht aus `created` — der Beleg wird zuerst geprüft (4.5.2)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'release', {
      currentStatus: 'created',
      subject: subject('operatorAdmin'),
      resource: resource('created'),
      facts: facts(),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('statusMismatch')
  })
})

describe('Beanstanden (released → disputed, SPEC 4.5.2)', () => {
  it('die Kundenseite beanstandet die Aufstellung ([31])', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'dispute', {
      currentStatus: 'released',
      subject: subject('procurementController'),
      resource: resource('released'),
      facts: facts({ disputeReason: 'Die Stunden am 12.10. sind nicht erbracht.' }),
    })
    expect(outcome.applied).toBe(true)
    if (outcome.applied) expect(outcome.to).toBe('disputed')
  })

  it('der Lieferant beanstandet **dieselbe** Aufstellung ([32])', () => {
    // Der Kern des Umbaus: ein Übergang, zwei Rollen. Vorher brauchte es zwei
    // Übergänge, weil es zwei Belege gab und `KE` den Einkaufsbeleg nie sah.
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'dispute', {
      currentStatus: 'released',
      subject: subject('supplierCoordinator'),
      resource: resource('released'),
      facts: facts({ disputeReason: 'Nachtzuschlag fehlt.' }),
    })
    expect(outcome.applied).toBe(true)
  })

  it('verweigert die Beanstandung ohne Grund (3.9)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'dispute', {
      currentStatus: 'released',
      subject: subject('procurementController'),
      resource: resource('released'),
      facts: facts({ disputeReason: null }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('precondition')
  })

  it('verweigert sie nach Ablauf der Prüffrist — die Aufstellung gilt dann als akzeptiert (4.5.2)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'dispute', {
      currentStatus: 'released',
      subject: subject('procurementController'),
      resource: resource('released'),
      facts: facts({ disputeReason: 'Grund', withinReviewDeadline: false }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('precondition')
  })

  it('verweigert sie dem Vendor Manager — die Beanstandung ist die Handlung der Parteien', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'dispute', {
      currentStatus: 'released',
      subject: subject('operatorCoordinator'),
      resource: resource('released'),
      facts: facts({ disputeReason: 'Grund' }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('roleNotTriggering')
  })

  it('verweigert sie aus einem Zustand vor der Freigabe (4.5.2, Spalte „Von")', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'dispute', {
      currentStatus: 'inReview',
      subject: subject('procurementController'),
      resource: resource('inReview'),
      facts: facts({ disputeReason: 'Grund' }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('statusMismatch')
  })
})

describe('Bestätigen (released → confirmed, SPEC 4.5.2)', () => {
  it('der Lieferant bestätigt die Aufstellung ([32])', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'confirm', {
      currentStatus: 'released',
      subject: subject('supplierCoordinator'),
      resource: resource('released'),
      facts: facts(),
    })
    expect(outcome.applied).toBe(true)
    if (outcome.applied) expect(outcome.to).toBe('confirmed')
  })

  it('verweigert sie der Kundenseite — [31] gibt `KE` nur die Beanstandung', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'confirm', {
      currentStatus: 'released',
      subject: subject('procurementController'),
      resource: resource('released'),
      facts: facts(),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('roleNotTriggering')
  })

  it('verweigert sie dem Vendor Manager — er führt den Status, bestätigt aber nicht für die Gegenseite', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'confirm', {
      currentStatus: 'released',
      subject: subject('operatorCoordinator'),
      resource: resource('released'),
      facts: facts(),
    })
    expect(outcome.applied).toBe(false)
  })

  it('verweigert sie bei offener Beanstandung (4.5.2)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'confirm', {
      currentStatus: 'released',
      subject: subject('supplierCoordinator'),
      resource: resource('released'),
      facts: facts({ openDispute: true }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('precondition')
  })
})

describe('Klären (disputed → inReview, SPEC 4.5.2)', () => {
  it('führt den Beleg mit dokumentierter Klärung zurück in die Prüfung', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'clarify', {
      currentStatus: 'disputed',
      subject: subject('operatorCoordinator'),
      resource: resource('disputed'),
      facts: facts({ disputeResolutionNote: 'Stunden geprüft, Journal unverändert.' }),
    })
    expect(outcome.applied).toBe(true)
    if (outcome.applied) expect(outcome.to).toBe('inReview')
  })

  it('verweigert sie ohne dokumentierte Klärung (4.5.2)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'clarify', {
      currentStatus: 'disputed',
      subject: subject('operatorCoordinator'),
      resource: resource('disputed'),
      facts: facts({ disputeResolutionNote: null }),
    })
    expect(outcome.applied).toBe(false)
  })

  it('verweigert sie, wenn die Zeiten geändert und nicht neu genehmigt sind (4.4)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'clarify', {
      currentStatus: 'disputed',
      subject: subject('operatorCoordinator'),
      resource: resource('disputed'),
      facts: facts({
        disputeResolutionNote: 'Zeiten korrigiert.',
        timesheetsChanged: true,
        correctionsApproved: false,
      }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('precondition')
  })

  it('lässt sie zu, wenn die Korrekturfassung genehmigt ist (4.4)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'clarify', {
      currentStatus: 'disputed',
      subject: subject('operatorCoordinator'),
      resource: resource('disputed'),
      facts: facts({
        disputeResolutionNote: 'Korrekturfassung genehmigt.',
        timesheetsChanged: true,
        correctionsApproved: true,
      }),
    })
    expect(outcome.applied).toBe(true)
  })

  it('verweigert sie der beanstandenden Seite — die Statusführung bleibt beim Vendor Manager', () => {
    for (const rolle of ['procurementController', 'supplierCoordinator'] as const) {
      const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'clarify', {
        currentStatus: 'disputed',
        subject: subject(rolle),
        resource: resource('disputed'),
        facts: facts({ disputeResolutionNote: 'geklärt' }),
      })
      expect(outcome.applied).toBe(false)
    }
  })
})

describe('Stornieren (→ cancelled, SPEC 4.5.2)', () => {
  it('storniert aus jedem der vier Zustände, die 4.5.2 nennt', () => {
    for (const status of ['created', 'inReview', 'released', 'disputed'] as const) {
      const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'cancel', {
        currentStatus: status,
        subject: subject('operatorCoordinator'),
        resource: resource(status),
        facts: facts({ cancellationReason: 'Falscher Kunde.' }),
      })
      expect(outcome.applied).toBe(true)
      if (outcome.applied) expect(outcome.to).toBe('cancelled')
    }
  })

  it('verweigert den Storno ohne Begründung (4.5.2)', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'cancel', {
      currentStatus: 'released',
      subject: subject('operatorCoordinator'),
      resource: resource('released'),
      facts: facts({ cancellationReason: null }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) expect(outcome.rejection.kind).toBe('precondition')
  })

  it('verweigert ihn den Gegenseiten — [31] und [32] geben keinen Storno', () => {
    for (const rolle of ['procurementController', 'supplierCoordinator'] as const) {
      const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'cancel', {
        currentStatus: 'released',
        subject: subject(rolle),
        resource: resource('released'),
        facts: facts({ cancellationReason: 'Grund' }),
      })
      expect(outcome.applied).toBe(false)
    }
  })

  it('storniert eine bestätigte Aufstellung nicht — `confirmed` ist Endzustand', () => {
    const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'cancel', {
      currentStatus: 'confirmed',
      subject: subject('operatorCoordinator'),
      resource: resource('confirmed'),
      facts: facts({ cancellationReason: 'Grund' }),
    })
    expect(outcome.applied).toBe(false)
    if (!outcome.applied) {
      expect(outcome.rejection.kind).toBe('statusMismatch')
      expect(outcome.rejection.specReference).toContain('4.0, Regel 9')
    }
  })
})

describe('Ausgeschlossene Übergänge und Endzustände (SPEC 4.5.2)', () => {
  it('`confirmed` und `cancelled` sind Endzustände', () => {
    expect(isTerminal(BILLING_STATEMENT_MODEL, 'confirmed')).toBe(true)
    expect(isTerminal(BILLING_STATEMENT_MODEL, 'cancelled')).toBe(true)
    expect(transitionsFrom(BILLING_STATEMENT_MODEL, 'confirmed')).toEqual([])
    expect(transitionsFrom(BILLING_STATEMENT_MODEL, 'cancelled')).toEqual([])
  })

  it('kennt genau die sieben Übergänge, die 4.5.2 nennt', () => {
    // 4.0, Regel 1 als Eigenschaft des Typsystems: was 4.5.2 nicht nennt, hat
    // keinen Namen. Es sind sieben und nicht mehr acht: „released → disputed"
    // stand zweimal, einmal je Belegseite — mit den Seiten (*Frage 62*) ist
    // daraus **ein** Übergang mit zwei Rollen geworden.
    expect(Object.keys(BILLING_STATEMENT_MODEL.transitions).sort()).toEqual([
      'cancel',
      'clarify',
      'confirm',
      'create',
      'dispute',
      'release',
      'review',
    ])
  })

  it('kennt keinen Weg von `disputed` nach `released`', () => {
    expect(transitionsFrom(BILLING_STATEMENT_MODEL, 'disputed')).toEqual(['clarify', 'cancel'])
  })

  it('kennt keinen Systemübergang — jeder Übergang hat eine auslösende Rolle', () => {
    // Der Unterschied zu 4.4, wo das Eröffnen der Freigabe und die Ersetzung
    // durch eine Korrekturfassung **Folgen** sind (4.0, Regel 10).
    for (const definition of Object.values(BILLING_STATEMENT_MODEL.transitions)) {
      expect(definition.roles.length).toBeGreaterThan(0)
    }
  })

  it('trägt keine AÜG-Sperre — 4.7 gibt dem Beleg nur Warnung und Information', () => {
    // Das ist die tragende Aussage von 5.5.5 zu Q38 bis Q40: die Leistung ist
    // erbracht. Eine Vorbedingung mit `ruleRef` wäre hier eine Sperre, und
    // genau die soll das Modell nicht ausdrücken können.
    // `as const satisfies` verengt die Literaltypen so weit, dass `ruleRef`
    // nicht mehr auf jeder Vereinigung steht; die Schleife nennt den Typ
    // deshalb selbst — geprüft wird der Wert, nicht die Verengung.
    const uebergaenge: readonly TransitionDefinition<
      BillingStatementState,
      BillingStatementFacts
    >[] = Object.values(BILLING_STATEMENT_MODEL.transitions)
    for (const definition of uebergaenge) {
      for (const vorbedingung of definition.preconditions) {
        expect(vorbedingung.ruleRef).toBeUndefined()
      }
    }
  })

  it('erreicht `confirmed` nur aus `released`', () => {
    for (const status of ['created', 'inReview', 'disputed'] as const) {
      const outcome = attemptTransition(BILLING_STATEMENT_MODEL, 'confirm', {
        currentStatus: status,
        subject: subject('supplierCoordinator'),
        resource: resource(status),
        facts: facts(),
      })
      expect(outcome.applied).toBe(false)
    }
  })
})
