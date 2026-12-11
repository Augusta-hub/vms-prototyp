/**
 * Der **Stundeneingang** gegen eine echte Datenbank — SPEC **3.8**, **4.4**
 * und die Entscheidungen zu den *Fragen 7 und 47*.
 *
 * Was hier geprüft wird und nirgends sonst:
 *
 *  - dass aus einer **Lieferung** Zeiten **und** Freigabe entstehen — und
 *    zwar dieselben Zeiten, die eine Erfassung von Hand ergäbe,
 *  - dass die Kundenstufe bei `customerApprovalMode = journalReceipt`
 *    **belegt** und nicht angeklickt wird: sie entsteht entschieden, mit dem
 *    Eingang als Vermerk und **ohne** entscheidende Person — niemand im
 *    System hat sie getroffen,
 *  - dass ohne Eingang **nicht eingereicht** wird (5.4.4, `timesheetJournal`),
 *  - dass eine Lieferung mit Lücke das Journal **erfasst** lässt und die
 *    Zeile benennt.
 *
 * Alle Daten sind synthetisch (CLAUDE.md, Regel 3).
 */

import { beforeEach, describe, expect, it } from 'vitest'
import { loadIdentity, type LoadedIdentity } from '../../lib/identity/loadSubject'
import { prisma } from '../../lib/prisma'
import { importJournal, recordJournalReceipt } from '../../lib/services/journalIntake'
import { loadDocuments } from '../../lib/services/documents'
import { createTimesheet, loadTimesheets, submitTimesheet } from '../../lib/services/timesheets'
import {
  baueWelt,
  legeAbrechnungsperiodeAn,
  legeEinsatzAn,
  legeVergleichsentgeltAn,
  leereDatenbank,
  tag,
  type Welt,
} from './fixture'

const PERIODE_VON = tag('2026-10-01')
const PERIODE_BIS = tag('2026-10-31')
const HEUTE = tag('2026-11-05')

let welt: Welt
let disponent: LoadedIdentity
let lieferantDisponent: LoadedIdentity
let einsatz: string
let periode: string

async function identitaet(userId: string): Promise<LoadedIdentity> {
  const geladen = await loadIdentity(userId)
  if (geladen === null) throw new Error('Die Testidentität ließ sich nicht laden.')
  return geladen
}

function ok(ergebnis: { ok: boolean; message?: string; error?: string; specReference?: string }) {
  if (!ergebnis.ok) throw new Error(`${ergebnis.error} (${ergebnis.specReference ?? '-'})`)
  return ergebnis.message ?? ''
}

beforeEach(async () => {
  await leereDatenbank()
  welt = await baueWelt()
  disponent = await identitaet(welt.disponent)
  lieferantDisponent = await identitaet(welt.lieferantDisponent)

  // **Dieser Kunde führt die Kundenstufe über den Eingang** (3.1, 4.4): die
  // Welt steht sonst auf `inSystem`, weil die übrigen Tests die Freigabe im
  // System prüfen.
  await prisma.customer.update({
    where: { id: welt.kunde },
    data: { customerApprovalMode: 'journalReceipt' },
  })
  await legeVergleichsentgeltAn(welt, { taetigkeit: 'Montage', betrag: '18.5000' })

  periode = await legeAbrechnungsperiodeAn(welt, {
    nummer: '2026-10',
    von: PERIODE_VON,
    bis: PERIODE_BIS,
  })
  einsatz = await legeEinsatzAn(welt, {
    nummer: 'E-2026-0001',
    status: 'active',
    plannedStartDate: tag('2026-09-01'),
    actualStartDate: tag('2026-09-01'),
    vergleichsentgelt: '18.5000',
  })
})

const LIEFERUNG = {
  assignmentId: '',
  billingPeriodId: '',
  zeilen: '# Stundenjournal Oktober\n2026-10-05;06:00;14:30;30\n2026-10-06;8\n',
  receivedAt: tag('2026-11-02'),
  senderName: 'Zeitwirtschaft Nordwerk',
  fileName: 'stundenjournal-2026-10.csv',
  comment: null,
}

function lieferung(teile: Partial<typeof LIEFERUNG> = {}) {
  return { ...LIEFERUNG, assignmentId: einsatz, billingPeriodId: periode, ...teile }
}

