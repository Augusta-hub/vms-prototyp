/**
 * Der **Arbeitsvorrat** — was eine Identität heute zu tun hat.
 *
 * **Dieses Modul rechnet, es lädt nicht** — dieselbe Linie wie `lib/nightly/`
 * und `lib/billing/items.ts`. Es bekommt die Vorgänge in der Fassung, die der
 * Aufrufer **für diese Identität** geladen hat, und ordnet sie zu Posten.
 *
 * Daraus folgt die wichtigste Eigenschaft der Startseite: **die Datentrennung
 * ist geerbt und nicht nachgebaut.** Jede Liste, die hier hereinkommt, hat
 * `checkPermission` schon durchlaufen (2.2, 2.3); dieses Modul kennt weder
 * Mandanten noch Rollen und kann deshalb keinen Vorgang hinzufügen, den die
 * Identität nicht ohnehin sehen darf. Eine zweite Quelle für dieselbe Grenze
 * liefe auseinander.
 *
 * Zwei Arten von Posten, und der Unterschied ist fachlich:
 *
 *  - eine **Entscheidung** entsteht nur, wenn der Vorgang dieser Identität
 *    einen Übergang anbietet (`availableTransitions`) — die Startseite nennt
 *    keine Arbeit, die ein anderer tun muss;
 *  - eine **Frist** entsteht unabhängig davon. Wer einen Einsatz sieht, dessen
 *    Höchstüberlassungsdauer abläuft, soll das wissen, auch wenn er sie nicht
 *    selbst verlängert (5.1.6).
 *
 * **Kein Statuswechsel, keine Sperre, keine Fiktion** (4.0, Regeln 4 und 10;
 * 2.4, Regel 1). Der Arbeitsvorrat ist eine **Sicht**: er stellt fest, was
 * offen ist, und verlinkt die Stelle, an der entschieden wird.
 *
 * Die Vorlaufwerte sind Konfiguration (SPEC 5.0, 5.4.4) und stehen im
 * `REGELWERK` — hier wird keine Zahl festgeschrieben.
 */
import { REGELWERK, type Regelwerkkonfiguration } from '../aueg/regelwerk'

/** Woraus ein Posten entsteht. */
export type WorklistKind =
  /** Dieser Identität liegt ein Übergang vor (4.0). */
  | 'decision'
  /** Ein Termin läuft, unabhängig von einer eigenen Handlung (5.0, 5.4.4). */
  | 'deadline'
  /** Ein Vorgang hakt: beanstandet, zurückgewiesen, blockiert. */
  | 'dispute'

/** Die Lage eines Postens zur Frist — die Ampel der Startseite. */
export type WorklistUrgency = 'overdue' | 'due' | 'ahead' | 'undated'

export interface WorklistItem {
  /** Stabil über Neuladen hinweg: Quelle und Objektkennung. */
  readonly key: string
  readonly kind: WorklistKind
  /** Die Arbeitsfläche, auf der entschieden wird (siehe `app/bereiche.ts`). */
  readonly area: string
  readonly path: string
  /**
   * Das Sprungziel **auf** dieser Fläche: die Kennung, die der Vorgang dort
   * als `id` trägt (siehe `anker`). Der Posten führt damit nicht auf eine
   * Liste, sondern auf die Sache.
   */
  readonly anchor: string
  /** Lesbare Benennung des Vorgangs (3.14): „Stundenjournal SJ-2026-0007". */
  readonly subject: string
  /** Kunde und Lieferant, soweit diese Rolle sie sehen darf (2.3). */
  readonly parties: string | null
  readonly statusLabel: string
  /** Was offen ist, in einem Satz. */
  readonly concern: string
  /**
   * Was der Entscheidung **entgegensteht** — ein Befund aus Kapitel 5, eine
   * Invariante aus Kapitel 3. Benannt und nicht verschwiegen (5.4.6).
   */
  readonly obstacle: string | null
  readonly dueDate: string | null
  /** Tage bis zur Frist; negativ, wenn sie verstrichen ist. */
  readonly remainingDays: number | null
  readonly urgency: WorklistUrgency
  /** Die Fundstelle, aus der der Posten stammt. */
  readonly reference: string
}

export interface WorklistTile {
  readonly key: string
  readonly label: string
  readonly count: number
  readonly hint: string
  readonly tone: 'neutral' | 'gut' | 'warn' | 'krit'
}

export interface Worklist {
  readonly evaluationDate: string
  readonly items: readonly WorklistItem[]
  readonly tiles: readonly WorklistTile[]
}

