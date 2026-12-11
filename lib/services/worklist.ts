/**
 * Der Arbeitsvorrat einer Identität — die Startseite „Heute".
 *
 * Dieser Dienst **lädt und übersetzt**, er entscheidet nichts: gerechnet wird
 * in `lib/worklist/items.ts`. Geladen wird ausschließlich über die
 * **vorhandenen** Ladefunktionen der Fachdienste, und das ist der Kern:
 *
 * > Jede dieser Funktionen hat ihre Sichtbarkeitsprüfung schon hinter sich
 * > (2.2, 2.3). Der Arbeitsvorrat baut die Mandantengrenze deshalb **nicht
 * > nach** — er kann sie nicht einmal verletzen, weil er nie eine eigene
 * > Abfrage stellt. Ein Kunde sieht seinen Vorrat, ein Lieferant seinen, und
 * > der Vendor Manager den Teil, den 2.2 ihm gibt.
 *
 * Der Preis sind viele Abfragen auf einer Seite. Für einen Prototyp ist das
 * die richtige Seite des Tauschs: eine zweite Quelle für dieselbe Grenze wäre
 * ein Fehler, der sich nicht ansieht, sondern erst auffällt, wenn jemand
 * Fremdes liest.
 */
import type { LoadedIdentity } from '../identity/loadSubject'
import { ASSIGNMENT_STATE_LABELS } from '../status/assignment'
import { ASSIGNMENT_EXTENSION_STATE_LABELS } from '../status/assignmentExtension'
import { CANDIDATE_SUBMISSION_STATE_LABELS } from '../status/candidateSubmission'
import { DEMAND_REQUEST_STATE_LABELS } from '../status/demandRequest'
import { DOCUMENT_STATE_LABELS, type DocumentTransitionName } from '../status/document'
import { TENDER_INVITATION_STATE_LABELS } from '../status/tenderInvitation'
import { buildWorklist, type Worklist, type WorklistInput } from '../worklist/items'
import { loadBillingPeriods, loadBillingStatements } from './billing'
import { loadDemandRequests, loadInvitations } from './demand'
import { loadDocuments } from './documents'
import { loadAssignments, loadSubmissions } from './staffing'
import { loadSupplierStatus } from './supplierStatus'
import { loadTimesheets } from './timesheets'

export type { Worklist, WorklistItem, WorklistTile } from '../worklist/items'

/** Deutsche Bezeichnung der Nachweisübergänge (5.4.3), für die Startseite. */
const NACHWEIS_UEBERGAENGE: { readonly [T in DocumentTransitionName]: string } = {
  submit: 'einreichen',
  accept: 'anerkennen',
  reject: 'zurückweisen',
}

