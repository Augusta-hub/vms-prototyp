/**
 * Der Arbeitsvorrat — `lib/worklist/items.ts`.
 *
 * Geprüft wird hier die **Auswahl**: was ein Posten wird, was keiner wird und
 * in welcher Reihenfolge. Das sind die Entscheidungen, an denen eine
 * Startseite steht oder fällt — eine Liste, die alles zeigt, zeigt nichts.
 *
 * Vier Aussagen trägt dieser Test:
 *
 *  - eine **Entscheidung** entsteht nur mit einem Übergang dieser Identität
 *    (4.0) — die Startseite nennt keine Arbeit, die ein anderer tun muss;
 *  - eine **Frist** entsteht ohne Übergang (5.1.6) — wer den Einsatz sieht,
 *    soll den Ablauf sehen;
 *  - die **Vorlaufwerte** kommen aus dem Regelwerk (5.0, 5.4.4) und stehen
 *    nicht in diesem Modul: außerhalb des Vorlaufs gibt es keinen Posten, und
 *    eine Nachweisart **ohne** Vorlauf läuft nicht ab;
 *  - **überfällig steht oben.**
 *
 * Ohne Datenbank: dieses Modul rechnet, es lädt nicht. Alle Daten sind
 * synthetisch (CLAUDE.md, Regel 3).
 */
import { describe, expect, it } from 'vitest'
import { REGELWERK } from '../aueg/regelwerk'
import { anker, buildWorklist, restTage, type WorklistInput } from './items'

const HEUTE = new Date('2026-12-07T09:00:00.000Z')

function leer(): WorklistInput {
  return {
    timesheets: [],
    periods: [],
    statements: [],
    demandRequests: [],
    invitations: [],
    submissions: [],
    assignments: [],
    documents: [],
    suppliers: [],
  }
}

/** Ein Tag, der `tage` Tage nach dem Stichtag liegt. */
function inTagen(tage: number): string {
  const wert = new Date(HEUTE)
  wert.setUTCDate(wert.getUTCDate() + tage)
  return wert.toISOString().slice(0, 10)
}

function journal(teile: Partial<WorklistInput['timesheets'][number]> = {}) {
  return {
    id: 'j1',
    timesheetNumber: 'SJ-2026-0001',
    status: 'inApproval',
    statusLabel: 'in Freigabe',
    periodNumber: '2026-12',
    customer: 'Nordlicht Werke',
    supplier: 'Elbe Zeitarbeit',
    candidate: 'K-0001',
    approvals: [
      { level: 1, roleCode: 'KE', decision: null },
      { level: 2, roleCode: 'MD', decision: null },
    ],
    findings: [],
    availableTransitions: [{ label: 'Stufe entscheiden' }],
    ...teile,
  }
}

function einsatz(teile: Partial<WorklistInput['assignments'][number]> = {}) {
  return {
    id: 'e1',
    status: 'active',
    statusLabel: 'aktiv',
    assignmentNumber: 'E-2026-0001',
    customer: 'Nordlicht Werke',
    supplier: 'Elbe Zeitarbeit',
    maxDurationEndDate: null,
    equalPayDueDate: null,
    comparableWage: null,
    plannedEndDate: null,
    openTerminationRequest: null,
    availableTransitions: [],
    extensions: [],
    ...teile,
  }
}

function nachweis(teile: Partial<WorklistInput['documents'][number]> = {}) {
  return {
    id: 'n1',
    documentNumber: 'NW-0001',
    documentCategory: 'permitCertificate',
    subjectLabel: 'Lieferant Elbe Zeitarbeit',
    validTo: null,
    state: 'accepted',
    stateLabel: 'anerkannt',
    blocking: true,
    availableTransitions: [],
    ...teile,
  }
}