/**
 * Die Kennung, unter der ein Vorgang auf seiner Fachseite steht.
 *
 * **Eine** Funktion für beide Seiten des Sprungs: der Arbeitsvorrat baut die
 * Adresse damit, die Fachseite schreibt dieselbe Kennung an ihr Element. Zwei
 * Stellen mit derselben Vorschrift würden auseinanderlaufen, und der Fehler
 * wäre ein Link, der auf den Seitenanfang führt — unauffällig und lästig.
 */
export function anker(objectType: string, id: string): string {
  return `${objectType}-${id}`
}

/* ------------------------------------------------------------------ */
/* Die Eingangsformen — strukturell, nicht aus der Dienstschicht       */
/* ------------------------------------------------------------------ */

/**
 * Absichtlich schmal gehalten: dieses Modul verlangt von jeder Sicht nur die
 * Felder, die es liest. So bleibt es ohne Prisma, ohne Next und ohne die
 * Dienstschicht prüfbar — und ein neues Feld in einer Sicht bricht es nicht.
 */
interface Transition {
  readonly label: string
}

export interface TimesheetLike {
  readonly id: string
  readonly timesheetNumber: string
  readonly status: string
  readonly statusLabel: string
  readonly periodNumber: string
  readonly customer: string
  readonly supplier: string
  readonly candidate: string
  readonly approvals: readonly {
    readonly level: number
    readonly roleCode: string
    readonly decision: string | null
  }[]
  readonly findings: readonly { readonly message: string }[]
  readonly availableTransitions: readonly Transition[]
}

export interface PeriodLike {
  readonly id: string
  readonly periodNumber: string
  readonly customer: string | null
  readonly period: string
  readonly closingDate: string
  readonly status: string
  readonly statusLabel: string
  readonly undecidedTimesheets: number
  readonly unfinishedStatements: number
  readonly mayClose: boolean
  readonly closeObstacle: string | null
}

export interface StatementLike {
  readonly id: string
  readonly statementNumber: string
  readonly status: string
  readonly statusLabel: string
  readonly customer: string
  readonly supplier: string
  readonly reviewDeadline: string | null
  readonly disputeReason: string | null
  readonly findings: readonly { readonly message: string }[]
  readonly availableTransitions: readonly Transition[]
}

export interface DemandLike {
  readonly id: string
  readonly status: string
  readonly statusLabel: string
  readonly requestNumber: string | null
  readonly title: string | null
  readonly customer: string | null
  readonly availableTransitions: readonly Transition[]
  readonly tenders: readonly {
    readonly id: string
    readonly tenderNumber: string
    readonly offerDeadline: string
    readonly closedAt: string | null
    readonly offers: number
    readonly invitations: number
  }[]
}

export interface InvitationLike {
  readonly id: string
  readonly status: string
  readonly statusLabel: string
  readonly requestNumber: string | null
  readonly title: string | null
  readonly offerDeadline: string
  readonly hasOffer: boolean
  readonly availableTransitions: readonly Transition[]
}

export interface SubmissionLike {
  readonly id: string
  readonly status: string
  readonly statusLabel: string
  readonly submissionNumber: string | null
  readonly requestNumber: string
  readonly requestTitle: string
  readonly supplier: string | null
  readonly availableTransitions: readonly Transition[]
}

export interface AssignmentLike {
  readonly id: string
  readonly status: string
  readonly statusLabel: string
  readonly assignmentNumber: string | null
  readonly customer: string | null
  readonly supplier: string | null
  readonly maxDurationEndDate: string | null
  readonly equalPayDueDate: string | null
  readonly comparableWage: string | null
  readonly plannedEndDate: string | null
  readonly openTerminationRequest: string | null
  readonly availableTransitions: readonly Transition[]
  readonly extensions: readonly {
    readonly id: string
    readonly status: string
    readonly statusLabel: string
    readonly newEndDate: string
    readonly availableTransitions: readonly Transition[]
  }[]
}

export interface DocumentLike {
  readonly id: string
  readonly documentNumber: string | null
  readonly documentCategory: string | null
  readonly subjectLabel: string | null
  readonly validTo: string | null
  readonly state: string
  readonly stateLabel: string
  readonly blocking: boolean
  readonly availableTransitions: readonly Transition[]
}

export interface SupplierLike {
  readonly id: string
  readonly supplierNumber: string
  readonly legalName: string
  readonly state: string
  readonly stateLabel: string
  /** Ende der AÜG-Erlaubnis (3.2); `null` heißt unbefristet. */
  readonly validTo: string | null
  readonly blockers: readonly string[]
}