describe('Einlesen (3.8, Frage 7 — Schnittstelle 1)', () => {
  it('macht aus der Lieferung Zeiten, Eingang und Einreichung', async () => {
    const meldung = ok(await importJournal(disponent, lieferung(), HEUTE))
    expect(meldung).toContain('2 Zeile(n) eingelesen')

    const journal = await prisma.timesheet.findFirstOrThrow({
      include: { entries: true, approvals: { orderBy: { level: 'asc' } }, receipt: true },
    })
    expect(journal.status).toBe('inApproval')
    expect(journal.entries).toHaveLength(2)
    // Der Abschnitt wird gerechnet wie von Hand erfasst: 06:00–14:30 minus 30
    // Minuten Pause sind 8,0 Stunden.
    const abschnitt = journal.entries.find((eintrag) => eintrag.startMinute !== null)
    expect(Number(abschnitt?.hours)).toBe(8)
    expect(journal.receipt?.senderName).toBe('Zeitwirtschaft Nordwerk')
  })

  it('legt die **Kundenstufe entschieden** an — ohne entscheidende Person (4.4, Frage 47)', async () => {
    ok(await importJournal(disponent, lieferung(), HEUTE))
    const journal = await prisma.timesheet.findFirstOrThrow({
      include: { approvals: { orderBy: { level: 'asc' } } },
    })
    const kundenstufe = journal.approvals[0]
    expect(kundenstufe?.decision).toBe('approved')
    // **Niemand im System** hat sie getroffen: die Entscheidung liegt im
    // gesendeten Journal (4.4).
    expect(kundenstufe?.decidedById).toBeNull()
    expect(kundenstufe?.comment).toContain('Journaleingang')
    // Die Vendor-Manager-Stufe bleibt offen — sie tritt hinzu, sie ersetzt nicht.
    expect(journal.approvals[1]?.decision).toBeNull()
  })

  it('legt das eingegangene Schriftstück als Dokument an (3.10)', async () => {
    ok(await importJournal(disponent, lieferung(), HEUTE))
    const dokument = await prisma.document.findFirstOrThrow({
      where: { documentCategory: 'timesheetJournal' },
    })
    expect(dokument.subjectType).toBe('timesheet')
    expect(dokument.timesheetId).not.toBeNull()
    expect(dokument.confidentiality).toBe('assignmentParties')
    // Nicht anerkannt: das Schriftstück **ist** die Erklärung des Kunden.
    expect(dokument.verificationStatus).toBe('submitted')
  })

  it('stellt es dem Lieferanten bereit (Frage 7, Schnittstelle 2)', async () => {
    ok(await importJournal(disponent, lieferung(), HEUTE))
    const sichtbar = await loadDocuments(lieferantDisponent)
    expect(
      sichtbar.some((dokument) => dokument.fields.documentCategory === 'timesheetJournal'),
    ).toBe(true)
    // Und die Zeiten selbst sieht er an seinem Journal.
    const journale = await loadTimesheets(lieferantDisponent, HEUTE)
    expect(journale).toHaveLength(1)
    expect(journale[0]?.entries).toHaveLength(2)
  })

  it('benennt eine fehlerhafte Zeile und lässt das Journal **erfasst**', async () => {
    const ergebnis = await importJournal(
      disponent,
      lieferung({ zeilen: '2026-10-05;8\nMontag;8\n' }),
      HEUTE,
    )
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) {
      expect(ergebnis.error).toContain('Zeile 2')
      expect(ergebnis.error).toContain('bleibt **erfasst**')
    }
    const journal = await prisma.timesheet.findFirstOrThrow()
    expect(journal.status).toBe('recorded')
    // Die **gute** Zeile ist erfasst: eine Lieferung mit Lücke ist keine
    // Lieferung ohne Inhalt.
    expect(await prisma.timeEntry.count()).toBe(1)
    // Und der Eingang ist trotzdem belegt — er betrifft die Lieferung, nicht
    // die einzelne Zeile.
    expect(await prisma.journalReceipt.count()).toBe(1)
  })
})

describe('Der Eingang trägt die Kundenstufe (4.4, Frage 47)', () => {
  it('verweigert das Einreichen ohne Eingang', async () => {
    ok(await createTimesheet(disponent, { assignmentId: einsatz, billingPeriodId: periode }, HEUTE))
    const journal = await prisma.timesheet.findFirstOrThrow()
    await prisma.timeEntry.create({
      data: { timesheetId: journal.id, workDate: tag('2026-10-05'), hours: '8.0000' },
    })

    const ergebnis = await submitTimesheet(disponent, { timesheetId: journal.id }, HEUTE)
    expect(ergebnis.ok).toBe(false)
    if (!ergebnis.ok) expect(ergebnis.error).toContain('Journaleingang')
    expect((await prisma.timesheet.findUniqueOrThrow({ where: { id: journal.id } })).status).toBe(
      'recorded',
    )
  })

  it('nimmt den Eingang nur einmal und nur vor der Einreichung', async () => {
    ok(await createTimesheet(disponent, { assignmentId: einsatz, billingPeriodId: periode }, HEUTE))
    const journal = await prisma.timesheet.findFirstOrThrow()
    const eingang = {
      timesheetId: journal.id,
      receivedAt: tag('2026-11-02'),
      senderName: 'Zeitwirtschaft Nordwerk',
      fileName: 'journal.csv',
      comment: null,
    }
    ok(await recordJournalReceipt(disponent, eingang, HEUTE))

    const zweiter = await recordJournalReceipt(disponent, eingang, HEUTE)
    expect(zweiter.ok).toBe(false)
    if (!zweiter.ok) expect(zweiter.error).toContain('bereits ein Eingang')
  })

  it('verlangt Absender und Schriftstück — ein Beleg ohne Dokument belegt nichts', async () => {
    ok(await createTimesheet(disponent, { assignmentId: einsatz, billingPeriodId: periode }, HEUTE))
    const journal = await prisma.timesheet.findFirstOrThrow()
    const ohneAbsender = await recordJournalReceipt(
      disponent,
      {
        timesheetId: journal.id,
        receivedAt: tag('2026-11-02'),
        senderName: '  ',
        fileName: 'journal.csv',
        comment: null,
      },
      HEUTE,
    )
    expect(ohneAbsender.ok).toBe(false)

    const ohneDatei = await recordJournalReceipt(
      disponent,
      {
        timesheetId: journal.id,
        receivedAt: tag('2026-11-02'),
        senderName: 'Zeitwirtschaft',
        fileName: '',
        comment: null,
      },
      HEUTE,
    )
    expect(ohneDatei.ok).toBe(false)
    expect(await prisma.journalReceipt.count()).toBe(0)
  })

  it('protokolliert die Erfassung am Journal (3.12)', async () => {
    ok(await importJournal(disponent, lieferung(), HEUTE))
    const journal = await prisma.timesheet.findFirstOrThrow()
    const eintrag = await prisma.auditEntry.findFirstOrThrow({
      where: { objectType: 'timesheet', objectRef: journal.id, operation: 'update' },
    })
    expect(eintrag.reason).toContain('der Eingang ist die Freigabe des Kunden')
  })
})
