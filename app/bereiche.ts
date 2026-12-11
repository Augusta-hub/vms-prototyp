/**
 * Die Arbeitsflächen der Anwendung, gruppiert wie die Navigation sie zeigt.
 *
 * Eine Liste für beides: die Navigation am linken Rand und die Befehlsleiste
 * (Strg+K). `stichworte` sind die Wörter, unter denen jemand die Fläche sucht,
 * ohne ihren Namen zu kennen — Fachbegriffe der Spezifikation eingeschlossen.
 */

export interface Bereich {
  readonly pfad: string
  readonly name: string
  readonly stichworte: readonly string[]
}

export interface Bereichsgruppe {
  readonly titel: string
  readonly bereiche: readonly Bereich[]
}

export const BEREICHSGRUPPEN: readonly Bereichsgruppe[] = [
  {
    titel: 'Arbeitsvorrat',
    bereiche: [
      {
        pfad: '/heute',
        name: 'Heute',
        stichworte: [
          'Arbeitsvorrat',
          'Startseite',
          'offene Entscheidungen',
          'Fristen',
          'was liegt bei mir',
          'Posteingang',
        ],
      },
      {
        pfad: '/zeiten',
        name: 'Zeiten',
        stichworte: [
          'Stundenjournal',
          'Journal',
          'Freigabe',
          'Journaleingang',
          'Zuschlag',
          'Sollzeit',
          'Mehrarbeit',
        ],
      },
      {
        pfad: '/abrechnung',
        name: 'Abrechnung',
        stichworte: ['Aufstellung', 'Periode', 'Beanstandung', 'Gebühr', 'Storno', 'Position'],
      },
      {
        pfad: '/benachrichtigungen',
        name: 'Benachrichtigungen',
        stichworte: ['Postausgang', 'Nachricht', 'Frist', 'Erinnerung', 'nächtlicher Lauf'],
      },
    ],
  },
  {
    titel: 'Bedarf und Besetzung',
    bereiche: [
      {
        pfad: '/bedarf',
        name: 'Bedarfsanfragen',
        stichworte: ['Anfrage', 'Ausschreibung', 'Angebotsfrist', 'Bedarf', 'Tätigkeit'],
      },
      {
        pfad: '/einladungen',
        name: 'Einladungen',
        stichworte: ['Lieferant einladen', 'Angebot', 'Teilnahme'],
      },
      {
        pfad: '/besetzung',
        name: 'Besetzung',
        stichworte: ['Profilvorschlag', 'Kandidat', 'Pseudonym', 'Zusage', 'Interview'],
      },
      {
        pfad: '/einsaetze',
        name: 'Einsätze',
        stichworte: [
          'Überlassung',
          'Unterbrechung',
          'Höchstüberlassungsdauer',
          'Equal Pay',
          'Verlängerung',
        ],
      },
    ],
  },
  {
    titel: 'Verträge und Stammdaten',
    bereiche: [
      {
        pfad: '/vertraege',
        name: 'Überlassungsverträge',
        stichworte: ['AÜV', 'Textform', 'Urkunde', 'Freigabevermerk', '§ 12 AÜG'],
      },
      {
        pfad: '/stammdaten',
        name: 'Stammdaten',
        stichworte: [
          'Kunde',
          'Lieferant',
          'Standort',
          'Kostenstelle',
          'Preisanlage',
          'Zeitmodell',
          'Organisationsvertrag',
        ],
      },
      {
        pfad: '/nachweise',
        name: 'Nachweise',
        stichworte: ['Dokument', 'Erlaubnis', 'Unterweisung', 'anerkennen', 'zurückweisen'],
      },
      {
        pfad: '/identitaeten',
        name: 'Personenidentität',
        stichworte: ['Person', 'Zusammenführung', 'über Lieferanten hinweg', 'Drehtür'],
      },
    ],
  },
  {
    titel: 'System',
    bereiche: [
      {
        pfad: '/',
        name: 'Identität und Rechte',
        stichworte: ['Testidentität', 'Rolle', 'Matrix', 'Berechtigung', 'Fußnote'],
      },
      {
        pfad: '/protokoll',
        name: 'Protokoll',
        stichworte: ['Audit', 'Übergang', 'Änderung', 'Grund', 'Nachvollzug'],
      },
    ],
  },
]

export const ALLE_BEREICHE: readonly Bereich[] = BEREICHSGRUPPEN.flatMap(
  (gruppe) => gruppe.bereiche,
)