describe('Arbeitsvorrat: was ein Posten wird', () => {
  it('nimmt ein Journal nur auf, wenn es dieser Identität einen Übergang anbietet', () => {
    const mit = buildWorklist({ ...leer(), timesheets: [journal()] }, HEUTE)
    expect(mit.items).toHaveLength(1)
    expect(mit.items[0]?.kind).toBe('decision')
    // Die offene Stufe steht im Anliegen — nicht nur „offen".
    expect(mit.items[0]?.concern).toContain('Freigabestufe 1 (KE)')

    const ohne = buildWorklist(
      { ...leer(), timesheets: [journal({ availableTransitions: [] })] },
      HEUTE,
    )
    expect(ohne.items).toHaveLength(0)
  })

  it('nennt den Befund, der der Entscheidung entgegensteht (5.4.6)', () => {
    const vorrat = buildWorklist(
      {
        ...leer(),
        timesheets: [journal({ findings: [{ message: 'Q36: Vergleichsentgelt fehlt.' }] })],
      },
      HEUTE,
    )
    expect(vorrat.items[0]?.obstacle).toBe('Q36: Vergleichsentgelt fehlt.')
  })

  it('trägt den Schlusstermin der Periode als Frist des Journals (2.4, 4.5.1)', () => {
    const vorrat = buildWorklist(
      {
        ...leer(),
        timesheets: [journal()],
        periods: [
          {
            id: 'p1',
            periodNumber: '2026-12',
            customer: 'Nordlicht Werke',
            period: 'Dezember 2026',
            closingDate: inTagen(4),
            status: 'open',
            statusLabel: 'offen',
            undecidedTimesheets: 1,
            unfinishedStatements: 0,
            mayClose: false,
            closeObstacle: null,
          },
        ],
      },
      HEUTE,
    )
    const journalposten = vorrat.items.find((posten) => posten.key === 'timesheet:j1')
    expect(journalposten?.dueDate).toBe(inTagen(4))
    expect(journalposten?.remainingDays).toBe(4)
    expect(journalposten?.urgency).toBe('due')
  })

  it('zeigt die Höchstüberlassungsdauer **ohne** eigenen Übergang (5.1.6)', () => {
    const vorrat = buildWorklist(
      {
        ...leer(),
        assignments: [einsatz({ maxDurationEndDate: inTagen(20), availableTransitions: [] })],
      },
      HEUTE,
    )
    expect(vorrat.items).toHaveLength(1)
    expect(vorrat.items[0]?.kind).toBe('deadline')
    expect(vorrat.items[0]?.reference).toContain('§ 1 Abs. 1b AÜG')
  })

  it('schweigt, solange das Fristende außerhalb des Vorlaufs liegt (5.0)', () => {
    const weit = REGELWERK.dauer.hinweisTage + 10
    const vorrat = buildWorklist(
      { ...leer(), assignments: [einsatz({ maxDurationEndDate: inTagen(weit) })] },
      HEUTE,
    )
    expect(vorrat.items).toHaveLength(0)
  })

  it('warnt zu Equal Pay nur **ohne** Vergleichsentgelt (5.2.1)', () => {
    const faellig = inTagen(REGELWERK.equalPay.warnungTage - 1)
    const ohneWert = buildWorklist(
      { ...leer(), assignments: [einsatz({ equalPayDueDate: faellig })] },
      HEUTE,
    )
    expect(ohneWert.items).toHaveLength(1)
    expect(ohneWert.items[0]?.key).toBe('equalPay:e1')

    const mitWert = buildWorklist(
      { ...leer(), assignments: [einsatz({ equalPayDueDate: faellig, comparableWage: '18.50' })] },
      HEUTE,
    )
    expect(mitWert.items).toHaveLength(0)
  })

  it('lässt eine Nachweisart ohne Vorlauf nicht ablaufen (5.4.4)', () => {
    // `timesheetJournal` hat in 5.4.4 keinen Vorlauf: ein eingegangenes Journal
    // läuft nicht ab, es ist eingegangen.
    const ohne = buildWorklist(
      {
        ...leer(),
        documents: [nachweis({ documentCategory: 'timesheetJournal', validTo: inTagen(1) })],
      },
      HEUTE,
    )
    expect(ohne.items).toHaveLength(0)

    const mit = buildWorklist({ ...leer(), documents: [nachweis({ validTo: inTagen(1) })] }, HEUTE)
    expect(mit.items).toHaveLength(1)
    expect(mit.items[0]?.concern).toContain('läuft ab')
  })

  it('ordnet überfällig vor fällig und innerhalb der Lage nach Restzeit', () => {
    const vorrat = buildWorklist(
      {
        ...leer(),
        assignments: [
          einsatz({ id: 'spaet', assignmentNumber: 'E-3', maxDurationEndDate: inTagen(25) }),
          einsatz({ id: 'frueh', assignmentNumber: 'E-2', maxDurationEndDate: inTagen(5) }),
          einsatz({ id: 'weg', assignmentNumber: 'E-1', maxDurationEndDate: inTagen(-3) }),
        ],
      },
      HEUTE,
    )
    expect(vorrat.items.map((posten) => posten.key)).toEqual([
      'maxDuration:weg',
      'maxDuration:frueh',
      'maxDuration:spaet',
    ])
    expect(vorrat.items[0]?.urgency).toBe('overdue')
  })

  it('zählt die Kacheln aus den Posten und meldet Ruhe als grün', () => {
    const ruhe = buildWorklist(leer(), HEUTE)
    expect(ruhe.items).toHaveLength(0)
    expect(ruhe.tiles.every((kachel) => kachel.count === 0 && kachel.tone === 'gut')).toBe(true)

    const unruhe = buildWorklist(
      {
        ...leer(),
        timesheets: [journal()],
        assignments: [einsatz({ maxDurationEndDate: inTagen(-1) })],
        statements: [
          {
            id: 'b1',
            statementNumber: 'AR-0001',
            status: 'disputed',
            statusLabel: 'beanstandet',
            customer: 'Nordlicht Werke',
            supplier: 'Elbe Zeitarbeit',
            reviewDeadline: null,
            disputeReason: 'Menge weicht ab',
            findings: [],
            availableTransitions: [],
          },
        ],
      },
      HEUTE,
    )
    const wert = (schluessel: string) =>
      unruhe.tiles.find((kachel) => kachel.key === schluessel)?.count
    expect(wert('decisions')).toBe(1)
    expect(wert('overdue')).toBe(2)
    expect(wert('disputes')).toBe(1)
  })

  it('rechnet Resttage in Kalendertagen und verträgt einen unsinnigen Tag', () => {
    expect(restTage(HEUTE, '2026-12-07')).toBe(0)
    expect(restTage(HEUTE, '2026-12-08')).toBe(1)
    expect(restTage(HEUTE, '2026-12-01')).toBe(-6)
    expect(restTage(HEUTE, 'kein Datum')).toBeNull()
  })

  it('nennt zu jedem Posten das Sprungziel auf der Fachseite', () => {
    const vorrat = buildWorklist(
      {
        ...leer(),
        timesheets: [journal()],
        assignments: [einsatz({ maxDurationEndDate: inTagen(10), equalPayDueDate: inTagen(10) })],
        documents: [nachweis({ validTo: inTagen(10) })],
      },
      HEUTE,
    )
    const ziel = (schluessel: string) =>
      vorrat.items.find((posten) => posten.key === schluessel)?.anchor

    expect(ziel('timesheet:j1')).toBe(anker('timesheet', 'j1'))
    // Zwei Posten zum selben Einsatz führen an **dieselbe** Stelle: die Frist
    // ist zweierlei, der Vorgang ist einer.
    expect(ziel('maxDuration:e1')).toBe('assignment-e1')
    expect(ziel('equalPay:e1')).toBe('assignment-e1')
    expect(ziel('documentExpiry:n1')).toBe('document-n1')
    expect(vorrat.items.every((posten) => posten.anchor.length > 0)).toBe(true)
  })

  it('nennt den Stichtag, zu dem der Vorrat gilt', () => {
    expect(buildWorklist(leer(), HEUTE).evaluationDate).toBe('2026-12-07')
  })
})
