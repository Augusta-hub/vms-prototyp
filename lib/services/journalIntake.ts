/**
 * Der **Stundeneingang** — SPEC **3.8** (`journalReceipt`), **4.4** und die
 * Entscheidungen zu den *Fragen 7 und 47*.
 *
 * Die erste der drei Schnittstellen aus *Frage 7*: „der Kunde liefert die
 * Zeiten als Stundenjournal, das System liest sie ein". Derselbe Vorgang
 * bringt zwei Dinge mit, die zusammengehören und deshalb nicht getrennt
 * werden:
 *
 *  - die **Zeiten** — aus den gelieferten Zeilen werden Zeitpositionen (3.8),
 *    auf demselben Weg wie eine von Hand erfasste Position: dieselben
 *    Invarianten, dieselbe Rundung, dieselbe Zuschlagsableitung;
 *  - die **Freigabe** — „das Zumailen der Stundenjournale entspricht gleich
 *    der Freigabe der Stunden durch den Entleihbetrieb" (fachliche Prüfung,
 *    27.11.2026). Belegt wird sie durch den `journalReceipt` mit Absender,
 *    Zeitpunkt und dem eingegangenen Schriftstück.
 *
 * **Das ist keine Freigabe des Vendor Managers anstelle des Kunden** (4.4). Die
 * Entscheidung liegt im gesendeten Journal; der Vendor Manager **erfasst** sie, wie
 * er Zeiten im Namen des Leiharbeitnehmers erfasst ([27]). Das System
 * **erzeugt** die Freigabe nicht, es belegt sie: ohne Dokument kein Eingang,
 * ohne Eingang keine Kundenstufe.
 *
 * **Die Verteilung an die Lieferanten** (*Frage 7*, Schnittstelle 2) braucht
 * keinen eigenen Vorgang: das Journal gehört einem Einsatz, und der Lieferant
 * dieses Einsatzes sieht es ([7], 2.2). Was eingelesen ist, ist ihm damit
 * bereitgestellt.
 */
import { schreibEintrag } from '../audit/entry'
import { protokolliere } from '../audit/record'
import { checkPermission } from '../authz/check'
import type { LoadedIdentity } from '../identity/loadSubject'
import { pruefeDokument } from '../masterdata/invariants'
import { prisma } from '../prisma'
import { leseJournalzeilen, type Journalzeile } from '../timetracking/journalzeilen'
import {
  asFailure,
  failure,
  protokollbezug,
  success,
  timesheetRef,
  verweigere,
  type ActionResult,
} from './common'
import { addTimeEntry, createTimesheet, submitTimesheet } from './timesheets'

/* ------------------------------------------------------------------ */
/* Den Eingang erfassen                                                */
/* ------------------------------------------------------------------ */

export interface NewJournalReceiptInput {
  readonly timesheetId: string
  /** Zeitpunkt des **Eingangs**, nicht der Erfassung (3.8). */
  readonly receivedAt: Date
  /** Die Person oder Stelle beim Kunden, die gesendet hat (3.8). */
  readonly senderName: string
  /** Das eingegangene Schriftstück — Dateiname, wie geliefert (3.10). */
  readonly fileName: string
  readonly comment: string | null
}

/**
 * Erfasst den Journaleingang (3.8) — den Beleg der kundenseitigen Freigabe.
 *
 * **Nur solange das Journal erfasst wird.** Der Eingang trägt die Kundenstufe,
 * und die Stufen entstehen mit dem Einreichen (4.4): ein Eingang danach käme
 * zu spät für die Stufe, die er belegen soll. Der Weg ist dann die
 * Korrekturfassung — ein neuer Vorgang mit eigenem Eingang.
 */