export interface WorklistInput {
  readonly timesheets: readonly TimesheetLike[]
  readonly periods: readonly PeriodLike[]
  readonly statements: readonly StatementLike[]
  readonly demandRequests: readonly DemandLike[]
  readonly invitations: readonly InvitationLike[]
  readonly submissions: readonly SubmissionLike[]
  readonly assignments: readonly AssignmentLike[]
  readonly documents: readonly DocumentLike[]
  readonly suppliers: readonly SupplierLike[]
}

/* ------------------------------------------------------------------ */
/* Rechnen mit Tagen                                                   */
/* ------------------------------------------------------------------ */

const TAG = 24 * 60 * 60 * 1000

function alsTagesanfang(wert: Date): number {
  return Date.UTC(wert.getUTCFullYear(), wert.getUTCMonth(), wert.getUTCDate())
}

/** Tage von `stichtag` bis zum Tag `ziel` (`JJJJ-MM-TT`); negativ, wenn verstrichen. */
export function restTage(stichtag: Date, ziel: string): number | null {
  const ms = Date.parse(`${ziel.slice(0, 10)}T00:00:00.000Z`)
  if (Number.isNaN(ms)) return null
  return Math.round((ms - alsTagesanfang(stichtag)) / TAG)
}

function tag(stichtag: Date): string {
  return new Date(alsTagesanfang(stichtag)).toISOString().slice(0, 10)
}

/**
 * Die Lage zur Frist. `warnungTage` ist die Schwelle, ab der ein Termin nicht
 * mehr „irgendwann" ist — sie kommt je Anlass aus dem Regelwerk.
 */
function dringlichkeit(rest: number | null, warnungTage: number): WorklistUrgency {
  if (rest === null) return 'undated'
  if (rest < 0) return 'overdue'
  if (rest <= warnungTage) return 'due'
  return 'ahead'
}

function beteiligte(...namen: readonly (string | null)[]): string | null {
  const gefiltert = namen.filter((name): name is string => name !== null && name !== '')
  return gefiltert.length === 0 ? null : gefiltert.join(' · ')
}

/* ------------------------------------------------------------------ */
/* Die Zusammenstellung                                                */
/* ------------------------------------------------------------------ */

/** Reihenfolge: überfällig vor fällig, dann nach Restzeit, Datumslose zuletzt. */
const LAGE_RANG: { readonly [U in WorklistUrgency]: number } = {
  overdue: 0,
  due: 1,
  ahead: 2,
  undated: 3,
}

export function buildWorklist(
  eingang: WorklistInput,
  stichtag: Date = new Date(),
  konfiguration: Regelwerkkonfiguration = REGELWERK,
): Worklist {
  const posten: WorklistItem[] = [
    ...ausJournalen(eingang, stichtag, konfiguration),
    ...ausPerioden(eingang.periods, stichtag, konfiguration),
    ...ausAufstellungen(eingang.statements, stichtag, konfiguration),
    ...ausAnfragen(eingang.demandRequests, stichtag, konfiguration),
    ...ausEinladungen(eingang.invitations, stichtag, konfiguration),
    ...ausVorschlaegen(eingang.submissions),
    ...ausEinsaetzen(eingang.assignments, stichtag, konfiguration),
    ...ausNachweisen(eingang.documents, stichtag, konfiguration),
    ...ausLieferanten(eingang.suppliers, stichtag, konfiguration),
  ]

  posten.sort((a, b) => {
    const lage = LAGE_RANG[a.urgency] - LAGE_RANG[b.urgency]
    if (lage !== 0) return lage
    const restA = a.remainingDays ?? Number.MAX_SAFE_INTEGER
    const restB = b.remainingDays ?? Number.MAX_SAFE_INTEGER
    if (restA !== restB) return restA - restB
    return a.subject.localeCompare(b.subject, 'de')
  })

  return { evaluationDate: tag(stichtag), items: posten, tiles: kacheln(posten, konfiguration) }
}

