-- Der **Stundeneingang** (SPEC 3.8, Fragen 7 und 47).
--
-- Vier Änderungen:
--
--  1. `Customer.customerApprovalMode` — wie die Kundenstufe erfüllt wird
--     (3.1, 4.4). Vorbelegung `journalReceipt`: der Kunde prüft die Stunden
--     selbst und sendet das Journal; der Eingang **ist** die Freigabe. Diese
--     Vorbelegung gilt damit auch für die bestehenden Kunden — sie ist die
--     Praxis, die die fachliche Prüfung vom 27.11.2026 beschrieben hat.
--  2. `JournalReceipt` — der Beleg: von wem, wann, woraus. Einer je Journal.
--  3. `DocumentCategory.timesheetJournal` und `DocumentSubjectType.timesheet`
--     samt `Document.timesheetId`: das eingegangene Journal ist ein
--     Schriftstück (3.10), und ein Beleg ohne Dokument belegt nichts.
--  4. Datenerhaltend: alle Spalten sind optional oder haben eine Vorbelegung.

-- CreateEnum
CREATE TYPE "CustomerApprovalMode" AS ENUM ('inSystem', 'journalReceipt');

-- AlterEnum
ALTER TYPE "DocumentCategory" ADD VALUE 'timesheetJournal';

-- AlterEnum
ALTER TYPE "DocumentSubjectType" ADD VALUE 'timesheet';

-- AlterTable
ALTER TABLE "Customer" ADD COLUMN     "customerApprovalMode" "CustomerApprovalMode" NOT NULL DEFAULT 'journalReceipt';

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "timesheetId" TEXT;

-- CreateTable
CREATE TABLE "JournalReceipt" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "timesheetId" TEXT NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL,
    "senderName" TEXT NOT NULL,
    "documentId" TEXT NOT NULL,
    "recordedById" TEXT NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JournalReceipt_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "JournalReceipt_timesheetId_key" ON "JournalReceipt"("timesheetId");

-- CreateIndex
CREATE UNIQUE INDEX "JournalReceipt_documentId_key" ON "JournalReceipt"("documentId");

-- CreateIndex
CREATE INDEX "JournalReceipt_tenantId_idx" ON "JournalReceipt"("tenantId");

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_timesheetId_fkey" FOREIGN KEY ("timesheetId") REFERENCES "Timesheet"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JournalReceipt" ADD CONSTRAINT "JournalReceipt_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JournalReceipt" ADD CONSTRAINT "JournalReceipt_timesheetId_fkey" FOREIGN KEY ("timesheetId") REFERENCES "Timesheet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JournalReceipt" ADD CONSTRAINT "JournalReceipt_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "Document"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JournalReceipt" ADD CONSTRAINT "JournalReceipt_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