export async function recordJournalReceipt(
  identity: LoadedIdentity,
  input: NewJournalReceiptInput,
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const row = await prisma.timesheet.findUnique({
    where: { id: input.timesheetId },
    include: {
      assignment: {
        select: {
          siteId: true,
          costCenterId: true,
          customer: { select: { tenantId: true, legalName: true } },
          supplier: { select: { tenantId: true } },
        },
      },
      receipt: true,
    },
  })
  if (row === null) return failure('Unbekanntes Stundenjournal.')
  if (row.receipt !== null) {
    return failure(
      'Zu diesem Journal ist bereits ein Eingang erfasst (3.8) — der Eingang belegt **das** ' +
        'gesendete Journal, und zweimal gesendet ist zweimal etwas anderes.',
      'SPEC 3.8, Journaleingang',
    )
  }
  if (row.status !== 'recorded') {
    return failure(
      `Der Journaleingang wird erfasst, **bevor** das Journal eingereicht wird (4.4): die ` +
        'Freigabestufen entstehen mit der Einreichung, und der Eingang trägt die Kundenstufe. ' +
        `Das Journal steht auf „${row.status}".`,
      'SPEC 4.4, Frage 47',
    )
  }
  if (input.senderName.trim() === '') {
    return failure(
      'Der Absender beim Kunden ist Pflicht (3.8): der Kunde führt die Freigabe, also ist sie ' +
        'zu benennen.',
      'SPEC 3.8, Journaleingang',
    )
  }
  if (input.fileName.trim() === '') {
    return failure(
      'Ohne eingegangenes Schriftstück gibt es keinen Eingang — ein Beleg ohne Dokument belegt ' +
        'nichts (3.8).',
      'SPEC 3.8, Journaleingang',
    )
  }

  const ref = timesheetRef({
    tenantId: row.tenantId,
    customerTenantId: row.assignment.customer.tenantId,
    supplierTenantId: row.assignment.supplier.tenantId,
    status: row.status,
    recordedById: row.recordedById,
    submittedById: row.submittedById,
    openApprovalRoleCode: null,
    siteId: row.assignment.siteId,
    costCenterId: row.assignment.costCenterId,
  })
  const decision = checkPermission(identity.subject, 'update', ref)
  if (!decision.allowed) {
    return verweigere(identity, decision, 'update', 'timesheet', row.timesheetNumber, row.tenantId)
  }

  const documentNumber = await naechsteDokumentnummer()
  const felder = {
    documentCategory: 'timesheetJournal' as const,
    subjectType: 'timesheet' as const,
    supplierId: null,
    customerId: null,
    candidateId: null,
    assignmentId: null,
    siteId: null,
    masterAgreementId: null,
    temporaryWorkAgreementId: null,
    timesheetId: row.id,
    fileRef: `ablage://prototyp/timesheetJournal/${evaluationDate.getTime()}`,
    fileName: input.fileName.trim(),
    mimeType: 'text/plain',
    // Eingegangen, nicht anerkannt: die Anerkennung ist die Handlung des
    // Vendor Managers ([34]) und hier ohne Gegenstand — das Schriftstück **ist**
    // die Erklärung des Kunden.
    verificationStatus: 'submitted' as const,
    verifiedAt: null,
    verifiedById: null,
    rejectionReason: null,
    validFrom: null,
    validTo: null,
    // **Beide Seiten** sehen es: der Kunde hat es gesendet, der Lieferant
    // rechnet danach ab (*Frage 7*, Schnittstelle 2).
    confidentiality: 'assignmentParties' as const,
  }
  const verletzungen = pruefeDokument(felder)
  const erste = verletzungen[0]
  if (erste !== undefined) return failure(`${erste.feld}: ${erste.grund}`, erste.specReference)

  try {
    await prisma.$transaction(async (tx) => {
      const dokument = await tx.document.create({
        data: {
          // Der Mandant folgt dem Bezugsobjekt (3.10) — das Journal gehört
          // dem Vendor Manager (3.8).
          tenantId: row.tenantId,
          documentNumber,
          ...felder,
          issuer: input.senderName.trim(),
          issuedOn: input.receivedAt,
          uploadedAt: evaluationDate,
          uploadedById: identity.user.id,
          createdById: identity.user.id,
        },
      })
      await tx.journalReceipt.create({
        data: {
          tenantId: row.tenantId,
          timesheetId: row.id,
          receivedAt: input.receivedAt,
          senderName: input.senderName.trim(),
          documentId: dokument.id,
          recordedById: identity.user.id,
          comment: input.comment,
        },
      })
      await protokolliere(
        tx,
        schreibEintrag({
          decision,
          operation: 'update',
          bezug: protokollbezug('timesheet', row.id, row.tenantId),
          userId: identity.user.id,
          occurredAt: evaluationDate,
          changedFields: [
            { field: 'journalReceipt', from: '', to: `${documentNumber} / ${input.senderName.trim()}` },
          ],
          reason:
            `Journaleingang vom ${tag(input.receivedAt)} durch ${input.senderName.trim()} — ` +
            'der Eingang ist die Freigabe des Kunden (4.4, Frage 47).',
        }),
      )
    })
  } catch (error) {
    return asFailure(error, 'Der Journaleingang konnte nicht erfasst werden')
  }

  return success(
    `Journaleingang erfasst: ${input.senderName.trim()} am ${tag(input.receivedAt)}, ` +
      `Schriftstück ${documentNumber}. Damit ist die **Kundenstufe** belegt — sie wird beim ` +
      'Einreichen als entschieden angelegt (4.4, Frage 47). Eine Unterschrift gibt es nicht.',
  )
}