function kacheln(
  posten: readonly WorklistItem[],
  konfiguration: Regelwerkkonfiguration,
): readonly WorklistTile[] {
  const entscheidungen = posten.filter((p) => p.kind === 'decision').length
  const ueberfaellig = posten.filter((p) => p.urgency === 'overdue').length
  const faellig = posten.filter((p) => p.urgency === 'due').length
  const haken = posten.filter((p) => p.kind === 'dispute').length
  return [
    {
      key: 'decisions',
      label: 'Zu entscheiden',
      count: entscheidungen,
      hint: 'Vorgänge, die dieser Identität einen Übergang anbieten (SPEC 4.0).',
      tone: entscheidungen === 0 ? 'gut' : 'neutral',
    },
    {
      key: 'overdue',
      label: 'Frist verstrichen',
      count: ueberfaellig,
      hint: 'Der Ablauf einer Frist erzeugt keinen Statuswechsel (2.4, Regel 1) — nur Arbeit.',
      tone: ueberfaellig === 0 ? 'gut' : 'krit',
    },
    {
      key: 'due',
      label: 'Frist in Sicht',
      count: faellig,
      hint: `Termin innerhalb der Warnschwelle von ${konfiguration.dauer.warnungTage} Tagen (SPEC 5.0).`,
      tone: faellig === 0 ? 'gut' : 'warn',
    },
    {
      key: 'disputes',
      label: 'Hakt',
      count: haken,
      hint: 'Beanstandet, zurückgewiesen oder gesperrt — hält einen Abschluss auf.',
      tone: haken === 0 ? 'gut' : 'krit',
    },
  ]
}

/* ---------------------------------------------------------- Journale */

/**
 * Journale: die **offene Freigabestufe** ist der Posten (4.4). Sie steht im
 * Freigabeschritt ohne Entscheidung — und welche Rolle sie trägt, sagt die
 * Stufe selbst und keine feste Zuordnung (3.1).
 *
 * Die Frist ist der **Schlusstermin der Abrechnungsperiode** (2.4, 4.5.1):
 * bis dahin muss entschieden sein, sonst hält das Journal die Periode auf. Er
 * kommt über die Periodennummer aus der Periodenliste — ohne sie bleibt der
 * Posten ohne Datum, und das ist richtiger als ein geratenes.
 */
function ausJournalen(
  eingang: WorklistInput,
  stichtag: Date,
  konfiguration: Regelwerkkonfiguration,
): readonly WorklistItem[] {
  const schlusstermin = new Map(eingang.periods.map((p) => [p.periodNumber, p.closingDate]))
  const posten: WorklistItem[] = []
  for (const journal of eingang.timesheets) {
    if (journal.availableTransitions.length === 0) continue
    const frist = schlusstermin.get(journal.periodNumber) ?? null
    const rest = frist === null ? null : restTage(stichtag, frist)
    const stufe = journal.approvals.find((freigabe) => freigabe.decision === null)
    const hindernis = journal.findings[0]?.message ?? null

    const anliegen =
      journal.status === 'recorded'
        ? 'Zeiten erfasst, Einreichung zur Freigabe offen (4.4).'
        : stufe !== undefined
          ? `Freigabestufe ${stufe.level} (${stufe.roleCode}) ist offen.`
          : `Offen: ${journal.availableTransitions.map((u) => u.label).join(', ')}.`

    posten.push({
      key: `timesheet:${journal.id}`,
      kind: journal.status === 'rejected' ? 'dispute' : 'decision',
      area: 'Zeiten',
      path: '/zeiten',
      anchor: anker('timesheet', journal.id),
      subject: `Stundenjournal ${journal.timesheetNumber}`,
      parties: beteiligte(journal.candidate, journal.customer, journal.supplier),
      statusLabel: journal.statusLabel,
      concern: anliegen,
      obstacle: hindernis,
      dueDate: frist,
      remainingDays: rest,
      urgency: dringlichkeit(rest, konfiguration.dauer.warnungTage),
      reference: 'SPEC 4.4, 2.4',
    })
  }
  return posten
}

/* ---------------------------------------------------------- Perioden */

function ausPerioden(
  perioden: readonly PeriodLike[],
  stichtag: Date,
  konfiguration: Regelwerkkonfiguration,
): readonly WorklistItem[] {
  const posten: WorklistItem[] = []
  for (const periode of perioden) {
    if (periode.status !== 'open') continue
    const rest = restTage(stichtag, periode.closingDate)
    const lage = dringlichkeit(rest, konfiguration.dauer.warnungTage)
    // Eine Periode, deren Schluss noch weit weg ist, ist keine Arbeit.
    if (lage === 'ahead' && !periode.mayClose) continue
    posten.push({
      key: `period:${periode.id}`,
      kind: periode.mayClose ? 'decision' : 'deadline',
      area: 'Abrechnung',
      path: '/abrechnung',
      anchor: anker('period', periode.id),
      subject: `Abrechnungsperiode ${periode.periodNumber}`,
      parties: beteiligte(periode.customer, periode.period),
      statusLabel: periode.statusLabel,
      concern: periode.mayClose
        ? 'Alles entschieden — die Periode kann geschlossen werden (4.5.1).'
        : `Schluss steht an: ${periode.undecidedTimesheets} Journal(e) unentschieden, ` +
          `${periode.unfinishedStatements} Aufstellung(en) offen.`,
      obstacle: periode.closeObstacle,
      dueDate: periode.closingDate,
      remainingDays: rest,
      urgency: lage,
      reference: 'SPEC 4.5.1',
    })
  }
  return posten
}

