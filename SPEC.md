# Spezifikation — VMS für Arbeitnehmerüberlassung

**Status: in Arbeit.** Die Kapitel 2 (Rollen und Berechtigungen), 3 (Objekte und
Datenmodell), 4 (Statusmodelle) und 5 (AÜG-Regeln) sind ausgearbeitet; Kapitel 1
und 6 sind Gliederung. Jeder Abschnitt wird einzeln ausgearbeitet; unausgefüllte
Punkte sind mit `TODO` markiert. Keine Annahmen — ungeklärtes gehört in
[Offene Fragen](#7-offene-fragen).

> **Rechtlicher Hinweis:** Die genannten Paragrafen dienen der Orientierung.
> Vor der Implementierung ist jede Regel gegen den aktuellen Gesetzestext und
> den einschlägigen Tarifvertrag zu prüfen. Dieses Dokument ist keine
> Rechtsberatung.

---

## 1. Kontext und Abgrenzung

- 1.1 Zweck des Systems — TODO
- 1.2 Vendor-Management-Modell und Geldfluss: der Vendor Manager organisiert das Geschäft
  zwischen mehreren Kunden (Entleiher) und mehreren Lieferanten (Verleiher) und
  ist selbst **nicht** Teil der Überlassungskette — unten ausgearbeitet
- 1.3 Mandantentrennung: was sieht wer nicht — TODO
- 1.4 Nicht im Umfang (Lohnabrechnung, Zeitwirtschaft des Entleihers,
  Bewerbermanagement des Lieferanten) — TODO
- 1.5 Glossar DE → EN (Fachbegriff, englischer Bezeichner, Definition) — die
  Begriffe aus Kapitel 2, die Objekt- und Attributbezeichner aus Kapitel 3, die
  Status- und Übergangsbegriffe aus Kapitel 4 und die Rechen- und Prüfbegriffe
  aus Kapitel 5 sind unten gemappt; die Datenschutzbegriffe aus Kapitel 6 folgen
  mit diesem Kapitel — TODO (Kapitel 6)

### 1.2 Vendor-Management-Modell und Geldfluss

**Der Vendor Manager ist nicht Teil der Überlassungskette.** Überlassen wird vom
**Verleiher** (Lieferant) unmittelbar an den **Entleiher** (Kunde); Grundlage
ist der **Arbeitnehmerüberlassungsvertrag** (AÜV) zwischen diesen beiden. Der
Vendor Manager organisiert das Geschäft — er schreibt aus, verteilt, prüft Fristen
und Nachweise, nimmt die Zeiten auf und bereitet die Abrechnung vor —, aber er
überlässt niemanden und er kauft keine Stunden ein.

Das ist keine kaufmännische Vorliebe, sondern eine gesetzliche Grenze:
überlassen darf nur, wer **Arbeitgeber** des Leiharbeitnehmers ist (§ 1 Abs. 1
Satz 3 AÜG). Ein Vendor Manager, der Stunden beim Lieferanten einkauft und an den
Kunden weiterverkauft, wäre Verleiher ohne Arbeitsverhältnis — das ist
**Kettenverleih** und unzulässig (fachliche Prüfung, 02.12.2026).

**Vertragsstrecken.** Drei, mit klarer Rangfolge:

| Strecke | Gegenstand | Bedeutung |
|---|---|---|
| Kunde ↔ Lieferant | Arbeitnehmerüberlassungsvertrag (AÜV) | **die maßgebliche** — Verrechnungssätze, Zuschläge, alles für die Zusammenarbeit Relevante |
| Vendor Manager ↔ Kunde | Organisationsvertrag (3.3) | Beauftragung des Vendor Managers; ohne ihn keine Ausschreibung (*Frage 36*) |
| Vendor Manager ↔ Lieferant | Organisationsvertrag (3.3) | Teilnahme am Verfahren, Grundlage der Gebühr |

**Geldfluss.** Der Verleiher rechnet **selbst** mit dem Entleiher ab. Der
Vendor Manager erhält **3 % der abgerechneten Nettosumme vom Lieferanten**;
Bemessungsgrundlage ist die Summe aus Grundleistung und Zuschlägen **ohne**
Umsatzsteuer. Die Gebührenrechnung entsteht **außerhalb** des Systems — das
System weist die Bemessungsgrundlage aus, es stellt sie nicht.

**Was das System erzeugt.** Keine eigenen Belege über Überlassungsleistung,
sondern zwei Vorbereitungen:

1. die **Rechnungsvorschau für den Lieferanten** — Stunden, Sätze, Zuschläge,
   Summe; Grundlage seiner eigenen Rechnung an den Kunden;
2. die **Prüfliste für den Kunden** — was er freigegeben hat und was ihn
   erwartet, je Einsatz und je Lieferant, bevor die Rechnungen eintreffen.

Beides deckt sich mit den drei Schnittstellen der Entscheidung zu *Frage 7*:
Stundeneingang vom Kunden, Verteilung an die Lieferanten, Rechnungsvorschau.

> **Umgesetzt am 03.12.2026 (Frage 62).** Die Kapitel 3.3, 3.7, 3.9 und 4.5
> führten bis dahin eine **Einkaufs- und eine Verkaufsseite**, zwei Preislisten je
> Qualifikation und ein **Gutschriftverfahren** des Vendor Managers gegenüber dem
> Lieferanten — genau das oben ausgeschlossene Kettenmodell. Sie sind jetzt auf
> dieses Kapitel umgestellt: der **Überlassungsvertrag** als eigenes Objekt
> (3.3), **eine** Preisanlage je Kunde (3.3), die **Abrechnungsaufstellung**
> anstelle des Belegs (3.9, 4.5) und ein Statusmodell für die Verträge (4.8).
> Die Entscheidung zu *Frage 6* (Gutschriftverfahren) bleibt
> **gegenstandslos**.
>
> **Der Code ist am 03.12.2026 nachgezogen.** Datenmodell, Statusmodelle (4.8),
> Preisauflösung je Leistungstag, Abrechnungsaufstellung, K1 und die
> Berechtigungsmatrix; alle Testläufe grün. Was noch fehlt, steht in
> PROGRESS.md: die **Urkunde** zur Textform wird vom Statusmodell verlangt, aber
> noch nicht erzeugt, und die Stundenrundung (*Frage 48*) wartet auf das
> Zeitmodell.

### 1.5 Glossar DE → EN

Enthält die Begriffe aus Kapitel 2 (Rollen, Berechtigung, Mandant, Vertretung,
Eskalation), die Objekt- und Attributbezeichner aus Kapitel 3, die Status- und
Übergangsbegriffe aus Kapitel 4 und die Rechen- und Prüfbegriffe aus Kapitel 5.
Weitere Begriffe werden in **diese** Tabelle ergänzt, nicht in eine zweite.

**Zu den Statuswerten aus Kapitel 4:** Dieselbe Bedeutung trägt denselben
Bezeichner, auch über Modelle hinweg; die Spalte „Bedeutung" nennt deshalb die
Modelle, in denen ein Wert vorkommt. Wo ein Zustand fachlich etwas anderes ist,
trägt er einen anderen Namen (4.0, Namenskonvention).

| Deutsch | Englischer Bezeichner | Bedeutung |
|---|---|---|
| Vendor Manager (MSP, Neutral Vendor) | `operator` | Die Partei, die das Programm führt: steuert mehrere Kunden und Lieferanten, ist selbst **nicht** Teil der Überlassungskette (1.2). Ihre Rollen tragen das Kürzel MSP. Bis zum 07.12.2026 hieß sie „Betreiber" |
| MSP-Administrator | `operatorAdmin` | Rolle: verantwortet Mandanten, Benutzer, Stammdaten und Regelwerk |
| MSP-Disponent | `operatorCoordinator` | Rolle: operative Steuerung des Kernprozesses |
| Bedarfsträger | `demandOwner` | Rolle auf Kundenseite: meldet Bedarf, entscheidet fachlich über Kandidaten |
| Genehmiger | `approver` | Rolle auf Kundenseite: Budget- und Zeitfreigabe |
| Einkauf / Controlling | `procurementController` | Rolle auf Kundenseite: kaufmännischer Rahmen und Auswertung |
| Lieferantendisponent | `supplierCoordinator` | Rolle beim Lieferanten: Angebote, Kandidaten, Zeiten |
| Lieferantenadministrator | `supplierAdmin` | Rolle beim Lieferanten: Stammdaten, Nachweise, Benutzer |
| Leiharbeitnehmer | `temporaryWorker` | überlassene Person; **ohne** eigenen Zugang (Frage 4) |
| Rolle | `role` | Funktion mit festgelegten Rechten, keine Person |
| Rollenzuweisung | `roleAssignment` | Verbindung aus Benutzer, Rolle und Mandant |
| Berechtigung | `permission` | Recht einer Rolle auf eine Operation an einem Objekt |
| Berechtigungsmatrix | `permissionMatrix` | Zuordnung Rolle × Objekt × Operation (Kapitel 2.2) |
| Operation | `operation` | `create`, `read`, `update`, `transition`, `delete` |
| Statuswechsel | `statusTransition` | Übergang eines Objekts in einen anderen Status (Kapitel 4) |
| Mandant | `tenant` | Organisation mit eigenem Datenraum (Vendor Manager, Kunde, Lieferant) |
| Mandantenzuordnung | `tenantAssignment` | Zuordnung eines Benutzers zu einem Mandanten |
| Betreuungszuordnung | `accountAssignment` | Einschränkung eines MSP-Benutzers auf eine Teilmenge der Kunden |
| Zuständigkeit | `responsibilityScope` | Einschränkung innerhalb eines Mandanten (Standort, Kostenstelle) |
| Sichtbarkeitsregel | `visibilityRule` | Regel, welche Objekte ein Mandant sehen darf (Kapitel 2.3) |
| Datenminimierung | `dataMinimization` | Beschränkung der übermittelten Daten auf das Erforderliche |
| Pseudonymisiertes Profil | `pseudonymizedProfile` | Kandidatenprofil ohne Klardaten (Kapitel 6.4) |
| Vier-Augen-Prinzip | `dualControl` | Erstellen und Freigeben nicht durch dieselbe Person |
| Übersteuerung | `override` | dokumentiertes Abweichen von einer Systemsperre (Kapitel 5.5) |
| Vertretung | `delegation` | befristete Übertragung der Rechte einer Rollenzuweisung |
| Vertreter | `delegate` | Person, die eine Rollenzuweisung vertritt |
| Vertretungszeitraum | `delegationPeriod` | Beginn und Ende einer Vertretung |
| Vertretungsvermerk | `delegationNote` | Kennzeichnung einer Handlung in Vertretung |
| Benachrichtigung | `notification` | Nachricht an die zuständige Rolle aus einem Befund oder einem Fristablauf (Kapitel 3.14) |
| Anlass (einer Benachrichtigung) | `trigger` | Eskalationsanlass aus 2.4 oder Zeile des nächtlichen Laufs aus 5.5.1 |
| Eskalation | `escalation` | Weitergabe eines liegengebliebenen Vorgangs an eine weitere Stelle |
| Eskalationsstufe | `escalationLevel` | Position in der Stufenfolge einer Eskalation |
| Eskalationsfrist | `escalationDeadline` | Frist, nach deren Ablauf eskaliert wird |
| Zustellweg | `deliveryChannel` | Weg, auf dem eine Benachrichtigung den Empfänger erreicht (Kapitel 3.14) |
| Postfach | `inbox` | Anzeige der Benachrichtigungen einer Person im System (Kapitel 3.14) |
| Zustellung | `notificationDelivery` | Auftrag, eine Benachrichtigung einer Person per E-Mail zuzustellen, mit seinem Verlauf |
| Zustellzustand | `deliveryStatus` | `pending`, `sent`, `failed` oder `suppressed` (Kapitel 3.14) |
| Postausgang | `outbox` | die noch offenen Zustellungen |
| Versuche je Zustellung | `deliveryAttemptLimit` | Zahl der Versuche, nach der eine Zustellung als gescheitert gilt (Kapitel 3.14) |
| Lesevermerk | `notificationRead` | Vermerk, dass eine Person eine Benachrichtigung gelesen hat |
| Mandantentyp | `tenantType` | `operator`, `customer` oder `supplier` (Kapitel 3.11) |
| Fachliche Kennung | `…Number` | lesbare, mandantenweit eindeutige Nummer eines Objekts (z. B. `customerNumber`) |
| Gültigkeitsbeginn / -ende | `validFrom` / `validTo` | fachlicher Gültigkeitszeitraum; `validTo` leer = unbefristet |
| Deaktivierung | `deactivatedAt` | fachliches „Löschen" (Kapitel 2.2, 6.6) |
| Fremdsystemkennung | `externalReference` | Kennung desselben Sachverhalts in einem Fremdsystem; im Prototyp keine Anbindung an ERP oder HR4YOU (Frage 7) |
| Kunde / Entleiher | `customer` | Organisation, die Leiharbeitnehmer entleiht (Kapitel 3.1) |
| Standort | `site` | konkreter Einsatzort eines Kunden (Kapitel 3.1) |
| Kostenstelle | `costCenter` | kaufmännische Zuordnung beim Kunden (Kapitel 3.1) |
| Konzernzugehörigkeit | `corporateGroup` | Konzernverbund des Kunden; relevant für die Drehtürklausel (Kapitel 5.3) |
| Lieferant / Verleiher | `supplier` | Sub-Verleiher, der Personal stellt (Kapitel 3.2) |
| AÜG-Erlaubnis | `supplierPermit` | Erlaubnis zur Arbeitnehmerüberlassung eines Lieferanten (Kapitel 3.2) |
| Erlaubnisnummer | `permitNumber` | Aktenzeichen der Erlaubnis |
| Erlaubnisbehörde | `issuingAuthority` | ausstellende Agentur für Arbeit |
| Organisationsvertrag | `masterAgreement` | Vertrag zwischen Vendor Manager und einem Kunden oder Lieferanten über die Organisation des Geschäfts (Kapitel 3.3) |
| Arbeitnehmerüberlassungsvertrag (AÜV) · Überlassungsvertrag | `temporaryWorkAgreement` | Vertrag zwischen Entleiher und Verleiher, aus dem überlassen wird (§ 12 AÜG, Kapitel 3.3) — der **maßgebliche** Vertrag (1.2) |
| Preisanlage („Anlage 1“) | `rateCard` | Verrechnungssätze und Zuschlagssätze eines Kunden, gültig ab einem Stichtag (Kapitel 3.3) |
| Preisposition | `rateCardItem` | eine Kondition der Preisanlage (Grundsatz oder Zuschlagssatz) |
| Verrechnungssatz | `hourlyRate` | Stundensatz einer Preisposition |
| ~~Einkaufspreisliste~~ | ~~`supplierRateCard`~~ | **gegenstandslos (02.12.2026)** — es gibt keine zwei Preisseiten (1.2, 3.3) |
| Kundenpreisliste | `customerRateCard` | Konditionen Vendor Manager ↔ Kunde |
| Tarifzuordnung | `collectiveAgreementAssignment` | anzuwendender Tarifvertrag für Lieferant, Kunde oder Standort (Kapitel 3.3) |
| Tarifvertrag | `collectiveAgreement` | Katalogwert (iGZ, BAP, Branchenzuschlagstarif …); der Katalog ist Konfiguration (3.3) |
| Branchenzuschlag | `industryPremium` | tariflicher Zuschlag nach Einsatzbranche (Kapitel 5.2) |
| Arbeitsvorrat | `worklist` | Sicht der Startseite „Heute": die offenen Entscheidungen und laufenden Fristen **einer** Identität, aus den Fachdiensten zusammengestellt; kein eigenes Objekt und kein eigener Status |
| Höchstüberlassungsdauer | `maxAssignmentDuration` | zulässige Dauer der Überlassung an denselben Entleiher (Kapitel 5.1) |
| Equal-Pay-Frist | `equalPayDeadline` | Frist, ab der Equal Pay greift (Kapitel 5.2) |
| Vergleichsentgelt | `comparableWage` | Entgelt eines vergleichbaren Stammarbeitnehmers (Kapitel 5.2) |
| Vergleichsentgelt-Eintrag | `comparableWageEntry` | gepflegter Wert je Tätigkeit und Standort, vom Entleiher gemeldet (Kapitel 3.3) |
| Tätigkeitsschlüssel | `activityKey` | Tätigkeit bzw. Entgeltgruppe, auf die sich ein Vergleichsentgelt bezieht |
| Herkunft der Entgeltangabe | `wageSource` | Tarif, Betriebsvereinbarung, Einzelvertrag oder Schätzung |
| Bedarfsanfrage | `demandRequest` | gemeldeter Personalbedarf eines Kunden (Kapitel 3.4) |
| Tätigkeitsbeschreibung | `activityDescription` | Konkretisierung der Tätigkeit (Kapitel 5.3) |
| Anforderung (Qualifikation) | `qualificationRequirement` | geforderte Qualifikation einer Bedarfsanfrage |
| Anzahl / Kopfzahl | `headcount` | Zahl der gesuchten bzw. angebotenen Personen |
| Angebotsfrist | `offerDeadline` | Frist für den Eingang von Angeboten |
| Ausschreibung | `tender` | Verteilung einer freigegebenen Bedarfsanfrage an Lieferanten (Kapitel 3.5) |
| Ausschreibungsrunde | `tenderRound` | Zählung wiederholter Ausschreibungen zur selben Anfrage |
| Einladung | `tenderInvitation` | Teilnahme genau eines Lieferanten an einer Ausschreibung |
| Lieferantenangebot | `supplierOffer` | Antwort eines Lieferanten auf eine Einladung (Kapitel 3.5) |
| Angebotsposition | `supplierOfferItem` | Preis- und Mengenangabe eines Angebots je Qualifikation |
| Bindefrist | `offerValidUntil` | Frist, bis zu der ein Angebot gilt |
| Kandidat | `candidate` | Person, die ein Lieferant für Überlassungen führt (Kapitel 3.6) |
| Profilvorschlag | `candidateSubmission` | Vorlegen eines Kandidaten auf eine konkrete Anfrage (Kapitel 3.6) |
| Offenlegungsstufe | `disclosureLevel` | `pseudonymized` oder `identified` (Kapitel 6.4) |
| Personenidentität | `workerIdentity` | betreiberseitige Verknüpfung von Kandidatensätzen derselben Person (Kapitel 3.6) |
| Verknüpfung (Personenidentität) | `workerIdentityLink` | ein Kandidatensatz an einer Personenidentität, mit seinem Stand (Kapitel 3.6) |
| Stand der Verknüpfung | `linkStatus` | `proposed` (maschinell vorgeschlagen, ohne Wirkung), `confirmed` (beim Vendor Manager bestätigt), `detached` (zurückgenommen) — Kapitel 3.6 |
| Verknüpfungshistorie | `mergeHistory` | Zeitpunkt, Handlung und Begründung je Zusammenführung oder Trennung (Kapitel 3.6) |
| Abgleichmerkmale | `matchingAttributes` | abschließender Merkmalssatz Name, Geburtsdatum, Geburtsort (Kapitel 3.6) |
| Drehtürklausel | `revolvingDoorRule` | Regel zur Vorbeschäftigung beim Entleiher (Kapitel 5.3) |
| Einsatz / Überlassung | `assignment` | konkrete Überlassung einer Person an einen Kunden (Kapitel 3.7) |
| Verlängerung | `assignmentExtension` | Verlängerung eines Einsatzes (Kapitel 3.7) |
| Unterbrechung | `assignmentInterruption` | dokumentierte Unterbrechung der Überlassung (Kapitel 5.1) |
| Vorzeitige Beendigung | `earlyTermination` | Beendigung vor dem geplanten Ende |
| Stundenjournal | `timesheet` | Zeitnachweis eines Einsatzes für einen Abrechnungszeitraum (Kapitel 3.8) |
| Zeitposition | `timeEntry` | einzelner Zeitnachweis eines Tages bzw. Abschnitts (Kapitel 3.8) |
| Freigabeschritt | `timesheetApproval` | eine Stufe der Stundenjournalgenehmigung (4.4) |
| Freigabestufen der Zeiten | `timesheetApprovalConfig` | geordnete Stufenfolge je Kunde (3.1, 4.4) |
| Stundenjournal | `timesheet` | Zusammenfassung der Zeiten eines Einsatzes für einen Abrechnungszeitraum (3.8). **Der Fachbegriff** — „Stundenzettel“ war die ältere Benennung desselben Objekts (*Frage 47*) |
| Zeitmodell | `timeModel` | Vorgabe des Kunden über Arbeits- und Pausenzeiten an einem Standort (3.8, *Frage 50*) |
| Erfassungsart | `recordingMode` | Schichtmodell (Sollzeiten) oder minutengenaue Erfassung (3.8, *Frage 48*) |
| Kundenseitige Freigabeform | `customerApprovalMode` | Freigabe im System oder durch Eingang des Journals (3.1, 4.4) |
| Journaleingang | `journalReceipt` | Beleg, dass das Stundenjournal vom Kunden eingegangen ist — und damit seine Freigabe (3.8, 4.4) |
| Zuschlagsart | `premiumType` | Katalogwert für Zuschläge (Nacht, Sonntag, Feiertag …) (Kapitel 3.8) |
| Erfassungsform | `entryForm` | Tagessumme oder Abschnitt einer Zeitposition (3.8) |
| Ableitungsgrundlage | `derivationBasis` | woraus sich die Stunden einer Zuschlagsart rechnen (3.8) |
| Herkunft eines Zuschlags | `derived` / `declared` | gerechnet oder von Hand angegeben (3.8) |
| Abrechnungsperiode | `billingPeriod` | Zeitraum, für den abgerechnet wird (Kapitel 3.9) |
| Abrechnungsaufstellung | `billingStatement` | Aufstellung der abgerechneten Zeiten und Beträge einer Periode je Kunde und Lieferant — Rechnungsvorschau für den Lieferanten, Prüfliste für den Kunden (Kapitel 3.9) |
| Aufstellungsposition | `billingStatementItem` | eine Position einer Abrechnungsaufstellung |
| Gebührenbemessungsgrundlage | `feeBase` | Nettosumme, auf die der Gebührensatz des Vendor Managers angewandt wird (1.2, Kapitel 3.9) |
| Rechnungsvorschau | `invoicePreview` | die Lieferantensicht auf die Abrechnungsaufstellung — Grundlage seiner Rechnung an den Entleiher (3.9) |
| Prüfliste | `customerReviewList` | die Kundensicht auf die Abrechnungsaufstellungen einer Periode (3.9, 3.15) |
| Gebührensatz | `feeRatePercent` | Anteil der Nettosumme, den der Vendor Manager vom Lieferanten erhält (1.2, 3.3) |
| Beanstandung | `dispute` | Widerspruch gegen eine Abrechnungsaufstellung (Kapitel 4.5) |
| Dokument / Nachweis | `document` | hinterlegtes Schriftstück mit Nachweisfunktion (Kapitel 3.10) |
| Nachweisart | `documentCategory` | Katalogwert der Dokumentart |
| Pflichtnachweis | `mandatory` | Nachweis, den der Pflichtkatalog in 5.4 verlangt |
| Sperrwirkung | `blocking` | ob ein fehlender Pflichtnachweis den Übergang sperrt oder nur warnt (5.4, 5.5) |
| Erlaubnisurkunde | `permitCertificate` | Urkunde zur AÜG-Erlaubnis |
| Unterweisung | `safetyBriefing` | Arbeitsschutzunterweisung am Einsatzort |
| Qualifikationsnachweis | `qualificationCertificate` | Nachweis einer Qualifikation |
| Unbedenklichkeitsbescheinigung | `clearanceCertificate` | Bescheinigung über abgeführte Beiträge und Steuern |
| Vertragsunterlage | `agreementDocument` | Nachweisart für Unterlagen zu einem Vertrag (3.3) |
| Arbeitserlaubnis | `workPermit` | aufenthalts- und arbeitsrechtlicher Nachweis eines Kandidaten |
| Anerkennung (Nachweis) | `verificationStatus` | `submitted`, `accepted`, `rejected` (Kapitel 5.4) |
| Benutzer | `user` | Person mit Zugang zum System (Kapitel 3.11) |
| Rollenkürzel | `roleCode` | technischer Code einer Rolle (`operatorAdmin` …) |
| Audit-Eintrag | `auditEntry` | fachlicher Protokollsatz (Kapitel 3.12) |
| Statusmodell | `statusModel` | Satz zulässiger Zustände und Übergänge eines Objekts (Kapitel 4) |
| Zustand | `state` | ein Wert des Statusmodells |
| Endzustand | `terminalState` | Zustand, aus dem kein Übergang herausführt (4.0, Regel 9) |
| Übergang | `transition` | Wechsel von einem Zustand in einen anderen |
| Auslösende Rolle | `triggeringRole` | Rolle, die einen Übergang auslöst; braucht `S` in 2.2 |
| Vorbedingung | `precondition` | Bedingung, die vor einem Übergang erfüllt sein muss |
| Nebenwirkung | `sideEffect` | Folge eines Übergangs: Benachrichtigung, Sperre, Protokolleintrag, Fristenlauf |
| Systemübergang | `systemTransition` | Übergang ohne Benutzerhandlung, zeitgesteuert oder abgeleitet (4.0, Regel 10) |
| Prozessfrist | `processDeadline` | Frist des Verfahrens ohne rechtliche Wirkung; Vorbelegungen in 4.0 |
| Fristvorbelegung | `…DeadlineDays` | Konfigurationsschlüssel einer Prozessfrist in `processDeadlineConfig` (3.1), Werte in 4.0 |
| Übergangslauf | `deadlineTransitionRun` | Durchgang, der die zeitgesteuerten Systemübergänge vollzieht (4.0, Regel 10) |
| Stufenabstand | `…EscalationStepDays` | Tage, nach denen eine Eskalation aus einer Prozessfrist auf die nächste Stufe rückt (2.4, Regel 6; Werte in 4.0) |
| Arbeitstag | `workingDay` | Montag bis Freitag ohne Feiertag des maßgeblichen Bundeslands (4.0) |
| Bundesland | `federalState` | Land, dessen Feiertage für einen Standort gelten (3.1) |
| Gemeindegebundener Feiertag | `municipalHolidays` | Feiertag, der nur in Teilen eines Landes gilt und am Standort geführt wird (3.1, 4.0) |
| Feiertag | `publicHoliday` | gesetzlicher Feiertag; bundeseinheitlich oder je Bundesland (4.0) |
| Fristenlauf | `deadlineClock` | Beginn und Fortlauf einer Frist, die ein Übergang in Gang setzt |
| Prüfergebnis | `ruleCheckResult` | Ergebnis einer AÜG-Prüfung (Kapitel 4.7, 5.5) |
| Information (Ergebnisart) | `info` | Übergang findet statt, Ergebnis wird vermerkt (4.7) |
| Warnung (Ergebnisart) | `warning` | Übergang findet statt, erzeugt Benachrichtigung und Eskalationsanlass (4.7) |
| Sperre (Ergebnisart) | `block` | Übergang findet nicht statt; Übersteuerung nur nach 5.5 (4.7) |
| Entwurf | `draft` | Anfangszustand: Bedarfsanfrage (4.1), Angebot und Profilvorschlag (4.2), Verträge und Preisanlage (4.8) |
| Eingereicht | `submitted` | zur Entscheidung vorgelegt: Bedarfsanfrage, Angebot, Profilvorschlag, Stundenjournal (4.1, 4.2, 4.4); auch Anerkennungsstatus eines Nachweises (5.4) |
| Freigegeben / genehmigt | `approved` | kundenseitig entschieden: Bedarfsanfrage (4.1), Verlängerung (4.3), Stundenjournal (4.4); auch Anerkennungsstatus eines Nachweises (5.4) |
| Ausgeschrieben | `tendered` | Bedarfsanfrage ist an Lieferanten verteilt (4.1) |
| In Auswahl | `inSelection` | mindestens ein Profil ist dem Kunden vorgelegt (4.1) |
| Besetzt | `filled` | so viele Einsätze wie `headcount` (4.1) |
| Storniert | `cancelled` | Vorgang aufgehoben: Bedarfsanfrage (4.1), Abrechnungsaufstellung (4.5) |
| Abgelaufen | `expired` | Frist verstrichen, ohne dass etwas zustande kam: Bedarfsanfrage, Einladung, Angebot (4.1, 4.2); auch Preisanlage und Verträge (4.8) |
| Eingeladen | `invited` | Einladung zugestellt (4.2) |
| Zur Kenntnis genommen | `viewed` | Einladung geöffnet (4.2) |
| Angebot abgegeben | `offerSubmitted` | Einladung ist mit einem Angebot beantwortet (4.2) |
| Abgesagt | `declined` | Lieferant bietet nicht an; vom Lieferantendisponenten selbst gesetzt (4.2.1, [46]) |
| Gesichtet | `reviewed` | Vendor Manager hat Angebot bzw. Profilvorschlag bewertet (4.2) |
| Dem Kunden vorgelegt | `releasedToCustomer` | Profilvorschlag ist pseudonymisiert beim Kunden (4.2, 6.4) |
| Interview vereinbart | `interviewScheduled` | Kunde will die Person kennenlernen (4.2) |
| Zugesagt | `accepted` | Zuschlag bzw. fachliche Zusage (4.2); auch Anerkennungsstatus eines Nachweises (5.4) |
| Abgelehnt | `rejected` | Absage mit Begründung: Angebot, Profilvorschlag, Verlängerung, Stundenjournal (4.2–4.4); auch Anerkennungsstatus eines Nachweises (5.4) |
| Zurückgezogen | `withdrawn` | durch den Einreicher beendet: Angebot, Profilvorschlag, Verlängerung (4.2, 4.3) |
| Geplant | `planned` | Einsatz angelegt, Überlassung nicht begonnen (4.3) |
| Aktiv | `active` | läuft: Einsatz (4.3), Lieferant (4.6); auch Preisanlage und Verträge (4.8) |
| Unterbrochen | `interrupted` | dokumentierte Unterbrechung der Überlassung läuft (4.3) |
| Beendet | `completed` | Einsatz regulär zum geplanten Ende abgelaufen (4.3) |
| Vorzeitig beendet | `terminatedEarly` | Einsatz endet vor dem geplanten Ende (4.3) |
| Beantragt | `requested` | Verlängerung beantragt, nicht entschieden (4.3) |
| Wirksam | `effective` | Verlängerung vollzogen, `plannedEndDate` verschoben (4.3) |
| Erfasst | `recorded` | Stundenjournal in Erfassung, Zeitpositionen änderbar (4.4) |
| In Prüfung (Stundenjournal) | `inApproval` | mindestens ein Freigabeschritt offen (4.4) |
| Korrigiert | `corrected` | Stundenjournal durch eine genehmigte Korrekturfassung ersetzt (4.4) |
| Korrekturfassung | `correctionOf` | neues Stundenjournal, das ein genehmigtes ersetzt (3.8, 4.4) |
| Offen (Periode) | `open` | Abrechnungsperiode nimmt Zeiten und Aufstellungen auf (4.5) |
| Geschlossen (Periode) | `closed` | Abrechnungsperiode abgeschlossen (4.5) |
| Erstellt | `created` | Abrechnungsaufstellung erzeugt, nicht abgegeben (4.5) |
| In Prüfung (Aufstellung) | `inReview` | Abrechnungsaufstellung wird vor der Freigabe geprüft (4.5) |
| Freigegeben (Aufstellung) | `released` | Vier-Augen-Freigabe erfolgt, Aufstellung für beide Parteien sichtbar (4.5) |
| Beanstandet | `disputed` | Eine Partei widerspricht der Aufstellung (4.5) |
| Bestätigt | `confirmed` | Der Lieferant hat die Aufstellung als Rechnungsgrundlage bestätigt (4.5) |
| In Freigabe | `inRelease` | Überlassungsvertrag ist zur Freigabe durch beide Parteien gegeben (4.8) |
| Onboarding | `onboarding` | Lieferant angelegt, Voraussetzungen unvollständig (4.6) |
| Gesperrt | `blocked` | Teilnahme des Lieferanten ausgesetzt (4.6) |
| Inaktiv | `inactive` | Beauftragung des Lieferanten beendet (4.6); auch Kandidat (3.6) |
| Gekündigt | `terminated` | Vertrag vorzeitig beendet (4.8) |
| Höchstüberlassungsprüfung | `maxDurationCheck` | Prüfung P1 (4.7, 5.1) |
| Unterbrechungsprüfung | `interruptionResetCheck` | Prüfung P2 (4.7, 5.1) |
| Equal-Pay-Fristprüfung | `equalPayDeadlineCheck` | Prüfung P3 (4.7, 5.2) |
| Vergleichsentgeltprüfung | `comparableWageCheck` | Prüfung P4 (4.7, 5.2) |
| Branchenzuschlagsprüfung | `industryPremiumCheck` | Prüfung P5 (4.7, 5.2) |
| Drehtürprüfung | `revolvingDoorCheck` | Prüfung P6 (4.7, 5.3) |
| Arbeitskampfprüfung | `industrialActionCheck` | Prüfung P7 (4.7, 5.3) |
| Konkretisierungsprüfung | `concretizationCheck` | Prüfung P8 (4.7, 5.3) |
| Erlaubnisprüfung | `permitValidityCheck` | Prüfung P9 (4.7, 5.4) |
| Nachweisprüfung | `mandatoryDocumentCheck` | Prüfung P10 (4.7, 5.4) |
| Arbeitsverhältnisprüfung | `employmentRelationshipCheck` | Prüfung P11 (4.7, 5.3) |
| Stichtag | `evaluationDate` | der eine Tag, auf den eine Prüfung rechnet; nie „heute" (5.0) |
| Prüfzeitraum | `evaluationPeriod` | Zeitraum, für dessen **jeden** Tag eine Prüfbedingung erfüllt sein muss (5.0) |
| Überlassungstag | `assignmentDay` | Kalendertag, an dem mindestens ein Einsatz derselben Person bei demselben Kunden überlassen ist; überlappende Einsätze ergeben einen Tag (5.0) |
| Tatsächlicher Überlassungstag | `realizedAssignmentDay` | Überlassungstag aus einem begonnenen Einsatz, ohne Tage einer Unterbrechung (5.0) |
| Vorgesehener Überlassungstag | `plannedAssignmentDay` | Überlassungstag aus einem geplanten oder noch nicht erbrachten Zeitraum (5.0) |
| Lückentag | `gapDay` | Kalendertag innerhalb einer Kette ohne Überlassung; verbraucht Kalenderzeit, aber kein Fristbudget (5.0, 5.1.3) |
| Überlassungskette | `assignmentChain` | Folge aller Überlassungstage einer Person bei einem Kunden ohne Lücke von mehr als drei Monaten; gemeinsame Rechengrundlage von 5.1 und 5.2 |
| Kettenbeginn | `chainStartDate` | erster Überlassungstag der Kette (5.0) |
| Tagebudget Höchstüberlassung | `maxDurationDays` | Zahl der Kalendertage, die die Monatsgrenze ab `chainStartDate` ergibt (5.1.3) |
| Fristende Höchstüberlassung | `maxDurationEndDate` | letzter zulässiger Überlassungstag der Kette (3.7, 5.1.3) |
| Fristbudget Equal Pay | `equalPayDeadlineDays` | Zahl der Kalendertage, die die Equal-Pay-Frist ab `chainStartDate` ergibt (5.2.3) |
| Equal-Pay-Fälligkeit | `equalPayDueDate` | **erster** Tag, für den Equal Pay geschuldet ist (3.7, 5.2.3) |
| Zählwirksame Unterbrechung | `countsAsReset` | Unterbrechung von **mehr als** drei Monaten; setzt die Zählung zurück (3.7, 5.1.4) |
| Drei-Monats-Grenze | `dreiMonatsEnde` | Vortag des entsprechenden Tages im dritten Folgemonat ab Lückenbeginn; exakt drei Monate setzen **nicht** zurück (5.1.4) |
| Arbeitskampfanzeige | `industrialActionNotice` | Meldung des Entleihers über einen Arbeitskampf am Standort; **Kapitel 3 führt dafür kein Feld** (5.3.2, offene Frage 30) |
| Zusicherung bei Arbeitskampf | `industrialActionAssurance` | Erklärung des Entleihers nach § 11 Abs. 5 Satz 2 AÜG, dass keine Tätigkeiten Arbeitskampfbetroffener übernommen werden (5.3.2) |
| Kennzeichnung | `designationAsTemporaryWork` | ausdrückliche Bezeichnung der Überlassung im Vertrag; Kriterium K1 in 5.3.3 |
| Konkretisierung | `concretization` | Benennung der Person vor der Überlassung unter Bezugnahme auf den Vertrag; Kriterien K2 bis K5 in 5.3.3 |
| Nachweisfluss | `verificationFlow` | Lebenszyklus der Anerkennung eines Nachweises: `submitted` → `accepted` / `rejected` (5.4.3) |
| Vorlauffrist Nachweis | `documentExpiryNoticeDays` | gestufte Vorlaufwerte vor Ablauf eines Nachweises (5.0, 5.4.4) |
| Nächtlicher Lauf | `nightlyRuleRun` | täglicher Prüflauf für zeitabhängige Befunde; erzeugt nie einen Statuswechsel und nie eine Sperre (5.5.1) |
| Zeitplan des Laufs | `nightlyRunSchedule` | Fälligkeitszeit und Zeitzone, nach denen der nächtliche Lauf fällig wird (5.5.1) |
| Fälligkeitszeit | `nightlyRunTime` | Uhrzeit, zu der der Lauf eines Kalendertages fällig wird (5.5.1) |
| Zeitzone des Laufs | `nightlyRunTimeZone` | Zeitzone, in der Fälligkeitszeit und Stichtag gelesen werden (5.5.1) |
| Ausgefallener Lauf | `missedRun` | Kalendertag, dessen Lauf fällig war und nicht stattgefunden hat; wird nicht nachgeholt (5.5.1) |
| Warnschwelle ausgebliebener Läufe | `nightlyRunMissingWarningDays` | Zahl ausgefallener Tage, ab der der Ausfall eine Warnung ist und nicht nur eine Information (5.5.1) |
| Festwert des Regelwerks | — | Schwellen- und Vorlaufwert, der Systemverhalten beschreibt und deshalb in 5.0 steht, nicht in der Konfiguration |
| Gesetzliche Regelgrenze | — | Wert, der ohne Tarifzuordnung gilt: 18 Monate (5.1.2), 9 Monate bzw. bei fehlendem Verleihertarif der erste Überlassungstag (5.2.2) |

## 2. Rollen und Berechtigungen

Rollen beschreiben **Funktionen, nicht Personen**. Eine Person kann mehrere
Rollen tragen, aber nur innerhalb **einer** Organisation (Vendor Manager, Kunde oder
Lieferant). Eine Rolle, die über Organisationsgrenzen hinweg gilt, gibt es
nicht.

Die wirksame Berechtigung eines Benutzers ist die **Schnittmenge** aus drei
Angaben:

1. **Rolle** — was darf diese Funktion fachlich (Kapitel 2.2)?
2. **Mandantenzuordnung** — auf welche Organisation wirkt das Recht
   (Kapitel 2.3)?
3. **Zuständigkeit** — auf welche Objekte innerhalb dieser Organisation
   (Standort, Kostenstelle, Betreuungszuordnung)?

Fehlt eine der drei, besteht kein Zugriff. Rollen erben nicht voneinander: eine
„höhere" Rolle hat nicht automatisch die Rechte einer „niedrigeren".

> **Zwei Fragen, die dieses Kapitel trugen, sind entschieden.**
>
> - **Frage 4: kein eigener Zugang** für Leiharbeitnehmer. Erfasst wird im
>   Namen der überlassenen Person ([27]); die Spalte `AN` der
>   Berechtigungsmatrix trägt deshalb nur `L[4]` und bleibt für den Fall
>   stehen, dass die Frage je neu beantwortet wird. Keine andere Regel ist
>   nachzuziehen — das Kapitel war von Anfang an so gebaut.
> - **Frage 8: eine Instanz** für alle Kunden, getrennt über die
>   Mandantengrenze. Die Sichtbarkeitsregeln in 2.3 sind **fachlich**
>   formuliert und bleiben es: sie gelten auch dann, wenn ein einzelner Kunde
>   später in eine eigene Instanz gezogen wird. Die Betriebsform erfüllt dann
>   einzelne Regeln von selbst — als Anforderung entfallen sie nicht.

### 2.1 Rollenübersicht

#### MSP-Administrator (`operatorAdmin`)

**Zweck.** Verantwortet das System als Ganzes: Mandanten, Benutzer, Stammdaten
und Regelwerk. Die einzige Rolle mit Querschnittssicht über alle Kunden und
Lieferanten.

**Typische Aufgaben**

- Kunden, Lieferanten, Standorte und Kostenstellen anlegen und pflegen
- Benutzer, Rollen und Mandantenzuordnungen verwalten (Kapitel 3.11)
- Organisations- und Überlassungsverträge, Preisanlagen und Tarifzuordnungen
  hinterlegen (Kapitel 3.3)
- Lieferanten freischalten, sperren und entsperren (Kapitel 4.6)
- Schwellen, Fristen und Regelverhalten des AÜG-Regelwerks konfigurieren
  (Kapitel 5.5)
- Berechtigungsreview und Auswertung der Audit-Einträge (Kapitel 6.8)

**Abgrenzung.** Gegenüber dem MSP-Disponenten: der Administrator richtet ein
und konfiguriert, er führt das Tagesgeschäft nicht. Gegenüber allen
Kundenrollen: er ersetzt keine Kundenentscheidung — er kann weder genehmigen
noch Stundenjournale freigeben, auch nicht in Vertretung (Kapitel 2.4).
Fremderstellte Inhalte (Lieferantenangebote, Profilvorschläge) kann er sperren
oder stornieren, aber nicht inhaltlich ändern.

#### MSP-Disponent (`operatorCoordinator`)

**Zweck.** Operative Steuerung des Kernprozesses Bedarf → Ausschreibung →
Besetzung → Einsatz → Abrechnung für die ihm zugeordneten Kunden.

**Typische Aufgaben**

- Bedarfsanfragen prüfen, ggf. im Auftrag des Kunden anlegen (Kapitel 3.4)
- Ausschreibung an geeignete Lieferanten verteilen und steuern (Kapitel 3.5)
- Lieferantenangebote und Profilvorschläge sichten, dem Kunden pseudonymisiert
  vorlegen, Zu- und Absagen gegenüber dem Lieferanten führen (Kapitel 3.6)
- Einsätze anlegen, verlängern, beenden (Kapitel 3.7)
- Stundenjournale überwachen, Korrekturen mit Begründung erfassen (Kapitel 3.8)
- Abrechnungsaufstellungen erstellen, Beanstandungen klären (Kapitel 3.9)
- AÜG-Prüfergebnisse bearbeiten und eskalieren (Kapitel 5)

**Abgrenzung.** Gegenüber dem MSP-Administrator: keine Stammdaten-, Vertrags-
und Benutzerhoheit. Gegenüber dem Lieferanten: er bewertet und vermittelt
Angebote, erstellt aber keine eigenen Profilvorschläge. Gegenüber dem
Bedarfsträger: er führt den Prozess, trifft aber nicht die fachliche
Auswahlentscheidung.

#### Kunde: Bedarfsträger / Fachbereich (`demandOwner`)

**Zweck.** Meldet den Personalbedarf seines Fachbereichs und entscheidet
fachlich über die vorgeschlagenen Kandidaten.

**Typische Aufgaben**

- Bedarfsanfrage im Entwurf erstellen und zur Freigabe einreichen
- Anforderungsprofil, Einsatzort, Zeitraum und Qualifikationen beschreiben
- Vorgelegte Profile fachlich beurteilen, Interviews durchführen, zusagen oder
  ablehnen
- Einsätze seines Bereichs verfolgen, Verlängerung oder vorzeitige Beendigung
  beantragen
- Einsatzbezogene Nachweise einsehen (Unterweisung, Qualifikation)

**Abgrenzung.** Gegenüber dem Genehmiger: er beantragt, er genehmigt nicht —
weder Budget noch Zeiten, soweit Kapitel 4 die Freigabe dem Genehmiger
zuweist. Gegenüber Einkauf/Controlling: keine Sicht auf Konditionen und
Preisanlagen. Gegenüber dem MSP-Disponenten: keine Kommunikation mit dem
Lieferanten und keine Statusführung des Angebots.

#### Kunde: Genehmiger (`approver`)

**Zweck.** Trägt die Freigabeverantwortung auf Kundenseite — Budget- und
Zeitfreigaben.

**Typische Aufgaben**

- Bedarfsanfragen freigeben oder ablehnen (Kapitel 4.1)
- Verlängerung und vorzeitige Beendigung von Einsätzen genehmigen
  (Kapitel 4.3)
- Stundenjournale genehmigen oder ablehnen, soweit `timesheetApprovalConfig`
  des Kunden (3.1) ihm eine Stufe zuweist (4.4)
- Kostenwirkung des zu genehmigenden Vorgangs beurteilen

**Abgrenzung.** Gegenüber dem Bedarfsträger: er beschreibt keinen Bedarf und
trifft keine fachliche Kandidatenauswahl; wer beantragt, genehmigt nicht
(Vier-Augen-Prinzip, Kapitel 2.4). Gegenüber Einkauf/Controlling: er entscheidet
den Einzelfall, nicht den Rahmen. Gegenüber dem Vendor Manager: seine Entscheidung
ist nicht delegierbar an den MSP — unentschiedene Vorgänge werden eskaliert,
nicht übernommen.

#### Kunde: Einkauf / Controlling (`procurementController`)

**Zweck.** Verantwortet den kaufmännischen Rahmen und die Nachvollziehbarkeit
des Volumens auf Kundenseite.

**Typische Aufgaben**

- Organisationsvertrag, Überlassungsverträge, Preisanlage und Konditionen des
  eigenen Kunden einsehen
- Kostenstellen und Standorte des eigenen Kunden pflegen
- Abrechnungsaufstellungen prüfen und beanstanden (Kapitel 4.5)
- Volumen, Laufzeiten und Kennzahlen des eigenen Kunden auswerten
- Gültigkeitsstatus der AÜG-Erlaubnis der beauftragten Lieferanten verfolgen
  (Kapitel 5.4)

**Abgrenzung.** Gegenüber dem Genehmiger: keine Einzelfallfreigabe von Bedarfen
und Zeiten. Gegenüber dem Bedarfsträger: keine Sicht auf Kandidatendaten.
Gegenüber dem MSP-Administrator: er pflegt keine systemweiten Stammdaten, nur
die seines eigenen Kunden.

#### Lieferant: Disponent (`supplierCoordinator`)

**Zweck.** Bearbeitet die Anfragen, zu denen der eigene Lieferant eingeladen
ist, und stellt Personal.

**Typische Aufgaben**

- Eingeladene Bedarfsanfragen sichten und bewerten
- Angebot abgeben, ändern bis zur Sichtung, zurückziehen
- Kandidaten und Profilvorschläge einstellen und pflegen (Kapitel 3.6)
- Eigene Einsätze verfolgen, Beendigung durch den Lieferanten anzeigen
- Stundenjournale erfassen oder im Namen des Leiharbeitnehmers einreichen,
  da dieser keinen eigenen Zugang hat (Frage 4)
- Eigene Gutschriften prüfen, bestätigen oder beanstanden (3.9, 4.5)
- Nachweise zu Kandidaten und Einsätzen hochladen

**Abgrenzung.** Gegenüber dem Lieferantenadministrator: keine Benutzer- und
Stammdatenhoheit der eigenen Organisation, keine Pflege der AÜG-Erlaubnis.
Gegenüber anderen Lieferanten: keinerlei Einblick (Kapitel 2.3). Gegenüber dem
MSP-Disponenten: er bietet an, er entscheidet nicht über die Besetzung.

#### Lieferant: Administrator (`supplierAdmin`)

**Zweck.** Verantwortet die eigene Lieferantenorganisation im System:
Stammdaten, Nachweise, Benutzer.

**Typische Aufgaben**

- Eigene Stammdaten und Ansprechpartner pflegen
- AÜG-Erlaubnis und weitere Nachweise hochladen und aktuell halten
  (Kapitel 5.4)
- Benutzer und Rollen der eigenen Organisation verwalten, Vertretungen
  einrichten
- Eigene Angebote, Einsätze und Abrechnungsaufstellungen lesend überblicken

**Abgrenzung.** Gegenüber dem Lieferantendisponenten: keine operative
Bearbeitung von Anfragen, Angeboten und Kandidaten. Gegenüber dem
MSP-Administrator: Hoheit nur über die eigene Organisation; Freischaltung und
Entsperrung des Lieferanten bleiben beim Vendor Manager.

#### Leiharbeitnehmer (`temporaryWorker`) — *ohne eigenen Zugang (Frage 4)*

**Zweck.** Sieht die eigenen Einsatzdaten und erfasst — sofern ein Zugang
eingeräumt wird — die eigenen Zeiten.

**Typische Aufgaben** *(nur bei eigenem Zugang)*

- Eigenen Einsatz, Einsatzort und Zeitraum einsehen
- Eigene Zeiten erfassen und zur Genehmigung einreichen
- Eigene Nachweise und Unterweisungen einsehen
- Eigenes Profil einsehen

**Abgrenzung.** Keine Sicht auf andere Leiharbeitnehmer, auf Konditionen,
Preise, Kundendaten über den eigenen Einsatz hinaus oder auf Abrechnungsaufstellungen.
Diese Rolle ist nicht vertretbar (Kapitel 2.4). Ohne eigenen Zugang übernimmt
der Lieferantendisponent alle hier genannten Vorgänge in seinem Namen; die
übrigen Regeln dieses Kapitels bleiben unverändert.

### 2.2 Berechtigungsmatrix Rolle × Objekt × Operation

**Rollenkürzel**

| Kürzel | Rolle |
|---|---|
| MA | Vendor Manager / MSP-Administrator |
| MD | MSP-Disponent |
| KB | Kunde: Bedarfsträger / Fachbereich |
| KG | Kunde: Genehmiger |
| KE | Kunde: Einkauf / Controlling |
| LD | Lieferant: Disponent |
| LA | Lieferant: Administrator |
| AN | Leiharbeitnehmer — **ohne** eigenen Zugang (Frage 4) |

**Operationen:** `A` anlegen · `L` lesen · `Ä` ändern · `S` Status wechseln ·
`X` löschen · `–` kein Zugriff. `[n]` verweist auf die Fußnoten unter der
Tabelle.

**Lesart**

- Die Matrix nennt das **Maximum** je Rolle. Mandantengrenze (Kapitel 2.3) und
  Zuständigkeit gehen vor: ein Recht wirkt nur auf Objekte der eigenen
  Organisation bzw. des betreuten Kunden.
- `L` heißt nicht „alle Felder". Feldeinschränkungen stehen in den Fußnoten;
  die Datenminimierung bei Kandidatendaten regelt Kapitel 6.4.
- `S` meint nur die Übergänge, die **Kapitel 4** der Rolle zuweist. Die Matrix
  sagt, *wer überhaupt*; Kapitel 4 sagt, *welchen Übergang wann*.
- `X` ist im Regelfall Deaktivierung oder Stornierung, nicht physische
  Löschung. Physisches Löschen folgt ausschließlich dem Löschkonzept
  (Kapitel 6.6).
- Die Matrix bleibt auf der Objektgranularität von Kapitel 3. Mit der
  Ausarbeitung von Kapitel 3 sind die Zeilen zu 3.2 (AÜG-Erlaubnis), 3.3
  (Verträge, Preisanlage, Tarifzuordnung), 3.6 (Personenidentität), 3.8
  (Stundenjournal, Zeitposition) und 3.11 (Vertretung) verfeinert worden; die
  dort getroffenen Entscheidungen bleiben unverändert.
- **Unterobjekte teilen die Zeile ihres Hauptobjekts**, wo Kapitel 3 das
  ausdrücklich sagt: Angebotsposition zum Lieferantenangebot, Verlängerung und
  Unterbrechung zum Einsatz, Freigabeschritt zum Stundenjournal,
  Aufstellungsposition zur Abrechnungsaufstellung, Preisposition zur
  Preisanlage.

| Objekt (Kap.) | MA | MD | KB | KG | KE | LD | LA | AN |
|---|---|---|---|---|---|---|---|---|
| Kunde / Entleiher (3.1) | A L Ä S X | L Ä[1] | L[2] | L[2] | L[2] Ä[1] | L[3] | L[3] | L[4] |
| Standort (3.1) | A L Ä S X | L Ä[1] | L[2] | L[2] | A[2] L[2] Ä[2] | L[3] | L[3] | L[4] |
| Kostenstelle (3.1) | A L Ä X | L | L[2] | L[2] | A[2] L[2] Ä[2] X[2] | – | – | – |
| Lieferant / Verleiher (3.2) | A L Ä S X | L Ä[1] S[5] | L[6] | – | L[6] | L[7] | L[7] Ä[7] | – |
| AÜG-Erlaubnis (3.2) | A L Ä S X | L S[34] | – | – | L[36] | L[7] | A[7] L[7] Ä[37] S[20] | – |
| Organisationsvertrag (3.3) | A L Ä S X | L | – | – | L[2] | L[40] | L[40] | – |
| Überlassungsvertrag (3.3) | A L Ä S X | L | – | – | L[2] S[49] | L[49] S[49] | L[49] S[49] | – |
| Preisanlage, Preisposition (3.3) | A L Ä S X | L | – | L[8] | L[2] L[48] | L[48] | L[48] | – |
| Tarifzuordnung (3.3) | A L Ä S X | L | – | – | L[2] | L[7] | L[7] | – |
| Vergleichsentgelt (3.3) | A L Ä X | L | – | L[8] | A[2] L[2] Ä[2] X[2] | – | – | – |
| Bedarfsanfrage (3.4) | A L Ä S X | A[10] L Ä S | A L[2] Ä[11] S[12] | L[2] S[13] | L[2] | L[14] | – | – |
| Ausschreibung, Einladung (3.5) | A L Ä S X | A L Ä S | L[15] | – | L[15] | L[16] S[46] | – | – |
| Lieferantenangebot, Angebotsposition (3.5) | L S X | L S[17] | L[18] | – | L[2] | A L[7] Ä[19] S[20] X[21] | L[7] | – |
| Kandidat / Profilvorschlag (3.6) | L S X | L Ä[22] S[17] | L[23] S[24] | – | – | A L[7] Ä[7] S[20] X[21] | L[7] | L[4] |
| Personenidentität (3.6) | A L Ä X | A L Ä[43] | – | – | – | – | – | – |
| Einsatz, Verlängerung, Unterbrechung (3.7) | A L Ä S X | A L Ä S | L[2] S[25] | L[2] S[26] | L[2] | L[7] S[25] | L[7] | L[4] |
| Stundenjournal, Freigabeschritt (3.8) | A L Ä S X | A[27] L Ä[28] S | L[2] S[29] | L[2] S[29] | L[2] | A[27] L[7] Ä[28] S[20] | L[7] | A[4] L[4] Ä[4] S[4] |
| Zeitposition (3.8) | A L Ä X[44] | A[27] L Ä[28] | L[2] | L[2] | L[2] | A[27] L[7] Ä[28] | L[7] | A[4] L[4] Ä[4] |
| Zuschlagsart (Katalog, 3.8) | A L Ä X | L | – | – | L[2] | L[9] | – | – |
| Abrechnungsaufstellung, Aufstellungsposition (3.9) | A L Ä S X | A L S[30] | – | – | L[2] S[31] | L[7] S[32] | L[7] | – |
| Abrechnungsperiode (3.9) | A L Ä S X | L S[33] | – | – | L[2] | L[7] | L[7] | – |
| Dokument / Nachweis (3.10) | A L Ä S X | L S[34] | L[35] | – | L[36] | A L[7] Ä[37] | A L[7] Ä[37] X[37] | L[4] |
| Benutzer, Rollenzuweisung, Mandantenzuordnung, Zuständigkeit (3.11) | A L Ä S X | L[38] | – | – | L[2] | – | A[7] L[7] Ä[7] S[7] X[7] | – |
| Vertretung (3.11) | A L Ä X | L[38] | A[45] L[45] X[45] | A[45] L[45] X[45] | A[45] L[45] X[45] | A[45] L[45] X[45] | A[7] L[7] Ä[7] X[7] | – |
| Audit-Eintrag (3.12) | L | L[39] | – | – | L[39] | – | L[39] | – |
| Benachrichtigung (3.14) | L | L[47] | L[47] | L[47] | L[47] | L[47] | L[47] | L[4] |

**Fußnoten**

| # | Einschränkung |
|---|---|
| [1] | Nur Felder ohne kaufmännische Wirkung (Ansprechpartner, Anschrift, Beschreibung); Konditionen gehören zu 3.3. |
| [2] | Nur die eigene Organisation bzw. der eigene Kunde (Mandantengrenze, Kapitel 2.3). |
| [3] | Nur Kunden und Standorte, für die eine eigene Beauftragung besteht, und nur im Umfang, den Kapitel 2.3 zulässt. |
| [4] | Nur bei eigenem Zugang für Leiharbeitnehmer und nur die eigenen Daten bzw. der eigene Einsatz. **Frage 4 ist entschieden: es gibt keinen** — die Spalte `AN` ist damit ohne Wirkung und bleibt nur stehen, falls die Frage je neu beantwortet wird. |
| [5] | Sperren ja, Entsperren nein; Entsperrung und Reaktivierung nur durch MA (Vier-Augen-Prinzip, Kapitel 2.4). |
| [6] | Nur Lieferanten mit Beauftragung für den eigenen Kunden. Die Lieferantenidentität wird dem Kunden angezeigt (Frage 11). |
| [7] | Nur die eigene Lieferantenorganisation. |
| [8] | Nur die Kostenwirkung des zu genehmigenden Vorgangs, nicht die Preisanlage insgesamt. Nach der Entscheidung zu *Frage 37* ist das im Regelfall **nichts**: der Satz steht vertraglich fest; zu zeigen ist ihm die **Abweichung** im Einzelfall (*Frage 17*). |
| [9] | Nur die eigenen Konditionen, nie die eines anderen Lieferanten (Kapitel 2.3). |
| [10] | Anlegen im Auftrag des Kunden, mit Kennzeichnung des Auftraggebers. |
| [11] | Nur eigene Anfragen bzw. Anfragen des eigenen Fachbereichs und nur im Status Entwurf. |
| [12] | Einreichen zur Freigabe und Stornieren; die Freigabe selbst erfolgt durch KG. |
| [13] | Freigeben oder ablehnen. |
| [14] | Nur Anfragen mit eigener Einladung, ohne Kostenstelle, ohne interne Vermerke und ohne Angebote anderer Lieferanten (Kapitel 2.3). |
| [15] | Nur Stand und Fortschritt zur eigenen Anfrage; die Lieferantenidentität wird angezeigt (Frage 11). Verdeckt bleibt die **Einladungsliste** — wie viele und welche Lieferanten eingeladen wurden, zeigt 2.3 keiner Seite. |
| [16] | Nur die eigene Einladung. |
| [17] | Annehmen, ablehnen oder zur Auswahl an den Kunden weiterleiten. |
| [18] | Fachliche Inhalte des Angebots; Preisbestandteile nur, soweit Kapitel 2.3 und 6.4 es zulassen. |
| [19] | Nur solange das eigene Angebot eingereicht und noch nicht gesichtet ist. |
| [20] | Einreichen und Zurückziehen des eigenen Vorgangs. |
| [21] | Nur im Status Entwurf. |
| [22] | Nur Pseudonymisierung und Freigabe der Sichtbarkeit (Kapitel 6.4), nicht die fachlichen Angaben des Lieferanten. |
| [23] | Im Umfang der Datenminimierung (Kapitel 6.4): pseudonymisiertes Profil, Klardaten erst nach Zusage. |
| [24] | Fachliche Auswahlentscheidung (Interview, Zusage, Ablehnung); die Statusführung gegenüber dem Lieferanten übernimmt MD. |
| [25] | Antrag auf Verlängerung oder vorzeitige Beendigung; wirksam wird der Übergang durch MD (Kapitel 4.3). |
| [26] | Genehmigung von Verlängerung und vorzeitiger Beendigung, soweit Kapitel 4.3 sie der Kundenseite zuweist. |
| [27] | Erfassung im Namen des Leiharbeitnehmers; er hat keinen eigenen Zugang (Frage 4). |
| [28] | Korrektur nur mit Begründung und Protokolleintrag (Kapitel 3.12); genehmigte Zeiten nur über eine Korrekturfassung (Kapitel 4.4). |
| [29] | Genehmigen oder ablehnen, und nur die Stufe, die `timesheetApprovalConfig` (3.1) dieser Rolle zuweist. Anzahl und Reihenfolge der Stufen sind Konfiguration je Kunde (4.4); wer das Journal erfasst oder eingereicht hat, entscheidet keine Stufe (2.4, Regel 5). |
| [30] | Freigabe nicht durch dieselbe Person, die die Abrechnungsaufstellung erstellt hat (Vier-Augen-Prinzip, Kapitel 2.4). |
| [31] | Beanstandung; die Statusführung der Aufstellung bleibt beim Vendor Manager. Eine **Bestätigung** hat der Kunde nicht: seine Prüfliste ist ein Vorlauf, keine Abnahme (4.5.2). |
| [32] | Bestätigen oder beanstanden. Der Lieferant legt keine Aufstellung an — seine **Rechnung** schreibt er selbst und außerhalb des Systems (1.2); deshalb trägt die Zeile kein `A`. |
| [33] | Öffnen und Schließen einer Abrechnungsperiode. |
| [34] | Nachweis anerkennen oder zurückweisen (Kapitel 5.4). |
| [35] | Nur einsatzbezogene Nachweise zum eigenen Kunden (z. B. Unterweisung, Qualifikation), keine Vertragsunterlagen des Lieferanten. |
| [36] | Nur Gültigkeitsstatus der AÜG-Erlaubnis der beauftragten Lieferanten, ohne Urkundeninhalte. |
| [37] | Nur solange der Nachweis nicht anerkannt ist. |
| [38] | Nur lesend, zur Zuordnung von Vorgängen; die Rollenvergabe bleibt bei MA bzw. LA. Die kundenseitige Benutzerverwaltung liegt beim Vendor Manager (Frage 12). |
| [39] | Nur Einträge zu Objekten der eigenen Organisation bzw. des betreuten Kunden. Audit-Einträge entstehen ausschließlich durch das System und sind für jede Rolle unveränderlich — deshalb trägt die Zeile kein `Ä` und kein `X`. |
| [40] | Nur der eigene Organisationsvertrag mit dem Vendor Manager; der eines anderen Mandanten ist nie sichtbar. Der **Gebührensatz** steht nur im Lieferantenvertrag und ist für Kundenrollen nicht sichtbar (3.3). Für KG entfällt die Zeile, weil [8] ausdrücklich nur die Kostenwirkung des Einzelvorgangs meint. |
| [41] | **Gegenstandslos (02.12.2026).** Hier stand: „Nur die Kundenpreisliste des eigenen Kunden (Vendor Manager ↔ Kunde). Die Einkaufskonditionen des Vendor Managers gegenüber Lieferanten sind für Kundenrollen nicht sichtbar.“ Es gibt keine zwei Preisseiten (1.2); an die Stelle tritt [48]. Die Nummer bleibt, damit ältere Verweise nicht ins Leere zeigen. |
| [42] | **Gegenstandslos (02.12.2026).** Hier stand: „Nur die eigene Einkaufspreisliste (Vendor Manager ↔ eigener Lieferant); die Kundenpreisliste ist nie sichtbar.“ Siehe [41] und [48]. |
| [43] | Zusammenführen und Trennen von Kandidatensätzen derselben Person. Das Objekt ist ausschließlich beim Vendor Manager geführt; Kunden und Lieferanten sehen es und seine Existenz nicht (Kapitel 2.3, Regel 4). Dass es geführt wird, ist entschieden; der Merkmalssatz ist in 3.6 abschließend festgelegt. |
| [44] | Die Zeitposition trägt keinen eigenen Status; genehmigt wird das Stundenjournal (Kapitel 4.4). `X` meint das Entfernen einer Position vor der Einreichung; Korrekturen genehmigter Zeiten laufen über eine Korrekturfassung ([28]). |
| [45] | Nur die eigene Vertretung für eine eigene Rollenzuweisung bei geplanter Abwesenheit (Kapitel 2.4, Regel 7). Unvorhergesehene Abwesenheit richtet der Administrator der eigenen Organisation ein (LA bzw. kundenseitig der Vendor Manager, Frage 12). Keine Rechteerweiterung, keine Ketten; `Ä` fehlt, weil eine laufende Vertretung beendet (`X`) und neu angelegt wird. Für AN entfällt die Zeile: die Rolle ist nicht vertretbar (Kapitel 2.4, Regel 8). |
| [46] | Nur die Absage der **eigenen** Einladung (`declined` mit `declineReason`, Kapitel 4.2.1), analog [20]. Keine weitere Statusführung: Annahme, Fristverlängerung und der Fortschritt der Ausschreibung bleiben beim Vendor Manager. Entscheidung zu *offener Frage 23*. |
| [48] | Die Preisanlage eines Kunden ist für **beide** Parteien sichtbar: für die Kundenrollen des Kunden und für die Lieferantenrollen jedes Lieferanten mit **aktivem Überlassungsvertrag** bei diesem Kunden — und dort nur die Positionen, die für die eigenen Einsätze gelten können. Es gibt nur **einen** Satz je Qualifikation (3.3): der Verleiher stellt ihn in Rechnung, der Entleiher zahlt ihn, keiner von beiden darf ihn erst auf der Rechnung erfahren. Preisanlagen **anderer** Kunden bleiben unsichtbar (2.3). Ersetzt [41] und [42]. |
| [49] | Der Überlassungsvertrag ist der Vertrag der **beiden Parteien**, nicht der des Vendor Managers: `KE` und `LD`/`LA` lesen jeder den eigenen Vertrag (nie den eines anderen Mandanten) und tragen die **eigene Freigabe** — den einen Statuswechsel, den 4.8 ihnen zuweist. Anlegen, ändern und kündigen bleibt beim Vendor Manager (`MA`), weil er das Verfahren organisiert und die Preisanlage führt. |
| [47] | Nur Benachrichtigungen, die an eine Rollenzuweisung des Zugreifenden gerichtet sind (Rolle **und** Mandant, Kapitel 3.14). Eine Benachrichtigung trägt keine eigene Entscheidung; sie wird gelesen und sonst nichts — deshalb trägt die Zeile kein `A`, kein `Ä`, kein `S` und kein `X`, auch nicht für MA. Für MA entfällt die Fußnote: er sieht das Benachrichtigungsaufkommen des Betriebs, wie er das Protokoll sieht ([39]). |

### 2.3 Sichtbarkeitsregeln

#### Grundsatz

Die Mandantengrenze geht dem Rollenrecht **vor**. Ein Recht aus Kapitel 2.2
wirkt nur auf Objekte der eigenen Organisation; der Vendor Manager ist die einzige
Ausnahme (siehe unten). Jede Liste, jede Suche, jeder Bericht, jede
Benachrichtigung und jeder Export unterliegt derselben Grenze — nicht nur die
Detailansicht.

Sichtbarkeit wird **positiv** festgelegt: sichtbar ist, was eine Regel
ausdrücklich erlaubt. Es gibt keine Sicht „aus Versehen", und das Fehlen einer
Regel bedeutet „nicht sichtbar".

#### Zwischen Lieferanten

Ein Lieferant sieht ausschließlich den eigenen Datenraum. Nicht sichtbar sind:

- **fremde Angebote** — Inhalt, Preise, Konditionen, Verfügbarkeiten, Zu- und
  Absagen anderer Lieferanten
- **fremde Kandidaten und Profile** — auch nicht pseudonymisiert oder
  aggregiert
- **die Teilnehmerliste einer Ausschreibung** — wer sonst eingeladen wurde,
  wie viele eingeladen wurden, wie viele Angebote eingegangen sind
- **die eigene Platzierung** — kein Rang, kein Hinweis auf Preisniveau („Ihr
  Angebot liegt über dem Durchschnitt"), keine Ablehnungsbegründung, die auf
  ein fremdes Angebot Bezug nimmt
- **Abrechnungs- und Volumendaten anderer Lieferanten**, auch nicht in
  Kennzahlen des Kunden

Daraus folgen Regeln, die über die reine Objektsichtbarkeit hinausgehen:

1. **Keine Rückschlüsse über Aggregate.** Kennzahlen und Auswertungen für einen
   Lieferanten enthalten nur eigene Werte. Ein Vergleichswert über alle
   Lieferanten ist auch dann unzulässig, wenn er aggregiert ist, solange sich
   daraus bei kleiner Lieferantenzahl ein Einzelwert ableiten lässt.
2. **Keine Rückschlüsse über Benachrichtigungen.** Nachrichten an Lieferanten
   enthalten keine Fremddaten und werden einzeln adressiert; mehrere
   Lieferanten stehen nie gemeinsam im Adressfeld einer Nachricht.
3. **Keine Rückschlüsse über Statusverläufe.** Dass eine Anfrage besetzt wurde,
   darf dem nicht ausgewählten Lieferanten mitgeteilt werden — nicht aber,
   durch wen, mit welchem Kandidaten und zu welchem Preis.
4. **Doppelvorschläge bleiben verdeckt.** Schlagen zwei Lieferanten denselben
   Kandidaten vor, erfährt keiner der beiden davon. Der Konflikt wird nur beim
   Vendor Manager sichtbar und dort entschieden. Dasselbe gilt für die Zählung der
   Höchstüberlassungsdauer über Lieferanten hinweg (Kapitel 5.1): sie findet
   beim Vendor Manager statt, und der Lieferant erfährt das Ergebnis nur als
   Information oder Sperre zum eigenen Vorgang — ohne die Einsatzhistorie bei
   anderen Lieferanten.

#### Zwischen Kunden eines MSP

Ein Kunde sieht ausschließlich seine eigene Organisation. Nicht sichtbar sind
Bedarfe, Ausschreibungen, Kandidaten, Einsätze, Stundenjournale,
Abrechnungsaufstellungen, Konditionen, Preisanlagen und Kennzahlen anderer
Kunden — einschließlich der
Information, **dass** ein anderer Kunde existiert, soweit sie nicht ohnehin
bekannt ist.

1. Kundenübergreifende Vergleichs- oder Benchmarkauswertungen sind im
   Prototyp **nicht vorgesehen**. Wird so etwas später gewünscht, ist es eine
   eigene fachliche und datenschutzrechtliche Entscheidung und keine
   Erweiterung dieses Kapitels.
2. Lieferantenstammdaten und Nachweise werden beim Vendor Manager **einmal**
   geführt; ein Kunde sieht daran nur, was seine eigene Beauftragung betrifft
   (Fußnoten [3] und [6] in Kapitel 2.2), nie die Beauftragung eines anderen
   Kunden.
3. Teilt ein Leiharbeitnehmer Einsätze bei mehreren Kunden, sieht jeder Kunde
   nur den eigenen Einsatz. Der Fristenstand aus Kapitel 5.1 und 5.2 wird dem
   Kunden als Ergebnis mitgeteilt, nicht als Historie bei anderen Kunden.
4. Ein kundenseitiger Benutzer, der für mehrere Standorte oder Kostenstellen
   zuständig ist, bleibt innerhalb seiner Kundenorganisation. Eine
   Mandantenzuordnung über Kundengrenzen hinweg ist für Kundenrollen
   ausgeschlossen.

#### Vendor Manager: Querschnittssicht

Der Vendor Manager sieht alle Mandanten — das ist der Zweck des MSP-Modells und
keine Lücke. Er ist dabei an drei Bedingungen gebunden:

1. **Zweckbindung.** Zugriff nur zur Steuerung des beauftragten Prozesses.
2. **Betreuungszuordnung.** MSP-Benutzer können auf eine Teilmenge der Kunden
   eingeschränkt werden; die Querschnittssicht ist nicht automatisch jedem
   MSP-Benutzer zu geben.
3. **Protokollierung.** Lesende Zugriffe über Mandantengrenzen hinweg werden
   als Audit-Eintrag erfasst (Kapitel 3.12) und sind Gegenstand des
   Berechtigungsreviews (Kapitel 6.8).

#### Leiharbeitnehmer

Auch ohne eigenen Zugang (Frage 4)
gilt: ein Leiharbeitnehmer sieht nur die eigenen Daten — eigenen Einsatz,
eigene Zeiten, eigene Nachweise, eigenes Profil. Nie sichtbar sind andere
Leiharbeitnehmer, Konditionen, Preise, Abrechnungsaufstellungen und Kundendaten über
den eigenen Einsatz hinaus. Ohne eigenen Zugang entfällt die Regel nicht, sie
betrifft dann die Auskunft an den Leiharbeitnehmer über andere Wege
(Kapitel 6.7).

#### Unabhängigkeit von der Betriebsform

Die Regeln dieses Abschnitts sind fachliche Anforderungen an die
Sichtbarkeit, nicht an die Betriebsform. Sie gelten gleichermaßen, wenn alle
Kunden eines MSP in einer gemeinsamen Instanz betrieben werden und wenn jeder
Kunde eine eigene Instanz erhält (Frage 8: eine Instanz). Im Fall getrennter
Instanzen sind die Regeln zwischen Kunden technisch bereits erfüllt; die Regeln
zwischen Lieferanten, die Querschnittssicht des Vendor Managers und die
AÜG-Zählung über Kunden hinweg (Kapitel 5.1) bleiben aber auch dann zu lösen —
dann als Frage der Zusammenführung über Instanzgrenzen. Keine Regel dieses
Abschnitts darf mit „das trennt schon der Betrieb" begründet werden.

### 2.4 Vertretungs- und Eskalationsregeln

#### Vertretung

Eine **Vertretung** überträgt die Rechte einer Rollenzuweisung befristet auf
eine andere Person. Sie löst Abwesenheit, nicht fehlende Zuständigkeit.

1. **Befristet und personenbezogen.** Jede Vertretung nennt die vertretene
   Rollenzuweisung, die vertretende Person und einen Vertretungszeitraum mit
   Beginn und Ende. Unbefristete Vertretungen gibt es nicht.
2. **Keine Rechteerweiterung.** Der Vertreter erhält genau die Rechte der
   vertretenen Rollenzuweisung, begrenzt auf deren Mandanten und
   Zuständigkeit — nie mehr, auch nicht in Verbindung mit den eigenen Rollen.
3. **Nur innerhalb einer Organisation.** Kein Vertreter über Kunden-,
   Lieferanten- oder Organisationsgrenzen hinweg. Insbesondere vertritt der
   Vendor Manager keine Kundenentscheidung: eine liegengebliebene Freigabe wird
   eskaliert, nicht übernommen.
4. **Keine Vertretungsketten.** Ein Vertreter kann keinen Untervertreter
   bestimmen.
5. **Vier-Augen-Prinzip bleibt.** Wer einen Vorgang erstellt hat, darf ihn auch
   als Vertreter nicht freigeben. Das betrifft insbesondere Abrechnungsaufstellungen
   (Fußnote [30] in Kapitel 2.2) und die Entsperrung eines Lieferanten
   (Fußnote [5]).
6. **Sichtbarer Vertretungsvermerk.** Jede Handlung in Vertretung trägt die
   handelnde Person **und** die vertretene Rollenzuweisung und wird als
   Audit-Eintrag protokolliert (Kapitel 3.12). Die fachliche Verantwortung
   bleibt bei der vertretenen Funktion.
7. **Einrichtung.** Geplante Abwesenheit richtet der Rolleninhaber selbst ein;
   unvorhergesehene Abwesenheit der Administrator der eigenen Organisation
   (LA für Lieferanten, kundenseitig derzeit der Vendor Manager — **offene
   Frage 12**). Beide Wege werden protokolliert.
8. **Nicht vertretbar.** Die Übersteuerung einer AÜG-Sperre (Kapitel 5.5,
   **offene Frage 10**) und die Rolle des Leiharbeitnehmers (personenbezogene
   Erfassung; ein eigener Zugang bestand nie, Frage 4 ist entschieden).
9. **Ende.** Mit Ablauf des Vertretungszeitraums enden die Rechte sofort.
   Begonnene, nicht abgeschlossene Vorgänge fallen an die vertretene Funktion
   zurück; der Vertreter verliert den Zugriff darauf.

#### Eskalation

Eine **Eskalation** adressiert einen Vorgang, der liegen bleibt oder blockiert
ist, an eine weitere Stelle. Sie ändert ihn nicht.

1. **Keine Genehmigungsfiktion.** Fristablauf genehmigt, verlängert oder
   besetzt nichts. Ein nicht genehmigtes Stundenjournal bleibt nicht genehmigt
   und kann die Abrechnung blockieren; eine AÜG-Sperre hebt sich nicht durch
   Zeitablauf auf. Eskalation erzeugt Aufmerksamkeit, nie einen Statuswechsel.
2. **Stufenfolge.** Zuerst Erinnerung an die zuständige Rolle, dann an deren
   Vertretung, dann an die nächste Rolle derselben Organisation, erst zuletzt
   an den Vendor Manager. Die Organisationsgrenze wird nur in der letzten Stufe
   überschritten — und auch dann erhält der Vendor Manager die Information, nicht
   die Entscheidungsbefugnis. Die **Vertretung** ist dabei keine eigene Stufe
   (Regel 6): sie trägt die Rechte der vertretenen Rollenzuweisung und erhält
   deren Nachricht, sobald es eine gibt.
3. **Sichtbarkeit gilt auch für Eskalationen.** Eine Eskalationsnachricht
   enthält nur Daten, die der Empfänger nach Kapitel 2.3 sehen darf. Die
   Eskalation eines Lieferantenvorgangs an den Vendor Manager offenbart dem
   Lieferanten nichts über andere Lieferanten.
4. **Protokollpflicht.** Jede Stufe wird als Audit-Eintrag erfasst
   (Kapitel 3.12), mit Anlass, Adressat und Zeitpunkt.
5. **Fristwerte.** Die Zahlenwerte der Eskalationsfristen sind je Kunde
   konfigurierbar (Pflege durch den Vendor Manager). Die Vorbelegungen werden in
   Kapitel 4 für die Prozessfristen und in Kapitel 5 für die AÜG-Fristen
   festgelegt, nicht hier.
6. **Stufenabstand.** Die **erste** Stufe entsteht mit dem Befund. Jede
   weitere folgt, wenn seit dem Befund ein **Stufenabstand** verstrichen ist.
   Er gilt **je Anlass** — eine Rückmeldung zu einem Profil drängt anders als
   die Prüfung einer Abrechnungsaufstellung — und ist wie jeder Fristwert je Kunde
   konfigurierbar (Regel 5); die Vorbelegungen stehen in 4.0. Die Stufen sind
   **kumulativ**: die höhere Stelle tritt hinzu, die zuständige bleibt
   adressiert, denn sie ist es, die entscheiden muss. Mehr Stufen als die
   Stufenfolge nennt, gibt es nicht — ist die letzte erreicht, bleibt es bei
   ihr. Für die Anlässe aus **Kapitel 5** gilt dieser Takt nicht: dort
   bestimmt die **Restzeit** die Stufe (5.4.4, 5.1.6, 5.0), und der nächtliche
   Lauf liest sie ab.

**Eskalationsanlässe**

| Anlass | Zuständig | Eskalation an | Verweis |
|---|---|---|---|
| Bedarfsanfrage liegt zur Freigabe und wird nicht entschieden | KG | Vertretung → KB → MD | 4.1 |
| Ausschreibung ohne Angebot bis zum Ende der Angebotsfrist | LD | Vertretung → LA → MD | 4.2 |
| Vorgelegtes Profil ohne Rückmeldung des Kunden | KB | Vertretung → KG → MD | 4.2 |
| Stundenjournal nicht eingereicht | LD (der Leiharbeitnehmer hat keinen Zugang, Frage 4) | LD → LA → MD | 4.4 |
| Stundenjournal nicht genehmigt vor Periodenschluss | die Rolle der **offenen** Stufe (3.1, 4.4) | Vertretung → KE → MD; bei einer Vendor-Manager-Stufe Vertretung → MA | 4.4, 3.9 |
| AÜG-Erlaubnis läuft ab oder Nachweis fehlt | LA | LD → MD → MA | 5.4 |
| Warnschwelle Höchstüberlassungsdauer erreicht | MD | MA, zusätzlich Information an KB | 5.1 |
| Equal-Pay-Frist erreicht, Vergleichsentgelt fehlt | MD | MA, zusätzlich Information an KE | 5.2 |
| Abrechnungsaufstellung beanstandet und nicht geklärt | MD | MA | 4.5 |
| AÜG-Sperre blockiert einen Vorgang | MD | MA | 5.5, offene Frage 10 |
| Nächtlicher Lauf ausgeblieben | MD | MA | 5.5.1 |

**Die Vertretung in der Spalte „Eskalation an".** Sie ist keine eigene Stufe
(Regel 6). Die Stufen der Benachrichtigung sind die Rollen dieser Spalte
**ohne** sie: „Vertretung → `KB` → `MD`" heißt Stufe 1 = die zuständige Rolle,
Stufe 2 = `KB`, Stufe 3 = `MD`. Eine Benachrichtigung ist an eine Rolle in
einer Organisation adressiert (3.14); „die Vertretung von `KG`" ist darin nicht
ausdrückbar — und nötig ist es auch nicht, weil die Vertretung die Nachricht
der Stufe erhält, die sie vertritt (3.14, „Zustellweg").

## 3. Objekte / Datenmodell

Dieses Kapitel beschreibt **fachliche Objekte, keine Tabellen**. Es nennt keine
Datentypen einer konkreten Datenbank, keine Schlüsselstrategie, keine Indizes
und keine Migrationen; das Schema entsteht erst mit der Umsetzung (Prisma auf
PostgreSQL, siehe CLAUDE.md). Die Angaben unter „Typ / Wertebereich" sind
fachliche Wertebereiche.

Die englischen Bezeichner sind im Glossar 1.5 gemappt. Die Objektgranularität
entspricht den Zeilen der Berechtigungsmatrix in Kapitel 2.2; wo dieses Kapitel
feiner ist, ist die Matrix mitgezogen worden (siehe Lesart in 2.2).

### 3.0 Konventionen für alle Objekte

Die folgenden Angaben gelten für **jedes** Objekt und werden in den einzelnen
Attributtabellen nicht wiederholt.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Technische Identität | `id` | undurchsichtiger Schlüssel | Pflicht | Form folgt der Umsetzung; nie fachlich interpretiert |
| Fachliche Kennung | `…Number` | Text, eindeutig je Mandant | Pflicht, wo in der Tabelle genannt | lesbare Nummer für Kommunikation und Belege |
| Mandant | `tenantId` | Verweis auf `tenant` (3.11) | Pflicht bei mandantengebundenen Objekten | trägt die Mandantengrenze aus Kapitel 2.3 |
| Angelegt am / von | `createdAt` / `createdBy` | Zeitpunkt / Verweis auf `user` | Pflicht | erzeugt zusätzlich einen Audit-Eintrag (3.12) |
| Geändert am / von | `updatedAt` / `updatedBy` | Zeitpunkt / Verweis auf `user` | Pflicht ab der ersten Änderung | |
| Deaktiviert am / von | `deactivatedAt` / `deactivatedBy` | Zeitpunkt / Verweis auf `user` | optional | fachliches „Löschen" (`X` in 2.2); physische Löschung nur über 6.6 |
| Status | `status` | Wertebereich des jeweiligen Statusmodells | Pflicht, wo ein Statusmodell existiert | Übergänge ausschließlich nach Kapitel 4 |

**Weitere Festlegungen**

1. **Geldbeträge** werden als Dezimalwert mit Währung geführt (`currency`,
   ISO 4217; im Prototyp `EUR`). Rundungs- und Nachkommaregeln gehören zu
   Kapitel 3.9 und sind dort für die Abrechnungsaufstellung entschieden
   (*Frage 53*).
2. **Gültigkeitszeiträume** werden als `validFrom` / `validTo` geführt, halb
   offen: `validTo` leer heißt unbefristet. Stammdaten werden nicht
   überschrieben, wenn sich der Wert mit Wirkung für die Zukunft ändert —
   dann entsteht ein neuer Zeitraum. Die Stichtagslogik dazu steht in 5.5.
3. **Abgeleitete Felder** (Fristenstände, Summen) sind Ergebnisse des
   Regelwerks aus Kapitel 5 bzw. der Zeitobjekte aus 3.8, keine Eingaben. Sie
   werden am Objekt geführt, damit Warnungen und Sperren nachvollziehbar
   bleiben, und sind in den Tabellen als *abgeleitet* gekennzeichnet.
4. **Anmeldedaten** (Passwörter, Hashes, Token, Zwei-Faktor-Geheimnisse) sind
   **nicht** Teil dieses Datenmodells und gehören auch nicht in Beispiel- oder
   Testdaten (CLAUDE.md, Regel 2). Das Authentifizierungsverfahren wird mit der
   Umsetzung festgelegt und ist nicht Teil dieses Kapitels.
5. **Zahlungsdaten** (Bankverbindungen, Mandate) sind im Prototyp nicht
   vorgesehen; Zahlungsabwicklung und Mahnwesen sind nach 1.4 nicht im Umfang.
6. **Keine Echtdaten.** Alle Beispiel- und Entwicklungsdaten sind synthetisch
   (CLAUDE.md, Regel 3).

> **Abhängigkeit von offenen Fragen.** Dieses Kapitel ist so formuliert, dass
> es beide Antworten auf die Fragen **4** (Zugang für Leiharbeitnehmer),
> **5** (Genehmigungsstufen), **6** (Gutschrift oder Rechnung), **7**
> (Schnittstellen), **8** (eine Instanz oder getrennte Instanzen), **11**
> (Lieferantenidentität gegenüber dem Kunden), **12** (kundenseitige
> Benutzerverwaltung), **13** (Doppelrolle Kunde/Lieferant) und **14**
> (Zuständigkeit auf Standort- und Kostenstellenebene) verträgt. Die
> betroffenen Stellen sind im Text mit *(offene Frage n)* gekennzeichnet. Eine
> Festlegung wird dort **nicht** vorweggenommen: die Felder sind so
> geschnitten, dass die jeweils nicht gewählte Antwort das Feld entfallen
> lässt, ohne dass ein anderes Objekt nachzuziehen ist.
>
> Allgemein gilt zu **Frage 7**: Die Objekte dieses Kapitels tragen jeweils ein
> optionales Feld `externalReference` (Text) für die Kennung desselben
> Sachverhalts in einem Fremdsystem. Es ist ohne Schnittstelle leer und ohne
> fachliche Wirkung; eine Schnittstellenbeschreibung ist es nicht. Zu
> **Frage 8** gilt: Die Objektbeschreibungen sind von der Betriebsform
> unabhängig. Bei getrennten Instanzen bleiben die mandantenübergreifenden
> Objekte (`workerIdentity` in 3.6, die Zählungen aus 5.1) als Anforderung
> bestehen — dann als Frage der Zusammenführung über Instanzgrenzen.

### 3.1 Kunde (Entleiher), Standort, Kostenstelle

#### Kunde (`customer`)

**Zweck.** Die Entleiher-Organisation, die den Vendor Manager beauftragt hat.
**Abgrenzung:** Der Kunde ist die Vertragspartei und der Datenraum; der
konkrete Einsatzort ist der Standort, die kaufmännische Zuordnung die
Kostenstelle. Rechtliche Fristen des AÜG, insbesondere die
Höchstüberlassungsdauer (5.1), zählen **je Kunde**, nicht je Standort und nicht
je Kostenstelle.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Kundennummer | `customerNumber` | Text, betreiberweit eindeutig | Pflicht | fachliche Identität |
| Firmenname | `legalName` | Text | Pflicht | |
| Rechtsform | `legalForm` | Katalogwert | optional | |
| Anschrift | `address` | strukturierte Anschrift | Pflicht | Sitz der Gesellschaft |
| Handelsregisternummer | `commercialRegisterNumber` | Text | optional | |
| Branche | `industrySector` | Katalogwert | optional | wirkt auf Branchenzuschläge (5.2) über das Zuschlagsschema der Tarifzuordnung (3.3) |
| Tarifbindung des Entleihers | `customerCollectiveAgreement` | Verweis auf `collectiveAgreementAssignment` (3.3) | optional | Grundlage für Equal Pay (5.2) |
| Konzernzugehörigkeit | `corporateGroup` | Text oder Verweis | optional | relevant für die Drehtürklausel (5.3) |
| Ansprechpartner | `contacts` | Liste (Name, Funktion, E-Mail, Telefon) | mindestens einer | personenbezogen |
| Prozessfristen | `processDeadlineConfig` | Satz von Fristwerten in Tagen | optional | Eskalationsfristen je Kunde (2.4, Regel 5); die Werte legt Kapitel 4 bzw. 5 fest, nicht dieses Kapitel |
| Freigabestufen der Zeiten | `timesheetApprovalConfig` | **geordnete** Liste von Stufen, je Stufe ein Rollenkürzel (2.1) | optional | wer das Stundenjournal in welcher Reihenfolge freigibt (4.4). Fehlt die Angabe, gilt die Vorbelegung aus 4.4: Kundenseite, dann Vendor Manager. Die Liste ist **Konfiguration, kein Code** — ein Kunde mit einer Stufe und ein Kunde mit drei Stufen ändern am Statusmodell nichts |
| Kundenseitige Freigabeform | `customerApprovalMode` | `inSystem`, `journalReceipt` | Pflicht | wie die **Kundenstufe** erfüllt wird (4.4, *Frage 47*). `inSystem`: eine Kundenrolle entscheidet im System. `journalReceipt`: der Kunde prüft die Stunden selbst und **sendet das Journal** — der Eingang **ist** die Freigabe, eine Unterschrift gibt es nicht. Vorbelegung `journalReceipt`: so arbeitet die Praxis |
| Gültigkeitszeitraum | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | Ende der Beauftragung |
| Fremdsystemkennung | `externalReference` | Text | optional | Kennung im Fremdsystem; im Prototyp keine Anbindung an ERP oder HR4YOU (Frage 7) |

**Mandant und Eigentümer.** Der Kunde **ist** ein Mandant: zu jedem `customer`
gehört genau ein `tenant` mit `tenantType = customer` (3.11). Pflegehoheit liegt
beim Vendor Manager (`MA`); der MSP-Disponent darf nur Felder ohne kaufmännische
Wirkung ändern (Fußnote [1] in 2.2), Einkauf/Controlling des Kunden nur lesen.

**Beziehungen.** 1 Kunde : n Standorte · 1 Kunde : n Kostenstellen · 1 Kunde :
n Rahmenverträge (3.3) · 1 Kunde : n Bedarfsanfragen (3.4) · 1 Kunde :
n Einsätze (3.7). Ein Standort gehört zu genau einem Kunden.

**Statusmodell.** Kapitel 4 führt für den Kunden **kein** eigenes Statusmodell.
Der Lebenszyklus beschränkt sich auf aktiv/inaktiv über `deactivatedAt` bzw.
`validTo`; die Matrix sieht `S` für `MA` vor, damit ein Onboarding-Modell
analog 4.6 nachgetragen werden kann, ohne die Matrix zu ändern.

**Datenkategorie (→ 6.3).** Kontaktdaten der Ansprechpartner =
Beschäftigtendaten des Kunden. Keine besonderen Kategorien nach Art. 9 DSGVO.

> *(offene Frage 13)* Ob eine Organisation gleichzeitig Kunde und Lieferant
> sein darf, ist offen. Dieses Kapitel trägt beide Antworten: `customer` und
> `supplier` sind getrennte Objekte mit getrennten Mandanten. Wird die
> Doppelrolle zugelassen, kommt ein Merkmal `organizationRef` hinzu, das beide
> Sätze verknüpft und **nur** für den Vendor Manager sichtbar ist — die
> Sichtbarkeitsregeln aus 2.3 bleiben unverändert. Wird sie nicht zugelassen,
> entfällt das Merkmal ersatzlos.

#### Standort (`site`)

**Zweck.** Der konkrete Einsatzort beim Kunden. Er trägt die Angaben, die die
Kennzeichnungs- und Konkretisierungspflicht des Überlassungsvertrags verlangt
(§ 1 Abs. 1 AÜG, siehe 5.3), und die Grundlage für die Unterweisungspflicht.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Standortnummer | `siteNumber` | Text, eindeutig je Kunde | Pflicht | |
| Bezeichnung | `name` | Text | Pflicht | |
| Kunde | `customerRef` | Verweis auf `customer` | Pflicht | |
| Anschrift | `address` | strukturierte Anschrift | Pflicht | Einsatzort im Sinne von 5.3 |
| Bundesland | `federalState` | Katalogwert der 16 Länder | optional | bestimmt die **Feiertage** der Arbeitstagfristen aus 4.0; fehlt es, gelten nur die bundeseinheitlichen |
| Gemeindegebundene Feiertage | `municipalHolidays` | Liste aus `augsburgPeaceFestival`, `assumptionDay`, `corpusChristi` | optional | gelten **zusätzlich** zu denen des Landes und nur hier (4.0, *Frage 59*); leer = nur die Landesfeiertage |
| Betriebsvereinbarung | `worksCouncilAgreement` | Verweis auf `document` (3.10) | optional | kann die Höchstüberlassungsdauer abweichend regeln (5.1) |
| Tarifzuordnung | `collectiveAgreementRef` | Verweis (3.3) | optional | Branchenzuschlag je Einsatzbranche (5.2) |
| Regelarbeitszeit | `standardWeeklyHours` | Dezimalzahl, Stunden | optional | Vorbelegung für Bedarfsanfrage und Einsatz |
| Zeitmodelle | `timeModels` | Liste von `timeModel` (3.8) | optional | Arbeits- und Pausenzeiten, die der Kunde für diesen Standort vorgibt (*Frage 50*). Sie entscheiden, ob Stunden aus **Sollzeiten** oder **minutengenau** entstehen (*Frage 48*) |
| Unterweisung erforderlich | `safetyBriefingRequired` | ja/nein | Pflicht | steuert den Pflichtnachweis (3.10, 5.4) |
| Ansprechpartner vor Ort | `contacts` | Liste | optional | personenbezogen |
| Gültigkeitszeitraum | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | |
| Fremdsystemkennung | `externalReference` | Text | optional | Kennung im Fremdsystem; im Prototyp keine Anbindung an ERP oder HR4YOU (Frage 7) |

**Mandant und Eigentümer.** Kundenmandant. Pflege durch Vendor Manager (`MA`) und
durch Einkauf/Controlling des Kunden (`KE`, Fußnote [2] in 2.2).

**Beziehungen.** 1 Standort : n Kostenstellen (optional zugeordnet) ·
1 Standort : n Bedarfsanfragen · 1 Standort : n Einsätze. Ein Lieferant sieht
Standorte nur im Umfang der eigenen Beauftragung (Fußnote [3]).

**Statusmodell.** Keines in Kapitel 4; aktiv/inaktiv wie beim Kunden.

**Datenkategorie (→ 6.3).** Kontaktdaten der Ansprechpartner vor Ort.

#### Kostenstelle (`costCenter`)

**Zweck.** Die kaufmännische Zuordnung eines Bedarfs, Einsatzes oder einer
Aufstellungsposition innerhalb der Kundenorganisation. **Abgrenzung:** sie ist eine
interne Zuordnung des Kunden und für Lieferanten **nie** sichtbar
(Fußnote [14] in 2.2).

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Kostenstellennummer | `costCenterNumber` | Text, eindeutig je Kunde | Pflicht | |
| Bezeichnung | `name` | Text | Pflicht | |
| Kunde | `customerRef` | Verweis auf `customer` | Pflicht | |
| Standort | `siteRef` | Verweis auf `site` | optional | |
| Verantwortlich | `responsibleUserRef` | Verweis auf `user` (3.11) | optional | *(offene Frage 14)* — wer die Zuständigkeit pflegt, ist offen |
| Budgetrahmen | `budgetAmount` | Betrag + Währung | optional | Kennzahlenbedarf ist **offene Frage 9** |
| Gültigkeitszeitraum | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | |
| Fremdsystemkennung | `externalReference` | Text | optional | Kennung im Fremdsystem; im Prototyp keine Anbindung an ERP oder HR4YOU (Frage 7) |

**Mandant und Eigentümer.** Kundenmandant; Pflege durch `KE` und `MA`.

**Beziehungen.** 1 Kostenstelle : n Bedarfsanfragen · 1 Kostenstelle :
n Einsätze · 1 Kostenstelle : n Aufstellungspositionen (3.9) · 1 Kostenstelle :
n Zeitpositionen bei abweichender Zuordnung (3.8).

**Statusmodell.** Keines in Kapitel 4.

**Datenkategorie (→ 6.3).** Nur über `responsibleUserRef` personenbezogen.

> *(offene Frage 14)* Ob Kundenrollen auf einzelne Standorte und Kostenstellen
> eingeschränkt werden dürfen, ist offen. Die Einschränkung ist in 3.11 als
> eigenes Objekt `responsibilityScope` vorgesehen; wird die Frage mit „keine
> Einschränkung" beantwortet, entfällt dieses Objekt ersatzlos, und die
> Felder in 3.1 bleiben unberührt.

### 3.2 Lieferant (Verleiher) inkl. AÜG-Erlaubnis und Vertragsrahmen

#### Lieferant (`supplier`)

**Zweck.** Ein Sub-Verleiher, der dem Vendor Manager Personal zur Überlassung
stellt. **Abgrenzung:** Der Lieferant ist Vertragspartei und Datenraum; seine
Erlaubnis ist ein eigenes Objekt (unten), seine Konditionen stehen in 3.3.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Lieferantennummer | `supplierNumber` | Text, betreiberweit eindeutig | Pflicht | |
| Firmenname | `legalName` | Text | Pflicht | |
| Rechtsform | `legalForm` | Katalogwert | optional | |
| Anschrift | `address` | strukturierte Anschrift | Pflicht | |
| Handelsregisternummer | `commercialRegisterNumber` | Text | optional | |
| Tarifbindung des Verleihers | `supplierCollectiveAgreement` | Verweis (3.3) | Pflicht ab Status `active` | Grundlage für die Abweichung vom Gleichstellungsgrundsatz (5.2); welches Tarifwerk gilt, ist Konfiguration am Zuordnungsobjekt (3.3) |
| Ansprechpartner | `contacts` | Liste | mindestens einer | personenbezogen |
| Lieferantenstatus | `status` | siehe 4.6 | Pflicht | `onboarding`, `active`, `blocked`, `inactive` |
| Sperrgrund | `blockReason` | Text | Pflicht bei `blocked` | |
| Gesperrt am / von | `blockedAt` / `blockedBy` | Zeitpunkt / Verweis | Pflicht bei `blocked` | Entsperrung nur durch `MA` (Fußnote [5] in 2.2) |
| Gültigkeitszeitraum | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | |
| Fremdsystemkennung | `externalReference` | Text | optional | Kennung im Fremdsystem; im Prototyp keine Anbindung an ERP oder HR4YOU (Frage 7) |

**Mandant und Eigentümer.** Der Lieferant **ist** ein Mandant
(`tenantType = supplier`). Stammdatenhoheit: Vendor Manager (`MA`) für Nummer,
Status und Freischaltung; der Lieferantenadministrator (`LA`) pflegt die
eigenen Angaben und Ansprechpartner (Fußnote [7]).

**Beziehungen.** 1 Lieferant : n AÜG-Erlaubnisse (historisiert) ·
1 Lieferant : n Rahmenverträge (3.3) · 1 Lieferant : n Einladungen (3.5) ·
1 Lieferant : n Angebote (3.5) · 1 Lieferant : n Kandidaten (3.6) ·
1 Lieferant : n Einsätze (3.7).

**Statusmodell.** → **4.6** (Onboarding → aktiv → gesperrt → inaktiv).

**Datenkategorie (→ 6.3).** Kontaktdaten der Ansprechpartner.

**Nicht geführt.** Bankverbindungen und Zahlungsdaten (siehe 3.0, Festlegung 5).

#### AÜG-Erlaubnis (`supplierPermit`)

**Zweck.** Der Nachweis, dass ein Lieferant Arbeitnehmerüberlassung betreiben
darf (§ 1 AÜG). **Abgrenzung:** Das Objekt trägt die *Daten* der Erlaubnis
(Nummer, Behörde, Gültigkeit); die *Urkunde* ist ein Dokument nach 3.10. Die
Überwachung von Fristen und die Sperrwirkung regelt 5.4.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Lieferant | `supplierRef` | Verweis auf `supplier` | Pflicht | |
| Erlaubnisnummer | `permitNumber` | Text | Pflicht | Aktenzeichen der Behörde |
| Erlaubnisbehörde | `issuingAuthority` | Text | Pflicht | zuständige Agentur für Arbeit |
| Erlaubnisart | `permitType` | `fixedTerm`, `unlimited` | Pflicht | unbefristete Erlaubnis nach dreijähriger Erteilung |
| Erteilt am | `issuedOn` | Datum | Pflicht | |
| Gültig von / bis | `validFrom` / `validTo` | Datum | `validTo` Pflicht bei `fixedTerm`, leer bei `unlimited` | |
| Beschränkungen | `restrictions` | Text | optional | z. B. Beschränkung auf Branchen |
| Urkunde | `documentRef` | Verweis auf `document` (3.10) | Pflicht | Nachweisart `permitCertificate` |
| Anerkennungsstatus | `verificationStatus` | `submitted`, `accepted`, `rejected` | Pflicht | Anerkennung durch `MD` (Fußnote [34]) |
| Anerkannt am / von | `verifiedAt` / `verifiedBy` | Zeitpunkt / Verweis | Pflicht bei `accepted` | |
| Zurückweisungsgrund | `rejectionReason` | Text | Pflicht bei `rejected` | |
| Vorgänger | `supersedesRef` | Verweis auf `supplierPermit` | optional | Verlängerung erzeugt einen **neuen** Satz; der alte bleibt erhalten |

**Mandant und Eigentümer.** Lieferantenmandant; eingestellt und aktuell
gehalten vom `LA`, anerkannt oder zurückgewiesen vom `MD`. Einkauf/Controlling
des Kunden sieht ausschließlich Gültigkeitsstatus und Ablaufdatum der
beauftragten Lieferanten, **nicht** die Urkunde (Fußnote [36]).

**Beziehungen.** n Erlaubnissätze : 1 Lieferant · 1 Erlaubnis : 1 Urkunde
(3.10).

**Statusmodell.** Die Anerkennung folgt dem Nachweisfluss aus **5.4.3**; die
Sperrwirkung auf den Lieferanten läuft über **4.6**. Ein eigenes Statusmodell
in Kapitel 4 gibt es nicht und ist dort auch nicht nötig — die Werte von
`verificationStatus` sind in 5.4.3 beschrieben, die Prüfung der Gültigkeit ist
P9 (5.4.1).

**Datenkategorie (→ 6.3).** Keine personenbezogenen Daten außer den
Bearbeitungsvermerken (`verifiedBy`).

#### Vertragsrahmen

Der Vertragsrahmen eines Lieferanten besteht aus dem Organisationsvertrag mit
dem Vendor Manager, dem Überlassungsvertrag mit **jedem** Kunden, bei dem er
überlässt, und der Tarifzuordnung. Beschrieben ist er in **3.3**, weil die
Objekte für Kunden und Lieferanten dieselben sind. Die **Preisanlage** steht
nicht hier: sie hängt am Kunden und gilt für alle seine Lieferanten gleich
(3.3).

### 3.3 Verträge, Preisanlage, Tarifzuordnung, Vergleichsentgelt

**Drei Vertragsstrecken, zwei Objekte.** 1.2 nennt drei Strecken: den
Organisationsvertrag des Vendor Managers mit dem Kunden, den mit dem Lieferanten und
den **Arbeitnehmerüberlassungsvertrag** zwischen Kunde und Lieferant. Die beiden
Organisationsverträge haben denselben Feldsatz und sind **ein** Objekt
(`masterAgreement`, unterschieden durch `agreementType`). Der
Überlassungsvertrag ist ein **eigenes** Objekt (`temporaryWorkAgreement`): andere
Parteien, anderer Feldsatz (§ 12 AÜG), andere Freigabe — und fachlich das
Gegenteil, nämlich der Vertrag, aus dem überlassen wird.

**Wo die Preise stehen** *(Entscheidung zu Frage 62, 03.12.2026)*. Der
Verrechnungssatz je Qualifikation gilt **für alle Lieferanten eines Kunden
gleich** (*Frage 37*). Geführt wird er deshalb **einmal je Kunde** — in der
**Preisanlage**, der „Anlage 1" zum Kundenvertrag — und nicht je Lieferant. Jeder
Überlassungsvertrag **nimmt die jeweils gültige Preisanlage seines Kunden in
Bezug**; eine eigene Preisangabe trägt er nicht. Eine Pflege je
Kunde-Lieferant-Paar würde genau das möglich machen, was ausgeschlossen ist:
zwei Lieferanten desselben Kunden mit verschiedenen Sätzen für dieselbe
Qualifikation.

#### Organisationsvertrag (`masterAgreement`)

**Zweck.** Die vertragliche Grundlage zwischen dem Vendor Manager und **einem**
anderen Mandanten: die Beauftragung des Vendor Managers durch den Kunden bzw. die
Teilnahme des Lieferanten am Verfahren und die Grundlage seiner Gebühr (1.2).
**Abgrenzung:** Er ist **nicht** der Vertrag, aus dem überlassen wird, und er
trägt **nicht** die Verrechnungssätze. Beides gehört zum Überlassungsvertrag
bzw. zur Preisanlage des Kunden.

> **Korrektur (02.12.2026).** Hier stand: „Ein Direktvertrag zwischen Kunde und
> Lieferant ist **nicht** vorgesehen." Das stellte das Modell auf den Kopf — der
> Vertrag zwischen Entleiher und Verleiher ist der **wichtigste**, und das
> Verhältnis zwischen beiden soll über das System geregelt werden (fachliche
> Prüfung, 02.12.2026). Mit *Frage 62* ist er als eigenes Objekt unten
> spezifiziert; die Preisanlage hängt nicht mehr an diesem Vertrag, sondern am
> Kunden.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Vertragsnummer | `agreementNumber` | Text, betreiberweit eindeutig | Pflicht | |
| Vertragsart | `agreementType` | `customerAgreement`, `supplierAgreement` | Pflicht | bestimmt die Gegenpartei und die Sichtbarkeit ([40] in 2.2) |
| Gegenpartei | `counterpartyRef` | Verweis auf `customer` oder `supplier` | Pflicht | genau eine |
| Laufzeit | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | `validTo` leer = unbefristet |
| Kündigungsfrist | `noticePeriodDays` | Ganzzahl, Tage | optional | |
| Zahlungsziel | `paymentTermsDays` | Ganzzahl, Tage | optional | kaufmännische Angabe zur **Gebührenrechnung**, keine Zahlungsabwicklung (1.4); das Zahlungsziel der Überlassungsrechnung steht im Überlassungsvertrag |
| Gebührensatz | `feeRatePercent` | Prozentsatz | Pflicht bei `supplierAgreement` | Anteil der abgerechneten Nettosumme, den der Vendor Manager erhält (1.2); vorbelegt mit 3 %. **Konfiguration, kein Festwert im Code** — der Satz ist je Lieferant vereinbar |
| Vertragsunterlage | `documentRefs` | Liste von Verweisen (3.10) | optional | Nachweisart `agreementDocument` |
| Vertragsstatus | `status` | `draft`, `active`, `expired`, `terminated` | Pflicht | → 4.8 |
| Fremdsystemkennung | `externalReference` | Text | optional | Kennung im Fremdsystem; im Prototyp keine Anbindung an ERP oder HR4YOU (Frage 7) |

**Mandant und Eigentümer.** Der Organisationsvertrag gehört dem **Vendor Manager**
(`tenantType = operator`) und ist der Gegenpartei zugeordnet. Pflege nur durch
`MA`; `KE` liest den eigenen Kundenvertrag, `LD`/`LA` den eigenen
Lieferantenvertrag ([40]). **Der Gebührensatz ist für Kundenrollen nicht
sichtbar:** er steht im Lieferantenvertrag, und was der Vendor Manager mit dem
Lieferanten vereinbart, gehört nicht in die Kundensicht.

**Beziehungen.** 1 Kundenvertrag : n Preisanlagen · 1 Organisationsvertrag :
n Dokumente · n Organisationsverträge : 1 Gegenpartei (zeitlich
aufeinanderfolgend oder nach Leistungsart getrennt). **Keine** Beziehung zum
Überlassungsvertrag: der entsteht zwischen Kunde und Lieferant und setzt beide
Organisationsverträge voraus, ohne auf sie zu verweisen (4.8).

**Statusmodell.** → **4.8**.

**Datenkategorie (→ 6.3).** Keine personenbezogenen Daten.

#### Überlassungsvertrag (`temporaryWorkAgreement`) — der AÜV

**Zweck.** Der Vertrag, aus dem überlassen wird: zwischen **einem** Kunden
(Entleiher) und **einem** Lieferanten (Verleiher), geschlossen für alle
Überlassungen dieses Paares (§ 12 AÜG). Er ist dreierlei zugleich:

1. die **Beauftragung** im Sinne von 2.2 und 2.3 — ohne ihn keine Einladung zu
   einer Ausschreibung (Entscheidung zu *Frage 36*);
2. die **Kennzeichnung** der Überlassung als Arbeitnehmerüberlassung, auf die
   sich Kriterium K1 in 5.3.3 stützt (§ 1 Abs. 1 Satz 5 AÜG);
3. die Grundlage der **Abrechnung** zwischen den beiden Parteien (3.9).

**Abgrenzung:** Er regelt das Verhältnis der Parteien, nicht den einzelnen
Einsatz. Die **Person** wird nicht hier benannt, sondern im Einsatz (3.7) — das
ist die Konkretisierung nach § 1 Abs. 1 Satz 6 AÜG, und sie ist der Grund, warum
ein Rahmen allein nicht genügt.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Vertragsnummer | `agreementNumber` | Text, betreiberweit eindeutig | Pflicht | |
| Kunde (Entleiher) | `customerRef` | Verweis (3.1) | Pflicht | |
| Lieferant (Verleiher) | `supplierRef` | Verweis (3.2) | Pflicht | |
| Laufzeit | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | `validTo` leer = unbefristet |
| Bezeichnung als Arbeitnehmerüberlassung | `designatedAsTemporaryWork` | Wahrheitswert | Pflicht, **muss gesetzt sein** | § 1 Abs. 1 Satz 5 AÜG. Ohne sie ist der Vertrag nicht freigebbar (4.8) und K1 nicht erfüllt (5.3.3) — das Feld ist kein Haken, sondern die Bestätigung, dass der Vertragstext die Überlassung ausdrücklich so bezeichnet |
| Erlaubniserklärung des Verleihers | `permitDeclaredRef` | Verweis auf `supplierPermit` (3.2) | Pflicht | § 12 Abs. 1 Satz 3 AÜG — der Verleiher erklärt in der Urkunde, dass er die Erlaubnis besitzt. Der Verweis bindet die Erklärung an den geführten Erlaubnissatz, damit P9 (5.4) sie prüfen kann statt sie zu glauben |
| Tätigkeitsmerkmale | `activityRequirements` | Text | Pflicht | § 12 Abs. 1 Satz 4 AÜG — Angabe des **Entleihers**: besondere Merkmale der vorgesehenen Tätigkeit |
| Erforderliche Qualifikation | `requiredQualification` | Katalogwert | Pflicht | dito; derselbe Katalog wie `qualificationLevel` in 3.4, 3.7 und in der Preisanlage |
| Wesentliche Arbeitsbedingungen | `essentialWorkingConditions` | Text | Pflicht | dito, **einschließlich Arbeitsentgelt** eines vergleichbaren Arbeitnehmers des Entleihers; der Betrag kommt aus dem Vergleichsentgelt (unten). Die Angabe entfällt, soweit § 8 Abs. 2 oder Abs. 4 Satz 2 AÜG eine tarifliche Abweichung zulässt — der Fall des Branchenzuschlagstarifs (5.2) |
| Angaben zum Arbeitsschutz | `safetyConditionsNote` | Text | Pflicht | **§ 11 Abs. 6 AÜG**, nicht § 12: die Tätigkeit beim Entleiher unterliegt dessen Arbeitsschutzrecht, und der Entleiher unterrichtet über Gefahren und Maßnahmen. Im Vertrag festgehalten, weil der Verleiher sie seiner Unterweisungspflicht zugrunde legt |
| Zuschlagsvereinbarung | `premiumTerms` | Text | optional | die Zuschläge sind im Vertrag vereinbart (fachliche Prüfung, 02.12.2026); **maschinenlesbar** stehen sie in der Preisanlage |
| Stundenrundung | `hourRoundingUnit` / `hourRoundingMode` / `hourRoundingLevel` | Katalogwerte | Pflicht | Entscheidung zu *Frage 48*: Einheit `quarterHour`, `tenthHour`, `halfHour`, `fullHour`; Richtung `up`, `down`, `commercial`; Ebene `segment` oder `calendarDay`. Vorbelegt Viertelstunde, kaufmännisch, je Kalendertag. Wirkt nur bei Erfassungsart `actualMinutes` (3.8) — bei `shiftSchedule` sind die Stunden die Sollzeiten des Zeitmodells |

> **Die Ebene „je Journal" ist entfallen (03.12.2026).** *Frage 48* nannte drei
> Ebenen: je Abschnitt, je Tag, je Journal. Die dritte ist seit dem Umbau zu
> *Frage 62* nicht mehr darstellbar: die Abrechnungsaufstellung führt **eine
> Position je Leistungstag** (3.9), und eine Rundung auf der Summe des Journals
> ließe sich auf die Tage nur mit einer erfundenen Verteilungsregel
> zurückrechnen. Lieber eine Ebene weniger als eine Regel, die niemand
> entschieden hat. Einheit und Richtung sind unverändert.
| Zahlungsziel | `paymentTermsDays` | Ganzzahl, Tage | optional | Zahlungsziel der Rechnung des Verleihers an den Entleiher; keine Zahlungsabwicklung (1.4) |
| Kündigungsfrist | `noticePeriodDays` | Ganzzahl, Tage | optional | |
| Vertragsunterlage | `documentRefs` | Liste von Verweisen (3.10) | optional | Nachweisart `agreementDocument`; hier liegt die Urkunde, falls sie außerhalb des Systems geführt wird |
| Freigabe Kunde | `customerReleasedAt` / `customerReleasedById` | Zeitpunkt / Verweis auf `user` | Pflicht ab Freigabe | `KE` ([49]) |
| Freigabe Lieferant | `supplierReleasedAt` / `supplierReleasedById` | Zeitpunkt / Verweis auf `user` | Pflicht ab Freigabe | `LD` oder `LA` ([49]) |
| Kündigung | `terminatedAt` / `terminatedById` / `terminationReason` | Zeitpunkt / Verweis auf `user` / Text | Pflicht bei Kündigung | |
| Kündigung beantragt von | `terminationRequestedByRef` | Verweis auf `customer` oder `supplier` | Pflicht bei Kündigung | **welche Partei** gekündigt hat; erfasst wird die Kündigung vom Vendor Manager, wie die Beendigung eines Einsatzes (3.7, *Frage 39*) |
| Status | `status` | siehe 4.8 | Pflicht | |
| Fremdsystemkennung | `externalReference` | Text | optional | |

**Rundung umgezogen.** Die Entscheidung zu *Frage 48* hatte Einheit und Richtung
der Stundenrundung „am Rahmenvertrag" verortet — geschrieben, als es nur
Organisationsverträge gab. Die Rundung hat unmittelbare Geldwirkung **zwischen
Entleiher und Verleiher**; sie gehört in deren Vertrag. Die Entscheidung selbst
(Viertelstunde, kaufmännisch, je Tag) ist unverändert, nur ihr Ort ist richtig
gestellt.

**Textform — und was daraus für das System folgt** *(recherchiert am
03.12.2026, Frage 64)*. § 12 Abs. 1 Satz 1 AÜG verlangt seit dem **1. Januar
2025** nur noch **Textform**; bis dahin war Schriftform vorgeschrieben, also
eigenhändige Unterschriften beider Parteien auf derselben Urkunde. Geändert hat
das Artikel 55 des Vierten Bürokratieentlastungsgesetzes (BGBl. 2024 I Nr. 323).

Textform ist § 126b BGB: eine **lesbare, dauerhafte Wiedergabe in
Schriftzeichen**, die die **Person des Erklärenden nennt** — ohne Unterschrift.
Daraus folgt eine Vorbedingung, nicht bloß eine Möglichkeit:

> **Die zweite Freigabe erzeugt eine Urkunde.** Der Übergang `inRelease` →
> `active` (4.8.2) setzt voraus, dass das System den Vertragstext in diesem
> Moment als **Dokument festschreibt** (3.10, Nachweisart
> `agreementDocument`) — mit beiden Parteien, beiden Freigabevermerken und dem
> vollständigen Inhalt. Eine Datenbanksicht, die sich mit dem nächsten
> Stammdatenpflegevorgang ändert, ist keine dauerhafte Wiedergabe. Dasselbe
> Dokument erfüllt die zweite Anforderung des § 12: der Vertrag muss **vor
> Beginn der Überlassung** geschlossen sein, und ein festgeschriebenes Dokument
> mit Zeitpunkt belegt das.

Zwei Dinge bleiben zu entscheiden, und beide sind **kaufmännisch**, nicht
rechtlich: ob zusätzlich eine Signatur gewünscht ist (die Form verlangt sie
nicht, der Beweiswert im Streitfall steigt mit ihr) und ob die Urkunde zusätzlich
außerhalb des Systems geführt wird. `documentRefs` trägt beide Fälle.

**Der Vertrag ist nicht das letzte Wort.** § 12 Abs. 1 Satz 2 AÜG: widersprechen
sich Vertrag und tatsächliche Durchführung, ist für die rechtliche Einordnung die
**Durchführung** maßgebend. Das ist der Grund, warum das System die Zeiten, die
Tätigkeit am Einsatz (K3, 5.3.3) und die Fristen führt und nicht nur Verträge
verwaltet: ein formal richtiger AÜV schützt nicht vor einer Überlassung, die
anders läuft als er sagt.

**Unterrichtung bei Wegfall der Erlaubnis** (§ 12 Abs. 2 AÜG). Der Verleiher hat
den Entleiher **unverzüglich** über den Zeitpunkt des Wegfalls der Erlaubnis zu
unterrichten und in den Fällen der Nichtverlängerung (§ 2 Abs. 4 Satz 3), der
Rücknahme (§ 4) und des Widerrufs (§ 5) zusätzlich auf das voraussichtliche Ende
der Abwicklung und die gesetzliche Abwicklungsfrist hinzuweisen. Das System führt
die Erlaubnissätze (3.2) und kennt die aktiven Überlassungsverträge — es kann
diese Unterrichtung deshalb **auslösen**, und 5.4.2 b) trägt sie nach
(*Frage 29*).

**Mandant und Eigentümer.** Der Vertrag gehört dem **Vendor-Manager-Mandanten**: `MA`
legt ihn an, pflegt und kündigt ihn, weil der Vendor Manager das Verfahren
organisiert und die Preisanlage führt. **Wirksam** wird er aber erst mit der
Freigabe **beider Parteien** ([49]) — es ist ihr Vertrag, nicht der des
Vendor Managers. Das ist die Antwort auf das „vermutlich der Vendor Manager" in *Frage 62*:
anlegen ja, in Kraft setzen nein.

**Beziehungen.** 1 Kunde : n Überlassungsverträge (je Lieferant einer gültig,
zeitlich aufeinanderfolgend) · 1 Lieferant : n Überlassungsverträge ·
1 Überlassungsvertrag : n Einsätze (3.7) · 1 Überlassungsvertrag :
n Abrechnungsaufstellungen (3.9) · 1 Überlassungsvertrag : n Dokumente (3.10).

**Statusmodell.** → **4.8** (Entwurf → freigegeben durch beide Parteien → aktiv
→ abgelaufen oder gekündigt).

**Datenkategorie (→ 6.3).** Keine personenbezogenen Daten der
Leiharbeitnehmer. `essentialWorkingConditions` enthält **Entgeltangaben zur
Stammbelegschaft des Entleihers** — und zwar sichtbar für den Verleiher, weil
§ 12 Abs. 1 Satz 3 AÜG genau das verlangt. Das ist kein Bruch der engen
Zugriffsregel beim Vergleichsentgelt (unten): verdeckt bleibt das *Entgeltgefüge
insgesamt*, offengelegt wird der Wert zur vereinbarten Tätigkeit.

#### Preisanlage (`rateCard`) und Preisposition (`rateCardItem`)

**Zweck.** Die „Anlage 1" zum Kundenvertrag: der Verrechnungssatz je
Qualifikation und die Zuschlagssätze je Zuschlagsart, gültig **ab einem
Stichtag** für alle Lieferanten dieses Kunden. **Abgrenzung:** Die Preisanlage
sagt, *was ein Satz kostet*; was tatsächlich abgerechnet wird, entsteht aus den
Zeiten (3.8) und steht in der Abrechnungsaufstellung (3.9).

> **Die Seitentrennung ist entfallen (02.12.2026).** Hier stand: „Die
> Seitentrennung ist wesentlich: eine Preisliste ist entweder
> **Einkaufspreisliste** (Vendor Manager ↔ Lieferant) oder **Kundenpreisliste**
> (Vendor Manager ↔ Kunde). … Die Differenz ist die Marge des Vendor Managers und für beide
> Gegenseiten unsichtbar." Es gibt keine Marge und keine zwei Seiten (1.2) — es
> gibt **einen** Satz, den beide Parteien kennen müssen, weil der Verleiher ihn
> in Rechnung stellt und der Entleiher ihn zahlt. Die Fußnoten [41] und [42] in
> 2.2 sind gegenstandslos; an ihre Stelle tritt [48].

**Eine Preisrunde erzeugt eine neue Anlage** und ändert die alte nicht. Die neue
Anlage gilt **ab ihrem `validFrom` für alle Einsätze**, auch für laufende
(fachliche Prüfung, 02.12.2026: „eine Preisänderung gilt ab dem vereinbarten
Zeitpunkt für alle Einsätze"). Maßgeblich für einen Leistungstag ist die Anlage,
die **an diesem Tag** gültig war; eine abgeschlossene Periode rechnet damit
weiter mit dem Satz ihrer Zeit, ohne dass irgendwo ein Preis konserviert wird.
Daraus folgt unmittelbar: **der Einsatz speichert keinen Satz**, sondern seine
Qualifikationsstufe (3.7), und der Satz wird je Leistungstag aufgelöst (3.9).

Unveränderte Zuschlagssätze werden in die neue Anlage **übernommen**, nicht aus
der alten gelesen. Jede Anlage ist damit für sich lesbar — was eine
Vertragsanlage sein muss, denn sie wird als Dokument ausgetauscht, nicht als
Datenbanksicht.

**Preisanlage**

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Anlagennummer | `rateCardNumber` | Text | Pflicht | z. B. „Anlage 1, Fassung 2026-03" |
| Kundenvertrag | `masterAgreementRef` | Verweis | Pflicht | muss `agreementType = customerAgreement` sein — eine Preisanlage zu einem Lieferantenvertrag ist ein Datenfehler |
| Gilt ab / bis | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | `validTo` wird gesetzt, wenn eine Nachfolgeanlage beginnt; **je Kunde ist an einem Tag genau eine Anlage gültig** |
| Währung | `currency` | ISO 4217 | Pflicht | Prototyp `EUR` |
| Status | `status` | `draft`, `active`, `expired` | Pflicht | → 4.8 |

**Preisposition**

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Preisanlage | `rateCardRef` | Verweis | Pflicht | |
| Positionsart | `itemType` | `baseRate`, `premiumRate` | Pflicht | trennt Grundsatz von Zuschlagssatz |
| Qualifikationsstufe | `qualificationLevel` | Katalogwert | Pflicht bei `baseRate` | je Anlage, Stufe und Standort **höchstens eine** Position — sonst ist der Satz nicht eindeutig auflösbar |
| Tätigkeit | `activityDescription` | Text | optional | engere Fassung als die Qualifikationsstufe |
| Standort | `siteRef` | Verweis (3.1) | optional | standortabhängige Sätze; leer = gilt für alle Standorte des Kunden |
| Zuschlagsart | `premiumTypeRef` | Verweis (3.8) | Pflicht bei `premiumRate` | |
| Verrechnungssatz | `hourlyRate` | Betrag je Stunde, vier Nachkommastellen | Pflicht bei `baseRate` | der **eine** Satz, für beide Parteien sichtbar ([48]) |
| Zuschlagswert | `premiumValue` | Prozentsatz oder Betrag | Pflicht bei `premiumRate` | Berechnungsart kommt aus der Zuschlagsart |

**Entfallene Felder.** `rateCardScope` (die Seite) — es gibt keine zwei Seiten.
`minimumHours` (Mindestabrechnung) — es gibt keine, der Entleiher zahlt nur
geleistete Stunden (Entscheidung zu *Frage 54*). Die **positionsbezogene
Laufzeit** — sie würde die Regel „je Kunde an einem Tag genau eine gültige
Anlage" aushöhlen; eine abweichend befristete Kondition ist eine eigene Anlage.

**Mandant und Eigentümer.** Vendor-Manager-Mandant, über den Kundenvertrag dem Kunden
zugeordnet. Pflege nur durch `MA`; sichtbar für beide Parteien ([48]).

**Beziehungen.** 1 Preisanlage : n Preispositionen · 1 Kundenvertrag :
n Preisanlagen (zeitlich aufeinanderfolgend) · 1 Zuschlagsart :
n Preispositionen · 1 Preisposition : n Aufstellungspositionen (3.9, als
Herkunft des Einzelpreises). **Keine** Beziehung Preisposition : Einsatz — der
Einsatz verweist bewusst nicht auf einen Preis (oben).

**Statusmodell.** → **4.8**.

**Datenkategorie (→ 6.3).** Keine personenbezogenen Daten.

> *(Frage 17, Stand 03.12.2026)* Der Verrechnungssatz je Qualifikation steht
> **vertraglich fest** und gilt für alle Lieferanten des Kunden. Ein abweichender
> Satz ist im Einzelfall **zulässig** — nur **nach oben**, mit Pflichtbegründung,
> protokolliert (3.12) und genehmigt von **beiden Seiten**: dem Genehmiger des
> Kunden, weil er ihn zahlt, und dem Vendor-Manager-Administrator. Die Felder dafür
> stehen jetzt am Einsatz (3.7): `agreedHourlyRate`, `rateDeviationReason` und
> die beiden Genehmigungsvermerke. Was mit einer genehmigten Abweichung
> geschieht, wenn eine Preisrunde den Regelsatz **über** sie hinaushebt, ist
> *Frage 63*.

#### Tarifzuordnung (`collectiveAgreementAssignment`)

**Zweck.** Ordnet einem Lieferanten (Verleihertarif), einem Kunden oder einem
Standort (Entleihertarif, Branchenzuschlag) den anzuwendenden Tarifvertrag zu.
**Abgrenzung:** Das Objekt hält die *Zuordnung und ihre Parameter*; die
Rechenregeln stehen in 5.1 und 5.2, nicht hier.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Tarifvertrag | `collectiveAgreement` | Katalogwert | Pflicht | Der Katalog ist **Konfiguration**, kein festverdrahteter Wertebereich (Entscheidung zu offener Frage 3); die Fristen und Stufen des jeweiligen Tarifwerks stehen in den folgenden Feldern |
| Gilt für | `appliesToType` | `supplier`, `customer`, `site` | Pflicht | |
| Zielobjekt | `appliesToRef` | Verweis | Pflicht | |
| Laufzeit | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | Tarifrunden erzeugen neue Zuordnungen |
| Abweichende Höchstüberlassungsdauer | `maxAssignmentDurationMonths` | Ganzzahl, Monate | optional | tarifliche oder betriebliche Abweichung von 18 Monaten (5.1); leer = Regelgrenze |
| Abweichende Equal-Pay-Frist | `equalPayDeadlineMonths` | Ganzzahl, Monate | optional | Abweichung von 9 Monaten (5.2); leer = Regelfrist |
| Branchenzuschlagsschema | `industryPremiumScheme` | Katalogwert | optional | Stufenfolge der Branchenzuschläge (5.2) |
| Rechtsgrundlage | `documentRef` | Verweis (3.10) | optional | Betriebsvereinbarung, Tarifauszug |

**Mandant und Eigentümer.** Vendor-Manager-Mandant (Regelwerkdaten); Pflege nur
durch `MA`. `LD`/`LA` lesen die eigene Zuordnung, `KE` die des eigenen Kunden.

**Beziehungen.** n Tarifzuordnungen : 1 Lieferant, Kunde oder Standort
(zeitlich aufeinanderfolgend) · 1 Tarifzuordnung : n Einsätze, über das
jeweilige Zielobjekt.

**Statusmodell.** Keines; die Gültigkeit ergibt sich aus dem Zeitraum.

**Datenkategorie (→ 6.3).** Keine personenbezogenen Daten.

#### Vergleichsentgelt (`comparableWageEntry`)

**Zweck.** Das Entgelt, das ein vergleichbarer Stammarbeitnehmer des Entleihers
für eine Tätigkeit an einem Standort erhält — die Datengrundlage für Equal Pay
(5.2). **Entscheidung zu offener Frage 15:** geführt wird es **je Tätigkeit am
Standort**, nicht je Einsatz und nicht je Kostenstelle. Gepflegt wird es vom
Entleiher, weil nur er es kennt.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Standort | `siteRef` | Verweis (3.1) | Pflicht | |
| Tätigkeit / Entgeltgruppe | `activityKey` | Katalogwert oder Text | Pflicht | dieselbe Fassung wie `activityDescription` in 3.4 und 3.7 |
| Vergleichsentgelt | `comparableWage` | Betrag je Stunde | Pflicht | Bruttostundenentgelt des vergleichbaren Stammarbeitnehmers |
| Laufzeit | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | Entgeltrunden erzeugen neue Einträge (Historisierung nach 3.0) |
| Herkunft der Angabe | `wageSource` | `collectiveAgreement`, `companyAgreement`, `individualContract`, `estimate` | Pflicht | `estimate` ist für 5.2 nur eine Warnung, kein Nachweis |
| Gemeldet am / von | `reportedAt` / `reportedBy` | Zeitpunkt / Verweis | Pflicht | Nachvollziehbarkeit der Entleiherangabe |

**Mandant und Eigentümer.** **Kundenmandant** — der Entleiher pflegt die
Einträge (`KE`, [2]); der Vendor Manager liest sie für die Prüfungen aus 5.2. Für
**Lieferantenrollen ist der Katalog nicht sichtbar**: der Verleiher braucht den
Wert für den konkreten Einsatz und erhält ihn dort über `comparableWage` in 3.7
([7]) — nicht das Entgeltgefüge des Entleihers insgesamt.

**Beziehungen.** n Vergleichsentgelte : 1 Standort (je Tätigkeit und Zeitraum
genau einer gültig) · 1 Vergleichsentgelt : n Einsätze, über Standort und
Tätigkeit.

**Statusmodell.** Keines; die Gültigkeit ergibt sich aus dem Zeitraum.

**Datenkategorie (→ 6.3).** Keine personenbezogenen Daten der
Leiharbeitnehmer, aber **Entgeltdaten der Stammbelegschaft des Entleihers** in
aggregierter Form. Zugriff deshalb eng: Kundenmandant und Vendor Manager, kein
Lieferant, kein Export in Berichte, die Lieferanten erreichen.

### 3.4 Bedarfsanfrage (Anforderung)

#### Bedarfsanfrage (`demandRequest`)

**Zweck.** Der vom Kunden gemeldete Personalbedarf: Tätigkeit, Anforderungen,
Ort, Zeitraum, Menge. **Abgrenzung:** Die Bedarfsanfrage beschreibt den Bedarf.
Ihre Verteilung an Lieferanten ist die Ausschreibung (3.5), die Besetzung der
Profilvorschlag (3.6), die Durchführung der Einsatz (3.7). Eine Anfrage über
mehrere Köpfe (`headcount > 1`) kann zu mehreren Einsätzen führen.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Anfragenummer | `requestNumber` | Text, eindeutig je Kunde | Pflicht | |
| Kunde | `customerRef` | Verweis (3.1) | Pflicht | |
| Standort | `siteRef` | Verweis (3.1) | Pflicht | Einsatzort; Kennzeichnungspflicht (5.3) |
| Kostenstelle | `costCenterRef` | Verweis (3.1) | Pflicht | für Lieferanten **nicht** sichtbar (Fußnote [14]) |
| Bedarfsträger | `requestedBy` | Verweis auf `user` (3.11) | Pflicht | personenbezogen |
| Im Auftrag angelegt von | `createdOnBehalfOf` | Verweis auf `user` | Pflicht bei Anlage durch `MD` | Kennzeichnung nach Fußnote [10] |
| Titel | `title` | Text | Pflicht | |
| Tätigkeitsbeschreibung | `activityDescription` | Text | Pflicht | Konkretisierung (5.3) |
| Anforderungen | `qualificationRequirements` | Liste (Qualifikation, Pflicht/Wunsch) | mindestens eine | |
| Anzahl | `headcount` | Ganzzahl ≥ 1 | Pflicht | |
| Beginn | `startDate` | Datum | Pflicht | |
| Ende | `endDate` | Datum | optional | leer = unbefristeter Bedarf; die Höchstüberlassungsdauer begrenzt ihn trotzdem (5.1) |
| Wochenstunden | `weeklyHours` | Dezimalzahl | Pflicht | Vorbelegung aus dem Standort |
| Schichtmodell | `shiftPattern` | Katalogwert | optional | |
| Angebotsfrist | `offerDeadline` | Zeitpunkt | Pflicht ab Status „ausgeschrieben" | Eskalationsanlass (2.4, 4.2) |
| Kostenrahmen | `maxHourlyRate` | Betrag je Stunde | optional | sichtbar nur für `KG` ([8]) und `KE` ([2]) |
| Interner Vermerk | `internalNote` | Text | optional | für Lieferanten **nicht** sichtbar ([14]) |
| Eingereicht am | `submittedAt` | Zeitpunkt | Pflicht ab Status „zur Freigabe eingereicht" | Beginn der Freigabefrist (4.0); ohne ihn wäre der Eskalationsanlass aus 2.4 nicht zu rechnen |
| Freigegeben am / von | `approvedAt` / `approvedBy` | Zeitpunkt / Verweis | Pflicht ab Status „freigegeben" | Vier-Augen-Prinzip (2.4, Regel 5) |
| Stornogrund | `cancellationReason` | Text | Pflicht bei Storno | |
| Rückweisungsgrund | `rejectionReason` | Text | Pflicht bei Rückweisung | Begründung der Rückweisung `submitted` → `draft` durch `KG` (4.1); für den Bedarfsträger sichtbar, damit er weiß, was zu ändern ist |
| Status | `status` | siehe 4.1 | Pflicht | |
| Fremdsystemkennung | `externalReference` | Text | optional | Kennung im Fremdsystem; im Prototyp keine Anbindung an ERP oder HR4YOU (Frage 7) |

**Mandant und Eigentümer.** Kundenmandant. Eigentümer ist der Bedarfsträger
(`KB`); er darf nur im Status „Entwurf" ändern ([11]) und zur Freigabe
einreichen ([12]). Der `MD` darf im Auftrag des Kunden anlegen ([10]), der `KG`
freigeben oder ablehnen ([13]).

**Beziehungen.** 1 Bedarfsanfrage : n Ausschreibungen (Runden, 3.5) ·
1 Bedarfsanfrage : n Profilvorschläge, mittelbar über Angebote (3.6) ·
1 Bedarfsanfrage : n Einsätze (3.7, bis zu `headcount`) · n Bedarfsanfragen :
1 Standort · n Bedarfsanfragen : 1 Kostenstelle.

**Statusmodell.** → **4.1** (Entwurf → freigegeben → ausgeschrieben → in
Auswahl → besetzt → storniert / abgelaufen).

**Datenkategorie (→ 6.3).** `requestedBy`, `createdOnBehalfOf`, `approvedBy`
sind Beschäftigtendaten des Kunden bzw. des Vendor Managers. Keine Kandidatendaten.

> *(offene Frage 14)* Ob ein Bedarfsträger nur für seinen Standort oder seine
> Kostenstelle anfragen darf, entscheidet die Zuständigkeit aus 3.11, nicht
> dieses Objekt. Die Felder bleiben in beiden Fällen gleich.

### 3.5 Ausschreibung / Verteilung an Lieferanten, Lieferantenangebot

#### Ausschreibung (`tender`)

**Zweck.** Die vom Vendor Manager gesteuerte Verteilung einer freigegebenen
Bedarfsanfrage an ausgewählte Lieferanten. **Abgrenzung:** Die Ausschreibung ist
der Vorgang; die Teilnahme eines einzelnen Lieferanten ist die Einladung. Eine
Wiederholung (zweite Welle, erweiterter Lieferantenkreis) ist eine **neue**
Ausschreibung mit erhöhter Rundennummer, keine Änderung der alten.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Ausschreibungsnummer | `tenderNumber` | Text | Pflicht | |
| Bedarfsanfrage | `demandRequestRef` | Verweis (3.4) | Pflicht | |
| Runde | `tenderRound` | Ganzzahl ≥ 1 | Pflicht | |
| Verteilungsart | `distributionMode` | `simultaneous`, `staged` | Pflicht | gleichzeitig an alle oder in Wellen |
| Veröffentlicht am / von | `publishedAt` / `publishedBy` | Zeitpunkt / Verweis | Pflicht | `MD` oder `MA` |
| Angebotsfrist | `offerDeadline` | Zeitpunkt | Pflicht | kann die Frist der Anfrage je Runde verkürzen |
| Geschlossen am | `closedAt` | Zeitpunkt | optional | |

**Mandant und Eigentümer.** Vendor-Manager-Mandant — die Ausschreibung ist die
Steuerungshandlung des MSP. Der Kunde sieht nur Stand und Fortschritt zur
eigenen Anfrage ([15]), der Lieferant nur die eigene Einladung ([16]).

**Beziehungen.** n Ausschreibungen : 1 Bedarfsanfrage · 1 Ausschreibung :
n Einladungen (mindestens eine).

**Statusmodell.** Kapitel 4 führt **kein** eigenes Modell. Der Fortschritt
ergibt sich aus 4.1 (Status der Bedarfsanfrage) und aus den Einladungen; eine
Ausschreibung ist offen bis `closedAt`.

**Datenkategorie (→ 6.3).** Nur Bearbeitungsvermerke.

#### Einladung (`tenderInvitation`)

**Zweck.** Die Teilnahme genau **eines** Lieferanten an einer Ausschreibung.
Sie ist das Objekt, an dem die Mandantengrenze zum Lieferanten hängt: der
Lieferant sieht seine Einladung und nichts darüber hinaus.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Ausschreibung | `tenderRef` | Verweis | Pflicht | |
| Lieferant | `supplierRef` | Verweis (3.2) | Pflicht | |
| Eingeladen am | `invitedAt` | Zeitpunkt | Pflicht | |
| Zur Kenntnis genommen am | `viewedAt` | Zeitpunkt | optional | Grundlage für die Eskalation nach 4.2 |
| Beantwortet am | `respondedAt` | Zeitpunkt | optional | |
| Absagegrund | `declineReason` | Text | Pflicht bei Absage | |
| Einladungsstatus | `invitationStatus` | `invited`, `viewed`, `offerSubmitted`, `declined`, `expired` | Pflicht | siehe Hinweis |

**Mandant und Eigentümer.** Die Einladung gehört dem Vendor Manager, ist aber dem
Lieferanten zugänglich. **Nie sichtbar:** die Teilnehmerliste der Ausschreibung,
die Zahl der Eingeladenen und die Zahl der eingegangenen Angebote (2.3,
„Zwischen Lieferanten").

**Beziehungen.** n Einladungen : 1 Ausschreibung · 1 Einladung : 0..1
Lieferantenangebot · n Einladungen : 1 Lieferant.

**Statusmodell.** Die oben genannten Werte sind ein eigener, kleiner
Lebenszyklus, den Kapitel 4 heute nicht führt. Er gehört in **4.2** neben das
Angebot und ist dort nachzutragen.

**Datenkategorie (→ 6.3).** Nur Bearbeitungsvermerke.

#### Lieferantenangebot (`supplierOffer`) und Angebotsposition (`supplierOfferItem`)

**Zweck.** Die Antwort eines Lieferanten auf eine Einladung: Verfügbarkeit,
Menge, Preis — und, soweit vorhanden, Kandidaten. **Abgrenzung / Festlegung:**
Ein Angebot darf auch ohne Kandidaten abgegeben werden (reine Verfügbarkeits-
und Preismeldung); die Profilvorschläge sind eigene Objekte (3.6) und können
nachreichbar sein.

**Angebot**

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Angebotsnummer | `offerNumber` | Text, eindeutig je Lieferant | Pflicht | |
| Einladung | `tenderInvitationRef` | Verweis | Pflicht | bestimmt Ausschreibung und Anfrage |
| Lieferant | `supplierRef` | Verweis | Pflicht | abgeleitet aus der Einladung, zur Sichtbarkeitsprüfung mitgeführt |
| Verfügbar ab | `availableFrom` | Datum | Pflicht | |
| Angebotene Anzahl | `offeredHeadcount` | Ganzzahl ≥ 1 | Pflicht | darf unter `headcount` der Anfrage liegen |
| Bindefrist | `offerValidUntil` | Zeitpunkt | optional | |
| Bemerkung | `note` | Text | optional | für den Kunden nur im Umfang von [18] |
| Eingereicht am | `submittedAt` | Zeitpunkt | Pflicht ab Status „eingereicht" | |
| Gesichtet am | `reviewedAt` | Zeitpunkt | optional | ab hier keine Änderung mehr durch `LD` ([19]) |
| Zurückgezogen am | `withdrawnAt` | Zeitpunkt | optional | |
| Status | `status` | siehe 4.2 | Pflicht | |

**Angebotsposition**

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Angebot | `supplierOfferRef` | Verweis | Pflicht | |
| Qualifikationsstufe | `qualificationLevel` | Katalogwert | Pflicht | |
| Anzahl | `headcount` | Ganzzahl ≥ 1 | Pflicht | |
| Verrechnungssatz | `hourlyRate` | Betrag je Stunde | Pflicht | der Satz der am Angebotstag gültigen Preisanlage des Kunden (3.3) — **vorbelegt, nicht frei gewählt**: der Preis steht vertraglich fest, das Angebot bietet Verfügbarkeit und Kandidaten an |
| Preisposition | `rateCardItemRef` | Verweis (3.3) | Pflicht | die Position, aus der der Satz kommt |
| Abweichungsgrund | `rateDeviationReason` | Text | Pflicht bei Abweichung | eine Abweichung ist nur **nach oben** möglich und im Angebot nur eine **Anfrage** (*Frage 37*: „In Einzelfällen können höhere Preise angefragt werden"); genehmigt wird sie erst am Einsatz, von beiden Seiten (*Frage 17*, 3.7) |
| Zuschläge | `premiumRates` | Liste (Zuschlagsart, Wert) | optional | Zuschlagsarten aus 3.8 |

**Mandant und Eigentümer.** Lieferantenmandant. Der `LD` legt an, ändert bis
zur Sichtung ([19]), reicht ein und zieht zurück ([20]); der `MA` kann sperren
oder stornieren, aber nicht inhaltlich ändern (2.1). Der Kunde sieht fachliche
Inhalte, Preisbestandteile nur im Umfang von [18].

**Beziehungen.** 1 Einladung : 0..1 Angebot · 1 Angebot : n Angebotspositionen
· 1 Angebot : n Profilvorschläge (3.6, auch null).

**Statusmodell.** → **4.2** (eingereicht → gesichtet → Interview → zugesagt →
abgelehnt → zurückgezogen).

**Datenkategorie (→ 6.3).** Keine Kandidatendaten im Angebot selbst; die
Personendaten stehen ausschließlich in 3.6.

> *(Frage 11, entschieden und umgesetzt)* Dem Kunden wird angezeigt, **welcher** Lieferant ein
> Angebot abgegeben hat, oder ob der Vendor Manager als einziger sichtbarer
> Vertragspartner auftritt, ist offen. Das Objekt trägt `supplierRef` in jedem
> Fall — die Zuordnung ist für die Abrechnung und die AÜG-Prüfungen zwingend.
> Offen ist allein die **Anzeige**; sie wird in 2.3 und 6.4 entschieden, nicht
> durch ein zusätzliches Feld.

### 3.6 Kandidat / Profilvorschlag

#### Kandidat (`candidate`)

**Zweck.** Eine Person, die ein Lieferant für Überlassungen führt.
**Abgrenzung:** Der Kandidat ist die Person **beim Lieferanten**; das Vorlegen
auf eine konkrete Anfrage ist der Profilvorschlag. Wird der Kandidat besetzt,
ist er im Einsatz (3.7) der Leiharbeitnehmer — dieselbe Person, anderes Objekt.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Kandidatennummer | `candidateNumber` | Text, eindeutig je Lieferant | Pflicht | |
| Lieferant | `supplierRef` | Verweis (3.2) | Pflicht | |
| Vorname / Name | `givenName` / `familyName` | Text | Pflicht | Klardaten; Sichtbarkeit nach 6.4 |
| Geburtsdatum | `dateOfBirth` | Datum | Pflicht | nötig für Identitätsabgleich (unten) und Drehtürprüfung (5.3) |
| Kontaktdaten | `contactData` | E-Mail, Telefon | optional | für den Kunden nur nach Zusage ([23]) |
| Pseudonym | `pseudonym` | Text | Pflicht | Anzeigeform für das pseudonymisierte Profil (6.4); **vorbelegt Vorname + erster Buchstabe des Nachnamens**, überschreibbar durch den Vendor Manager ([22]) |
| Qualifikationen | `qualifications` | Liste (Qualifikation, Nachweis) | optional | Nachweise als Dokumente (3.10) |
| Beschäftigungsverhältnis | `employmentStatusWithSupplier` | `employed`, `applicant` | Pflicht | Überlassung setzt ein Arbeitsverhältnis beim Verleiher voraus; Prüfzeitpunkt in 5.3 |
| Beschäftigt seit | `employedSince` | Datum | Pflicht bei `employed` | |
| Arbeitserlaubnis erforderlich | `workPermitRequired` | ja/nein | Pflicht | Nachweis als Dokument (3.10) |
| Erklärung zur Vorbeschäftigung | `previousEmploymentDeclaration` | Erklärung (Datum, Inhalt) | optional; vor dem Übergang des Einsatzes nach `planned` erforderlich (5.3.1) | Grundlage der Drehtürprüfung. **Herkunft und Form sind in 5.3.1 festgelegt:** Erklärung des Kandidaten, vom Verleiher eingeholt, mit Angabe, ob in den letzten sechs Monaten ein Arbeitsverhältnis beim Entleiher oder im Konzern bestand, dem Ende dieses Verhältnisses und dem Datum der Erklärung |
| Personenidentität | `workerIdentityRef` | Verweis (unten) | optional | nur beim Vendor Manager sichtbar |
| Status | `status` | `active`, `inactive` | Pflicht | kein Modell in Kapitel 4; der Vorgangsstatus hängt am Profilvorschlag |

**Mandant und Eigentümer.** Lieferantenmandant; der Lieferant ist Eigentümer
der Personendaten. Der Vendor Manager darf **nicht** die fachlichen Angaben des
Lieferanten ändern, sondern nur Pseudonymisierung und Sichtbarkeitsfreigabe
([22]). Der Kunde sieht den Kandidaten nur im Umfang der Datenminimierung
([23], 6.4).

**Beziehungen.** n Kandidaten : 1 Lieferant · 1 Kandidat : n Profilvorschläge ·
1 Kandidat : n Einsätze (auch **gleichzeitig** beim selben Kunden, 3.7) ·
1 Kandidat : n Dokumente (3.10) · n Kandidaten : 0..1 Personenidentität.

**Statusmodell.** Keines in Kapitel 4; die Vorgangsstatus stehen am
Profilvorschlag (4.2) und am Einsatz (4.3).

**Datenkategorie (→ 6.3).** **Der sensibelste Datenbestand des Systems:**
Bewerber- und Beschäftigtendaten einer natürlichen Person, einschließlich
Identifikationsmerkmalen (Name, Geburtsdatum). **Festlegung:** Der Prototyp
führt **keine** Gesundheitsdaten und keine anderen besonderen Kategorien nach
Art. 9 DSGVO im Kandidatenobjekt. Arbeitsmedizinische Eignung und ähnliche
Nachweise werden ausschließlich als *Vorliegen und Gültigkeit* geführt (3.10),
nicht inhaltlich. Löschfristen für abgelehnte Kandidaten: 6.5.

#### Profilvorschlag (`candidateSubmission`)

**Zweck.** Das Vorlegen eines Kandidaten auf eine konkrete Anfrage — der
Vorgang, der den Auswahlprozess trägt. **Abgrenzung:** Derselbe Kandidat kann
auf mehrere Anfragen vorgeschlagen werden; jeder Vorschlag hat seinen eigenen
Status und seine eigene Offenlegungsstufe.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Vorschlagsnummer | `submissionNumber` | Text | Pflicht | |
| Kandidat | `candidateRef` | Verweis | Pflicht | |
| Angebot | `supplierOfferRef` | Verweis (3.5) | Pflicht | bestimmt Einladung, Ausschreibung und Anfrage |
| Bedarfsanfrage | `demandRequestRef` | Verweis (3.4) | Pflicht | *abgeleitet*, zur Prüfung der Sichtbarkeit mitgeführt |
| Vorgelegt am | `submittedAt` | Zeitpunkt | Pflicht ab Status „eingereicht" | im Entwurf leer; die Matrix setzt mit `X[21]` einen Zustand `draft` voraus |
| Verfügbar ab | `availableFrom` | Datum | Pflicht | |
| Abweichender Satz | `offeredHourlyRate` | Betrag je Stunde | optional | wenn er von der Angebotsposition abweicht; zulässig mit Begründung (Frage 17) |
| Offenlegungsstufe | `disclosureLevel` | `pseudonymized`, `identified` | Pflicht | Klardaten erst nach Zusage ([23], 6.4) |
| Dem Kunden vorgelegt am | `releasedToCustomerAt` | Zeitpunkt | optional | Freigabe durch `MD` ([22]) |
| Interview | `interviewScheduledAt` | Zeitpunkt | optional | |
| Entscheidung | `decision` | `accepted`, `rejected` | optional | fachlich durch `KB` ([24]) |
| Entscheidungsgrund | `decisionReason` | Text | Pflicht bei `rejected` | enthält **nie** Bezug auf ein fremdes Angebot (2.3, Regel 3) |
| Entschieden am / von | `decidedAt` / `decidedBy` | Zeitpunkt / Verweis | Pflicht bei Entscheidung | |
| Zurückgezogen am | `withdrawnAt` | Zeitpunkt | optional | durch `LD` ([20]) |
| Status | `status` | siehe 4.2 | Pflicht | |

**Mandant und Eigentümer.** Lieferantenmandant (der Vorschlag ist die Handlung
des Lieferanten), mit Statusführung gegenüber dem Kunden durch den `MD` ([17])
und fachlicher Entscheidung durch den `KB` ([24]).

**Beziehungen.** n Profilvorschläge : 1 Kandidat · n Profilvorschläge :
1 Angebot · 1 Profilvorschlag : 0..1 Einsatz (3.7).

**Statusmodell.** → **4.2** (eingereicht → gesichtet → Interview → zugesagt →
abgelehnt → zurückgezogen).

**Datenkategorie (→ 6.3).** Personenbezogen über den Kandidaten; die
Offenlegungsstufe ist die technische Umsetzung der Datenminimierung aus 6.4.
Jeder Zugriff auf Klardaten ist zu protokollieren (3.12).

#### Personenidentität (`workerIdentity`)

**Zweck.** Die betreiberseitige Information, dass Kandidatensätze
verschiedener Lieferanten **dieselbe Person** betreffen. Ohne dieses Objekt
sind die Zählung der Höchstüberlassungsdauer über Lieferanten und Kunden hinweg
(5.1), die Equal-Pay-Fristen (5.2), die Drehtürprüfung (5.3) und die Erkennung
von Doppelvorschlägen (2.3, Regel 4) **nicht möglich**.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Identitätsnummer | `identityNumber` | Text, betreiberweit eindeutig | Pflicht | nie an Kunden oder Lieferanten weitergegeben |
| Abgleichmerkmale | `matchingAttributes` | Name, Geburtsdatum, Geburtsort | Pflicht | **abschließender** Merkmalssatz (Entscheidung zu offener Frage 18); keine Sozialversicherungs-, Steuer- oder Ausweisnummern |
| Verknüpfte Kandidaten | `linkedCandidates` | Liste von Verweisen (3.6) | mindestens einer | lieferantenübergreifend |
| Bestätigt am / von | `confirmedAt` / `confirmedBy` | Zeitpunkt / Verweis | Pflicht bei bestätigter Verknüpfung | maschinelle Vorschläge werden manuell bestätigt |
| Verknüpfungshistorie | `mergeHistory` | Liste (Zeitpunkt, Handlung, Begründung) | Pflicht ab erster Änderung | Zusammenführen und Trennen bleiben nachvollziehbar |

**Mandant und Eigentümer.** **Ausschließlich Vendor-Manager-Mandant.** Kunden und
Lieferanten sehen das Objekt nicht und erfahren auch nicht, dass es existiert
(Fußnote [43] in 2.2, 2.3 Regel 4). Ergebnisse daraus erreichen sie nur als
Information oder Sperre zum eigenen Vorgang — nie als Historie.

**Beziehungen.** 1 Personenidentität : n Kandidaten · 1 Personenidentität :
n Einsätze (mittelbar, über die Kandidaten) — sie ist der Schlüssel, über den
5.1 über Lieferanten und Kunden hinweg zählt.

**Statusmodell.** Keines.

**Datenkategorie (→ 6.3).** **Die kritischste Kategorie des Modells:**
mandantenübergreifende Identifikationsdaten einer natürlichen Person. Die
Rechtsgrundlage ist in 6.1 und 6.3 zu bestimmen; die Zweckbindung ist eng auf
die AÜG-Prüfungen zu begrenzen.

> **Entschieden (vormals offene Frage 18).** Der Vendor Manager **führt** die
> Personenidentität. Der Merkmalssatz für den Abgleich ist **abschließend**:
> Name, Geburtsdatum, Geburtsort. Keine Sozialversicherungsnummer, keine
> Steuer-Identifikationsnummer, keine Ausweisnummer. Das Verfahren:
>
> 1. Der Abgleich **schlägt vor**, er verknüpft nicht selbst. Jede Verknüpfung
>    wird von einer Person beim Vendor Manager bestätigt (`confirmedAt`,
>    `confirmedBy`) — ein maschineller Treffer allein löst keine AÜG-Prüfung
>    aus.
> 2. Zusammenführen und Trennen sind in `mergeHistory` mit Begründung
>    festzuhalten; eine falsche Verknüpfung muss rückholbar sein, ohne die
>    Historie zu verlieren.
> 3. Die **Zweckbindung ist eng**: ausschließlich die Prüfungen aus 5.1, 5.2
>    und 5.3 sowie die Erkennung von Doppelvorschlägen (2.3, Regel 4). Keine
>    Nutzung für Auswertungen, Bewertungen oder Lieferantenvergleiche.
> 4. Kunden und Lieferanten sehen das Objekt und seine Existenz nicht ([43]);
>    Ergebnisse erreichen sie nur als Information oder Sperre zum eigenen
>    Vorgang.
>
> **Offen bleibt die Rechtsgrundlage** — Verantwortlichkeit, Rechtsgrundlage
> nach Art. 6 DSGVO, Informationspflicht gegenüber dem Leiharbeitnehmer und
> Löschfrist sind in 6.1, 6.3 und 6.5 zu bestimmen und **juristisch zu
> prüfen** (neue offene Frage 25). Die fachliche Entscheidung steht, die
> rechtliche Absicherung nicht.

### 3.7 Einsatz (Überlassung) mit Laufzeit, Verlängerung, Beendigung

#### Einsatz (`assignment`)

**Zweck.** Die konkrete Überlassung einer Person an einen Kunden für einen
Zeitraum — das zentrale Objekt für die AÜG-Fristen und für die Abrechnung.
**Abgrenzung:** Ein Einsatz ist **eine** Person bei **einem** Kunden an **einem**
Standort. Mehrere Köpfe einer Anfrage ergeben mehrere Einsätze.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Einsatznummer | `assignmentNumber` | Text, betreiberweit eindeutig | Pflicht | |
| Kunde | `customerRef` | Verweis (3.1) | Pflicht | Bezugspunkt der Höchstüberlassungsdauer (5.1) |
| Standort | `siteRef` | Verweis (3.1) | Pflicht | Einsatzort (5.3) |
| Kostenstelle | `costCenterRef` | Verweis (3.1) | Pflicht | für Lieferanten nicht sichtbar |
| Lieferant | `supplierRef` | Verweis (3.2) | Pflicht | wird dem Kunden angezeigt (Frage 11) |
| Kandidat | `candidateRef` | Verweis (3.6) | Pflicht | |
| Personenidentität | `workerIdentityRef` | Verweis (3.6) | Pflicht ab Status `planned` | nur Vendor-Manager-Sicht; Grundlage der Zählung nach 5.1 |
| Bedarfsanfrage | `demandRequestRef` | Verweis (3.4) | optional | leer bei Einsatz ohne vorangegangene Anfrage |
| Profilvorschlag | `candidateSubmissionRef` | Verweis (3.6) | optional | |
| Tätigkeitsbeschreibung | `activityDescription` | Text | Pflicht | Konkretisierungspflicht (5.3); **nicht** nur ein Verweis auf die Anfrage |
| Geplanter Beginn / Ende | `plannedStartDate` / `plannedEndDate` | Datum | `plannedStartDate` Pflicht | |
| Tatsächlicher Beginn / Ende | `actualStartDate` / `actualEndDate` | Datum | optional | |
| Wochenstunden | `weeklyHours` | Dezimalzahl | Pflicht | |
| Schichtmodell | `shiftModel` | Katalogwert | optional | Freitext zur Einsatzbeschreibung; die **rechenbare** Vorgabe ist das Zeitmodell darunter |
| Zeitmodell | `timeModelRef` | Verweis (3.8) | optional | **Vorbelegung** der Zeitpositionen dieses Einsatzes (*Frage 60*): eine Person arbeitet in der Regel in **einer** Schicht. Je Zeitposition änderbar, damit ein Schichtwechsel keinen zweiten Einsatz verlangt. Das Modell muss zum `siteRef` des Einsatzes gehören. Leer heißt: keine Vorgabe, die Stunden sind die erfassten (3.8) |
| Überlassungsvertrag | `temporaryWorkAgreementRef` | Verweis (3.3) | Pflicht | der AÜV zwischen `customerRef` und `supplierRef`; der Einsatz ist dessen **Konkretisierung** (§ 1 Abs. 1 Satz 6 AÜG) und stützt damit K1 in 5.3.3 |
| Qualifikationsstufe | `qualificationLevel` | Katalogwert | Pflicht | bestimmt zusammen mit `siteRef` die Preisposition in der jeweils gültigen Preisanlage des Kunden (3.3). **Ein Satz wird am Einsatz nicht gespeichert** — er wird je Leistungstag aufgelöst, weil eine Preisrunde ab Stichtag für alle Einsätze gilt |
| Abweichender Satz | `agreedHourlyRate` | Betrag je Stunde | optional | nur **nach oben**, mit Begründung, von beiden Seiten genehmigt (*Frage 17*); gilt dann anstelle der Preisanlage |
| Abweichungsgrund | `rateDeviationReason` | Text | Pflicht bei Abweichung | |
| Abweichung genehmigt (Kunde) | `rateDeviationApprovedAt` / `rateDeviationApprovedById` | Zeitpunkt / Verweis auf `user` | Pflicht bei Abweichung | `KG` — er zahlt sie (*Frage 17*) |
| Abweichung genehmigt (Vendor Manager) | `rateDeviationOperatorApprovedAt` / `rateDeviationOperatorApprovedById` | Zeitpunkt / Verweis auf `user` | Pflicht bei Abweichung | `MA`; **nicht** dieselbe Person wie die Kundengenehmigung, schon weil sie verschiedenen Mandanten gehören |
| Vergleichsentgelt | `comparableWage` | Betrag je Stunde | Pflicht ab `equalPayDueDate` | erbt beim Anlegen aus dem Vergleichsentgelt des Standorts zur Tätigkeit (3.3); eine Abweichung ist mit Begründung möglich und wird protokolliert |
| Equal-Pay-Fälligkeit | `equalPayDueDate` | Datum | *abgeleitet* | Ergebnis aus 5.2 |
| Fristende Höchstüberlassung | `maxDurationEndDate` | Datum | *abgeleitet* | Ergebnis aus 5.1 |
| Angerechnete Dauer | `countedDurationDays` | Ganzzahl, Tage | *abgeleitet* | einschließlich Vorläufern derselben Person beim selben Kunden |
| Beendigungsgrund | `terminationReason` | Text | Pflicht bei vorzeitiger Beendigung | |
| Beendigung beantragt von | `terminationRequestedBy` | Verweis auf `user` | Pflicht bei Antrag | `KB` ([25]), `LD` ([25]) oder `MD`; erfasst wird der Antrag vom Vendor Manager (Frage 39) |
| Beendigung genehmigt am / von | `terminationApprovedAt` / `terminationApprovedById` | Zeitpunkt / Verweis auf `user` | Pflicht bei Antrag der **Kundenseite** | Genehmigung durch `KG` ([26]), Vorbedingung in 4.3 |
| Status | `status` | siehe 4.3 | Pflicht | |
| Fremdsystemkennung | `externalReference` | Text | optional | Kennung im Fremdsystem; im Prototyp keine Anbindung an ERP oder HR4YOU (Frage 7) |

> **Umgebaut (03.12.2026, Frage 62).** Hier standen zwei Preiszeilen —
> „Vereinbarte Preisposition" (Einkaufsseite) und „Kundenseitige Preisposition"
> (Verkaufsseite). Sie setzten voraus, dass der Vendor Manager Stunden einkauft und
> weiterverkauft; das tut er nicht (1.2). An ihre Stelle treten der
> **Überlassungsvertrag** und die **Qualifikationsstufe**: der Einsatz sagt, *wer
> unter welchem Vertrag welche Qualifikation* erbringt, und der Preis kommt aus
> der Preisanlage des Kunden — je Leistungstag, nicht einmal beim Anlegen.

**Mandant und Eigentümer.** Der Einsatz ist das Objekt an der Nahtstelle und
gehört dem **Vendor-Manager-Mandanten**; er ist gleichzeitig dem Kunden und dem
Lieferanten zugänglich, jedem nur im eigenen Umfang (Fußnoten [2] und [7]).
Anlegen, verlängern und beenden führt der `MD` aus; Kunde und Lieferant
beantragen ([25]), der Kunde genehmigt im Rahmen von 4.3 ([26]).

**Beziehungen.** n Einsätze : 1 Bedarfsanfrage · 1 Einsatz : 0..1
Profilvorschlag · n Einsätze : 1 Kandidat · 1 Einsatz : n Verlängerungen ·
1 Einsatz : n Unterbrechungen · 1 Einsatz : n Stundenjournale (3.8) · 1 Einsatz :
n Aufstellungspositionen (3.9) · 1 Einsatz : n Dokumente (3.10, z. B.
Unterweisung) · n Einsätze : 1 Überlassungsvertrag (3.3).

**Statusmodell.** → **4.3** (geplant → aktiv → unterbrochen → verlängert →
beendet → vorzeitig beendet).

**Datenkategorie (→ 6.3).** Beschäftigtendaten mit Arbeitsort und Arbeitszeit,
verknüpft mit Entgeltbezug über `comparableWage`. Löschfrist für beendete
Einsätze: 6.5.

> **Zur Asymmetrie zwischen Verlängerung und Beendigung.** Die Verlängerung ist
> ein eigener Vorgang (`assignmentExtension`, unten), die vorzeitige Beendigung
> dagegen nur ein Feldersatz am Einsatz (`terminationReason`,
> `terminationRequestedBy`). Ein beantragter, noch nicht entschiedener
> Beendigungsvorgang hat deshalb keinen eigenen Zustand — der Einsatz bleibt
> `active`, bis die Beendigung wirksam wird (4.3.1). Das ist bewusst so: die
> Verlängerung ändert die Laufzeit und damit Kosten und Fristen und wird
> **immer** genehmigt ([26]), die Beendigung wird je nach antragstellender
> Seite genehmigt oder nur unterrichtet. Soll die Beendigung später mehrstufig
> genehmigt werden, ist hier ein Vorgang analog `assignmentExtension`
> nachzutragen.

#### Verlängerung (`assignmentExtension`)

**Zweck.** Die Verschiebung des Einsatzendes nach hinten, als eigener,
protokollierter Vorgang. **Abgrenzung:** keine stille Änderung von
`plannedEndDate` — jede Verlängerung ist ein Satz mit Antrag, Genehmigung und
Wirksamkeit und löst die AÜG-Prüfungen aus (4.7).

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Einsatz | `assignmentRef` | Verweis | Pflicht | |
| Neues Ende | `newEndDate` | Datum | Pflicht | muss nach dem bisherigen Ende liegen |
| Begründung | `reason` | Text | Pflicht | |
| Beantragt am / von | `requestedAt` / `requestedBy` | Zeitpunkt / Verweis | Pflicht | `KB` oder `LD` ([25]) |
| Genehmigt am / von | `approvedAt` / `approvedBy` | Zeitpunkt / Verweis | Pflicht ab Genehmigung | `KG`, soweit 4.3 es der Kundenseite zuweist ([26]) |
| Wirksam gesetzt am / von | `effectiveAt` / `effectiveBy` | Zeitpunkt / Verweis | Pflicht ab Wirksamkeit | `MD` ([25]) |
| Prüfergebnis | `ruleCheckResult` | Information, Warnung, Sperre | *abgeleitet* | Ergebnis der AÜG-Prüfung (5.1, 5.5) |
| Status | `status` | siehe 4.3 | Pflicht | |

**Mandant und Eigentümer.** Wie der Einsatz. Die Verlängerung **teilt die
Matrixzeile des Einsatzes** (2.2, Lesart).

**Beziehungen.** n Verlängerungen : 1 Einsatz.

**Statusmodell.** → **4.3**.

**Datenkategorie (→ 6.3).** Wie der Einsatz.

#### Unterbrechung (`assignmentInterruption`)

**Zweck.** Eine dokumentierte Unterbrechung der Überlassung. Sie ist fachlich
notwendig, weil eine Unterbrechung von mehr als drei Monaten die Zählung der
Höchstüberlassungsdauer zurücksetzt (5.1).

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Einsatz | `assignmentRef` | Verweis | Pflicht | |
| Von / bis | `interruptionFrom` / `interruptionTo` | Datum | `interruptionFrom` Pflicht | `interruptionTo` leer = läuft noch |
| Grund | `reason` | Katalogwert + Text | Pflicht | |
| Zählwirksam | `countsAsReset` | ja/nein | *abgeleitet* | Ergebnis der Rechenvorschrift aus 5.1 |

**Festlegung und Grenze.** Dieses Objekt erfasst **dokumentierte**
Unterbrechungen innerhalb eines laufenden Einsatzes. Ob auch die Lücke
**zwischen** zwei Einsätzen derselben Person beim selben Kunden als
Unterbrechung zählt, ist eine Rechenfrage von 5.1 und keine Frage des
Datenmodells — die Lücke ergibt sich aus den Einsatzdaten und braucht kein
eigenes Objekt. **5.1.4 hat entschieden:** beide Fälle werden nach derselben
Drei-Monats-Regel bewertet, die Lücke zwischen zwei Einsätzen ohne eigenes
Objekt aus den Einsatzdaten.

**Beziehungen.** n Unterbrechungen : 1 Einsatz. Teilt die Matrixzeile des
Einsatzes.

**Statusmodell.** Keines; relevant ist der Zeitraum. Der Einsatzstatus
„unterbrochen" steht in 4.3.

**Datenkategorie (→ 6.3).** Der Unterbrechungsgrund kann auf Abwesenheitsgründe
hinauslaufen und damit auf Gesundheitsdaten. Er bleibt deshalb eine
**Kategorie** ohne medizinischen Gehalt — die Zeiterfassung führt seit der
Entscheidung zu *Frage 21* überhaupt keine Abwesenheitsart mehr (3.8), und die
Unterbrechung ist die einzige Stelle, an der Nichtleistung überhaupt sichtbar
wird. Was sie über die Person sagt, soll sie deshalb nicht präzisieren.

> **Entschieden (vormals offene Frage 19).** Mehrere **gleichzeitige** Einsätze
> derselben Person beim selben Kunden sind **zulässig** (Teilzeit über zwei
> Kostenstellen). Für die Höchstüberlassungsdauer zählt 5.1 **Kalendertage der
> Überlassung an denselben Entleiher**: ein Tag, an dem zwei Einsätze laufen,
> zählt genau **einmal**. Nicht gezählt werden Stunden, und nicht summiert wird
> je Einsatz — sonst wäre die Grenze bei Teilzeit über zwei Kostenstellen nach
> der Hälfte der Zeit erreicht. Die Zählung läuft über die Personenidentität
> (3.6), nicht über den Kandidatensatz eines Lieferanten.

### 3.8 Stundenjournal, Zeitmodell, Zeitposition, Zuschlagsart

> **Zur Benennung (Entscheidung zu _Frage 47_).** Der Fachbegriff ist
> **Stundenjournal**; der Bezeichner bleibt `timesheet`, weil er beide
> Benennungen gleich gut trägt. „Stundenzettel“ kommt in Dokument und Code
> nicht mehr vor (fachliche Prüfung, 27.11.2026).

#### Zeitmodell (`timeModel`)

**Zweck.** Die Vorgabe des **Kunden**, wann an einem Standort gearbeitet und
wann Pause gemacht wird (Entscheidung zu *Frage 50*: „Vorgabe der Zeitmodelle
— Arbeits- und Pausenzeiten — durch den Kunden"). Das Modell entscheidet zwei
Dinge, die vorher offen waren: **wie** die Stunden einer Position zustande
kommen und **wo** die Pause liegt.

**Abgrenzung.** Das Zeitmodell ist **keine** Zeiterfassung und **kein**
Dienstplan. Es sagt, welche Zeiten gelten — nicht, wer wann anwesend war. Die
Anwesenheit steht in der Zeitposition.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Bezeichnung | `name` | Text | Pflicht | z. B. „Frühschicht Halle 2“ |
| Standort | `siteRef` | Verweis (3.1) | Pflicht | das Modell gehört dem Einsatzort, nicht dem Einsatz |
| Erfassungsart | `recordingMode` | `shiftSchedule`, `actualMinutes` | Pflicht | siehe unten |
| Arbeitszeitfenster | `windows` | Liste von `timeModelWindow` | Pflicht bei `shiftSchedule` | je Wochentag Beginn und Ende |
| Pausenfenster | `breaks` | Liste von `timeModelBreak` | optional | je Wochentag Beginn und Ende — die **Lage**, nicht nur die Dauer |
| Gültig von / bis | `validFrom` / `validTo` | Datum | `validFrom` Pflicht | ein Modell wird nie geändert, sondern abgelöst (3.0) |
| Fremdsystemkennung | `externalReference` | Text | optional | Kennung im Fremdsystem (Frage 7) |

**Arbeitszeitfenster (`timeModelWindow`) und Pausenfenster (`timeModelBreak`)**
tragen dieselben drei Felder:

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Wochentag | `weekday` | 0 = Sonntag … 6 = Samstag | Pflicht | je Wochentag höchstens **ein** Arbeitszeitfenster; Pausenfenster mehrere |
| Beginn / Ende | `fromMinute` / `toMinute` | Minuten seit Mitternacht | Pflicht | `toMinute` ≤ `fromMinute` heißt Überschreitung von Mitternacht — die Nachtschicht gehört dem Tag ihres **Beginns**, wie die Zeitposition (3.8) |

**Invarianten.** Ein Pausenfenster liegt **innerhalb** des Arbeitszeitfensters
seines Wochentags, und zwei Pausenfenster desselben Tages überlappen nicht.
Beides ist dieselbe Forderung wie an den Zeitpositionen: eine Pause außerhalb
der Arbeitszeit ist keine, und dieselbe Minute zweimal abzuziehen wäre
falsch.

**Die zwei Erfassungsarten** (Entscheidung zu *Frage 48*: „mal Schichtmodelle,
bei denen die Arbeitszeiten definiert sind, unabhängig um wie viel früher man
einstempelt; mal minutengenaue Zeiterfassung"):

| Erfassungsart | Was gilt als Stunde | Rundung |
|---|---|---|
| `shiftSchedule` | die **Sollzeit** des Fensters abzüglich der Pausenfenster — unabhängig davon, wann eingestempelt wurde | **keine**: es gibt nichts zu runden, die Zahl kommt aus dem Modell |
| `actualMinutes` | die **tatsächliche** Zeit der Position (Ende − Beginn − Pause) | nach der Vereinbarung im Überlassungsvertrag, vorbelegt Viertelstunde, kaufmännisch, je Kalendertag (3.3, *Frage 48*) |

Damit ist die Rundungsfrage **an die richtige Stelle gerückt**: sie stellt sich
nur bei minutengenauer Erfassung. Ein Schichtmodell rundet nicht — es
vereinbart.

**Wirkung auf die Zuschläge** (Entscheidung zu *Frage 50*). Bei
`derivationBasis = timeOfDay` entscheidet die **Lage** der Pause über die
Zuschlagsstunden: eine halbe Stunde Pause um 01:00 verringert die
Nachtstunden, eine um 19:00 nicht. Trägt der Standort ein Zeitmodell mit
Pausenfenstern, ist die Lage **bekannt** und die Überdeckung exakt rechenbar.
Ohne Modell bleibt es bei der Brutto-Rechnung mit Begrenzung auf die bezahlten
Stunden der Position — mehr Zuschlagsstunden als Arbeitsstunden wären in jedem
Fall falsch.

**Mandant und Eigentümer.** Der Kunde gibt das Modell vor; geführt wird es am
Standort und damit im **Kundenmandanten**. Angelegt und geändert wird es wie
die übrigen Kundenstammdaten vom Vendor Manager (Frage 12). Der Lieferant sieht es,
soweit er den Standort sieht — er braucht es, um Zeiten richtig zu erfassen.

**Statusmodell.** Keines. Das Zeitmodell ist Stammdatum mit Gültigkeitszeitraum
(3.0), kein Vorgang.

**Datenkategorie (→ 6.3).** Keine Personendaten. Das Modell beschreibt einen
Arbeitsplatz, keine Person.

#### Stundenjournal (`timesheet`)

**Zweck.** Die Zusammenfassung der Zeiten **eines** Einsatzes für **einen**
Abrechnungszeitraum — der Gegenstand der Genehmigung. **Abgrenzung:** Das
Stundenjournal wird genehmigt, nicht die einzelne Zeitposition
(Fußnote [44] in 2.2).

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Journalnummer | `timesheetNumber` | Text | Pflicht | |
| Einsatz | `assignmentRef` | Verweis (3.7) | Pflicht | |
| Abrechnungsperiode | `billingPeriodRef` | Verweis (3.9) | Pflicht | |
| Zeitraum von / bis | `periodFrom` / `periodTo` | Datum | Pflicht | innerhalb der Abrechnungsperiode |
| Erfasst von | `recordedBy` | Verweis auf `user` | Pflicht | `LD` im Namen des Leiharbeitnehmers ([27]); dieser hat keinen eigenen Zugang (Frage 4) |
| Eingereicht am / von | `submittedAt` / `submittedBy` | Zeitpunkt / Verweis | Pflicht ab Status „eingereicht" | |
| Summe Stunden | `totalHours` | Dezimalzahl | *abgeleitet* | Summe der Zeitpositionen |
| Summe je Zuschlagsart | `totalPremiumHours` | Liste (Zuschlagsart, Stunden) | *abgeleitet* | Grundlage der Aufstellungspositionen (3.9) |
| Freigabeschritte | `approvals` | Liste von `timesheetApproval` | Pflicht ab Einreichung | erzeugt aus `timesheetApprovalConfig` des Kunden (3.1); Vorbelegung zwei Stufen, Kundenseite dann Vendor Manager (4.4) |
| Journaleingang | `journalReceiptRef` | Verweis auf `journalReceipt` | Pflicht bei `customerApprovalMode = journalReceipt` | der Beleg, der die **Kundenstufe** erfüllt (4.4, *Frage 47*) |
| Endgültig genehmigt am / von | `approvedAt` / `approvedBy` | Zeitpunkt / Verweis | Pflicht ab Status „genehmigt" | der letzte Freigabeschritt |
| Ablehnungsgrund | `rejectionReason` | Text | Pflicht bei Ablehnung | |
| Korrekturfassung zu | `correctionOf` | Verweis auf `timesheet` | optional | genehmigte Zeiten werden nur über eine Korrekturfassung geändert ([28], 4.4) |
| Status | `status` | siehe 4.4 | Pflicht | |
| Fremdsystemkennung | `externalReference` | Text | optional | Kennung im Fremdsystem; im Prototyp keine Anbindung an ERP oder HR4YOU (Frage 7) |

**Mandant und Eigentümer.** Das Stundenjournal entsteht auf der Lieferanten-
bzw. Arbeitnehmerseite und wird kundenseitig genehmigt; geführt wird er im
**Vendor-Manager-Mandanten**, weil er beide Seiten verbindet und Grundlage beider
Belegseiten ist (3.9). Erfassung: Leiharbeitnehmer oder `LD` ([27]);
Korrekturen nur mit Begründung und Protokolleintrag ([28]).

**Beziehungen.** n Stundenjournale : 1 Einsatz · n Stundenjournale :
1 Abrechnungsperiode · 1 Stundenjournal : n Zeitpositionen · 1 Stundenjournal :
n Freigabeschritte · 1 Stundenjournal : n Aufstellungspositionen (3.9) ·
1 Stundenjournal : 0..1 Korrekturfassung.

**Statusmodell.** → **4.4** (erfasst → eingereicht → in Prüfung → genehmigt →
abgelehnt → korrigiert).

**Datenkategorie (→ 6.3).** Arbeitszeitdaten einer natürlichen Person. Mit der
Entscheidung zu *Frage 21* trägt das Journal **nur produktive Zeiten**: es ist
damit kein Bild der Abwesenheit, und aus einem Tag ohne Position folgt nichts
über die Person. Zusammen mit dem Einsatz ergibt es ein Bild der
**Anwesenheit** — das bleibt ein Beschäftigtendatum und unterliegt der
Zweckbindung aus 6.3.

#### Freigabeschritt (`timesheetApproval`)

**Zweck.** Eine Stufe der Genehmigung. Das Objekt existiert, damit die Zahl der
Stufen **nicht** im Datenmodell festgeschrieben ist: sie kommt aus
`timesheetApprovalConfig` des Kunden (3.1), und ein Kunde mit einer Stufe
braucht dasselbe Modell wie ein Kunde mit drei.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Stundenjournal | `timesheetRef` | Verweis | Pflicht | |
| Stufe | `level` | Ganzzahl ≥ 1 | Pflicht | |
| Zuständige Rolle | `assignedRoleCode` | Rollenkürzel (2.1) | Pflicht | aus der Stufenfolge des Kunden (3.1) **kopiert**, nicht verwiesen: eine spätere Änderung der Konfiguration darf ein laufendes Journal nicht umhängen |
| Seite | `side` | `customer`, `operator` | *abgeleitet* | aus `appliesToTenantType` der Rolle (2.1). Kein eigener Wert — die Angabe macht nur lesbar, dass jede Stufenfolge **mindestens eine** Kundenstufe braucht (4.4) |
| Entscheidung | `decision` | `approved`, `rejected` | optional | leer = offen |
| Entschieden am / von | `decidedAt` / `decidedBy` | Zeitpunkt / Verweis | Pflicht bei Entscheidung | |
| Vertretungsvermerk | `delegationRef` | Verweis (3.11) | optional | Handlung in Vertretung (2.4, Regel 6) |
| Bemerkung | `comment` | Text | optional | |

**Mandant und Eigentümer.** Wie das Stundenjournal; **teilt dessen
Matrixzeile**. Bei einstufiger Genehmigung existiert genau ein Satz — das
Objekt bleibt dann trivial, aber die Struktur muss nicht geändert werden.

**Statusmodell.** Teil von **4.4**.

**Datenkategorie (→ 6.3).** Beschäftigtendaten der entscheidenden Person.

#### Journaleingang (`journalReceipt`)

**Zweck.** Der Beleg, dass das Stundenjournal **vom Kunden** eingegangen ist —
und damit, dass er die Stunden geprüft und freigegeben hat. Entscheidung zu
*Frage 47*: „Das Zumailen der Stundenjournale entspricht gleich der Freigabe
der Stunden durch den Entleihbetrieb" (fachliche Prüfung, 27.11.2026). Eine
**Unterschrift gibt es nicht**.

**Warum ein eigenes Objekt.** Weil die Freigabe sonst nirgends stünde. Sie
geschieht außerhalb des Systems; was das System führen kann, ist der Beleg —
von wem, wann, woraus. Ohne ihn wäre die Kundenstufe ein Haken ohne Grundlage.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Eingegangen am | `receivedAt` | Zeitpunkt | Pflicht | Zeitpunkt des Eingangs, nicht der Erfassung |
| Absender beim Kunden | `senderName` | Text | Pflicht | die Person oder Stelle, die gesendet hat — der Kunde führt die Freigabe, also ist sie zu benennen |
| Nachweis | `documentRef` | Verweis (3.10) | Pflicht | das eingegangene Journal selbst; ein Beleg ohne Dokument belegt nichts |
| Erfasst von | `recordedBy` | Verweis auf `user` | Pflicht | `MD` oder `MA` — der Vendor Manager **erfasst** die Freigabe, er trifft sie nicht |
| Bemerkung | `comment` | Text | optional | |

**Der Stundeneingang** (Entscheidung zu *Frage 7*, Schnittstelle 1). Der Kunde
liefert die Zeiten als Stundenjournal, und das System **liest sie ein**: aus
den gelieferten Zeilen entstehen die Zeitpositionen (3.8), aus dem gelieferten
Schriftstück das Dokument (3.10, Nachweisart `timesheetJournal`) und aus
beidem der Journaleingang. Derselbe Vorgang erzeugt damit die **Zeiten** und
die **Freigabe** — sie stehen in demselben Dokument, und sie zu trennen wäre
eine erfundene Trennung (4.4).

Eine **Zeile** trägt den Tag und entweder einen Abschnitt (Beginn, Ende,
optional Pause) oder eine Tagessumme; unter einem Schichtmodell genügt der
Tag, weil die Stunden aus dem Fenster kommen (Zeitmodell, *Frage 61*). Das
Format ist im Prototyp Text, weil es keine Dateiablage gibt (*offene Fragen 1
und 2*); an der Fachlichkeit ändert das nichts — maßgeblich ist, dass jede
Zeile dieselben Invarianten durchläuft wie eine von Hand erfasste Position.

**Verteilung an die Lieferanten** (*Frage 7*, Schnittstelle 2). Sie braucht
keinen eigenen Vorgang: das Journal gehört einem **Einsatz**, und der
Lieferant dieses Einsatzes sieht es (2.2, [7]). Was eingelesen wird, ist ihm
damit bereitgestellt.

**Mandant und Eigentümer.** Wie das Journal: **Vendor-Manager-Mandant**. Der Kunde
sieht ihn an seinem Journal.

**Beziehungen.** 1 Stundenjournal : 0..1 Journaleingang. Mehr als einen gibt
es nicht: der Eingang belegt **das** Journal, das der Kunde gesendet hat.

**Datenkategorie (→ 6.3).** Beschäftigtendaten der absendenden Person beim
Kunden — Name und Zeitpunkt, nichts weiter.

#### Zeitposition (`timeEntry`)

**Zweck.** Ein einzelner Zeitnachweis — ein Tag oder ein Abschnitt eines Tages.
**Abgrenzung:** Die Zeitposition trägt **keinen eigenen Status**; genehmigt wird
das Stundenjournal ([44]).

**Zwei Erfassungsformen, eine Tabelle.** Eine Position ist **entweder** eine
**Tagessumme** (nur `hours`) **oder** ein **Abschnitt** (`startTime`, `endTime`,
dazu `breakMinutes`). Beide sind zulässig, und mehrere Abschnitte je Tag sind
erlaubt — geteilte Dienste und Nachtschichten über Mitternacht gibt es. Welche
Form eine Position hat, entscheidet, **welche Zuschläge aus ihr abgeleitet
werden können**: eine Tagessumme trägt keine Uhrzeit, aus ihr folgt kein
Nachtzuschlag. Die Form ist deshalb keine Darstellungsfrage, sondern die
Grundlage der Rechenbarkeit.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Stundenjournal | `timesheetRef` | Verweis | Pflicht | |
| Tag | `workDate` | Datum | Pflicht | |
| Zeitmodell | `timeModelRef` | Verweis (3.8) | optional | das Modell, das für **diese** Position gilt. Vorbelegt aus dem Einsatz, hier änderbar (*Frage 60*) |
| Positionsart | `entryKind` | `work`, `shiftTarget`, `additionalWork`, `shortTime` | Pflicht | siehe „Sollzeit und Abweichung" |
| Erfassungsform | `entryForm` | `dayTotal`, `interval` | *abgeleitet* | `interval`, wenn `startTime` und `endTime` gesetzt sind, sonst `dayTotal` |
| Beginn / Ende | `startTime` / `endTime` | Uhrzeit | **beide oder keines** | gesetzt = Abschnitt. `endTime` vor `startTime` heißt Überschreitung von Mitternacht; der Abschnitt gehört dann dem Tag seines **Beginns** |
| Pause | `breakMinutes` | Ganzzahl, Minuten | optional | nur bei `interval`; an einer Tagessumme ist die Pause schon abgezogen |
| Stunden | `hours` | Dezimalzahl > 0 | Pflicht | die abzurechnende Menge, **immer positiv**; das Vorzeichen trägt `entryKind`. Bei `interval` **abgeleitet** aus Ende − Beginn − Pause — abweichend ist die Position fehlerhaft, nicht wahlweise. Gerundet wird nach der Vereinbarung im Überlassungsvertrag, und auf **welcher Ebene**, sagt `hourRoundingLevel` (3.3, *Frage 48*): bei `entry` steht hier die gerundete Dauer, bei `calendarDay` die genaue — dann rundet erst die Tagessumme (3.9) |
| Zuschläge | `premiums` | Liste (Zuschlagsart, Stunden, Herkunft) | optional | mehrere Zuschlagsarten je Position möglich. **Herkunft** ist `derived` oder `declared`: aus der Uhrzeit gerechnet oder von Hand angegeben (siehe unten) |
| Abweichende Kostenstelle | `costCenterRef` | Verweis (3.1) | optional | wenn sie von der des Einsatzes abweicht |
| Bemerkung | `note` | Text | optional | |
| Korrektur von | `correctedFrom` | Verweis auf `timeEntry` | optional | |
| Korrekturgrund | `correctionReason` | Text | Pflicht bei Korrektur | ([28]) |

**Sollzeit und Abweichung** (Entscheidung zu *Frage 61*). Trägt die Position
ein Zeitmodell mit `recordingMode = shiftSchedule`, sind ihre Stunden die
**Sollzeit** des Fensters dieses Wochentags abzüglich der Pausenfenster —
unabhängig davon, wann eingestempelt wurde. Diese Position trägt
`entryKind = shiftTarget`, und ihre Stunden sind **keine Eingabe**: sie kommen
aus dem Modell.

Mehrarbeit und Fehlzeit gibt es trotzdem. Beide werden als **eigene
Zeitposition neben der Sollzeit** erfasst, nicht durch Änderung der Sollzeit:

| Positionsart | Wirkung | Form | Wann |
|---|---|---|---|
| `shiftTarget` | **plus** | Abschnitt aus dem Fenster | die Sollzeit einer Schicht; höchstens **eine** je Tag und Modell |
| `additionalWork` | **plus** | Abschnitt oder Tagessumme | Mehrarbeit über das Fenster hinaus |
| `shortTime` | **minus** | Tagessumme | die Schicht endete früher. Als **Tagessumme**, weil ein Abschnitt innerhalb des Fensters mit der Sollzeitposition überlappen würde (Invariante 4) |
| `work` | **plus** | beides | der Regelfall ohne Schichtmodell: die erfassten Zeiten selbst (`actualMinutes` oder ohne Modell) |

Die Sollzeit bleibt damit stehen, und beide Teile bleiben **getrennt sichtbar,
zuschlagsfähig und prüfbar** — wer eine Abrechnung prüft, sieht die Schicht und
die Abweichung, nicht eine geglättete Zahl. Die Entscheidung zu *Frage 21*
(nur produktive Zeiten) steht dem nicht entgegen: eine Mehrarbeitsposition ist
keine Abwesenheitsart, und `shortTime` nennt keinen Grund — es zieht Stunden
ab, die nicht gearbeitet wurden, und sagt **nicht**, warum.

**Invarianten.** Sechs Bedingungen, die über mehrere Felder laufen:

1. `startTime` und `endTime` sind **beide** gesetzt oder **beide** leer. Eine
   halbe Uhrzeit ist keine Erfassungsform.
2. `breakMinutes` nur bei `interval`. An einer Tagessumme wäre die Pause
   doppelt abgezogen — `hours` ist dort schon die Netto-Menge.
3. Bei `interval` ist `hours` die gerundete Dauer aus Ende − Beginn − Pause.
   Zwei Quellen für dieselbe Menge, die auseinanderlaufen können, sind ein
   Fehler und keine Wahlfreiheit.
4. Zwei Abschnitte desselben Tages **überlappen nicht**. Mehrere Abschnitte
   sind erlaubt, dieselbe Stunde zweimal nicht.
5. `shiftTarget`, `additionalWork` und `shortTime` setzen ein Zeitmodell mit
   `recordingMode = shiftSchedule` voraus; `work` setzt voraus, dass keines
   gilt oder dass es `actualMinutes` trägt. Eine Mehrarbeitsposition ohne
   Schicht, von der sie abweicht, wäre keine.
6. Je Tag und Modell gibt es höchstens **eine** `shiftTarget`-Position, und
   `shortTime` zieht nie mehr ab, als die Sollzeiten desselben Tages
   hergeben. Ein Tag mit negativer Stundenzahl ist kein Arbeitstag.

**Zuschläge: abgeleitet oder angegeben.** Jeder Zuschlag an einer Position
trägt seine **Herkunft**. `derived` heißt: aus der Erfassungsform gerechnet —
möglich nur, wenn die Zuschlagsart es zulässt (`derivationBasis`, siehe
Zuschlagsart) und die Position die nötige Angabe trägt. `declared` heißt: von
Hand angegeben, weil die Grundlage fehlt — der Regelfall bei einer Tagessumme
mit Nachtzuschlag.

Die Unterscheidung steht hier und nicht in der Oberfläche, weil sie bis in den
Abrechnungsaufstellung trägt (3.9): wer einen Betrag prüft, muss sehen, ob die
Zuschlagsstunden aus einer Uhrzeit folgen oder ob jemand sie eingetragen hat.
Ein `declared`-Zuschlag ist zulässig und keine Beanstandung — aber er ist eine
**Angabe**, und die freigebende Stufe entscheidet über sie mit (4.4).

**Mandant und Eigentümer.** Wie das Stundenjournal; erfasst durch
`LD` im Namen des Leiharbeitnehmers ([27]); dieser hat keinen eigenen Zugang (Frage 4).

**Beziehungen.** n Zeitpositionen : 1 Stundenjournal · n Zeitpositionen :
m Zuschlagsarten · n Zeitpositionen : 0..1 abweichende Kostenstelle.

**Statusmodell.** Keines ([44]).

**Datenkategorie (→ 6.3).** Arbeitszeitdaten.

> **Entschieden (vormals offene Frage 21).** Erfasst werden **ausschließlich
> produktive Zeiten**. Es gibt **keine** Abwesenheitsart — weder differenziert
> („krank", „Urlaub", „Feiertag") noch als „keine Arbeitsleistung". Das Feld
> `absenceType` ist ersatzlos entfallen.
>
> **Warum das mehr ist als ein weggelassenes Feld.** Damit gelangt über die
> Zeiterfassung **kein Gesundheitsdatum** nach Art. 9 DSGVO in das System —
> nicht als Katalogwert, nicht als Bemerkung, nicht als Rechenergebnis. Die
> Datenminimierung aus 6.4 wird hier nicht durch eine Regel hergestellt,
> sondern dadurch, dass das Datum nicht entsteht. Das ist die belastbarere
> Form.
>
> **Was das System dadurch nicht weiß.** Ein Tag ohne Position bedeutet
> entweder „nicht gearbeitet" oder „noch nicht erfasst" — das System kann die
> beiden **nicht** unterscheiden. Eine Vollständigkeitsprüfung des
> Stundenjournals ist deshalb nicht ableitbar: die Einreichung ist eine
> **Erklärung** der erfassenden Seite, dass der Zeitraum vollständig erfasst
> ist, und die Freigabestufen entscheiden über das, was vorliegt (4.4). Dass
> ein Journal ausbleibt, fängt die Eskalation aus 2.4 ab, nicht eine Rechnung.
>
> **Wo Abwesenheit trotzdem steht.** Eine längere Nichtleistung ist eine
> **Unterbrechung** des Einsatzes (3.7, 4.3) und damit Gegenstand von P2
> (5.1.4). Der Unterbrechungsgrund ist dort als Kategorie geführt und bleibt
> ohne medizinischen Gehalt.

#### Zuschlagsart (`premiumType`)

**Zweck.** Der Katalog der Zuschlagsarten — Nacht, Sonntag, Feiertag,
Überstunde, Erschwernis. **Abgrenzung:** Die Zuschlagsart sagt, *dass* und *wie*
gerechnet wird; *wie viel* steht in der Preisposition (3.3).

**Die Ableitungsgrundlage ist der Kern dieses Katalogs.** Seit der Entscheidung
zu *Frage 16* führt die Zeitposition zwei Erfassungsformen. Welche Zuschläge
sich aus einer Position **rechnen** lassen, folgt damit nicht aus dem Anlass
allein, sondern aus dem Zusammentreffen von Anlass und Form: ein Nachtzuschlag
(`timeOfDay`) braucht eine Uhrzeit, ein Sonntagszuschlag (`calendarDay`) nur
den Tag, ein Überstundenzuschlag (`weeklyTotal`) die Summe der Woche. Ohne
diese Angabe wäre an jeder Rechenstelle neu zu entscheiden, was ableitbar ist —
und eine dieser Stellen wäre falsch.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Kürzel | `code` | Text, betreiberweit eindeutig | Pflicht | |
| Bezeichnung | `name` | Text | Pflicht | |
| Berechnungsart | `calculationBase` | `percentage`, `absolute` | Pflicht | |
| Vorbelegung | `defaultValue` | Prozentsatz oder Betrag | optional | überschreibbar je Preisposition |
| Anlass | `appliesTo` | Katalogwert | Pflicht | Nacht, Sonntag, Feiertag, Überstunde, Erschwernis … |
| Ableitungsgrundlage | `derivationBasis` | `timeOfDay`, `calendarDay`, `weeklyTotal`, `manual` | Pflicht | **woraus** sich die Zuschlagsstunden rechnen lassen: aus der Uhrzeit (Nacht), aus dem Datum (Sonntag, Feiertag), aus der Wochensumme (Überstunde) oder aus nichts (Erschwernis). Entscheidet, ob ein Zuschlag an einer Position `derived` sein kann (3.8, Zeitposition) |
| Zeitfenster | `fromMinute` / `toMinute` | Uhrzeit | Pflicht bei `timeOfDay` | der Zeitraum, in dem der Zuschlag anfällt; über Mitternacht hinweg ist `fromMinute` größer als `toMinute` (23:00 bis 06:00). **Konfiguration, keine Konstante im Code** |
| Wochentage | `weekdays` | Liste von Wochentagen | Pflicht bei `calendarDay` | an welchen Tagen der Zuschlag anfällt. Steht hier, weil `calendarDay` sonst nicht rechenbar wäre und weil es **kein** Naturgesetz ist: ein Tarifvertrag kann die Samstagnacht einbeziehen. Der **Feiertag** braucht darüber hinaus einen Kalender — *Frage 51* |
| Rechtsgrundlage | `legalBasis` | `statutory`, `collectiveAgreement`, `contractual` | Pflicht | |
| Laufzeit | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | |

**Mandant und Eigentümer.** Vendor-Manager-Mandant (Katalog); Pflege nur durch `MA`.
Der Lieferant sieht nur Zuschlagsarten, die in seinen eigenen Konditionen
vorkommen ([9]).

**Beziehungen.** 1 Zuschlagsart : n Preispositionen (3.3) · 1 Zuschlagsart :
n Zeitpositionszuschläge · 1 Zuschlagsart : n Aufstellungspositionen (3.9).

**Statusmodell.** Keines.

**Datenkategorie (→ 6.3).** Keine personenbezogenen Daten.

### 3.9 Abrechnungsperiode, Abrechnungsaufstellung

#### Abrechnungsperiode (`billingPeriod`)

**Zweck.** Der Zeitraum, für den Zeiten gesammelt und abgerechnet wird. Einen
**festen Schlusstermin gibt es nicht** — er ließe sich nicht angeben, weil er von
Wochentagen, Feier- und Brückentagen abhängt; die Zeiten kommen
„schnellstmöglich" (Entscheidung zu *Frage 55*). An die Stelle der Frist tritt
eine **Erinnerung nach Tagen** ab Periodenende (2.4).

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Periodennummer | `periodNumber` | Text | Pflicht | z. B. Jahr und Monat |
| Kunde | `customerRef` | Verweis (3.1) | optional | leer = betreiberweite Periode |
| Von / bis | `periodFrom` / `periodTo` | Datum | Pflicht | |
| Schlusstermin | `closingDate` | Datum | optional | **kein fester Termin** (Frage 55); gesetzt nur, wenn im Einzelfall einer vereinbart ist |
| Erinnerung nach Tagen | `reminderAfterDays` | Ganzzahl, Tage | optional | Tage nach `periodTo`, nach denen das System an offene Journale erinnert (Frage 55); tritt an die Stelle der Frist |
| Status | `status` | `open`, `closed` | Pflicht | Öffnen und Schließen durch `MD` ([33]) |
| Geöffnet / geschlossen am, von | `openedAt` / `openedBy` / `closedAt` / `closedBy` | Zeitpunkt / Verweis | Pflicht beim jeweiligen Vorgang | |

**Mandant und Eigentümer.** Vendor-Manager-Mandant; `MA` legt an, `MD` öffnet und
schließt ([33]).

**Beziehungen.** 1 Abrechnungsperiode : n Stundenjournale (3.8) ·
1 Abrechnungsperiode : n Abrechnungsaufstellungen.

**Statusmodell.** → **4.5.1** (offen → geschlossen). Die beiden Werte sind der
fachliche Mindestumfang; das Modell neben der Aufstellung ist dort nachgetragen.

**Datenkategorie (→ 6.3).** Nur Bearbeitungsvermerke.

#### Abrechnungsaufstellung (`billingStatement`) und Aufstellungsposition (`billingStatementItem`)

**Zweck.** Die Aufstellung dessen, was eine Abrechnungsperiode für **ein**
Kunde-Lieferant-Paar ergibt: genehmigte Stunden, Sätze, Zuschläge, Nettosumme —
und die Bemessungsgrundlage der Gebühr. **Abgrenzung:** Sie ist **kein
kaufmännischer Beleg über Überlassungsleistung**. Einen solchen Beleg stellt der
Vendor Manager nicht aus, weil er nicht überlässt (1.2). Die Rechnung schreibt der
**Verleiher selbst an den Entleiher**; die Aufstellung ist ihre Grundlage.

> **Umgebaut (03.12.2026, Frage 62).** Hier standen zwei Belegseiten — eine
> Kundenseite (der Vendor Manager stellt dem Kunden) und eine Lieferantenseite im
> **Gutschriftverfahren** (der Vendor Manager gutschreibt dem Lieferanten,
> Entscheidung zu *Frage 6*). Beides setzte voraus, dass der Vendor Manager Stunden
> einkauft und verkauft; das ist Kettenverleih und ausgeschlossen (1.2). Die
> Entscheidung zu *Frage 6* bleibt **gegenstandslos** — nicht ersetzt durch eine
> andere Antwort, sondern durch den Wegfall der Frage.

**Ein Datensatz, zwei Sichten.** Die Aufstellung ist dasselbe Objekt für beide
Parteien:

| Sicht | Wer | Was sie ist |
|---|---|---|
| **Rechnungsvorschau** | der Lieferant (`LD`) | seine Stunden bei diesem Kunden, mit Sätzen und Summe: die Grundlage seiner Rechnung an den Kunden |
| **Prüfliste** | der Kunde (`KE`) | die Aufstellungen **aller** seiner Lieferanten einer Periode: was er freigegeben hat und was ihn erwartet, bevor die Rechnungen eintreffen |

Beides ist **eine** Datenhaltung. Zwei Objekte wären zwei Wahrheiten über
dieselben Stunden, und die Beanstandung — der eigentliche Zweck des Vorlaufs —
hätte dann zwei Gegenstände. Die Prüfliste des Kunden ist deshalb kein Objekt,
sondern die Liste seiner Aufstellungen; sie ist in 3.15 b) als Auswertung
geführt. Was der Lieferant **nicht** sieht, ist die Kostenstelle: sie steht an
der Position, bleibt für Lieferantenrollen aber verdeckt, genau wie am Einsatz
(3.7).

**Aufstellung**

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Aufstellungsnummer | `statementNumber` | Text, betreiberweit eindeutig | Pflicht | kein steuerlicher Nummernkreis — die Aufstellung ist kein Beleg; eindeutig muss sie sein, lückenlos nicht |
| Abrechnungsperiode | `billingPeriodRef` | Verweis | Pflicht | |
| Kunde | `customerRef` | Verweis (3.1) | Pflicht | |
| Lieferant | `supplierRef` | Verweis (3.2) | Pflicht | |
| Überlassungsvertrag | `temporaryWorkAgreementRef` | Verweis (3.3) | Pflicht | der AÜV, auf dessen Grundlage abgerechnet wird; muss im Leistungszeitraum gültig gewesen sein (4.5.2) |
| Aufstellungsdatum | `issueDate` | Datum | Pflicht | |
| Nettosumme | `netAmount` | Betrag | Pflicht | *abgeleitet*: Summe der gerundeten Positionen (unten) |
| Währung | `currency` | ISO 4217 | Pflicht | Prototyp `EUR` |
| Gebührensatz | `feeRatePercent` | Prozentsatz | Pflicht | übernommen aus dem Lieferantenvertrag (3.3) **zum Aufstellungsdatum**, nicht zur Laufzeit gelesen: eine Satzänderung darf abgeschlossene Perioden nicht rückwirkend verschieben |
| Gebührenbemessungsgrundlage | `feeBase` | Betrag | Pflicht | *abgeleitet*: `netAmount` — Grundleistung und Zuschläge, **ohne Umsatzsteuer** (1.2) |
| Gebührenbetrag | `feeAmount` | Betrag | Pflicht | *abgeleitet*: `feeBase` × `feeRatePercent`. **Nur ausgewiesen, nicht gestellt** — die Gebührenrechnung entsteht außerhalb des Systems (1.2) |
| Zugrunde liegende Stundenjournale | `basedOnTimesheets` | Liste von Verweisen (3.8) | mindestens einer | nur **genehmigte** Journale (4.4) |
| Erstellt von | `createdBy` | Verweis auf `user` | Pflicht | |
| Freigegeben am / von | `releasedAt` / `releasedBy` | Zeitpunkt / Verweis | Pflicht ab Freigabe | **nicht** dieselbe Person wie `createdBy` ([30], 2.4 Regel 5) |
| Beanstandung | `disputeReason` | Text | Pflicht bei Beanstandung | `KE` ([31]) bzw. `LD` ([32]) |
| Beanstandet am / von | `disputedAt` / `disputedBy` | Zeitpunkt / Verweis | Pflicht bei Beanstandung | |
| Klärung der Beanstandung | `disputeResolutionNote` | Text | Pflicht bei Rückführung aus `disputed` | 4.5.2 verlangt „Klärung dokumentiert" |
| Bestätigt am / von | `confirmedAt` / `confirmedBy` | Zeitpunkt / Verweis | Pflicht bei Bestätigung | `LD` — „so rechne ich ab" ([32]) |
| Storniert am / von | `cancelledAt` / `cancelledBy` | Zeitpunkt / Verweis | Pflicht bei Storno | |
| Stornogrund | `cancellationReason` | Text | Pflicht bei Storno | |
| Storno zu | `cancellationOf` | Verweis auf `billingStatement` | optional | Storno erzeugt eine neue Aufstellung, die alte bleibt |
| Status | `status` | siehe 4.5.2 | Pflicht | |
| Fremdsystemkennung | `externalReference` | Text | optional | keine ERP-Anbindung im Prototyp (Frage 7) |

**Aufstellungsposition**

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Aufstellung | `billingStatementRef` | Verweis | Pflicht | |
| Einsatz | `assignmentRef` | Verweis (3.7) | Pflicht | |
| Stundenjournal | `timesheetRef` | Verweis (3.8) | Pflicht | Nachvollziehbarkeit bis zur Zeiterfassung |
| Leistungstag | `serviceDate` | Datum | Pflicht | bestimmt, **welche Preisanlage gilt** (3.3) — ohne ihn ist der Satz bei einer Preisrunde innerhalb der Periode nicht auflösbar |
| Zuschlagsart | `premiumTypeRef` | Verweis (3.8) | optional | leer = Grundleistung |
| Menge | `quantity` | Dezimalzahl | Pflicht | gerundet nach der Vereinbarung im Überlassungsvertrag (3.3, *Frage 48*) |
| Einheit | `unit` | `hour` | Pflicht | im Prototyp nur Stunden |
| Einzelpreis | `unitPrice` | Betrag | Pflicht | aus der am `serviceDate` gültigen Preisanlage des Kunden (3.3) oder aus `agreedHourlyRate` am Einsatz |
| Preisposition | `rateCardItemRef` | Verweis (3.3) | optional | Herkunft des Einzelpreises; **leer bei genehmigter Abweichung** (`agreedHourlyRate`, *Frage 17*) |
| Betrag | `amount` | Betrag | Pflicht | *abgeleitet* |
| Kostenstelle | `costCenterRef` | Verweis (3.1) | Pflicht | aus Einsatz oder Zeitposition; für Lieferantenrollen nicht sichtbar |

**Entfallene Felder.** `documentType` (`customerInvoice`, `supplierCreditNote`,
`supplierInvoice`) und `direction` (`sales`, `purchase`) — es gibt keine zwei
Seiten und keine Belegarten. Dazu `taxRate`, `taxAmount` und `grossAmount`:

> **Die Aufstellung ist netto.** Umsatzsteuer gehört auf die Rechnung des
> Verleihers und ist seine Sache — er kennt seinen Steuerstatus, das System
> nicht. Die Bemessungsgrundlage der Gebühr ist ausdrücklich „alles ohne Steuer"
> (1.2). Damit entfällt das einzige Feld, das *Frage 52* („woher kommt der
> Steuersatz?") gespeist hat; die Frage ist **gegenstandslos**. Ihre Antwort —
> eine betreiberweite Einstellung — bleibt für den Fall notiert, dass auf der
> Rechnungsvorschau später eine Steuerzeile zur Information gewünscht wird.

**Rundung der Beträge** (Frage 53). Jede **Aufstellungsposition** wird auf zwei
Nachkommastellen kaufmännisch gerundet; `netAmount` ist die **Summe der
gerundeten Positionen**, nicht die gerundete Summe. Maßgeblich ist die
Nachprüfbarkeit: der Lieferant übernimmt jede Zeile in seine Rechnung, der Kunde
rechnet sie nach, und die Summe muss stimmen. Die **Konditionen** bleiben mit
vier Nachkommastellen geführt (3.3) — gerundet wird erst der Betrag, nie der
Preis. Für die **Stunden** gilt die Rundung aus Frage 48: Einheit, Richtung und
Ebene sind im Überlassungsvertrag vereinbart (3.3), vorbelegt die Viertelstunde,
kaufmännisch, je Kalendertag.

**Mandant und Eigentümer.** Vendor-Manager-Mandant; der Vendor Manager erstellt und gibt
frei. `KE` prüft und beanstandet ([31]), `LD` bestätigt oder beanstandet ([32]).
Die Statusführung bleibt beim Vendor Manager — keine der beiden Parteien legt eine
Aufstellung an.

**Beziehungen.** n Aufstellungen : 1 Abrechnungsperiode · 1 Aufstellung :
n Aufstellungspositionen · n Aufstellungspositionen : 1 Stundenjournal ·
n Aufstellungspositionen : 1 Einsatz · n Aufstellungen : 1 Überlassungsvertrag ·
1 Aufstellung : 0..1 Storno. **Je Periode, Kunde und Lieferant höchstens eine
nicht stornierte Aufstellung** — sonst gibt es zwei Rechnungsgrundlagen für
dieselben Stunden.

**Statusmodell.** → **4.5.2** (erstellt → in Prüfung → freigegeben →
beanstandet / bestätigt / storniert).

**Datenkategorie (→ 6.3).** Mittelbar personenbezogen: über Einsatz und
Stundenjournal ist jede Position einer Person zuzuordnen. **Für 6.5:** Die
Aufstellung ist selbst kein steuerlicher Beleg und unterliegt nicht den
handelsrechtlichen Aufbewahrungsfristen — diese treffen die Rechnung des
Verleihers, die außerhalb des Systems entsteht. Sie ist aber der **Nachweis der
Gebührenbemessung** und als solcher aufzubewahren; die Frist gehört ins
Löschkonzept (6.6) und ist dort zu bestimmen.

### 3.10 Dokument / Nachweis (Erlaubnisurkunde, Unterweisung, Qualifikation)

#### Dokument (`document`)

**Zweck.** Ein hinterlegtes Schriftstück mit fachlicher Nachweisfunktion.
**Abgrenzung:** Das Dokument ist die *Datei samt Nachweisangaben*; die fachlichen
Daten eines Nachweises stehen an dem Objekt, zu dem er gehört (z. B. die
Erlaubnisdaten an `supplierPermit`, 3.2). Ein Dokumentenmanagementsystem ist
das VMS nicht.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Dokumentnummer | `documentNumber` | Text | Pflicht | |
| Nachweisart | `documentCategory` | `permitCertificate`, `safetyBriefing`, `qualificationCertificate`, `workPermit`, `clearanceCertificate`, `agreementDocument`, `timesheetJournal`, `other` | Pflicht | Katalog; welche Art Pflicht ist und ob sie sperrt, steht im Pflichtkatalog in 5.4. `timesheetJournal` ergänzt am 03.12.2026: das **eingegangene Stundenjournal** des Kunden, auf das sich der Journaleingang stützt (3.8, *Frage 47*) |
| Bezugsobjekt (Art) | `subjectType` | `supplier`, `customer`, `candidate`, `assignment`, `site`, `masterAgreement`, `temporaryWorkAgreement`, `timesheet` | Pflicht | `temporaryWorkAgreement` ergänzt am 03.12.2026 (die Urkunde zur Textform, 4.8.2), `timesheet` ebenso: das eingegangene Journal gehört zu dem Journal, das aus ihm entstanden ist (3.8, *Frage 47*) |
| Bezugsobjekt | `subjectRef` | Verweis | Pflicht | genau eines |
| Ausgestellt von | `issuer` | Text | optional | |
| Ausgestellt am | `issuedOn` | Datum | optional | |
| Gültig von / bis | `validFrom` / `validTo` | Datum | optional | `validTo` steuert die Fristenüberwachung in 5.4 |
| Ablageverweis | `fileRef` | undurchsichtiger Verweis | Pflicht | Ablageort und -verfahren folgen den **offenen Fragen 1 und 2** |
| Dateiname | `fileName` | Text | Pflicht | |
| Dateityp | `mimeType` | Text | Pflicht | |
| Wortlaut | `contentText` | Text | optional | **nur bei Schriftstücken, die das System selbst erzeugt** — heute die Urkunde des Überlassungsvertrags (4.8.2). Sie ist die *dauerhafte Wiedergabe in Schriftzeichen*, die § 126b BGB verlangt; bei eingestellten Dateien bleibt das Feld leer, dort trägt `fileRef` den Inhalt. Geschrieben wird er **einmal**, mit dem Übergang, und danach nicht mehr geändert — sonst wäre er keine dauerhafte Wiedergabe |
| Hochgeladen am / von | `uploadedAt` / `uploadedBy` | Zeitpunkt / Verweis | Pflicht | |
| Anerkennungsstatus | `verificationStatus` | `submitted`, `accepted`, `rejected` | Pflicht | Anerkennung durch `MD` ([34]); Änderung durch den Einsteller nur bis zur Anerkennung ([37]) |
| Anerkannt am / von | `verifiedAt` / `verifiedBy` | Zeitpunkt / Verweis | Pflicht bei `accepted` | |
| Zurückweisungsgrund | `rejectionReason` | Text | Pflicht bei `rejected` | |
| Pflichtnachweis | `mandatory` | ja/nein | Pflicht | *abgeleitet* aus dem Pflichtkatalog in 5.4; nicht frei setzbar |
| Sperrwirkung | `blocking` | ja/nein | Pflicht | *abgeleitet* aus dem Pflichtkatalog in 5.4: `ja` sperrt den Übergang, `nein` warnt (5.5) |
| Sichtbarkeitsklasse | `confidentiality` | `operatorOnly`, `operatorAndOwner`, `assignmentParties` | Pflicht | setzt [35] und [36] um: der Kunde sieht einsatzbezogene Nachweise, nicht die Vertragsunterlagen des Lieferanten |

**Mandant und Eigentümer.** Der Mandant folgt dem Bezugsobjekt; Eigentümer ist,
wer das Dokument eingestellt hat (`LA`/`LD` für Lieferanten- und
Kandidatennachweise, `MA` für Vertragsunterlagen). Die Anerkennung liegt beim
Vendor Manager ([34]). Der Kunde sieht nur einsatzbezogene Nachweise zum eigenen
Kunden ([35]) und beim Lieferanten nur den Gültigkeitsstatus der AÜG-Erlaubnis
ohne Urkundeninhalte ([36]).

**Beziehungen.** n Dokumente : 1 Bezugsobjekt (Lieferant, Kunde, Kandidat,
Einsatz, Standort, Organisationsvertrag oder Überlassungsvertrag) ·
1 Erlaubnisurkunde : 1 AÜG-Erlaubnis
(3.2).

**Statusmodell.** Kapitel 4 führt **kein** Modell. Die Anerkennung
(`submitted` → `accepted` / `rejected`) gehört fachlich zu **5.4** und ist in
**5.4.3** mit Übergängen, Fristen und Sperrwirkung beschrieben. Wichtig: der
Ablauf der Gültigkeit wechselt **keinen** Status — die Anerkennung bezieht sich
auf das Schriftstück, die Gültigkeit auf den Zeitraum (5.4.3).

**Datenkategorie (→ 6.3).** Qualifikations- und Nachweisdaten einer
natürlichen Person, wenn das Bezugsobjekt ein Kandidat oder ein Einsatz ist.
**Festlegung:** Arbeitsmedizinische und ähnliche Nachweise werden **nur als
Vorliegen und Gültigkeit** geführt — kein Befundinhalt, keine Diagnose, keine
Eignungsbeurteilung im Volltext. Das ist die Umsetzung der Datenminimierung
(6.4) auf der Dokumentenebene.

> **Entschieden (vormals offene Frage 20).** Der Pflichtkatalog ist **fest**,
> nicht je Kunde konfigurierbar, und die Sperrwirkung ist **gestuft**:
>
> | Nachweisart | Bezug | Wirkung bei Fehlen oder Ablauf |
> |---|---|---|
> | AÜG-Erlaubnis | Lieferant | **Sperre** — kein Onboarding, kein Einsatzstart (5.4) |
> | Arbeitserlaubnis | Kandidat | **Sperre** — kein Einsatzstart |
> | Unterweisung am Standort | Einsatz | **Sperre** — kein Einsatzstart, solange der Standort sie verlangt (`safetyBriefingRequired`, 3.1) |
> | Qualifikationsnachweis | Kandidat | Warnung |
> | Unbedenklichkeitsbescheinigung | Lieferant | Warnung |
> | Sonstige (`other`) | beliebig | Information |
>
> `mandatory` und `blocking` sind deshalb **abgeleitete** Felder: sie folgen
> aus dem Katalog in 5.4 und werden nicht am einzelnen Dokument gesetzt. Die
> drei Sperren sind genau die, die 4.7 in Q21 und Q42 bereits als Sperre
> entworfen hat; Q10 bleibt Information, Q37 bleibt Warnung.

### 3.11 Benutzer, Rolle, Mandantenzuordnung

Dieses Kapitel führt die Objekte, die die Regeln aus Kapitel 2 tragen. Die
**Rechte** einer Rolle sind **keine pflegbaren Daten**: sie stehen in der
Berechtigungsmatrix 2.2 und sind Teil des Regelwerks. Eine frei konfigurierbare
Rechteverwaltung ist im Prototyp ausdrücklich **nicht** vorgesehen.

#### Mandant (`tenant`)

**Zweck.** Der Datenraum einer Organisation. Jedes mandantengebundene Objekt
trägt genau einen `tenantId` (3.0).

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Mandantennummer | `tenantNumber` | Text, systemweit eindeutig | Pflicht | |
| Mandantentyp | `tenantType` | `operator`, `customer`, `supplier` | Pflicht | genau **ein** Mandant mit `operator` |
| Organisation | `organizationRef` | Verweis auf `customer` oder `supplier` | Pflicht außer beim Vendor Manager | |
| Anzeigename | `displayName` | Text | Pflicht | |
| Aktiv | `deactivatedAt` | Zeitpunkt | optional | Deaktivierung sperrt alle Zugänge des Mandanten |

**Mandant und Eigentümer.** Vendor-Manager-Mandant; angelegt mit dem Kunden bzw.
Lieferanten. Deshalb trägt die Matrix in 2.2 **keine** eigene Zeile für den
Mandanten — er wird mit 3.1 bzw. 3.2 gepflegt.

**Beziehungen.** 1 Mandant : n Benutzer · 1 Mandant : 0..1 Kunde oder
Lieferant · 1 Mandant : n Objekte aller mandantengebundenen Arten.

**Statusmodell.** Keines.

> *(Frage 8, entschieden: eine Instanz)* Ob alle Mandanten eines MSP in einer Instanz liegen oder
> je Kunde eine Instanz betrieben wird, ändert dieses Objekt nicht. Bei
> getrennten Instanzen existiert in jeder Instanz ein Vendor-Manager-Mandant, und die
> mandantenübergreifenden Auswertungen aus 5.1 sind über Instanzgrenzen
> zusammenzuführen — als Anforderung bleiben sie bestehen (2.3).

#### Benutzer (`user`)

**Zweck.** Eine Person mit Zugang zum System.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Benutzernummer | `userNumber` | Text | Pflicht | |
| Mandant | `tenantRef` | Verweis | Pflicht | **genau einer** — Mehrfachrollen nur innerhalb einer Organisation (Kapitel 2) |
| Anmeldekennung | `loginIdentifier` | E-Mail-Adresse | Pflicht | personenbezogen; **kein** Geheimnis im Datenmodell (3.0, Festlegung 4) |
| Vorname / Name | `givenName` / `familyName` | Text | Pflicht | |
| Sprache | `language` | Sprachcode | optional | Oberfläche Deutsch im Prototyp |
| Aktiv | `deactivatedAt` | Zeitpunkt | optional | |

**Mandant und Eigentümer.** Mandant des Benutzers. Pflege durch `MA`
(Benutzer des Vendor Managers und — derzeit — Kundenbenutzer) bzw. `LA` (eigene Organisation,
[7]). Kundenseitige Benutzer verwaltet der **Vendor Manager** (Frage 12
entschieden); eine kundenseitige Administratorrolle gibt es nicht. Die eigene
Vertretung bei geplanter Abwesenheit richtet der Rolleninhaber selbst ein (2.4,
Regel 7).

**Beziehungen.** 1 Benutzer : n Rollenzuweisungen · 1 Benutzer :
n Betreuungszuordnungen (nur MSP-Benutzer) · 1 Benutzer : n Vertretungen (als
Vertreter) · 1 Benutzer : n Audit-Einträge (3.12).

**Statusmodell.** Keines; aktiv/inaktiv über `deactivatedAt`.

**Datenkategorie (→ 6.3).** Beschäftigtendaten. **Nicht enthalten:**
Anmeldegeheimnisse, Zugriffsprotokolle (die stehen in 3.12).

#### Rolle (`role`)

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Rollenkürzel | `roleCode` | `operatorAdmin`, `operatorCoordinator`, `demandOwner`, `approver`, `procurementController`, `supplierCoordinator`, `supplierAdmin`, `temporaryWorker` | Pflicht | die acht Rollen aus 2.1 |
| Bezeichnung | `name` | Text | Pflicht | |
| Gilt für Mandantentyp | `appliesToTenantType` | `operator`, `customer`, `supplier` | Pflicht | verhindert Rollen über Organisationsgrenzen (Kapitel 2) |

**Festlegung.** Die Rollen sind ein **fester Katalog**, keine Nutzerdaten. Die
Rolle `temporaryWorker` existierte nur, wenn Frage 4 mit „eigener
Zugang" beantwortet wird; andernfalls entfällt der Katalogwert ersatzlos, wie
die Spalte `AN` der Matrix.

#### Rollenzuweisung (`roleAssignment`)

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Benutzer | `userRef` | Verweis | Pflicht | |
| Rolle | `roleRef` | Verweis | Pflicht | |
| Mandant | `tenantRef` | Verweis | Pflicht | muss dem Mandanten des Benutzers entsprechen |
| Zuständigkeiten | `responsibilityScopes` | Liste von `responsibilityScope` | optional | *(offene Frage 14)* |
| Laufzeit | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | |
| Vergeben von | `grantedBy` | Verweis auf `user` | Pflicht | Gegenstand des Berechtigungsreviews (6.8) |

**Festlegung.** Die Rollenzuweisung ist die Einheit, auf die sich Vertretung
(unten) und Audit-Eintrag (3.12) beziehen — nicht der Benutzer. Das wirksame
Recht ist die Schnittmenge aus Rolle, Mandant und Zuständigkeit (Kapitel 2).

#### Zuständigkeit (`responsibilityScope`)

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Rollenzuweisung | `roleAssignmentRef` | Verweis | Pflicht | |
| Art | `scopeType` | `site`, `costCenter` | Pflicht | |
| Zielobjekt | `scopeRef` | Verweis (3.1) | Pflicht | |

**Festlegung.** Fehlt zu einer Rollenzuweisung jede Zuständigkeit, wirkt sie
auf den ganzen Mandanten. Ob die Einschränkung überhaupt eingeführt wird und
wer sie pflegt, ist **offene Frage 14**; wird sie verworfen, entfällt das Objekt
ersatzlos.

#### Betreuungszuordnung (`accountAssignment`)

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| MSP-Benutzer | `userRef` | Verweis | Pflicht | nur Benutzer des Vendor-Manager-Mandanten |
| Kunde | `customerRef` | Verweis (3.1) | Pflicht | |
| Laufzeit | `validFrom` / `validTo` | Zeitraum | `validFrom` Pflicht | |

**Festlegung.** Die Betreuungszuordnung schränkt die Querschnittssicht des
Vendor Managers ein (2.3). Fehlt sie für einen MSP-Benutzer vollständig, ist das eine
bewusste Entscheidung des `MA` und Gegenstand des Berechtigungsreviews (6.8) —
kein stiller Vollzugriff.

#### Vertretung (`delegation`)

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Vertretene Rollenzuweisung | `delegatedRoleAssignmentRef` | Verweis | Pflicht | nicht der Benutzer, sondern die Zuweisung (2.4, Regel 2) |
| Vertreter | `delegateUserRef` | Verweis auf `user` | Pflicht | muss **demselben Mandanten** angehören (2.4, Regel 3) |
| Zeitraum | `periodFrom` / `periodTo` | Zeitpunkt | **beide Pflicht** | unbefristete Vertretungen gibt es nicht (2.4, Regel 1) |
| Grund | `reason` | Text | optional | |
| Eingerichtet von | `createdBy` | Verweis auf `user` | Pflicht | Rolleninhaber selbst oder Administrator ([45], 2.4 Regel 7) |
| Beendet am / von | `revokedAt` / `revokedBy` | Zeitpunkt / Verweis | optional | vorzeitiges Ende |

**Festlegung.** Keine Ketten (ein Vertreter kann keinen Untervertreter
bestimmen, 2.4 Regel 4), keine Rechteerweiterung, kein Übergang über
Organisationsgrenzen. Mit Ablauf des Zeitraums enden die Rechte sofort; offene
Vorgänge fallen an die vertretene Funktion zurück (2.4 Regel 9). Jede Handlung
in Vertretung trägt den Vertretungsvermerk im Audit-Eintrag (3.12).
Die Rolle `temporaryWorker` ist **nicht** vertretbar (2.4 Regel 8), ebenso
nicht die Übersteuerung einer AÜG-Sperre (5.5).

**Beziehungen.** n Vertretungen : 1 Rollenzuweisung · n Vertretungen :
1 Vertreter · 1 Vertretung : n Audit-Einträge.

**Statusmodell.** Keines; die Wirksamkeit ergibt sich aus dem Zeitraum und
`revokedAt`.

**Datenkategorie (→ 6.3).** Beschäftigtendaten beider beteiligten Personen.

### 3.12 Audit-Eintrag (fachliches Protokoll)

#### Audit-Eintrag (`auditEntry`)

**Zweck.** Das fachliche Protokoll: wer hat wann an welchem Objekt welche
Operation ausgeführt — in eigener Zuständigkeit oder in Vertretung.
**Abgrenzung:** Der Audit-Eintrag ist das *fachliche* Protokoll der
Geschäftsvorgänge, nicht das technische Betriebslog (Server-, Netz- und
Fehlerprotokolle sind nicht Gegenstand dieses Kapitels).

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Eintragsnummer | `entryNumber` | fortlaufend, lückenlos | Pflicht | Lücken sind ein Befund, kein Betriebszustand |
| Zeitpunkt | `occurredAt` | Zeitpunkt | Pflicht | |
| Handelnder Benutzer | `actorUserRef` | Verweis (3.11) | Pflicht | bei Systemläufen ein Systemkennzeichen |
| Handelnde Rollenzuweisung | `actingAsRoleAssignmentRef` | Verweis (3.11) | Pflicht | sagt, *in welcher Funktion* gehandelt wurde |
| Vertretungsvermerk | `delegationRef` | Verweis (3.11) | Pflicht bei Handlung in Vertretung | 2.4, Regel 6 |
| Mandant des Objekts | `tenantRef` | Verweis | Pflicht | Grundlage der Sichtbarkeit nach [39] |
| Objektart | `objectType` | Objektname aus Kapitel 3 | Pflicht | |
| Objekt | `objectRef` | Verweis | Pflicht | |
| Operation | `operation` | `create`, `read`, `update`, `transition`, `delete` | Pflicht | dieselben Operationen wie in 2.2 |
| Status vorher / nachher | `statusFrom` / `statusTo` | Statuswert | Pflicht bei `transition` | |
| Geänderte Felder | `changedFields` | Liste (Feld, vorher, nachher) | Pflicht bei `update` | Umfang und Aufbewahrung siehe 6.6 |
| Begründung | `reason` | Text | Pflicht bei Korrektur und Übersteuerung | [28] und 5.5 |
| Ausgelöste Regel | `ruleRef` | Verweis auf eine Regel aus Kapitel 5 | optional | bei Prüfergebnissen und Sperren |
| Ergebnis | `result` | `success`, `denied`, `blocked` | Pflicht | abgelehnte Zugriffe werden ebenfalls protokolliert |
| Aufrufkontext | `clientContext` | Satz technischer Merkmale | optional | Umfang ist in **6.8** festzulegen; IP-Adressen sind personenbezogen |

**Unveränderlichkeit.** Audit-Einträge entstehen **ausschließlich durch das
System** und sind für jede Rolle unveränderlich — deshalb kein `Ä` und kein `X`
in 2.2 ([39]). Eine Korrektur erzeugt einen **neuen** Eintrag; der alte bleibt
stehen.

**Was protokolliert wird.** Festlegung aus Kapitel 2:

1. **Alle schreibenden Operationen** an allen Objekten dieses Kapitels
   (`create`, `update`, `transition`, `delete`).
2. **Lesende Zugriffe über Mandantengrenzen hinweg** — also die
   Querschnittssicht des Vendor Managers (2.3, „Vendor Manager").
3. **Lesende Zugriffe auf Klardaten von Kandidaten** (6.4), unabhängig vom
   Mandanten. Maßgeblich ist, dass der Name **herausgegeben** wurde — nicht,
   wer gelesen hat: auch der Lieferant, dem der Kandidat gehört, und der
   Vendor Manager lösen den Eintrag aus. Protokolliert wird **je Kandidat**, dessen
   Name eine Liste zeigt; ein Sammeleintrag könnte nicht sagen, welche Namen
   offengelegt wurden. Verdeckt eine Fußnote den Namen ([23], 6.4), ist nichts
   herausgegeben und nichts zu protokollieren.
4. **Jede Handlung in Vertretung** (2.4, Regel 6) und **jede Eskalationsstufe**
   (2.4, Regel 4), mit Anlass, Adressat und Zeitpunkt.
5. **Jede Übersteuerung einer AÜG-Sperre** mit Begründung (5.5).

Lesende Zugriffe **innerhalb** des eigenen Mandanten auf nicht
personenbezogene Daten werden nicht protokolliert — das wäre eine
Vollprotokollierung ohne Zweck und würde den Bestand personenbezogener Daten
unnötig vergrößern.

**Mandant und Eigentümer.** Der Eintrag gehört technisch dem Vendor Manager, wird
aber dem Mandanten des betroffenen Objekts zugeordnet: `KE` und `LA` sehen
Einträge zu Objekten der eigenen Organisation, `MD` zu Objekten der betreuten
Kunden ([39]).

**Beziehungen.** n Audit-Einträge : 1 Benutzer · n Audit-Einträge :
1 Rollenzuweisung · n Audit-Einträge : 1 Objekt beliebiger Art ·
n Audit-Einträge : 0..1 Vertretung.

**Statusmodell.** Keines — ein Eintrag ist ein Faktum, kein Vorgang.

**Datenkategorie (→ 6.3).** Protokolldaten über das Verhalten von
Beschäftigten. Sie sind zweckgebunden auf Nachweis, Fehlersuche und
Berechtigungsreview (6.8) und **nicht** zur Leistungs- oder
Verhaltenskontrolle zu verwenden — eine Festlegung, die in 6.3 und ggf. in
einer Betriebsvereinbarung zu verankern ist.

> *(Frage 22, entschieden)* Audit-Einträge werden **zehn Jahre** aufbewahrt
> und nach Ablauf **gesperrt statt gelöscht**; dem Löschanspruch steht
> Art. 17 Abs. 3 Buchst. b DSGVO entgegen. Die
> Spannung ist echt: der Eintrag ist der Nachweis, dass eine Löschung,
> Korrektur oder Übersteuerung stattgefunden hat, und darf nicht mit dem
> gelöschten Datensatz verschwinden. Die Entscheidung gehört nach 6.5 und 6.6;
> dieses Kapitel legt sie nicht vor.

### 3.13 Beziehungen und Kardinalitäten

#### Die vier Stränge des Modells

Das Datenmodell hat vier Stränge, die sich am Einsatz (3.7) treffen.

**1. Stammdaten und Vertragsrahmen.** Ein Mandant ist entweder der Vendor Manager,
ein Kunde oder ein Lieferant. Zu jedem Kunden gehören beliebig viele Standorte
und Kostenstellen, zu jedem Lieferanten beliebig viele AÜG-Erlaubnissätze
(historisiert, nicht überschrieben). Je Gegenpartei gibt es einen oder mehrere
**Organisationsverträge** mit dem Vendor Manager; zu jedem Kundenvertrag gehören eine
oder mehrere **Preisanlagen** — je Tag genau eine gültige — und zu jeder Anlage
viele Preispositionen. Quer dazu steht der **Überlassungsvertrag**: je
Kunde-Lieferant-Paar einer gültig, ohne Verweis auf die Organisationsverträge
und ohne eigene Preise. Die Tarifzuordnung hängt an Lieferant, Kunde oder
Standort und liefert die Parameter für 5.1 und 5.2.

**2. Der Kernprozess.** Eine Bedarfsanfrage gehört zu genau einem Kunden, einem
Standort und einer Kostenstelle. Aus ihr gehen eine oder mehrere
Ausschreibungen hervor (Runden), zu jeder Ausschreibung gehört je Lieferant
genau eine Einladung, zu jeder Einladung höchstens ein Angebot, zu jedem
Angebot beliebig viele Angebotspositionen und beliebig viele Profilvorschläge
— auch keiner. Jeder Profilvorschlag verweist auf genau einen Kandidaten; ein
Kandidat kann in vielen Vorschlägen stehen. Aus einem angenommenen Vorschlag
entsteht höchstens ein Einsatz; eine Anfrage über mehrere Köpfe führt zu
mehreren Einsätzen.

**3. Durchführung und Abrechnung.** Ein Einsatz hat beliebig viele
Verlängerungen, beliebig viele Unterbrechungen und beliebig viele
Stundenjournale — je Abrechnungsperiode eines. Ein Stundenjournal hat beliebig
viele Zeitpositionen und einen oder mehrere Freigabeschritte; jede Zeitposition
kann mehrere Zuschlagsarten tragen. Eine Abrechnungsaufstellung gehört zu genau
einer Abrechnungsperiode, einem Kunden, einem Lieferanten und deren
Überlassungsvertrag und hat beliebig viele Aufstellungspositionen; jede Position
verweist auf genau ein Stundenjournal und genau einen Einsatz, sodass jeder
Betrag bis zur Zeiterfassung zurückverfolgbar ist.

**4. Querschnitt.** Dokumente hängen polymorph an Lieferant, Kunde, Kandidat,
Einsatz, Standort, Organisationsvertrag oder Überlassungsvertrag. Benutzer gehören zu genau einem Mandanten
und tragen beliebig viele Rollenzuweisungen, die ihrerseits Zuständigkeiten und
Vertretungen tragen. Audit-Einträge hängen an einem Benutzer, einer
Rollenzuweisung und einem beliebigen Objekt. Die Personenidentität steht
außerhalb der Mandantenstruktur: sie verbindet Kandidatensätze verschiedener
Lieferanten und ist nur für den Vendor Manager sichtbar — sie ist der einzige
bewusst mandantenübergreifende Knoten des Modells, mit abschließendem
Merkmalssatz und enger Zweckbindung (3.6).

#### Die fünf Kardinalitäten, die fachlich entscheidend sind

| Beziehung | Kardinalität | Warum sie so ist |
|---|---|---|
| Einladung : Angebot | 1 : 0..1 | Ein Lieferant gibt je Einladung höchstens **ein** Angebot ab; eine zweite Chance ist eine neue Ausschreibungsrunde. So bleibt die Angebotshistorie eindeutig. |
| Kandidat : Profilvorschlag | 1 : n | Derselbe Kandidat darf auf viele Anfragen vorgeschlagen werden, mit **eigenem** Status und eigener Offenlegungsstufe je Vorschlag (6.4). |
| Einsatz : Stundenjournal | 1 : n, je Periode 1 | Genau ein Journal je Einsatz und Abrechnungsperiode; Korrekturen laufen über eine Korrekturfassung, nicht über ein zweites Journal ([28], 4.4). |
| Aufstellungsposition : Stundenjournal | n : 1 | Jeder abgerechnete Betrag ist bis zur genehmigten Zeit zurückverfolgbar — Voraussetzung für die Beanstandung (4.5). |
| Personenidentität : Kandidat | 1 : n | Der einzige mandantenübergreifende Knoten; ohne ihn keine Zählung über Lieferanten hinweg (5.1). Jede Verknüpfung wird manuell bestätigt (3.6). |

#### Übersichtsdiagramm

Das Diagramm zeigt die fachlichen Beziehungen, **nicht** ein
Datenbankschema. Unterobjekte und Kataloge sind enthalten, Standardfelder aus
3.0 nicht.

```mermaid
erDiagram
    TENANT ||--o| CUSTOMER : "ist"
    TENANT ||--o| SUPPLIER : "ist"
    TENANT ||--o{ USER : "hat"

    CUSTOMER ||--o{ SITE : "hat"
    CUSTOMER ||--o{ COST_CENTER : "hat"
    SITE ||--o{ COST_CENTER : "optional zugeordnet"
    SUPPLIER ||--o{ SUPPLIER_PERMIT : "weist nach"

    CUSTOMER ||--o{ MASTER_AGREEMENT : "Vertragsstrecke Kunde"
    SUPPLIER ||--o{ MASTER_AGREEMENT : "Vertragsstrecke Lieferant"
    MASTER_AGREEMENT ||--o{ RATE_CARD : "Preisanlage je Kundenvertrag"
    RATE_CARD ||--|{ RATE_CARD_ITEM : "enthaelt"
    PREMIUM_TYPE ||--o{ RATE_CARD_ITEM : "bewertet"
    CUSTOMER ||--o{ TEMPORARY_WORK_AGREEMENT : "Entleiher"
    SUPPLIER ||--o{ TEMPORARY_WORK_AGREEMENT : "Verleiher"
    SUPPLIER_PERMIT ||--o{ TEMPORARY_WORK_AGREEMENT : "Erlaubniserklaerung"
    SUPPLIER ||--o{ COLLECTIVE_AGREEMENT_ASSIGNMENT : "Verleihertarif"
    CUSTOMER ||--o{ COLLECTIVE_AGREEMENT_ASSIGNMENT : "Entleihertarif"
    SITE ||--o{ COLLECTIVE_AGREEMENT_ASSIGNMENT : "Branchenzuschlag"

    CUSTOMER ||--o{ DEMAND_REQUEST : "meldet"
    SITE ||--o{ DEMAND_REQUEST : "Einsatzort"
    COST_CENTER ||--o{ DEMAND_REQUEST : "belastet"
    DEMAND_REQUEST ||--o{ TENDER : "Runden"
    TENDER ||--|{ TENDER_INVITATION : "verteilt an"
    SUPPLIER ||--o{ TENDER_INVITATION : "eingeladen"
    TENDER_INVITATION ||--o| SUPPLIER_OFFER : "beantwortet mit"
    SUPPLIER_OFFER ||--|{ SUPPLIER_OFFER_ITEM : "enthaelt"
    SUPPLIER_OFFER ||--o{ CANDIDATE_SUBMISSION : "schlaegt vor"

    SUPPLIER ||--o{ CANDIDATE : "fuehrt"
    CANDIDATE ||--o{ CANDIDATE_SUBMISSION : "vorgeschlagen in"
    WORKER_IDENTITY ||--o{ CANDIDATE : "verknuepft"

    CANDIDATE_SUBMISSION ||--o| ASSIGNMENT : "fuehrt zu"
    DEMAND_REQUEST ||--o{ ASSIGNMENT : "besetzt durch"
    CUSTOMER ||--o{ ASSIGNMENT : "entleiht"
    SITE ||--o{ ASSIGNMENT : "Einsatzort"
    COST_CENTER ||--o{ ASSIGNMENT : "belastet"
    SUPPLIER ||--o{ ASSIGNMENT : "verleiht"
    CANDIDATE ||--o{ ASSIGNMENT : "ist eingesetzt"
    TEMPORARY_WORK_AGREEMENT ||--o{ ASSIGNMENT : "konkretisiert durch"
    ASSIGNMENT ||--o{ ASSIGNMENT_EXTENSION : "verlaengert"
    ASSIGNMENT ||--o{ ASSIGNMENT_INTERRUPTION : "unterbrochen"

    ASSIGNMENT ||--o{ TIMESHEET : "Zeiten"
    BILLING_PERIOD ||--o{ TIMESHEET : "Zeitraum"
    TIMESHEET ||--|{ TIME_ENTRY : "enthaelt"
    TIMESHEET ||--|{ TIMESHEET_APPROVAL : "Freigabeschritte"
    TIME_ENTRY }o--o{ PREMIUM_TYPE : "Zuschlaege"
    TIMESHEET ||--o| TIMESHEET : "Korrekturfassung"

    BILLING_PERIOD ||--o{ BILLING_STATEMENT : "Aufstellungen"
    TEMPORARY_WORK_AGREEMENT ||--o{ BILLING_STATEMENT : "Grundlage"
    BILLING_STATEMENT ||--|{ BILLING_STATEMENT_ITEM : "enthaelt"
    TIMESHEET ||--o{ BILLING_STATEMENT_ITEM : "Grundlage"
    ASSIGNMENT ||--o{ BILLING_STATEMENT_ITEM : "abgerechnet"
    RATE_CARD_ITEM ||--o{ BILLING_STATEMENT_ITEM : "Herkunft des Preises"
    BILLING_STATEMENT ||--o| BILLING_STATEMENT : "Storno zu"

    SUPPLIER_PERMIT ||--|| DOCUMENT : "Urkunde"
    SUPPLIER ||--o{ DOCUMENT : "Nachweise"
    CANDIDATE ||--o{ DOCUMENT : "Nachweise"
    ASSIGNMENT ||--o{ DOCUMENT : "Unterweisung"
    MASTER_AGREEMENT ||--o{ DOCUMENT : "Vertragsunterlagen"

    USER ||--o{ ROLE_ASSIGNMENT : "hat"
    ROLE ||--o{ ROLE_ASSIGNMENT : "Katalog"
    ROLE_ASSIGNMENT ||--o{ RESPONSIBILITY_SCOPE : "Zustaendigkeit"
    ROLE_ASSIGNMENT ||--o{ DELEGATION : "vertreten durch"
    USER ||--o{ DELEGATION : "vertritt"
    USER ||--o{ ACCOUNT_ASSIGNMENT : "betreut"
    CUSTOMER ||--o{ ACCOUNT_ASSIGNMENT : "betreut von"
    USER ||--o{ AUDIT_ENTRY : "handelt"
    ROLE_ASSIGNMENT ||--o{ AUDIT_ENTRY : "in Funktion"
    DELEGATION ||--o{ AUDIT_ENTRY : "Vertretungsvermerk"
```

**Was das Diagramm nicht zeigt.** Die Mandantengrenze. Sie ist keine Beziehung,
sondern eine Bedingung über jeder Beziehung: eine Kante zwischen zwei Objekten
verschiedener Mandanten ist nur dort zulässig, wo Kapitel 2.3 sie ausdrücklich
erlaubt. Das betrifft insbesondere `TENDER_INVITATION` (Vendor Manager →
Lieferant), `ASSIGNMENT` (Vendor Manager ↔ Kunde ↔ Lieferant), `TIMESHEET`
(Lieferant → Kunde) und `WORKER_IDENTITY` (nur Vendor Manager).

### 3.14 Benachrichtigung und Eskalation

#### Benachrichtigung (`notification`)

**Zweck.** Die Nachricht, die ein Befund oder ein Fristablauf auslöst — und
zugleich die Spur, dass sie ausgelöst wurde. 2.4 verlangt beides: eine
Eskalation „adressiert einen Vorgang an eine weitere Stelle", und „jede Stufe
wird als Audit-Eintrag erfasst, mit Anlass, Adressat und Zeitpunkt". Ohne ein
Objekt dafür wäre die Nebenwirkung „Benachrichtigung an `KB`", die Kapitel 4 in
fast jeder Zeile nennt, eine Zusage ohne Gegenstand.

**Abgrenzung.** Die Benachrichtigung **ändert nichts**. Sie genehmigt nicht,
verlängert nicht und besetzt nicht (2.4, Regel 1); sie ist weder ein Übergang
noch eine Vorbedingung. Sie ist auch **nicht** der Zustellweg: sie ist das, was
festgestellt wurde, und **wie** sie den Empfänger erreicht, steht unten in
„Zustellweg" — in zwei eigenen Objekten, der Zustellung
(`notificationDelivery`) und dem Lesevermerk (`notificationRead`). Beide treten
neben die Benachrichtigung und ändern sie nicht.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Anlass | `trigger` | Katalogwert | Pflicht | ein Eskalationsanlass aus 2.4, eine Zeile des nächtlichen Laufs aus 5.5.1 oder ein **Übergang** aus Kapitel 4 (`statusTransition`) |
| Objektart / Vorgang | `objectType` / `objectRef` | Text / Verweis | Pflicht | derselbe Zuschnitt wie im Audit-Eintrag (3.12) |
| Benennung des Vorgangs | `objectLabel` | Text | optional | „Bedarfsanfrage BA-2026-0007" — lesbar, für Betreff und Postfachliste. `objectRef` bleibt die technische Kennung; sie taugt nicht als Betreff. Enthält nur, was jeder Beteiligte sehen darf (2.4, Regel 3) |
| Statuswechsel | `statusFrom` / `statusTo` | Statuswerte (Kapitel 4) | optional | gesetzt bei `trigger = statusTransition`; derselbe Zuschnitt wie im Audit-Eintrag (3.12). `statusFrom` bleibt leer, wo Kapitel 4 „—" führt, also bei der Anlage |
| Mandant | `tenantId` | Verweis (3.11) | Pflicht | Mandant des **betroffenen Objekts**, wie in 3.12 |
| Adressat: Rolle | `recipientRoleCode` | Rollenkürzel (2.1) | Pflicht | 2.4 adressiert die **zuständige Rolle**, nicht eine Person |
| Adressat: Organisation | `recipientTenantId` | Verweis (3.11) | Pflicht | die Organisation, in der die Rolle wirkt |
| Eskalationsstufe | `escalationLevel` | Ganzzahl ab 1 | Pflicht | 1 = die zuständige Rolle; höhere Stufen nach der Stufenfolge in 2.4 |
| Art | `kind` | `information`, `warning`, `escalation` | Pflicht | folgt der Ergebnisart aus 5.5.2; `escalation` ist die Warnung mit Pflicht-Eskalation |
| Prüfung | `ruleRef` | `P1` … `P11` | optional | gesetzt, wo der Anlass aus Kapitel 5 kommt |
| Meldung | `message` | Text | Pflicht | **nur** Daten, die der Empfänger nach 2.3 sehen darf (2.4, Regel 3) |
| Erzeugt am | `raisedAt` | Zeitpunkt | Pflicht | |
| Lauf | `runDate` | Datum | optional | Stichtag des nächtlichen Laufs (5.5.1 c); leer bei einer Benachrichtigung aus einem Übergang |

**Mandant und Eigentümer.** Die Benachrichtigung gehört technisch dem
Vendor Manager und ist dem Mandanten des **betroffenen Objekts** zugeordnet — wie
der Audit-Eintrag (3.12). Lesen darf sie nur, wer die adressierte
Rollenzuweisung trägt ([47]).

**Eindeutigkeit — nur für den Lauf.** Je Anlass, Vorgang, Adressat, Stufe und
**Lauftag** eine Benachrichtigung. Der nächtliche Lauf läuft täglich über
denselben Bestand; ohne diese Bedingung entstünde an jedem Tag dieselbe
Nachricht erneut, und die Stufenfolge aus 2.4 wäre nicht mehr erkennbar.

Eine Benachrichtigung **aus einem Übergang** trägt keinen Lauftag und
unterliegt der Bedingung nicht. Sie entsteht genau einmal, nämlich mit ihrem
Übergang, und derselbe Übergang kann an demselben Vorgang mehrfach
stattfinden: 4.4 führt `inApproval` → `inApproval` je Freigabestufe, und ein
Eine Aufstellung kann nach einer geklärten Beanstandung erneut freigegeben und erneut
beanstandet werden (4.5). Eine Eindeutigkeitsbedingung ohne Lauftag würde
genau diese zweite Nachricht unterdrücken — also die, auf die jemand wartet.

**Beziehungen.** n Benachrichtigungen : 1 Vorgang (polymorph wie in 3.12) ·
n Benachrichtigungen : 1 Rollenzuweisung, über Rolle und Mandant.

#### Benachrichtigung aus einem Übergang

**Der Katalog ist die Spalte „Nebenwirkungen" in Kapitel 4.** Wo dort
„Benachrichtigung an `KG`" steht, entsteht mit dem Übergang eine
Benachrichtigung an `KG`; wo nichts steht, entsteht keine. Das ist keine
Auslegung, sondern eine Abschrift — und sie ist vollständig zu lesen: `4.2.2`
sagt zu `submitted` → `reviewed` ausdrücklich „keine Benachrichtigung an andere
Lieferanten", und zu `released` → `confirmed` (4.5) sagt die Spalte nichts.
Beide Übergänge erzeugen deshalb keine.

**Art und Stufe.** Ein Übergang hat stattgefunden; die Nachricht darüber ist
eine `information` auf Stufe 1. `escalation` trägt sie nur, wo Kapitel 4 das
Wort selbst benutzt: `active` → `blocked` in 4.6 nennt „Benachrichtigung an
`LA`; **Eskalation** an `MA`" — die zweite Stufe desselben Anlasses. Ein
Eskalations*anlass*, den die Spalte nennt (4.2.1 „Ausschreibung ohne Angebot",
4.5 „Aufstellung beanstandet und nicht geklärt", 5.4 „Nachweis fehlt"), ist dagegen
**keine** Eskalation dieses Übergangs: er läuft nach Zeit und gehört dem
nächtlichen Lauf (5.5.1 c, 2.4 Regel 2).

**Relative Adressaten.** Kapitel 4 benennt einige Adressaten nicht mit dem
Rollenkürzel, sondern aus dem Vorgang heraus. Sie lösen sich so auf:

| Wortlaut in Kapitel 4 | Adressat | Verweis |
|---|---|---|
| „an den Antragsteller" | die Rolle, die den Antrag gestellt hat (`requestedBy`) | 4.3 Verlängerung |
| „an beide Seiten" | `KB` des Kunden **und** `LD` des Lieferanten | 4.3 |
| „an die jeweils andere Seite" | die Seite, die den Antrag **nicht** gestellt hat | 4.3 |
| „an alle Beteiligten" | `KB`, `KG`, `KE`, `LD` und `MD` — die Rollen, die 4.3 am Einsatz und an seiner Verlängerung nennt | 4.3 |
| „an die Rolle der ersten / nächsten Stufe" | das **kopierte** Rollenkürzel des offenen Freigabeschritts | 4.4, 3.1 |
| „an die erfassende Seite" | die Rolle, die das Journal eingereicht hat | 4.4 |
| „an `KE` bzw. `LD`", „an beide Parteien" (Aufstellung) | **beide** — die Aufstellung hat keine Seiten mehr, sie wird für Kunde und Lieferant gleichzeitig sichtbar (4.5.2) | 4.5 |
| „an `KE` bzw. `LD`" (Korrekturfassung) | **beide** — die Korrektur storniert die Aufstellungspositionen, die beide Parteien betreffen | 4.4 |
| „an die beanstandende Seite" | die Seite, von der die Beanstandung kam | 4.5 |
| „an den Einsteller" | die Rolle, die den Nachweis eingestellt hat | 5.4 |

Eine Rolle ohne Organisation im Vorgang ist **nicht adressierbar**: eine
Nachricht an `KE` zu einem Vorgang ohne Kunden hätte keinen Empfänger. Sie
entfällt, statt an irgendwen zu gehen (2.3).

**„über `MD`".** 4.2.3 schreibt „Benachrichtigung an `MD`, von dort an `LD`"
und „Benachrichtigung an `LD` über `MD`". Ein Weiterleitungsmechanismus ist
damit nicht gemeint und wird nicht gebaut: beide Rollen erhalten die
Nachricht, jede auf Stufe 1 in ihrer Organisation. Der Zusatz sagt, **wer sie
verantwortet** — der Vendor Manager —, nicht, auf welchem Weg sie läuft.

**Begründung.** Die Meldung enthält die Pflichtbegründung des Übergangs nur
dort, wo Kapitel 4 es sagt: `terminatedEarly` (4.3), `rejected` am
Stundenjournal (4.4) und `rejected` am Nachweis (5.4) tragen „mit Begründung".
Sonst nicht — eine Begründung ohne diesen Auftrag wäre eine Offenlegung, die
2.3 nicht deckt.

**Protokoll je Stufe (2.4, Regel 4).** „Jede Stufe wird als Audit-Eintrag
erfasst, mit Anlass, Adressat und Zeitpunkt." Gemeint ist die **Eskalation**:
einen eigenen Eintrag je Stufe tragen die Nachrichten der Art `escalation` —
aus einem Übergang die Sperre des Lieferanten (4.6), aus dem nächtlichen Lauf
jede Zeile, deren Ergebnis eine Eskalation ist. Eine Information oder Warnung
trägt ihn nicht: sie ist keine Stufe einer Eskalation, und ihr Ergebnis steht
schon im Eintrag nach 5.5.2 Nr. 1. Beide Einträge stehen nebeneinander — der
eine nennt das **Ergebnis**, der andere den **Empfänger**.

**Warnungen aus 4.7.** Ein Übergang, dessen Prüfung nach 4.7 eine **Warnung**
ergibt, „erzeugt eine Benachrichtigung an die zuständige Rolle und einen
Eskalationsanlass (2.4)". Das ist ein **eigener** Anlass desselben Übergangs:
`trigger = ruleWarning`, `kind = warning`, `ruleRef` gesetzt, Adressaten nach
5.5.2 Nr. 6. Er tritt neben die Nachricht aus der Spalte „Nebenwirkungen", er
ersetzt sie nicht — die eine sagt, dass der Vorgang weitergegangen ist, die
andere, womit.

**Statusmodell.** Keines. Eine Benachrichtigung wird erzeugt und bleibt; sie
hat keinen Lebenslauf, den Kapitel 4 führen müsste. Einen Zustand „gelesen"
trägt sie **nicht**: er gehört nicht der Nachricht, sondern der Person, die sie
gelesen hat, und steht deshalb im Lesevermerk (unten). Die Zeile
„Benachrichtigung" in 2.2 trägt darum weiter nur `L` — ein Lesevermerk ändert
die Benachrichtigung nicht, er entsteht neben ihr.

**Datenkategorie (→ 6.3).** Mittelbar personenbezogen: die Meldung kann einen
Einsatz und damit eine Person benennen. Sie unterliegt deshalb denselben
Sichtbarkeitsregeln wie der Vorgang selbst (2.3, 2.4 Regel 3).

#### Zustellweg (`deliveryChannel`)

**Zwei Wege, beide immer.** Eine Benachrichtigung erscheint im **Postfach** des
Systems *und* geht als **E-Mail mit der Meldung** hinaus. Keiner der beiden
ersetzt den anderen: das Postfach ist der Bestand — vollständig, nachlesbar und
an die Sichtbarkeitsregeln gebunden —, die E-Mail ist der Anstoß, der den
Empfänger erreicht, ohne dass er nachsieht. Eine Frist, die niemand bemerkt,
ist der Anlass dieses Kapitels.

Das **Postfach** ist keine Kopie, sondern eine Sicht auf die
Benachrichtigungen selbst: wer sie nach [47] lesen darf, findet sie dort. Es
entsteht deshalb kein Objekt je Postfacheintrag.

Die **Übergabe an ein Fremdsystem** gibt es nicht (Frage 7: die drei dort
entschiedenen Schnittstellen betreffen Stunden und Abrechnung, nicht
Benachrichtigungen). Sie wäre ein dritter Weg und kein Ersatz für diese
zwei.

**Wer die E-Mail erhält.** Die Personen, die die **adressierte
Rollenzuweisung** tragen — eigen oder in Vertretung (2.4, Regel 2; dieselben,
denen [47] die Nachricht im System zeigt). Zwei Abgrenzungen dazu:

- Wer die Nachricht nur **kraft Aufsicht** sieht, erhält keine E-Mail. `MA`
  sieht das Benachrichtigungsaufkommen des Betriebs wie das Protokoll ([47],
  letzter Satz); das ist ein Leserecht und macht ihn nicht zum Adressaten. Ist
  die Nachricht an `MA` gerichtet, erhält er sie wie jeder Adressat.
- Die **Vertretung** erhält die E-Mail der Stufe, zu der die vertretene
  Rollenzuweisung gehört. Das ist nicht die Stufe „an deren Vertretung" aus
  2.4 Regel 2: die ist eine **eigene** Erinnerung, weil nichts geschehen ist.
  Hier geht es um die erste Nachricht — und wäre der Rolleninhaber abwesend und
  die Vertretung nicht adressiert, erreichte sie niemanden, der handeln kann.

**Die Adresse** ist die Anmeldekennung (`loginIdentifier`, 3.11) — sie **ist**
eine E-Mail-Adresse. Ein zweites Adressfeld gibt es nicht: eine abweichende
Zustelladresse wäre eine zweite Wahrheit über die Person, ohne dass ein Kapitel
sie verlangt.

**Was in der E-Mail steht.** Betreff: Art, Anlass und die **Benennung** des
Vorgangs — nicht seine technische Kennung, die dem Empfänger nichts sagt. Text:
die Meldung (`message`), der Vorgang mit Benennung **und** Verweis, die Stufe,
die Prüfung, der Zeitpunkt und der Lauftag, soweit gesetzt — also genau die Felder, die die Anzeige auch zeigt. Nichts
darüber hinaus: `message` ist nach 2.4 Regel 3 bereits auf das beschränkt, was
der Empfänger sehen darf, und die E-Mail fügt keine Namen, keine Begründung und
keine Anhänge hinzu.

**Geprüft wird zweimal.** Beim Anlegen des Auftrags und erneut unmittelbar vor
dem Versand. Wer die Rollenzuweisung in der Zwischenzeit verloren hat oder
deaktiviert ist, erhält nichts mehr (2.3) — der Auftrag endet als
`suppressed`: unterblieben, nicht gescheitert. Die zweite Prüfung ist nötig,
weil zwischen Anlegen und Versand Zeit liegt; ohne sie würde eine
Rechteänderung von einer wartenden E-Mail überholt.

**Zum Datenschutz.** Mit dem Inhalt verlässt ein mittelbar personenbezogener
Text das System. Der Mailbetreiber ist damit **Auftragsverarbeiter**: AVV,
Serverstandort und Transportverschlüsselung gelten für ihn wie für den Hoster
(6.8, 6.9) — welcher es ist, hängt an *offener Frage 2*. Ohne konfigurierten
Mailweg geht nichts hinaus; die Aufträge bleiben offen, statt stillschweigend
zu verfallen.

#### Zustellung (`notificationDelivery`)

**Zweck.** Der Auftrag, eine Benachrichtigung **einer Person** zuzustellen —
und die Spur, ob es gelungen ist. Ohne ihn wäre der Versand eine Handlung ohne
Gedächtnis: niemand könnte sagen, ob die E-Mail hinausgegangen ist, und der
nächste Durchgang würde sie erneut senden.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Benachrichtigung | `notificationId` | Verweis (3.14) | Pflicht | |
| Empfänger | `recipientUserId` | Verweis (3.11) | Pflicht | die **Person**; die adressierte Rolle steht an der Benachrichtigung |
| Zustand | `status` | `pending`, `sent`, `failed`, `suppressed` | Pflicht | |
| Versuche | `attempts` | Ganzzahl ab 0 | Pflicht | |
| Letzter Versuch | `lastAttemptAt` | Zeitpunkt | optional | |
| Zugestellt am | `sentAt` | Zeitpunkt | optional | gesetzt bei `sent` |
| Grund | `statusReason` | Text | optional | bei `failed` der Fehler, bei `suppressed` der Grund nach 2.3 |

**Eindeutigkeit.** Je Benachrichtigung und Person **eine** Zustellung. Eine
Nachricht wird einmal zugestellt, auch wenn sie an eine Rolle geht, die mehrere
Personen tragen — jede erhält ihre eigene.

**Übergänge.** `pending` → `sent`, `pending` → `failed` (nach
`deliveryAttemptLimit` Versuchen, endgültig) und `pending` → `suppressed`. Kein
Weg zurück: eine zugestellte E-Mail ist nicht zurückzuholen. Das ist **kein**
Statusmodell im Sinne von Kapitel 4 — über eine Zustellung entscheidet niemand,
sie wird versucht; die Werte sind das Protokoll des Versuchs.

**Kein Lesenachweis.** Zugestellt heißt nicht gelesen. Einen Lesenachweis per
E-Mail gibt es nicht — er wäre eine Zusage, die kein Mailweg hält. „Gelesen"
entsteht nur im Postfach.

**Protokoll.** Kein Audit-Eintrag je E-Mail. Die Benachrichtigung ist nach 3.14
ihre eigene Spur, und die Zustellung ist die Spur des Versands: Empfänger,
Zeitpunkt, Zustand und Grund stehen in ihr. Was 2.4 Regel 4 verlangt — die
Eskalationsstufe mit Anlass, Adressat und Zeitpunkt —, ist beim Anlegen der
Nachricht schon protokolliert.

**Datenkategorie (→ 6.3).** Wie die Benachrichtigung mittelbar
personenbezogen; zusätzlich benennt die Zustellung die **Person**, die etwas
erfahren hat. Für sie gilt deshalb, was 6.6 für Protokolldaten festlegt.

#### Lesevermerk (`notificationRead`)

**Zweck.** Der Vermerk, dass **diese Person** diese Nachricht gesehen hat. Ein
Postfach ohne „neu" ist nach wenigen Tagen unbenutzbar, und damit auch die
Nachricht, auf die es ankommt.

| Deutsch | Bezeichner | Typ / Wertebereich | Pflicht | Bemerkung |
|---|---|---|---|---|
| Benachrichtigung | `notificationId` | Verweis (3.14) | Pflicht | |
| Leser | `userId` | Verweis (3.11) | Pflicht | immer der Handelnde |
| Gelesen am | `readAt` | Zeitpunkt | Pflicht | |

**Je Person, nicht je Rolle.** Dass ein Koordinator eine Nachricht gelesen hat,
sagt nichts darüber, ob die Vertretung oder ein zweiter Koordinator sie gesehen
hat. Der Vermerk hängt deshalb an der Person — adressiert bleibt die Rolle
(3.14), gelesen wird einzeln.

**Wer ihn setzen darf.** Wer die Nachricht nach [47] lesen darf, und **nur für
sich selbst**. Ein fremder Lesevermerk ist nicht ausdrückbar: der Leser ist
immer der Handelnde. Deshalb braucht 2.2 keine neue Zeile — das Recht ist das
Leserecht an der Benachrichtigung, und die Benachrichtigung selbst bleibt
unverändert.

**Ohne Wirkung auf die Eskalation.** Die Eskalation läuft nach Zeit (2.4,
Regel 2): ein gelesener Hinweis hält die nächste Stufe nicht auf, ein
ungelesener löst sie nicht aus. Der Lesevermerk erleichtert dem Empfänger die
Übersicht; eine Tatsache des Verfahrens ist er nicht.

**Rücknahme.** Ein Lesevermerk wird nicht zurückgenommen. Er sagt nicht „diese
Nachricht ist erledigt", sondern „ich habe sie gesehen", und das bleibt wahr.

**Stufen aus einer Prozessfrist.** Bei den Anlässen aus **Kapitel 5** steht die
Stufe in der Restzeit: 5.4.4 und 5.1.6 nennen Vorlaufwerte je Stufe, und der
nächtliche Lauf liest sie ab. Bei den **Prozessfristen** aus 4.0 gibt es nur
einen Termin — dort zählt der **Stufenabstand** (2.4, Regel 6): Stufe 1
entsteht mit dem Befund, jede weitere nach einem vollen Abstand, je Anlass
festgelegt und je Kunde konfigurierbar. Kumulativ, wie in Kapitel 5: die
höhere Stelle tritt hinzu, die zuständige bleibt adressiert. Die **Vertretung**
ist keine eigene Stufe — adressiert wird eine Rolle in einer Organisation, und
wer sie vertritt, erhält deren Nachricht über den Zustellweg.

### 3.15 Kennzahlen (Reporting)

**Zweck.** Die Kennzahlen, die das System liefern muss (Frage 9). Zwei
Gruppen, und die Reihenfolge ist eine Entscheidung: zuerst die **AÜG-Über­
wachung**, weil an ihr die Haftung hängt, danach die **Betriebssteuerung**.

**Was dieses Kapitel nicht tut.** Es rechnet nichts Neues. Jede Kennzahl der
ersten Gruppe folgt aus Feldern, die Kapitel 3 schon führt und Kapitel 5 schon
fortschreibt; das Reporting ist eine **Sicht** darauf. Eine Kennzahl, die ein
neues Feld bräuchte, steht hier nicht — sie wäre eine Änderung von Kapitel 3.

#### a) AÜG-Überwachung

| Kennzahl | Bezeichner | Grundlage |
|---|---|---|
| Einsätze mit Restzeit zur Höchstüberlassungsdauer | `maxDurationRemaining` | `maxDurationEndDate` je Einsatz (3.7, 5.1) |
| Einsätze über der Warnschwelle | `maxDurationAtRisk` | Vorlaufwerte aus 5.0 |
| Fällige Equal-Pay-Termine ohne Vergleichsentgelt | `equalPayDueWithoutWage` | `equalPayDueDate`, `comparableWage` (5.2) |
| Lieferanten mit ablaufender Erlaubnis | `permitExpiring` | `supplierPermit` (3.2, 5.4) |
| Fehlende oder abgelaufene Pflichtnachweise | `mandatoryDocumentsMissing` | Katalog 5.4.4 |
| Offene Unterbrechungen über der Drei-Monats-Schwelle | `interruptionOverThreshold` | 5.1.4 |
| Offene Eskalationen je Stufe | `openEscalations` | Benachrichtigungen (3.14) |

Jede dieser Kennzahlen ist je **Kunde**, je **Lieferant** und über alle
Mandanten zu lesen — die Mandantengrenze gilt auch im Reporting (2.3): der
Kunde sieht seine Zahlen, der Lieferant seine, der Vendor Manager die Quersicht.

#### b) Betriebssteuerung

Festgelegt ist die Gruppe, nicht die Rechnung: Besetzungsquote je Lieferant,
Zeit von der Bedarfsanfrage bis zur Besetzung, Angebotsquote je Ausschreibung,
**Gebührenvolumen** je Lieferant und Periode (Summe der `feeAmount` der
bestätigten Aufstellungen, 3.9). Dazu die **Prüfliste des Kunden**: seine
Abrechnungsaufstellungen einer Periode, gegliedert je Lieferant und Einsatz, mit
Stunden, Zuschlägen und Nettosumme — keine eigene Datenhaltung, sondern die
Kundensicht auf 3.9. **Die Definitionen fehlen** — was „besetzt" zählt,
ab wann die Zeit läuft, ist je Haus verschieden. Einen **Deckungsbeitrag je
Einsatz** führt die Gruppe nicht mehr: er setzte eine Spanne zwischen Einkauf
und Verkauf voraus, die es nicht gibt (1.2). An seine Stelle tritt das
Gebührenvolumen. Sie werden hier nachgetragen, bevor eine Zahl gerechnet wird;
eine Kennzahl ohne Definition ist eine Zahl ohne Aussage.

## 4. Statusmodelle

Dieses Kapitel beschreibt, **welcher Übergang wann und durch wen** zulässig
ist. Die Berechtigungsmatrix 2.2 sagt mit `S` nur, *wer überhaupt* einen Status
wechseln darf; dieses Kapitel ist die zweite Hälfte dieser Aussage. Die Objekte
und ihre Felder stehen in Kapitel 3 und werden hier nicht erweitert.

- 4.1 Bedarfsanfrage
- 4.2 Einladung, Lieferantenangebot, Profilvorschlag
- 4.3 Einsatz und Verlängerung
- 4.4 Stundenjournale und Freigabeschritte
- 4.5 Abrechnungsperiode und Abrechnungsaufstellung
- 4.6 Lieferantenstatus
- 4.7 Querschnitt: Statusübergang → AÜG-Prüfung → Ergebnisart
- 4.8 Verträge und Preisanlage

### 4.0 Konventionen für alle Statusmodelle

Die folgenden Regeln gelten für **jedes** Modell dieses Kapitels und werden in
den einzelnen Abschnitten nicht wiederholt.

1. **Nur genannte Übergänge.** Ein Status wechselt ausschließlich durch einen in
   diesem Kapitel genannten Übergang. Was nicht aufgeführt ist, ist nicht
   zulässig — auch nicht „aus Versehen" durch eine Feldänderung. Jedes Modell
   nennt deshalb ausdrücklich, welche Übergänge es **nicht** gibt.
2. **Berechtigung ist dreifach bedingt.** Die auslösende Rolle braucht `S` in
   der Matrix 2.2, die Mandantenzuordnung des Objekts und die Zuständigkeit
   (Kapitel 2). Fehlt eine der drei, ist der Übergang unzulässig, selbst wenn
   dieses Kapitel ihn nennt.
3. **Jeder Übergang wird protokolliert.** Ein Übergang erzeugt einen
   Audit-Eintrag mit `operation = transition` und `statusFrom` / `statusTo`
   (3.12). Handlungen in Vertretung tragen zusätzlich den Vertretungsvermerk
   (2.4, Regel 6). Die Spalte „Nebenwirkungen" nennt den Protokolleintrag nur
   dort gesondert, wo er über diesen Pflichtumfang hinausgeht (z. B. eine
   Pflichtbegründung).
4. **Kein genehmigender Übergang durch Fristablauf.** Zeit allein genehmigt,
   verlängert, besetzt und bestätigt nichts (2.4, Regel 1). Zeitgesteuerte
   Übergänge gibt es nur dort, wo sie **entziehen** statt zu gewähren:
   `expired` bei Bedarfsanfrage, Einladung und Angebot. Alles andere wird
   eskaliert, nicht gewechselt.
5. **Sperren sind keine Zustände.** Ein Prüfergebnis „Sperre" (5.5) verhindert
   einen Übergang; es erzeugt keinen eigenen Status. Ein gesperrter Vorgang
   bleibt in seinem Zustand stehen. Nur beim Lieferanten ist `blocked` ein
   echter Zustand (4.6) — er beschreibt die Organisation, nicht ein
   Prüfergebnis.
6. **Vier-Augen-Prinzip.** Wo ein Übergang eine Freigabe ist, darf er nicht von
   derselben Person ausgelöst werden, die den Vorgang erstellt oder beantragt
   hat — auch nicht in Vertretung (2.4, Regel 5). Das betrifft die Freigabe der
   Bedarfsanfrage (4.1), die Freigabe der Abrechnungsaufstellung (4.5, Fußnote [30])
   und die Entsperrung eines Lieferanten (4.6, Fußnote [5]).
7. **Der Vendor Manager ersetzt keine Kundenentscheidung.** Kein Übergang, den
   dieses Kapitel einer Kundenrolle zuweist, darf vom Vendor Manager vollzogen
   werden — auch nicht in Vertretung und auch nicht nach Fristablauf (2.1,
   2.4 Regel 3). Liegengebliebene Entscheidungen werden eskaliert.
8. **Benachrichtigungen unterliegen den Sichtbarkeitsregeln.** Eine
   Benachrichtigung aus einem Übergang enthält nur Daten, die der Empfänger
   nach 2.3 sehen darf; mehrere Lieferanten stehen nie gemeinsam im Adressfeld
   (2.3, Regel 2). Das Objekt und die Auflösung der Adressaten stehen in
   **3.14**; die Spalte „Nebenwirkungen" dieses Kapitels ist ihr Katalog.
9. **Endzustände sind endgültig.** Aus einem Endzustand führt kein Übergang
   zurück. Ein Vorgang, der nach einem Endzustand wiederholt werden soll,
   entsteht als **neues** Objekt (neue Ausschreibungsrunde, neuer Einsatz,
   Korrekturfassung, Storno- und Nachbeleg).
10. **Systemübergänge.** Zeitgesteuerte und abgeleitete Übergänge trägt das
    System. Der Audit-Eintrag führt dann ein Systemkennzeichen statt eines
    Benutzers (3.12).

    Es gibt **sieben**, und sie stehen in diesem Kapitel, nicht in Kapitel 5:

    | Übergang | Auslöser | Folge |
    |---|---|---|
    | Einladung `invited`/`viewed` → `expired` (4.2.1) | `offerDeadline` der Ausschreibung verstrichen oder Ausschreibung geschlossen, kein Angebot | Benachrichtigung an `MD`; der Eskalationsanlass „Ausschreibung ohne Angebot" läuft daneben weiter (2.4) |
    | Angebot `submitted`/`reviewed` → `expired` (4.2.2) | `offerValidUntil` verstrichen, keine Entscheidung | Benachrichtigung an `LD` und `MD`; seine offenen Vorschläge werden abgelehnt |
    | Profilvorschlag → `rejected` (4.2.3) | **abgeleitet**: das Angebot ist `expired` | Fristbegründung ohne Fremdbezug; Benachrichtigung an `LD` über `MD` |
    | Bedarfsanfrage → `expired` (4.1) | Bedarfsbeginn verstrichen, ohne Besetzung | Benachrichtigung an `KB` und `MD`; offene Vorschläge schließt `MD` mit Begründung (4.2.3) |
    | Organisationsvertrag `active` → `expired` (4.8) | `validTo` verstrichen | Keine neue Ausschreibung des Kunden bzw. keine neue Einladung an den Lieferanten; laufende Einsätze laufen weiter; Benachrichtigung an `MA` |
    | Überlassungsvertrag `active` → `expired` (4.8) | `validTo` verstrichen | Kein neuer Einsatz und keine neue Abrechnungsaufstellung zu diesem Kunde-Lieferant-Paar; laufende Einsätze laufen weiter (K1 ergibt dann eine Warnung, 5.3.3); Benachrichtigung an `MA`, `KE` und `LD` |
    | Preisanlage `active` → `expired` (4.8) | eine Nachfolgeanlage desselben Kunden hat begonnen | Die Nachfolgeanlage gilt ab ihrem `validFrom`; für frühere Leistungstage bleibt die abgelaufene maßgeblich (3.3); Benachrichtigung an `MA` |

    **Entzogen wird, nie gewährt** (Regel 4): jeder dieser Übergänge nimmt eine
    Möglichkeit, keiner genehmigt, besetzt oder verlängert etwas.

    **Wann sie laufen:** im **Übergangslauf** (`deadlineTransitionRun`), einem
    eigenen Durchgang vor dem nächtlichen Prüflauf (5.5.1 c), ausgelöst von
    demselben Planer. Getrennt, weil der Prüflauf nach 5.5.1 c **keinen**
    Statuswechsel erzeugt und das so bleibt: der Übergangslauf vollzieht die
    Übergänge, der Prüflauf findet danach die Lage vor, die sie hinterlassen
    haben. Jeder Übergang läuft in seiner **eigenen** Transaktion — ein
    Vorgang, der seine Vorbedingungen nicht erfüllt, hält die übrigen nicht
    auf.

**Namenskonvention.** Statusbezeichner sind modellübergreifend einheitlich:
derselbe Bezeichner bedeutet dasselbe. Wo ein Zustand fachlich etwas anderes
ist, trägt er einen anderen Namen — deshalb heißt die besetzte Bedarfsanfrage
`filled` und der regulär beendete Einsatz `completed`, nicht beides „fertig".

**Prozessfristen.** Die Fristwerte dieses Kapitels sind **Vorbelegungen** und je
Kunde über `processDeadlineConfig` (3.1) konfigurierbar (2.4, Regel 5). Sie sind
Prozessfristen ohne rechtliche Wirkung; die AÜG-Fristen stehen ausschließlich in
Kapitel 5. Fristablauf löst Erinnerung und Eskalation aus, nie einen Übergang
(Regel 4).

| Anlass | Konfigurationsschlüssel | Vorbelegung | Stufenabstand (2.4, Regel 6) | Wirkung bei Ablauf |
|---|---|---|---|---|
| Entscheidung über eine eingereichte Bedarfsanfrage | `demandApprovalDeadlineDays` | 3 Arbeitstage ab `submitted` | `demandApprovalEscalationStepDays` — 2 Arbeitstage | Eskalation KG → Vertretung → KB → MD (2.4) |
| Kenntnisnahme einer Einladung | `invitationViewDeadlineDays` | 1 Arbeitstag ab `invitedAt` | `invitationViewEscalationStepDays` — 1 Arbeitstag | Erinnerung an LD, dann LA |
| Angebotsfrist | Objektfeld `offerDeadline` (3.4, 3.5) | keine Vorbelegung — je Anfrage bzw. Runde | `offerDeadlineEscalationStepDays` — 1 Arbeitstag | Einladung ohne Angebot auf `expired`; Eskalation (2.4) |
| Bindefrist eines Angebots | Objektfeld `offerValidUntil` (3.5) | keine Vorbelegung — je Angebot, optional | — (2.4 nennt keinen Anlass) | Angebot auf `expired`, offene Profilvorschläge werden abgelehnt (4.2) |
| Rückmeldung des Kunden auf ein vorgelegtes Profil | `submissionFeedbackDeadlineDays` | 3 Arbeitstage ab `releasedToCustomer` | `submissionFeedbackEscalationStepDays` — 2 Arbeitstage | Eskalation KB → Vertretung → KG → MD (2.4) |
| Entscheidung über eine Verlängerung | `extensionApprovalDeadlineDays`, `extensionApprovalLatestDaysBeforeEnd` | 5 Arbeitstage ab `requested`, spätestens 10 Kalendertage vor Einsatzende — es gilt der **frühere** der beiden Termine | `extensionApprovalEscalationStepDays` — 2 Arbeitstage | Eskalation KG → Vertretung → KE → MD |
| Einreichung eines Stundenjournals | `timesheetSubmissionDeadlineDays` | 3 Kalendertage nach `periodTo` | `timesheetSubmissionEscalationStepDays` — 1 Kalendertag | Eskalation LD → LA → MD (2.4) |
| Genehmigung eines Stundenjournals | `timesheetApprovalDeadlineDays` | `reminderAfterDays` Tage nach `periodTo` der Abrechnungsperiode (3.9) — einen festen Schlusstermin gibt es nicht (*Frage 55*) | `timesheetApprovalEscalationStepDays` — 1 Kalendertag | Eskalation; **keine** Genehmigungsfiktion |
| Prüfung einer Abrechnungsaufstellung | `billingReviewDeadlineDays` | 14 Kalendertage ab `released` | `billingReviewEscalationStepDays` — 7 Kalendertage | Erinnerung, dann Eskalation; **keine** Bestätigungsfiktion |
| Klärung einer Beanstandung | — keine Frist: der Befund entsteht mit der Beanstandung (4.5.2) | — | `billingDisputeEscalationStepDays` — 7 Kalendertage | Eskalation MD → MA (2.4); **keine** Bestätigungsfiktion |
| Vorlauf vor Ablauf eines Nachweises | → Kapitel 5.4 | **festgelegt in 5.4.4**, je Nachweisart gestuft; keine Prozessfrist, sondern Festwert des Regelwerks (5.0) | — (Stufe aus der Restzeit, 5.4.4) | Information, Warnung, Eskalation nach Stufenfolge (5.4.4); **kein** Übergang |

**Was ein Arbeitstag ist.** Montag bis Freitag, ohne die gesetzlichen
Feiertage des maßgeblichen **Einsatzorts**. Maßgeblich ist der **Standort des
Vorgangs** (3.1) — nicht der Sitz des Lieferanten und nicht der des
Vendor Managers: der Vorgang hat einen Einsatzort, und der ist für alle Beteiligten
derselbe. Der Ort besteht aus zwei Angaben: dem **Bundesland**
(`federalState`) und den **gemeindegebundenen Feiertagen**
(`municipalHolidays`), die der Standort führt. Führt der Standort kein
Bundesland, gelten **nur die bundeseinheitlichen** Feiertage; das ist sichtbar
und kein geratener Wert.

| Feiertag | Datum | Gilt in |
|---|---|---|
| Neujahr | 1. Januar | bundeseinheitlich |
| Karfreitag | Ostersonntag − 2 Tage | bundeseinheitlich |
| Ostermontag | Ostersonntag + 1 Tag | bundeseinheitlich |
| Tag der Arbeit | 1. Mai | bundeseinheitlich |
| Christi Himmelfahrt | Ostersonntag + 39 Tage | bundeseinheitlich |
| Pfingstmontag | Ostersonntag + 50 Tage | bundeseinheitlich |
| Tag der Deutschen Einheit | 3. Oktober | bundeseinheitlich |
| 1. Weihnachtstag | 25. Dezember | bundeseinheitlich |
| 2. Weihnachtstag | 26. Dezember | bundeseinheitlich |
| Heilige Drei Könige | 6. Januar | BW, BY, ST |
| Internationaler Frauentag | 8. März | BE, MV |
| Fronleichnam | Ostersonntag + 60 Tage | BW, BY, HE, NW, RP, SL |
| Mariä Himmelfahrt | 15. August | SL |
| Weltkindertag | 20. September | TH |
| Reformationstag | 31. Oktober | BB, HB, HH, MV, NI, SH, SN, ST, TH |
| Allerheiligen | 1. November | BW, BY, NW, RP, SL |
| Buß- und Bettag | Mittwoch vor dem 23. November | SN |
| Augsburger Friedensfest | 8. August | BY, **nur wo der Standort es führt** |
| Mariä Himmelfahrt | 15. August | BY, **nur wo der Standort es führt** |
| Fronleichnam | Ostersonntag + 60 Tage | SN, TH, **nur wo der Standort es führt** |

**Befund und Stufe zählen verschieden.** Der **Befund** entsteht mit dem
Kalendertag nach dem Fristablauf — „die Frist ist überschritten" ist am Samstag
so wahr wie am Montag. Die **Stufe** dagegen zählt in Arbeitstagen (2.4,
Regel 6): die Eskalationsuhr einer Arbeitstagfrist läuft am Wochenende und am
Feiertag nicht weiter. Am Samstag nach dem Fristablauf gibt es also eine
Nachricht, aber noch keine zweite Stufe.

Ostersonntag wird aus dem Jahr **gerechnet** (gregorianische Osterformel) und
nicht in einer Tabelle gepflegt: eine Tabelle müsste jedes Jahr erweitert
werden, und ein fehlendes Jahr wäre ein stillschweigend falscher Kalender.

> **Entschieden (vormals offene Frage 59). Gemeindegebundene Feiertage
> gelten.** Drei Feiertage gelten nicht im ganzen Land: das **Augsburger
> Friedensfest** (8. August) nur in der Stadt Augsburg, **Mariä Himmelfahrt**
> zusätzlich in den überwiegend katholischen Gemeinden Bayerns,
> **Fronleichnam** zusätzlich in einzelnen Gemeinden Sachsens und Thüringens.
> Sie zählen als Feiertag — die drei letzten Zeilen der Tabelle.
>
> **Geführt werden sie am Standort** (`municipalHolidays`, 3.1), nicht in einer
> Gemeindeschlüsseltabelle. Der Grund steht in der Sache: ob Mariä Himmelfahrt
> gilt, hängt in Bayern an der Konfession der Mehrheit in über 2 000 Gemeinden
> (§ 1 Abs. 1 Satz 2 BayFTG), und eine unvollständige Pflegeliste wäre ein
> stillschweigend falscher Kalender. Am Standort ist die Angabe pflegbar,
> prüfbar und protokolliert — und steht da, wo auch das Bundesland steht.
>
> Das **Bundesland bleibt die Schranke:** ein Augsburger Friedensfest an einem
> Standort in Hamburg gibt es nicht, und wo ein Tag ohnehin landesweit gilt
> (Mariä Himmelfahrt im Saarland, Fronleichnam in sechs Ländern), ändert die
> Angabe nichts. Doppelt gezählt wird kein Tag.

**Wie der Stufenabstand gelesen wird.** Die erste Stufe entsteht mit dem
Befund, jede weitere nach einem vollen Stufenabstand (2.4, Regel 6). Bei einer
Frist ist der Tag des Befundes der erste Tag **nach** ihrem Ablauf; wo es keine
Frist gibt, der Tag des Ereignisses selbst — bei der Beanstandung also der Tag,
an dem sie erhoben wurde. Die Einheit ist die der Frist derselben Zeile:
Arbeitstage, wo die Frist in Arbeitstagen läuft, sonst Kalendertage. Erreicht
die Stufenfolge ihre letzte Stelle, bleibt es bei ihr — der Takt erzeugt keine
Stufe, die 2.4 nicht nennt.

**Statusmodelle, die dieses Kapitel nicht führt.** Kapitel 3 verweist für jedes
Objekt auf sein Statusmodell. Sieben Objekte haben einen Lebenszyklus, für den
die Gliederung von Kapitel 4 keines vorsah. Zwei davon trägt dieses Kapitel
nach, fünf bleiben offen:

| Objekt | Stand |
|---|---|
| Einladung (3.5) | **nachgetragen** in 4.2 |
| Abrechnungsperiode (3.9) | **nachgetragen** in 4.5 |
| Organisationsvertrag (3.3) | **nachgetragen** in 4.8.1 |
| Überlassungsvertrag (3.3) | **nachgetragen** in 4.8.2 |
| Preisanlage (3.3) | **nachgetragen** in 4.8.3 |
| Ausschreibung (3.5) | kein eigenes Modell nötig: offen bis `closedAt`, der Fortschritt ergibt sich aus 4.1 und den Einladungen |
| Dokument / Nachweis (3.10) | **nachgetragen in 5.4.3** (Anerkennung mit Fristen und Sperrwirkung), nicht in diesem Kapitel |
| Kunde, Standort, Kostenstelle (3.1) | kein Modell; aktiv/inaktiv über `validTo` und `deactivatedAt`. Die Matrix hält `S` für `MA` frei, damit ein Onboarding-Modell analog 4.6 nachgetragen werden kann |

### 4.1 Bedarfsanfrage

Objekt: `demandRequest` (3.4). Matrixzeile „Bedarfsanfrage (3.4)" in 2.2.

#### Zustände

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Entwurf | `draft` | Der Bedarfsträger beschreibt den Bedarf. Der **einzige** Zustand, in dem `KB` inhaltlich ändern darf (Fußnote [11]). |
| Zur Freigabe eingereicht | `submitted` | Der Bedarf ist vollständig beschrieben und wartet auf die Entscheidung des Genehmigers. Eskalationsanlass (2.4). |
| Freigegeben | `approved` | Bedarf und Kostenwirkung sind kundenseitig freigegeben ([13]); `approvedAt` / `approvedBy` sind gesetzt. Noch nicht an Lieferanten verteilt. |
| Ausgeschrieben | `tendered` | Mindestens eine Ausschreibung (3.5) ist veröffentlicht; die Angebotsfrist läuft. Weitere Runden ändern den Zustand nicht. |
| In Auswahl | `inSelection` | Mindestens ein Profilvorschlag ist dem Kunden vorgelegt (4.2). Der Auswahlprozess läuft. |
| Besetzt | `filled` | So viele Einsätze sind wirksam, wie `headcount` verlangt (4.3). **Endzustand.** |
| Storniert | `cancelled` | Der Bedarf ist entfallen; `cancellationReason` ist Pflicht. **Endzustand.** |
| Abgelaufen | `expired` | Der Bedarfsbeginn ist erreicht, ohne dass eine Besetzung zustande kam. **Endzustand.** |

**Teilbesetzung ist kein eigener Zustand.** Sind bei `headcount > 1` erst
einige Stellen besetzt, bleibt die Anfrage in `inSelection`. Erst die letzte
Besetzung führt nach `filled`. Das hält die Zahl der Zustände klein und
verhindert, dass Teilmengen in Berichten doppelt gezählt werden.

#### Übergänge

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `draft` | `KB` (anlegen), `MD` im Auftrag ([10]) | Kunde, Standort und Kostenstelle gesetzt; Zuständigkeit des Bedarfsträgers *(offene Frage 14)* | Bei Anlage durch `MD` ist `createdOnBehalfOf` Pflicht ([10]) |
| `draft` | `submitted` | `KB` ([12]), `MD` | Pflichtfelder vollständig: `activityDescription`, mindestens eine Anforderung, `siteRef`, `startDate`, `weeklyHours`, `headcount` | Benachrichtigung an `KG`; `demandApprovalDeadlineDays` beginnt; ab hier keine inhaltliche Änderung durch `KB` ([11]); AÜG-Prüfung P8 (5.3) |
| `submitted` | `approved` | `KG` ([13]) | Auslöser ist **nicht** `requestedBy` (2.4, Regel 5); Kostenwirkung beurteilt ([8]) | `approvedAt` / `approvedBy` werden gesetzt; Benachrichtigung an `KB` und `MD`; Frist endet; AÜG-Prüfungen P8, P1-Vorschau |
| `submitted` | `draft` | `KG` ([13]) | Begründung Pflicht (Rückweisung zur Überarbeitung; 3.4 führt dafür **kein** Feld — siehe Hinweis unten) | Benachrichtigung an `KB`; `KB` darf wieder ändern ([11]); Protokolleintrag mit Begründung |
| `approved` | `tendered` | `MD`, `MA` | Ausschreibung mit mindestens einer Einladung veröffentlicht; `offerDeadline` gesetzt; je eingeladenem Lieferanten: Status `active` (4.6) und anerkannte, gültige Erlaubnis (5.4) | Einladungen entstehen in `invited` (4.2); je Lieferant **eine einzeln adressierte** Benachrichtigung (2.3, Regel 2); Angebotsfrist läuft; AÜG-Prüfungen P9 (Sperre je Einladung), P7 |
| `tendered` | `tendered` | `MD`, `MA` | Vorherige Ausschreibung geschlossen (`closedAt`); neue Ausschreibung mit `tenderRound + 1` | **Kein** Statuswechsel, aber ein Protokolleintrag am neuen Ausschreibungsobjekt; neue Einladungen; die alten Einladungen bleiben in ihrem Endzustand |
| `tendered` | `inSelection` | `MD` ([17]) | Mindestens ein Profilvorschlag steht in `releasedToCustomer` (4.2) | Benachrichtigung an `KB`; `submissionFeedbackDeadlineDays` beginnt; AÜG-Prüfungen P1, P6, P11 je Vorschlag |
| `inSelection` | `tendered` | `MD` | Alle vorgelegten Vorschläge sind abgelehnt oder zurückgezogen **und** die Angebotsfrist läuft noch oder eine neue Runde ist eröffnet | Benachrichtigung an `KB`; Protokolleintrag. Kein Rückfall, wenn bereits ein Einsatz aus der Anfrage besteht |
| `inSelection` | `filled` | `MD` | So viele Einsätze in `planned` oder `active` wie `headcount`; je Einsatz keine Sperre aus 5.1, 5.3, 5.4 | Offene Einladungen auf `expired`, offene Angebote und Vorschläge auf `rejected` mit Begründung **ohne** Bezug auf ein fremdes Angebot (2.3, Regel 3); Ausschreibung erhält `closedAt`; einzeln adressierte Benachrichtigungen |
| `draft`, `submitted`, `approved`, `tendered`, `inSelection` | `cancelled` | `KB` ([12]), `MD`, `MA` | `cancellationReason` Pflicht; **kein** wirksamer Einsatz aus dieser Anfrage (dann 4.3) | Offene Einladungen, Angebote und Vorschläge werden beendet (4.2); einzeln adressierte Benachrichtigungen; Protokolleintrag mit Begründung |
| `approved`, `tendered`, `inSelection` | `expired` | System | `startDate` erreicht und kein Einsatz zu dieser Anfrage vorhanden | Wie `cancelled`, ohne Begründungsfeld; Benachrichtigung an `KB` und `MD`; Protokolleintrag mit Systemkennzeichen. Entzieht nur — genehmigt nichts (4.0, Regel 4) |

#### Endzustände und ausgeschlossene Übergänge

**Endzustände:** `filled`, `cancelled`, `expired`.

Ausdrücklich **nicht** vorhanden:

- **Kein** `draft` → `approved`. Einreichen und Freigeben sind getrennte
  Handlungen zweier Rollen (Vier-Augen-Prinzip).
- **Keine** Freigabe durch `MA` oder `MD`. Die Freigabe ist eine
  Kundenentscheidung; eine liegengebliebene Freigabe wird eskaliert, nicht
  übernommen (2.4, Regel 3).
- **Kein** `submitted` → `tendered`. Ohne Freigabe keine Ausschreibung.
- **Kein** zeitgesteuerter Übergang nach `approved`, `tendered`, `inSelection`
  oder `filled`. Fristablauf gewährt nichts.
- **Kein** Rückweg aus `filled`, `cancelled` oder `expired`. Eine Nachbesetzung
  nach vorzeitiger Beendigung eines Einsatzes ist eine **neue** Bedarfsanfrage,
  keine Wiederöffnung — sonst verliert die Historie den Bezug zwischen Anfrage,
  Angebot und Einsatz.
- **Kein** `filled` → `cancelled`. Ein besetzter Bedarf wird über den Einsatz
  beendet (4.3), nicht über die Anfrage.
- **Kein** Übergang durch Änderung eines Feldes. Eine Verschiebung von
  `startDate` oder `endDate` im Zustand `draft` ist eine Änderung, kein
  Statuswechsel.

> **Entschieden (vormals Lücke in 3.4).** Die Rückweisung `submitted` → `draft`
> verlangt eine Begründung, damit der Bedarfsträger weiß, was zu ändern ist.
> 3.4 führt dafür jetzt das Feld `rejectionReason`; es ist bei Rückweisung
> Pflicht und für den Bedarfsträger sichtbar. Der Audit-Eintrag (`reason`,
> 3.12) entsteht zusätzlich, ersetzt das Feld aber nicht.

#### Diagramm

```mermaid
stateDiagram-v2
    [*] --> draft : anlegen (KB, MD im Auftrag)
    draft --> submitted : einreichen (KB)
    submitted --> approved : freigeben (KG)
    submitted --> draft : zurueckweisen (KG)
    approved --> tendered : ausschreiben (MD)
    tendered --> tendered : neue Runde (MD)
    tendered --> inSelection : Profil vorgelegt (MD)
    inSelection --> tendered : alle Vorschlaege abgelehnt (MD)
    inSelection --> filled : headcount besetzt (MD)
    draft --> cancelled : stornieren (KB, MD)
    submitted --> cancelled : stornieren (KB, MD)
    approved --> cancelled : stornieren (KB, MD)
    tendered --> cancelled : stornieren (KB, MD)
    inSelection --> cancelled : stornieren (KB, MD)
    approved --> expired : Bedarfsbeginn erreicht (System)
    tendered --> expired : Bedarfsbeginn erreicht (System)
    inSelection --> expired : Bedarfsbeginn erreicht (System)
    filled --> [*]
    cancelled --> [*]
    expired --> [*]
```

#### AÜG-Prüfungen (→ Kapitel 5)

| Übergang | Prüfung | Kapitel |
|---|---|---|
| `draft` → `submitted` | P8 Kennzeichnung und Konkretisierung: liegt eine konkrete Tätigkeitsbeschreibung vor? | 5.3 |
| `submitted` → `approved` | P8 erneut; P1 Vorschau: überschreitet der angefragte Zeitraum die Höchstüberlassungsdauer schon rechnerisch? (ohne Person, daher nur Information) | 5.3, 5.1 |
| `approved` → `tendered` | P9 Erlaubnis je eingeladenem Lieferanten; P7 Arbeitskampf am Standort | 5.4, 5.3 |
| `tendered` → `inSelection` | P1, P6, P11 je vorgelegtem Profilvorschlag — siehe 4.2 | 5.1, 5.3 |
| `inSelection` → `filled` | Keine eigene Prüfung; die Prüfungen liegen am Einsatz (4.3) | 5.1–5.4 |

Die Ergebnisarten stehen in der Querschnittstabelle 4.7.

### 4.2 Einladung, Lieferantenangebot, Profilvorschlag

Drei Objekte mit eigenem Lebenszyklus, die denselben Vorgang tragen: die
Einladung (`tenderInvitation`, 3.5) ist die Teilnahme eines Lieferanten, das
Angebot (`supplierOffer`, 3.5) seine Antwort, der Profilvorschlag
(`candidateSubmission`, 3.6) die Vorlage einer Person. Sie werden gemeinsam
behandelt, weil die Übergänge voneinander abhängen — aber sie sind **drei**
Modelle, nicht eines.

Die Matrix 2.2 führt sie in drei Zeilen: „Ausschreibung, Einladung (3.5)",
„Lieferantenangebot, Angebotsposition (3.5)" und „Kandidat / Profilvorschlag
(3.6)".

#### 4.2.1 Einladung

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Eingeladen | `invited` | Die Einladung ist zugestellt; der Lieferant hat sie noch nicht geöffnet. |
| Zur Kenntnis genommen | `viewed` | Der Lieferant hat die Anfrage im Umfang von [14] gesehen; `viewedAt` ist gesetzt. Grundlage der Eskalation (2.4). |
| Angebot abgegeben | `offerSubmitted` | Zu dieser Einladung existiert ein eingereichtes Angebot. **Ende des eigenen Lebenszyklus** — der Vorgang läuft am Angebot weiter. |
| Abgesagt | `declined` | Der Lieferant bietet nicht an; `declineReason` ist Pflicht. **Endzustand.** |
| Abgelaufen | `expired` | Die Angebotsfrist ist verstrichen oder die Ausschreibung ist geschlossen, ohne dass ein Angebot vorliegt. **Endzustand.** |

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `invited` | `MD`, `MA` | Ausschreibung veröffentlicht (4.1); Lieferant `active` (4.6) mit anerkannter, gültiger Erlaubnis (5.4) | Einzeln adressierte Benachrichtigung an `LD` (2.3, Regel 2); `invitationViewDeadlineDays` beginnt; AÜG-Prüfung P9 (Sperre) |
| `invited` | `viewed` | System | Erster lesender Zugriff eines Benutzers des Lieferanten auf die Einladung | `viewedAt` wird gesetzt; Erinnerungsfrist endet. **Kein** Rechtsgeschäft und keine Zusage |
| `invited`, `viewed` | `offerSubmitted` | System, als Folge des Übergangs `draft` → `submitted` am Angebot (4.2.2) | Angebot zu dieser Einladung in `submitted` | `respondedAt` wird gesetzt; Benachrichtigung an `MD` |
| `invited`, `viewed` | `declined` | `LD` ([46]) | `declineReason` Pflicht | `respondedAt` wird gesetzt; Benachrichtigung an `MD`; die Absage enthält keinen Bezug auf andere Lieferanten |
| `invited`, `viewed` | `expired` | System | `offerDeadline` der Ausschreibung verstrichen **oder** Ausschreibung geschlossen (`closedAt`), und kein Angebot vorhanden | Benachrichtigung an `MD`; Eskalationsanlass „Ausschreibung ohne Angebot" (2.4). Entzieht nur |

**Endzustände:** `declined`, `expired`. `offerSubmitted` ist das Ende des
eigenen Lebenszyklus: die Einladung ist beantwortet, der Vorgang läuft am
Angebot weiter (4.2.2).

**Ausgeschlossen:**

- **Kein** Rückweg von `declined` oder `expired`. Eine zweite Chance ist eine
  neue Ausschreibungsrunde mit neuer Einladung (3.5), keine Wiederbelebung.
- **Kein** `offerSubmitted` → `viewed`. Zieht der Lieferant sein Angebot zurück,
  bleibt die Einladung auf `offerSubmitted`: sie **war** beantwortet, und der
  Rückzug ist am Angebot dokumentiert.
- **Keine** Mitteilung über fremde Einladungen. Kein Übergang darf erkennbar
  machen, wie viele Lieferanten eingeladen wurden oder geantwortet haben
  (2.3, „Zwischen Lieferanten").

```mermaid
stateDiagram-v2
    [*] --> invited : einladen (MD)
    invited --> viewed : erster Zugriff (System)
    invited --> offerSubmitted : Angebot eingereicht (System)
    viewed --> offerSubmitted : Angebot eingereicht (System)
    invited --> declined : absagen (LD)
    viewed --> declined : absagen (LD)
    invited --> expired : Angebotsfrist verstrichen (System)
    viewed --> expired : Angebotsfrist verstrichen (System)
    offerSubmitted --> [*]
    declined --> [*]
    expired --> [*]
```

> **Entschieden (vormals offene Frage 23).** Die Einladung trägt in 3.5
> `declineReason`, `respondedAt` und den Wert `declined`; der
> Lieferantendisponent sagt seine Einladung deshalb **selbst** ab. Die Matrix
> 2.2 führt dafür in der Zeile „Ausschreibung, Einladung (3.5)" jetzt
> `L[16] S[46]` — ein eng begrenztes Statusrecht auf den eigenen Vorgang,
> analog [20]. Annahme, Fristverlängerung und der Fortschritt der
> Ausschreibung bleiben beim Vendor Manager.

#### 4.2.2 Lieferantenangebot

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Entwurf | `draft` | Der Lieferant erfasst Verfügbarkeit, Menge und Preis. Löschen nur hier ([21]). |
| Eingereicht | `submitted` | Das Angebot liegt beim Vendor Manager; `submittedAt` ist gesetzt. Änderung durch `LD` noch möglich ([19]). |
| Gesichtet | `reviewed` | Der Vendor Manager hat das Angebot bewertet; `reviewedAt` ist gesetzt. **Ab hier keine Änderung durch `LD`** ([19]). |
| Zugesagt | `accepted` | Der Lieferant erhält den Zuschlag: mindestens ein Profilvorschlag dieses Angebots ist besetzt. **Endzustand.** |
| Abgelehnt | `rejected` | Der Vendor Manager lehnt ab; Begründung Pflicht und **ohne** Bezug auf ein fremdes Angebot (2.3, Regel 3). **Endzustand.** |
| Zurückgezogen | `withdrawn` | Der Lieferant zieht zurück; `withdrawnAt` ist gesetzt. **Endzustand.** |
| Abgelaufen | `expired` | Die Bindefrist `offerValidUntil` ist verstrichen, ohne Entscheidung. **Endzustand.** |

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `draft` | `LD` (anlegen) | Eigene Einladung in `invited` oder `viewed`; Angebotsfrist nicht verstrichen | Je Einladung höchstens **ein** Angebot (3.13) |
| `draft` | `submitted` | `LD` ([20]) | Mindestens eine Angebotsposition; `availableFrom` und `offeredHeadcount` gesetzt; Angebotsfrist nicht verstrichen | Einladung auf `offerSubmitted` (4.2.1); Benachrichtigung an `MD`; Angebot wird für den Vendor Manager sichtbar |
| `submitted` | `submitted` | `LD` ([19]) | Angebot noch nicht gesichtet | Inhaltliche Änderung, **kein** Statuswechsel; Protokolleintrag mit geänderten Feldern (3.12) |
| `submitted` | `reviewed` | `MD` ([17]), `MA` | — | `reviewedAt` wird gesetzt; ab hier keine Änderung durch `LD` ([19]); keine Benachrichtigung an andere Lieferanten |
| `reviewed` | `accepted` | `MD` ([17]) | Mindestens ein Profilvorschlag dieses Angebots in `accepted` (4.2.3) | Benachrichtigung an `LD` — Zuschlag ohne Angaben zu fremden Angeboten; Grundlage für den Einsatz (4.3) |
| `submitted`, `reviewed` | `rejected` | `MD` ([17]), `MA` | Begründung Pflicht, ohne Fremdbezug (2.3, Regel 3) | Benachrichtigung an `LD`; offene Profilvorschläge dieses Angebots auf `rejected`; Protokolleintrag mit Begründung |
| `draft`, `submitted`, `reviewed` | `withdrawn` | `LD` ([20]) | Angebot noch nicht `accepted` | Benachrichtigung an `MD`; offene Profilvorschläge dieses Angebots auf `withdrawn`; Einladung bleibt auf `offerSubmitted` |
| `submitted`, `reviewed` | `expired` | System | `offerValidUntil` verstrichen und keine Entscheidung getroffen | Benachrichtigung an `LD` und `MD`; offene Profilvorschläge auf `expired`-Wirkung (4.2.3: `rejected` mit Fristbegründung). Entzieht nur |

**Endzustände:** `accepted`, `rejected`, `withdrawn`, `expired`.

**Ausgeschlossen:**

- **Kein** `accepted` → irgendwohin. Ein Widerruf des Zuschlags ist die
  vorzeitige Beendigung des entstandenen Einsatzes (4.3), nicht ein Rückschritt
  des Angebots.
- **Keine** inhaltliche Änderung durch den Vendor Manager. `MA` darf sperren oder
  stornieren, aber nicht ändern (2.1); `rejected` ist deshalb kein Ersatz für
  eine Korrektur.
- **Kein** `draft` → `reviewed`. Ein nicht eingereichtes Angebot ist für den
  Vendor Manager nicht sichtbar.
- **Kein** Übergang, der dem Lieferanten die eigene Platzierung verrät — auch
  nicht in der Ablehnungsbegründung (2.3, „Zwischen Lieferanten").

```mermaid
stateDiagram-v2
    [*] --> draft : anlegen (LD)
    draft --> submitted : einreichen (LD)
    submitted --> submitted : aendern bis zur Sichtung (LD)
    submitted --> reviewed : sichten (MD)
    reviewed --> accepted : Zuschlag (MD)
    submitted --> rejected : ablehnen (MD)
    reviewed --> rejected : ablehnen (MD)
    draft --> withdrawn : zurueckziehen (LD)
    submitted --> withdrawn : zurueckziehen (LD)
    reviewed --> withdrawn : zurueckziehen (LD)
    submitted --> expired : Bindefrist verstrichen (System)
    reviewed --> expired : Bindefrist verstrichen (System)
    accepted --> [*]
    rejected --> [*]
    withdrawn --> [*]
    expired --> [*]
```

#### 4.2.3 Profilvorschlag

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Entwurf | `draft` | Der Lieferant stellt den Vorschlag zusammen. Löschen nur hier ([21]). |
| Eingereicht | `submitted` | Der Vorschlag liegt beim Vendor Manager; `submittedAt` ist gesetzt. |
| Gesichtet | `reviewed` | Der Vendor Manager hat geprüft und die AÜG-Vorprüfungen ausgeführt. |
| Dem Kunden vorgelegt | `releasedToCustomer` | Der Vorschlag ist dem Bedarfsträger zugänglich — **pseudonymisiert**, `releasedToCustomerAt` gesetzt ([22], 6.4). |
| Interview vereinbart | `interviewScheduled` | Der Bedarfsträger will die Person kennenlernen; `interviewScheduledAt` ist gesetzt. |
| Zugesagt | `accepted` | Fachliche Zusage des Kunden; `decision = accepted`. Offenlegungsstufe wechselt auf `identified` (6.4). **Endzustand.** |
| Abgelehnt | `rejected` | Absage; `decisionReason` Pflicht, **ohne** Bezug auf ein fremdes Angebot (2.3, Regel 3). **Endzustand.** |
| Zurückgezogen | `withdrawn` | Der Lieferant zieht den Vorschlag zurück; `withdrawnAt` ist gesetzt. **Endzustand.** |

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `draft` | `LD` (anlegen) | Eigenes Angebot in `draft`, `submitted` oder `reviewed`; Kandidat vorhanden (3.6); `pseudonym` gesetzt | Derselbe Kandidat darf in mehreren Vorschlägen stehen, mit eigenem Status je Vorschlag (3.13) |
| `draft` | `submitted` | `LD` ([20]) | `availableFrom` gesetzt; Offenlegungsstufe `pseudonymized` | Benachrichtigung an `MD`; der Vorschlag wird für den Vendor Manager sichtbar, für den Kunden **nicht** |
| `submitted` | `reviewed` | `MD` ([17]), `MA` | — | AÜG-Prüfungen P1, P6, P10, P11; Doppelvorschlag desselben Kandidaten wird **nur** beim Vendor Manager sichtbar (2.3, Regel 4) |
| `reviewed` | `releasedToCustomer` | `MD` ([22]) | Offenlegungsstufe `pseudonymized`; Prüfergebnisse ohne Sperre; Pflichtnachweise im Umfang von 5.4 geprüft | Benachrichtigung an `KB`; `submissionFeedbackDeadlineDays` beginnt; Bedarfsanfrage auf `inSelection` (4.1); **keine** Klardaten an den Kunden (6.4) |
| `releasedToCustomer` | `interviewScheduled` | `KB` ([24]) | — | Benachrichtigung an `MD`, von dort an `LD`; Klardaten bleiben verdeckt, bis die Zusage erfolgt (6.4) |
| `releasedToCustomer`, `interviewScheduled` | `accepted` | `KB` entscheidet ([24]), wirksam gegenüber dem Lieferanten durch `MD` ([17]) | `decision`, `decidedAt`, `decidedBy` gesetzt; P1 ohne Sperre; P6 als Warnung, aber **Sperre** bei fehlender Erklärung zur Vorbeschäftigung; P11 als Warnung (5.3, 5.5.5) | Offenlegungsstufe wechselt auf `identified`, jeder Zugriff auf Klardaten wird protokolliert (3.12, 6.4); Angebot auf `accepted` (4.2.2); Einsatz kann angelegt werden (4.3) |
| `submitted`, `reviewed`, `releasedToCustomer`, `interviewScheduled` | `rejected` | `KB` entscheidet ([24]) bzw. `MD` ([17]) bei Vorgängen, die den Kunden nicht erreicht haben | `decisionReason` Pflicht, ohne Fremdbezug | Benachrichtigung an `LD` über `MD`; Klardaten bleiben verdeckt; Löschfrist für abgelehnte Kandidaten läuft (6.5) |
| `draft`, `submitted`, `reviewed`, `releasedToCustomer`, `interviewScheduled` | `withdrawn` | `LD` ([20]) | Vorschlag noch nicht `accepted` | Benachrichtigung an `MD` und `KB`; Bedarfsanfrage bleibt in `inSelection`, solange ein anderer Vorschlag offen ist |
| `submitted`, `reviewed`, `releasedToCustomer`, `interviewScheduled` | `rejected` | System (abgeleitet, 4.0 Regel 10) | Angebot auf `expired`, weil die **Bindefrist** verstrichen ist (4.2.2); `decisionReason` nennt die Frist, ohne Fremdbezug | Benachrichtigung an `LD` über `MD`; Klardaten bleiben verdeckt; Löschfrist für abgelehnte Kandidaten läuft (6.5) |

**Abschluss offener Vorschläge.** Erreicht die Bedarfsanfrage `filled`,
`cancelled` oder `expired` (4.1), setzt `MD` die noch offenen Vorschläge auf
`rejected` mit einer Begründung, die den Anlass nennt („Anfrage anderweitig
besetzt", „Bedarf entfallen", „Frist abgelaufen") und **keinen** Hinweis auf
ein fremdes Angebot enthält. Das ist ein Übergang mit Auslöser, kein
Zeitablauf (4.0, Regel 4).

**Endzustände:** `accepted`, `rejected`, `withdrawn`. Der Profilvorschlag hat
**keinen** Zustand `expired`: eine ausbleibende Entscheidung läuft nie ab, sie
wird eskaliert (2.4) und am Ende mit Begründung abgelehnt.

**Ausgeschlossen:**

- **Kein** `accepted` → `rejected`. Wird die Zusage hinfällig, ist das die
  vorzeitige Beendigung des Einsatzes (4.3).
- **Keine** Zusage durch den Vendor Manager. Die fachliche Auswahl ist eine
  Kundenentscheidung ([24], 2.4 Regel 3); `MD` führt nur den Status gegenüber
  dem Lieferanten.
- **Kein** `releasedToCustomer` ohne Pseudonymisierung. Der Übergang **ist**
  die Umsetzung der Datenminimierung (6.4); eine Vorlage mit Klardaten ist kein
  Sonderfall, sondern unzulässig.
- **Kein** zeitgesteuerter Übergang nach `rejected` **auf der eigenen Uhr**.
  Eine ausbleibende Rückmeldung des Kunden wird eskaliert (2.4), nicht
  entschieden. Die Ablehnung mit der **Bindefrist des Angebots** ist etwas
  anderes: dort läuft nicht die Frist des Vorschlags ab, sondern die des
  Angebots, und 4.2.2 nennt die Folge ausdrücklich — ein **abgeleiteter**
  Übergang (4.0, Regel 10).
- **Kein** Übergang, der einem Lieferanten einen Doppelvorschlag desselben
  Kandidaten offenbart (2.3, Regel 4).

```mermaid
stateDiagram-v2
    [*] --> draft : anlegen (LD)
    draft --> submitted : vorlegen (LD)
    submitted --> reviewed : sichten und pruefen (MD)
    reviewed --> releasedToCustomer : pseudonymisiert vorlegen (MD)
    releasedToCustomer --> interviewScheduled : Interview (KB)
    releasedToCustomer --> accepted : zusagen (KB, wirksam MD)
    interviewScheduled --> accepted : zusagen (KB, wirksam MD)
    submitted --> rejected : ablehnen (MD)
    reviewed --> rejected : ablehnen (MD)
    releasedToCustomer --> rejected : ablehnen (KB)
    interviewScheduled --> rejected : ablehnen (KB)
    draft --> withdrawn : zurueckziehen (LD)
    submitted --> withdrawn : zurueckziehen (LD)
    reviewed --> withdrawn : zurueckziehen (LD)
    releasedToCustomer --> withdrawn : zurueckziehen (LD)
    interviewScheduled --> withdrawn : zurueckziehen (LD)
    accepted --> [*]
    rejected --> [*]
    withdrawn --> [*]
```

#### AÜG-Prüfungen (→ Kapitel 5)

| Übergang | Prüfung | Kapitel |
|---|---|---|
| Einladung → `invited` | P9 Erlaubnis des Lieferanten gültig und anerkannt | 5.4 |
| Profilvorschlag `submitted` → `reviewed` | P1 bisher angerechnete Dauer dieser Person bei diesem Kunden; P6 Drehtürklausel; P10 Pflichtnachweise des Kandidaten; P11 Arbeitsverhältnis beim Verleiher | 5.1, 5.3, 5.4 |
| Profilvorschlag `reviewed` → `releasedToCustomer` | Keine AÜG-Prüfung — hier greift die Datenminimierung (6.4) | 6.4 |
| Profilvorschlag → `accepted` | P1 mit Sperrwirkung; P6 und P11 als Warnung — P6 sperrt nur, wenn die Erklärung zur Vorbeschäftigung fehlt (5.3.1, 5.3.4, 5.5.5) | 5.1, 5.3 |

**Grundlage von P1 und P6.** Beide Prüfungen setzen voraus, dass der Vendor Manager
erkennt, ob zwei Kandidatensätze dieselbe Person betreffen (`workerIdentity`,
3.6). Das ist entschieden und damit tragfähig. Zu beachten: ein nur
**maschinell vorgeschlagener**, noch nicht bestätigter Treffer löst keine
Prüfung aus — bis zur Bestätigung zählt der Kandidatensatz als eigene Person.
Die Übergänge dieses Abschnitts bleiben davon unberührt.

### 4.3 Einsatz und Verlängerung

Zwei Modelle: der Einsatz (`assignment`, 3.7) und die Verlängerung
(`assignmentExtension`, 3.7). Beide teilen die Matrixzeile „Einsatz,
Verlängerung, Unterbrechung (3.7)" in 2.2.

#### 4.3.1 Einsatz

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Geplant | `planned` | Der Einsatz ist angelegt und terminiert, die Überlassung hat nicht begonnen. `plannedStartDate` liegt in der Zukunft oder der Start ist noch nicht bestätigt. |
| Aktiv | `active` | Die Überlassung läuft; `actualStartDate` ist gesetzt. Der Fristenlauf nach 5.1 und 5.2 läuft. |
| Unterbrochen | `interrupted` | Eine dokumentierte Unterbrechung (3.7) läuft; es wird keine Arbeitsleistung erbracht. Das Arbeitsverhältnis beim Verleiher bleibt unberührt. |
| Beendet | `completed` | Die Überlassung ist zum vorgesehenen Ende abgelaufen; `actualEndDate` ist gesetzt. **Endzustand.** |
| Vorzeitig beendet | `terminatedEarly` | Die Überlassung endet vor dem geplanten Ende; `terminationReason` und `terminationRequestedBy` sind Pflicht. **Endzustand.** |

**„Verlängert" ist kein Zustand des Einsatzes.** Die Gliederung dieses Kapitels
nannte „verlängert" als Zustand. Das ist in der Ausarbeitung bewusst anders
gelöst: eine wirksame Verlängerung verschiebt `plannedEndDate` und lässt den
Einsatz in seinem Zustand (`planned` oder `active`). Der Vorgang selbst hat
seinen eigenen Lebenszyklus (4.3.2) — so bleibt sichtbar, ob eine Verlängerung
beantragt, genehmigt oder wirksam ist, ohne den Einsatz aus `active`
herauszunehmen und damit Zeiterfassung und Fristenlauf zu unterbrechen.

**Der Antrag auf vorzeitige Beendigung ist kein Zustand.** Ein offener Antrag
ändert am Einsatz nichts: er läuft weiter, Zeiten werden weiter erfasst, der
Fristenlauf läuft weiter. Erst die Wirksamkeit führt nach `terminatedEarly`.
Das ist die Anwendung von 2.4 Regel 1 — ein unentschiedener Vorgang bewirkt
nichts (siehe auch den Hinweis am Ende dieses Abschnitts).

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `planned` | `MD`, `MA` | Profilvorschlag in `accepted` (4.2.3) oder Einsatz ohne vorangegangene Anfrage; Lieferant `active` (4.6); eigene `activityDescription` (nicht nur ein Verweis, 5.3.3); vereinbarte Preisposition beider Seiten; P1, P8 und P9 ohne Sperre; P6 ohne Sperre, also mit vorliegender Erklärung zur Vorbeschäftigung; P11 als Warnung zulässig (5.3, 5.5.5) | Benachrichtigung an `KB`, `KE` und `LD`; abgeleitete Felder `maxDurationEndDate`, `equalPayDueDate`, `countedDurationDays` werden berechnet (5.1, 5.2); Bedarfsanfrage ggf. auf `filled` (4.1) |
| `planned` | `active` | `MD` | `actualStartDate` gesetzt; P9 Erlaubnis gültig; P10 Pflichtnachweise vorhanden; P7 kein Arbeitskampf am Standort oder Zusicherung nach § 11 Abs. 5 Satz 2 (5.3.2); P1 Fristende nicht überschritten; P8 Konkretisierung vollständig und rechtzeitig (5.3.3); P11 Arbeitsverhältnis besteht am ersten Überlassungstag (5.3.4); P4 Vergleichsentgelt vorhanden, soweit Equal Pay ab dem ersten Tag geschuldet ist (5.2) | **Fristenlauf beginnt** (5.1, 5.2); Stundenjournal für die laufende Abrechnungsperiode wird erwartet (4.4); Benachrichtigung an `KB` und `LD` |
| `active` | `interrupted` | `MD`, auf Anzeige von `LD` oder `KB` ([25]) | Unterbrechung (3.7) mit `interruptionFrom` und Grund angelegt | Zeiterfassung für den Unterbrechungszeitraum gesperrt (4.4); P2 bewertet die Wirkung auf die Zählung (`countsAsReset`, 5.1); Benachrichtigung an beide Seiten |
| `interrupted` | `active` | `MD` | `interruptionTo` gesetzt; P9 Erlaubnis weiterhin gültig; P7 kein Arbeitskampf; P1 Fristende am Wiederaufnahmetag nicht erreicht — sonst **Sperre** (5.5.5, Q26) | P1 und P2 werden neu gerechnet — eine Unterbrechung von mehr als drei Monaten setzt die Zählung zurück (5.1.4); `maxDurationEndDate` wird neu abgeleitet; Benachrichtigung |
| `active` | `completed` | `MD` | `plannedEndDate` erreicht; `actualEndDate` gesetzt; keine laufende Unterbrechung | Keine neuen Zeitpositionen möglich (4.4); offene Stundenjournale müssen eingereicht und genehmigt werden; Fristenlauf endet; Löschfrist für den beendeten Einsatz beginnt (6.5) |
| `planned`, `active`, `interrupted` | `terminatedEarly` | `MD` setzt wirksam; Antrag durch `KB` oder `LD` ([25]); Genehmigung durch `KG` ([26]) **nur** bei Antrag der Kundenseite | `terminationReason` und `terminationRequestedBy` Pflicht; bei Kundenantrag Genehmigung `KG` vorhanden; `actualEndDate` gesetzt | Wie `completed`; zusätzlich Benachrichtigung an die jeweils andere Seite mit Begründung; eine Nachbesetzung ist eine **neue** Bedarfsanfrage (4.1) |

**Zuweisung der Genehmigung (Festlegung dieses Kapitels).** Fußnote [26] in 2.2
weist `KG` die Genehmigung von Verlängerung und vorzeitiger Beendigung zu,
„soweit Kapitel 4.3 sie der Kundenseite zuweist". Dieses Kapitel weist zu:

- **Verlängerung:** immer genehmigungspflichtig durch `KG`, unabhängig davon,
  wer sie beantragt — sie erzeugt Kosten beim Kunden (4.3.2).
- **Vorzeitige Beendigung auf Antrag der Kundenseite:** genehmigungspflichtig
  durch `KG`, weil Mindestlaufzeiten und Kündigungsfristen Kostenwirkung haben.
- **Vorzeitige Beendigung auf Antrag des Lieferanten:** **keine** Genehmigung
  der Kundenseite. Der Verleiher entscheidet über den Einsatz seines
  Arbeitnehmers; der Kunde wird unterrichtet, nicht gefragt.
- **Vorzeitige Beendigung aus Rechtsgründen** (entzogene Erlaubnis,
  AÜG-Sperre): `MD` setzt sie mit Pflichtbegründung wirksam. **Ob** ein
  laufender Einsatz bei Erlöschen der Erlaubnis zu beenden ist, entscheidet
  **5.4.2 b)**: Das System beendet ihn **nicht** selbst — es sperrt neue
  Überlassungen, erzeugt eine Warnung mit Pflicht-Eskalation und hält diesen
  Übergang bereit. Welche Rechtsfolge im Einzelnen greift, ist *offene
  Frage 29*.

**Endzustände:** `completed`, `terminatedEarly`.

**Ausgeschlossen:**

- **Kein** `completed` oder `terminatedEarly` → `active`. Eine erneute
  Überlassung derselben Person beim selben Kunden ist ein **neuer** Einsatz —
  und zählt nach 5.1 weiter, statt neu zu beginnen.
- **Kein** `planned` → `completed`. Ein Einsatz, der nie begonnen hat, wird
  `terminatedEarly` mit Begründung; so bleibt erkennbar, dass keine
  Arbeitsleistung erbracht wurde.
- **Kein** Zustand `blocked`. Eine AÜG-Sperre verhindert den Übergang nach
  `active` oder die Wirksamkeit einer Verlängerung; der Einsatz bleibt stehen
  (4.0, Regel 5).
- **Kein** zeitgesteuerter Übergang nach `active`. Der Beginn wird bestätigt,
  nicht unterstellt — sonst beginnt der Fristenlauf nach 5.1 für eine
  Überlassung, die es nicht gibt.
- **Kein** zeitgesteuerter Übergang nach `completed`. Das Erreichen von
  `plannedEndDate` erzeugt eine Erinnerung; das tatsächliche Ende wird
  festgestellt, weil `actualEndDate` die Grundlage der Abrechnung und des
  Fristenlaufs ist.
- **Keine** stille Verlängerung. Das Verschieben von `plannedEndDate` ohne
  Verlängerungsvorgang ist unzulässig (3.7).
- **Kein** `interrupted` → `completed` ohne Wiederaufnahme. Endet der Einsatz
  während einer Unterbrechung, ist das `terminatedEarly`.

```mermaid
stateDiagram-v2
    [*] --> planned : anlegen (MD)
    planned --> active : Beginn bestaetigen (MD)
    active --> interrupted : unterbrechen (MD)
    interrupted --> active : fortsetzen (MD)
    active --> completed : regulaer beenden (MD)
    planned --> terminatedEarly : vorzeitig beenden (MD)
    active --> terminatedEarly : vorzeitig beenden (MD)
    interrupted --> terminatedEarly : vorzeitig beenden (MD)
    completed --> [*]
    terminatedEarly --> [*]
```

#### 4.3.2 Verlängerung

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Beantragt | `requested` | Der Antrag liegt vor; `requestedAt` / `requestedBy` gesetzt. Der Einsatz läuft unverändert. |
| Genehmigt | `approved` | Die Kundenseite hat zugestimmt; `approvedAt` / `approvedBy` gesetzt. Noch **nicht** wirksam. |
| Abgelehnt | `rejected` | Die Kundenseite lehnt ab. **Endzustand.** |
| Wirksam | `effective` | Der Vendor Manager hat die Verlängerung vollzogen; `effectiveAt` / `effectiveBy` gesetzt und `plannedEndDate` des Einsatzes verschoben. **Endzustand.** |
| Zurückgezogen | `withdrawn` | Der Antragsteller zieht zurück. **Endzustand.** |

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `requested` | `KB` ([25]), `LD` ([25]), `MD` | Einsatz in `planned`, `active` oder `interrupted`; `newEndDate` nach dem bisherigen Ende; Begründung Pflicht | Benachrichtigung an `KG`; `extensionApprovalDeadlineDays` beginnt; AÜG-Vorprüfungen P1 und P3 als `ruleCheckResult` am Vorgang |
| `requested` | `approved` | `KG` ([26]) | Auslöser ist nicht `requestedBy` (2.4, Regel 5); Kostenwirkung beurteilt ([8]) | Benachrichtigung an `MD` und den Antragsteller; Frist endet |
| `requested` | `rejected` | `KG` ([26]) | Begründung Pflicht | Benachrichtigung an den Antragsteller; der Einsatz endet zum unveränderten `plannedEndDate` |
| `requested` | `withdrawn` | Antragsteller (`KB`, `LD` oder `MD`) | Noch nicht genehmigt | Benachrichtigung an `KG` |
| `approved` | `effective` | `MD` | P1 `newEndDate` innerhalb von `maxDurationEndDate` — sonst **Sperre** (5.1, 5.5); P9 Erlaubnis für den verlängerten Zeitraum gültig; P3 Equal-Pay-Fälligkeit geprüft | `plannedEndDate` des Einsatzes wird verschoben; `maxDurationEndDate` und `equalPayDueDate` werden neu abgeleitet; Benachrichtigung an alle Beteiligten; Protokolleintrag am Einsatz **und** am Vorgang |

**Endzustände:** `effective`, `rejected`, `withdrawn`.

**Ausgeschlossen:**

- **Kein** `requested` → `effective`. Ohne kundenseitige Genehmigung wird keine
  Verlängerung wirksam — der Vendor Manager ersetzt die Entscheidung nicht (2.4,
  Regel 3).
- **Kein** `approved` → `rejected`. Eine genehmigte, aber nicht gewollte
  Verlängerung wird nicht wirksam gesetzt und läuft über die Frist aus; der
  Vorgang bleibt in `approved` und ist dokumentiert.
- **Kein** zeitgesteuerter Übergang nach `approved` oder `effective`.
  Fristablauf verlängert nichts (2.4, Regel 1).
- **Keine** Verlängerung über `maxDurationEndDate` hinaus ohne dokumentierte
  Übersteuerung nach 5.5 *(offene Frage 10)*.
- **Keine** Rückgängigmachung einer wirksamen Verlängerung. Das verkürzte Ende
  ist eine vorzeitige Beendigung (4.3.1).

```mermaid
stateDiagram-v2
    [*] --> requested : beantragen (KB, LD, MD)
    requested --> approved : genehmigen (KG)
    requested --> rejected : ablehnen (KG)
    requested --> withdrawn : zurueckziehen (Antragsteller)
    approved --> effective : wirksam setzen (MD)
    effective --> [*]
    rejected --> [*]
    withdrawn --> [*]
```

#### AÜG-Prüfungen (→ Kapitel 5)

| Übergang | Prüfung | Kapitel |
|---|---|---|
| → `planned` | P1 Höchstüberlassungsdauer über alle Vorläufer derselben Person beim selben Kunden; P6 Drehtürklausel; P8 Kennzeichnung und Konkretisierung (Q45); P9 Erlaubnis; P11 Arbeitsverhältnis beim Verleiher; P4 Vergleichsentgelt vorhanden; P5 Branchenzuschlagsschema zugeordnet | 5.1–5.4 |
| `planned` → `active` | P9 Erlaubnis am Starttag; P10 Pflichtnachweise; P7 Arbeitskampf am Standort; P1 Fristende nicht erreicht; P8 Konkretisierung rechtzeitig und vollständig (Q46); P11 Arbeitsverhältnis am ersten Überlassungstag (Q47); P4 Vergleichsentgelt, wenn Equal Pay ab dem ersten Tag geschuldet ist (Q48) | 5.4, 5.3, 5.1, 5.2 |
| `active` → `interrupted` | P2 Erfassung der Unterbrechung für die Zählung | 5.1 |
| `interrupted` → `active` | P2 Bewertung der Unterbrechungsdauer (Zurücksetzen der Zählung); P1 Neuberechnung **mit Sperrwirkung**, wenn das Fristende erreicht ist (Q26) | 5.1 |
| Verlängerung `requested` → `approved` | P1 und P3 als Vorschau, damit die Kundenseite die Fristwirkung kennt | 5.1, 5.2 |
| Verlängerung `approved` → `effective` | P1 mit Sperrwirkung; P9 für den verlängerten Zeitraum; P3 / P4 Equal Pay | 5.1, 5.4, 5.2 |
| `active` → `completed` / `terminatedEarly` | P1 und P3 Abschlussrechnung der Fristen (Dokumentation, keine Sperre) | 5.1, 5.2 |

> **Hinweis auf eine Lücke in 3.7.** Die Verlängerung ist ein eigenes Objekt mit
> Antrag, Genehmigung und Wirksamkeit. Die vorzeitige Beendigung ist das
> **nicht**: 3.7 führt sie als Felder am Einsatz (`terminationReason`,
> `terminationRequestedBy`). Ein beantragter, noch nicht entschiedener
> Beendigungsvorgang hat deshalb keinen eigenen Zustand und ist nur über das
> Feld und die Eskalation sichtbar. Für den Prototyp genügt das; wird eine
> mehrstufige Genehmigung der Beendigung gewünscht, ist in 3.7 ein eigener
> Vorgang analog `assignmentExtension` nachzutragen.

### 4.4 Stundenjournale und Freigabeschritte

Objekte: `timesheet` und `timesheetApproval` (3.8). Matrixzeile „Stundenjournal,
Freigabeschritt (3.8)" in 2.2; der Freigabeschritt teilt die Zeile.

> **Entschieden (vormals offene Frage 5).** Die Stufenfolge ist **Konfiguration
> je Kunde** (`timesheetApprovalConfig`, 3.1). Die **Vorbelegung sind zwei
> Stufen**: zuerst die **Kundenseite**, die bestätigt, dass die Zeiten erbracht
> wurden — das weiß nur sie —, dann der **Vendor Manager**, der sie gegen Einsatz,
> Preisposition und Periode prüft, bevor beide Belegseiten daraus entstehen
> (4.5). Die erste Stufe trägt in der Vorbelegung **`KB`** (Frage 47): sie
> bestätigt die Leistung, nicht das Budget. Die Stunden werden auf die am
> Überlassungsvertrag vereinbarte Einheit gerundet, vorbelegt die **Viertelstunde,
> kaufmännisch, je Kalendertag** — aber **nur bei minutengenauer Erfassung**:
> ein Schichtmodell liefert Sollzeiten und rundet nicht (3.8, Zeitmodell,
> *Frage 48*).
>
> **Wie die Kundenstufe erfüllt wird, ist Konfiguration** (`customerApprovalMode`,
> 3.1; Entscheidung zu *Frage 47*). Zwei Formen:
>
> - `inSystem` — eine Kundenrolle entscheidet die Stufe im System, wie bisher.
> - `journalReceipt` — **Vorbelegung**: der Kunde prüft die Stunden selbst und
>   **sendet das Journal**; der Eingang **ist** die Freigabe („das Zumailen der
>   Stundenjournale entspricht gleich der Freigabe der Stunden durch den
>   Entleihbetrieb"). Eine Unterschrift gibt es nicht. Der Vendor Manager **erfasst**
>   den Eingang als `journalReceipt` (3.8) mit Absender, Zeitpunkt und dem
>   eingegangenen Dokument; damit ist die Kundenstufe `approved`.
>
> **Das ist keine Freigabe des Vendor Managers anstelle des Kunden.** Die
> Entscheidung ist die des Kunden — sie liegt im gesendeten Journal; der
> Vendor Manager trägt sie ein, wie er Zeiten im Namen des Leiharbeitnehmers
> einträgt ([27]). Der Grundsatz aus 2.1 und 2.4 Regel 3 bleibt gewahrt, weil
> das System die Freigabe nicht **erzeugt**, sondern **belegt**: ohne Dokument
> gibt es keinen Eingang und ohne Eingang keine Kundenstufe.
>
> **Das Vier-Augen-Prinzip verschiebt sich dabei, es fällt nicht weg.** Bei
> `journalReceipt` stammen Zeiten **und** Freigabe aus demselben Dokument des
> Kunden; zwischen ihnen zu trennen wäre eine erfundene Trennung. Die Trennung
> liegt zwischen **Journal und Vendor-Manager-Stufe**: wer den Eingang erfasst hat,
> entscheidet die Vendor-Manager-Stufe nicht (2.4, Regel 5).
>
> Das Modell war von Anfang an so gebaut, dass die **Stufenzahl in den Daten
> steht, nicht im Statusmodell** — daran ändert die Antwort nichts: die
> Zustände und Übergänge unten gelten für eine wie für fünf Stufen.
>
> **Geändert hat sie einen Ausschluss.** Dieses Kapitel schloss eine Freigabe
> durch den Vendor Manager zuvor **ganz** aus, mit Verweis auf 2.1 und 2.4 Regel 3
> („Der Vendor Manager ersetzt keine Kundenentscheidung"). Das war zu weit: der
> Grundsatz verbietet, die Kundenentscheidung zu **ersetzen**, nicht, ihr eine
> zweite Prüfung **hinzuzufügen**. Die Vendor-Manager-Stufe ist additiv — unter
> „Ausgeschlossen" steht, was daraus folgt.

#### Zustände

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Erfasst | `recorded` | Zeiten werden erfasst oder nachgearbeitet. Der **einzige** Zustand, in dem Zeitpositionen frei angelegt, geändert und entfernt werden dürfen ([44]). |
| Eingereicht | `submitted` | Das Journal liegt zur Genehmigung vor; `submittedAt` / `submittedBy` gesetzt. Keine Änderung durch die erfassende Seite mehr. |
| In Prüfung | `inApproval` | Mindestens ein Freigabeschritt ist offen. Bei mehreren Stufen bleibt das Journal so lange hier, bis die letzte Stufe entschieden ist. |
| Genehmigt | `approved` | Alle Stufen haben zugestimmt; `approvedAt` / `approvedBy` tragen die **letzte** Stufe. Grundlage für die Abrechnungsaufstellung (4.5). |
| Abgelehnt | `rejected` | Eine Stufe hat abgelehnt; `rejectionReason` ist Pflicht. Das Journal ist zur Nacharbeit freigegeben. |
| Korrigiert | `corrected` | Eine genehmigte Korrekturfassung hat dieses Journal ersetzt (`correctionOf` am neuen Journal). **Endzustand.** |

**Die Zeitposition trägt keinen Status** (Fußnote [44] in 2.2). Genehmigt wird
das Journal; die Zeitpositionen folgen seinem Zustand.

#### Übergänge

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `recorded` | `LD` im Namen des Leiharbeitnehmers ([27]), `MD` ([27]) — `AN` hat keinen Zugang (Frage 4) | Einsatz in `active`, `interrupted`, `completed` oder `terminatedEarly`; Abrechnungsperiode `open` (4.5); je Einsatz und Periode genau **ein** Journal (3.13) | `recordedBy` wird gesetzt; `timesheetSubmissionDeadlineDays` beginnt mit dem Periodenende |
| `recorded` | `submitted` | `LD` ([20]), `MD` — `AN` hat keinen Zugang (Frage 4) | Mindestens eine Zeitposition; Summen abgeleitet; Zeitpositionen liegen innerhalb `periodFrom` / `periodTo` und außerhalb einer laufenden Unterbrechung (4.3); jede Position erfüllt die vier Invarianten aus 3.8 | Freigabeschritte werden aus `timesheetApprovalConfig` des Kunden erzeugt (3.1), mit **kopiertem** Rollenkürzel je Stufe; Benachrichtigung an die Rolle der ersten Stufe; AÜG-Prüfungen P1 und P4. Die Einreichung ist zugleich die **Erklärung**, dass der Zeitraum vollständig erfasst ist — ableitbar ist das nicht (3.8, Entscheidung zu *Frage 21*) |
| `submitted` | `inApproval` | System | Mindestens ein Freigabeschritt vorhanden | Erste Stufe wird geöffnet; `timesheetApprovalDeadlineDays` läuft gegen die Erinnerung der Periode (`reminderAfterDays`, 3.9) |
| `inApproval` | `inApproval` | Rolle der offenen Stufe ([29]) — kundenseitig `KB` oder `KG`, betreiberseitig `MD` oder `MA` | Entscheidung `approved` am Freigabeschritt; weitere Stufen offen; der Entscheidende hat das Journal weder erfasst noch eingereicht (2.4, Regel 5) | Nächste Stufe wird geöffnet; Benachrichtigung an deren Rolle; **kein** Statuswechsel des Journals |
| `inApproval` | `approved` | Rolle der **letzten** Stufe ([29]) | Alle Stufen `approved`, darunter **mindestens eine Kundenstufe**; P4 ohne Sperre (Q36); P1 als **Warnung mit Pflicht-Eskalation** zulässig — Zeiten nach Fristende sperren die Genehmigung nicht, weil sie erbracht sind (5.5.5, Q35) | `approvedAt` / `approvedBy` gesetzt; Zeitpositionen sind gesperrt — Änderungen nur über eine Korrekturfassung ([28]); das Journal wird für die Abrechnungsaufstellung verfügbar (4.5); Benachrichtigung an `MD` und `LD` |
| `inApproval` | `rejected` | Rolle einer offenen Stufe ([29]) | `rejectionReason` Pflicht | Noch offene Stufen entfallen; Benachrichtigung an die erfassende Seite mit Begründung; Protokolleintrag mit Begründung |
| `rejected` | `recorded` | **nur** `MD`, `MA` — **nicht** `LD` (Frage 49), `AN` hat keinen Zugang (Frage 4) | Abrechnungsperiode noch `open` (4.5); **Grundlage der Nacharbeit** liegt vor: Zustimmung des Kunden **oder** ein neues, korrigiertes Stundenjournal des Kunden (Frage 49) | Vorhandene Freigabeschritte werden verworfen und bei der nächsten Einreichung neu erzeugt; die Grundlage wird mit Vermerk protokolliert, Korrekturen tragen Begründung und Protokolleintrag ([28]) |
| `approved` | `corrected` | System, als Folge der Genehmigung einer Korrekturfassung | Neues Journal mit `correctionOf` auf dieses Journal ist `approved` | Aufstellungspositionen, die auf diesem Journal beruhen, sind zu stornieren und neu zu erstellen (4.5); Benachrichtigung an `KE` bzw. `LD` |

**Eine Sperre an der letzten Stufe nimmt die früheren nicht zurück.** Erreicht
das Journal die letzte Stufe und sperrt dort eine Prüfung aus Kapitel 5 — Q36
etwa, wenn das Vergleichsentgelt fehlt —, bleibt es in `inApproval` stehen
(4.0, Regel 5). Die schon getroffenen Stufenentscheidungen bleiben **gültig**:
sie sind Tatsachen mit Zeitpunkt und Person, kein Zwischenergebnis. Behoben
wird die Sperre an ihrer Ursache, nicht durch ein erneutes Durchlaufen der
Stufen. Das ist der Grund, warum die Entscheidung am **Freigabeschritt** steht
und nicht am Journal.

**Korrekturen nach der Genehmigung.** Ein genehmigtes Journal wird nie wieder
geändert. Die Korrektur ist ein **neues** Journal mit `correctionOf` (3.8), das
den vollen Zyklus `recorded` → `submitted` → `inApproval` → `approved`
durchläuft. Erst seine Genehmigung setzt das alte Journal auf `corrected`. Die
Regel „ein Journal je Einsatz und Periode" (3.13) ist dadurch nicht verletzt:
genau ein Journal ist zu jedem Zeitpunkt das **gültige**, die Korrekturfassungen
bilden eine Kette.

**Endzustände:** `corrected`. `approved` ist ein Ruhezustand: endgültig, solange
keine Korrekturfassung genehmigt wird.

**Ausgeschlossen:**

- **Kein** `recorded` → `approved`. Einreichen und Genehmigen sind getrennt.
- **Keine Nacharbeit durch den Lieferanten** (Frage 49). Das abgelehnte Journal
  wird **nur vom Vendor Manager** wieder geöffnet, und nur auf einer Grundlage, die
  von der Kundenseite kommt: ihre Zustimmung oder ein neues, korrigiertes
  Stundenjournal. Das Nacharbeiten ist damit keine Handlung der erfassenden
  Seite an ihrem eigenen Vorgang, sondern die Umsetzung einer Kundenentscheidung
  — Fußnote [20] deckt es folgerichtig nicht.
- **Keine** Genehmigung durch die erfassende Seite. Wer das Journal eingereicht
  hat, genehmigt es nicht — auch nicht in Vertretung (2.4, Regel 5). Das
  schließt insbesondere `LD` und `AN` von jeder Freigabestufe aus.
- **Keine Genehmigung des Vendor Managers _anstelle_ der Kundenseite.** Der
  Vendor Manager darf eine **eigene** Stufe tragen — die Vorbelegung gibt ihm die
  zweite —, aber er ersetzt die Kundenstufe nicht (2.1, 2.4 Regel 3). Daraus
  folgt dreierlei: jede Stufenfolge enthält **mindestens eine** Kundenstufe;
  eine offene Kundenstufe kann **nicht** übersprungen, delegiert oder durch
  Fristablauf ersetzt werden, sondern wird eskaliert; und hat die Kundenseite
  abgelehnt, ist das Journal `rejected` — eine folgende Vendor-Manager-Stufe entfällt
  und kann die Ablehnung nicht aufheben.
- **Keine Stufe durch den, der erfasst oder eingereicht hat.** Das gilt
  unverändert und trifft den Vendor Manager genauso wie den Lieferanten: hat `MD`
  das Journal im Namen des Leiharbeitnehmers erfasst ([27]), fällt die
  Vendor-Manager-Stufe an eine **andere** Person — ein zweiter `MD`-Benutzer oder
  `MA`. Auch nicht in Vertretung (2.4, Regel 5).
- **Kein** Übergang durch Fristablauf. Ein nicht genehmigtes Journal wird mit
  Erreichen der Erinnerungsfrist (`reminderAfterDays`, 3.9) eskaliert und bleibt
  in `inApproval`; er gilt
  **nicht** als genehmigt (2.4, Regel 1). Er kann dadurch die Abrechnung
  blockieren — das ist beabsichtigt.
- **Kein** `approved` → `recorded` und **kein** `approved` → `rejected`.
  Nachträgliche Änderungen laufen ausschließlich über die Korrekturfassung.
- **Kein** `corrected` → irgendwohin. Das ersetzte Journal bleibt als Nachweis der
  Historie stehen.
- **Keine** Erfassung von Zeiten für einen Zeitraum, in dem der Einsatz
  `interrupted` war, und keine Erfassung in einer geschlossenen
  Abrechnungsperiode (4.5).

#### Diagramm

```mermaid
stateDiagram-v2
    [*] --> recorded : erfassen (AN, LD, MD)
    recorded --> submitted : einreichen (AN, LD, MD)
    submitted --> inApproval : Freigabeschritte eroeffnen (System)
    inApproval --> inApproval : Stufe genehmigt, weitere offen (KB/KG, MD/MA)
    inApproval --> approved : letzte Stufe genehmigt (KB/KG, MD/MA)
    inApproval --> rejected : ablehnen (KB/KG, MD/MA)
    rejected --> recorded : nacharbeiten (MD/MA)
    approved --> corrected : Korrekturfassung genehmigt (System)
    corrected --> [*]
```

#### AÜG-Prüfungen (→ Kapitel 5)

| Übergang | Prüfung | Kapitel |
|---|---|---|
| `recorded` → `submitted` | P1 liegen Zeiten nach `maxDurationEndDate` im Journal? P4 ist für den Zeitraum ein Vergleichsentgelt hinterlegt? | 5.1, 5.2 |
| `submitted` → `inApproval` | P3 Equal-Pay-Fälligkeit im Zeitraum erreicht? | 5.2 |
| `inApproval` → `approved` | P1 als Warnung mit Pflicht-Eskalation für Zeiten nach Fristende (**geändert**, 5.5.5); P4 Vergleichsentgelt bei erreichter Fälligkeit **mit Sperrwirkung**; P10 Unterweisungsnachweis für den Standort als Warnung | 5.1, 5.2, 5.4 |

### 4.5 Abrechnungsperiode und Abrechnungsaufstellung

Zwei Modelle: die Abrechnungsperiode (`billingPeriod`, 3.9) und die
Abrechnungsaufstellung (`billingStatement`, 3.9). Die Aufstellungsposition teilt
die Matrixzeile der Aufstellung.

> **Umgebaut (03.12.2026, Frage 62) — vormals die Entscheidung zu Frage 6.** Das
> **Gutschriftverfahren** setzte voraus, dass der Vendor Manager Stunden beim
> Lieferanten einkauft. Das tut er nicht: der Verleiher rechnet selbst mit dem
> Entleiher ab, der Vendor Manager erhält eine Gebühr (1.2). Es gibt damit weder eine
> Einkaufs- noch eine Verkaufsseite und keinen Beleg des Vendor Managers über
> Überlassungsleistung, sondern **eine** Aufstellung je Periode,
> Kunde-Lieferant-Paar und Überlassungsvertrag (3.9). Die Entscheidung zu
> *Frage 6* ist gegenstandslos.
>
> **Das Modell selbst ist geblieben.** Die Zustände sind dieselben; weggefallen
> ist die Spalte „Seite / Variante" samt der dokumentierten, nie umgesetzten
> Variante **Einkauf B** (Rechnungseingang). Das ist kein Zufall: zu prüfen,
> freizugeben, zu beanstanden und zu stornieren ist an einer
> Abrechnungsgrundlage dasselbe wie an einem Beleg — falsch war nicht der
> Lebenszyklus, sondern wer den Beleg ausstellt.
>
> Der gebaute Code (`lib/services/billing.ts`, `lib/billing/items.ts`,
> `lib/status/billingDocument.ts`) führt noch das alte Modell; der Umbau folgt
> dieser Fassung.

#### 4.5.1 Abrechnungsperiode

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Offen | `open` | Zeiten dürfen erfasst, eingereicht und genehmigt werden; Aufstellungen dürfen entstehen. |
| Geschlossen | `closed` | Die Periode ist abgeschlossen; keine neuen Journale und keine neuen Aufstellungen zu dieser Periode. **Endzustand.** |

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `open` | `MA` (anlegen), `MD` öffnet ([33]) | `periodFrom` und `periodTo` gesetzt; keine überlappende offene Periode für denselben Kunden — `closingDate` ist **nicht** verlangt (*Frage 55*) | Stundenjournale können angelegt werden (4.4); Benachrichtigung an `LD` der beteiligten Lieferanten |
| `open` | `closed` | `MD` ([33]), `MA` | Kein Stundenjournal der Periode in `recorded`, `submitted` oder `inApproval`; alle Aufstellungen der Periode in `released`, `confirmed` oder `cancelled` — *(Frage 24: bleibt so entschieden)* | Keine neuen Journale und Aufstellungen; `closedAt` / `closedBy` gesetzt; Benachrichtigung an `KE` und `LD` |

**Ausgeschlossen:**

- **Kein** `closed` → `open`. Nachträgliche Zeiten laufen über eine
  Korrekturfassung (4.4) in der **nächsten** offenen Periode, nachträgliche
  Beträge über Storno und Nachaufstellung (4.5.2). Ein Wiederöffnen wäre eine
  Änderung dieses Kapitels, kein Sonderfall im Betrieb.
- **Kein** Schließen durch Fristablauf. Das Erreichen der Erinnerungsfrist
  (`reminderAfterDays`, 3.9) erzeugt Erinnerung und Eskalation (2.4), nicht den
  Übergang. Einen Schlusstermin, der ablaufen könnte, gibt es nicht
  (*Frage 55*).

```mermaid
stateDiagram-v2
    [*] --> open : anlegen und oeffnen (MA, MD)
    open --> closed : schliessen (MD, MA)
    closed --> [*]
```

> *(offene Frage 24, neu)* Darf eine Abrechnungsperiode geschlossen werden,
> solange einzelne Stundenjournale nicht entschieden sind, und wer trägt diese
> Entscheidung? Die Vorbedingung oben verlangt heute, dass **alle** Journale
> entschieden sind — das ist die strenge Folge aus 2.4 Regel 1 (kein
> Statuswechsel durch Fristablauf), hat aber den Preis, dass ein einzelnes
> hängendes Journal die Abrechnung der ganzen Periode aufhält. Die Alternative
> (Schließen mit Übertrag der offenen Journale in die nächste Periode) ist eine
> kaufmännische Festlegung und wird hier **nicht** geraten.

#### 4.5.2 Abrechnungsaufstellung

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Erstellt | `created` | Die Aufstellung ist aus genehmigten Stundenjournalen erzeugt, aber nicht abgegeben. Eine inhaltliche Änderung kann nur `MA` vornehmen — `MD` trägt in 2.2 kein `Ä` auf dieser Zeile; der Regelfall ist Storno und Neuerstellung. |
| In Prüfung | `inReview` | Die Aufstellung wird betreiberintern geprüft: Summen gegen die Journale, Sätze gegen die Preisanlage, Vertragslage gegen den Überlassungsvertrag. |
| Freigegeben | `released` | Vier-Augen-Freigabe erfolgt ([30]). Beide Parteien sehen die Aufstellung: der Lieferant als Rechnungsvorschau, der Kunde in seiner Prüfliste (3.9). Der Ruhezustand, solange keine Beanstandung erfolgt. |
| Beanstandet | `disputed` | Eine der beiden Parteien widerspricht; `disputeReason`, `disputedAt` / `disputedBy` Pflicht. Eskalationsanlass (2.4). |
| Bestätigt | `confirmed` | Der **Lieferant** hat bestätigt ([32]) — „so rechne ich ab". Damit steht auch die Gebührenbemessung fest. **Endzustand.** |
| Storniert | `cancelled` | Die Aufstellung ist aufgehoben; der Storno erzeugt eine **neue** Aufstellung mit `cancellationOf` (3.9). **Endzustand.** |

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `created` | `MD`, `MA` | Alle zugrunde liegenden Stundenjournale in `approved` (3.9, 4.4); Abrechnungsperiode `open`; **Überlassungsvertrag im Leistungszeitraum gültig** (3.3); zu jedem Leistungstag eine gültige Preisanlage mit passender Position **oder** ein genehmigter Abweichungssatz am Einsatz; keine andere nicht stornierte Aufstellung für dieselbe Periode, denselben Kunden und denselben Lieferanten | Positionen werden aus den Journalen abgeleitet, der Einzelpreis je Leistungstag aufgelöst; `feeRatePercent` aus dem Lieferantenvertrag übernommen und `feeBase` / `feeAmount` berechnet; `createdBy` gesetzt; AÜG-Prüfungen P9 und P4 als Warnung |
| `created` | `inReview` | `MD`, `MA` | Summen abgeleitet und mit den Journalen abgeglichen | Keine inhaltliche Änderung mehr ohne Protokolleintrag |
| `inReview` | `released` | `MD`, `MA` | Auslöser ist **nicht** `createdBy` ([30], 2.4 Regel 5) | `releasedAt` / `releasedBy` gesetzt; Aufstellung wird für **beide** Parteien sichtbar; `billingReviewDeadlineDays` beginnt; Benachrichtigung an `KE` und `LD` |
| `released` | `disputed` | `KE` ([31]) oder `LD` ([32]) | `disputeReason` Pflicht; innerhalb der Prüffrist | Benachrichtigung an `MD`; Eskalationsanlass „Abrechnungsaufstellung beanstandet und nicht geklärt" (2.4) |
| `released` | `confirmed` | `LD` ([32]) | Keine offene Beanstandung | Die Aufstellung ist die Rechnungsgrundlage des Verleihers und der Nachweis der Gebührenbemessung; **keine** Übergabe an ein Fremdsystem — die Schnittstellen aus Frage 7 enden bei der Rechnungsvorschau |
| `disputed` | `inReview` | `MD`, `MA` | Beanstandung geklärt, Klärung dokumentiert; wenn sich die Zeiten ändern: Korrekturfassung genehmigt (4.4) | Erneute Freigabe erforderlich ([30]); Benachrichtigung an die beanstandende Seite |
| `created`, `inReview`, `released`, `disputed` | `cancelled` | `MD`, `MA` | Begründung Pflicht; bei `released` und `disputed` entsteht eine Storno- und ggf. eine Nachaufstellung mit `cancellationOf` (3.9) | Benachrichtigung an beide Parteien; die stornierte Aufstellung bleibt erhalten |

**Endzustände:** `confirmed`, `cancelled`. **Nur der Lieferant bestätigt** — er
ist derjenige, der auf dieser Grundlage eine Rechnung schreibt. Der Kunde hat
mit [31] die Beanstandung und keine Bestätigung; seine Prüfliste ist ein
**Vorlauf**, keine Abnahme. Die Rechnung trifft ihn ohnehin vom Verleiher, und
was er dort prüft, prüft er dann an der Rechnung.

**Ausgeschlossen:**

- **Keine Aufstellung ohne gültigen Überlassungsvertrag.** Ohne AÜV fehlt der
  Überlassung die vertragliche Grundlage (§ 12 AÜG); eine Abrechnungsgrundlage
  dafür zu erzeugen hieße, eine Überlassung ohne Vertrag zu dokumentieren.
- **Kein Beleg des Vendor Managers über Überlassungsleistung** — in keinem Zustand.
  Was die Aufstellung erzeugt, ist eine Grundlage, keine Forderung (1.2).
- **Keine** Freigabe durch den Ersteller. Vier-Augen-Prinzip ([30]).
- **Keine** Bestätigungsfiktion. Der Ablauf von `billingReviewDeadlineDays`
  erzeugt Erinnerung und Eskalation, nie den Übergang nach `confirmed` (2.4,
  Regel 1).
- **Keine** Aufstellung aus nicht genehmigten Zeiten. `created` setzt
  ausschließlich Journale in `approved` voraus (3.9).
- **Keine** Änderung einer freigegebenen Aufstellung. Korrekturen laufen über
  Storno und Nachaufstellung; die alte bleibt (3.9).
- **Kein** Übergang `disputed` → `released` ohne erneute Freigabe. Die Klärung
  führt zurück in die Prüfung, nicht direkt in die Freigabe.
- **Kein** `confirmed` oder `cancelled` → irgendwohin.
- **Keine** Statusführung durch den Lieferanten oder den Kunden über die
  Beanstandung bzw. Bestätigung hinaus ([31], [32]).

```mermaid
stateDiagram-v2
    [*] --> created : erstellen (MD, MA)
    created --> inReview : pruefen (MD)
    inReview --> released : freigeben (MD, nicht der Ersteller)
    released --> disputed : beanstanden (KE oder LD)
    released --> confirmed : bestaetigen (LD)
    disputed --> inReview : Klaerung (MD)
    created --> cancelled : stornieren (MD, MA)
    inReview --> cancelled : stornieren (MD, MA)
    released --> cancelled : stornieren (MD, MA)
    disputed --> cancelled : stornieren (MD, MA)
    confirmed --> [*]
    cancelled --> [*]
```

#### AÜG-Prüfungen (→ Kapitel 5)

| Übergang | Prüfung | Kapitel |
|---|---|---|
| → `created` | P9 war die Erlaubnis des Lieferanten im Leistungszeitraum gültig? | 5.4 |
| → `created` | P4 war für Zeiträume nach `equalPayDueDate` ein Vergleichsentgelt hinterlegt? | 5.2 |
| `inReview` → `released` | Keine eigene AÜG-Prüfung; die Prüfungen liegen am Stundenjournal (4.4) | — |

> **Erledigt (vormals Lücke in 2.2).** Die nicht umgesetzte Variante B hätte
> verlangt, dass der Lieferant einen Beleg **anlegen** kann; die Matrix 2.2 gibt
> `LD` auf dieser Zeile nur `L[7] S[32]`, kein `A`. Mit dem Umbau (*Frage 62*)
> ist die Variante **ganz entfallen** — es gibt keinen Beleg mehr, den der
> Lieferant einreichen könnte, sondern seine eigene Rechnung außerhalb des
> Systems. Die Matrix bleibt wie sie ist; die Zeile heißt jetzt
> „Abrechnungsaufstellung, Aufstellungsposition (3.9)".

### 4.6 Lieferantenstatus

Objekt: `supplier` (3.2). Matrixzeile „Lieferant / Verleiher (3.2)" in 2.2. Die
AÜG-Erlaubnis ist ein eigenes Objekt mit eigenem Nachweisfluss (3.2, 5.4); sie
ist hier **Vorbedingung**, nicht Zustand.

#### Zustände

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Onboarding | `onboarding` | Der Lieferant ist angelegt, die Voraussetzungen für eine Beauftragung sind noch nicht vollständig: Organisationsvertrag, Tarifbindung, anerkannte Erlaubnis, Nachweise. Keine Teilnahme am Kernprozess. |
| Aktiv | `active` | Der Lieferant darf eingeladen werden, anbieten, Kandidaten vorschlagen und Einsätze führen. |
| Gesperrt | `blocked` | Die Teilnahme ist ausgesetzt; `blockReason`, `blockedAt` / `blockedBy` Pflicht. Laufende Einsätze sind davon zunächst **nicht** betroffen (siehe unten). |
| Inaktiv | `inactive` | Die Beauftragung ist beendet. Kein neuer Vorgang; die Historie bleibt lesbar. |

`blocked` ist der einzige Zustand dieses Kapitels, der eine Sperre **ist** — er
beschreibt die Organisation. Prüfergebnisse „Sperre" aus 5.5 bleiben dagegen
Prüfergebnisse und erzeugen keinen Zustand (4.0, Regel 5).

#### Übergänge

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `onboarding` | `MA` | `supplierNumber`, `legalName`, `address`, mindestens ein Ansprechpartner | Lieferantenmandant wird angelegt (3.11); `LA` kann Stammdaten und Nachweise pflegen ([7]) |
| `onboarding` | `active` | `MA` | Organisationsvertrag `active` (4.8.1); `supplierCollectiveAgreement` gesetzt (3.2, Pflicht ab `active`); AÜG-Erlaubnis mit `verificationStatus = accepted` und gültigem Zeitraum (5.4); Pflichtnachweise vorhanden | Benachrichtigung an `LA` und `LD`; der Lieferant erscheint im Einladungskreis (4.2); AÜG-Prüfungen P9, P10 |
| `active` | `blocked` | `MA`, `MD` ([5]) | `blockReason` Pflicht | **Keine** neue Einladung, kein neues Angebot, kein neuer Profilvorschlag, kein neuer Einsatz; offene Einladungen bleiben stehen und laufen in `expired` (4.2); laufende Einsätze, Zeiterfassung und Abrechnung laufen weiter; Benachrichtigung an `LA`; Eskalation an `MA` |
| `blocked` | `active` | **nur** `MA` ([5]) | Sperrgrund behoben und dokumentiert; Auslöser ist nicht die sperrende Person (Vier-Augen, 2.4 Regel 5); Erlaubnis gültig und anerkannt | Benachrichtigung an `LA` und `LD`; Protokolleintrag mit Aufhebungsgrund |
| `onboarding`, `active`, `blocked` | `inactive` | `MA` | `validTo` gesetzt; kein Einsatz dieses Lieferanten in `planned`, `active` oder `interrupted` | Zugänge des Lieferantenmandanten werden gesperrt (3.11); offene Einladungen und Angebote enden (4.2); Historie und Abrechnungsaufstellungen bleiben lesbar; Löschfristen nach 6.5 |
| `inactive` | `active` | **nur** `MA` ([5]) | Reaktivierung: Organisationsvertrag und Erlaubnis wieder gültig und anerkannt; Begründung Pflicht | Wie `onboarding` → `active`; Protokolleintrag mit Reaktivierungsgrund |

**Wirkung auf laufende Einsätze.** Eine Sperre unterbricht oder beendet keinen
laufenden Einsatz. Das ist bewusst so: ein Statuswechsel am Lieferanten darf
nicht still eine Überlassung beenden, die arbeits- und vertragsrechtliche
Folgen hat. **5.4.2 b) hat entschieden**, was bei Erlöschen oder Entzug der
AÜG-Erlaubnis geschieht: das System beendet den laufenden Einsatz **nicht** —
es sperrt Einsatzstart und Verlängerung (Q20, Q31), erzeugt eine Warnung mit
Pflicht-Eskalation an `MD` und `MA` und hält den Übergang `terminatedEarly` aus
Rechtsgründen (4.3.1) bereit. Welche Rechtsfolge im Einzelnen greift und wer die
Beendigung entscheidet, ist *offene Frage 29*.

**Endzustände:** keiner im strengen Sinn. `inactive` ist der Ruhezustand am
Ende der Beauftragung, aus dem `MA` reaktivieren darf ([5]). Das ist die einzige
Ausnahme von 4.0 Regel 9 und steht ausdrücklich in Fußnote [5]
(„Entsperrung und Reaktivierung nur durch MA").

**Ausgeschlossen:**

- **Keine** Entsperrung durch `MD`. [5] sagt ausdrücklich: sperren ja,
  entsperren nein.
- **Keine** Entsperrung oder Reaktivierung durch den Lieferanten selbst. `LA`
  pflegt Stammdaten und Nachweise ([7]), nicht den Status seiner Organisation.
- **Kein** `onboarding` → `blocked` → … als Umweg um die Voraussetzungen.
  Fehlende Nachweise im Onboarding sind keine Sperre, sondern ein noch nicht
  erfüllter Übergang nach `active`.
- **Kein** `inactive` bei laufendem Einsatz. Erst sind die Einsätze zu beenden
  (4.3), dann endet die Beauftragung.
- **Kein** zeitgesteuerter Übergang. Ob der Ablauf der Erlaubnis oder das
  Vertragsende automatisch sperrt, ist in **5.4.2 a) entschieden: nein.** Die
  Wirkung tritt ohne Statuswechsel über P9 ein (jede Einladung, jeder neue
  Einsatz und jeder Einsatzstart sind gesperrt); der nächtliche Lauf stellt den
  Ablauf fest und eskaliert mit dem Vorschlag zu sperren, den Übergang vollzieht
  `MA` oder `MD` mit `blockReason`.
- **Keine** Vertretung für die Entsperrung, soweit sie mit einer Übersteuerung
  einer AÜG-Sperre zusammenfällt (2.4, Regel 8).

#### Diagramm

```mermaid
stateDiagram-v2
    [*] --> onboarding : anlegen (MA)
    onboarding --> active : freischalten (MA)
    active --> blocked : sperren (MA, MD)
    blocked --> active : entsperren (nur MA)
    onboarding --> inactive : Onboarding abbrechen (MA)
    active --> inactive : Beauftragung beenden (MA)
    blocked --> inactive : Beauftragung beenden (MA)
    inactive --> active : reaktivieren (nur MA)
```

#### AÜG-Prüfungen (→ Kapitel 5)

| Übergang | Prüfung | Kapitel |
|---|---|---|
| `onboarding` → `active` | P9 Erlaubnis anerkannt und gültig; P10 Pflichtnachweise vollständig | 5.4 |
| `active` → `blocked` | Die Sperre ist in der Regel das **Ergebnis** einer Prüfung (P9, P10), nicht ihr Anlass | 5.4, 5.5 |
| `blocked` → `active` | P9 und P10 erneut, mit Sperrwirkung | 5.4 |
| `inactive` → `active` | P9 und P10 wie beim erstmaligen Freischalten | 5.4 |

### 4.7 Querschnitt: Statusübergang → AÜG-Prüfung → Ergebnisart

Diese Tabelle ist die Brücke zwischen den Statusmodellen und dem Regelwerk in
Kapitel 5 — und die Vorlage für die Gherkin-Szenarien in `tests/aueg/`. Jede
Zeile ist ein prüfbarer Satz: ein Übergang, eine Prüfung, ein erwartetes
Ergebnis.

#### Die geprüften Regeln

| Kürzel | Prüfung | Bezeichner | Kapitel |
|---|---|---|---|
| P1 | Höchstüberlassungsdauer je Person und Entleiher | `maxDurationCheck` | 5.1 |
| P2 | Unterbrechung und Zurücksetzen der Zählung | `interruptionResetCheck` | 5.1 |
| P3 | Equal-Pay-Frist erreicht | `equalPayDeadlineCheck` | 5.2 |
| P4 | Vergleichsentgelt vorhanden und verwendbar | `comparableWageCheck` | 5.2 |
| P5 | Branchenzuschlagsstufe zutreffend | `industryPremiumCheck` | 5.2 |
| P6 | Drehtürklausel (Vorbeschäftigung beim Entleiher oder im Konzern) | `revolvingDoorCheck` | 5.3 |
| P7 | Einsatzverbot bei Arbeitskampf | `industrialActionCheck` | 5.3 |
| P8 | Kennzeichnungs- und Konkretisierungspflicht | `concretizationCheck` | 5.3 |
| P9 | AÜG-Erlaubnis des Lieferanten gültig und anerkannt | `permitValidityCheck` | 5.4 |
| P10 | Pflichtnachweise vorhanden und gültig | `mandatoryDocumentCheck` | 5.4 |
| P11 | Arbeitsverhältnis beim Verleiher besteht | `employmentRelationshipCheck` | 5.3 |

#### Ergebnisarten

| Ergebnisart | Bezeichner | Wirkung im Statusmodell |
|---|---|---|
| Information | `info` | Der Übergang findet statt. Das Ergebnis wird am Objekt vermerkt (`ruleCheckResult`) und protokolliert. |
| Warnung | `warning` | Der Übergang findet statt, erzeugt aber eine Benachrichtigung an die zuständige Rolle und einen Eskalationsanlass (2.4). |
| Sperre | `block` | Der Übergang findet **nicht** statt. Das Objekt bleibt in seinem Zustand (4.0, Regel 5). Eine Übersteuerung ist nur nach 5.5 möglich, mit Begründung und Protokolleintrag, und ist **nicht vertretbar** (2.4, Regel 8) — *(offene Frage 10)*. |

> **Die Spalte „Ergebnisart" ist entschieden** — sie war ein Vorschlag aus Sicht
> der Statusmodelle und ist in **5.5.5** bestätigt bzw. geändert worden (M2,
> „Entscheidung, welche Prüfung sperrt und welche nur warnt"). 38 der
> ursprünglichen 44 Zeilen sind unverändert bestätigt, sechs sind geändert
> (Q12, Q13, Q15, Q17, Q26, Q35) und vier sind neu hinzugekommen (Q45 bis Q48).
> Die Begründung je Änderung steht in 5.5.5; das maßgebliche Kriterium ist:
> eine Sperre ist nur dort richtig, wo ein Weg offensteht, sie rechtmäßig
> aufzulösen (5.5.2, Nummer 5). Geändert wird die Spalte **hier**, nicht im
> Code. Prüfungen ohne Statusübergang (nächtlicher Lauf, N1 bis N6) stehen in
> **5.5.1** und nicht in dieser Tabelle.

#### Querschnittstabelle

| Nr. | Objekt | Übergang | Prüfung | Prüfgegenstand | Ergebnisart |
|---|---|---|---|---|---|
| Q01 | Bedarfsanfrage | `draft` → `submitted` | P8 | Tätigkeitsbeschreibung vorhanden und konkret | Information |
| Q02 | Bedarfsanfrage | `submitted` → `approved` | P8 | dito, vor der Freigabe | Warnung |
| Q03 | Bedarfsanfrage | `submitted` → `approved` | P1 | angefragter Zeitraum länger als die Höchstüberlassungsdauer (ohne Person) | Information |
| Q04 | Bedarfsanfrage | `approved` → `tendered` | P9 | je eingeladenem Lieferanten: Erlaubnis anerkannt und über die Angebotsfrist hinaus gültig | **Sperre** (je Einladung) |
| Q05 | Bedarfsanfrage | `approved` → `tendered` | P7 | Arbeitskampf am Standort angezeigt | Warnung |
| Q06 | Einladung | → `invited` | P9 | Lieferant `active` und Erlaubnis gültig | **Sperre** |
| Q07 | Profilvorschlag | `submitted` → `reviewed` | P1 | bisher angerechnete Dauer dieser Person bei diesem Kunden; Warnschwelle aus 5.1 | Warnung |
| Q08 | Profilvorschlag | `submitted` → `reviewed` | P6 | Vorbeschäftigung beim Entleiher oder im Konzern innerhalb der Frist aus 5.3 | Warnung |
| Q09 | Profilvorschlag | `submitted` → `reviewed` | P11 | `employmentStatusWithSupplier = employed` oder Zusage dazu | Warnung |
| Q10 | Profilvorschlag | `submitted` → `reviewed` | P10 | Pflichtnachweise des Kandidaten (Arbeitserlaubnis, Qualifikation) | Information |
| Q11 | Profilvorschlag | → `accepted` | P1 | Höchstüberlassungsdauer würde im angefragten Zeitraum überschritten | **Sperre** |
| Q12 | Profilvorschlag | → `accepted` | P6 | Drehtürklausel greift (Rechtsfolge: Equal Pay ab dem ersten Überlassungstag, 5.3.1) | Warnung bei Treffer, **Sperre** bei fehlender Erklärung *(geändert, 5.5.5)* |
| Q13 | Profilvorschlag | → `accepted` | P11 | kein Arbeitsverhältnis beim Verleiher; Prüfzeitpunkt ist der erste Überlassungstag (5.3.4) | Warnung *(geändert, 5.5.5; die Sperre steht in Q47)* |
| Q14 | Einsatz | → `planned` | P1 | `maxDurationEndDate` liegt vor dem geplanten Ende | **Sperre** |
| Q15 | Einsatz | → `planned` | P6 | Drehtürklausel greift (Rechtsfolge: Equal Pay ab dem ersten Überlassungstag, 5.3.1) | Warnung bei Treffer, **Sperre** bei fehlender Erklärung *(geändert, 5.5.5)* |
| Q16 | Einsatz | → `planned` | P9 | Erlaubnis für den geplanten Zeitraum gültig | **Sperre** |
| Q17 | Einsatz | → `planned` | P11 | Arbeitsverhältnis beim Verleiher besteht; Prüfzeitpunkt ist der erste Überlassungstag (5.3.4) | Warnung *(geändert, 5.5.5; die Sperre steht in Q47)* |
| Q18 | Einsatz | → `planned` | P4 | Vergleichsentgelt hinterlegt | Warnung |
| Q19 | Einsatz | → `planned` | P5 | Branchenzuschlagsschema am Standort zugeordnet | Information |
| Q20 | Einsatz | `planned` → `active` | P9 | Erlaubnis am Starttag gültig und anerkannt | **Sperre** |
| Q21 | Einsatz | `planned` → `active` | P10 | Pflichtnachweise zum Einsatz, insbesondere Unterweisung am Standort | **Sperre** |
| Q22 | Einsatz | `planned` → `active` | P7 | Arbeitskampf am Einsatzort | **Sperre** |
| Q23 | Einsatz | `planned` → `active` | P1 | Fristende bereits erreicht | **Sperre** |
| Q24 | Einsatz | `active` → `interrupted` | P2 | Unterbrechung wird mit Beginn und Grund erfasst | Information |
| Q25 | Einsatz | `interrupted` → `active` | P2 | Unterbrechungsdauer über der Schwelle aus 5.1 — Zählung wird zurückgesetzt | Information |
| Q26 | Einsatz | `interrupted` → `active` | P1 | Neuberechnung von `maxDurationEndDate` nach der Unterbrechung | **Sperre**, wenn das Fristende am Wiederaufnahmetag erreicht ist; Warnung, wenn es im Restzeitraum liegt *(geändert, 5.5.5)* |
| Q27 | Einsatz | → `completed` / `terminatedEarly` | P1, P3 | Abschlussstand der Fristen wird festgeschrieben | Information |
| Q28 | Verlängerung | `requested` → `approved` | P1 | Fristwirkung des neuen Endes für die Kundenseite sichtbar | Warnung |
| Q29 | Verlängerung | `requested` → `approved` | P3 | Equal-Pay-Fälligkeit fällt in den verlängerten Zeitraum | Warnung |
| Q30 | Verlängerung | `approved` → `effective` | P1 | `newEndDate` nach `maxDurationEndDate` | **Sperre** |
| Q31 | Verlängerung | `approved` → `effective` | P9 | Erlaubnis für den verlängerten Zeitraum gültig | **Sperre** |
| Q32 | Verlängerung | `approved` → `effective` | P4 | Vergleichsentgelt für den Zeitraum ab Equal-Pay-Fälligkeit | Warnung |
| Q33 | Stundenjournal | `recorded` → `submitted` | P1 | Zeitpositionen nach `maxDurationEndDate` enthalten | Warnung |
| Q34 | Stundenjournal | `submitted` → `inApproval` | P3 | Equal-Pay-Fälligkeit im Journalzeitraum erreicht | Warnung |
| Q35 | Stundenjournal | `inApproval` → `approved` | P1 | Zeiten nach Fristende sollen genehmigt werden | Warnung mit Pflicht-Eskalation an `MA` *(geändert, 5.5.5)* |
| Q36 | Stundenjournal | `inApproval` → `approved` | P4 | Fälligkeit erreicht, **kein verwendbarer** Vergleichsentgelt-Eintrag; `wageSource = estimate` genügt und erzeugt eine Warnung (5.2.4) | **Sperre** |
| Q37 | Stundenjournal | `inApproval` → `approved` | P10 | Unterweisungsnachweis für den Standort gültig | Warnung |
| Q38 | Abrechnungsaufstellung | → `created` | P9 | Erlaubnis im gesamten Leistungszeitraum gültig | Warnung |
| Q39 | Abrechnungsaufstellung | → `created` | P4 | Vergleichsentgelt für Zeiträume nach Fälligkeit hinterlegt | Warnung |
| Q40 | Abrechnungsaufstellung | → `created` | P5 | Branchenzuschlagsstufe der abgerechneten Zuschläge plausibel | Information |
| Q41 | Lieferant | `onboarding` → `active` | P9 | Erlaubnis anerkannt und gültig | **Sperre** |
| Q42 | Lieferant | `onboarding` → `active` | P10 | Pflichtnachweise vollständig | **Sperre** |
| Q43 | Lieferant | `blocked` → `active` | P9, P10 | Sperrgrund behoben, Nachweise gültig | **Sperre** |
| Q44 | Lieferant | `inactive` → `active` | P9, P10 | wie beim erstmaligen Freischalten | **Sperre** |
| Q45 | Einsatz | → `planned` | P8 | Kennzeichnung und Konkretisierung: aktiver **Überlassungsvertrag** mit gesetzter Bezeichnung, Kandidat, eigene `activityDescription`, Standort und Beginn (K1–K4, 5.3.3) | **Sperre** *(neu, 5.5.5)* |
| Q46 | Einsatz | `planned` → `active` | P8 | Konkretisierung liegt **vor** dem ersten Überlassungstag vollständig vor (K5, 5.3.3) | **Sperre** *(neu, 5.5.5)* |
| Q47 | Einsatz | `planned` → `active` | P11 | `employmentStatusWithSupplier = employed` und `employedSince` ≤ erster Überlassungstag | **Sperre** *(neu, 5.5.5)* |
| Q48 | Einsatz | `planned` → `active` | P4 | `equalPayDueDate` liegt am oder vor dem ersten Überlassungstag und `comparableWage` ist nicht gesetzt | **Sperre** *(neu, 5.5.5)* |

#### Ableitungsmuster für die Szenarien

Jede Zeile der Tabelle lässt sich unmittelbar in ein Gherkin-Szenario
überführen. Das Muster ist für alle drei Ergebnisarten dasselbe und
unterscheidet sich nur im `Dann`-Teil:

```
Szenario: <Nr.> <Prüfung> bei <Übergang>
  Gegeben <Ausgangslage aus Kapitel 3: Objekte, Fristen, Nachweise>
  Und das Objekt steht im Status <Von-Zustand>
  Wenn <auslösende Rolle> den Übergang nach <Nach-Zustand> auslöst
  Dann ist das Ergebnis <Information | Warnung | Sperre>
  Und der Status ist <Nach-Zustand bei Information/Warnung, Von-Zustand bei Sperre>
  Und ein Protokolleintrag mit der Regel <Kürzel> liegt vor
```

Drei Regeln für die Szenarien, die sich aus diesem Kapitel ergeben:

1. **Je Zeile mindestens zwei Szenarien** — eines, in dem die Prüfung durchgeht,
   und eines, in dem sie anspricht. Bei einer **übersteuerbaren** Sperre kommt
   ein drittes hinzu: die dokumentierte Übersteuerung nach 5.5.4
   *(offene Frage 10)*. Bei einer **nicht übersteuerbaren** Sperre — P4, P6, P7
   und P8, siehe die Tabelle in 5.5.4 — kommt stattdessen ein Szenario hinzu,
   das den Versuch einer Übersteuerung zurückweist.
2. **Fristablauf gehört in ein eigenes Szenario** mit der Erwartung
   „Status unverändert, Eskalation ausgelöst" — niemals „genehmigt" (2.4,
   Regel 1). Das ist die schärfste Zusicherung dieses Kapitels und muss
   ausführbar geprüft werden.
3. **Sichtbarkeit ist Teil der Erwartung.** Wo ein Übergang eine
   Benachrichtigung auslöst, prüft das Szenario mit, dass sie keine Fremddaten
   enthält (2.3, Regeln 1–4) — besonders bei `rejected` und `expired` im
   Ausschreibungsprozess.

Die `.feature`-Dateien selbst sind ein **eigener Arbeitsschritt** innerhalb von
M2. Die Grundlage ist mit Kapitel 5 vollständig: dieses Kapitel liefert die
Übergänge und die erwartete Wirkung, Kapitel 5 die Rechenvorschriften, die
Grenzfälle und das Verhalten bei fehlenden Daten. Neben den 48 Zeilen dieser
Tabelle sind die sechs Zeilen N1 bis N6 des nächtlichen Laufs (5.5.1) und die
Grenzfalltabellen aus 5.1.5, 5.2.6, 5.3 und 5.4.5 abzuleiten — die Grenzfälle
sind die Szenarien, an denen sich die Rechnung entscheidet.

### 4.8 Verträge und Preisanlage

Drei Modelle in einem Kapitel, weil sie denselben Lebenslauf haben — vereinbart,
in Kraft, nicht mehr in Kraft: der **Organisationsvertrag** (`masterAgreement`),
der **Überlassungsvertrag** (`temporaryWorkAgreement`) und die **Preisanlage**
(`rateCard`, 3.3). Die Preisposition teilt die Zeile der Preisanlage.

> **Nachgetragen (03.12.2026, Frage 62).** Kapitel 3.3 führte für alle drei
> Objekte Statuswerte und vermerkte dreimal: „Kapitel 4 führt heute **kein**
> Modell … ist dort nachzutragen." Das ist hiermit erledigt. Der Anlass war der
> Überlassungsvertrag: er wird von **zwei** Parteien freigegeben, und eine
> Freigabe, die kein Übergang ist, wäre eine Freigabe, die nicht protokolliert
> wird.

**Warum dieses Kapitel hinter 4.7 steht.** Der Reihe nach gehörte es vor den
Querschnitt. Einzuschieben hieße, 4.6 und 4.7 umzunummerieren und alle Verweise
darauf nachzuziehen — Risiko ohne Gewinn.

#### 4.8.1 Organisationsvertrag

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Entwurf | `draft` | Erfasst, nicht in Kraft. Keine Wirkung auf Ausschreibungen, Einladungen oder Preisanlagen. |
| Aktiv | `active` | In Kraft. Beim Kunden: er darf ausschreiben. Beim Lieferanten: er darf eingeladen werden, und `feeRatePercent` gilt. |
| Abgelaufen | `expired` | `validTo` verstrichen. **Endzustand.** |
| Gekündigt | `terminated` | Vorzeitig beendet, `terminationReason` Pflicht. **Endzustand.** |

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `draft` | `MA` | `agreementType`, `counterpartyRef`, `validFrom` gesetzt; bei `supplierAgreement` `feeRatePercent` gesetzt | |
| `draft` | `active` | `MA` | Keine zweite aktive Vereinbarung derselben Art mit derselben Gegenpartei im überlappenden Zeitraum | Kunde darf ausschreiben bzw. Lieferant darf eingeladen werden; Benachrichtigung an die Gegenpartei |
| `active` | `expired` | **Systemübergang** (4.0, Regel 10) | `validTo` verstrichen | Keine neue Ausschreibung bzw. Einladung; laufende Vorgänge laufen weiter |
| `draft`, `active` | `terminated` | `MA` | `terminationReason` Pflicht | Wie `expired`; zusätzlich Eskalation an `MA`, wenn noch aktive Überlassungsverträge der Gegenpartei bestehen — sie werden **nicht** automatisch beendet (siehe unten) |

**Ausgeschlossen:** kein `expired` oder `terminated` → irgendwohin; keine
Verlängerung durch Änderung von `validTo` nach Ablauf (das ist ein neuer
Vertrag); **keine Kettenwirkung** auf die Überlassungsverträge der Gegenpartei.
Der Organisationsvertrag ist Voraussetzung für das **Entstehen** eines
Überlassungsvertrags, nicht für dessen Fortbestand: einen Vertrag zwischen zwei
Dritten beendet der Vendor Manager nicht, indem er seinen eigenen beendet.

#### 4.8.2 Überlassungsvertrag

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Entwurf | `draft` | Vom Vendor Manager erfasst, noch nicht zur Freigabe gegeben. Änderbar durch `MA`. |
| In Freigabe | `inRelease` | Zur Freigabe gegeben. Keine inhaltliche Änderung mehr ohne Rückzug. Wer schon freigegeben hat, steht in den Freigabevermerken. |
| Aktiv | `active` | Von **beiden** Parteien freigegeben. Erst jetzt sind Einladung, Einsatz und Abrechnung zu diesem Paar möglich. |
| Abgelaufen | `expired` | `validTo` verstrichen. **Endzustand.** |
| Gekündigt | `terminated` | Von einer Partei gekündigt, erfasst vom Vendor Manager. **Endzustand.** |

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `draft` | `MA` | `customerRef`, `supplierRef`, `validFrom` gesetzt | |
| `draft` | `inRelease` | `MA` | Alle Pflichtfelder aus 3.3 gesetzt, darunter `designatedAsTemporaryWork`; `permitDeclaredRef` verweist auf einen **gültigen und anerkannten** Erlaubnissatz (P9, 5.4); aktiver Organisationsvertrag mit **beiden** Parteien; eine aktive Preisanlage des Kunden mit einer Position zu `requiredQualification` | Benachrichtigung an `KE` und `LD`/`LA` mit Freigabebitte |
| `inRelease` | `active` | `KE` **oder** `LD`/`LA` ([49]) — die **zweite** freigebende Partei | Beide Freigabevermerke gesetzt (der eigene mit diesem Vorgang); Erlaubnis zum Zeitpunkt der Freigabe weiter gültig (P9) | **Der Vertragstext wird als Dokument festgeschrieben** (3.10, `agreementDocument`) — die Textform des § 126b BGB verlangt eine dauerhafte Wiedergabe, eine Datenbanksicht ist keine (3.3); Einladung, Einsatz und Abrechnung zu diesem Paar möglich; Benachrichtigung an `MA` und die andere Partei |
| `inRelease` | `draft` | `MA` | Begründung Pflicht | **Alle Freigabevermerke werden gelöscht** — eine Änderung nach der Freigabe macht die Freigabe gegenstandslos; Benachrichtigung an beide Parteien |
| `active` | `expired` | **Systemübergang** (4.0, Regel 10) | `validTo` verstrichen | Kein neuer Einsatz, keine neue Aufstellung; laufende Einsätze laufen weiter |
| `draft`, `inRelease`, `active` | `terminated` | `MA` | `terminationReason` und `terminationRequestedByRef` Pflicht | Wie `expired`; Eskalation an `MA`, wenn noch aktive Einsätze zu diesem Paar bestehen |

**Wie die Urkunde entsteht.** Das System schreibt sie in **derselben**
Transaktion wie den Statuswechsel: Nachweisart `agreementDocument`,
Bezugsobjekt der Überlassungsvertrag, der Wortlaut in `contentText` (3.10) —
beide Parteien, beide Freigabevermerke, der vollständige Inhalt und der
Zeitpunkt. Ihr Anerkennungsstatus ist `submitted`: die Anerkennung ist die
Handlung des Vendor Managers ([34], 5.4.3), und ein System erkennt sein eigenes
Schriftstück nicht an. Für die Textform ist das ohne Belang — § 126b BGB
verlangt eine dauerhafte Wiedergabe, keine Prüfung durch einen Dritten —, und
der Pflichtkatalog in 5.4.4 gibt `agreementDocument` keine Sperre.

**Die Freigabe ist ein Vorgang, den jede Partei einmal ausführt** — den
Statuswechsel löst die **zweite** aus. Einen Zustand „halb freigegeben" gibt es
deshalb nicht: `inRelease` deckt beides ab, und wer schon freigegeben hat, steht
im Vermerk. Das ist nicht Sparsamkeit, sondern Genauigkeit — die Reihenfolge der
beiden Freigaben hat keine fachliche Bedeutung, ein Zustand je Reihenfolge hätte
eine behauptet.

**Ausgeschlossen:**

- **Keine** Freigabe durch den Vendor Manager, für keine der beiden Parteien, auch
  nicht „im Auftrag". Es ist ihr Vertrag ([49], 3.3).
- **Kein** `active` ohne gesetztes `designatedAsTemporaryWork`. Ohne die
  ausdrückliche Bezeichnung als Arbeitnehmerüberlassung ist K1 nicht erfüllt
  (5.3.3) und die Rechtsfolge des § 9 Abs. 1 Nr. 1a AÜG eröffnet.
- **Kein** `active` ohne gültige Erlaubnis des Verleihers. Die Erklärung nach
  § 12 Abs. 1 Satz 3 AÜG ist an den geführten Erlaubnissatz gebunden, damit sie
  prüfbar ist und nicht nur behauptet.
- **Kein** `active` ohne festgeschriebene Urkunde. Ohne dauerhafte Wiedergabe
  ist die Textform nicht gewahrt (§ 126b BGB), und ein formunwirksamer Vertrag
  eröffnet § 9 Abs. 1 Nr. 1 AÜG.
- **Keine** inhaltliche Änderung in `inRelease` oder `active`. Der Weg ist der
  Rückzug nach `draft` (mit Verlust der Freigaben) oder ein neuer Vertrag.
- **Kein** `expired` oder `terminated` → irgendwohin.
- **Keine** Beendigung laufender Einsätze als Nebenwirkung. Ein Einsatz ohne
  gültigen Überlassungsvertrag ist ein Befund (5.3.3, K1), kein Automatismus:
  Die Überlassung findet statt, und das System darf sie nicht verschwinden
  lassen, nur weil der Vertrag abgelaufen ist.

```mermaid
stateDiagram-v2
    [*] --> draft : anlegen (MA)
    draft --> inRelease : zur Freigabe geben (MA)
    inRelease --> active : zweite Freigabe (KE oder LD)
    inRelease --> draft : zurueckziehen (MA, Freigaben verfallen)
    active --> expired : validTo verstrichen (System)
    draft --> terminated : kuendigen (MA)
    inRelease --> terminated : kuendigen (MA)
    active --> terminated : kuendigen (MA)
    expired --> [*]
    terminated --> [*]
```

#### 4.8.3 Preisanlage

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Entwurf | `draft` | Erfasst, nicht vereinbart. Wird bei der Preisauflösung **nicht** berücksichtigt. |
| Aktiv | `active` | Vereinbart und in Kraft gesetzt. |
| Abgelaufen | `expired` | Eine Nachfolgeanlage hat begonnen. Für Leistungstage **vor** deren `validFrom` bleibt sie maßgeblich. **Endzustand.** |

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `draft` | `MA` | `masterAgreementRef` auf einen Kundenvertrag, `validFrom`, `currency` gesetzt; mindestens eine Position | |
| `draft` | `active` | `MA` | Keine zweite aktive Anlage desselben Kunden mit demselben `validFrom`; je Qualifikationsstufe und Standort höchstens eine `baseRate`-Position | `validTo` der Vorgängeranlage wird auf den Tag vor `validFrom` gesetzt; Benachrichtigung an `KE` und an die `LD` aller Lieferanten mit aktivem Überlassungsvertrag bei diesem Kunden ([48]) |
| `active` | `expired` | **Systemübergang** (4.0, Regel 10) | Eine Nachfolgeanlage desselben Kunden ist `active` und ihr `validFrom` ist erreicht | Ab diesem Tag löst die Preisauflösung auf die Nachfolgeanlage auf (3.3, 3.9) |

**Status und Gültigkeit sind zweierlei.** Der Status sagt, ob die Anlage
*vereinbart* ist; **gültig** für einen Leistungstag ist sie nach `validFrom` und
`validTo`. Eine Anlage darf deshalb `active` sein, bevor sie gilt — eine
Preisrunde wird vereinbart, bevor sie wirkt. Beides zu vermischen wäre genau der
Fehler, aus dem falsche Abrechnungen entstehen.

**Ausgeschlossen:** keine Änderung einer `active` oder `expired` Anlage und
keiner ihrer Positionen — eine Preisänderung ist eine **neue** Anlage (3.3); kein
`expired` → `active` (eine zurückgenommene Preisrunde ist eine neue Anlage mit
den alten Sätzen); keine Löschung einer Anlage, auf die eine
Aufstellungsposition verweist.

#### AÜG-Prüfungen (→ Kapitel 5)

| Übergang | Prüfung | Kapitel |
|---|---|---|
| Überlassungsvertrag `draft` → `inRelease` | P9 ist die erklärte Erlaubnis des Verleihers gültig und anerkannt? | 5.4 |
| Überlassungsvertrag `inRelease` → `active` | P9 erneut — zwischen Freigabebitte und Freigabe können Wochen liegen | 5.4 |
| Organisationsvertrag, Preisanlage | Keine. Beide berühren das AÜG nicht; sie sind kaufmännische Vereinbarungen | — |

## 5. AÜG-Regeln

Verbindlich für den Prototyp. Jede Regel wird in `tests/aueg/` als
Gherkin-Szenario hinterlegt, bevor sie implementiert wird.

> **Tarifwerk ist Konfiguration, keine verdrahtete Regel** (Entscheidung zu
> offener Frage 3). Fristen, Abweichungen und Zuschlagsstufen stehen als Daten
> an der Tarifzuordnung (3.3: `maxAssignmentDurationMonths`,
> `equalPayDeadlineMonths`, `industryPremiumScheme`). Dieses Kapitel
> spezifiziert nur die **Mechanik**: wie gerechnet, gezählt und geprüft wird,
> wenn ein Tarifwerk zugeordnet ist, und was ohne Zuordnung gilt (gesetzliche
> Regelgrenzen). Ein konkretes Tarifwerk wird als erste Belegung angelegt; die
> Szenarien in `tests/aueg/` prüfen die Mechanik gegen eine synthetische
> Beispielbelegung, nicht gegen einen echten Tariftext.

**Aufbau des Kapitels.** 5.0 legt fest, was für **alle** Regeln gilt: Stichtag,
Fristenarithmetik, die Überlassungskette als gemeinsame Rechengrundlage von 5.1
und 5.2, und — am wichtigsten — was bei fehlenden Daten geschieht. 5.1 bis 5.4
arbeiten je Regel die Berechnungsvorschrift, die Grenzfälle und die bediente
Prüfung aus. 5.5 ist die Mechanik: wo Prüfungen greifen, was die drei
Ergebnisarten bewirken, wie rückwirkende Änderungen behandelt werden und wie
eine Sperre übersteuert wird. Die **Prüfungsnummern P1–P11 und die Zeilen
Q01–Q48 der Querschnittstabelle 4.7** sind die Brücke zu den Statusmodellen und
zu den Szenarien in `tests/aueg/`; dieses Kapitel benennt sie nicht neu.

### 5.0 Konventionen für alle Regeln

Die folgenden Festlegungen gelten für **jede** Regel dieses Kapitels und werden
in 5.1 bis 5.4 nicht wiederholt.

#### Lesart

1. **Die Paragrafenverweise dienen der Orientierung.** Der rechtliche Hinweis am
   Anfang dieses Dokuments gilt für jede Regel dieses Kapitels. Wo die
   Rechtslage für eine Berechnung nicht eindeutig ist, steht die Frage in
   Kapitel 7 und wird **nicht** durch eine Annahme im Rechenweg ersetzt.
2. **Mechanik, nicht Tarifwerk.** Fristen, Abweichungen und Zuschlagsstufen sind
   Daten an der Tarifzuordnung (3.3). Dieses Kapitel nennt Zahlen nur, wo sie
   **gesetzliche** Werte sind (18 Monate, 9 Monate, 15 Monate, 6 Monate,
   3 Monate) oder wo sie Systemverhalten beschreiben (Vorlauffristen, unten).
   Ein Wert aus einem konkreten Tarifvertrag steht nirgends in diesem Kapitel.
3. **Das Kapitel prüft Daten, nicht Wirklichkeit.** Das System stellt fest, was
   seine Daten hergeben: ob ein Nachweis vorliegt, ob eine Frist erreicht ist,
   ob ein Wert gepflegt ist. Es stellt **nicht** fest, ob tatsächlich Equal Pay
   gezahlt wurde, ob die Tätigkeitsbeschreibung die Wirklichkeit trifft oder ob
   eine Überlassung verdeckt als Werkvertrag läuft. Wo diese Grenze erreicht
   ist, sagt die Regel es ausdrücklich.
4. **Objekt- und Feldbezug ist verbindlich.** Jede Berechnungsvorschrift nennt
   ihre Eingangsdaten mit Objekt und Feld aus Kapitel 3. Ein Feld, das Kapitel 3
   nicht führt, wird hier **nicht** erfunden; fehlt eines, steht ein Hinweis an
   der Regel und die Lücke in `PROGRESS.md`.

#### Stichtag und Prüfzeitraum

Jede Prüfung hat genau **einen Stichtag** (`evaluationDate`) oder genau **einen
Prüfzeitraum** (`evaluationPeriod`). Er ist nie „heute", sondern aus dem Vorgang
abgeleitet — sonst liefert dieselbe Prüfung am selben Vorgang morgen ein anderes
Ergebnis als heute.

| Prüfanlass | Stichtag bzw. Prüfzeitraum |
|---|---|
| Bedarfsanfrage `draft` → `submitted`, `submitted` → `approved` | Stichtag: Tag des Übergangs; Prüfzeitraum für P1-Vorschau: `startDate` bis `endDate` (bei leerem `endDate` nur `startDate`) |
| Bedarfsanfrage `approved` → `tendered`, Einladung → `invited` | Prüfzeitraum: Tag des Übergangs bis `offerDeadline` der Ausschreibung |
| Profilvorschlag `submitted` → `reviewed`, → `accepted` | Prüfzeitraum: `availableFrom` des Vorschlags bis `endDate` der Bedarfsanfrage (bei leerem `endDate`: bis `startDate`) |
| Einsatz → `planned` | Prüfzeitraum: `plannedStartDate` bis `plannedEndDate` (bei leerem `plannedEndDate`: nur `plannedStartDate`, mit Information nach 5.1) |
| Einsatz `planned` → `active` | Stichtag: `actualStartDate` |
| Einsatz `active` → `interrupted` | Stichtag: `interruptionFrom` |
| Einsatz `interrupted` → `active` | Stichtag: `interruptionTo` + 1 Tag (erster Wiederaufnahmetag) |
| Einsatz → `completed` / `terminatedEarly` | Stichtag: `actualEndDate` |
| Verlängerung `requested` → `approved` | Prüfzeitraum: bisheriges `plannedEndDate` + 1 Tag bis `newEndDate` |
| Verlängerung `approved` → `effective` | derselbe Prüfzeitraum, erneut am Tag der Wirksamkeit |
| Stundenjournal (alle Übergänge) | Prüfzeitraum: `periodFrom` bis `periodTo` des Journals |
| Abrechnungsaufstellung → `created` | Prüfzeitraum: frühester `periodFrom` bis spätester `periodTo` der zugrunde liegenden Journale |
| Lieferant `onboarding` / `blocked` / `inactive` → `active` | Stichtag: Tag des Übergangs |
| Nächtlicher Lauf (5.5) | Stichtag: Tag des Laufs |

**Zeitraumbezogene Stammdaten werden mit dem Stichtag gelesen**, nicht mit dem
aktuellen Datum: Tarifzuordnung, Vergleichsentgelt, Preisposition, AÜG-Erlaubnis
und Rollenzuweisung gelten in der Fassung, die am Stichtag gültig war
(`validFrom` / `validTo`, 3.0 Festlegung 2). Bei einem Prüfzeitraum muss die
Bedingung für **jeden Tag** des Zeitraums erfüllt sein, soweit die Regel nichts
anderes sagt.

#### Fristenarithmetik

| Festlegung | Regel |
|---|---|
| Einheit | **Kalendertage.** Keine Arbeitstage, keine Stunden, keine Umrechnung Monat → 30 Tage. Arbeitstage gibt es nur bei Prozessfristen (4.0), nicht bei AÜG-Fristen |
| Monatsfristen | nach §§ 187 Abs. 2, 188 Abs. 2 BGB: beginnt die Frist mit dem Tag `T`, endet eine Frist von `M` Monaten mit dem Vortag des Tages im `M`-ten Folgemonat, der dieselbe Tageszahl trägt wie `T`. Beispiel: Beginn 15.01., 18 Monate → Ende 14.07. des Folgejahres |
| Fehlender Tag im Zielmonat | letzter Tag des Zielmonats (§ 188 Abs. 3 BGB). Beispiel: Beginn 31.01., 1 Monat → Ende 28.02. bzw. 29.02. |
| Tagesgrenze | 00:00 Uhr, Zeitzone `Europe/Berlin`. Ein Zeitpunkt wird für Fristzwecke auf seinen Kalendertag abgebildet |
| Rundung | **keine.** Tageszahlen sind ganzzahlig, weil sie gezählt und nicht gerechnet werden. Rundung von Beträgen folgt 3.0 Festlegung 1 und 3.9 |
| Halb offene Zeiträume | `validTo` leer = unbefristet; `interruptionTo` leer = läuft noch; `plannedEndDate` leer = unbefristeter Bedarf (3.4) |
| Grenztage zählen mit | Ein Zeitraum `von`–`bis` umfasst **beide** Randtage. „Bis zum `maxDurationEndDate`" heißt: dieser Tag ist noch zulässig |

#### Die Überlassungskette

5.1 und 5.2 rechnen auf derselben Grundlage. Sie wird hier **einmal** definiert.

| Begriff | Bezeichner | Definition |
|---|---|---|
| Überlassungstag | `assignmentDay` | Ein Kalendertag, an dem **mindestens ein** Einsatz derselben Person bei demselben Kunden überlassen ist. Laufen an einem Tag zwei Einsätze, ist es **ein** Überlassungstag (Entscheidung zu Frage 19) |
| Tatsächlicher Überlassungstag | `realizedAssignmentDay` | Überlassungstag aus einem Einsatz in `active`, `interrupted`, `completed` oder `terminatedEarly`, begrenzt durch `actualStartDate` und `actualEndDate`; ist `actualEndDate` leer, bis zum Stichtag. Tage innerhalb einer dokumentierten Unterbrechung (3.7) sind **keine** Überlassungstage |
| Vorgesehener Überlassungstag | `plannedAssignmentDay` | Überlassungstag aus einem Einsatz in `planned` oder aus dem noch nicht erbrachten Teil eines laufenden Einsatzes, begrenzt durch `plannedStartDate` und `plannedEndDate` |
| Lückentag | `gapDay` | Kalendertag zwischen zwei Überlassungstagen derselben Kette, an dem keine Überlassung besteht |
| Überlassungskette | `assignmentChain` | Die Folge aller Überlassungstage **einer Personenidentität bei einem Kunden**, zwischen denen keine Lücke von mehr als drei Monaten liegt |
| Kettenbeginn | `chainStartDate` | Erster Überlassungstag der Kette |
| Angerechnete Dauer | `countedDurationDays` (3.7) | Zahl der **tatsächlichen** Überlassungstage der Kette bis zum Stichtag einschließlich |

**Bezugspunkt ist der Kunde**, nicht der Standort, nicht die Kostenstelle, nicht
der Lieferant (3.1: „zählen je Kunde"). Ein Lieferantenwechsel unterbricht die
Kette nicht; ein Standortwechsel innerhalb desselben Kunden auch nicht.

**Schlüssel ist die Personenidentität** (`workerIdentity`, 3.6), nicht der
Kandidatensatz eines Lieferanten. Eine nur **maschinell vorgeschlagene**, nicht
bestätigte Verknüpfung (`confirmedAt` leer) gehört **nicht** zur Kette
(Entscheidung zu Frage 18, 4.2).

**Bildung der Kette.** Alle Überlassungstage der Person bei diesem Kunden werden
chronologisch geordnet. Zwischen je zwei aufeinanderfolgenden Überlassungstagen
wird die Lücke bewertet (5.1.4). Bei einer Lücke von **mehr als drei Monaten**
wird geschnitten; die Kette beginnt neu. Maßgeblich ist die Kette, die den
Stichtag enthält oder ihm unmittelbar vorausgeht.

**Vorschau gegen Rückschau.** `countedDurationDays` zählt nur tatsächliche Tage.
Prüfungen, die in die Zukunft sehen — P1 bei → `planned`, bei der Verlängerung
und in der Vorschau an der Bedarfsanfrage — rechnen mit tatsächlichen **und**
vorgesehenen Tagen und kennzeichnen ihr Ergebnis als Vorschau.

#### Fehlende Daten: der Grundsatz

Fehlende Daten sind der **häufigste** Fall, nicht der Ausnahmefall. Deshalb
gilt durchgängig:

> **Eine fehlende Rechengrundlage wirkt wie ein Treffer, nicht wie ein
> Freibrief.** Was nicht geprüft werden kann, gilt als nicht erfüllt. Eine
> Prüfung, die wegen fehlender Daten kein Ergebnis bilden kann, liefert
> dasselbe Ergebnis wie eine Prüfung, die anspricht — nie „in Ordnung".

Daraus folgen vier Regeln:

1. **Kein stilles Durchlassen.** Es gibt keinen Zustand „Prüfung nicht
   durchgeführt". Jede Prüfung liefert eines der drei Ergebnisse aus 4.7.
2. **Der Grund wird mitgeführt.** Ein Ergebnis aus fehlenden Daten nennt das
   fehlende Datum mit Objekt und Feld, damit die zuständige Rolle weiß, was
   beizubringen ist. Das ist der Unterschied zwischen einer brauchbaren und
   einer ärgerlichen Sperre.
3. **Die Zuständigkeit folgt dem Datum.** Fehlt ein Nachweis des Lieferanten,
   geht die Meldung an `LA`/`LD`; fehlt das Vergleichsentgelt, an `KE`; fehlt
   eine Tarifzuordnung oder eine Personenidentität, an `MA` (2.4).
4. **Gesetzliche Regelgrenze statt Lücke.** Fehlt eine **Tarifzuordnung**, wird
   nicht „nicht geprüft", sondern mit der gesetzlichen Regelgrenze gerechnet
   (5.1.2, 5.2.2). Das ist der einzige Fall, in dem eine fehlende Angabe einen
   definierten Ersatzwert hat — weil das Gesetz ihn liefert.

#### Festwerte dieses Kapitels

Vorlauf- und Schwellenwerte sind **Regelwerk, keine Nutzerdaten** und keine
Tarifwerte: sie beschreiben, wie früh das System warnt, nicht was rechtlich
gilt. Sie werden deshalb hier festgelegt und nicht je Kunde konfiguriert (anders
als die Prozessfristen in 4.0). Eine Änderung ist eine Änderung dieses Kapitels.

| Schwelle | Bezeichner | Wert | Wirkung |
|---|---|---|---|
| Vorlauf Höchstüberlassungsdauer, Hinweis | `maxDurationNoticeDays` | 90 Tage vor `maxDurationEndDate` | Information an `MD` |
| Vorlauf Höchstüberlassungsdauer, Warnung | `maxDurationWarningDays` | 30 Tage vor `maxDurationEndDate` | Warnung; Eskalationsanlass „Warnschwelle Höchstüberlassungsdauer erreicht" (2.4) |
| Vorlauf Equal-Pay-Fälligkeit | `equalPayNoticeDays` | 60 Tage vor `equalPayDueDate` | Information an `MD` und `KE` |
| Vorlauf Equal-Pay-Fälligkeit, Warnung | `equalPayWarningDays` | 30 Tage vor `equalPayDueDate`, wenn `comparableWage` fehlt | Warnung; Eskalationsanlass „Equal-Pay-Frist erreicht, Vergleichsentgelt fehlt" (2.4) |
| Vorlauf Ablauf eines Nachweises | `documentExpiryNoticeDays` | je Nachweisart, Tabelle in 5.4.4 | Information, Warnung, Eskalation nach Stufen |
| Fälligkeitszeit des nächtlichen Laufs | `nightlyRunTime` | 03:00, Tabelle in 5.5.1 | ab dieser Uhrzeit ist der Lauf des Tages fällig |
| Zeitzone des nächtlichen Laufs | `nightlyRunTimeZone` | `Europe/Berlin`, Tabelle in 5.5.1 | in ihr werden Fälligkeitszeit und Stichtag gelesen |
| Warnschwelle ausgebliebener Läufe | `nightlyRunMissingWarningDays` | 3 Tage, Tabelle in 5.5.1 | ab hier Warnung statt Information, Eskalation an `MA` |
| Versuche je Zustellung | `deliveryAttemptLimit` | 3 Versuche, 3.14 | danach gilt die Zustellung als gescheitert |

#### Was dieses Kapitel nicht tut

- **Keine Lohnabrechnung und keine Entgeltprüfung.** Das System führt kein
  Entgelt des Leiharbeitnehmers (1.4, 3.0). Equal Pay wird über das Vorliegen
  des Vergleichsentgelts geprüft, nicht über einen Vergleich gezahlter Löhne
  (5.2.1, *offene Frage 28*).
- **Keine arbeitsrechtliche Folgenbehandlung.** Dass ein Verstoß nach
  §§ 9, 10 AÜG zur Unwirksamkeit des Arbeitsvertrags und zu einem
  Arbeitsverhältnis beim Entleiher führen kann, stellt das System **fest** und
  eskaliert es; es bildet weder die Festhaltenserklärung noch das entstehende
  Arbeitsverhältnis ab.
- **Keine Prüfung gegen Behördendaten.** Die AÜG-Erlaubnis wird gegen den vom
  Lieferanten eingestellten, vom Vendor Manager anerkannten Nachweis geprüft, nicht
  gegen ein Register (Frage 7: keine Registeranbindung im Prototyp).
- **Keine Statusmodelle.** Die Übergänge stehen in Kapitel 4. Die einzige
  Ausnahme ist der Nachweisfluss des Dokuments (5.4.3), den 4.0 ausdrücklich
  hierher verweist.
- **Keine Szenarien.** Die `.feature`-Dateien in `tests/aueg/` entstehen als
  eigener Schritt aus 4.7 und aus diesem Kapitel.

### 5.1 Höchstüberlassungsdauer

Bedient die Prüfungen **P1** (`maxDurationCheck`) und **P2**
(`interruptionResetCheck`).

#### 5.1.1 Die Regel in Worten

Derselbe Leiharbeitnehmer darf demselben Entleiher nicht länger als **18
aufeinander folgende Monate** überlassen werden (§ 1 Abs. 1b Satz 1 AÜG). Zeiten
**vorheriger** Überlassungen an denselben Entleiher sind vollständig
anzurechnen — auch die durch einen **anderen** Verleiher —, wenn zwischen den
Einsätzen jeweils **nicht mehr als drei Monate** liegen (Satz 2). Ein
Tarifvertrag der Einsatzbranche kann eine abweichende Dauer zulassen; für nicht
tarifgebundene Entleiher kann eine Betriebsvereinbarung auf Grundlage eines
solchen Tarifvertrags abweichen (Sätze 3 bis 6).

Die Grenze ist **personen- und entleiherbezogen**. Sie ist nicht
standortbezogen, nicht kostenstellenbezogen und nicht lieferantenbezogen — ein
Lieferantenwechsel verlängert sie nicht (5.0, Überlassungskette).

#### 5.1.2 Welche Grenze gilt

Die Grenze ist ein Monatswert `maxAssignmentDurationMonths`. Er wird **am
Stichtag** aus der Tarifzuordnung gelesen (3.3), in dieser Reihenfolge:

| Rang | Herkunft | Bedingung |
|---|---|---|
| 1 | `collectiveAgreementAssignment` mit `appliesToType = site` und `appliesToRef` = `assignment.siteRef`, gültig am Stichtag, `maxAssignmentDurationMonths` gesetzt | Abweichung für den konkreten Einsatzort; `documentRef` trägt die Rechtsgrundlage (Tarifauszug oder Betriebsvereinbarung, vgl. `site.worksCouncilAgreement` in 3.1) |
| 2 | dieselbe Zuordnung mit `appliesToType = customer` und `appliesToRef` = `assignment.customerRef` | Abweichung für den Entleiher insgesamt |
| 3 | **gesetzliche Regelgrenze: 18 Monate** | kein Eintrag vorhanden oder `maxAssignmentDurationMonths` leer |

**Die Verleiherseite ist hier irrelevant.** Eine Zuordnung mit
`appliesToType = supplier` wird für 5.1 **nicht** gelesen: die Öffnungsklausel
des § 1 Abs. 1b ist eine Regelung der **Einsatzbranche**. Der Verleihertarif
wirkt in 5.2, nicht hier.

**Zeitraum ohne Tarifzuordnung.** Deckt keine gültige Zuordnung den Stichtag ab,
gilt die Regelgrenze von 18 Monaten — nicht „keine Grenze" und nicht „Prüfung
entfällt" (5.0, Grundsatz 4). Das Ergebnis trägt zusätzlich eine Information,
dass mit der Regelgrenze gerechnet wurde, damit eine vergessene Zuordnung
auffällt und nicht als Entscheidung durchgeht.

**Wechselt der Wert innerhalb einer laufenden Kette** (Tarifrunde, neue
Betriebsvereinbarung, Standortwechsel), rechnet das System mit dem Wert, der am
**Stichtag der Prüfung** gilt. Eine Senkung wirkt damit nach vorn: liegt die neu
berechnete Grenze schon in der Vergangenheit, ist das Ergebnis eine **Warnung
mit Pflicht-Eskalation** an `MA` und `maxDurationEndDate` wird auf den Stichtag
gesetzt — die nächste Überlassung ist damit gesperrt, die vergangene wird
festgestellt, nicht rückwirkend untersagt (5.5.3). Ob diese Lesart rechtlich
trägt, ist ***offene Frage 27***.

#### 5.1.3 Berechnungsvorschrift

**Eingangsdaten**

| Nr. | Datum | Objekt und Feld |
|---|---|---|
| E1 | Personenidentität, bestätigt | `workerIdentity` mit gesetztem `confirmedAt`; `linkedCandidates` (3.6) |
| E2 | Kunde | `assignment.customerRef` (3.7) |
| E3 | Alle Einsätze derselben Person bei diesem Kunden | `assignment` mit übereinstimmendem `workerIdentityRef` und `customerRef`, Status `planned`, `active`, `interrupted`, `completed` oder `terminatedEarly` (3.7, 4.3) |
| E4 | Je Einsatz die Laufzeit | `actualStartDate` / `actualEndDate`, ersatzweise `plannedStartDate` / `plannedEndDate` (3.7) |
| E5 | Dokumentierte Unterbrechungen | `assignmentInterruption.interruptionFrom` / `.interruptionTo` (3.7) |
| E6 | Grenze in Monaten | `collectiveAgreementAssignment.maxAssignmentDurationMonths` nach der Rangfolge in 5.1.2, sonst 18 |
| E7 | Stichtag bzw. Prüfzeitraum | aus der Tabelle in 5.0 |

**Rechenschritte**

1. **Überlassungstage bilden.** Für jeden Einsatz aus E3 die Menge der
   Kalendertage von seinem wirksamen Beginn bis zu seinem wirksamen Ende
   (E4: tatsächliche Daten haben Vorrang vor geplanten). Tage innerhalb einer
   Unterbrechung aus E5 werden entfernt; bei leerem `interruptionTo` bis zum
   Stichtag. Die Mengen aller Einsätze werden **vereinigt** — ein Tag, an dem
   zwei Einsätze laufen, ist einmal enthalten (Entscheidung zu Frage 19).
2. **Kette schneiden.** Die Tage chronologisch ordnen. Für jedes Paar
   benachbarter Tage die Lücke nach 5.1.4 bewerten. Bei **Reset** schneiden. Die
   Kette, die den Stichtag enthält oder ihm unmittelbar vorausgeht, ist die
   maßgebliche; `chainStartDate` ist ihr erster Tag.
3. **Angerechnete Dauer zählen.** `countedDurationDays` = Zahl der
   **tatsächlichen** Überlassungstage der Kette bis zum Stichtag einschließlich.
   Vorgesehene Tage zählen hier **nicht** mit; sie gehen nur in die Vorschau
   (Schritt 6).
4. **Tagebudget bestimmen.** `maxDurationDays` = Zahl der Kalendertage im
   Zeitraum von `chainStartDate` bis zum Ende einer Frist von `E6` Monaten, die
   mit `chainStartDate` beginnt (5.0, Fristenarithmetik). Beispiel:
   `chainStartDate` = 15.01.2026, 18 Monate → Fristende 14.07.2027 →
   `maxDurationDays` = 546.
5. **Fristende ableiten.** `maxDurationEndDate` = der Kalendertag, auf den der
   `maxDurationDays`-te Überlassungstag der Kette fällt:
   - Restbudget `R` = `maxDurationDays` − `countedDurationDays`.
   - `R` ≤ 0: Das Budget ist ausgeschöpft. `maxDurationEndDate` ist der Tag, an
     dem der Budgettag erreicht wurde (rückwärts aus der Kette bestimmt).
   - `R` > 0: `maxDurationEndDate` = der `R`-te **vorgesehene** Überlassungstag
     nach dem Stichtag. Sind weniger als `R` vorgesehene Tage bekannt — etwa
     weil `plannedEndDate` leer ist —, wird ab dem letzten bekannten Tag
     kalendarisch fortgeschrieben: jeder Folgetag gilt als Überlassungstag.
   - Bei einer lückenlosen Kette ergibt das `chainStartDate` + `E6` Monate
     − 1 Tag. Lückentage verschieben das Fristende nach hinten, weil sie
     Kalenderzeit, aber kein Budget verbrauchen (*offene Frage 26*).
6. **Vorschau rechnen** (nur bei → `planned`, bei der Verlängerung und in der
   Vorschau an der Bedarfsanfrage): Schritte 1 bis 5 erneut, mit tatsächlichen
   **und** vorgesehenen Tagen bis zum Ende des Prüfzeitraums. Ergebnis ist der
   **letzte Tag des Prüfzeitraums im Vergleich zu `maxDurationEndDate`**.
7. **Ergebnis bilden.**
   - Letzter Tag des Prüfzeitraums ≤ `maxDurationEndDate` und Restbudget über
     den Schwellen aus 5.0 → **Information**.
   - Restbudget unterhalb `maxDurationNoticeDays` → **Information** mit Hinweis,
     unterhalb `maxDurationWarningDays` → **Warnung** mit Eskalation.
   - Letzter Tag des Prüfzeitraums > `maxDurationEndDate` → **Treffer**. Die
     Ergebnisart folgt der Zeile aus 4.7 (bestätigt in 5.5.5).

**Ergebnisfelder.** `assignment.countedDurationDays` und
`assignment.maxDurationEndDate` (3.7, beide *abgeleitet*) werden an **jedem**
Einsatz der Kette geführt, nicht nur am geprüften — sonst zeigt ein älterer
Einsatz einen überholten Stand. Das Prüfergebnis selbst steht als
`ruleCheckResult` am auslösenden Vorgang (3.7, bei der Verlängerung als Feld,
sonst als Audit-Eintrag mit `ruleRef`, 3.12).

#### 5.1.4 Unterbrechung und Zurücksetzen (P2)

Zwei Arten von Unterbrechung sind zu unterscheiden. **Beide** werden nach
derselben Drei-Monats-Regel bewertet.

**a) Lücke zwischen zwei Einsätzen.** Sie ergibt sich aus den Einsatzdaten und
braucht kein eigenes Objekt (3.7, Festlegung). `gapFrom` = wirksames Ende des
früheren Einsatzes + 1 Tag, `gapTo` = wirksamer Beginn des späteren Einsatzes
− 1 Tag.

**b) Dokumentierte Unterbrechung innerhalb eines Einsatzes**
(`assignmentInterruption`, 3.7). `gapFrom` = `interruptionFrom`, `gapTo` =
`interruptionTo`; ist `interruptionTo` leer, ist `gapTo` der Stichtag und das
Ergebnis **vorläufig**.

**Bewertung in einem Satz:** Reset tritt ein, wenn `gapTo` **nach** dem Tag
liegt, mit dem eine Frist von drei Monaten ab `gapFrom` endet.

```
dreiMonatsEnde = gapFrom + 3 Monate − 1 Tag      (§§ 187 Abs. 2, 188 Abs. 2 BGB)
countsAsReset  = gapTo > dreiMonatsEnde
```

| Beispiel | Rechnung | Ergebnis |
|---|---|---|
| Ende 31.03., Wiederaufnahme 01.07. | `gapFrom` = 01.04., `dreiMonatsEnde` = 30.06., `gapTo` = 30.06. | **exakt drei Monate → kein Reset.** Die Kette läuft weiter, die Vorzeiten sind vollständig anzurechnen |
| Ende 31.03., Wiederaufnahme 02.07. | `gapTo` = 01.07. > 30.06. | **Reset.** Neue Kette ab 02.07. |
| Ende 31.03., Wiederaufnahme 01.04. | `gapFrom` = 01.04., `gapTo` = 31.03. < `gapFrom` | **keine Lücke.** Durchgehende Überlassung |

Das Gesetz sagt „nicht mehr als drei Monate" — **exakt** drei Monate liegen
innerhalb der Anrechnung und setzen die Zählung **nicht** zurück. Das ist der
Grenzfall, der am häufigsten falsch gerechnet wird, und gehört in ein eigenes
Szenario.

`assignmentInterruption.countsAsReset` (3.7, *abgeleitet*) trägt das Ergebnis.
P2 ist die Prüfung, die es setzt: bei `active` → `interrupted` als
**Information** (die Unterbrechung wird erfasst, ihre Wirkung ist noch offen),
bei `interrupted` → `active` als **Information** über die eingetretene Wirkung,
mit anschließender Neuberechnung von P1 (Schritte 2 bis 5).

**Eine Unterbrechung verlängert die Überlassung nicht.** Sie verschiebt nur den
Kalendertag, an dem das Budget ausgeschöpft ist. Wer eine Unterbrechung
einlegt, um die Grenze zu umgehen, gewinnt bis zu drei Monate Kalenderzeit und
keinen einzigen Überlassungstag — das ist die beabsichtigte Wirkung der Regel
und keine Lücke in der Rechnung.

#### 5.1.5 Grenzfälle

| Grenzfall | Festlegung |
|---|---|
| **Tag genau auf der Grenze** | `maxDurationEndDate` ist der **letzte zulässige** Überlassungstag. Eine Überlassung an diesem Tag ist zulässig, am Folgetag nicht. Ein Prüfzeitraum, dessen letzter Tag gleich `maxDurationEndDate` ist, geht durch |
| **Unterbrechung exakt drei Monate** | **Kein** Reset (5.1.4). Die Kette läuft weiter, `countedDurationDays` wird fortgeschrieben, `maxDurationEndDate` verschiebt sich um die Lückentage nach hinten |
| **Lieferantenwechsel mitten im Einsatz** | Ein Einsatz gehört zu genau einem Lieferanten (3.7, `supplierRef` Pflicht). Ein Wechsel ist deshalb **keine Änderung** des Einsatzes, sondern `terminatedEarly` des alten und ein **neuer** Einsatz (4.3.1). Die Kette läuft über beide: § 1 Abs. 1b Satz 2 rechnet Zeiten „durch denselben oder einen anderen Verleiher" an. `countedDurationDays` wird fortgeschrieben, `chainStartDate` bleibt. Liegt zwischen beiden eine Lücke, gilt 5.1.4 |
| **Rückwirkende Korrektur** | Ändert sich ein `actualStartDate`, `actualEndDate` oder eine Unterbrechung nachträglich, werden Kette und abgeleitete Felder **aller** Einsätze der Kette neu gerechnet (5.5.3). Ein Übergang, der bei seiner Ausführung zulässig war, bleibt wirksam; wird dadurch eine Überschreitung in der Vergangenheit sichtbar, ist das Ergebnis eine **Warnung mit Pflicht-Eskalation** an `MA`, keine Sperre — es gibt nichts mehr zu sperren |
| **Fehlende Personenidentität** | Ohne bestätigte `workerIdentity` wird die Kette nur über den Kandidatensatz **eines** Lieferanten gebildet. `countedDurationDays` kann dadurch nur **zu niedrig** sein, nie zu hoch: ein Treffer bleibt deshalb ein Treffer, ein Nicht-Treffer trägt zusätzlich die Information „Zählgrundlage auf einen Lieferanten begrenzt". Am Einsatz tritt der Fall nicht auf — `workerIdentityRef` ist Pflicht ab `planned` (3.7); am Profilvorschlag (Q07) tritt er regelmäßig auf |
| **Unbestätigter maschineller Treffer** | Zählt **nicht** (3.6, 4.2). Bis zur Bestätigung ist der Kandidatensatz eine eigene Person. Das Ergebnis trägt die Information, dass ein unbestätigter Vorschlag vorliegt — adressiert an `MD`, nicht an den Lieferanten (2.3, Regel 4) |
| **Zeitraum ohne Tarifzuordnung** | Regelgrenze 18 Monate, mit Information (5.1.2) |
| **Grenze ändert sich in der Kette** | Wert am Stichtag; Senkung wirkt nach vorn (5.1.2, *offene Frage 27*) |
| **`plannedEndDate` leer** (unbefristeter Bedarf) | Zulässig (3.4). `maxDurationEndDate` wird trotzdem berechnet (Schritt 5, kalendarische Fortschreibung) und ist die faktische Obergrenze. P1 bei → `planned` ist dann **Information**, keine Sperre: überschritten ist noch nichts |
| **Gleichzeitige Einsätze** | Zulässig (3.7). Überlappende Tage zählen einmal (Schritt 1). Endet einer der beiden früher, läuft die Kette über den anderen weiter — ohne Lücke |
| **Einsatz, der nie begonnen hat** | `planned` → `terminatedEarly` ohne `actualStartDate` erzeugt **keinen** Überlassungstag. Die Kette bleibt unberührt |
| **Mehrere Kunden desselben Konzerns** | Jeder Kunde ist eine eigene Kette. § 1 Abs. 1b stellt auf den **Entleiher** ab, nicht auf den Konzern; die Konzernbetrachtung gehört zur Drehtürklausel (5.3.1) |

#### 5.1.6 Schwellen, Warnungen, Eskalation

| Zeitpunkt | Ergebnis | Adressat |
|---|---|---|
| Restbudget ≤ `maxDurationNoticeDays` (90 Tage) | Information | `MD` |
| Restbudget ≤ `maxDurationWarningDays` (30 Tage) | Warnung, Eskalationsanlass „Warnschwelle Höchstüberlassungsdauer erreicht" (2.4) | `MD` → `MA`, zusätzlich Information an `KB` |
| `maxDurationEndDate` erreicht, Einsatz noch `active` | Warnung mit Pflicht-Eskalation | `MD` → `MA`; Information an `KB` und `LD` |
| Übergang würde die Grenze überschreiten | Sperre nach 4.7 | auslösende Rolle, Protokolleintrag |

Die Schwellen werden im **nächtlichen Lauf** (5.5.1) geprüft, nicht nur bei
Statusübergängen — sonst bleibt ein laufender Einsatz ohne Verlängerungsantrag
bis zum Fristende unbemerkt. Der Lauf erzeugt **keinen** Statuswechsel (4.0,
Regel 4).

Die Information an den Lieferanten enthält **nur** den Fristenstand des eigenen
Einsatzes, nie die Einsatzhistorie bei anderen Lieferanten (2.3, Regel 4). Die
Information an den Kunden enthält den Fristenstand, nicht die Historie bei
anderen Kunden (2.3).

#### 5.1.7 Rechtsfolge bei Überschreitung

Eine Überschreitung führt nach § 9 Abs. 1 Nr. 1b AÜG zur Unwirksamkeit des
Arbeitsvertrags zwischen Verleiher und Leiharbeitnehmer; nach § 10 Abs. 1 AÜG
gilt dann ein Arbeitsverhältnis zum Entleiher als zustande gekommen, sofern der
Leiharbeitnehmer nicht am Arbeitsverhältnis mit dem Verleiher festhält. Hinzu
kommen Ordnungswidrigkeitsfolgen (§ 16 AÜG).

**Systemverhalten.** Das System verhindert die Überschreitung, soweit sie vor
ihr liegt (Sperre bei Q11, Q14, Q23, Q26, Q30), und **stellt sie fest**, wo sie
schon eingetreten ist (Warnung mit Pflicht-Eskalation an `MA`). Es bildet die
Festhaltenserklärung und das entstehende Arbeitsverhältnis beim Entleiher
**nicht** ab; das ist Rechtsanwendung außerhalb des Systems (1.4, 5.0). Der
Befund bleibt als Audit-Eintrag mit `ruleRef` dauerhaft erhalten (3.12).

#### 5.1.8 Was gilt, wenn Daten fehlen

| Fehlendes Datum | Verhalten |
|---|---|
| Keine bestätigte Personenidentität | Kette auf einen Lieferanten begrenzt, Ergebnis mit Vermerk (5.1.5). **Kein** Durchlassen ohne Vermerk |
| `actualStartDate` fehlt bei `active` | Widerspruch zu 4.3 (Vorbedingung des Übergangs). Die Prüfung rechnet mit `plannedStartDate` und liefert eine **Warnung** mit Hinweis auf das fehlende Feld |
| `actualEndDate` fehlt bei beendetem Einsatz | Dasselbe mit `plannedEndDate`; zusätzlich Warnung, weil `actualEndDate` die Grundlage von Abrechnung und Fristenlauf ist (4.3) |
| Unterbrechung ohne `interruptionTo` | `gapTo` = Stichtag, `countsAsReset` **vorläufig**; das Ergebnis trägt den Vermerk „vorläufig" und wird bei `interrupted` → `active` endgültig |
| Keine Tarifzuordnung am Stichtag | Regelgrenze 18 Monate + Information (5.1.2) |
| Keine Laufzeitdaten überhaupt (`plannedStartDate` fehlt) | Die Kette ist nicht bildbar. Ergebnis: **wie ein Treffer** (5.0, Grundsatz) — bei einem Übergang, dem 4.7 eine Sperre zuordnet, also Sperre. `plannedStartDate` ist in 3.7 Pflicht; der Fall ist ein Datenfehler, kein Betriebszustand |
| Widersprüchliche Daten (Ende vor Beginn) | Datenfehler. Ergebnis wie ein Treffer, mit Nennung der widersprüchlichen Felder |

#### 5.1.9 Bediente Prüfungen

| Prüfung | Zeilen in 4.7 | Ergebnisart (bestätigt in 5.5.5) |
|---|---|---|
| P1 Vorschau ohne Person | Q03 | Information |
| P1 am Profilvorschlag | Q07 (Warnschwelle), Q11 (Zusage) | Warnung / **Sperre** |
| P1 am Einsatz | Q14 (anlegen), Q23 (Start), Q26 (Wiederaufnahme), Q27 (Abschluss) | **Sperre** / **Sperre** / **Sperre** (geändert) / Information |
| P1 an der Verlängerung | Q28 (Vorschau), Q30 (Wirksamkeit) | Warnung / **Sperre** |
| P1 am Stundenjournal | Q33, Q35 | Warnung / Warnung (geändert) |
| P2 Unterbrechung | Q24, Q25 | Information / Information |

### 5.2 Equal Pay / Equal Treatment

Bedient die Prüfungen **P3** (`equalPayDeadlineCheck`), **P4**
(`comparableWageCheck`) und **P5** (`industryPremiumCheck`).

#### 5.2.1 Die Regel in Worten

Der Verleiher hat dem Leiharbeitnehmer für die Zeit der Überlassung die
**wesentlichen Arbeitsbedingungen einschließlich des Arbeitsentgelts** zu
gewähren, die im Betrieb des Entleihers für einen vergleichbaren Arbeitnehmer
gelten (Gleichstellungsgrundsatz, § 8 Abs. 1 AÜG). Ein **Tarifvertrag der
Zeitarbeitsbranche** kann hiervon abweichen (§ 8 Abs. 2 AÜG). Diese Abweichung
endet jedoch: nach **neun Monaten** Überlassung an denselben Entleiher gilt
Equal Pay zwingend (§ 8 Abs. 4 Satz 1 AÜG). Sieht ein
**Branchenzuschlagstarifvertrag** eine stufenweise Annäherung an das
Vergleichsentgelt vor, kann die Abweichung längstens bis zum **15. Monat**
fortbestehen (§ 8 Abs. 4 Satz 2 AÜG). Vorhergehende Überlassungszeiten an
denselben Entleiher werden angerechnet, wenn die Unterbrechung **nicht mehr als
drei Monate** beträgt (§ 8 Abs. 4 Satz 4 AÜG).

**Dieselbe Kette, andere Frist.** Die Anrechnungsregel des § 8 Abs. 4 Satz 4 ist
die des § 1 Abs. 1b Satz 2: drei Monate. 5.2 rechnet deshalb auf **derselben
Überlassungskette** wie 5.1 (5.0) und unterscheidet sich nur im Fristwert und im
Ergebnisfeld. Das ist keine Vereinfachung, sondern die Struktur des Gesetzes —
und sie hält die Szenarien konsistent.

**Grenze der Prüfbarkeit.** Das System führt **kein Entgelt des
Leiharbeitnehmers** (1.4, 3.0 Festlegung 4 und 5). Es kann deshalb nicht
feststellen, **ob** Equal Pay gezahlt wurde. Was es prüft, ist dreierlei: ob die
Fälligkeit erreicht ist (P3), ob das Vergleichsentgelt vorliegt und verwendbar
ist (P4) und ob ein Branchenzuschlagsschema zugeordnet ist (P5). Die Einhaltung
selbst bleibt Pflicht des Verleihers. Ob der Verleiher das tatsächliche Entgelt
melden soll, damit die Einhaltung prüfbar wird, ist ***offene Frage 28*** —
eine Frage mit erheblicher datenschutzrechtlicher Tragweite, die hier nicht
geraten wird.

#### 5.2.2 Welche Frist gilt

Die Frist ist ein Monatswert `equalPayDeadlineMonths`. Sie wird **am Stichtag**
aus der Tarifzuordnung der **Verleiherseite** gelesen (3.3) — anders als in 5.1,
wo die Einsatzbranche maßgeblich ist. Die Abweichung vom
Gleichstellungsgrundsatz ist eine Regelung des **Zeitarbeitstarifvertrags**;
ohne ihn gibt es keine Abweichung.

| Fall | Datenlage | Frist | Ergebnis von P3 |
|---|---|---|---|
| 1 | Keine gültige Zuordnung mit `appliesToType = supplier` am Stichtag (`supplier.supplierCollectiveAgreement` fehlt oder ist abgelaufen) | **0 Monate** — Equal Pay gilt ab dem **ersten** Überlassungstag (§ 8 Abs. 1 AÜG) | **Warnung**: `supplierCollectiveAgreement` ist ab `active` Pflicht (3.2); das Fehlen ist ein Datenfehler mit unmittelbarer Entgeltfolge |
| 2 | Zuordnung vorhanden, `equalPayDeadlineMonths` leer | **9 Monate** (gesetzliche Regelfrist, § 8 Abs. 4 Satz 1) | Information |
| 3 | Zuordnung vorhanden, `equalPayDeadlineMonths` ≤ 9 | der angegebene Wert | Information |
| 4 | `equalPayDeadlineMonths` > 9 **und** `industryPremiumScheme` gesetzt | der angegebene Wert, **höchstens 15** | Information; bei Begrenzung auf 15 zusätzlich Warnung |
| 5 | `equalPayDeadlineMonths` > 9, **kein** `industryPremiumScheme` | **9 Monate** — der angegebene Wert ist nicht verwendbar: die Verlängerung über neun Monate setzt die stufenweise Annäherung voraus (§ 8 Abs. 4 Satz 2) | **Warnung** mit Nennung der unzulässigen Konfiguration, Adressat `MA` |
| 6 | `equalPayDeadlineMonths` > 15 | **15 Monate** (gesetzliche Obergrenze) | **gegenstandslos (02.12.2026):** Das Gutschriftverfahren setzt voraus, dass der Vendor Manager Stunden beim Lieferanten **einkauft**. Das tut er nicht — der Verleiher rechnet selbst mit dem Entleiher ab, der Vendor Manager erhält eine Gebühr (1.2). Es gibt keine Lieferantenseite und damit kein Verfahren zu wählen. |

Die Werte 9 und 15 sind **gesetzliche** Werte und stehen deshalb in diesem
Kapitel; die Stufenfolge eines konkreten Branchenzuschlagstarifs steht als
Konfiguration am `industryPremiumScheme` (3.3) und nirgends hier.

**Wechselt der Wert innerhalb einer laufenden Kette** — insbesondere beim
**Lieferantenwechsel**, weil die Frist vom Verleihertarif kommt —, gilt der Wert
am Stichtag. Rückt `equalPayDueDate` dadurch in die Vergangenheit und ist
`comparableWage` nicht gesetzt, ist das Ergebnis eine **Warnung mit
Pflicht-Eskalation** an `MA` und `KE`, keine rückwirkende Sperre (5.5.3). Auch
dies ist Gegenstand von ***offener Frage 27***.

#### 5.2.3 Berechnungsvorschrift: Equal-Pay-Fälligkeit (P3)

**Eingangsdaten.** E1 bis E5 und E7 wie in 5.1.3, zusätzlich:

| Nr. | Datum | Objekt und Feld |
|---|---|---|
| E8 | Frist in Monaten | `collectiveAgreementAssignment.equalPayDeadlineMonths` nach 5.2.2 |
| E9 | Zuschlagsschema | `collectiveAgreementAssignment.industryPremiumScheme` (3.3) |

**Rechenschritte**

1. **Kette bilden** — Schritte 1 und 2 aus 5.1.3, unverändert. `chainStartDate`
   ist derselbe Tag wie dort.
2. **Fristbudget bestimmen.** `equalPayDeadlineDays` = Zahl der Kalendertage im
   Zeitraum von `chainStartDate` bis zum Ende einer Frist von `E8` Monaten ab
   `chainStartDate`. Bei `E8` = 0 ist das Budget 0.
3. **Fälligkeit ableiten.** `equalPayDueDate` = der
   (`equalPayDeadlineDays` + 1)-te Überlassungstag der Kette — der **erste Tag,
   für den Equal Pay geschuldet ist**. Fortschreibung über das Bekannte hinaus
   wie in 5.1.3, Schritt 5. Bei `E8` = 0 ist `equalPayDueDate` =
   `chainStartDate`.
   - Lückenlose Kette, 9 Monate, `chainStartDate` = 15.01.2026:
     `equalPayDeadlineDays` = 273 (15.01. bis 14.10.), `equalPayDueDate` =
     15.10.2026.
   - Lückentage verschieben die Fälligkeit nach hinten, aus demselben Grund wie
     in 5.1 (*offene Frage 26*).
4. **Ergebnis bilden.**
   - Prüfzeitraum endet vor `equalPayDueDate` → **Information**.
   - `equalPayDueDate` fällt in den Prüfzeitraum und `comparableWage` ist
     gesetzt → **Information**.
   - `equalPayDueDate` fällt in den Prüfzeitraum und `comparableWage` fehlt →
     **Warnung**; die Ergebnisart je Übergang steht in 4.7.
   - `equalPayDueDate` liegt vor dem Prüfzeitraum (Fälligkeit längst erreicht)
     und `comparableWage` fehlt → **Warnung mit Eskalation**; am Übergang
     `inApproval` → `approved` des Stundenjournals greift P4 als **Sperre**
     (Q36).

**Ergebnisfeld.** `assignment.equalPayDueDate` (3.7, *abgeleitet*), an jedem
Einsatz der Kette fortgeschrieben. `assignment.comparableWage` ist **Pflicht ab
`equalPayDueDate`** (3.7) — dieses Kapitel liefert damit das Datum, ab dem die
Pflicht greift.

#### 5.2.4 Berechnungsvorschrift: Vergleichsentgelt (P4)

**Eingangsdaten**

| Nr. | Datum | Objekt und Feld |
|---|---|---|
| E10 | Vergleichsentgelt des Standorts | `comparableWageEntry` mit `siteRef` = `assignment.siteRef`, `activityKey` = `assignment.activityDescription`, gültig am Stichtag (3.3) |
| E11 | Herkunft der Angabe | `comparableWageEntry.wageSource` (3.3) |
| E12 | Wert am Einsatz | `assignment.comparableWage` (3.7) |
| E13 | Fälligkeit | `assignment.equalPayDueDate` aus 5.2.3 |

**Rechenschritte**

1. **Eintrag suchen.** Genau ein `comparableWageEntry` je Standort, Tätigkeit
   und Zeitraum ist gültig (3.3). Die Tätigkeit wird in **derselben Fassung**
   verglichen wie in 3.4 und 3.7 (`activityKey` ↔ `activityDescription`, 3.3).
2. **Verwendbarkeit prüfen.**
   - Kein Eintrag gefunden → **nicht verwendbar**.
   - Mehr als ein gültiger Eintrag → Datenfehler, der die Eindeutigkeit aus 3.3
     verletzt. Behandlung **wie „kein Eintrag"**, mit Nennung der
     konkurrierenden Einträge. Es wird **nicht** einer ausgewählt.
   - `wageSource = estimate` → der Eintrag ist **verwendbar, aber kein
     Nachweis** (3.3). Ergebnis: **Warnung**, auch dort, wo das Fehlen eine
     Sperre wäre. Eine Schätzung lässt den Übergang zu und bleibt sichtbar,
     statt ihn zu blockieren — die Entscheidung dazu steht in 3.3 und wird hier
     nur ausgerechnet.
   - `wageSource` ∈ {`collectiveAgreement`, `companyAgreement`,
     `individualContract`} → **Nachweis**.
3. **Wert am Einsatz prüfen.**
   - Stichtag vor `equalPayDueDate` und `comparableWage` leer → **Information**
     (noch nicht Pflicht).
   - Stichtag ab `equalPayDueDate` und `comparableWage` leer → **Treffer**;
     Ergebnisart je Übergang nach 4.7 (Q18 Warnung, Q36 und Q48 Sperre).
   - `comparableWage` gesetzt und gleich dem Standorteintrag → **Information**.
   - `comparableWage` **niedriger** als der Standorteintrag → **Warnung** mit
     Eskalation an `KE`; die Abweichung ist nach 3.7 nur mit Begründung
     zulässig und wird protokolliert. Eine Abweichung nach unten verkleinert
     das geschuldete Entgelt und ist deshalb nie eine stille Änderung.
   - `comparableWage` **höher** als der Standorteintrag → **Information**.
     Mehr als das Vergleichsentgelt zu gewähren ist zulässig.
4. **Sichtbarkeit beachten.** Der Lieferant erhält den Wert für den konkreten
   Einsatz (`comparableWage`, 3.7), **nie** den Katalog des Standorts (3.3).
   Eine Warnung an `LD` nennt deshalb den Einsatzwert und nicht den
   Standorteintrag.

#### 5.2.5 Berechnungsvorschrift: Branchenzuschlag (P5)

**Eingangsdaten.** E9 (`industryPremiumScheme` der Verleiherzuordnung),
`customer.industrySector` bzw. die Tarifzuordnung des Standorts (3.1),
`countedDurationDays` der Kette aus 5.1.3.

**Rechenschritte**

1. **Schema bestimmen.** `industryPremiumScheme` aus der am Stichtag gültigen
   Zuordnung der Verleiherseite. Fehlt es, ist kein Branchenzuschlag anwendbar →
   **Information** (Q19) bzw. **Information** an der Aufstellung (Q40).
2. **Einsatzbranche bestimmen.** Aus der Tarifzuordnung des Standorts
   (`appliesToType = site`), ersatzweise `customer.industrySector` (3.1). Fehlt
   beides, ist die Stufe nicht bestimmbar → **Warnung** mit Nennung des
   fehlenden Feldes.
3. **Stufe bestimmen.** Die Stufenfolge ist **Konfiguration** am Schema und wird
   hier nicht ausgeschrieben. Eingangsgröße ist die Zahl der Überlassungstage
   der **Kette** nach 5.1.3 — mit derselben Anrechnungs- und Reset-Regel. Das
   Ergebnis ist die Stufe, nicht der Betrag.
4. **Plausibilität an der Aufstellung.** Bei → `created` (Q40) wird geprüft, ob die
   abgerechneten Zuschlagsarten (`billingStatementItem.premiumTypeRef`, 3.9) zur
   ermittelten Stufe passen. Das System prüft die **Zuordnung**, nicht die Höhe:
   die Höhe steht in der Preisposition (3.3) und ist kaufmännisch vereinbart.
   Abweichung → **Information** mit Nennung der betroffenen Positionen.

**Keine Zahl aus einem Tarifvertrag.** P5 nennt keine Prozentsätze, keine
Stufengrenzen und keine Branchenzuordnung. Sie alle sind Konfiguration (3.3,
Entscheidung zu Frage 3).

#### 5.2.6 Grenzfälle

| Grenzfall | Festlegung |
|---|---|
| **Tag genau auf der Grenze** | `equalPayDueDate` ist der **erste** Tag mit Equal-Pay-Pflicht, nicht der letzte ohne. Ein Stundenjournal, dessen Zeitraum an diesem Tag beginnt, braucht `comparableWage` |
| **Unterbrechung exakt drei Monate** | **Kein** Reset (§ 8 Abs. 4 Satz 4: „mehr als drei Monate"), identisch zu 5.1.4. Die Vorzeiten werden angerechnet, `equalPayDueDate` verschiebt sich um die Lückentage nach hinten |
| **Unterbrechung über drei Monate** | Reset. Die Frist beginnt mit dem neuen `chainStartDate` neu — und zwar auch dann, wenn Equal Pay vor der Unterbrechung schon fällig war |
| **Lieferantenwechsel mitten im Einsatz** | Die **Kette** läuft weiter (entleiherbezogen), die **Frist** kann sich ändern, weil sie vom Verleihertarif kommt (5.2.2). Rückt die Fälligkeit dadurch in die Vergangenheit: Warnung mit Eskalation, keine rückwirkende Sperre. Hat der neue Verleiher keinen Tarif, gilt Fall 1 — Equal Pay ab dem ersten Tag des **neuen** Einsatzes |
| **Rückwirkende Korrektur** | Neuberechnung von `equalPayDueDate` an allen Einsätzen der Kette. Genehmigte Stundenjournale und freigegebene Aufstellungen werden **nicht** entwertet; Korrekturen laufen über Korrekturfassung (4.4) und Storno mit Nachaufstellung (4.5). Wird Equal Pay dadurch für einen abgerechneten Zeitraum rückwirkend fällig, ist das Ergebnis eine Warnung mit Pflicht-Eskalation an `MA` und `KE` |
| **Fehlende Personenidentität** | Kette auf einen Lieferanten begrenzt. Die Fälligkeit kann dadurch nur **zu spät** berechnet werden, nie zu früh — das Ergebnis trägt den Vermerk „Zählgrundlage auf einen Lieferanten begrenzt" und ist bei fehlendem `comparableWage` mindestens eine Warnung |
| **Unbestätigter maschineller Treffer** | Zählt nicht (3.6) |
| **Zeitraum ohne Tarifzuordnung** | Fall 1 in 5.2.2: **keine** Abweichung vom Gleichstellungsgrundsatz, Equal Pay ab dem ersten Überlassungstag. Das ist die strengste Folge einer fehlenden Angabe in diesem Kapitel — und die rechtlich einzig mögliche, weil die Abweichung den Tarifvertrag voraussetzt |
| **Tätigkeit ohne Vergleichsentgelt-Eintrag** | P4 nicht verwendbar (5.2.4, Schritt 2). Der Entleiher pflegt den Eintrag (3.3); die Meldung geht an `KE` |
| **Tätigkeit am Einsatz weicht von der Anfrage ab** | Maßgeblich ist `assignment.activityDescription` (3.7), nicht die der Bedarfsanfrage. Eine Änderung der Tätigkeit am Einsatz kann einen anderen Vergleichsentgelt-Eintrag treffen und löst die Neuberechnung von P4 aus |
| **`wageSource = estimate`** | Verwendbar, aber kein Nachweis: Warnung statt Sperre (3.3, 5.2.4) |
| **Standortwechsel innerhalb desselben Kunden** | Die Kette läuft weiter (entleiherbezogen), der Vergleichsentgelt-Eintrag wechselt mit dem Standort. Fehlt er am neuen Standort, greift P4 |

#### 5.2.7 Was gilt, wenn Daten fehlen

| Fehlendes Datum | Verhalten |
|---|---|
| Keine Verleiher-Tarifzuordnung | Equal Pay ab dem ersten Überlassungstag, Warnung an `MA` (5.2.2, Fall 1). **Nicht** 9 Monate — die Frist setzt den Tarifvertrag voraus |
| `equalPayDeadlineMonths` leer | Regelfrist 9 Monate, Information |
| `industryPremiumScheme` fehlt bei Frist > 9 | Frist auf 9 begrenzt, Warnung (Fall 5) |
| Kein `comparableWageEntry` | P4 nicht verwendbar; Ergebnisart je Übergang (Q18 Warnung, Q36 Sperre, Q48 Sperre), Meldung an `KE` mit Standort und Tätigkeit |
| `comparableWage` am Einsatz leer nach Fälligkeit | Treffer nach 5.2.4, Schritt 3 |
| `industrySector` und Standort-Tarifzuordnung fehlen | Stufe nicht bestimmbar, P5 **Warnung** statt Information — die Stufe wirkt auf das geschuldete Entgelt |
| Kein `activityDescription` am Einsatz | Verstoß gegen 3.7 (Pflichtfeld) und gegen die Konkretisierungspflicht (5.3.3). P4 nicht ausführbar → wie ein Treffer; zusätzlich greift P8 |

#### 5.2.8 Bediente Prüfungen

| Prüfung | Zeilen in 4.7 | Ergebnisart (bestätigt in 5.5.5) |
|---|---|---|
| P3 Equal-Pay-Frist | Q29 (Verlängerung, Vorschau), Q34 (Stundenjournal), Q27 (Abschluss) | Warnung / Warnung / Information |
| P4 Vergleichsentgelt | Q18 (Einsatz anlegen), Q32 (Verlängerung), Q36 (Journalgenehmigung), Q39 (Aufstellung), Q48 (Einsatzstart, neu) | Warnung / Warnung / **Sperre** / Warnung / **Sperre** |
| P5 Branchenzuschlag | Q19 (Einsatz anlegen), Q40 (Aufstellung) | Information / Information |

### 5.3 Drehtürklausel, Arbeitskampf, Kennzeichnung

Bedient die Prüfungen **P6** (`revolvingDoorCheck`), **P7**
(`industrialActionCheck`), **P8** (`concretizationCheck`) und **P11**
(`employmentRelationshipCheck`).

#### 5.3.1 Drehtürklausel (P6)

**Die Regel in Worten.** Die tarifliche Abweichung vom
Gleichstellungsgrundsatz (§ 8 Abs. 2 AÜG) gilt **nicht** für einen
Leiharbeitnehmer, der in den letzten **sechs Monaten** vor der Überlassung aus
einem Arbeitsverhältnis beim **Entleiher** oder bei einem Arbeitgeber
**desselben Konzerns** (§ 18 AktG) ausgeschieden ist (§ 8 Abs. 3 AÜG).

**Die Rechtsfolge ist Equal Pay, nicht ein Einsatzverbot.** Das ist der
wichtigste Punkt dieser Regel und der Grund, aus dem 5.5.5 die Ergebnisarten der
Zeilen Q12 und Q15 ändert. § 8 Abs. 3 untersagt die Überlassung **nicht** — er
nimmt dem Verleiher die Möglichkeit, tariflich nach unten abzuweichen. Wer die
Drehtür als Sperre modelliert, verhindert einen zulässigen Einsatz und
verschweigt gleichzeitig die Entgeltfolge, auf die es ankommt.

**Herkunft und Form der Angabe** (3.6 verweist diese Festlegung ausdrücklich
hierher): Grundlage ist die **Erklärung des Kandidaten**, die der Verleiher
einholt und in `candidate.previousEmploymentDeclaration` (3.6) festhält. Der
Inhalt ist abschließend:

1. Bestand in den letzten sechs Monaten vor dem vorgesehenen
   Überlassungsbeginn ein Arbeitsverhältnis beim Entleiher oder bei einem
   Unternehmen desselben Konzerns — ja oder nein?
2. Wenn ja: **Ende** dieses Arbeitsverhältnisses (Datum) und der Arbeitgeber,
   bezogen auf den Entleiher oder dessen Konzern.
3. Datum der Erklärung und die Person, die sie abgegeben hat.

Das Feld bleibt in 3.6 **optional**; erforderlich wird es durch diese Regel
vor dem Übergang des Einsatzes nach `planned` (unten).

**Keine Gegenprüfung beim Entleiher.** Der Entleiher kennt seine ehemaligen
Beschäftigten, das VMS nicht — es führt keine Stammbelegschaft. Ein Abgleich
gegen Personaldaten des Entleihers ist im Prototyp **nicht** vorgesehen; er wäre
eine eigene fachliche und datenschutzrechtliche Entscheidung. Die Verantwortung
für die Richtigkeit der Erklärung liegt beim Verleiher.

**Berechnungsvorschrift**

| Nr. | Eingangsdatum | Objekt und Feld |
|---|---|---|
| E14 | Erklärung zur Vorbeschäftigung | `candidate.previousEmploymentDeclaration` (3.6) |
| E15 | Entleiher | `assignment.customerRef` bzw. `demandRequest.customerRef` |
| E16 | Konzernzugehörigkeit des Entleihers | `customer.corporateGroup` (3.1) |
| E17 | Vorgesehener Überlassungsbeginn | `assignment.plannedStartDate`, am Profilvorschlag `candidateSubmission.availableFrom` |

1. **Stichtag bestimmen:** der vorgesehene erste Überlassungstag (E17).
2. **Rückschaufenster bestimmen:** die sechs Monate vor dem Stichtag, also
   `fensterVon` = Stichtag − 6 Monate (§§ 187 Abs. 2, 188 Abs. 2 BGB) bis
   `fensterBis` = Stichtag − 1 Tag.
3. **Erklärung auswerten:**
   - Erklärung fehlt → **nicht prüfbar** (siehe „Wenn Daten fehlen" unten).
   - Erklärung „nein" → **kein Treffer**, Information.
   - Erklärung „ja" mit Ende **innerhalb** des Fensters → **Treffer**.
   - Erklärung „ja" mit Ende **vor** `fensterVon` → kein Treffer, Information
     mit Nennung des Austrittsdatums (die Angabe bleibt sichtbar, weil eine
     Verschiebung des Starttermins sie wieder in das Fenster holen kann).
   - Erklärung „ja" ohne Datum → **nicht prüfbar**.
4. **Konzernbezug prüfen:** Der Treffer gilt auch, wenn der frühere Arbeitgeber
   nicht der Entleiher selbst, sondern ein Unternehmen desselben Konzerns war
   (E16). Ist `corporateGroup` beim Kunden leer, wird nur der Entleiher selbst
   geprüft; das Ergebnis trägt dann die Information, dass die
   Konzernbetrachtung nicht möglich war.
5. **Rechtsfolge setzen:** Bei einem Treffer ist `equalPayDeadlineMonths` für
   diese Überlassung **nicht anwendbar**. 5.2.3 rechnet mit `E8` = 0:
   `equalPayDueDate` = `chainStartDate`, Equal Pay also **ab dem ersten
   Überlassungstag**. Das Ergebnis von P6 ist eine **Warnung** mit Nennung
   dieser Folge, adressiert an `MD` und `LD`; `comparableWage` ist damit ab dem
   ersten Tag Pflicht (3.7), und P4 greift entsprechend.

**Grenzfälle**

| Grenzfall | Festlegung |
|---|---|
| **Tag genau auf der Grenze** | Ende des früheren Arbeitsverhältnisses exakt am Tag `fensterVon` → **Treffer** (der Tag liegt im Fenster). Ende am Tag davor → kein Treffer |
| **Starttermin verschiebt sich** | Das Fenster hängt am Überlassungsbeginn. Verschiebt sich `plannedStartDate` nach hinten, kann ein Treffer entfallen; P6 wird bei jedem betroffenen Übergang neu gerechnet und das Ergebnis am Vorgang ersetzt, nicht ergänzt |
| **Lieferantenwechsel mitten im Einsatz** | Der neue Einsatz hat einen neuen Überlassungsbeginn und damit ein neues Fenster. Die Erklärung ist für den **neuen** Kandidatensatz beim neuen Verleiher erneut einzuholen — sie ist eine Angabe des Kandidaten gegenüber **seinem** Arbeitgeber, nicht eine Eigenschaft der Person im System |
| **Rückwirkende Korrektur** | Wird das Austrittsdatum nachträglich korrigiert und greift die Drehtür dadurch, rückt `equalPayDueDate` auf `chainStartDate`. Folge: Warnung mit Pflicht-Eskalation an `MA` und `KE`, keine Sperre und keine Entwertung abgerechneter Zeiten (5.5.3) |
| **Fehlende oder unbestätigte Personenidentität** | Ohne Belang: P6 beruht auf der **Erklärung des Kandidaten**, nicht auf der Einsatzhistorie. Die Personenidentität hilft nur, eine bereits vorliegende Erklärung eines anderen Kandidatensatzes derselben Person zu finden — sie ersetzt sie nicht |
| **Zeitraum ohne Tarifzuordnung** | Dann gilt ohnehin Equal Pay ab dem ersten Tag (5.2.2, Fall 1). P6 läuft trotzdem und liefert Information, damit der Grund dokumentiert ist |
| **Konzern ohne gepflegte Zugehörigkeit** | `corporateGroup` leer → nur der Entleiher selbst wird geprüft, mit Information an `MA` (Schritt 4) |

**Wenn Daten fehlen.** Fehlt die Erklärung oder ist sie unvollständig, ist P6
**nicht prüfbar**. Dann gilt:

- Am Profilvorschlag `submitted` → `reviewed` (Q08): **Warnung** mit Nennung des
  fehlenden Feldes, Adressat `LD` über `MD`.
- Am Profilvorschlag → `accepted` (Q12) und am Einsatz → `planned` (Q15):
  **Sperre**. Der Grund ist nicht die Drehtür, sondern die fehlende
  Tatsachengrundlage: eine Erklärung ist vom Verleiher in Stunden zu beschaffen,
  während die Entgeltfolge für die gesamte Überlassung gilt. Die Sperre hat
  damit einen offenen, zumutbaren Weg — das ist das Kriterium aus 5.5.2.
- `equalPayDueDate` wird **nicht** vorgezogen, solange die Erklärung fehlt. Eine
  Entgeltfolge ohne Tatsachengrundlage zu setzen wäre eine Annahme, und
  Annahmen trifft dieses Kapitel nicht.

#### 5.3.2 Einsatzverbot bei Arbeitskampf (P7)

**Die Regel in Worten.** Der Entleiher darf Leiharbeitnehmer nicht tätig werden
lassen, wenn sein Betrieb **unmittelbar von einem Arbeitskampf betroffen** ist
(§ 11 Abs. 5 Satz 1 AÜG). Das gilt nicht, wenn der Entleiher sicherstellt, dass
der Leiharbeitnehmer **keine Tätigkeiten übernimmt**, die bisher von
Arbeitskampfbetroffenen ausgeübt wurden (Satz 2). Der Leiharbeitnehmer ist
nicht verpflichtet, in einem betroffenen Betrieb tätig zu werden (Satz 3).

**Erforderliche Angaben.** Die Prüfung braucht drei Dinge:

| Angabe | Inhalt | Herkunft |
|---|---|---|
| Arbeitskampfanzeige | Standort, Von-Datum, Bis-Datum (offen zulässig), betroffene Bereiche oder Tätigkeiten | Meldung des Entleihers (`KE` oder `KB`) |
| Zusicherung nach § 11 Abs. 5 Satz 2 | Erklärung des Entleihers, dass der Leiharbeitnehmer keine Tätigkeiten der Arbeitskampfbetroffenen übernimmt, mit Datum und erklärender Person | Erklärung des Entleihers, je Einsatz |
| Betroffenheit des Einsatzes | Vergleich von `assignment.siteRef` und `activityDescription` mit der Anzeige | abgeleitet |

> **Lücke in Kapitel 3.** Für die Arbeitskampfanzeige führt **3.1 heute kein
> Feld** am Standort, und für die Zusicherung gibt es kein Objekt. 4.7 setzt sie
> in Q05 und Q22 aber voraus. Dieses Kapitel **erfindet das Feld nicht** (5.0,
> Lesart 4): es beschreibt, welche Angaben die Regel braucht, und benennt die
> Lücke. Behelfsweise sind Anzeige und Zusicherung als `document` mit
> `documentCategory = other` am Standort bzw. am Einsatz zu hinterlegen (3.10) —
> damit ist die Regel prüfbar, aber nicht auswertbar. Die saubere Lösung ist
> ein Feldsatz am Standort und eine Erklärung am Einsatz; sie gehört nach 3.1
> bzw. 3.7. Wer die Zusicherung abgeben darf, ist ***offene Frage 30***.

**Berechnungsvorschrift**

1. **Stichtag bzw. Prüfzeitraum** nach 5.0. Bei → `tendered` ist es der Zeitraum
   bis `offerDeadline`, bei `planned` → `active` der `actualStartDate`, im
   nächtlichen Lauf der Tag des Laufs.
2. **Anzeige suchen:** Liegt für `assignment.siteRef` (bzw.
   `demandRequest.siteRef`) eine Arbeitskampfanzeige vor, deren Zeitraum den
   Stichtag bzw. einen Tag des Prüfzeitraums enthält?
   - Nein → **kein Treffer**, Information.
   - Ja → weiter.
3. **Zusicherung prüfen:** Liegt für diesen Einsatz eine Zusicherung nach § 11
   Abs. 5 Satz 2 vor, die den Stichtag abdeckt?
   - Ja → **Warnung** statt Treffer. Der Einsatz ist zulässig, der Sachverhalt
     bleibt sichtbar und wird eskaliert, solange der Arbeitskampf läuft.
   - Nein → **Treffer**.
4. **Ergebnisart** je Übergang nach 4.7: Q05 Warnung (ausschreiben), Q22 Sperre
   (Einsatzstart).

**Laufender Einsatz während eines Arbeitskampfs.** Beginnt ein Arbeitskampf,
während ein Einsatz `active` ist, erzeugt der nächtliche Lauf (5.5.1, Zeile N4)
eine **Warnung mit Pflicht-Eskalation** an `MD` und `MA` und schlägt die
Unterbrechung vor. Das System unterbricht **nicht** selbst: ein
Systemstatuswechsel am laufenden Einsatz hätte arbeits- und vertragsrechtliche
Folgen, und 4.0 Regel 4 lässt zeitgesteuerte Übergänge nur dort zu, wo sie
entziehen. Der Übergang `active` → `interrupted` liegt in 4.3.1 bereit und wird
von `MD` ausgelöst.

**Grenzfälle**

| Grenzfall | Festlegung |
|---|---|
| **Tag genau auf der Grenze** | Der erste und der letzte Tag der Anzeige sind betroffen. Ein Einsatzstart am Tag nach dem Ende der Anzeige ist zulässig |
| **Anzeige ohne Bis-Datum** | Zulässig (der Arbeitskampf läuft). Der Prüfzeitraum ist dann bis auf Weiteres betroffen; das Ende ist vom Entleiher nachzutragen. Der nächtliche Lauf erinnert nach `maxDurationNoticeDays`-Logik nicht — stattdessen wird die offene Anzeige täglich als Warnung geführt, solange ein betroffener Einsatz besteht |
| **Nur ein Teil des Betriebs betroffen** | Die Anzeige nennt Bereiche oder Tätigkeiten. Deckt sie die `activityDescription` des Einsatzes nicht ab, ist das Ergebnis eine **Warnung** statt eines Treffers — die Beurteilung „unmittelbar betroffen" ist eine Entscheidung des Entleihers, nicht eine Textvergleichsoperation des Systems |
| **Lieferantenwechsel mitten im Einsatz** | Ohne Belang: P7 ist standort- und entleiherbezogen, nicht lieferantenbezogen. Der neue Einsatz wird am Einsatzstart erneut geprüft |
| **Rückwirkende Anzeige** | Wird ein Arbeitskampf nachträglich für einen vergangenen Zeitraum angezeigt, in dem ein Einsatz lief, ist das Ergebnis eine **Warnung mit Pflicht-Eskalation** an `MA`. Eine Sperre greift nicht mehr; genehmigte Zeiten werden nicht entwertet (5.5.3) |
| **Fehlende Angaben** | Ohne Anzeige **kein** Treffer. Das ist die **einzige** Ausnahme vom Grundsatz aus 5.0, und sie ist notwendig: eine fehlende Anzeige bedeutet im Regelfall, dass kein Arbeitskampf läuft, und der Grundsatz würde jeden Einsatzstart sperren. Der Preis ist, dass die Regel nur so gut ist wie die Meldedisziplin des Entleihers — das ist in 5.5.1 als Grenze festgehalten und gehört in den Organisationsvertrag mit dem Kunden, nicht in die Rechenvorschrift |

#### 5.3.3 Kennzeichnungs- und Konkretisierungspflicht (P8)

**Die Regel in Worten.** Verleiher und Entleiher haben die Überlassung **vor
Beginn** der Überlassung in ihrem Vertrag ausdrücklich als
Arbeitnehmerüberlassung zu **bezeichnen** (Kennzeichnung) und die Person des
Leiharbeitnehmers **vor der Überlassung** unter Bezugnahme auf diesen Vertrag zu
**konkretisieren** (§ 1 Abs. 1 Sätze 5 und 6 AÜG). Ein Verstoß führt nach § 9
Abs. 1 Nr. 1a AÜG zur Unwirksamkeit des Arbeitsvertrags und nach § 10 Abs. 1 AÜG
zu einem Arbeitsverhältnis beim Entleiher.

Dies ist die Regel mit der **schärfsten** Rechtsfolge und der **schwächsten**
Datengrundlage: das System kann die Form des Vertrags nicht beurteilen. Deshalb
ist P8 eine **formale** Prüfung mit klaren Kriterien, und die fachliche
Beurteilung bleibt beim `MD`.

**Prüfkriterien**

| Kriterium | Prüfgegenstand | Objekt und Feld |
|---|---|---|
| K1 Kennzeichnung | Der Einsatz ist auf einen **aktiven Überlassungsvertrag** zwischen `assignment.customerRef` und `assignment.supplierRef` zurückzuführen: Status `active` (4.8.2), `designatedAsTemporaryWork` gesetzt, Laufzeit deckt den Prüfzeitraum. Der Weg führt über `assignment.temporaryWorkAgreementRef` (3.3) | 3.3, 3.7 |
| K2 Konkretisierung der Person | `assignment.candidateRef` gesetzt (3.7) | 3.7 |
| K3 Konkretisierung der Tätigkeit | `assignment.activityDescription` gesetzt, nicht leer und **nicht identisch** mit `demandRequest.title`; am Einsatz eigenständig geführt, nicht nur ein Verweis auf die Anfrage (3.7) | 3.7 |
| K4 Konkretisierung von Ort und Zeit | `assignment.siteRef` und `plannedStartDate` gesetzt (3.7) | 3.7 |
| K5 Rechtzeitigkeit | K1 bis K4 sind **vor** dem ersten Überlassungstag erfüllt: der Zeitpunkt des Übergangs nach `planned` liegt vor `actualStartDate` | 3.7, 3.12 |

**Berechnungsvorschrift**

1. An der **Bedarfsanfrage** (Q01, Q02) werden nur die Vorläufer von K3 geprüft:
   `activityDescription` gesetzt, nicht identisch mit `title`, mindestens eine
   `qualificationRequirement`. Die Bedarfsanfrage ist kein Überlassungsvertrag;
   das Ergebnis ist Information bzw. Warnung.
2. Am **Einsatz** → `planned` (Q45, neu) werden K1 bis K4 geprüft. Fehlt eines,
   ist das Ergebnis eine **Sperre**: der Weg ist offen und zumutbar — das
   fehlende Feld ist nachzutragen.
3. Am **Einsatz** `planned` → `active` (Q46, neu) wird K5 geprüft, zusammen mit
   K1 bis K4 erneut, weil sich der Überlassungsvertrag und die Felder zwischen Anlage und
   Start geändert haben können. Fehlt eines, ist das Ergebnis eine **Sperre** —
   nach dem ersten Überlassungstag ist der Verstoß nicht mehr heilbar.
4. **Keine inhaltliche Beurteilung.** Ob eine vorhandene
   `activityDescription` die Tätigkeit zutreffend beschreibt, prüft das System
   nicht und behauptet es auch nicht. Das Ergebnis nennt deshalb immer, **was**
   geprüft wurde (die Kriterien), nicht „die Konkretisierung ist erfüllt".

**Grenzfälle**

| Grenzfall | Festlegung |
|---|---|
| **Tag genau auf der Grenze** | K5 verlangt „vor der Überlassung". Ein Übergang nach `planned` **am** ersten Überlassungstag genügt, solange er vor dem Übergang nach `active` liegt; das System kann die Tagesreihenfolge, nicht die Uhrzeit des Vertrags beurteilen. Ein Übergang nach `planned` **nach** `actualStartDate` ist ein Treffer |
| **Überlassungsvertrag läuft im Einsatzzeitraum ab** | K1 verlangt Deckung des **Prüfzeitraums**. Endet der Vertrag vor `plannedEndDate`, ist das Ergebnis eine **Warnung** mit Nennung des Enddatums — nicht eine Sperre, weil die Kennzeichnung bei Beginn vorlag und der Vertrag verlängert werden kann. Derselbe Fall entsteht durch den Systemübergang `active` → `expired` (4.8.2), der laufende Einsätze ausdrücklich **nicht** beendet |
| **Lieferantenwechsel mitten im Einsatz** | Der neue Einsatz braucht einen eigenen aktiven Überlassungsvertrag zwischen dem Kunden und dem **neuen** Lieferanten (K1) und eine eigene Konkretisierung (K2 bis K4). Die Übernahme der Angaben aus dem alten Einsatz ist eine Änderung, keine Fortschreibung |
| **Rückwirkende Korrektur** | Wird `activityDescription` nachträglich geändert, läuft P8 erneut und P4 ebenfalls (die Tätigkeit bestimmt das Vergleichsentgelt, 5.2.4). Ein in der Vergangenheit erfüllter Verstoß wird festgestellt und eskaliert, nicht rückwirkend gesperrt |
| **Einsatz ohne Bedarfsanfrage** | Zulässig (3.7, `demandRequestRef` optional). K3 prüft dann nur auf „gesetzt und nicht leer"; der Vergleich mit `title` entfällt |
| **Fehlender Überlassungsvertrag** | Ohne `temporaryWorkAgreementRef` ist K1 nicht prüfbar. Das Feld ist in 3.7 Pflicht; der Fall ist ein Datenfehler und wirkt wie ein Treffer (5.0) |

#### 5.3.4 Arbeitsverhältnis beim Verleiher (P11)

**Die Regel in Worten.** Arbeitnehmerüberlassung setzt voraus, dass der Verleiher
**Arbeitgeber** des überlassenen Arbeitnehmers ist (§ 1 Abs. 1 Satz 1 AÜG). Ohne
Arbeitsverhältnis beim Verleiher gibt es keine Überlassung, sondern eine
Arbeitsvermittlung oder einen anderen Sachverhalt.

**Prüfzeitpunkt** (3.6 verweist diese Festlegung ausdrücklich hierher): Das
Arbeitsverhältnis muss **am ersten Überlassungstag** bestehen, nicht früher. Das
ist der Grund, aus dem 5.5.5 die Ergebnisarten der Zeilen Q13 und Q17 von Sperre
auf Warnung ändert und die Sperre in der neuen Zeile Q47 an den Einsatzstart
setzt: ein Kandidat im Status `applicant` darf vorgeschlagen und zugesagt
werden — der Arbeitsvertrag wird in der Branche regelmäßig **für** den Einsatz
geschlossen. Eine Sperre bei der Zusage oder bei der Einsatzplanung würde den
Regelfall unmöglich machen, ohne eine einzige unzulässige Überlassung zu
verhindern.

**Berechnungsvorschrift**

| Nr. | Eingangsdatum | Objekt und Feld |
|---|---|---|
| E18 | Beschäftigungsverhältnis | `candidate.employmentStatusWithSupplier` ∈ {`employed`, `applicant`} (3.6) |
| E19 | Beschäftigt seit | `candidate.employedSince` (3.6, Pflicht bei `employed`) |
| E20 | Erster Überlassungstag | `assignment.actualStartDate`, ersatzweise `plannedStartDate` |

1. **Vorprüfung** am Profilvorschlag (Q09), bei der Zusage (Q13) und bei der
   Einsatzplanung (Q17):
   - `employed` und `employedSince` ≤ E20 → **Information**.
   - `employed` und `employedSince` > E20 → **Warnung**: das
     Arbeitsverhältnis beginnt nach dem vorgesehenen Überlassungsbeginn.
   - `applicant` → **Warnung** mit Nennung der Folge: bis zum Einsatzstart ist
     ein Arbeitsverhältnis nachzuweisen, sonst greift Q47.
2. **Prüfung am Einsatzstart** `planned` → `active` (Q47, neu), Stichtag
   `actualStartDate`:
   - `employed` und `employedSince` ≤ `actualStartDate` → **Information**.
   - sonst → **Sperre**.

**Grenzfälle**

| Grenzfall | Festlegung |
|---|---|
| **Tag genau auf der Grenze** | `employedSince` = `actualStartDate` genügt. Das Arbeitsverhältnis muss am ersten Überlassungstag bestehen, nicht vorher begonnen haben |
| **Lieferantenwechsel mitten im Einsatz** | Der neue Einsatz hat einen eigenen Kandidatensatz beim neuen Verleiher (3.6) mit eigenem `employmentStatusWithSupplier`. P11 prüft **diesen**, nicht den alten. Ein Wechsel ohne neues Arbeitsverhältnis ist gesperrt |
| **Rückwirkende Korrektur** | Wird `employedSince` nachträglich nach hinten korrigiert, sodass es nach dem Überlassungsbeginn liegt, ist das Ergebnis eine **Warnung mit Pflicht-Eskalation** an `MA`: der Befund ist § 1 Abs. 1 AÜG und damit potenziell § 9/§ 10 — festgestellt, nicht gesperrt (5.1.7, 5.5.3) |
| **Kandidat `inactive`** | Ein Kandidat in `inactive` (3.6) darf nicht überlassen werden. Behandlung wie `applicant`: Warnung in der Vorprüfung, **Sperre** am Einsatzstart |
| **Fehlende oder unbestätigte Personenidentität** | Ohne Belang: P11 ist eine Eigenschaft des Kandidatensatzes beim Verleiher, nicht der Person über Lieferanten hinweg |
| **Fehlende Angaben** | `employmentStatusWithSupplier` ist in 3.6 Pflicht, `employedSince` Pflicht bei `employed`. Fehlt eines, wirkt das wie ein Treffer (5.0) — in der Vorprüfung Warnung, am Einsatzstart Sperre |

#### 5.3.5 Abgrenzung zu Werk- und Dienstvertrag

Das System kennt **nur** erklärte Arbeitnehmerüberlassung: jeder Einsatz (3.7)
**ist** eine Überlassung, und die Kennzeichnung nach K1 stellt den Bezug zum
Überlassungsvertrag her. Ein Werk- oder Dienstvertrag ist im Datenmodell nicht
abgebildet und kann im VMS nicht entstehen.

Eine **verdeckte** Überlassung — eine als Werkvertrag bezeichnete Leistung, die
tatsächlich Überlassung ist — kann das System nicht erkennen, weil der Vorgang
außerhalb des VMS läuft. Der Beitrag des Systems ist deshalb ein indirekter: wer
einen Einsatz im VMS anlegt, erklärt ihn damit als Überlassung, und P8 stellt
sicher, dass Kennzeichnung und Konkretisierung vorliegen. Mehr leistet dieses
Kapitel nicht, und es behauptet es auch nicht.

#### 5.3.6 Systemverhalten je Regel

| Prüfung | Harte Sperre, wo … | Dokumentierte Ausnahme |
|---|---|---|
| P6 Drehtür | die Erklärung **fehlt** (Q12, Q15) | **Keine Übersteuerung.** Der Treffer selbst ist keine Sperre, sondern setzt Equal Pay ab dem ersten Tag. Die Sperre bei fehlender Erklärung wird durch Beibringen der Erklärung aufgelöst |
| P7 Arbeitskampf | eine Anzeige den Einsatzstart abdeckt und **keine** Zusicherung vorliegt (Q22) | **Keine Übersteuerung.** Die gesetzliche Ausnahme ist die Zusicherung nach § 11 Abs. 5 Satz 2 — ein eigener, dokumentierter Sachverhalt, keine Abweichung von der Regel (5.5.4) |
| P8 Kennzeichnung | ein Kriterium K1 bis K5 nicht erfüllt ist (Q45, Q46) | **Keine Übersteuerung.** Die Konkretisierung wird nachgetragen, nicht übersteuert |
| P11 Arbeitsverhältnis | am Einsatzstart kein Arbeitsverhältnis besteht (Q47) | Übersteuerung denkbar, wenn der Arbeitsvertrag nachweislich besteht, aber im System nicht erfasst ist (5.5.4, Bedingung (a)) |

#### 5.3.7 Bediente Prüfungen

| Prüfung | Zeilen in 4.7 | Ergebnisart (bestätigt in 5.5.5) |
|---|---|---|
| P6 Drehtür | Q08, Q12, Q15 | Warnung / Warnung bei Treffer, **Sperre** bei fehlender Erklärung (geändert) |
| P7 Arbeitskampf | Q05, Q22 | Warnung / **Sperre** |
| P8 Kennzeichnung und Konkretisierung | Q01, Q02, Q45 (neu), Q46 (neu) | Information / Warnung / **Sperre** / **Sperre** |
| P11 Arbeitsverhältnis | Q09, Q13, Q17, Q47 (neu) | Warnung / Warnung (geändert) / Warnung (geändert) / **Sperre** |

### 5.4 Erlaubnis, Nachweise und Fristen

Bedient die Prüfungen **P9** (`permitValidityCheck`) und **P10**
(`mandatoryDocumentCheck`). Dieser Abschnitt trägt außerdem den
**Nachweisfluss** des Dokuments, den 3.10 und 4.0 ausdrücklich hierher
verweisen, und entscheidet die **zwei Fragen**, die 4.6 offen gelassen hat.

#### 5.4.1 AÜG-Erlaubnis (P9)

**Die Regel in Worten.** Wer Arbeitnehmer gewerbsmäßig zur Arbeitsleistung
überlassen will, bedarf der **Erlaubnis** (§ 1 Abs. 1 AÜG). Die Erlaubnis wird
zunächst **befristet** auf ein Jahr erteilt und kann verlängert werden; nach
dreijähriger ununterbrochener Erlaubniserteilung kann sie **unbefristet** erteilt
werden (§ 2 Abs. 4, 5 AÜG). Überlassung ohne Erlaubnis führt nach § 9 Abs. 1
Nr. 1, § 10 Abs. 1 AÜG zur Unwirksamkeit des Arbeitsvertrags und zu einem
Arbeitsverhältnis beim Entleiher.

**Berechnungsvorschrift**

| Nr. | Eingangsdatum | Objekt und Feld |
|---|---|---|
| E21 | Erlaubnissätze des Lieferanten | `supplierPermit` mit `supplierRef` = Lieferant, historisiert über `supersedesRef` (3.2) |
| E22 | Erlaubnisart | `supplierPermit.permitType` ∈ {`fixedTerm`, `unlimited`} |
| E23 | Gültigkeit | `supplierPermit.validFrom` / `.validTo` (bei `unlimited` leer) |
| E24 | Anerkennung | `supplierPermit.verificationStatus` ∈ {`submitted`, `accepted`, `rejected`} |
| E25 | Urkunde | `supplierPermit.documentRef` auf ein `document` mit `documentCategory = permitCertificate` (3.10) |
| E26 | Prüfzeitraum | aus der Tabelle in 5.0 |

1. **Prüfzeitraum bilden.** P9 prüft nie einen einzelnen Tag, außer wo 5.0 einen
   Stichtag nennt. Für jeden **Tag** des Prüfzeitraums gilt Schritt 2.
2. **Deckung prüfen.** Ein Tag ist gedeckt, wenn **mindestens ein**
   Erlaubnissatz existiert mit
   - `verificationStatus = accepted`,
   - `validFrom` ≤ Tag,
   - `validTo` ≥ Tag **oder** `permitType = unlimited` und `validTo` leer, und
   - gesetztem `documentRef` (E25).
3. **Lücken sind Treffer.** Ist **ein** Tag des Prüfzeitraums nicht gedeckt, ist
   P9 ein Treffer — auch wenn der Zeitraum sonst gedeckt ist. Eine Lücke
   zwischen zwei befristeten Erlaubnissen (verspätete Verlängerung) ist genau
   dieser Fall und muss ein eigenes Szenario werden.
4. **Nicht anerkannt zählt nicht.** `submitted` und `rejected` decken keinen Tag.
   Eine eingestellte, aber nicht anerkannte Erlaubnis ist kein Nachweis — die
   Anerkennung ist die Handlung, mit der der Vendor Manager die Prüfung übernimmt
   (Fußnote [34] in 2.2).
5. **Ergebnisart** je Übergang nach 4.7: Q04 (je Einladung), Q06, Q16, Q20, Q31,
   Q41, Q43, Q44 **Sperre**; Q38 (Aufstellung) Warnung.
6. **Unbefristete Erlaubnis.** `permitType = unlimited` mit leerem `validTo`
   deckt jeden Tag ab `validFrom`. Ein `validTo` an einem Satz mit
   `unlimited` ist ein Datenfehler (3.2: leer bei `unlimited`) und wirkt wie ein
   befristeter Satz — das System rechnet mit dem strengeren Wert.

**Sperre je Einladung, nicht je Ausschreibung.** Q04 prüft P9 **je eingeladenem
Lieferanten**. Ein gesperrter Lieferant wird **nicht eingeladen**; der Übergang
`approved` → `tendered` findet trotzdem statt, solange mindestens eine
zulässige Einladung bleibt. Nur wenn **kein** Lieferant zulässig ist, ist der
Übergang gesperrt. Andernfalls hielte ein einzelner Lieferant mit abgelaufener
Erlaubnis die ganze Ausschreibung auf.

#### 5.4.2 Die zwei Entscheidungen, die 4.6 offen gelassen hat

**a) Setzt der Ablauf oder der Entzug der Erlaubnis den Lieferanten automatisch
auf `blocked`?** — **Nein.**

Begründung: Die **Wirkung** einer Sperre tritt ohne Statuswechsel ein. P9 sperrt
jede Einladung (Q06), jeden neuen Einsatz (Q16) und jeden Einsatzstart (Q20);
ein automatischer Statuswechsel fügt dem nichts hinzu, außer einer stillen
Änderung am Zustand einer Organisation. 4.6 weist `active` → `blocked`
ausdrücklich `MA` und `MD` mit Pflichtbegründung (`blockReason`) zu, und die
Entsperrung ist an das Vier-Augen-Prinzip gebunden ([5]). Ein Systemübergang
würde beides unterlaufen.

Was stattdessen geschieht: Der nächtliche Lauf (5.5.1, Zeile N1) stellt den
Ablauf fest, erzeugt eine **Warnung** und eskaliert nach der Stufenfolge aus
5.4.4. Die Eskalation an `MA` enthält den **Vorschlag**, den Lieferanten zu
sperren; den Übergang vollzieht ein Mensch mit Begründung.

**b) Ist ein laufender Einsatz zu beenden, wenn die Erlaubnis erlischt?** —
**Das System beendet ihn nicht.**

| Lage | Systemverhalten |
|---|---|
| Einsatz in `planned` | `planned` → `active` ist **gesperrt** (Q20). Der Einsatz bleibt stehen, bis die Erlaubnis wieder gedeckt ist |
| Einsatz in `active` oder `interrupted` | **Warnung mit Pflicht-Eskalation** an `MD` und `MA`, täglich wiederholt, solange der Zustand besteht. Der Übergang `terminatedEarly` aus Rechtsgründen liegt in 4.3.1 bereit (`MD`, Pflichtbegründung) und wird **von einem Menschen** ausgelöst |
| Verlängerung in `approved` | `approved` → `effective` ist **gesperrt** (Q31): eine Verlängerung in einen nicht gedeckten Zeitraum ist eine neue Überlassungsentscheidung |
| Abrechnung | Läuft weiter. Erbrachte Leistung wird abgerechnet; P9 an der Aufstellung ist eine **Warnung** (Q38), die den Befund dokumentiert, keine Sperre der Abrechnung |

Begründung: Die Rechtsfolge hängt vom **Erlöschensgrund** ab — § 2 Abs. 4 AÜG
sieht für den Fall der Nichtverlängerung einen Abwicklungszeitraum vor, in dem
bestehende Verträge erfüllt werden dürfen, während Rücknahme und Widerruf
(§§ 4, 5 AÜG) anders zu beurteilen sind. Eine automatische Beendigung hätte
arbeits- und vertragsrechtliche Folgen für den Leiharbeitnehmer, die das System
nicht tragen kann, und sie wäre nach 4.0 Regel 4 ein zeitgesteuerter Übergang
mit Entzugswirkung an einem laufenden Vorgang. Welche Rechtsfolge im Einzelnen
greift und wer die Beendigung entscheidet, ist ***offene Frage 29*** — sie ist
**juristisch zu prüfen** und wird hier nicht geraten. Das Systemverhalten oben
ist so gewählt, dass es jede Antwort verträgt: es verhindert neue
Überlassungen, stellt den Befund fest und hält den Beendigungsübergang bereit.

#### 5.4.3 Nachweisfluss des Dokuments

3.10 und 4.0 verweisen den Lebenszyklus des Nachweises hierher. Er ist klein:
geprüft wird die **Anerkennung**, nicht die Gültigkeit.

| Deutsch | Bezeichner | Fachliche Bedeutung |
|---|---|---|
| Eingereicht | `submitted` | Der Nachweis ist eingestellt und wartet auf die Anerkennung. Änderung durch den Einsteller zulässig ([37]). Deckt **keinen** Pflichtnachweis ab |
| Anerkannt | `accepted` | Der Vendor Manager hat den Nachweis geprüft und übernommen; `verifiedAt` / `verifiedBy` gesetzt. Keine Änderung mehr durch den Einsteller ([37]). Deckt den Pflichtnachweis, soweit der Gültigkeitszeitraum reicht |
| Zurückgewiesen | `rejected` | Der Nachweis ist nicht brauchbar; `rejectionReason` Pflicht. **Endzustand.** Deckt nichts |

| Von | Nach | Auslösende Rolle | Vorbedingungen | Nebenwirkungen |
|---|---|---|---|---|
| — | `submitted` | `LA`/`LD` (Lieferanten- und Kandidatennachweise), `MA` (Vertragsunterlagen) — **nicht** `KB`, die Matrix gibt ihm kein `A` (Frage 42) | `documentCategory`, `subjectType`, `subjectRef`, `fileRef`, `fileName`, `mimeType` gesetzt (3.10) | `mandatory` und `blocking` werden aus dem Katalog in 5.4.4 **abgeleitet**, nicht gesetzt (3.10); Benachrichtigung an `MD` |
| `submitted` | `accepted` | `MD` ([34]), `MA` | Nachweisart und Bezugsobjekt passen zum Katalog; bei Nachweisarten mit Gültigkeitszeitraum ist `validTo` gesetzt oder bewusst leer | `verifiedAt` / `verifiedBy` gesetzt; abhängige Prüfungen (P9, P10) werden neu gerechnet; Benachrichtigung an den Einsteller |
| `submitted` | `rejected` | `MD` ([34]), `MA` | `rejectionReason` Pflicht | Benachrichtigung an den Einsteller mit Begründung; der Pflichtnachweis bleibt offen; Eskalationsanlass „Nachweis fehlt" (2.4) |

**Ausgeschlossen:**

- **Kein** `accepted` → `submitted` und **kein** `rejected` → `submitted`. Ein
  neuer oder berichtigter Nachweis ist ein **neues** Dokument (4.0, Regel 9).
  Beim Erlaubnissatz führt 3.2 dafür `supersedesRef`.
- **Kein** Statuswechsel durch **Ablauf der Gültigkeit**. Ein abgelaufener
  Nachweis bleibt `accepted` — die Anerkennung bezieht sich auf das
  Schriftstück, nicht auf den Zeitraum. Die Gültigkeit ergibt sich aus
  `validFrom` / `validTo` und wird von P9 und P10 je Stichtag gelesen. Das ist
  die Anwendung von 4.0 Regel 4 auf den Nachweis: Zeit entzieht hier nichts, sie
  macht den Nachweis nur für Tage außerhalb des Zeitraums unbrauchbar.
- **Keine** Anerkennung durch den Einsteller. Die Anerkennung ist die
  Prüfhandlung des Vendor Managers ([34]); sie unterliegt dem Vier-Augen-Prinzip
  gegenüber dem Einstellen, auch wenn beide beim Vendor Manager liegen.

#### 5.4.4 Pflichtkatalog, Fristen und Ablaufbehandlung (P10)

Der Katalog ist **fest** und nicht je Kunde konfigurierbar (Entscheidung zu
Frage 20, 3.10). Dieser Abschnitt ergänzt ihn um Prüfzeitpunkt, Fristen und
Ablaufbehandlung.

| Nachweisart | Bezugsobjekt | Pflicht, wenn | Prüfzeitpunkt | Fehlt oder nicht anerkannt | Abgelaufen am Stichtag | Vorlauf (Information / Warnung / Eskalation) |
|---|---|---|---|---|---|---|
| `permitCertificate` | Lieferant, über `supplierPermit` | immer | P9: Q04, Q06, Q16, Q20, Q31, Q38, Q41, Q43, Q44 | **Sperre** (P9) | **Sperre** für neue Vorgänge; laufender Einsatz nach 5.4.2 b) | 90 / 30 / 14 Tage |
| `workPermit` | Kandidat | `candidate.workPermitRequired = ja` (3.6) | Q10 (Information), Q21 (Sperre) | **Sperre** ab `planned` → `active` | **Sperre** für neue Vorgänge; laufender Einsatz: Warnung mit Pflicht-Eskalation an `MD`, `MA` und `LA` | 60 / 30 / 7 Tage |
| `safetyBriefing` | Einsatz | `site.safetyBriefingRequired = ja` (3.1) | Q21 (Sperre), Q37 (Warnung) | **Sperre** ab `planned` → `active` | **Warnung** am Stundenjournal (Q37); **Sperre** für einen neuen Einsatz am selben Standort | 30 / 14 / — |
| `qualificationCertificate` | Kandidat | nie Sperre | Q10, Q21 | **Warnung** | **Warnung** | 60 / 30 / — |
| `clearanceCertificate` | Lieferant | nie Sperre | Q41, Q42, nächtlicher Lauf | **Warnung** | **Warnung** mit Eskalation an `MD` | 90 / 30 / — |
| `agreementDocument` | Vertrag (3.3) | nie Sperre | nächtlicher Lauf | **Information** | **Information** | — |
| `timesheetJournal` | Stundenjournal (3.8) | nach diesem Katalog **nie** | nächtlicher Lauf | **Information** | kein Zeitraum — ein Eingang läuft nicht ab | — |
| `other` | beliebig | nie | — | **Information** | **Information** | — |

**Die Zeile `timesheetJournal` trägt hier bewusst keine Sperre.** Sie steht
dort, wo sie hingehört: am **Einreichen** des Journals (4.4). Führt der Kunde
`customerApprovalMode = journalReceipt`, gibt es ohne erfassten Eingang keine
Kundenstufe — und damit kein eingereichtes Journal. P10 prüft Nachweise an
Lieferant, Kandidat und Einsatz; die Freigabeform eines Kunden ist keine
Nachweisfrage, und sie hier zu prüfen hieße, dieselbe Regel an zwei Stellen zu
führen.

Die ersten sechs Zeilen sind der Katalog aus 3.10 (Entscheidung zu Frage 20),
unverändert in der Wirkung und hier nur um Prüfzeitpunkt, Ablaufbehandlung und
Fristen ergänzt. Die Zeile `agreementDocument` ist hinzugefügt, weil 3.10 die
Nachweisart führt, der Katalog sie aber nicht nannte; ihre Wirkung entspricht
der von `other` und ändert deshalb keine Festlegung.

**Lesart der Spalte „Prüfzeitpunkt".** P10 ist eine Sammelprüfung: an einem
Übergang prüft sie **alle** Nachweisarten, die für die beteiligten Objekte
Pflicht sind. Bei `planned` → `active` (Q21) sind das `workPermit` (wenn
erforderlich), `safetyBriefing` (wenn der Standort sie verlangt) und
`qualificationCertificate`; die AÜG-Erlaubnis läuft über P9 (Q20) und wird von
P10 nicht doppelt geprüft. Das Ergebnis von P10 ist das **strengste**
Einzelergebnis, und jede Einzelfeststellung wird eigens vermerkt (5.5.2).

**Fristen vor Ablauf.** Die Vorlaufwerte sind Festwerte dieses Kapitels (5.0)
und tragen in 4.0 die Zeile „Vorlauf vor Ablauf eines Nachweises". Die
Stufenfolge entspricht dem Eskalationsanlass „AÜG-Erlaubnis läuft ab oder
Nachweis fehlt" (2.4: `LA` → `LD` → `MD` → `MA`):

| Restzeit bis `validTo` | Ergebnis | Adressat |
|---|---|---|
| Information-Vorlauf erreicht | Information | `LA` (Lieferanten- und Kandidatennachweise), `KB` (Unterweisung) |
| Warnungs-Vorlauf erreicht | Warnung | zusätzlich `LD` |
| Eskalations-Vorlauf erreicht | Warnung mit Eskalation | zusätzlich `MD` |
| `validTo` verstrichen | Warnung mit Eskalation | zusätzlich `MA`; bei sperrenden Arten greift ab hier die Sperre an jedem Übergang |

**Nachweis ohne `validTo`.** Zulässig (3.10, `validFrom`/`validTo` optional).
Ein anerkannter Nachweis ohne Enddatum gilt unbefristet und läuft nicht ab. Bei
den **sperrenden** Arten ist das ein Befund: eine Arbeitserlaubnis und eine
Unterweisung ohne Enddatum sind ungewöhnlich. Das Ergebnis trägt deshalb eine
**Information** an `MD` beim Anerkennen, damit das Enddatum nicht aus Versehen
leer bleibt. Eine Sperre ist es nicht — es gibt Nachweise, die unbefristet sind.

#### 5.4.5 Grenzfälle

| Grenzfall | Festlegung |
|---|---|
| **Tag genau auf der Grenze** | `validFrom` und `validTo` sind **eingeschlossen**. Eine Erlaubnis mit `validTo` = 30.06. deckt den 30.06., nicht den 01.07. Ein Einsatzstart am `validTo` ist zulässig; eine Verlängerung über ihn hinaus nicht (Q31) |
| **Lücke zwischen zwei Erlaubnissätzen** | Treffer, auch wenn sie nur einen Tag beträgt (5.4.1, Schritt 3). Der Nachfolgesatz trägt `supersedesRef` (3.2), heilt die Lücke aber nicht |
| **Verlängerung rückwirkend eingestellt** | Ein Erlaubnissatz mit `validFrom` in der Vergangenheit, der eine Lücke schließt, wird ab Anerkennung berücksichtigt und schließt sie **ab dann** für alle künftigen Prüfungen. Übergänge, die in der Lücke gesperrt wurden, werden nicht nachträglich wirksam — sie sind nicht geschehen (4.0, Regel 5) |
| **Unterbrechung exakt drei Monate** | Für 5.4 ohne Belang: P9 und P10 prüfen Zeiträume, nicht Ketten. Eine Unterbrechung verkürzt nur den Prüfzeitraum um ihre Tage, weil an ihnen keine Überlassung stattfindet |
| **Lieferantenwechsel mitten im Einsatz** | Der neue Einsatz wird gegen die Erlaubnis des **neuen** Lieferanten geprüft, für seinen eigenen Zeitraum. Die Erlaubnis des alten Lieferanten deckt den alten Einsatz; an der Aufstellung (Q38) wird je Leistungszeitraum der jeweils zuständige Lieferant geprüft |
| **Rückwirkende Korrektur von `validTo`** | Wird ein `validTo` nachträglich nach vorn gezogen (Widerruf, Korrektur), werden alle Prüfungen neu gerechnet. Laufende Einsätze folgen 5.4.2 b); abgerechnete Zeiträume erzeugen eine **Warnung mit Pflicht-Eskalation** an `MA` und werden nicht entwertet (5.5.3) |
| **Nachweis anerkannt, Datei fehlt** | `fileRef` ist in 3.10 Pflicht. Ein Satz ohne `fileRef` ist ein Datenfehler und deckt nichts (5.4.1, Schritt 2) |
| **Standort verlangt Unterweisung nachträglich** | Wird `site.safetyBriefingRequired` von „nein" auf „ja" gestellt, wird die Unterweisung für **laufende** Einsätze zum Pflichtnachweis. Folge: Warnung mit Eskalation an `KB` und `LD`, Sperre erst für den nächsten Einsatzstart — ein laufender Einsatz wird nicht durch eine Stammdatenänderung unterbrochen |
| **Fehlende oder unbestätigte Personenidentität** | Ohne Belang: P9 ist lieferantenbezogen, P10 bezieht sich auf den Kandidatensatz, den Einsatz oder den Lieferanten. Ein Nachweis eines anderen Kandidatensatzes derselben Person deckt **nicht** mit — der Nachweis gehört dem Verleiher, der ihn eingestellt hat |
| **Zeitraum ohne Tarifzuordnung** | Ohne Belang für 5.4 |

#### 5.4.6 Was gilt, wenn Daten fehlen

| Fehlendes Datum | Verhalten |
|---|---|
| Kein `supplierPermit` | P9 Treffer. Ergebnisart je Übergang (Sperre außer Q38) |
| `verificationStatus = submitted` | Deckt nicht (5.4.1, Schritt 4). Meldung an `MD` mit dem Hinweis, dass die Anerkennung aussteht — das ist der häufigste Fall im Onboarding und darf nicht wie ein fehlender Nachweis aussehen |
| `validTo` fehlt bei `permitType = fixedTerm` | Datenfehler (3.2: Pflicht bei `fixedTerm`). Der Satz deckt **nichts**; Meldung an `LA` und `MD` |
| `documentRef` fehlt am Erlaubnissatz | Datenfehler (3.2: Pflicht). Der Satz deckt nichts |
| `workPermitRequired` nicht gesetzt | Pflicht in 3.6. Fehlt es, wird **wie „ja"** gerechnet — die strengere Annahme, weil die mildere eine Sperre umgehen würde |
| `safetyBriefingRequired` nicht gesetzt | Pflicht in 3.1. Fehlt es, wird **wie „ja"** gerechnet, aus demselben Grund |
| Pflichtnachweis fehlt vollständig | Ergebnisart nach dem Katalog in 5.4.4. Die Meldung nennt **Nachweisart und Bezugsobjekt**, nicht „Nachweise unvollständig" |

#### 5.4.7 Aufzeichnungs- und Dokumentationspflichten

Der Verleiher trifft nach § 7 AÜG Anzeige-, Auskunfts- und
Aufzeichnungspflichten; die Erlaubnisbehörde kann prüfen (§ 17 AÜG). Der Beitrag
des Systems:

1. **Die Einsatzhistorie je Person und Entleiher** ist vollständig und
   auswertbar: Einsätze, Laufzeiten, Unterbrechungen, Verlängerungen und die
   abgeleiteten Fristenstände (3.7, 5.1).
2. **Jedes Prüfergebnis bleibt erhalten** — als `ruleCheckResult` am Vorgang und
   als Audit-Eintrag mit `ruleRef` (3.12). Auch die Ergebnisse, die nichts
   bewirkt haben; der Nachweis, dass geprüft wurde, ist Teil des Nachweises.
3. **Jede Übersteuerung ist mit Begründung protokolliert** (5.5.4, 3.12).
4. **Nachweise bleiben mit Gültigkeitszeitraum und Anerkennungsvermerk
   erhalten**, auch nach Ablauf (5.4.3: kein Statuswechsel durch Ablauf).

**Aufbewahrung und Löschung** regelt Kapitel 6 (6.5, 6.6). Dieses Kapitel legt
keine Aufbewahrungsfrist fest — die Spannung zwischen Nachweispflicht und
Löschanspruch ist in Frage 22 entschieden: zehn Jahre, danach Sperrung.

#### 5.4.8 Bediente Prüfungen

| Prüfung | Zeilen in 4.7 | Ergebnisart (bestätigt in 5.5.5) |
|---|---|---|
| P9 Erlaubnis | Q04, Q06, Q16, Q20, Q31, Q41, Q43, Q44 | **Sperre** |
| P9 an der Aufstellung | Q38 | Warnung |
| P10 Pflichtnachweise | Q10, Q21, Q37, Q42, Q43, Q44 | Information / **Sperre** / Warnung / **Sperre** / **Sperre** / **Sperre** |

### 5.5 Regelwerk-Mechanik

#### 5.5.1 Wo Prüfungen greifen

Es gibt genau **drei** Anlässe, zu denen eine Prüfung läuft. Ein vierter wird
nicht eingeführt — insbesondere kein Prüflauf beim Lesen oder beim Anzeigen
einer Liste; das wäre nicht nachvollziehbar und würde die Protokollierung
unbrauchbar machen.

**a) Statusübergang.** Der verbindliche Fall. Die Prüfung läuft als
**Vorbedingung** des Übergangs, mit dem Stichtag aus 5.0. Ein Ergebnis `block`
verhindert den Übergang; der Vorgang bleibt in seinem Zustand (4.0, Regel 5).
Welche Prüfung an welchem Übergang läuft, steht **ausschließlich** in der
Querschnittstabelle 4.7 — nicht in diesem Kapitel und nicht im Code. Das
Ergebnis wird am Objekt vermerkt und protokolliert (5.5.2).

**b) Speicherung.** Wird ein Datum geändert, das Rechengrundlage ist, werden die
abgeleiteten Felder neu berechnet: `countedDurationDays`,
`maxDurationEndDate`, `equalPayDueDate` (3.7), `countsAsReset` (3.7),
`mandatory` und `blocking` (3.10). Auslösende Daten sind insbesondere
`actualStartDate` / `actualEndDate`, Unterbrechungen, `workerIdentity`,
`comparableWageEntry`, `collectiveAgreementAssignment`, `supplierPermit` und
`document`.

> **Eine Prüfung sperrt niemals das Speichern.** Das Ergebnis einer Prüfung bei
> der Speicherung ist Information oder Warnung, nie `block`. Eine Korrektur der
> Wahrheit darf nicht daran scheitern, dass die Wahrheit unbequem ist: wer ein
> `actualEndDate` berichtigen will, muss das können, auch wenn dadurch eine
> Fristüberschreitung sichtbar wird. Gesperrt werden **Handlungen**
> (Statusübergänge), nicht **Feststellungen**.

Die Pflichtfelder aus Kapitel 3 bleiben davon unberührt: ein Pflichtfeld muss
gefüllt sein, das ist keine AÜG-Prüfung, sondern eine Eingabebedingung.

**c) Nächtlicher Lauf** (`nightlyRuleRun`). Einmal täglich, Stichtag ist der Tag
des Laufs. Er prüft die Vorgänge, bei denen **Zeit allein** die Lage ändert, und
erzeugt die Vorlaufwarnungen aus 5.0. Er erzeugt **keinen Statuswechsel** (4.0,
Regeln 4 und 10) und **keine Sperre** — eine Sperre braucht einen Übergang, den
sie verhindert.

Die zeitgesteuerten **Systemübergänge** stehen deshalb nicht hier, sondern in
4.0 Regel 10: sie laufen im **Übergangslauf**, einem eigenen Durchgang
**vor** diesem Lauf. Der Prüflauf findet danach die Lage vor, die sie
hinterlassen haben — eine Einladung, die eben abgelaufen ist, meldet er weiter,
weil die Eskalation ihre Stufen noch steigen muss.

| Nr. | Gegenstand | Prüfung | Prüfumfang | Ergebnis |
|---|---|---|---|---|
| N1 | Lieferanten in `onboarding`, `active`, `blocked` | P9 | Erlaubnis abgelaufen oder innerhalb des Vorlaufs | Information / Warnung / Warnung mit Eskalation nach 5.4.4 |
| N2 | Einsätze in `planned`, `active`, `interrupted` | P1 | `maxDurationEndDate` innerhalb des Vorlaufs oder erreicht | Information / Warnung nach 5.1.6 |
| N3 | Einsätze in `planned`, `active`, `interrupted` | P3, P4 | `equalPayDueDate` innerhalb des Vorlaufs oder erreicht und `comparableWage` nicht gesetzt | Information / Warnung nach 5.0 |
| N4 | Einsätze in `active`, `interrupted` | P7 | Arbeitskampfanzeige deckt den Tag des Laufs | Warnung mit Pflicht-Eskalation; Unterbrechung wird vorgeschlagen (5.3.2) |
| N5 | Nachweise mit `validTo`, deren Bezugsobjekt aktiv ist | P10 | Ablauf oder Vorlauf erreicht | nach Katalog 5.4.4 |
| N6 | Einsätze in `interrupted` mit offener Unterbrechung | P2 | Unterbrechung überschreitet die Drei-Monats-Schwelle | Information: die Zählung wird mit der Wiederaufnahme zurückgesetzt (5.1.4) |

**Die Fristanlässe aus 4.0.** Derselbe Lauf prüft die **Prozessfristen**. Sie
tragen keine Prüfung aus Kapitel 5 — sie sind Fristen des Verfahrens, nicht des
AÜG — und deshalb keine `N`-Nummer; ihre Stufe kommt aus dem Stufenabstand
(2.4, Regel 6) und nicht aus einer Restzeit.

Sieben von ihnen sind **Eskalationsanlässe** aus 2.4 und erreichen zuletzt den
Vendor Manager. Die **Erinnerung an eine Einladung** ist das nicht: 4.0 nennt sie
„Erinnerung an `LD`, dann `LA`", und 2.4 führt für sie keinen Anlass — sie
bleibt deshalb beim Lieferanten und ist eine **Information**. Läuft die
Angebotsfrist ab, greift der eigene Anlass „Ausschreibung ohne Angebot".

| Anlass | Gegenstand | Frist | Stufenfolge (ohne Vertretung) |
|---|---|---|---|
| Einladung nicht geöffnet | Einladungen in `invited` bei offener Ausschreibung | `invitationViewDeadlineDays` ab `invitedAt`, Arbeitstage | `LD` → `LA` (Information) |
| Bedarfsanfrage nicht freigegeben | Anfragen in `submitted` | `demandApprovalDeadlineDays` ab `submittedAt`, Arbeitstage | `KG` → `KB` → `MD` |
| Ausschreibung ohne Angebot | Einladungen offener Ausschreibungen ohne Angebot | Objektfeld `offerDeadline` | `LD` → `LA` → `MD` |
| Profil ohne Rückmeldung | Vorschläge in `releasedToCustomer` | `submissionFeedbackDeadlineDays` ab `releasedToCustomerAt`, Arbeitstage | `KB` → `KG` → `MD` |
| Verlängerung nicht entschieden | Verlängerungen in `requested` | `extensionApprovalDeadlineDays` ab `requestedAt`, spätestens `extensionApprovalLatestDaysBeforeEnd` vor Einsatzende | `KG` → `KE` → `MD` |
| Stundenjournal nicht eingereicht | Journal in `recorded`, `rejected` | `timesheetSubmissionDeadlineDays` nach `periodTo`, Kalendertage | `LD` → `LA` → `MD` |
| Stundenjournal nicht genehmigt | Journal in `submitted`, `inApproval` | `reminderAfterDays` Tage nach `periodTo` der Abrechnungsperiode | offene Stufe → `KE` → `MD`; bei einer Vendor-Manager-Stufe → `MA` |
| Beanstandung nicht geklärt | Aufstellungen in `disputed` | keine Frist — der Befund entsteht mit der Beanstandung | `MD` → `MA` |

Eine **abgelehnte** Einladung erzeugt keinen Befund: der Lieferant hat
geantwortet, nur nicht mit einem Angebot. Eine **geschlossene** Ausschreibung
ebenfalls nicht — dann ist der Bedarf entschieden. Und eine Bedarfsanfrage ohne
`submittedAt` erzeugt keinen: eine Frist ohne Beginn ist keine.

**Zeitplan des Laufs** (`nightlyRunSchedule`). Der Lauf eines Kalendertages ist
zur **Fälligkeitszeit** `nightlyRunTime` fällig, gelesen in der Zeitzone
`nightlyRunTimeZone`. Beide sind Festwerte des Regelwerks (5.0): sie beschreiben
Systemverhalten, keine Rechtslage. Vorbelegt sind **03:00** und
**Europe/Berlin** — die Zeitzone des Vendor Managers, in der auch die Kalendertage
dieses Kapitels gelesen werden; ein Lauf nach Weltzeit läge an zwei Tagen des
Jahres auf dem falschen Kalendertag.

| Festwert | Bezeichner | Wert | Wirkung |
|---|---|---|---|
| Fälligkeitszeit des Laufs | `nightlyRunTime` | 03:00 | ab dieser Uhrzeit ist der Lauf des Tages fällig |
| Zeitzone des Laufs | `nightlyRunTimeZone` | `Europe/Berlin` | in ihr werden Fälligkeitszeit und Stichtag gelesen |

Der **Stichtag** ist der Kalendertag, an dem der Lauf fällig wird — in dieser
Zeitzone, nicht nach Weltzeit. Je Stichtag gibt es **einen** Lauf; ein zweiter
Aufruf zum selben Stichtag wiederholt die Prüfung, erzeugt aber keine zweite
Nachricht (3.14, Eindeutigkeit).

**Ein ausgefallener Lauf wird nicht nachgeholt** (`missedRun`). Der Stichtag ist
nach diesem Abschnitt der Tag des Laufs; ein Lauf von heute kann deshalb nicht
der Lauf von gestern sein. Fachlich ist der Ausfall verkraftbar: die Zeilen N1
bis N6 prüfen **Spannen** („innerhalb des Vorlaufs oder erreicht"), keine
Kanten — was gestern fällig war, findet der Lauf von heute noch. Der ausgefallene
Tag wird deshalb nicht erzeugt, sondern **ausgewiesen**: die Lücke zwischen zwei
Läufen ist sichtbar zu machen, sonst wäre „nichts gemeldet" nicht von „nicht
gelaufen" zu unterscheiden.

**Der ausgebliebene Lauf wird gemeldet.** Dass eine Lücke sichtbar ist, genügt
nicht — sie muss jemandem auffallen. Der Lauf, der eine Lücke schließt, meldet
sie deshalb als eigenen Befund:

| Ausgefallene Tage | Ergebnis | Adressat |
|---|---|---|
| 1 bis `nightlyRunMissingWarningDays` − 1 | Information | `MD` |
| `nightlyRunMissingWarningDays` (3) oder mehr | Warnung, Eskalationsanlass „Nächtlicher Lauf ausgeblieben" (2.4) | `MD` → `MA` |

Der Schwellenwert ist Festwert des Regelwerks (5.0). Die Stufung trennt den
Betriebsfall vom Fehler: **eine** ausgefallene Nacht ist eine Wartung, **drei**
sind ein defekter Zeitplan. Die Meldung nennt die ausgefallenen Tage, nicht nur
ihre Zahl — eine Frist, die in dieser Zeit erreicht wurde, ist nachzusehen.

| Festwert | Bezeichner | Wert | Wirkung |
|---|---|---|---|
| Warnschwelle ausgebliebener Läufe | `nightlyRunMissingWarningDays` | 3 Tage | ab hier Warnung statt Information, Eskalation an `MA` |

> **Das System kann sein eigenes Schweigen nicht melden.** Die Nachricht über
> einen ausgebliebenen Lauf entsteht im Lauf — also erst, wenn er wieder läuft.
> Bleibt er weg, bleibt auch sie weg. Das ist keine Lücke der Rechenvorschrift,
> sondern dieselbe Grenze wie bei einer nicht eingetragenen Erlaubnis: ein
> Verfahren erkennt nicht, was ihm niemand sagt. Wer den Ausfall **während** des
> Ausfalls bemerken will, braucht eine Überwachung **außerhalb** des Systems.
> Das System stellt ihr die Tatsachen: der Zugang unten gibt den fälligen
> Stichtag, die ausgefallenen Tage und die daraus folgende Stufe aus, ohne
> etwas auszulösen. Welche Überwachung das ist, hängt wie der Planer vom Hoster
> ab (*offene Frage 2*).

**Wer den Lauf auslöst.** Zwei Wege, ein Ergebnis. Der Vendor-Manager-Administrator
stößt ihn von Hand an (2.3); daneben gibt es einen Zugang für einen **Planer
außerhalb des Systems**, der ihn zur Fälligkeitszeit aufruft. Das System führt
**keine eigene Uhr**: ein Anwendungsprozess ist kein Planer, und ein zweiter
Prozess, der wartet, wäre eine zweite Quelle der Wahrheit über die Zeit. Welcher
Planer das ist, hängt vom Hoster ab (*offene Frage 2*) und steht nicht in diesem
Kapitel. In beiden Fällen ist der Handelnde im Protokoll der **Systemlauf** und
kein Benutzer (4.0, Regel 10): den Lauf löst keine fachliche Entscheidung aus,
auch wenn ein Mensch den Knopf drückt.

**Was der nächtliche Lauf nicht leistet.** Er kennt nur, was gemeldet ist. Eine
Arbeitskampfanzeige, die niemand einstellt, erzeugt keine Warnung (5.3.2); eine
Erlaubnis, die die Behörde widerrufen hat, ohne dass es jemand einträgt, gilt im
System weiter. Das ist keine Lücke der Rechenvorschrift, sondern die Grenze des
Systems, und sie gehört in die Organisationsverträge mit Kunden und Lieferanten
(Mitteilungspflichten), nicht in dieses Kapitel.

#### 5.5.2 Die drei Ergebnisarten und ihre Wirkung

Die Definitionen aus 4.7 gelten unverändert und werden hier **bestätigt**:

| Ergebnisart | Bezeichner | Wirkung |
|---|---|---|
| Information | `info` | Der Übergang findet statt. Das Ergebnis wird am Objekt vermerkt und protokolliert. Keine Benachrichtigung, kein Eskalationsanlass |
| Warnung | `warning` | Der Übergang findet statt, erzeugt eine Benachrichtigung an die zuständige Rolle und einen Eskalationsanlass (2.4) |
| Sperre | `block` | Der Übergang findet **nicht** statt. Der Vorgang bleibt in seinem Zustand. Übersteuerung nur nach 5.5.4, nicht vertretbar (2.4, Regel 8) |

Ergänzend legt dieses Kapitel fest:

1. **Jedes Ergebnis wird vermerkt und protokolliert.** Am Vorgang, wo Kapitel 3
   ein Feld führt (`assignmentExtension.ruleCheckResult`, 3.7), sonst als
   Audit-Eintrag mit `ruleRef` und `result` (3.12). Auch eine Information wird
   protokolliert — der Nachweis, dass geprüft wurde, ist Teil des Nachweises
   (5.4.7).
2. **Das strengste Ergebnis gewinnt, alle werden einzeln geführt.**
   `block` > `warning` > `info`. Ein Sammelergebnis „drei Befunde" wäre nicht
   abarbeitbar: jede Feststellung nennt ihre Prüfung, ihren Gegenstand und das
   fehlende oder verletzte Datum.
3. **Eine Warnung verfällt nicht.** Sie bleibt am Vorgang, bis ihr Grund
   entfällt, und wird im nächtlichen Lauf erneut festgestellt. Es gibt kein
   „Wegklicken" — eine Warnung, die man schließen kann, ohne den Grund zu
   beheben, ist eine Information mit falschem Namen.
4. **Eine Sperre ist kein Zustand** (4.0, Regel 5). Sie erzeugt keinen Status,
   keine Kennzeichnung am Objekt und keine Wiedervorlage. Einzige Ausnahme im
   System bleibt `blocked` beim Lieferanten (4.6), und das ist eine Aussage über
   die Organisation, kein Prüfergebnis.
5. **Eine Sperre ist nur dort richtig, wo ein Weg offensteht, sie rechtmäßig
   aufzulösen.** Dieses Kriterium trägt die Änderungen in 5.5.5: wo die Sperre
   einen Weg hat — einen Nachweis beibringen, einen Wert eintragen, einen
   kürzeren Zeitraum wählen, eine Erklärung einholen —, ist sie das richtige
   Mittel. Wo sie keinen hat, weil der Sachverhalt in der Vergangenheit liegt
   und nicht mehr änderbar ist, bestraft sie die Falschen und blockiert
   Vorgänge, die niemandem helfen. Dann ist das Mittel die **Feststellung mit
   Pflicht-Eskalation**.
6. **Sichtbarkeit gilt auch für Prüfergebnisse** (2.3). Ein Ergebnis an einen
   Lieferanten enthält nur den eigenen Vorgang, nie die Einsatzhistorie bei
   anderen Lieferanten und nie das Entgeltgefüge des Entleihers. Ein Ergebnis an
   einen Kunden enthält den Fristenstand, nicht die Historie bei anderen Kunden.
   Die Zählung findet beim Vendor Manager statt; beide Seiten erfahren das **Ergebnis
   zu ihrem Vorgang** (2.3, Regel 4).

#### 5.5.3 Stichtagslogik und rückwirkende Änderungen

**Stichtagslogik** steht in 5.0 (Stichtag, Prüfzeitraum, Fristenarithmetik,
Lesen zeitraumbezogener Stammdaten mit dem Stichtag). Zwei Festlegungen kommen
hier hinzu:

1. **Abgeleitete Felder werden neu berechnet, nie fortgeschrieben.** Sie sind
   ein Abbild des Rechenergebnisses zum letzten Prüfzeitpunkt, kein eigener
   Datenbestand. Jede Prüfung rechnet sie aus den Eingangsdaten neu; ein
   inkrementelles Weiterzählen wäre nach der ersten Korrektur falsch.
2. **Dieselbe Prüfung mit demselben Stichtag und derselben Datenlage liefert
   dasselbe Ergebnis.** Das ist die Bedingung dafür, dass die Szenarien in
   `tests/aueg/` überhaupt ausführbar sind, und der Grund, aus dem „heute" nie
   Stichtag ist (5.0).

**Rückwirkende Änderungen** sind der Normalfall, nicht die Ausnahme: ein
tatsächliches Ende wird nachgetragen, eine Unterbrechung nachgemeldet, eine
Personenidentität später bestätigt, ein Vergleichsentgelt rückwirkend gepflegt.
Dafür gilt:

| Regel | Festlegung |
|---|---|
| **R1 Neuberechnung** | Eine rückwirkende Änderung löst die Neuberechnung der abgeleiteten Felder an **allen** betroffenen Objekten aus — bei den Ketten aus 5.1 und 5.2 an **jedem** Einsatz der Kette, nicht nur am geänderten |
| **R2 Kein Rückbau von Übergängen** | Ein Übergang, der bei seiner Ausführung zulässig war, bleibt wirksam. Endzustände sind endgültig (4.0, Regel 9). Es gibt keine rückwirkende Sperre und keinen automatischen Rückschritt |
| **R3 Feststellung statt Sperre** | Legt eine rückwirkende Änderung einen Verstoß in der **Vergangenheit** offen, ist das Ergebnis eine **Warnung mit Pflicht-Eskalation** an `MA`, nie eine Sperre: es gibt nichts mehr zu sperren. Der Befund bleibt als Audit-Eintrag mit `ruleRef` dauerhaft erhalten (3.12) |
| **R4 Keine Entwertung abgerechneter Vorgänge** | Genehmigte Stundenjournale und freigegebene Abrechnungsaufstellungen werden nicht rückwirkend entwertet. Änderungen laufen über Korrekturfassung (4.4) und Storno mit Nachaufstellung (4.5) |
| **R5 Wirkung nach vorn** | Die neue Lage gilt für **jede folgende** Prüfung. Ist `maxDurationEndDate` durch die Korrektur in die Vergangenheit gerückt, sind der nächste Einsatzstart, die nächste Wiederaufnahme und die nächste Verlängerung gesperrt — ohne dass der laufende Einsatz still beendet wird |
| **R6 Nicht übersteuerbar** | Eine Feststellung nach R3 ist keine Sperre und damit nicht übersteuerbar. Sie kann nur dadurch entfallen, dass die Datenlage berichtigt wird — und dann ist sie keine Feststellung mehr, sondern ein weiterer Audit-Eintrag |
| **R7 Protokollpflicht** | Die Änderung selbst trägt `changedFields` und bei Korrekturen eine Pflichtbegründung (3.12, Fußnote [28]). Die ausgelöste Neuberechnung trägt `ruleRef` |

#### 5.5.4 Übersteuerung einer Sperre

> ***Offene Frage 10*** — **wie Ausnahmen von AÜG-Sperren fachlich genehmigt
> werden, ist nicht entschieden.** Dieser Abschnitt ist deshalb zweigeteilt: die
> **Invarianten** gelten unabhängig von der Antwort, das **Verfahren** ist als
> Provisorium gekennzeichnet und wird mit der Antwort ersetzt. Keine andere
> Festlegung dieses Kapitels hängt von der Antwort ab.

**Grundsatz.** Eine Übersteuerung ist das letzte Mittel. Sie ist zulässig, wenn
**alle drei** Bedingungen erfüllt sind:

- **(a) Die Sperre beruht auf einer Angabe, die nachweislich unrichtig oder
  unvollständig ist** — ein falsches Datum, eine falsch verknüpfte
  Personenidentität, eine nicht erfasste Unterbrechung, ein vorliegender, aber
  nicht eingestellter Nachweis.
- **(b) Die Berichtigung der Angabe ist nicht rechtzeitig möglich.**
- **(c) Die Überlassung wäre nach richtiger Datenlage zulässig.**

**Fehlt (c), ist die Sperre nicht übersteuerbar.** Dann ist der Vorgang zu
unterlassen. Das ist der entscheidende Satz dieses Abschnitts: Eine
Übersteuerung korrigiert eine **falsche Datenlage**, sie erlaubt keine
**rechtswidrige Überlassung**. Wer 18 Monate ausgeschöpft hat, verlängert nicht
per Übersteuerung — der zulässige Weg ist die tarifliche Öffnungsklausel als
Konfiguration (5.1.2), ein anderer Entleiher oder das Ende der Überlassung.

**Übersteuerbarkeit je Prüfung**

| Prüfung | Übersteuerbar | Begründung |
|---|---|---|
| P1 Höchstüberlassungsdauer | **ja**, nach (a) bis (c) | Die Zählung beruht auf Daten, die falsch sein können: eine fehlerhafte Identitätsverknüpfung, ein falsches Enddatum, eine nicht erfasste Unterbrechung. Die Begründung nennt die Tatsache, die das System falsch führt — nicht „wird ausnahmsweise zugelassen" |
| P2 Unterbrechung | **ja**, nach (a) bis (c) | Dito; betrifft vor allem nicht erfasste oder falsch datierte Unterbrechungen |
| P3 Equal-Pay-Frist | nein | P3 sperrt nicht |
| P4 Vergleichsentgelt | **nein** | Der Weg ist die **Ergänzung des Werts** durch den Entleiher (3.3). Eine Sperre mit offenem Weg wird nicht übersteuert, sondern aufgelöst |
| P5 Branchenzuschlag | nein | P5 sperrt nicht |
| P6 Drehtür | **nein** | Der Treffer selbst sperrt nicht (5.3.1). Die Sperre bei fehlender Erklärung wird durch die Erklärung aufgelöst |
| P7 Arbeitskampf | **nein** | Die gesetzliche Ausnahme ist die **Zusicherung** nach § 11 Abs. 5 Satz 2 AÜG — ein eigener, dokumentierter Sachverhalt, keine Abweichung von der Regel. Eine Übersteuerung wäre eine dokumentierte Rechtsverletzung |
| P8 Kennzeichnung und Konkretisierung | **nein** | Die Konkretisierung wird **nachgetragen**. Nach dem ersten Überlassungstag ist sie nicht heilbar — und dann hilft auch keine Übersteuerung (§ 1 Abs. 1 Sätze 5, 6; § 9 Abs. 1 Nr. 1a AÜG) |
| P9 Erlaubnis | **ja**, eng | Nur im Fall (a): die Erlaubnis **besteht**, ist aber nicht eingestellt oder noch nicht anerkannt. Eine Übersteuerung bei **fehlender** Erlaubnis ist nach (c) ausgeschlossen |
| P10 Pflichtnachweise | **ja**, eng | Dito: der Nachweis liegt vor, ist aber nicht erfasst. Bei tatsächlich fehlendem Nachweis greift (c) nicht |
| P11 Arbeitsverhältnis | **ja**, eng | Nur im Fall (a): der Arbeitsvertrag besteht, ist aber im System nicht erfasst |

**Invarianten** — sie gelten unabhängig von der Antwort auf Frage 10:

1. **Vorgangsbezogen und einmalig.** Eine Übersteuerung gilt für **genau einen
   Übergang** eines **genau benannten** Objekts. Es gibt keine Übersteuerung
   einer Regel, eines Lieferanten, eines Kunden oder eines Zeitraums, und keine
   dauerhafte Ausnahme. Wird derselbe Übergang später erneut versucht, braucht
   er eine neue Übersteuerung.
2. **Pflichtbegründung mit Tatsachenbezug.** Die Begründung nennt die übersteuerte
   Prüfung (`ruleRef`), die Angabe, die das System unrichtig führt, und die
   Tatsache, die stattdessen gilt. Ein Freitext ohne Tatsachenbezug erfüllt die
   Bedingung (a) nicht. Protokolliert wird mit `reason` (3.12, Pflicht bei
   Übersteuerung).
3. **Vier-Augen und nicht vertretbar.** Nicht durch dieselbe Person, die den
   Vorgang erstellt, beantragt oder eingereicht hat (2.4, Regel 5), und **nicht
   in Vertretung** (2.4, Regel 8).
4. **Eskalationspflicht.** Jede Übersteuerung wird `MA` angezeigt
   (Eskalationsanlass „AÜG-Sperre blockiert einen Vorgang", 2.4) und ist
   Gegenstand des Berechtigungsreviews (6.8).
5. **Vollständige Protokollierung.** Zwei Audit-Einträge entstehen: der
   abgelehnte Übergang mit `result = blocked` und der vollzogene Übergang mit
   `result = success`, `ruleRef` und `reason` (3.12). Die Spur zeigt, dass eine
   Sperre bestand — nicht nur, dass ein Übergang geschah.
6. **Keine Heilung der Rechtslage.** Eine Übersteuerung ändert nichts an der
   Rechtsfolge eines Verstoßes. Sie dokumentiert eine Entscheidung; sie ersetzt
   keine Erlaubnis, keinen Nachweis und keine Frist.

**Provisorisches Verfahren bis zur Antwort auf Frage 10.** Übersteuern darf
**nur `MA`**, einzeln, mit Pflichtbegründung nach Invariante 2, unter
Invarianten 3 bis 6. `MD` darf nicht übersteuern — er darf eskalieren (2.4).
Alle Übersteuerungen werden beim Vendor Manager in einer eigenen Übersicht geführt.

Was die Antwort auf Frage 10 noch zu entscheiden hat — und was sich dadurch
**nur** am Verfahren ändert, nicht an den Invarianten:

| Offen | Mögliche Antworten | Was sich ändert |
|---|---|---|
| Wer genehmigt? | `MA` allein · `MA` mit zweiter Person · eine eigene Funktion (Rechtsabteilung, Compliance) · Mitwirkung des Entleihers | Rolle und ggf. eine Spalte in 2.2; eine neue Rolle in 2.1 |
| Vorab oder nachträglich? | Vorabgenehmigung vor dem Übergang · nachträgliche Bestätigung innerhalb einer Frist | Reihenfolge der beiden Audit-Einträge aus Invariante 5 |
| Befristet? | Übersteuerung mit Nachfrist, in der das fehlende Datum beizubringen ist · ohne Frist | Eine Fristüberwachung im nächtlichen Lauf (5.5.1) als weitere Zeile |
| Eigenes Objekt? | Audit-Eintrag genügt (heute) · eigenes Objekt `override` mit Antrag, Entscheidung und Frist | Ein Objekt in Kapitel 3 und eine Zeile in 2.2; 3.12 trägt heute nur den Eintrag mit `reason` |

#### 5.5.5 Bestätigung der Ergebnisarten in 4.7

4.7 bezeichnet die Spalte „Ergebnisart" ausdrücklich als **Vorschlag aus Sicht
der Statusmodelle**, der in 5.5 bestätigt oder geändert wird; M2 führt dies als
eigenen Punkt („Entscheidung, welche Prüfung sperrt und welche nur warnt"). Die
Entscheidung ist hiermit getroffen und **in 4.7 nachgezogen**: die Spalte dort
heißt jetzt „Ergebnisart" ohne den Zusatz „Vorschlag" und trägt die Werte
dieses Abschnitts.

**38 der 44 Zeilen sind bestätigt. Sechs sind geändert. Vier Zeilen sind neu.**
Alle Änderungen folgen demselben Kriterium (5.5.2, Nummer 5): eine Sperre ist
nur dort richtig, wo ein Weg offensteht, sie rechtmäßig aufzulösen.

**Bestätigt ohne Änderung**

| Zeilen | Prüfung und Ergebnisart | Bestätigung |
|---|---|---|
| Q01, Q02 | P8 an der Bedarfsanfrage, Information / Warnung | Die Anfrage ist kein Überlassungsvertrag; die formale Vorprüfung ist richtig platziert. Die Sperre gehört an den Einsatz (neu: Q45, Q46) |
| Q03 | P1 Vorschau ohne Person, Information | Ohne Person gibt es keine Kette; die Aussage ist eine Rechnung über den angefragten Zeitraum, keine Feststellung über eine Überlassung |
| Q04 | P9 je Einladung, **Sperre** | Weg offen: gültige Erlaubnis oder anderer Lieferant. Wirkt **je Einladung**, nicht auf die ganze Ausschreibung (5.4.1) |
| Q05 | P7 beim Ausschreiben, Warnung | Zum Zeitpunkt der Ausschreibung steht nicht fest, ob der Arbeitskampf beim Einsatzstart noch läuft. Die Sperre greift beim Start (Q22) |
| Q06 | P9 bei der Einladung, **Sperre** | Weg offen wie Q04 |
| Q07 | P1 Warnschwelle am Profilvorschlag, Warnung | Vorprüfung; die Sperre greift bei der Zusage (Q11) |
| Q08 | P6 am Profilvorschlag, Warnung | Vorprüfung mit Entgeltfolge, kein Einsatzverbot (5.3.1) |
| Q09 | P11 am Profilvorschlag, Warnung | Das Arbeitsverhältnis muss am ersten Überlassungstag bestehen, nicht beim Vorschlag (5.3.4) |
| Q10 | P10 am Profilvorschlag, Information | Entspricht der Entscheidung zu Frage 20 (3.10: „Q10 bleibt Information") |
| Q11 | P1 bei der Zusage, **Sperre** | Weg offen: kürzerer Zeitraum, anderer Entleiher, tarifliche Öffnung als Konfiguration |
| Q14 | P1 beim Anlegen des Einsatzes, **Sperre** | Dito |
| Q16 | P9 beim Anlegen des Einsatzes, **Sperre** | Weg offen: Erlaubnis für den geplanten Zeitraum |
| Q18 | P4 beim Anlegen des Einsatzes, Warnung | Die Fälligkeit liegt beim Anlegen regelmäßig in der Zukunft; die Sperre greift, wenn sie erreicht ist (Q36, neu Q48) |
| Q19 | P5 beim Anlegen des Einsatzes, Information | Das Schema wirkt auf Zuschlagsstufen, nicht auf die Zulässigkeit der Überlassung |
| Q20 | P9 am Einsatzstart, **Sperre** | Weg offen; Überlassung ohne Erlaubnis ist der Kernfall von § 9, § 10 AÜG |
| Q21 | P10 am Einsatzstart, **Sperre** | Entspricht der Entscheidung zu Frage 20 (3.10). Weg offen: Nachweis beibringen |
| Q22 | P7 am Einsatzstart, **Sperre** | Weg offen: Zusicherung nach § 11 Abs. 5 Satz 2 oder späterer Start (5.3.2) |
| Q23 | P1 am Einsatzstart, **Sperre** | Weg offen: nicht starten, kürzer planen |
| Q24, Q25 | P2 bei Unterbrechung und Wiederaufnahme, Information | Die Unterbrechung wird erfasst und bewertet; sie entzieht nichts |
| Q27 | P1 und P3 beim Abschluss, Information | Abschlussstand, Dokumentationszweck |
| Q28, Q29 | P1 und P3 bei der Genehmigung der Verlängerung, Warnung | Vorschau für die Kundenseite; die Sperre greift bei der Wirksamkeit (Q30) |
| Q30 | P1 bei der Wirksamkeit, **Sperre** | Weg offen: kürzeres `newEndDate` (4.3.2 nennt diese Sperre ausdrücklich) |
| Q31 | P9 bei der Wirksamkeit, **Sperre** | Weg offen: Erlaubnis für den verlängerten Zeitraum |
| Q32 | P4 bei der Wirksamkeit, Warnung | Die Fälligkeit kann im verlängerten Zeitraum erst entstehen; die Sperre greift am Journal (Q36) |
| Q33 | P1 beim Einreichen des Journals, Warnung | Die Zeiten sind erbracht; das Einreichen festzustellen ist richtig, es zu verhindern nicht |
| Q34 | P3 beim Eröffnen der Freigabe, Warnung | Hinweis an die genehmigende Rolle |
| Q36 | P4 bei der Journalgenehmigung, **Sperre** | **Bestätigt mit Präzisierung:** Sperre nur, wenn **kein verwendbarer** Eintrag vorliegt. Ein Eintrag mit `wageSource = estimate` lässt den Übergang zu und erzeugt eine Warnung (3.3, 5.2.4). Der Unterschied zu Q35: hier steht ein zumutbarer Weg offen — der Entleiher trägt den Wert nach, und das ist seine Pflicht aus 3.3 |
| Q37 | P10 Unterweisung bei der Journalgenehmigung, Warnung | Entspricht der Entscheidung zu Frage 20 (3.10: „Q37 bleibt Warnung") |
| Q38 | P9 an der Aufstellung, Warnung | Erbrachte Leistung wird abgerechnet; der Befund wird dokumentiert, die Abrechnung nicht blockiert |
| Q39 | P4 an der Aufstellung, Warnung | Dito |
| Q40 | P5 an der Aufstellung, Information | Plausibilität der Stufe, nicht der Höhe (5.2.5) |
| Q41, Q42 | P9 und P10 beim Freischalten des Lieferanten, **Sperre** | Weg offen: Erlaubnis und Nachweise. Entspricht der Entscheidung zu Frage 20 (3.10) |
| Q43, Q44 | P9 und P10 beim Entsperren und Reaktivieren, **Sperre** | Dito; zusätzlich gebunden an das Vier-Augen-Prinzip aus Fußnote [5] |

**Geändert**

| Zeile | Vorschlag in 4.7 | Entscheidung | Begründung |
|---|---|---|---|
| **Q12** | P6 bei der Zusage: **Sperre** | **Warnung** bei Treffer; **Sperre** nur, wenn die Erklärung zur Vorbeschäftigung fehlt | § 8 Abs. 3 AÜG untersagt die Überlassung **nicht** — er nimmt dem Verleiher die tarifliche Abweichung. Rechtsfolge ist Equal Pay ab dem ersten Überlassungstag (5.3.1, Schritt 5). Eine Sperre würde einen zulässigen Einsatz verhindern **und** die Entgeltfolge verschweigen, auf die es ankommt. Die Sperre bei **fehlender Erklärung** bleibt, weil dann die Tatsachengrundlage fehlt und ein zumutbarer Weg offensteht |
| **Q15** | P6 beim Anlegen des Einsatzes: **Sperre** | wie Q12 | Dieselbe Begründung |
| **Q13** | P11 bei der Zusage: **Sperre** | **Warnung** | Das Arbeitsverhältnis beim Verleiher muss **am ersten Überlassungstag** bestehen (§ 1 Abs. 1 Satz 1 AÜG); 3.6 verweist den Prüfzeitpunkt ausdrücklich auf 5.3. Die Zusage ist eine Auswahlentscheidung, kein Überlassungsbeginn — der Arbeitsvertrag wird in der Branche regelmäßig **für** den Einsatz geschlossen. Eine Sperre hier macht den Regelfall unmöglich, ohne eine unzulässige Überlassung zu verhindern. Die Sperre wandert an den Einsatzstart (neu: Q47) |
| **Q17** | P11 beim Anlegen des Einsatzes: **Sperre** | **Warnung** | Dieselbe Begründung: der Einsatz wird geplant, nicht begonnen |
| **Q26** | P1 bei der Wiederaufnahme: „Warnung bei Überschreitung" | **Sperre**, wenn `maxDurationEndDate` am ersten Wiederaufnahmetag bereits erreicht ist; **Warnung**, wenn das Fristende im geplanten Restzeitraum liegt, aber noch nicht erreicht ist | `interrupted` → `active` ist ein **Überlassungsbeginn** wie `planned` → `active`, und dort ist die Überschreitung eine Sperre (Q23). Eine Warnung würde genau die Überlassung zulassen, die Q23 verhindert — ein Widerspruch innerhalb desselben Statusmodells. Weg offen: nicht wieder aufnehmen |
| **Q35** | P1 bei der Journalgenehmigung: **Sperre** | **Warnung mit Pflicht-Eskalation** an `MA` | Die Zeiten sind **erbracht**. Eine Sperre der Genehmigung verhindert nicht die Überlassung — die liegt in der Vergangenheit —, sondern nur die Abrechnung geleisteter Arbeit; sie belastet den Leiharbeitnehmer und den Lieferanten für einen Fehler, der beim Vendor Manager entstanden ist, und erzeugt ein hängendes Journal, der nach 4.5 die ganze Abrechnungsperiode aufhält (*offene Frage 24*). Die Sperre gehört an den Überlassungsbeginn (Q23, Q26) und an die Verlängerung (Q30), nicht an die Zeitgenehmigung. Der Verstoß wird festgestellt, protokolliert und eskaliert (R3 in 5.5.3) |

**Neu**

| Zeile | Objekt | Übergang | Prüfung | Prüfgegenstand | Ergebnisart | Begründung |
|---|---|---|---|---|---|---|
| **Q45** | Einsatz | → `planned` | P8 | Kriterien K1 bis K4 aus 5.3.3: aktiver Überlassungsvertrag mit gesetzter Bezeichnung, Kandidat, eigene `activityDescription`, Standort und Beginn | **Sperre** | 4.3.1 führt „eigene `activityDescription` (nicht nur ein Verweis, 5.3)" schon als Vorbedingung, 4.7 hatte dafür aber keine Zeile. Die Kennzeichnungs- und Konkretisierungspflicht hat die schärfste Rechtsfolge im AÜG (§ 9 Abs. 1 Nr. 1a, § 10 Abs. 1) und war in der Tabelle nur an der Bedarfsanfrage geprüft |
| **Q46** | Einsatz | `planned` → `active` | P8 | Kriterium K5: Konkretisierung liegt **vor** dem ersten Überlassungstag vollständig vor; K1 bis K4 erneut | **Sperre** | Nach dem ersten Überlassungstag ist der Verstoß nicht heilbar. Dies ist der einzige Zeitpunkt, an dem die Prüfung noch etwas verhindern kann |
| **Q47** | Einsatz | `planned` → `active` | P11 | `employmentStatusWithSupplier = employed` und `employedSince` ≤ erster Überlassungstag | **Sperre** | Trägt die Sperre, die aus Q13 und Q17 entfernt wurde, an den richtigen Zeitpunkt (5.3.4). Ohne diese Zeile gäbe es für P11 keine Sperre mehr — das wäre eine Abschwächung, keine Verschiebung |
| **Q48** | Einsatz | `planned` → `active` | P4 | `equalPayDueDate` liegt am oder vor dem ersten Überlassungstag und `comparableWage` ist nicht gesetzt | **Sperre** | Equal Pay ab dem ersten Tag ist der Regelfall in drei Lagen: fehlender Verleihertarif (5.2.2, Fall 1), greifende Drehtürklausel (5.3.1) und eine Kette, deren Fälligkeit längst erreicht ist. In allen drei Fällen ist `comparableWage` ab dem ersten Tag Pflicht (3.7), und der Weg steht offen: der Entleiher trägt den Wert nach |

**Keine Zeile wurde entfernt und keine umbenannt.** Die Nummern Q01 bis Q44
behalten ihren Gegenstand; Q45 bis Q48 setzen die Zählung fort. Die Prüfungen
heißen weiter P1 bis P11.

#### 5.5.6 Zusammenfassung: welche Prüfung sperrt

| Prüfung | Sperrt bei | Warnt bei | Informiert bei |
|---|---|---|---|
| P1 Höchstüberlassungsdauer | Q11, Q14, Q23, Q26, Q30 | Q07, Q28, Q33, Q35, Schwellen (5.1.6) | Q03, Q27 |
| P2 Unterbrechung | — | — | Q24, Q25 |
| P3 Equal-Pay-Frist | — | Q29, Q34 | Q27 |
| P4 Vergleichsentgelt | Q36, Q48 | Q18, Q32, Q39 | — |
| P5 Branchenzuschlag | — | fehlende Einsatzbranche (5.2.5) | Q19, Q40 |
| P6 Drehtür | Q12, Q15 **nur bei fehlender Erklärung** | Q08, Q12, Q15 bei Treffer | — |
| P7 Arbeitskampf | Q22 | Q05, N4 | — |
| P8 Kennzeichnung | Q45, Q46 | Q02 | Q01 |
| P9 Erlaubnis | Q04, Q06, Q16, Q20, Q31, Q41, Q43, Q44 | Q38, N1 | — |
| P10 Pflichtnachweise | Q21, Q42, Q43, Q44 | Q37, N5 | Q10 |
| P11 Arbeitsverhältnis | Q47 | Q09, Q13, Q17 | — |

**Sieben Prüfungen sperren den Einsatzstart** (`planned` → `active`): P9 (Q20),
P10 (Q21), P7 (Q22), P1 (Q23) und — neu — P8 (Q46), P11 (Q47) und P4 (Q48). Das
ist beabsichtigt: der erste Überlassungstag ist der Zeitpunkt, an dem jede
AÜG-Regel noch etwas verhindern kann und nach dem keine mehr etwas heilt.

## 6. Datenschutz und Löschfristen

- 6.1 Rollen nach DSGVO: Verantwortlicher, Auftragsverarbeiter, gemeinsame
  Verantwortlichkeit im MSP-Modell — TODO
- 6.2 Verzeichnis der Verarbeitungstätigkeiten (Gliederung) — TODO
- 6.3 Datenkategorien und Rechtsgrundlagen je Objekt — TODO
- 6.4 Datenminimierung: welche Kandidatendaten der Kunde überhaupt sieht
  (Pseudonymisierung von Profilen) — **ausgearbeitet**, siehe 6.4 unten
- 6.5 Löschfristen je Datenkategorie (abgelehnte Kandidaten, beendete
  Einsätze, Abrechnungsaufstellungen als Nachweis der Gebührenbemessung) —
  TODO. **Die handels- und steuerrechtliche Aufbewahrungspflicht trifft das
  System nicht mehr unmittelbar:** sie trifft die Rechnung des Verleihers, und
  die entsteht außerhalb (1.2, 3.9). Was bleibt, ist die eigene Nachweisfrist
  der Gebührenbemessung — und die ist hier zu bestimmen, nicht aus § 147 AO
  abzuschreiben.
- 6.6 Löschkonzept: Löschung vs. Anonymisierung vs. Sperrung, Umgang mit
  Protokoll- und Audit-Daten — TODO
- 6.7 Betroffenenrechte: Auskunft, Berichtigung, Löschung, Übertragbarkeit —
  Umsetzung im System — TODO
- 6.8 Technische und organisatorische Maßnahmen: Mandantentrennung,
  Verschlüsselung, Zugriffsprotokollierung, Berechtigungsreview — TODO.
  Festgelegt ist bereits: die **Zustellung** einer Benachrichtigung per E-Mail
  (3.14) geht nur über einen Transport mit Verschlüsselung, und ohne
  konfigurierten Mailweg geht nichts hinaus.
- 6.9 Hosting: Serverstandort Deutschland/EU, AVV, Unterauftragnehmer — TODO.
  Dazu gehört der **Mailbetreiber**: mit dem Inhalt der Benachrichtigung
  (3.14) verlässt ein mittelbar personenbezogener Text das System, der
  Vendor Manager des Mailwegs ist damit Auftragsverarbeiter und unterliegt AVV und
  Serverstandort wie der Hoster selbst (*offene Frage 2*).
- 6.10 Umgang mit Testdaten (nur synthetisch, siehe CLAUDE.md) — TODO

### 6.4 Datenminimierung am Profilvorschlag

**Gegenstand.** Welche Angaben zu einer Person der **Kunde** sieht, solange der
Profilvorschlag die Offenlegungsstufe `pseudonymized` trägt — also **vor** der
Zusage (3.6, 4.2.3). Nach der Zusage braucht der Entleiher die Klardaten: er
führt die Person fachlich, unterweist sie und trägt die Arbeitsschutzpflichten.

**Die Liste** (Entscheidung zu *Frage 40*, fachliche Prüfung vom 27.11.2026):

| Angabe | Vor der Zusage | Bezeichner (3.6) |
|---|---|---|
| Vorname | **sichtbar** | `givenName` |
| Nachname | **verdeckt** | `familyName`, `name` |
| Erster Buchstabe des Nachnamens | **sichtbar** — über das Pseudonym | `pseudonym` |
| Geburtsdatum | **sichtbar** | `dateOfBirth` |
| Geburtsort | **sichtbar** | `placeOfBirth` |
| Kontaktdaten | **verdeckt** | `contactEmail`, `contactPhone`, `contactData` |
| Erklärung zur Vorbeschäftigung | **sichtbar** | `previousEmployment*` |
| Qualifikationen | **sichtbar** | 3.10 |
| Verfügbarkeit | **sichtbar** | `availableFrom` |
| Kandidatennummer des Lieferanten | **dauerhaft verdeckt** | `candidateNumber` |
| Personenidentität | **dauerhaft verdeckt** | `workerIdentityId` ([43]) |

Die **Lieferantenidentität** ist sichtbar und hängt nicht an der Stufe
(Entscheidung zu *Frage 11*).

**Bildungsregel des Pseudonyms.** Vorbelegt ist **Vorname + erster Buchstabe
des Nachnamens** („Ahmet G.“). Das Pseudonym ist der Platz, an dem die Initiale
sichtbar wird — das Feld `familyName` bleibt verdeckt, damit nicht zwei Wege
zum selben Namen führen. Überschreiben darf es der Vendor Manager ([22]).

**Die Abwägung, ausdrücklich.** Vorname, Initiale, **volles Geburtsdatum** und
**Geburtsort** zusammen machen eine Person in der Praxis oft bestimmbar — es
ist genau der Merkmalssatz, mit dem der Vendor Manager selbst die Personenidentität
führt (3.6, *Frage 18*), nur ohne den vollen Nachnamen. Die Pseudonymisierung
vor der Zusage ist damit eine **Abschwächung der Zuordenbarkeit**, keine
Anonymisierung; die Angaben bleiben personenbezogene Daten im Sinne der DSGVO,
und 6.3 bindet sie an ihren Zweck. Die Entscheidung ist bewusst so getroffen:
der Entleiher trägt die Auswahlverantwortung mit und wählt nach Eignung,
Verfügbarkeit **und** Vorbeschäftigung (§ 8 Abs. 3, § 1 Abs. 1b AÜG) — ohne
Geburtsdatum lässt sich eine Vorbeschäftigung beim selben Entleiher
kundenseitig nicht einmal plausibilisieren. Die strengere Fassung (Geburtsdatum
nur als Jahr, kein Geburtsort) bleibt als Variante dokumentiert und ist eine
Konfiguration, keine Umschreibung dieses Kapitels.

**Was die Pseudonymisierung _nicht_ leisten muss.** Sie muss dem Kunden
**nicht** erlauben zu erkennen, ob derselbe Kandidat ihm schon einmal
vorgeschlagen wurde. Dieser Abgleich geschieht **beim Vendor Manager** über die
Personenidentität (3.6), die über Lieferanten hinweg verbindet; der
Doppelvorschlag wird dort sichtbar und nur dort (2.3 Regel 4; 4.2.3). Der Kunde
erfährt nicht einmal, dass eine Personenidentität existiert ([43]). Eine
Lockerung der Feldliste ist dafür also nicht erforderlich.

## 7. Offene Fragen

| # | Frage | Betrifft | Status |
|---|-------|----------|--------|
| 1 | Tech-Stack (Sprache, Framework, Datenbank, ORM) | gesamtes Projekt | **entschieden:** Next.js (App Router) mit TypeScript, PostgreSQL über Prisma — siehe CLAUDE.md |
| 2 | Konkreter Hoster und Betriebsmodell (Hetzner / IONOS / anderer DE-EU-Anbieter) | Kapitel 6.9 | **vertagt:** kein Hoster gewählt; der Prototyp läuft auf dem Entwicklungsrechner. Zustellung (3.14) und Planer (5.5.1) bleiben damit unkonfiguriert — beide sind gebaut und warten auf die Umgebung. Zu treffen ist die Wahl, **bevor** das System Daten außerhalb des Entwicklungsrechners führt; daran hängen AVV, Serverstandort und Mailbetreiber (6.8, 6.9). |
| 3 | Welcher Tarifvertrag ist zugrunde zu legen (iGZ/BAP, Branchenzuschläge)? | Kapitel 5.1, 5.2 | **entschieden:** Tarifwerk ist Konfiguration an der Tarifzuordnung (3.3), nicht verdrahtet; Kapitel 5 spezifiziert nur die Mechanik |
| 4 | Bekommen Leiharbeitnehmer einen eigenen Zugang (z. B. Zeiterfassung)? | Kapitel 2 | **entschieden:** **kein** eigener Zugang. Erfasst wird von `LD` oder vom Vendor Manager im Namen des Arbeitnehmers ([27]); die Fristenkette des Stundenjournals beginnt deshalb bei `LD` (2.4, 4.0). Keine Zugangsverwaltung für die überlassenen Personen, kein Login auf eine natürliche Person — und 2.4 Regel 8 bleibt, die die Rolle von der Vertretung ausnimmt. `AN` behält in 2.2 nur `L[4]`. |
| 5 | Mehrstufige Genehmigung der Stundenjournale: wie viele Stufen, welche Rollen? | Kapitel 3.1, 4.4 | **entschieden:** **je Kunde konfigurierbar** (`timesheetApprovalConfig`, 3.1). Vorbelegung sind **zwei** Stufen — zuerst die **Kundenseite**, dann der **Vendor Manager**. Die Vendor-Manager-Stufe tritt **hinzu**, sie ersetzt die Kundenentscheidung nicht (2.1, 2.4 Regel 3); welche Kundenrolle die erste Stufe trägt, ist *Frage 47* |
| 6 | Gutschriftverfahren oder Rechnungseingang des Lieferanten? | Kapitel 3.9 | **gegenstandslos (02.12.2026):** Das Gutschriftverfahren setzt voraus, dass der Vendor Manager Stunden beim Lieferanten **einkauft**. Das tut er nicht — der Verleiher rechnet selbst mit dem Entleiher ab, der Vendor Manager erhält eine Gebühr (1.2). Es gibt keine Lieferantenseite und damit kein Verfahren zu wählen. |
| 7 | Schnittstellen zu Fremdsystemen (ERP, Zeitwirtschaft, HR4YOU) im Prototyp? | Kapitel 1.4 | **entschieden** (korrigiert): **drei** Schnittstellen, und nur diese — (1) **Stundeneingang**: der Kunde liefert die Zeiten als **Stundenjournal**, das System liest sie ein; (2) **Verteilung an die Lieferanten**: die eingelesenen Zeiten werden je Einsatz dem Lieferanten zugeordnet und ihm bereitgestellt; (3) **Rechnungsvorschau**: aus den verteilten Zeiten entsteht die **Abrechnungsaufstellung** — Rechnungsvorschau für den Lieferanten, Prüfliste für den Kunden —, bevor der Verleiher seine Rechnung an den Entleiher stellt (3.9, berichtigt am 03.12.2026: hier stand „beider Belegseiten, bevor Gutschrift und Rechnung entstehen“). **Keine** Anbindung an ERP, Zeitwirtschaft oder HR4YOU; die Übergabe an Lohn und Buchhaltung bleibt außerhalb, und die Übergabe einer Benachrichtigung an ein Fremdsystem (3.14) entfällt weiterhin. <br>*Zuvor stand hier „keine Schnittstelle“. Das war falsch: Stunden werden heute ein- und überspielt, ohne diesen Weg ist der Prozess nicht abbildbar (fachliche Prüfung, 27.11.2026).* <br>**Umgesetzt am 03.12.2026**: der **Stundeneingang** (Schnittstelle 1) liest gelieferte Zeilen ein, legt daraus Zeitpositionen an und erfasst den Journaleingang (3.8); die **Verteilung** (Schnittstelle 2) braucht keinen eigenen Vorgang — das Journal gehört einem Einsatz, und dessen Lieferant sieht es ([7]); die **Rechnungsvorschau** (Schnittstelle 3) ist die Abrechnungsaufstellung aus 3.9. Offen bleibt die Lieferung als **Datei**: der Prototyp liest Text, weil es keine Ablage gibt (*offene Fragen 1 und 2*). |
| 8 | Werden mehrere Kunden eines MSP in einer Instanz oder getrennt betrieben? | Kapitel 1.3 | **entschieden:** **eine** Instanz für alle Kunden, getrennt über die Mandantengrenze (2.3). Der Vendor Manager braucht die Quersicht über Kunden und Lieferanten — Höchstüberlassungsdauer, Erlaubnisse, nächtlicher Lauf; getrennte Instanzen würden sie zerschneiden und die Lieferantendaten vervielfachen. Ein einzelner Kunde kann später in eine eigene Instanz gezogen werden; das Datenmodell verhindert es nicht. |
| 9 | Welche Kennzahlen muss das Reporting zwingend liefern? | Kapitel 3 | **entschieden:** **beide** Gruppen, die AÜG-Überwachung zuerst. Sie steht in 3.15; gerechnet wird sie aus Feldern, die das System schon führt, das Reporting ist also eine **Sicht** und keine zweite Rechnung. Die Betriebssteuerung folgt, wenn ihre Kennzahlen definiert sind. |
| 10 | Wie werden Ausnahmen von AÜG-Sperren fachlich genehmigt? | Kapitel 5.5 | **entschieden:** Der **Vendor-Manager-Administrator** (`MA`) lässt die gesperrte Handlung durch — mit **Pflichtbegründung** und **Befristung**. Nach Ablauf greift die Sperre von selbst wieder; alles im Protokoll (3.12). Kein eigenes Objekt, keine zweite Person: wer im Eilfall entscheidet, muss erreichbar sein. Die sechs Invarianten in 5.5.4 bleiben unberührt. Umsetzung offen — Befristung und Wiederaufleben der Sperre fehlen. |
| 11 | Erfährt der Kunde, welcher Lieferant ein Angebot oder einen Kandidaten stellt, oder tritt der MSP als einziger sichtbarer Vertragspartner auf? | Kapitel 2.2, 2.3 | **entschieden:** der **Lieferant ist für den Kunden sichtbar** — am Angebot, am Kandidaten und am Einsatz. Der Überlassungsvertrag nennt den Verleiher ohnehin (§ 1 AÜG), und der Entleiher trägt die Auswahlverantwortung mit. **Die Umsetzung verdeckt ihn heute** (Fußnoten [3] und [14], 2.3); die Änderung betrifft diese Fußnoten, die Projektion der Listen und ihre Tests und ist eine eigene Arbeitseinheit. Unberührt bleibt, dass kein Lieferant etwas über **andere** Lieferanten erfährt (2.3, Regel 4). |
| 12 | Wer verwaltet kundenseitige Benutzer und Vertretungen — der Vendor Manager oder eine zusätzliche kundenseitige Administratorrolle? | Kapitel 2.1, 2.2, 2.4 | **entschieden:** Benutzer und Rollenzuweisungen der Kundenseite legt der **Vendor Manager** (`MA`) an — keine zusätzliche Kundenadministratorrolle. Die **eigene Vertretung bei geplanter Abwesenheit** richtet der Rolleninhaber selbst ein, wie 2.4 Regel 7 es schon vorsieht ([45]); die unvorhergesehene Abwesenheit richtet der Vendor Manager ein. 2.1 und 2.2 bleiben damit unverändert. |
| 13 | Wie wird eine Organisation behandelt, die gleichzeitig Kunde und Lieferant ist (Mandantenzuordnung, Sichtbarkeit)? | Kapitel 2.3 | **entschieden:** **ausgeschlossen.** Eine Organisation trägt genau **einen** Mandantentyp (3.11). Ist dieselbe Firma Kunde **und** Lieferant, erhält sie zwei Mandanten mit eigenen Stammdaten und eigenen Zugängen. Grund: 2.3 entscheidet nach Mandant; ein Mandant mit zwei Typen würde jede Sichtbarkeitsregel auf den einzelnen Vorgang verlagern, und ein Lieferant könnte über seine Kundenrolle Einsätze fremder Lieferanten sehen. Die Anmeldekennung ist systemweit eindeutig (Frage 33), eine Person braucht in beiden Organisationen deshalb zwei. |
| 14 | Dürfen Kundenrollen (Bedarfsträger, Genehmiger) für mehrere Standorte und Kostenstellen eingeschränkt werden, und wer pflegt diese Zuständigkeit? | Kapitel 2.2, 3.1, 3.11 | **entschieden:** **ja** — die Zuständigkeit (`responsibilityScope`, 3.11) schränkt Kundenrollen auf Standorte und Kostenstellen ein, gepflegt vom **Vendor Manager** (wie die Benutzer selbst, Frage 12). Umgesetzt und geprüft; ein Bedarfsträger für einen Standort sieht die anderen nicht. |
| 15 | Wie wird das Vergleichsentgelt für Equal Pay geführt, und in welcher Form liefert der Entleiher es? | Kapitel 3.3, 3.7, 5.2 | **entschieden:** je Tätigkeit am Standort als `comparableWageEntry` (3.3), mit Herkunftsangabe; der Einsatz erbt den Wert |
| 16 | Granularität der Zeiterfassung: Zeitposition je Tag mit Stundensumme oder je Abschnitt mit Beginn, Ende und Pause? | Kapitel 3.8, 4.4 | **entschieden:** **beide**. Eine Position ist entweder Tagessumme oder Abschnitt (`entryForm`, 3.8), mehrere Abschnitte je Tag sind erlaubt. Die Form entscheidet, welche Zuschläge **ableitbar** sind: jeder Zuschlag trägt seine Herkunft `derived` oder `declared`, und die Zuschlagsart nennt ihre `derivationBasis`. Die Rundung ist *Frage 48* |
| 17 | Darf je Einsatz ein von der Preisliste abweichender Satz vereinbart werden, und wer genehmigt die Abweichung? | Kapitel 3.3, 3.5, 3.7 | **entschieden (neu gefasst, 02.12.2026):** Es gibt **einen** Verrechnungssatz je Qualifikation, im AÜV vereinbart und für alle Lieferanten gleich (1.2). Eine Abweichung im Einzelfall (Mangelberuf, Sonderschicht) genehmigen **beide Seiten**: der **Genehmiger des Kunden**, weil er sie zahlt, **und** der **Vendor-Manager-Administrator**. Pflichtbegründung, protokolliert (3.12). <br>**Spezifiziert am 03.12.2026** (*Frage 62*): Die Abweichung ist nur **nach oben** möglich; die Felder stehen am Einsatz (3.7) — `agreedHourlyRate`, `rateDeviationReason` und **zwei** Genehmigungsvermerke, einer je Seite. Im Angebot ist eine Abweichung nur eine Anfrage (3.5). <br>*Zuvor stand hier „der Kunde genehmigt sie nicht mit“. Das folgte dem Modell mit Ein- und Verkaufsseite und ist mit 1.2 entfallen.* Umsetzung offen — eigene Arbeitseinheit, zusammen mit *Frage 62*. |
| 18 | Führt der Vendor Manager eine Personenidentität über Lieferanten hinweg, und mit welchen Merkmalen? | Kapitel 3.6, 5.1, 5.3 | **entschieden:** ja; abschließender Merkmalssatz Name, Geburtsdatum, Geburtsort, manuelle Bestätigung, enge Zweckbindung (3.6). Rechtsgrundlage → Frage 25 |
| 19 | Sind mehrere gleichzeitige Einsätze derselben Person beim selben Kunden zulässig, und wie zählen sie auf die Höchstüberlassungsdauer? | Kapitel 3.7, 5.1 | **entschieden:** zulässig; gezählt werden Kalendertage der Überlassung an denselben Entleiher, überlappende Tage genau einmal |
| 20 | Welche Nachweisarten sind Pflicht, und blockiert ein fehlender Nachweis oder warnt er nur? | Kapitel 3.10, 5.4, 5.5 | **entschieden:** fester Katalog mit gestufter Wirkung — Sperre bei AÜG-Erlaubnis, Arbeitserlaubnis und Unterweisung am Standort, sonst Warnung oder Information (5.4) |
| 21 | Wird im Stundenjournal eine Abwesenheitsart geführt (z. B. „krank") oder nur „keine Arbeitsleistung"? Krankheit ist ein Gesundheitsdatum nach Art. 9 DSGVO. | Kapitel 3.8, 6.3 | **entschieden:** **nur produktive Zeiten**. `absenceType` entfällt ersatzlos — damit entsteht über die Zeiterfassung kein Gesundheitsdatum nach Art. 9 DSGVO. Folge: ein Tag ohne Position ist nicht von „noch nicht erfasst" zu unterscheiden; die Vollständigkeit ist eine **Erklärung** der erfassenden Seite, keine Rechnung (3.8, 4.4) |
| 22 | Wie lange werden Audit-Einträge aufbewahrt, und wie verhält sich das zum Löschanspruch der betroffenen Person? | Kapitel 3.12, 6.5, 6.6 | **entschieden:** **zehn Jahre**, in Anlehnung an die handels- und steuerrechtliche Aufbewahrung. Das Protokoll ist Nachweis gegenüber Bundesagentur und Zoll (AÜG, SchwarzArbG); dem Löschanspruch steht Art. 17 Abs. 3 Buchst. b DSGVO entgegen. Nach Ablauf wird **gesperrt statt gelöscht** — die Lückenlosigkeit der Nummernfolge (3.12) bliebe sonst nicht beweisbar. |
| 23 | Darf der Lieferantendisponent eine Einladung selbst absagen? | Kapitel 2.2, 3.5, 4.2 | **entschieden:** ja, eng begrenzt auf die eigene Einladung; Matrix 2.2 trägt dafür `S[46]` |
| 24 | Darf eine Abrechnungsperiode geschlossen werden, solange einzelne Stundenjournale nicht entschieden sind — und wer entscheidet das? Heute verhindert ein hängendes Journal das Schließen der ganzen Periode. | Kapitel 3.9, 4.4, 4.5 | **entschieden:** **bleibt wie heute** — kein Schluss der Periode, solange ein Journal auf „erfasst“, „eingereicht“ oder „in Prüfung“ steht. Jede Periode ist damit in sich vollständig. Der Druck, der bisher vom Schlusstermin kam, liegt jetzt auf der Erinnerung nach Tagen (*Frage 55*). |
| 25 | **Juristisch zu prüfen:** Rechtsgrundlage der Personenidentität (3.6) — Verantwortlichkeit im MSP-Modell, Rechtsgrundlage nach Art. 6 DSGVO, Informationspflicht gegenüber dem Leiharbeitnehmer, Löschfrist. Die fachliche Entscheidung zu Frage 18 steht; die rechtliche Absicherung fehlt und ist keine Aufgabe dieses Projekts allein. | Kapitel 3.6, 6.1, 6.3, 6.5 | **Entwurf liegt vor, Freigabe fehlt (03.12.2026).** Recherchiert: Im **Master-Vendor-Modell** geht die Literatur grundsätzlich von **drei getrennt Verantwortlichen** aus — Vendor Manager, Kunde, Lieferant —; eine gemeinsame Verantwortlichkeit nach Art. 26 DSGVO kommt nur für Bereiche **echter** gemeinsamer Verarbeitung in Betracht, etwa die Vorauswahl von Leiharbeitnehmern, nicht für Zeiterfassung und Abrechnung. Art. 26 ist dabei **keine** Rechtsgrundlage; jeder Beteiligte braucht seine eigene. <br>Daraus der Entwurf für die Personenidentität: Der Vendor Manager ist **eigener Verantwortlicher**. Rechtsgrundlage ist **Art. 6 Abs. 1 lit. f** DSGVO — berechtigtes Interesse an der Einhaltung der AÜG-Fristen, die ihn über die Organisationsverträge binden; **lit. c** trägt nur Verleiher und Entleiher, weil § 1 Abs. 1b AÜG nur diese verpflichtet. Die Informationspflicht ist **Art. 14** (die Daten kommen vom Lieferanten, nicht von der Person). Der Merkmalssatz ist abschließend und die Zweckbindung eng (3.6), was die Abwägung nach lit. f trägt. <br>**Zu entscheiden bleibt:** (a) wer den Leiharbeitnehmer informiert — der Lieferant im Namen des Vendor Managers oder der Vendor Manager selbst; (b) die Löschfrist (6.5). **Beides braucht die Freigabe des Datenschutzbeauftragten**, nicht eine Antwort dieses Dokuments. |
| 26 | **Juristisch zu prüfen:** Zählen Unterbrechungen von **bis zu** drei Monaten als Überlassungsdauer mit? „18 aufeinander folgende Monate" (§ 1 Abs. 1b Satz 1 AÜG) legt eine kalendarische Lesart nahe, „der Zeitraum vorheriger Überlassungen ist vollständig anzurechnen" (Satz 2) und § 8 Abs. 4 Satz 4 eine additive. 5.1.3 und 5.2.3 rechnen **additiv**: Lückentage verbrauchen Kalenderzeit, aber kein Fristbudget, `maxDurationEndDate` und `equalPayDueDate` verschieben sich um die Lückentage nach hinten. Die kalendarische Lesart wäre die strengere. Bei anderer Antwort ändert sich **nur** Schritt 5 in 5.1.3 und Schritt 3 in 5.2.3, keine andere Festlegung. | Kapitel 5.1, 5.2 | **geklärt (03.12.2026) — die additive Lesart ist die richtige.** Die **Fachlichen Weisungen der Bundesagentur für Arbeit** zum AÜG halten fest, dass kurzzeitige Unterbrechungen „keinen Einfluss auf die Berechnung der Überlassungsdauer" haben und die Überlassungszeiten bei Unterbrechungen von **höchstens** drei Monaten **addiert** werden. Genau so rechnen 5.1.3 (Schritt 5) und 5.2.3: Lückentage verbrauchen Kalenderzeit, aber kein Fristbudget. <br>Mit geprüft: Eine Unterbrechung von **exakt** drei Monaten setzt **nicht** zurück („nicht mehr als drei Monate"); erst drei Monate und ein Tag tun es. `lib/aueg/regeln/p1Hoechstdauer.ts` rechnet so und hat dafür einen eigenen Test. Das Fristende folgt §§ 187 Abs. 2, 188 Abs. 2 BGB und deckt sich mit dem Rechenbeispiel der Weisungen (Beginn 3. April → Ablauf 2. Januar). <br>**Keine Entscheidung mehr nötig.** Einschränkung, die im Dokument bleibt: die Weisungen sind Verwaltungsanweisung, keine Rechtsprechung — eine Entscheidung des BAG zur Berechnung der Unterbrechung ist nicht ersichtlich. |
| 27 | **Juristisch zu prüfen:** Welche Grenze gilt, wenn sich `maxAssignmentDurationMonths` oder `equalPayDeadlineMonths` **während** einer laufenden Überlassungskette ändert — durch Tarifrunde, neue Betriebsvereinbarung, Standortwechsel oder (bei der Equal-Pay-Frist) Lieferantenwechsel? 5.1.2 und 5.2.2 rechnen mit dem Wert **am Stichtag**, eine Senkung wirkt damit nach vorn und erzeugt eine Warnung statt einer rückwirkenden Sperre. Denkbar wären auch: Wert am Kettenbeginn, oder abschnittsweise Betrachtung je Gültigkeitszeitraum. | Kapitel 5.1, 5.2 | **offen — und als einzige der fünf wirklich.** Recherchiert am 03.12.2026: Zu der Frage, welcher Wert gilt, wenn sich eine **tariflich** abweichende Höchstüberlassungsdauer oder Equal-Pay-Frist während einer laufenden Kette ändert, findet sich **keine Fundstelle** — weder in den Fachlichen Weisungen noch in der zugänglichen Kommentarliteratur. <br>Ein Anhaltspunkt spricht für die Lesart „Wert am **Kettenbeginn**": die Weisungen rechnen die Equal-Pay-Frist vom **Beginn der Überlassung** aus (Beginn 3. April 2026 → Ablauf 2. Januar 2027), nicht von einem laufenden Stichtag. Das ist aber ein Argument zur Fristberechnung, keine Aussage zum Tarifwechsel. <br>**Was gebraucht wird:** eine der drei Lesarten — Wert am Stichtag (heute umgesetzt), Wert am Kettenbeginn, oder abschnittsweise je Gültigkeitszeitraum. Die Frage gehört an den Verband (iGZ/BAP) oder an einen Fachanwalt; sie ist nicht aus dem Gesetzeswortlaut zu beantworten. Bis dahin bleibt der Wert am Stichtag, und 5.5 weist den **angewandten Wert samt Herkunft** im Prüfergebnis aus — damit eine spätere Umstellung nachvollziehbar bleibt. |
| 28 | Soll der Verleiher das **tatsächliche Entgelt** des Leiharbeitnehmers melden, damit die Einhaltung von Equal Pay prüfbar wird — oder bleibt die Prüfung auf das Vorliegen des Vergleichsentgelts begrenzt (so heute 5.2.1)? Die Meldung würde Entgeltdaten einer natürlichen Person in das System holen, die es bisher bewusst nicht führt (1.4, 3.0 Festlegung 4 und 5), und wäre an Rechtsgrundlage, Datenminimierung und Zweckbindung zu messen. | Kapitel 5.2, 6.3, 6.4 | **entschieden:** **nein.** Geprüft wird weiter, **ob** das Vergleichsentgelt vorliegt (5.2.1), nicht ob es gezahlt wird. Das System führt bewusst keine Lohndaten einer natürlichen Person (1.4; 3.0, Festlegungen 4 und 5); sie zu holen wäre ein eigener Verarbeitungszweck mit eigener Rechtsgrundlage und gehörte in Kapitel 6, bevor eine Zeile Code entsteht. |
| 29 | **Juristisch zu prüfen:** Welche Rechtsfolge hat das Erlöschen oder der Entzug der AÜG-Erlaubnis für **laufende** Überlassungen — Abwicklungszeitraum nach § 2 Abs. 4 AÜG, Unterscheidung zwischen Nichtverlängerung, Rücknahme und Widerruf (§§ 4, 5 AÜG) — und wer entscheidet die Beendigung? 5.4.2 b) legt das **Systemverhalten** fest (keine automatische Beendigung, Sperre neuer Überlassungen, Warnung mit Pflicht-Eskalation, Übergang bereitgehalten) und ist damit mit jeder Antwort vereinbar. | Kapitel 4.3, 4.6, 5.4 | **geklärt (03.12.2026) — das Systemverhalten in 5.4.2 b) ist richtig und bekommt zwei Ergänzungen.** § 2 Abs. 4 Satz 4 AÜG: Wird die Erlaubnis nicht verlängert, gilt sie **für die Abwicklung** der erlaubt geschlossenen Verträge als fortbestehend, **höchstens zwölf Monate**. Für die **Rücknahme** verweist § 4 Abs. 1 Satz 2, für den **Widerruf** § 5 Abs. 2 Satz 2 auf dieselbe Frist; der Widerruf wird mit seinem Wirksamwerden unwirksam gemacht, nicht rückwirkend. Laufende Überlassungen enden also **nicht** von selbst — die automatische Beendigung, die 5.4.2 b) ausschließt, wäre falsch gewesen. <br>Nach den Fachlichen Weisungen setzt die Abwicklung voraus, dass der Überlassungsvertrag **konkrete Vereinbarungen über die Überlassung** enthält; der AÜV als eigenes Objekt (3.3) ist damit auch hier die Grundlage. <br>**Zwei Ergänzungen, die daraus folgen:** (1) eine **Abwicklungsfrist** je Erlaubnissatz — zwölf Monate ab Wegfall —, bis zu der laufende Überlassungen zulässig bleiben und nach der sie es nicht mehr sind; (2) die **Unterrichtung des Entleihers** nach § 12 Abs. 2 AÜG: unverzüglich über den Wegfall, bei Nichtverlängerung, Rücknahme und Widerruf zusätzlich über das voraussichtliche Ende der Abwicklung. Beides kann das System auslösen, weil es Erlaubnissätze und aktive Überlassungsverträge führt. **Umsetzung offen** — eigene Arbeitseinheit an 3.2, 5.4 und 3.14. <br>Was eine Entscheidung bleibt, ist **keine** Rechtsfrage: wer im Haus die Abwicklung beendet, wenn die Frist abläuft. |
| 30 | Wie wird ein **Arbeitskampf am Einsatzort** erfasst, und wer darf die Zusicherung nach § 11 Abs. 5 Satz 2 AÜG abgeben? 5.3.2 beschreibt die benötigten Angaben (Standort, Zeitraum, betroffene Bereiche; Zusicherung je Einsatz mit Datum und erklärender Person), aber **3.1 führt dafür kein Feld und 3.7 kein Objekt** — behelfsweise als `document` mit `documentCategory = other`. Zu entscheiden sind der Feldsatz und die zuständige Kundenrolle (`KE` oder `KB`). | Kapitel 3.1, 3.7, 5.3 | **vertagt:** der **Behelf bleibt** — Arbeitskampf und Zusicherung als `document` mit `documentCategory = other`. Kein Feldsatz in 3.1, kein Objekt in 3.7. Folge: **P7 bleibt nicht auswertbar** und die Zeile **N4 fehlt** im nächtlichen Lauf (5.5.1); 5.3.2 sagt das selbst. Zu entscheiden bleibt der Feldsatz und die zuständige Kundenrolle, bevor P7 rechnen kann. **Trägt die Vertagung:** ein Arbeitskampf am Einsatzort ist bisher **nicht vorgekommen** (fachliche Prüfung, 27.11.2026) — die Behelfslösung kostet damit keinen laufenden Vorgang. |
| 31 | Welche Ergebnisart gilt, wenn 4.7 einem Übergang für die **Sammelprüfung P10** eine Wirkung zuordnet, der Pflichtkatalog in 5.4.4 der konkret fehlenden Nachweisart aber eine andere gibt? Betroffen sind Q21 (Sperre, während `qualificationCertificate` „nie Sperre" trägt), Q42, Q43 und Q44 (Sperre, während `clearanceCertificate` „nie Sperre" trägt) und Q10 (Information, während der Katalog einen fehlenden Qualifikationsnachweis als Warnung führt). 5.4.6 verweist für fehlende Nachweise ausdrücklich auf den Katalog und 5.4.4 nennt als Sammelergebnis das **strengste Einzelergebnis**; die Szenarien in `tests/aueg/permit-and-deadlines.feature` rechnen deshalb nach dem Katalog und benennen die Abweichung. | Kapitel 4.7, 5.4.4 | **entschieden:** Der **Nachweiskatalog** (5.4.4) gewinnt — eine Nachweisart hat überall dieselbe Wirkung. Gesperrt wird nur bei AÜG-Erlaubnis, Arbeitserlaubnis und Unterweisung am Standort; ein fehlender Qualifikationsnachweis oder ein fehlendes Führungszeugnis **warnt** und hält den Einsatzstart nicht auf. Beispielfall: die fehlende Schaltberechtigung einer Elektrofachkraft lässt den Start zu, mit Warnung und Protokolleintrag. 4.7 ist an den Zeilen Q21, Q42, Q43, Q44 und Q10 zu berichtigen; `tests/aueg/permit-and-deadlines.feature` rechnet schon so. |
| 32 | Welche Frist gilt, wenn `equalPayDeadlineMonths` **über 15** liegt und **kein** `industryPremiumScheme` gesetzt ist? Fall 5 der Tabelle in 5.2.2 ergibt 9 Monate (die Verlängerung über neun Monate setzt die stufenweise Annäherung voraus), Fall 6 ergibt 15 Monate (gesetzliche Obergrenze). Beide Zeilen treffen zu, die Tabelle nennt keine Rangfolge. Die Szenarien in `tests/aueg/equal-pay.feature` lassen diese Kombination deshalb aus und prüfen nur die eindeutigen Fälle. | Kapitel 5.2 | **entschieden:** **neun Monate.** Länger als neun Monate darf vom Equal Pay nur abgewichen werden, wenn ein Branchenzuschlagstarif die stufenweise Annäherung regelt (§ 8 Abs. 4 AÜG); fehlt er, bleibt es bei neun. Fall 5 der Tabelle in 5.2.2 geht damit Fall 6 vor — die Rangfolge ist dort nachzutragen, und `tests/aueg/equal-pay.feature` kann die Kombination aufnehmen. |
| 33 | Ist die Anmeldekennung (`loginIdentifier`, 3.11) **systemweit** eindeutig oder nur je Mandant? Ein Benutzer gehört zu genau einem Mandanten (3.11). Bei systemweiter Eindeutigkeit braucht eine Person, die in zwei Organisationen tätig ist, zwei Kennungen — das betrifft die Doppelrolle aus Frage 13 und einen MSP-Mitarbeiter, der kundenseitig eine Rolle trägt. Die Umsetzung führt die Kennung vorerst systemweit eindeutig (`@unique`), weil sie die Person benennt. | Kapitel 3.11, wirkt auf Frage 13 | **entschieden:** **systemweit** eindeutig. Eine Adresse benennt genau eine Person — sie ist zugleich die Zustelladresse (3.14, Frage 56), und eine Adresse hat nicht zwei Postfächer. Wer in zwei Organisationen tätig ist, braucht zwei Kennungen; die Doppelrolle einer **Organisation** ist ohnehin ausgeschlossen (Frage 13). |
| 34 | **Soll ein Mitarbeiter des Vendor Managers, der nur bestimmte Kunden betreut, trotzdem _alle_ Lieferanten sehen?** (Neu formuliert: die fachliche Prüfung vom 27.11.2026 hat zurückgefragt, wer mit „Mitarbeiter" gemeint ist. Gemeint ist ein Benutzer des **Vendor Managers** — ein Disponent oder Administrator, dem bestimmte Kunden zugeordnet sind.) Beispiel: Eine Disponentin betreut drei von zwanzig Kunden. Bei ihren drei Kunden sieht sie alles. Soll sie auch die **Lieferanten** sehen, die nur für die anderen siebzehn arbeiten — mit deren Erlaubnissen, Kandidaten und Preisen? Dafür spricht: Lieferanten arbeiten kundenübergreifend, und die Lieferantenakte ist Stammdatenbestand des Vendor Managers. *(Berichtigt am 02.12.2026: hier stand, die Höchstüberlassungsdauer laufe über Kundengrenzen. Das ist falsch — § 1 Abs. 1b AÜG zählt je Entleiher, und 5.1 rechnet auch so.)* Dagegen spricht: wer drei Kunden betreut, braucht die Lieferantenakte der anderen nicht. Heute sieht sie alle Lieferanten — die Zuordnung wirkt nur auf Kunden. | Kapitel 2.3, 3.11 | **entschieden:** **ja** — alle Lieferanten bleiben sichtbar. Die Lieferantenakte ist Stammdatenbestand des Vendor Managers, einmal gepflegt; eine Disponentin kann jederzeit einen bisher fremden Lieferanten zu ihrer Ausschreibung einladen. Die Betreuungszuordnung wirkt weiter nur auf Kunden — so ist es gebaut, es ändert sich nichts. |
| 35 | **Ein Bedarfsträger ist nur für einen Standort zuständig. Darf er Dinge bearbeiten, die zu _keinem_ Standort gehören?** (Neu formuliert: die fachliche Prüfung vom 27.11.2026 hat die Frage nicht verstanden.) Konkret: Herr M. darf nur das Werk Nord anfordern. Drei Dinge hängen an **keinem** Werk — seine **eigene Vertretung** im Urlaub, sein **Benutzerkonto** und ein **Nachweis ohne Einsatzbezug** (etwa eine allgemeine Unterweisung). Darf er sie sehen und bearbeiten? **Ja** heißt: die Einschränkung gilt nur für Vorgänge mit Standort. **Nein** heißt: ohne passenden Standort kein Zugriff — dann kann er auch seine eigene Urlaubsvertretung nicht einrichten. Heute gilt **Ja**. | Kapitel 2.3, 3.11 | **entschieden:** **ja** — die Einschränkung auf Standorte und Kostenstellen gilt nur für Vorgänge, die überhaupt einen Standort haben. Eigene Vertretung, eigenes Benutzerkonto und Nachweise ohne Einsatzbezug bleiben zugänglich. So ist es gebaut, es ändert sich nichts. |
| 36 | **Woran bemisst sich die „Beauftragung"**, von der die Fußnoten [3], [6] und [36] in 2.2 sprechen? Sie entscheidet, welche Kunden und Standorte ein Lieferant sieht und welche Lieferanten und Erlaubnisse ein Kunde sieht — **Kapitel 3 führt dafür kein Objekt**. Denkbar sind: die Einladung zu einer Ausschreibung (3.5), ein Einsatz (3.7), ein Rahmenvertrag mit Kundenbezug (3.3) oder eine ausdrückliche Freigabe des Vendor Managers je Kunde-Lieferant-Paar. Die Umsetzung leitet sie vorerst aus den **Einladungen** ab, je Kunde und je Standort (`lib/services/common.ts`, eine Funktion); mit 3.7 käme der Einsatz als stärkere Grundlage hinzu. | Kapitel 2.2, 2.3, 3.3, 3.5 | **entschieden:** Die Beauftragung ist der **Vertrag**, nicht die Einladung — **ohne Vertrag keine Ausschreibung** (fachliche Prüfung, 02.12.2026). Maßgeblich ist der **AÜV** zwischen Kunde und Lieferant (1.2); daneben stehen die Organisationsverträge des Vendor Managers mit beiden Seiten. Die Ableitung aus den Einladungen (`lib/services/common.ts`) ist damit ein Behelf. <br>**Spezifiziert am 03.12.2026** (*Frage 62*): Die Beauftragung ist der **Überlassungsvertrag** (3.3) — aktiv nur nach Freigabe beider Parteien (4.8.2), und erst dann sind Einladung, Einsatz und Abrechnung zu diesem Paar möglich. Der Behelf im Code bleibt bis zum Umbau. |
| 37 | Wie erreicht den Genehmiger die **Kostenwirkung des zu genehmigenden Vorgangs** (Fußnote [8] zu Preisliste und Vergleichsentgelt)? 2.2 gibt `KG` ausdrücklich **kein** Recht auf die Preisliste insgesamt, und 3.4 führt am Vorgang nur `maxHourlyRate` als Kostenrahmen. Ohne eine benannte Verbindung zwischen Vorgang und Preisposition bleibt [8] nicht prüfbar: die Umsetzung verlangt deshalb einen ausdrücklichen Entscheidungszusammenhang und verweigert sonst (`inApprovalContext` in `lib/authz/check.ts`), womit `KG` die Preisliste heute nie sieht. Zu entscheiden ist, welche Angaben die Freigabe braucht (Kundensatz der angefragten Qualifikation? erwartetes Volumen?) und woher sie kommen. | Kapitel 2.2, 3.3, 3.4, 4.1 | **entschieden:** Der Genehmiger braucht die Preisliste nicht — der **Verrechnungssatz je Qualifikation steht vertraglich fest** und gilt für alle Lieferanten (fachliche Prüfung, 02.12.2026). Zu genehmigen ist nicht der Preis, sondern die **Abweichung** vom festgelegten Satz im Einzelfall, und genau die muss ihm bei der Freigabe gezeigt werden (*Frage 17*). `inApprovalContext` in `lib/authz/check.ts` bleibt. Die **Zuschläge** stehen im Vertrag selbst; maschinenlesbar führt sie die Preisanlage mit (3.3). <br>**Spezifiziert am 03.12.2026** (*Frage 62*): ein Satz je Qualifikation, geführt **einmal je Kunde** in der Preisanlage und für **beide** Parteien sichtbar ([48]) — der Verleiher stellt ihn in Rechnung, der Entleiher zahlt ihn. |
| 38 | Wen benennt `createdOnBehalfOf` in 3.4 — den **Auftraggeber** oder den Handelnden? Die Feldbezeichnung („Im Auftrag angelegt von") liest sich wie die handelnde Person, Fußnote [10] verlangt dagegen „die Kennzeichnung des Auftraggebers", und 4.1 macht das Feld bei Anlage durch `MD` zur Pflicht. Beide Angaben sind nötig: der Handelnde steht schon in `createdBy` (3.0). Die Umsetzung führt das Feld deshalb als **Auftraggeber** (den Bedarfsträger des Kunden) und setzt es nur bei Anlage durch den Vendor Manager. | Kapitel 3.4, 4.1 | **entschieden:** Das Feld nennt den **Auftraggeber** — den Bedarfsträger des Kunden, der den Bedarf gemeldet hat. Der Handelnde steht in `createdBy` (3.0). So ist es gebaut, es ändert sich nichts. |

| 39 | **Wie erfasst die beantragende Seite einen Antrag auf vorzeitige Beendigung — und wo steht die Genehmigung der Kundenseite?** 4.3.1 gibt dem Antrag **keinen** Zustand (der Einsatz läuft weiter), 4.3.2 benennt die Lücke ausdrücklich, und die Zeile „Einsatz, Verlängerung, Unterbrechung" in 2.2 gibt `KB` und `LD` nur `L` und `S[25]` — **kein** `Ä`. Damit gibt es für den Antrag weder einen Übergang noch ein Änderungsrecht der antragstellenden Rolle. Zusätzlich führt 3.7 für die Genehmigung durch `KG` **kein Feld**, obwohl 4.3.1 sie bei Antrag der Kundenseite zur Vorbedingung macht. Die Umsetzung lässt den Antrag deshalb über den Vendor Manager laufen (`recordTerminationRequest` in `lib/services/staffing.ts`, mit Angabe der antragstellenden Person) und trägt die Genehmigung als `terminationApprovedAt` / `terminationApprovedById` über 3.7 hinaus nach. Zu entscheiden: eigener Vorgang analog `assignmentExtension` (dann mit Statusmodell in 4.3), oder Feldsatz mit `Ä[25]` für `KB` und `LD` in 2.2. | Kapitel 2.2, 3.7, 4.3 | **entschieden:** **Feldsatz, kein eigener Vorgang.** Das Enddatum — den letzten Einsatztag — gibt in der Regel der **Vendor Manager** ein (fachliche Prüfung, 27.11.2026); der Antrag der Gegenseite erreicht ihn außerhalb des Systems und wird von ihm erfasst, mit Angabe der antragstellenden Person (`terminationRequestedBy`). Ein Antragsvorgang mit eigenem Statusmodell wäre ein Zustand für einen Vorgang, den niemand im System führt. `KB` und `LD` erhalten in 2.2 **kein** `Ä`. Die Genehmigung der Kundenseite trägt 3.7 jetzt als `terminationApprovedAt` / `terminationApprovedById`. |
| 40 | **Welche Felder umfasst die Datenminimierung aus 6.4 am Profilvorschlag genau?** 3.6 und 4.2.3 legen die Mechanik fest (Offenlegungsstufe, Klardaten erst nach Zusage), Fußnote [23] nennt „pseudonymisiertes Profil" — eine **Feldliste** gibt es nicht, und Kapitel 6.4 ist noch nicht ausgearbeitet. Die Umsetzung verdeckt gegenüber Kundenrollen, solange die Stufe `pseudonymized` ist: Vorname, Name, Geburtsdatum, Geburtsort, Kontaktdaten und die Erklärung zur Vorbeschäftigung; dauerhaft verdeckt bleiben die Lieferantenidentität (Frage 11) und die Personenidentität ([43]). Sichtbar bleiben Pseudonym, Qualifikationen, Verfügbarkeit und der Vorgangsstand. Zu entscheiden ist die Liste mit 6.4 — und ob die Qualifikationen ohne Weiteres pseudonym bleiben (ein seltener Nachweis kann eine Person bestimmbar machen). | Kapitel 3.6, 6.4 | **entschieden** (korrigiert): verdeckt bleiben vor der Zusage nur **Nachname** und **Kontaktdaten**. Sichtbar sind **Vorname**, der **erste Buchstabe des Nachnamens** (über das Pseudonym), **Geburtsdatum**, **Geburtsort**, die **Erklärung zur Vorbeschäftigung**, **Qualifikationen** und **Verfügbarkeit**. Dauerhaft verdeckt bleiben Kandidatennummer und Personenidentität ([43]). Die Liste und die **Abwägung** stehen jetzt in **6.4**. <br>*Zuvor stand hier die strengere Fassung (Vorname, Geburtsdatum, Geburtsort und Vorbeschäftigung ebenfalls verdeckt). Die fachliche Prüfung vom 27.11.2026 hat sie als falsch markiert: der Kunde wählt nach Eignung, Verfügbarkeit und Vorbeschäftigung aus. 6.4 benennt ausdrücklich, was das für die Bestimmbarkeit bedeutet.* Die Rückfrage aus der Prüfung — wie der Abgleich auf einen schon vorgeschlagenen Kandidaten läuft — ist mit 6.4 beantwortet: **beim Vendor Manager** über die Personenidentität, nicht beim Kunden. |
| 41 | Zählt ein **unterbrochener** Einsatz als „wirksamer Einsatz" im Sinne von 4.1? 4.1 nennt bei `inSelection` → `filled` Einsätze „in `planned` oder `active`" und bei `→ cancelled` „kein wirksamer Einsatz"; 4.3.1 beschreibt `interrupted` als laufenden Einsatz, in dem nur keine Arbeitsleistung erbracht wird. Die Umsetzung zählt `planned`, `active` **und** `interrupted` (`submissionAndAssignmentCounts` in `lib/services/demand.ts`), weil sonst eine Anfrage mit laufendem, unterbrochenem Einsatz noch storniert werden könnte. | Kapitel 4.1, 4.3 | **entschieden:** **ja**, ein unterbrochener Einsatz zählt als wirksamer Einsatz. Die Stelle ist vergeben, auch wenn gerade nicht gearbeitet wird — sonst wäre die Anfrage stornierbar, während ein Einsatz an ihr läuft. 4.1 ist um `interrupted` zu ergänzen; `submissionAndAssignmentCounts` rechnet schon so. |
| 42 | **Darf der Bedarfsträger (`KB`) einen einsatzbezogenen Nachweis selbst einstellen?** 5.4.3 nennt ihn in der Zeile `— → submitted` ausdrücklich unter den auslösenden Rollen („`KB` ([35], einsatzbezogene Nachweise zum eigenen Kunden"), die Zeile „Dokument / Nachweis (3.10)" in 2.2 gibt ihm dagegen nur `L[35]` — **kein** `A`. Beides ist Spezifikation, und eines von beidem ist zu ändern: entweder trägt die Matrix für `KB` ein `A[35]`, oder 5.4.3 streicht ihn und die Unterweisung am Standort wird vom Vendor Manager oder vom Lieferanten eingestellt. Die Umsetzung nennt die Rolle am Übergang wie 5.4.3 und lässt die Prüffunktion sie anhand von 2.2 verweigern; der Widerspruch wird damit zu einer Verweigerung mit Fundstelle und nicht zu einer stillen Entscheidung (`lib/status/document.ts`). | Kapitel 2.2, 5.4.3 | **entschieden:** **nein** — die Matrix behält recht, 5.4.3 streicht `KB`. Einstellen dürfen `LA`/`LD` (Lieferanten- und Kandidatennachweise) und `MA` (Vertragsunterlagen); die Unterweisung am Standort stellt der **Vendor Manager** nach Meldung des Kunden ein. Eine Rolle weniger mit Schreibrecht auf Nachweise, und die Prüfkette bleibt beim Vendor Manager. Der Widerspruch zwischen 2.2 und 5.4.3 ist damit aufgelöst — im Statusmodell nennt der Übergang `KB` nicht mehr. |
| 43 | **Wo stehen Aufhebungs- und Reaktivierungsgrund des Lieferanten?** 4.6 macht beide zur Vorbedingung („Sperrgrund behoben und **dokumentiert**“, „Begründung Pflicht“) und legt sie als Nebenwirkung in den **Protokolleintrag** — die Attributtabelle in 3.2 führt für beide kein Feld. Ohne Feld wäre die Vorbedingung nicht prüfbar: der Übergang **liest** die Begründung, bevor er sie schreibt, und das Protokoll entsteht erst mit dem vollzogenen Übergang. Die Umsetzung führt sie deshalb als `unblockReason` und `reactivationReason` am Lieferanten (über 3.2 hinaus, wie `terminationApprovedAt` bei 3.7, *Frage 39*) **und** als `reason` im Audit-Eintrag (3.12), der mit diesem Kapitel umgesetzt ist. Die Dokumentation liegt damit an beiden Stellen; zu entscheiden bleibt, ob 3.2 die Felder aufnimmt oder ob der Audit-Eintrag sie allein trägt — dann braucht die Vorbedingung eine andere Tatsache als die eigene Nebenwirkung. | Kapitel 3.2, 3.12, 4.6 | **entschieden:** **beides.** `unblockReason` und `reactivationReason` stehen als Felder am Lieferanten, damit die Vorbedingung vor dem Übergang prüfbar ist, **und** als `reason` im Protokolleintrag, der danach nicht mehr geändert werden kann. 3.2 nimmt die beiden Felder auf; damit ist die Doppelführung kein Behelf mehr, sondern die Festlegung. |

| 44 | **Die Pflichtfelder des Audit-Eintrags setzen einen erfolgreichen Zugriff auf ein bestehendes Objekt voraus — wie sieht der Eintrag zu einem abgelehnten Versuch aus?** 3.12 verlangt „abgelehnte Zugriffe werden ebenfalls protokolliert“ und führt zugleich `actingAsRoleAssignmentRef`, `objectRef` und `tenantRef` als **Pflicht**. Drei Fälle brechen das: (a) die Verweigerung `noGrant` — es gibt keine Zuweisung, in deren Funktion gehandelt worden wäre, und gerade dieser Versuch ist der aufschlussreichste; (b) die Abweisung an der **Mandantengrenze**, die vor jedem Rollenrecht greift, sodass weder Zelle noch Zuweisung feststehen; (c) die abgelehnte **Anlage** — das Objekt existiert nicht, es hat also weder Kennung noch Mandanten. Die Umsetzung führt die Rollenzuweisung als Pflicht bei `result = success` und lässt sie sonst leer, setzt bei der abgelehnten Anlage die **fachliche** Kennung des beabsichtigten Vorgangs als `objectRef` und den Mandanten des **Handelnden** als `tenantRef` — womit der Versuch nach [39] in der Organisation sichtbar wird, aus der er kam. Zu entscheiden: diese Felder bei `denied` ausdrücklich optional stellen, oder 3.12 um Ersatzangaben ergänzen, wie sie der Benutzer beim Systemlauf schon hat. | Kapitel 2.3, 3.12 | **entschieden:** Beim abgelehnten Versuch **entfallen die Pflichtangaben, die es nicht gibt.** Festgehalten wird, wer wann was versucht hat und warum es abgelehnt wurde; die Rollenzuweisung bleibt bei `noGrant` leer, bei der abgelehnten Anlage tritt die fachliche Kennung des beabsichtigten Vorgangs an die Stelle des Objekts und der Mandant des Handelnden an die des Zielmandanten. 3.12 stellt `actingAsRoleAssignmentRef` als Pflicht nur bei `result = success`. Die Lückenlosigkeit der Nummernfolge bleibt unberührt; so ist es gebaut. |
| 45 | **In welcher Granularität werden lesende Zugriffe protokolliert?** 3.12 verlangt den Eintrag für mandantenübergreifende Lesezugriffe (Nummer 2) und für jeden Lesezugriff auf Klardaten von Kandidaten (Nummer 3), führt `objectRef` aber als **Pflicht** — ein Eintrag benennt genau ein Objekt. Eine Liste, die der Vendor Manager über die Mandantengrenze liest, ergibt damit einen Eintrag je Zeile und je Seitenaufruf; bei der Querschnittssicht ist das der Regelfall, nicht die Ausnahme. Die Umsetzung protokolliert deshalb die Offenlegung von **Klardaten** nach der Zusage (4.2.3, 6.4) und den Zugriff auf **einzeln** geladene Objekte, nicht jede Zeile jeder Liste. Zu entscheiden: Eintrag je Objekt (vollständig, aber in Masse), Eintrag je Zugriff mit einer Objektmenge (dann braucht 3.12 ein zweites Feld), oder Beschränkung auf die Offenlegung personenbezogener Daten. Hängt an Frage 22 (Aufbewahrung) und an 6.8 (`clientContext`). | Kapitel 2.3, 3.12, 6.4, 6.8 | **entschieden:** **je Objekt**, aber nur für **personenbezogene** Daten — die Klardaten von Kandidaten (3.12, Nummer 3). Ein Eintrag je Kandidat, dessen Name herausgegeben wurde, unabhängig vom Mandanten; ein Sammeleintrag könnte nicht sagen, welche Namen. Mandantenübergreifende Lesezugriffe auf **nicht** personenbezogene Daten (Lieferanten, Einsatzdaten) bleiben unprotokolliert — bei der Querschnittssicht wären sie der Regelfall und das Protokoll damit ohne Aussage. 3.12 braucht kein zweites Feld. |

| 46 | **Sieht der Disponent (`MD`) das Protokoll zu den Lieferanten, die er steuert?** Fußnote [39] lässt ihm „Einträge zu Objekten der eigenen Organisation bzw. des betreuten Kunden“, und 3.12 sagt dazu ausdrücklich „`MD` zu Objekten der betreuten Kunden“ — ein Lieferantenmandant ist keines von beidem. Dabei weist 4.6 gerade **ihm** die Sperre eines Lieferanten zu ([5]): er vollzieht den Übergang und kann den Eintrag darauf nicht lesen, während `LA` ihn als Eintrag der eigenen Organisation sieht. Die Umsetzung folgt dem Wortlaut und verweigert; sichtbar bleibt das Protokoll zu Lieferanten damit nur `MA` (ohne Fußnote) und dem Lieferanten selbst. Zu entscheiden: [39] auf „betreute Kunden **und** Lieferanten“ erweitern (dann hängt sie an *Frage 34*, weil die Betreuungszuordnung Lieferanten nicht kennt), oder beim Wortlaut bleiben und die Durchsicht des Lieferantenprotokolls dem `MA` zuweisen. | Kapitel 2.2, 3.12, 4.6 | **entschieden:** **ja** — der `MD` sieht das Protokoll zu den Lieferanten, die er steuert. Wer einen Lieferanten sperren und freigeben darf ([5], 4.6), muss seine eigene Entscheidung nachlesen können. Fußnote [39] wird auf „betreute Kunden **und** Lieferanten“ erweitert; weil alle Lieferanten ohnehin sichtbar sind (*Frage 34*), ist das keine neue Zuordnung, sondern nur eine Erlaubnis. |

| 47 | **Welche Kundenrolle trägt die kundenseitige Freigabestufe in der Vorbelegung — `KB` oder `KG`?** Die Entscheidung zu *Frage 5* macht die Stufenfolge zur Konfiguration je Kunde; welche Rolle in der **Vorbelegung** steht, ist damit noch nicht gesagt. 2.2 gibt beiden `S[29]`, beide sind also zulässig. Fachlich sprechen Gründe für beide: der **Bedarfsträger** (`KB`) hat die Person angefordert und führt sie fachlich — er weiß, ob die Stunden erbracht wurden; der **Genehmiger** (`KG`) ist nach 2.1 die Rolle, die Freigaben trägt, und sieht die Kostenwirkung ([8]). Die Umsetzung belegt vorerst `KB` vor, weil die erste Stufe die **Leistung** bestätigt und nicht das Budget — die kaufmännische Prüfung ist die zweite Stufe. Zu entscheiden ist die Vorbelegung; jeder Kunde kann sie ohnehin überschreiben. | Kapitel 2.1, 2.2, 3.1, 4.4 | **entschieden** (erweitert): **`KB`** in der Vorbelegung, **wo die Stufe im System entschieden wird** — die erste Stufe bestätigt die Leistung, die kaufmännische Prüfung ist die zweite. <br>**Die Prüfung vom 27.11.2026 hat die Frage dahinter beantwortet:** „Stundenzettel an sich gibt es keine. Es gibt Stundenjournale, die vom Kunden geprüft und freigegeben werden. Eine Unterschrift gibt es nicht. Das Zumailen der Stundenjournale entspricht gleich der Freigabe der Stunden durch den Entleihbetrieb." Daraus folgen drei Festlegungen: (1) der **Fachbegriff** ist **Stundenjournal** (3.8, Vorwort); (2) die Kundenstufe wird in der Vorbelegung **nicht angeklickt**, sondern durch den **Journaleingang** erfüllt — `customerApprovalMode = journalReceipt` (3.1, 4.4), belegt durch das Objekt `journalReceipt` (3.8); (3) eine **Unterschrift** ist nirgends Vorbedingung. `inSystem` mit `KB` bleibt die Form für Kunden, die im System freigeben. <br>**Umgesetzt am 03.12.2026**: `customerApprovalMode` am Kunden (3.1), das Objekt `journalReceipt` (3.8) und die Kundenstufe, die bei `journalReceipt` **entschieden entsteht** — mit dem Eingang als Vermerk und **ohne** entscheidende Person, weil niemand im System sie getroffen hat. Ohne Eingang wird nicht eingereicht (4.4). |
| 48 | **Wie werden Stunden gerundet, wenn sie aus einem Abschnitt gerechnet werden?** Mit der Entscheidung zu *Frage 16* kann `hours` aus Ende − Beginn − Pause folgen — und damit auf die Minute genau. Abgerechnet wird in der Arbeitnehmerüberlassung aber üblicherweise in Einheiten (Viertel-, Zehntel- oder halbe Stunde), und ob **auf**, **ab** oder **kaufmännisch** gerundet wird, ist eine Vertragsfrage mit unmittelbarer Geldwirkung. Zu entscheiden sind Einheit und Richtung sowie die Ebene, auf der die Rundung gilt: je Abschnitt, je Tag oder erst auf der Summe des Journals — die drei ergeben verschiedene Beträge. Denkbar als Konfiguration am Rahmenvertrag (3.3), weil sie zwischen Vendor Manager und Gegenpartei vereinbart wird. Solange die Frage offen ist, rechnet die Umsetzung **ungerundet** und hält die Minutendifferenz damit sichtbar, statt sie stillschweigend zu glätten. | Kapitel 3.3, 3.8, 3.9 | **entschieden** (ergänzt): **je Rahmenvertrag konfigurierbar** (3.3), Vorbelegung Viertelstunde, kaufmännisch, je Kalendertag. <br>**Die Prüfung vom 27.11.2026 hat die Frage vorher aufgeteilt:** „Mal gibt es Schichtmodelle, bei denen die Arbeitszeiten definiert sind, unabhängig um wie viel früher man einstempelt. Mal gibt es auch minutengenaue Zeiterfassung." Die Rundung ist deshalb **nur bei minutengenauer Erfassung** eine Frage. Das neue **Zeitmodell** am Standort (3.8) trägt die Erfassungsart: bei `shiftSchedule` sind die Stunden die **Sollzeiten** des Modells und es wird nicht gerundet, bei `actualMinutes` gilt die Vereinbarung aus 3.3. <br>**Ort richtig gestellt am 03.12.2026** (*Frage 62*): Die Rundung steht im **Überlassungsvertrag** (`hourRoundingUnit`, `hourRoundingMode`, `hourRoundingLevel`, 3.3), nicht im Organisationsvertrag — sie wirkt zwischen Entleiher und Verleiher. Die Entscheidung selbst ist unverändert. <br>**Umgesetzt am 03.12.2026** mit dem Zeitmodell: `rundeStunden` in `lib/timetracking/rundung.ts`, angewandt bei `actualMinutes` je nach Ebene — `segment` an der Zeitposition, `calendarDay` an der Tagessumme der Abrechnung (3.9). Die dritte Ebene **„je Journal" ist entfallen**, weil die Aufstellung eine Position je Leistungstag führt (3.3, Begründung dort). |

| 49 | **Darf der Lieferantendisponent (`LD`) ein abgelehntes Stundenjournal nacharbeiten?** 4.4 nennt ihn in der Zeile `rejected` → `recorded` ausdrücklich unter den auslösenden Rollen (neben `AN` und `MD`), die Zeile „Stundenjournal, Freigabeschritt" in 2.2 gibt ihm aber nur `S[20]` — und [20] deckt ausschließlich „Einreichen und Zurückziehen des eigenen Vorgangs". Das Nacharbeiten nach einer Ablehnung ist keines von beiden. Beides ist Spezifikation, und eines von beidem ist zu ändern: entweder erweitert [20] sich auf das Nacharbeiten (oder die Zelle trägt eine zweite Fußnote), oder 4.4 streicht `LD` dort und die Nacharbeit läuft über den Vendor Manager. Die Umsetzung nennt die Rolle am Übergang wie 4.4 und lässt die Prüffunktion sie anhand von 2.2 verweigern — der Widerspruch wird damit zu einer Verweigerung mit Fundstelle und nicht zu einer stillen Entscheidung. Praktisch läuft die Nacharbeit deshalb heute über `MD`, dessen Zelle `S` ohne Fußnote trägt. Dieselbe Bauart wie *Frage 42*. | Kapitel 2.2, 4.4 | **entschieden:** **4.4 streicht `LD`.** Die Nacharbeit läuft **ausschließlich über den Vendor Manager** — und erst, nachdem der Kunde zugestimmt oder ein neues, korrigiertes Stundenjournal geschickt hat (fachliche Prüfung, 27.11.2026). Fußnote [20] bleibt unverändert: der Widerspruch löst sich auf der Seite des Statusmodells, nicht auf der der Matrix. Die Zustimmung des Kunden ist am Übergang zu belegen — Verweis auf das eingegangene Journal oder Begründung (3.12). |

| 50 | **Wie wird eine Pause auf die Zuschlagsfenster verteilt?** Mit der Entscheidung zu *Frage 16* kann ein Abschnitt eine Pause tragen, und bei `derivationBasis = timeOfDay` entscheidet die Lage der Pause über die Zuschlagsstunden: eine halbe Stunde Pause um 01:00 verringert die Nachtstunden, eine um 19:00 nicht. **Wo im Abschnitt die Pause lag, führt 3.8 nicht** — und ein zweites Zeitfeld je Pause wäre eine neue Erfassungsform. Denkbar: pro rata über den Abschnitt verteilen, der Pause einen eigenen Abschnitt geben (dann zwei Positionen statt einer, Invariante 4 trägt das), oder die Pause bei der Ableitung außer Betracht lassen. Die Umsetzung rechnet die Überdeckung **brutto** und begrenzt sie auf die bezahlten Stunden der Position — mehr Zuschlagsstunden als Arbeitsstunden wären in jedem Fall falsch, der Rest ist offen. | Kapitel 3.8 | **entschieden:** die Lage der Pause kommt aus dem **Zeitmodell des Standorts** — „Vorgabe der Zeitmodelle (Arbeits- und Pausenzeiten) durch den Kunden (Entleihbetrieb)" (fachliche Prüfung, 27.11.2026). Das Modell führt **Pausenfenster mit Beginn und Ende** (3.8), die Lage ist damit bekannt und die Überdeckung der Zuschlagsfenster exakt rechenbar — kein pro rata, keine erfundene zweite Erfassungsform. **Offen bleibt der Fall ohne Modell:** trägt der Standort keines, bleibt es bei der Brutto-Rechnung mit Begrenzung auf die bezahlten Stunden. <br>**Umgesetzt am 03.12.2026**: `abgeleiteteStunden` in `lib/timetracking/premiums.ts` zieht die Überdeckung der Pausenfenster vom Zuschlagsfenster ab; ohne Modell bleibt es bei der Brutto-Rechnung mit Begrenzung. |
| 51 | **Woher kommt der Feiertagskalender?** 3.8 führt `Feiertag` als Anlass einer Zuschlagsart, und mit `derivationBasis = calendarDay` wäre er rechenbar — **Kapitel 3 führt aber keinen Kalender**. Feiertage sind bundeslandabhängig, und maßgeblich ist das Land des **Einsatzorts** (3.1, Standort), nicht das des Entleihers oder des Verleihers. Denkbar: ein Katalog je Bundesland als Konfiguration am Standort, ein Zukauf, oder die Erfassung als `declared` je Position. Bis zur Antwort bleibt ein Feiertagszuschlag **nicht ableitbar** und damit `declared` — er ist eine Angabe, die die freigebende Stufe mitentscheidet (4.4). | Kapitel 3.1, 3.8 | **entschieden:** Der Feiertagszuschlag wird **abgeleitet** (`derived`) — aus dem Kalender, den das System seit der Entscheidung zu *Frage 59* selbst führt: Bundesland des Einsatzorts plus die gemeindegebundenen Feiertage des Standorts (`lib/process/arbeitstage.ts`). Kein Zukauf, keine Erfassung je Position. Die Zuschlagsart „Feiertag“ erhält `derivationBasis = calendarDay`. |

| 52 | **Woher kommt der Steuersatz eines Abrechnungsbelegs?** 3.9 macht `taxAmount` zur Pflicht und zu einem *abgeleiteten* Wert — abgeleitet wird er aber aus einem Satz, den **kein Kapitel führt**. Denkbar: am Rahmenvertrag (3.3, wie die Währung an der Preisliste), am Kunden bzw. Lieferanten (3.1, 3.2), oder je Beleg mit Vorbelegung aus dem Land der Gegenpartei — Letzteres, sobald grenzüberschreitend abgerechnet wird, weil dann Steuerbefreiung und Umkehr der Steuerschuld hinzukommen. Bis zur Antwort führt der Beleg den Satz als **eigene Angabe** (`taxRate`): ein Steuersatz im Code wäre ein Festwert ohne Fundstelle, und 0 % wäre eine stillschweigende Behauptung über die Steuerpflicht. Berührt 1.4 (Zahlungsabwicklung ist nicht im Umfang, die Besteuerung des Belegs aber schon). | Kapitel 3.3, 3.9 | **entschieden:** **betreiberweite Einstellung** — ein Steuersatz als Konfiguration, nicht als Festwert im Code, am Beleg für den Ausnahmefall überschreibbar. Abgerechnet wird nur mit deutschen Unternehmen (fachliche Prüfung, 02.12.2026); Steuerbefreiung und Umkehr der Steuerschuld kommen damit nicht vor. `taxRate` am Beleg bleibt als Angabe, erbt aber die Einstellung. <br>**Gegenstandslos seit 03.12.2026** (*Frage 62*): Es gibt keinen Beleg des Vendor Managers mehr, und die **Abrechnungsaufstellung ist netto** (3.9) — die Umsatzsteuer gehört auf die Rechnung des Verleihers und ist seine Sache. `taxRate`, `taxAmount` und `grossAmount` sind entfallen. Die Antwort bleibt notiert für den Fall, dass die Rechnungsvorschau später eine Steuerzeile zur Information zeigen soll. |
| 53 | **Wie werden Geldbeträge gerundet — und auf welcher Ebene?** 3.0, Festlegung 1 verweist die Rundungs- und Nachkommaregeln ausdrücklich „zu Kapitel 3.9 … und sind dort je Belegart zu entscheiden"; 3.9 entscheidet sie nicht. Zu entscheiden sind Nachkommastellen und Rundungsrichtung sowie die Ebene: je Belegposition, je Beleg oder erst auf der Steuer — die drei ergeben Differenzen von Cent-Beträgen, die in der Summe über eine Periode nicht mehr klein sind, und sie entscheiden, ob `netAmount` die Summe der gerundeten Positionen oder die gerundete Summe ist. Bis zur Antwort rechnet die Umsetzung **ungerundet** mit vier Nachkommastellen (wie die Konditionen in 3.3) und hält die Differenz damit sichtbar. Dieselbe Bauart wie *Frage 48*, die dasselbe für die **Stunden** offen lässt; beide Antworten gehören zusammen, weil Menge mal Preis den Betrag ergibt. | Kapitel 3.0, 3.9 | **entschieden:** **zwei Nachkommastellen je Belegposition**, kaufmännisch gerundet; `netAmount` ist die **Summe der gerundeten Positionen**, nicht die gerundete Summe. Maßgeblich ist die Nachprüfbarkeit: der Empfänger rechnet jede Zeile des Belegs nach, und die Summe muss stimmen. Konditionen bleiben mit vier Stellen geführt (3.3) — gerundet wird erst der Betrag. <br>**Umgesetzt am 03.12.2026** (*Frage 62*): `runde2` in `lib/billing/items.ts` rundet jede Position, `netAmount` ist die Summe der gerundeten Positionen, und die Oberfläche zeigt Beträge mit zwei, Preise mit bis zu vier Nachkommastellen. |

| 54 | **Worauf bezieht sich die Mindestabrechnung?** 3.3 führt an der Preisposition `minimumHours` („Mindestabrechnung"), und 3.9 sagt nicht, wie sie in den Beleg eingeht. „Mindestens vier Stunden" je **Überlassungstag**, je **Journal** oder je **Abrechnungsperiode** ergeben sehr verschiedene Beträge — und bei einem Einsatz mit wenigen kurzen Tagen ist der Unterschied der größere Teil der Rechnung. Zu entscheiden sind die Bezugseinheit und die Frage, ob die Mindestmenge auch auf die **Zuschlagspositionen** wirkt oder nur auf die Grundleistung. Bis zur Antwort wird `minimumHours` bei der Belegableitung **nicht angewandt**: eine erfundene Bezugseinheit wäre eine stillschweigende Preisentscheidung. Hängt an *Frage 48* und *Frage 53*, weil Menge mal Preis den Betrag ergibt. | Kapitel 3.3, 3.9 | **entschieden:** `minimumHours` **entfällt ersatzlos** — am 03.12.2026 aus der Preisposition in 3.3 **entfernt** (*Frage 62*). Abgerechnet wird ausschließlich, was geleistet wurde — eine Mindestabrechnung gibt es in den Verträgen nicht (fachliche Prüfung, 02.12.2026). Damit entfallen auch die Teilfrage nach der Wirkung auf die Zuschlagspositionen und die Abhängigkeit von den Fragen 48 und 53. <br>*Zuvor: Bezugseinheit sei das Stundenjournal. Das war die Antwort auf eine Frage, die sich nicht stellt.* |

| 55 | **Wie sieht ein Lieferant die Abrechnungsperiode, deren Schlusstermin seine Frist ist?** 2.2 gibt `LD` und `LA` an der Zeile „Abrechnungsperiode (3.9)" ein `L[7]`, und [7] lautet „nur die eigene Lieferantenorganisation". Die Periode gehört aber dem **Vendor Manager** und nennt **keinen** Lieferanten — mehrere liefern in dieselbe Periode, und 3.9 führt für sie kein Feld, nur das optionale `customerRef`. Damit ist [7] an dieser Zeile nicht erfüllbar, obwohl 2.4 gerade den `closingDate` zum Eskalationsanlass gegenüber `LD` macht: er soll die Frist kennen, die ihn trifft. Denkbar: die Sicht über die **Beauftragung** führen (wie [3] es für Kunden und Standorte tut), oder die Periode je Lieferant führen (dann wird aus einer Periode je Kunde eine je Vertragsverhältnis). Die Umsetzung folgt dem Wortlaut und verweigert; sichtbar bleibt die Periode damit dem Vendor Manager und — bei einer kundenbezogenen Periode — dem `KE` über [2]. Dieselbe Bauart wie *Frage 42* und *Frage 49*. | Kapitel 2.2, 2.4, 3.9 | **entschieden:** Es gibt **keinen Schlusstermin.** Er ließe sich nicht angeben, weil er von Wochentagen, Feier- und Brückentagen abhängt — die Zeiten kommen „schnellstmöglich“ (fachliche Prüfung, 02.12.2026). `closingDate` wird optional; an seine Stelle tritt eine **Erinnerung nach Tagen** ab Periodenende (`reminderAfterDays`, 3.9). Damit entfällt der Anlass, dem Lieferanten die Periode zu zeigen: die Erinnerung erreicht ihn, die Periode bleibt beim Vendor Manager. 2.4 und 4.5.1 sind zu berichtigen. |

| 56 | **Auf welchem Weg wird benachrichtigt — und gilt eine Benachrichtigung als gelesen?** 2.4 und Kapitel 4 verlangen Benachrichtigungen, nennen aber keinen Zustellweg. Daran hängt mehr als die Technik: eine E-Mail verlässt das System und unterliegt damit 2.3 und Kapitel 6 in anderer Weise als eine Anzeige, die nur sieht, wer ohnehin Zugriff hat. | Kapitel 2.4, 3.14, 6 | **entschieden:** beide Wege, beide immer — **Postfach** im System *und* **E-Mail mit der Meldung** an die Träger der adressierten Rollenzuweisung; Adresse ist die Anmeldekennung (3.11). Der Mailbetreiber ist Auftragsverarbeiter (6.8, 6.9); ohne konfigurierten Mailweg geht nichts hinaus. „Gelesen" entsteht **je Person** im Postfach, als eigener Lesevermerk — die Benachrichtigung bleibt unverändert, und die Eskalation läuft weiter nach Zeit (2.4, Regel 2). Zustellweg, Zustellung und Lesevermerk stehen in 3.14. Die Übergabe an ein Fremdsystem bleibt *Frage 7*. |
| 57 | **In welchem Abstand rückt eine Eskalation auf die nächste Stufe?** Für die Anlässe aus Kapitel 5 ist die Stufe durch die **Restzeit** bestimmt (5.4.4, 5.1.6, 5.0). Für die **Prozessfristen** aus 4.0 gibt es nur einen Termin und danach eine Stufenfolge ohne Abstand: „Vertretung → KB → MD" sagt die Reihenfolge, nicht den Takt. | Kapitel 2.4, 3.14, 4.0 | **entschieden:** **Stufenabstand je Anlass** (2.4, Regel 6), Vorbelegungen in der Tabelle 4.0, je Kunde über `processDeadlineConfig` übersteuerbar (2.4, Regel 5). Stufe 1 entsteht mit dem Befund, jede weitere nach einem vollen Abstand; die Stufen sind **kumulativ**, und mehr als die Stufenfolge nennt, gibt es nicht. Die **Vertretung** ist keine eigene Stufe — adressiert wird eine Rolle (3.14), und wer sie vertritt, erhält deren Nachricht über den Zustellweg (Frage 56). |
| 58 | **Welche Rolle ist „der Antragsteller", wenn eine Person mehrere Rollen in derselben Organisation trägt?** Kapitel 4 adressiert mehrere Nachrichten relativ: „an den Antragsteller" (4.3), „an die erfassende Seite" (4.4), „an den Einsteller" (5.4). 3.14 adressiert aber eine **Rolle in einer Organisation**, nicht eine Person — und 3.11 erlaubt einer Person mehrere Rollenzuweisungen im selben Mandanten. Trägt der Antragsteller `KB` **und** `KG`, ist offen, welche Rolle die Nachricht erhält: beide, die höhere, oder die, in der gehandelt wurde (dann wäre die Rollenzuweisung der Handlung festzuhalten, über den Audit-Eintrag hinaus). Die Umsetzung nimmt bis zur Antwort die **erste** Rolle nach der Reihenfolge in 2.1; die Nachricht bleibt damit in der Organisation, in der gehandelt wurde, und offenbart nichts über 2.3 hinaus. | Kapitel 2.1, 3.11, 3.14, 4.3, 4.4 | **entschieden:** Die Nachricht erreicht die **Person**, einmal — nicht die Rolle, und nicht zweimal bei zwei Rollenzuweisungen im selben Mandanten. Welche Rolle sie trägt, entscheidet allein, was sie darin sehen darf. 3.14 adressiert damit die Person; für die Sichtbarkeit bleibt die Rolle maßgeblich. |
| 59 | **Gelten gemeindegebundene Feiertage?** Das Bundesland am Standort (3.1) bestimmt die Feiertage der Arbeitstagfristen (4.0). Drei Feiertage gelten aber nur in Teilen eines Landes: das Augsburger Friedensfest (8. August) in der Stadt Augsburg, Mariä Himmelfahrt in den überwiegend katholischen Gemeinden Bayerns, Fronleichnam in einzelnen Gemeinden Sachsens und Thüringens. Nötig wären ein Gemeindeschlüssel am Standort und eine Pflegeliste. Bis zur Antwort rechnet das System sie nicht als Feiertag; eine Prozessfrist endet dort einen Arbeitstag früher als vor Ort. | Kapitel 3.1, 4.0 | **entschieden:** **sie gelten** — alle Feiertage sind zu berücksichtigen, das Augsburger Friedensfest eingeschlossen (fachliche Prüfung, 27.11.2026). Geführt werden sie **am Standort** (`municipalHolidays`, 3.1) und nicht in einer Gemeindeschlüsseltabelle: ob Mariä Himmelfahrt gilt, hängt in Bayern an der Konfession der Mehrheit in über 2 000 Gemeinden, und eine unvollständige Pflegeliste wäre ein stillschweigend falscher Kalender. Das Bundesland bleibt die Plausibilitätsschranke. Umgesetzt und geprüft; 4.0 trägt die drei Zeilen. |
| 60 | **Welches Zeitmodell gilt für einen Einsatz, wenn der Standort mehrere führt?** Mit der Entscheidung zu *Frage 50* führt der Standort Zeitmodelle (3.8) — ein Werk hat aber in der Regel mehrere, etwa Früh-, Spät- und Nachtschicht. Welches für eine Zeitposition gilt, sagt die Spezifikation nicht: denkbar sind die Zuordnung **am Einsatz** (eine Person arbeitet in einer Schicht), **je Zeitposition** (die erfassende Seite wählt) oder **aus der Lage der Zeiten** abgeleitet (das Modell, dessen Fenster die Position trifft). Davon hängt ab, ob die Sollzeit eines Schichtmodells überhaupt bestimmbar ist. Solange die Frage offen ist, kann das Zeitmodell nicht umgesetzt werden. | Kapitel 3.7, 3.8 | **entschieden:** Das Zeitmodell hängt **am Einsatz** als Vorbelegung und ist **je Zeitposition änderbar.** Eine Person arbeitet in der Regel in einer Schicht — der Wechsel bleibt damit abbildbar, ohne für jede Schicht einen eigenen Einsatz zu verlangen. Die Sollzeit ist in jedem Fall bestimmbar. <br>**Spezifiziert und umgesetzt am 03.12.2026**: `timeModelRef` am Einsatz (3.7) und an der Zeitposition (3.8); das Modell muss zum Standort des Einsatzes gehören. |
| 61 | **Was gilt, wenn die gelieferten Stunden von der Sollzeit des Schichtmodells abweichen?** Bei `recordingMode = shiftSchedule` sind die Stunden die Sollzeit des Fensters (3.8) — „unabhängig um wie viel früher man einstempelt". Mehrarbeit und Fehlzeit gibt es aber: eine Schicht, die zwei Stunden länger ging, und eine, die nach einer Stunde endete. Zu entscheiden ist, ob die Abweichung (a) als eigene Zeitposition neben der Sollzeit erfasst wird, (b) die Sollzeit ersetzt, oder (c) eine Begründungspflicht auslöst. Die Entscheidung zu *Frage 21* (nur produktive Zeiten) schließt eine Abwesenheitsart aus; eine **Mehrarbeits**position ist davon nicht betroffen. Ohne Antwort rechnet ein Schichtmodell jede Schicht gleich lang — und das ist in der Praxis falsch. | Kapitel 3.8, 4.4 | **entschieden:** Die Abweichung wird als **eigene Zeitposition neben der Sollzeit** erfasst — Mehrarbeit wie Minderzeit. Die Sollzeit des Fensters bleibt stehen; beide Teile bleiben getrennt sichtbar, zuschlagsfähig und prüfbar. Die Entscheidung zu *Frage 21* (nur produktive Zeiten) steht dem nicht entgegen: eine Mehrarbeitsposition ist keine Abwesenheitsart. <br>**Spezifiziert und umgesetzt am 03.12.2026**: `entryKind` an der Zeitposition mit `shiftTarget`, `additionalWork` und `shortTime` (3.8). Die Sollzeit kommt aus dem Fenster und ist keine Eingabe; `shortTime` wird als Tagessumme erfasst und zieht ab, nennt aber **keinen Grund** — ein Abwesenheitsgrund entstünde sonst durch die Hintertür. |
| 62 | **Wie führt das System den Arbeitnehmerüberlassungsvertrag (AÜV) — Feldsatz, Preisanlage, Pflege und Freigabe?** Mit 1.2 ist der AÜV zwischen Kunde und Lieferant der **maßgebliche** Vertrag: er trägt die Verrechnungssätze und die Zuschläge, und das Verhältnis zwischen Entleiher und Verleiher soll über das System geregelt werden. Zu entscheiden sind der Feldsatz, wer ihn anlegt und freigibt (vermutlich der Vendor Manager), wie die Preisanlage daran hängt — eine neue Anlage je Preisänderung, gültig **ab Stichtag für alle Einsätze**, die alte bleibt für die Zeit davor maßgeblich — und was aus den beiden Preislisten in 3.3 wird. Daran hängt der Umbau von 3.3, 3.7, 3.9 und 4.5 samt dem gebauten Abrechnungscode. | Kapitel 1.2, 3.3, 3.7, 3.9, 4.5 | **entschieden und spezifiziert (03.12.2026).** Der AÜV ist ein **eigenes Objekt** `temporaryWorkAgreement` (3.3) je Kunde-Lieferant-Paar, mit dem Feldsatz des § 12 AÜG: Bezeichnung als Arbeitnehmerüberlassung, Erlaubniserklärung mit Verweis auf den geführten Erlaubnissatz, Tätigkeitsmerkmale, erforderliche Qualifikation, wesentliche Arbeitsbedingungen, Arbeitsschutzangaben — dazu Stundenrundung und Zahlungsziel. **Anlegen** und pflegen der Vendor Manager, **in Kraft setzen die beiden Parteien** (Statusmodell 4.8.2, Fußnote [49]): es ist ihr Vertrag. <br>**Die Preise hängen nicht am AÜV, sondern am Kunden:** eine **Preisanlage** je Kunde („Anlage 1" zum Kundenvertrag), je Tag genau eine gültige, eine Preisrunde erzeugt eine neue ab Stichtag für alle Einsätze. Der AÜV nimmt sie in Bezug — ein Satz je Qualifikation für alle Lieferanten (*Frage 37*). Der **Einsatz speichert keinen Satz**, sondern seine Qualifikationsstufe; aufgelöst wird je Leistungstag (3.7, 3.9). <br>Aus den beiden Preislisten wird **eine** Preisanlage; aus dem Abrechnungsbeleg die **Abrechnungsaufstellung** (3.9, 4.5) — Rechnungsvorschau für den Lieferanten und Prüfliste für den Kunden in **einem** Datensatz, netto, mit ausgewiesener Gebührenbemessung. <br>**Umgesetzt am 03.12.2026**: Datenmodell und Migration, Statusmodelle 4.8, Preisauflösung je Leistungstag, Abrechnungsaufstellung, K1 auf den Überlassungsvertrag, Matrixzeile und Fußnoten [48]/[49]. 1 247 + 359 Prüfungen und 267 Gherkin-Szenarien grün. <br>**Vollständig am 04.12.2026**: die Urkunde zur Textform entsteht mit der zweiten Freigabe (4.8.2), die Stundenrundung wirkt mit dem Zeitmodell (*Frage 48*), und Organisationsvertrag (4.8.1) wie Preisanlage (4.8.3) haben ihren Dienst — damit laufen **alle sieben** Systemübergänge aus 4.0 Regel 10. |
| 63 | **Was geschieht mit einem genehmigten Abweichungssatz, wenn eine Preisrunde den Regelsatz über ihn hinaushebt?** Eine Abweichung nach *Frage 17* ist ein **absoluter** Satz, am Einsatz vereinbart und von beiden Seiten genehmigt. Eine Preisrunde gilt „ab dem vereinbarten Zeitpunkt für alle Einsätze" (*Frage 62*) — sie lässt den Abweichungssatz aber unberührt, weil er eigens genehmigt wurde. Steigt der Regelsatz über ihn, würde der Einsatz mit dem **Mangelberuf-Zuschlag** billiger abgerechnet als ein gewöhnlicher. Denkbar sind: (a) die Abweichung gilt unverändert weiter, (b) maßgeblich ist der **höhere** der beiden Sätze, (c) die Abweichung endet mit der Preisrunde und wird neu genehmigt. Die drei ergeben verschiedene Beträge, und (c) hält am Vereinbarungsgedanken fest, kostet aber eine Genehmigungsrunde je Preisrunde. Bis zur Antwort gilt (a), der Wortlaut der Vereinbarung — und 3.3 nennt den Fall ausdrücklich, statt ihn zu verschweigen. | Kapitel 3.3, 3.7 | offen |
| 64 | **Genügt die Freigabe beider Parteien im System der Form des § 12 Abs. 1 Satz 1 AÜG — oder braucht der Überlassungsvertrag eine Urkunde außerhalb?** § 12 Abs. 1 Satz 1 AÜG verlangt für den Vertrag zwischen Verleiher und Entleiher eine Form; nach dem Bürokratieentlastungsgesetz IV ist es **Textform** statt wie zuvor Schriftform. Ob zwei protokollierte Freigaben im System diese Form erfüllen — und ob der Vendor Manager als Dritter den Vertragstext stellen darf, ohne Partei zu sein — ist eine **Rechtsfrage** und wird hier nicht geraten. Die Folge ist greifbar: erfüllt die Freigabe die Form nicht, ist der Vertrag formunwirksam, und § 9 Abs. 1 Nr. 1 AÜG macht aus der Überlassung ein Arbeitsverhältnis beim Entleiher. Der Feldsatz in 3.3 trägt beide Fälle: `documentRefs` nimmt eine Urkunde auf, die Freigabevermerke bleiben davon unberührt. | Kapitel 3.3, 4.8 | **geklärt (03.12.2026) — Textform genügt, und daraus folgt eine Vorbedingung.** § 12 Abs. 1 Satz 1 AÜG verlangt seit dem **1. Januar 2025** nur noch **Textform** (Artikel 55 des Vierten Bürokratieentlastungsgesetzes, BGBl. 2024 I Nr. 323); bis dahin war Schriftform vorgeschrieben, also eigenhändige Unterschriften beider Parteien auf derselben Urkunde. Textform ist § 126b BGB: lesbare, **dauerhafte** Wiedergabe in Schriftzeichen mit Nennung des Erklärenden — **ohne** Unterschrift. Zwei protokollierte Freigaben genügen der Form deshalb, **wenn** der Vertragstext dauerhaft wiedergegeben ist. <br>Daraus die Vorbedingung in 4.8.2: Der Übergang `inRelease` → `active` **schreibt den Vertragstext als Dokument fest** (3.10). Eine Datenbanksicht, die sich mit dem nächsten Pflegevorgang ändert, ist keine dauerhafte Wiedergabe — und ein formunwirksamer Vertrag eröffnet § 9 Abs. 1 Nr. 1 AÜG. Dasselbe Dokument belegt die zweite Anforderung: Vertragsschluss **vor** Beginn der Überlassung. <br>**Keine Rechtsfrage mehr offen.** Kaufmännisch zu entscheiden bleibt, ob zusätzlich eine Signatur gewollt ist — die Form verlangt sie nicht, der Beweiswert im Streitfall steigt mit ihr. |

Neue Fragen werden hier ergänzt, nicht im Code beantwortet.