export async function loadWorklist(
  identity: LoadedIdentity,
  evaluationDate: Date = new Date(),
): Promise<Worklist> {
  const [
    timesheets,
    periods,
    statements,
    demandRequests,
    invitations,
    submissions,
    assignments,
    documents,
    suppliers,
  ] = await Promise.all([
    loadTimesheets(identity, evaluationDate),
    loadBillingPeriods(identity),
    loadBillingStatements(identity, evaluationDate),
    loadDemandRequests(identity, evaluationDate),
    loadInvitations(identity, evaluationDate),
    loadSubmissions(identity, evaluationDate),
    loadAssignments(identity, evaluationDate),
    loadDocuments(identity),
    loadSupplierStatus(identity, evaluationDate),
  ])

  const eingang: WorklistInput = {
    timesheets: timesheets.map((journal) => ({
      id: journal.id,
      timesheetNumber: journal.timesheetNumber,
      status: journal.status,
      statusLabel: journal.statusLabel,
      periodNumber: journal.periodNumber,
      customer: journal.customer,
      supplier: journal.supplier,
      candidate: journal.candidate,
      approvals: journal.approvals.map((freigabe) => ({
        level: freigabe.level,
        roleCode: freigabe.roleCode,
        decision: freigabe.decision,
      })),
      findings: journal.findings.map((befund) => ({ message: befund.message })),
      availableTransitions: journal.availableTransitions.map((u) => ({ label: u.label })),
    })),
    periods: periods.map((periode) => ({
      id: periode.id,
      periodNumber: periode.periodNumber,
      customer: periode.customer,
      period: periode.period,
      closingDate: periode.closingDate,
      status: periode.status,
      statusLabel: periode.statusLabel,
      undecidedTimesheets: periode.undecidedTimesheets,
      unfinishedStatements: periode.unfinishedStatements,
      mayClose: periode.mayClose,
      closeObstacle: periode.closeObstacle,
    })),
    statements: statements.map((beleg) => ({
      id: beleg.id,
      statementNumber: beleg.statementNumber,
      status: beleg.status,
      statusLabel: beleg.statusLabel,
      customer: beleg.customer,
      supplier: beleg.supplier,
      reviewDeadline: beleg.reviewDeadline,
      disputeReason: beleg.disputeReason,
      findings: beleg.findings.map((befund) => ({ message: befund.message })),
      availableTransitions: beleg.availableTransitions.map((u) => ({ label: u.label })),
    })),
    demandRequests: demandRequests.map((anfrage) => ({
      id: anfrage.id,
      status: anfrage.status,
      statusLabel: DEMAND_REQUEST_STATE_LABELS[anfrage.status],
      requestNumber: anfrage.fields.requestNumber ?? null,
      title: anfrage.fields.title ?? null,
      customer: anfrage.fields.customer ?? null,
      availableTransitions: anfrage.availableTransitions.map((u) => ({ label: u.label })),
      tenders: anfrage.tenders.map((ausschreibung) => ({
        id: ausschreibung.id,
        tenderNumber: ausschreibung.tenderNumber,
        offerDeadline: ausschreibung.offerDeadline,
        closedAt: ausschreibung.closedAt,
        offers: ausschreibung.invitations.filter((einladung) => einladung.offer !== null).length,
        invitations: ausschreibung.invitations.length,
      })),
    })),
    invitations: invitations.map((einladung) => ({
      id: einladung.id,
      status: einladung.status,
      statusLabel: TENDER_INVITATION_STATE_LABELS[einladung.status],
      requestNumber: einladung.request.requestNumber ?? null,
      title: einladung.request.title ?? null,
      offerDeadline: einladung.offerDeadline,
      hasOffer: einladung.offer !== null,
      availableTransitions: einladung.availableTransitions.map((u) => ({ label: u.label })),
    })),
    submissions: submissions.map((vorschlag) => ({
      id: vorschlag.id,
      status: vorschlag.status,
      statusLabel: CANDIDATE_SUBMISSION_STATE_LABELS[vorschlag.status],
      submissionNumber: vorschlag.fields.submissionNumber ?? null,
      requestNumber: vorschlag.requestNumber,
      requestTitle: vorschlag.requestTitle,
      supplier: vorschlag.fields.supplier ?? null,
      availableTransitions: vorschlag.availableTransitions.map((u) => ({ label: u.label })),
    })),
    assignments: assignments.map((einsatz) => ({
      id: einsatz.id,
      status: einsatz.status,
      statusLabel: ASSIGNMENT_STATE_LABELS[einsatz.status],
      assignmentNumber: einsatz.fields.assignmentNumber ?? null,
      customer: einsatz.fields.customer ?? null,
      supplier: einsatz.fields.supplier ?? null,
      maxDurationEndDate: einsatz.fields.maxDurationEndDate ?? null,
      equalPayDueDate: einsatz.fields.equalPayDueDate ?? null,
      comparableWage: einsatz.fields.comparableWage ?? null,
      plannedEndDate: einsatz.fields.plannedEndDate ?? null,
      openTerminationRequest: einsatz.openTerminationRequest,
      availableTransitions: einsatz.availableTransitions.map((u) => ({ label: u.label })),
      extensions: einsatz.extensions.map((verlaengerung) => ({
        id: verlaengerung.id,
        status: verlaengerung.status,
        statusLabel: ASSIGNMENT_EXTENSION_STATE_LABELS[verlaengerung.status],
        newEndDate: verlaengerung.newEndDate,
        availableTransitions: verlaengerung.availableTransitions.map((u) => ({ label: u.label })),
      })),
    })),
    documents: documents.map((nachweis) => ({
      id: nachweis.id,
      documentNumber: nachweis.fields.documentNumber ?? null,
      documentCategory: nachweis.fields.documentCategory ?? null,
      subjectLabel: nachweis.fields.subjectLabel ?? null,
      validTo: nachweis.fields.validTo ?? null,
      state: nachweis.state,
      stateLabel: DOCUMENT_STATE_LABELS[nachweis.state],
      blocking: nachweis.blocking,
      availableTransitions: nachweis.availableTransitions.map((name) => ({
        label: NACHWEIS_UEBERGAENGE[name] ?? name,
      })),
    })),
    suppliers: suppliers.map((lieferant) => ({
      id: lieferant.id,
      supplierNumber: lieferant.supplierNumber,
      legalName: lieferant.legalName,
      state: lieferant.state,
      stateLabel: lieferant.stateLabel,
      validTo: lieferant.validTo,
      blockers: [
        ...lieferant.blockers,
        ...(lieferant.blockReason === null ? [] : [`Grund: ${lieferant.blockReason}`]),
      ],
    })),
  }

  return buildWorklist(eingang, evaluationDate)
}