/* ------------------------------------------------------ Aufstellungen */

function ausAufstellungen(
  aufstellungen: readonly StatementLike[],
  stichtag: Date,
  konfiguration: Regelwerkkonfiguration,
): readonly WorklistItem[] {
  const posten: WorklistItem[] = []
  for (const beleg of aufstellungen) {
    const beanstandet = beleg.status === 'disputed'
    if (!beanstandet && beleg.availableTransitions.length === 0) continue
    const frist = beleg.reviewDeadline
    const rest = frist === null ? null : restTage(stichtag, frist)
    posten.push({
      key: `statement:${beleg.id}`,
      kind: beanstandet ? 'dispute' : 'decision',
      area: 'Abrechnung',
      path: '/abrechnung',
      anchor: anker('statement', beleg.id),
      subject: `Abrechnungsaufstellung ${beleg.statementNumber}`,
      parties: beteiligte(beleg.customer, beleg.supplier),
      statusLabel: beleg.statusLabel,
      concern: beanstandet
        ? `Beanstandet: ${beleg.disputeReason ?? 'ohne Begründung'} — die Klärung führt zurück in die Prüfung (4.5.2).`
        : `Offen: ${beleg.availableTransitions.map((u) => u.label).join(', ')}.`,
      obstacle: beleg.findings[0]?.message ?? null,
      dueDate: frist,
      remainingDays: rest,
      urgency: beanstandet ? 'overdue' : dringlichkeit(rest, konfiguration.dauer.warnungTage),
      reference: 'SPEC 4.5.2',
    })
  }
  return posten
}

/* ----------------------------------------------------- Bedarfsanfragen */

function ausAnfragen(
  anfragen: readonly DemandLike[],
  stichtag: Date,
  konfiguration: Regelwerkkonfiguration,
): readonly WorklistItem[] {
  const posten: WorklistItem[] = []
  for (const anfrage of anfragen) {
    const nummer = anfrage.requestNumber ?? anfrage.id.slice(0, 8)
    const gegenstand = `Bedarfsanfrage ${nummer}`
    const beteiligt = beteiligte(anfrage.title, anfrage.customer)

    if (anfrage.status === 'submitted' && anfrage.availableTransitions.length > 0) {
      posten.push({
        key: `demand:${anfrage.id}`,
        kind: 'decision',
        area: 'Bedarfsanfragen',
        path: '/bedarf',
        anchor: anker('demand', anfrage.id),
        subject: gegenstand,
        parties: beteiligt,
        statusLabel: anfrage.statusLabel,
        concern: `Liegt zur Freigabe: ${anfrage.availableTransitions.map((u) => u.label).join(', ')}.`,
        obstacle: null,
        dueDate: null,
        remainingDays: null,
        urgency: 'undated',
        reference: 'SPEC 4.1, 2.4',
      })
    }

    // Die laufende Ausschreibung: die Angebotsfrist ist ein echter Termin, und
    // eine Ausschreibung ohne Angebot nach ihrem Ablauf ist ein Anlass aus 2.4.
    for (const ausschreibung of anfrage.tenders) {
      if (ausschreibung.closedAt !== null) continue
      const rest = restTage(stichtag, ausschreibung.offerDeadline)
      const lage = dringlichkeit(rest, konfiguration.dauer.warnungTage)
      if (lage === 'ahead' && ausschreibung.offers > 0) continue
      posten.push({
        key: `tender:${ausschreibung.id}`,
        kind: 'deadline',
        area: 'Bedarfsanfragen',
        path: '/bedarf',
        anchor: anker('tender', ausschreibung.id),
        subject: `Ausschreibung ${ausschreibung.tenderNumber}`,
        parties: beteiligt,
        statusLabel: `${ausschreibung.offers} von ${ausschreibung.invitations} Eingeladenen haben angeboten`,
        concern:
          ausschreibung.offers === 0
            ? 'Kein Angebot eingegangen; der Fristablauf besetzt nichts (2.4, Regel 1).'
            : 'Angebotsfrist läuft.',
        obstacle: null,
        dueDate: ausschreibung.offerDeadline,
        remainingDays: rest,
        urgency: lage,
        reference: 'SPEC 4.2, 2.4',
      })
    }
  }
  return posten
}