/* ------------------------------------------------------------------ */
/* Einlesen (Frage 7, Schnittstelle 1)                                 */
/* ------------------------------------------------------------------ */

export interface JournalIntakeInput {
  readonly assignmentId: string
  readonly billingPeriodId: string
  /** Die gelieferten Zeilen, wie der Kunde sie geschickt hat. */
  readonly zeilen: string
  readonly receivedAt: Date
  readonly senderName: string
  readonly fileName: string
  readonly comment: string | null
  /** Das Zeitmodell dieser Lieferung; ohne Angabe die Vorbelegung des Einsatzes. */
  readonly timeModelId?: string | null
  /**
   * Einreichen, sobald alles gelesen ist (4.4). Vorbelegt **ja**: der Eingang
   * ist die Freigabe des Kunden, und ein Journal, das danach im Entwurf
   * liegen bleibt, wartet auf niemanden.
   */
  readonly submit?: boolean
}

/**
 * Liest ein geliefertes Stundenjournal ein — der Stundeneingang (*Frage 7*).
 *
 * Die Reihenfolge ist die des Vorgangs und nicht die der Bequemlichkeit:
 * Journal anlegen, Zeilen einlesen, **Eingang erfassen**, einreichen. Scheitert
 * eine Zeile, wird sie benannt; die übrigen bleiben erfasst, und das Journal
 * wird **nicht** eingereicht — ein Journal mit Lücke einzureichen hieße, eine
 * Erklärung über Zeiten abzugeben, die nicht gelesen werden konnten.
 */
