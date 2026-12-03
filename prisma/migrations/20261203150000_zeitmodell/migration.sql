-- Das **Zeitmodell** des Standorts (SPEC 3.8, Fragen 50, 60 und 61).
--
-- Vier Änderungen:
--
--  1. `TimeModel` samt Arbeitszeit- und Pausenfenstern — die Vorgabe des
--     Kunden, wann gearbeitet und wann Pause gemacht wird. Die **Lage** der
--     Pause entscheidet über die Zuschlagsstunden (Frage 50).
--  2. `Assignment.timeModelId` — Vorbelegung je Einsatz (Frage 60), und
--     `TimeEntry.timeModelId` — je Zeitposition änderbar.
--  3. `TimeEntry.entryKind` — Sollzeit, Mehrarbeit, Minderzeit oder der
--     Regelfall (Frage 61). Bestehende Zeilen bekommen `work`; das ist ihr
--     bisheriges Verhalten, keine Umdeutung.
--  4. `HourRoundingLevel` verliert `timesheet`: die Aufstellung führt eine
--     Position je Leistungstag (3.9), eine Rundung auf der Journalsumme ließe
--     sich darauf nur mit einer erfundenen Verteilungsregel zurückrechnen
--     (3.3, Frage 48). Kein Datensatz trägt den Wert — die Vorbelegung ist
--     `calendarDay` —, der Umbau des Katalogs ist deshalb datenerhaltend.

-- CreateEnum
CREATE TYPE "RecordingMode" AS ENUM ('shiftSchedule', 'actualMinutes');

-- CreateEnum
CREATE TYPE "TimeEntryKind" AS ENUM ('work', 'shiftTarget', 'additionalWork', 'shortTime');

-- AlterEnum
BEGIN;
CREATE TYPE "HourRoundingLevel_new" AS ENUM ('segment', 'calendarDay');
ALTER TABLE "public"."TemporaryWorkAgreement" ALTER COLUMN "hourRoundingLevel" DROP DEFAULT;
ALTER TABLE "TemporaryWorkAgreement" ALTER COLUMN "hourRoundingLevel" TYPE "HourRoundingLevel_new" USING ("hourRoundingLevel"::text::"HourRoundingLevel_new");
ALTER TYPE "HourRoundingLevel" RENAME TO "HourRoundingLevel_old";
ALTER TYPE "HourRoundingLevel_new" RENAME TO "HourRoundingLevel";
DROP TYPE "public"."HourRoundingLevel_old";
ALTER TABLE "TemporaryWorkAgreement" ALTER COLUMN "hourRoundingLevel" SET DEFAULT 'calendarDay';
COMMIT;

-- AlterTable
ALTER TABLE "Assignment" ADD COLUMN     "timeModelId" TEXT;

-- AlterTable
ALTER TABLE "TimeEntry" ADD COLUMN     "entryKind" "TimeEntryKind" NOT NULL DEFAULT 'work',
ADD COLUMN     "timeModelId" TEXT;

-- CreateTable
CREATE TABLE "TimeModel" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "siteId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "recordingMode" "RecordingMode" NOT NULL,
    "validFrom" TIMESTAMP(3) NOT NULL,
    "validTo" TIMESTAMP(3),
    "externalReference" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT,
    "updatedAt" TIMESTAMP(3),
    "updatedById" TEXT,
    "deactivatedAt" TIMESTAMP(3),
    "deactivatedById" TEXT,

    CONSTRAINT "TimeModel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TimeModelWindow" (
    "id" TEXT NOT NULL,
    "timeModelId" TEXT NOT NULL,
    "weekday" INTEGER NOT NULL,
    "fromMinute" INTEGER NOT NULL,
    "toMinute" INTEGER NOT NULL,

    CONSTRAINT "TimeModelWindow_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TimeModelBreak" (
    "id" TEXT NOT NULL,
    "timeModelId" TEXT NOT NULL,
    "weekday" INTEGER NOT NULL,
    "fromMinute" INTEGER NOT NULL,
    "toMinute" INTEGER NOT NULL,

    CONSTRAINT "TimeModelBreak_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "TimeModel_tenantId_idx" ON "TimeModel"("tenantId");

-- CreateIndex
CREATE INDEX "TimeModel_siteId_idx" ON "TimeModel"("siteId");

-- CreateIndex
CREATE UNIQUE INDEX "TimeModelWindow_timeModelId_weekday_key" ON "TimeModelWindow"("timeModelId", "weekday");

-- CreateIndex
CREATE INDEX "TimeModelBreak_timeModelId_idx" ON "TimeModelBreak"("timeModelId");

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_timeModelId_fkey" FOREIGN KEY ("timeModelId") REFERENCES "TimeModel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimeModel" ADD CONSTRAINT "TimeModel_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimeModel" ADD CONSTRAINT "TimeModel_siteId_fkey" FOREIGN KEY ("siteId") REFERENCES "Site"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimeModel" ADD CONSTRAINT "TimeModel_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimeModel" ADD CONSTRAINT "TimeModel_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimeModel" ADD CONSTRAINT "TimeModel_deactivatedById_fkey" FOREIGN KEY ("deactivatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimeModelWindow" ADD CONSTRAINT "TimeModelWindow_timeModelId_fkey" FOREIGN KEY ("timeModelId") REFERENCES "TimeModel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimeModelBreak" ADD CONSTRAINT "TimeModelBreak_timeModelId_fkey" FOREIGN KEY ("timeModelId") REFERENCES "TimeModel"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimeEntry" ADD CONSTRAINT "TimeEntry_timeModelId_fkey" FOREIGN KEY ("timeModelId") REFERENCES "TimeModel"("id") ON DELETE SET NULL ON UPDATE CASCADE;