/* -------------------------------------------------------- Einladungen */

function ausEinladungen(
  einladungen: readonly InvitationLike[],
  stichtag: Date,
  konfiguration: Regelwerkkonfiguration,
): readonly WorklistItem[] {
  const posten: WorklistItem[] = []
  for (const einladung of einladungen) {
    if (einladung.hasOffer) continue
    if (einladung.status === 'declined') continue
    const rest = restTage(stichtag, einladung.offerDeadline)
    posten.push({
      key: `invitation:${einladung.id}`,
      kind: 'deadline',
      area: 'Einladungen',
      path: '/einladungen',
      anchor: anker('invitation', einladung.id),
      subject: `Einladung zu ${einladung.requestNumber ?? 'einer Ausschreibung'}`,
      parties: einladung.title,
      statusLabel: einladung.statusLabel,
      concern:
        einladung.availableTransitions.length > 0
          ? `Noch kein Angebot abgegeben. Offen: ${einladung.availableTransitions.map((u) => u.label).join(', ')}.`
          : 'Noch kein Angebot abgegeben.',
      obstacle: null,
      dueDate: einladung.offerDeadline,
      remainingDays: rest,
      urgency: dringlichkeit(rest, konfiguration.dauer.warnungTage),
      reference: 'SPEC 4.2',
    })
  }
  return posten
}

/* ------------------------------------------------------ Profilvorschläge */

function ausVorschlaegen(vorschlaege: readonly SubmissionLike[]): readonly WorklistItem[] {
  const posten: WorklistItem[] = []
  for (const vorschlag of vorschlaege) {
    if (vorschlag.availableTransitions.length === 0) continue
    posten.push({
      key: `submission:${vorschlag.id}`,
      kind: vorschlag.status === 'rejected' ? 'dispute' : 'decision',
      area: 'Besetzung',
      path: '/besetzung',
      anchor: anker('submission', vorschlag.id),
      subject: `Profilvorschlag ${vorschlag.submissionNumber ?? vorschlag.id.slice(0, 8)}`,
      parties: beteiligte(vorschlag.requestTitle, vorschlag.supplier),
      statusLabel: vorschlag.statusLabel,
      concern: `Zu ${vorschlag.requestNumber}. Offen: ${vorschlag.availableTransitions
        .map((u) => u.label)
        .join(', ')}.`,
      obstacle: null,
      dueDate: null,
      remainingDays: null,
      urgency: 'undated',
      reference: 'SPEC 4.2, 2.4',
    })
  }
  return posten
}

/* ----------------------------------------------------------- Einsätze */

/** Einsatzzustände, in denen eine Frist am Einsatz etwas bedeutet (5.5.1). */
const LAUFENDE_EINSAETZE: readonly string[] = ['planned', 'active', 'interrupted']