export async function importJournal(
  identity: LoadedIdentity,
  input: JournalIntakeInput,
  evaluationDate: Date = new Date(),
): Promise<ActionResult> {
  const lesung = leseJournalzeilen(input.zeilen)
  if (lesung.zeilen.length === 0 && lesung.fehler.length === 0) {
    return failure('Die Lieferung enthält keine Zeile (3.8).')
  }

  const angelegt = await createTimesheet(
    identity,
    { assignmentId: input.assignmentId, billingPeriodId: input.billingPeriodId },
    evaluationDate,
  )
  if (!angelegt.ok) return angelegt

  // Das eben angelegte Journal: `createTimesheet` gibt die Nummer in der
  // Meldung zurück, nicht die Kennung — gesucht wird deshalb über Einsatz und
  // Periode, und zwar die **lebende** Fassung (3.13).
  const journal = await prisma.timesheet.findFirstOrThrow({
    where: {
      assignmentId: input.assignmentId,
      billingPeriodId: input.billingPeriodId,
      status: 'recorded',
    },
    orderBy: { createdAt: 'desc' },
  })

  // **Unter einem Schichtmodell sind die Stunden die Sollzeit** (3.8,
  // *Frage 61*) — „unabhängig davon, wann eingestempelt wurde". Eine
  // gelieferte Zeile mit Uhrzeiten wird deshalb nicht übernommen, sondern aus
  // dem Fenster gerechnet. Das wird **gesagt** und nicht stillschweigend
  // getan: wer eine Lieferung schickt, soll erfahren, was aus ihr wurde.
  const einsatzmodell = await prisma.assignment.findUnique({
    where: { id: input.assignmentId },
    select: { timeModelId: true },
  })
  const modellWahl =
    input.timeModelId === undefined ? (einsatzmodell?.timeModelId ?? null) : input.timeModelId
  const modell =
    modellWahl === null
      ? null
      : await prisma.timeModel.findUnique({
          where: { id: modellWahl },
          select: { name: true, recordingMode: true },
        })
  const schicht = modell?.recordingMode === 'shiftSchedule'

  const gelesen: Journalzeile[] = []
  const abgelehnt: string[] = []
  const hinweise: string[] = []
  for (const zeile of lesung.zeilen) {
    const ergebnis = await addTimeEntry(
      identity,
      {
        timesheetId: journal.id,
        workDate: zeile.workDate,
        startMinute: zeile.startMinute,
        endMinute: zeile.endMinute,
        breakMinutes: zeile.breakMinutes,
        hours: zeile.hours,
        note: null,
        declaredPremiums: [],
        ...(input.timeModelId === undefined ? {} : { timeModelId: input.timeModelId }),
      },
      evaluationDate,
    )
    if (ergebnis.ok) {
      gelesen.push(zeile)
      if (schicht && (zeile.startMinute !== null || zeile.hours !== null)) {
        hinweise.push(
          `Zeile ${zeile.nummer}: unter dem Schichtmodell „${modell?.name ?? ''}" gilt die ` +
            'Sollzeit des Fensters; die gelieferten Zeiten sind nicht übernommen worden (3.8, ' +
            'Frage 61). Eine Abweichung wird als eigene Position erfasst.',
        )
      }
    } else abgelehnt.push(`Zeile ${zeile.nummer} („${zeile.text}"): ${ergebnis.error}`)
  }

  const eingang = await recordJournalReceipt(
    identity,
    {
      timesheetId: journal.id,
      receivedAt: input.receivedAt,
      senderName: input.senderName,
      fileName: input.fileName,
      comment: input.comment,
    },
    evaluationDate,
  )
  if (!eingang.ok) return eingang

  const fehlerhaft = [...lesung.fehler.map((f) => `Zeile ${f.nummer} („${f.text}"): ${f.grund}`), ...abgelehnt]
  const meldung =
    `${journal.timesheetNumber}: ${gelesen.length} Zeile(n) eingelesen` +
    (fehlerhaft.length === 0 ? '' : `, ${fehlerhaft.length} zurückgewiesen`) +
    `. ${eingang.message}` +
    (hinweise.length === 0 ? '' : ` ${hinweise.join(' · ')}`)

  if (fehlerhaft.length > 0) {
    return failure(
      `${meldung} Das Journal bleibt **erfasst**: eine Lieferung mit Lücke wird nicht ` +
        `eingereicht (4.4). ${fehlerhaft.join(' · ')}`,
      'SPEC 3.8, Stundeneingang',
    )
  }

  if (input.submit === false) return success(meldung)

  const eingereicht = await submitTimesheet(identity, { timesheetId: journal.id }, evaluationDate)
  if (!eingereicht.ok) {
    return failure(
      `${meldung} Das Einreichen ist gescheitert: ${eingereicht.error}`,
      eingereicht.specReference,
    )
  }
  return success(
    `${meldung} ${eingereicht.message} Der Lieferant sieht die Zeiten an seinem Einsatz ` +
      '(Frage 7, Schnittstelle 2).',
  )
}

/* ------------------------------------------------------------------ */
/* Hilfsmittel                                                         */
/* ------------------------------------------------------------------ */

function tag(value: Date): string {
  return value.toISOString().slice(0, 10)
}

/** Dieselbe Zählweise wie in `lib/services/documents.ts` (3.0). */
async function naechsteDokumentnummer(): Promise<string> {
  const count = await prisma.document.count()
  const year = new Date().getUTCFullYear()
  return `DOK-${year}-${String(count + 1).padStart(4, '0')}`
}