function ausEinsaetzen(
  einsaetze: readonly AssignmentLike[],
  stichtag: Date,
  konfiguration: Regelwerkkonfiguration,
): readonly WorklistItem[] {
  const posten: WorklistItem[] = []
  for (const einsatz of einsaetze) {
    const nummer = einsatz.assignmentNumber ?? einsatz.id.slice(0, 8)
    const gegenstand = `Einsatz ${nummer}`
    const beteiligt = beteiligte(einsatz.customer, einsatz.supplier)
    const laufend = LAUFENDE_EINSAETZE.includes(einsatz.status)

    // Höchstüberlassungsdauer (§ 1 Abs. 1b AÜG, SPEC 5.1.6). Das Fristende wird
    // **gelesen** und nicht neu gerechnet: es steht nach 5.1.3 am Einsatz.
    if (laufend && einsatz.maxDurationEndDate !== null) {
      const rest = restTage(stichtag, einsatz.maxDurationEndDate)
      if (rest !== null && rest <= konfiguration.dauer.hinweisTage) {
        posten.push({
          key: `maxDuration:${einsatz.id}`,
          kind: 'deadline',
          area: 'Einsätze',
          path: '/einsaetze',
          anchor: anker('assignment', einsatz.id),
          subject: gegenstand,
          parties: beteiligt,
          statusLabel: einsatz.statusLabel,
          concern:
            rest < 0
              ? 'Fristende der Höchstüberlassungsdauer erreicht, der Einsatz läuft weiter (5.1.6).'
              : 'Die Höchstüberlassungsdauer endet — Verlängerung oder Beendigung entscheiden (5.1.3).',
          obstacle: null,
          dueDate: einsatz.maxDurationEndDate,
          remainingDays: rest,
          urgency: dringlichkeit(rest, konfiguration.dauer.warnungTage),
          reference: '§ 1 Abs. 1b AÜG, SPEC 5.1.6',
        })
      }
    }

    // Equal Pay (§ 8 Abs. 4 AÜG, SPEC 5.2): nur ohne hinterlegtes
    // Vergleichsentgelt — mit Wert gibt es nichts zu tun.
    if (laufend && einsatz.equalPayDueDate !== null && einsatz.comparableWage === null) {
      const rest = restTage(stichtag, einsatz.equalPayDueDate)
      if (rest !== null && rest <= konfiguration.equalPay.hinweisTage) {
        posten.push({
          key: `equalPay:${einsatz.id}`,
          kind: 'deadline',
          area: 'Einsätze',
          path: '/einsaetze',
          anchor: anker('assignment', einsatz.id),
          subject: gegenstand,
          parties: beteiligt,
          statusLabel: einsatz.statusLabel,
          concern:
            'Equal Pay wird fällig und am Einsatz steht kein Vergleichsentgelt; ab der ' +
            'Fälligkeit sperrt Q36 die Genehmigung von Zeiten (5.2.1).',
          obstacle: null,
          dueDate: einsatz.equalPayDueDate,
          remainingDays: rest,
          urgency: dringlichkeit(rest, konfiguration.equalPay.warnungTage),
          reference: '§ 8 Abs. 4 AÜG, SPEC 5.2',
        })
      }
    }

    // Beantragte Verlängerung (4.3.2): Termin ist das geplante Ende — danach
    // verlängert sie nichts mehr.
    for (const verlaengerung of einsatz.extensions) {
      if (verlaengerung.status !== 'requested') continue
      if (verlaengerung.availableTransitions.length === 0) continue
      const frist = einsatz.plannedEndDate
      const rest = frist === null ? null : restTage(stichtag, frist)
      posten.push({
        key: `extension:${verlaengerung.id}`,
        kind: 'decision',
        area: 'Einsätze',
        path: '/einsaetze',
        anchor: anker('extension', verlaengerung.id),
        subject: `Verlängerung zu ${gegenstand}`,
        parties: beteiligt,
        statusLabel: verlaengerung.statusLabel,
        concern:
          `Beantragt bis ${verlaengerung.newEndDate}. Offen: ` +
          `${verlaengerung.availableTransitions.map((u) => u.label).join(', ')}. ` +
          'Ohne Entscheidung endet der Einsatz zum geplanten Ende (4.3.2).',
        obstacle: null,
        dueDate: frist,
        remainingDays: rest,
        urgency: dringlichkeit(rest, konfiguration.dauer.warnungTage),
        reference: 'SPEC 4.3.2, 4.0',
      })
    }

    if (einsatz.openTerminationRequest !== null) {
      posten.push({
        key: `termination:${einsatz.id}`,
        kind: 'decision',
        area: 'Einsätze',
        path: '/einsaetze',
        anchor: anker('assignment', einsatz.id),
        subject: `Vorzeitige Beendigung von ${gegenstand}`,
        parties: beteiligt,
        statusLabel: einsatz.statusLabel,
        concern: `Antrag offen: ${einsatz.openTerminationRequest}`,
        obstacle: null,
        dueDate: null,
        remainingDays: null,
        urgency: 'undated',
        reference: 'SPEC 4.3.1',
      })
    }
  }
  return posten
}

/* ---------------------------------------------------------- Nachweise */

/** Nachweiszustände, in denen eine Prüfung aussteht (5.4.3). */
const NACHWEISE_IN_PRUEFUNG: readonly string[] = ['submitted']

function ausNachweisen(
  nachweise: readonly DocumentLike[],
  stichtag: Date,
  konfiguration: Regelwerkkonfiguration,
): readonly WorklistItem[] {
  const posten: WorklistItem[] = []
  for (const nachweis of nachweise) {
    const gegenstand = `Nachweis ${nachweis.documentNumber ?? nachweis.id.slice(0, 8)}`
    const beteiligt = nachweis.subjectLabel

    if (
      NACHWEISE_IN_PRUEFUNG.includes(nachweis.state) &&
      nachweis.availableTransitions.length > 0
    ) {
      posten.push({
        key: `document:${nachweis.id}`,
        kind: 'decision',
        area: 'Nachweise',
        path: '/nachweise',
        anchor: anker('document', nachweis.id),
        subject: gegenstand,
        parties: beteiligt,
        statusLabel: nachweis.stateLabel,
        concern:
          `Prüfung offen: ${nachweis.availableTransitions.map((u) => u.label).join(', ')}.` +
          (nachweis.blocking ? ' Dieser Nachweis sperrt (5.4.4).' : ''),
        obstacle: null,
        dueDate: null,
        remainingDays: null,
        urgency: 'undated',
        reference: 'SPEC 4.6, 5.4.4',
      })
    }

    // Ablauf: der Vorlauf steht je Nachweisart im Regelwerk (5.4.4). Eine Art
    // ohne Vorlauf läuft nicht ab — dann gibt es keinen Posten.
    if (nachweis.validTo === null) continue
    if (nachweis.state !== 'accepted') continue
    const art = nachweis.documentCategory
    const vorlauf =
      art !== null && art in konfiguration.vorlauf
        ? konfiguration.vorlauf[art as keyof Regelwerkkonfiguration['vorlauf']]
        : undefined
    const hinweis: number | null = vorlauf === undefined ? null : vorlauf.information
    if (hinweis === null) continue
    const rest = restTage(stichtag, nachweis.validTo)
    if (rest === null || rest > hinweis) continue
    posten.push({
      key: `documentExpiry:${nachweis.id}`,
      kind: 'deadline',
      area: 'Nachweise',
      path: '/nachweise',
      anchor: anker('document', nachweis.id),
      subject: gegenstand,
      parties: beteiligt,
      statusLabel: nachweis.stateLabel,
      concern:
        rest < 0
          ? 'Der Nachweis ist abgelaufen.' + (nachweis.blocking ? ' Er sperrt (5.4.4).' : '')
          : 'Der Nachweis läuft ab; ein Ersatz ist einzustellen (5.4.4).',
      obstacle: null,
      dueDate: nachweis.validTo,
      remainingDays: rest,
      urgency: dringlichkeit(rest, vorlauf?.warnung ?? konfiguration.dauer.warnungTage),
      reference: 'SPEC 5.4.4, P10',
    })
  }
  return posten
}

/* --------------------------------------------------------- Lieferanten */

function ausLieferanten(
  lieferanten: readonly SupplierLike[],
  stichtag: Date,
  konfiguration: Regelwerkkonfiguration,
): readonly WorklistItem[] {
  const vorlauf = konfiguration.vorlauf.permitCertificate
  const posten: WorklistItem[] = []
  for (const lieferant of lieferanten) {
    const gegenstand = `Lieferant ${lieferant.legalName}`

    if (lieferant.validTo !== null && vorlauf.information !== null) {
      const rest = restTage(stichtag, lieferant.validTo)
      if (rest !== null && rest <= vorlauf.information) {
        posten.push({
          key: `permit:${lieferant.id}`,
          kind: 'deadline',
          area: 'Stammdaten',
          path: '/stammdaten',
          anchor: anker('supplier', lieferant.id),
          subject: gegenstand,
          parties: lieferant.supplierNumber,
          statusLabel: lieferant.stateLabel,
          concern:
            rest < 0
              ? 'Die AÜG-Erlaubnis ist abgelaufen; ohne sie ist keine Überlassung zulässig (§ 1 AÜG, P9).'
              : 'Die AÜG-Erlaubnis läuft ab; die Verlängerungsurkunde ist einzustellen (5.4.4).',
          obstacle: null,
          dueDate: lieferant.validTo,
          remainingDays: rest,
          urgency: dringlichkeit(rest, vorlauf.warnung ?? konfiguration.dauer.warnungTage),
          reference: '§ 1 AÜG, SPEC 5.4.4',
        })
      }
    }

    if (lieferant.state === 'blocked') {
      posten.push({
        key: `supplierBlocked:${lieferant.id}`,
        kind: 'dispute',
        area: 'Stammdaten',
        path: '/stammdaten',
        anchor: anker('supplier', lieferant.id),
        subject: gegenstand,
        parties: lieferant.supplierNumber,
        statusLabel: lieferant.stateLabel,
        concern:
          lieferant.blockers.length > 0
            ? `Gesperrt. ${lieferant.blockers[0] ?? ''}`
            : 'Gesperrt — keine neue Überlassung möglich (4.2 Lieferantenstatus).',
        obstacle: lieferant.blockers[1] ?? null,
        dueDate: null,
        remainingDays: null,
        urgency: 'undated',
        reference: 'SPEC 3.2, 4.2',
      })
    }
  }
  return posten
}
