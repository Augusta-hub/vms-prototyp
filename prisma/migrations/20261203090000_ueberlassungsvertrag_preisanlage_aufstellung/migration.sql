-- SPEC 3.3, 3.7, 3.9, 4.5, 4.8 (Entscheidung zu Frage 62): der
-- Ueberlassungsvertrag als eigenes Objekt, eine Preisanlage je Kunde, die
-- Abrechnungsaufstellung anstelle des Belegs.
--
-- WAS SICH AENDERT
--
--  1. Neu: "TemporaryWorkAgreement" -- der AUEV zwischen Entleiher und
--     Verleiher mit dem Feldsatz des § 12 AUEG. Angelegt vom Vendor Manager, in
--     Kraft gesetzt von beiden Parteien (Statusmodell 4.8.2).
--  2. "RateCard" verliert "rateCardScope": es gibt keine Einkaufs- und keine
--     Verkaufsseite (1.2). "RateCardItem" verliert "minimumHours" (es gibt
--     keine Mindestabrechnung, Frage 54) und die positionsbezogene Laufzeit
--     (sie wuerde "je Kunde an einem Tag genau eine gueltige Anlage"
--     aushoehlen).
--  3. "MasterAgreement" bekommt "feeRatePercent" -- der Gebuehrensatz des
--     Vendor Managers, vereinbart im Lieferantenvertrag (1.2).
--  4. "Assignment" verliert die beiden Preispositionen und bekommt
--     "temporaryWorkAgreementId" und "qualificationLevel": der Einsatz
--     speichert keinen Satz mehr, weil eine Preisrunde ab Stichtag fuer alle
--     Einsaetze gilt. Dazu die zwei Genehmigungsvermerke der Abweichung
--     (Frage 17).
--  5. "BillingDocument" wird "BillingStatement": ohne Belegart, ohne Seite,
--     ohne Steuerfelder (die Aufstellung ist netto, Frage 52 gegenstandslos),
--     mit Kunde, Lieferant und AUEV als Pflicht und mit der
--     Gebuehrenbemessung. "BillingStatementItem" bekommt "serviceDate" --
--     ohne Leistungstag ist der Satz bei einer Preisrunde innerhalb der
--     Periode nicht auflösbar.
--
-- ZUR ANWENDUNG
--
-- Diese Migration ist NICHT datenerhaltend: "Assignment" und
-- "BillingStatement" bekommen Pflichtspalten, fuer die es in bestehenden
-- Zeilen keinen richtigen Wert gibt -- einen zu erfinden waere eine stille
-- Falschangabe ueber einen Vertrag, den es nicht gab. Die
-- Entwicklungsdatenbank fuehrt ausschliesslich synthetische Daten (CLAUDE.md,
-- Regel 3) und wird deshalb zurueckgesetzt und neu befuellt:
--
--   npx prisma migrate reset
--
-- Produktivdaten gibt es nicht; eine Umstellungsstrategie fuer bestehende
-- Einsaetze und Belege ist daher nicht Teil dieser Migration. Sie waere es,
-- sobald das System Echtdaten fuehrt -- und dann braeuchte sie fuer jeden
-- bestehenden Einsatz einen AUEV, also eine fachliche Entscheidung und keine
-- SQL-Zeile.

-- CreateEnum
CREATE TYPE "TemporaryWorkAgreementStatus" AS ENUM ('draft', 'inRelease', 'active', 'expired', 'terminated');

-- CreateEnum
CREATE TYPE "HourRoundingUnit" AS ENUM ('quarterHour', 'tenthHour', 'halfHour', 'fullHour');

-- CreateEnum
CREATE TYPE "HourRoundingMode" AS ENUM ('up', 'down', 'commercial');

-- CreateEnum
CREATE TYPE "HourRoundingLevel" AS ENUM ('segment', 'calendarDay', 'timesheet');

-- CreateEnum
CREATE TYPE "BillingStatementStatus" AS ENUM ('created', 'inReview', 'released', 'disputed', 'confirmed', 'cancelled');

-- AlterEnum
ALTER TYPE "DocumentSubjectType" ADD VALUE 'temporaryWorkAgreement';

-- AlterEnum
BEGIN;
CREATE TYPE "NotificationTrigger_new" AS ENUM ('permitExpiry', 'maxDurationThreshold', 'equalPayThreshold', 'documentExpiry', 'interruptionThreshold', 'timesheetNotSubmitted', 'timesheetNotApproved', 'billingStatementDisputed', 'statusTransition', 'ruleWarning', 'nightlyRunMissed', 'demandApprovalOverdue', 'tenderNoOffer', 'submissionFeedbackOverdue', 'extensionApprovalOverdue', 'invitationNotViewed');
ALTER TABLE "Notification" ALTER COLUMN "trigger" TYPE "NotificationTrigger_new" USING ("trigger"::text::"NotificationTrigger_new");
ALTER TYPE "NotificationTrigger" RENAME TO "NotificationTrigger_old";
ALTER TYPE "NotificationTrigger_new" RENAME TO "NotificationTrigger";
DROP TYPE "public"."NotificationTrigger_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "Assignment" DROP CONSTRAINT "Assignment_agreedRateCardItemId_fkey";

-- DropForeignKey
ALTER TABLE "Assignment" DROP CONSTRAINT "Assignment_customerRateCardItemId_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_billingPeriodId_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_cancellationOfId_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_cancelledById_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_confirmedById_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_createdById_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_customerId_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_deactivatedById_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_disputedById_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_releasedById_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_supplierId_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_tenantId_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocument" DROP CONSTRAINT "BillingDocument_updatedById_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocumentItem" DROP CONSTRAINT "BillingDocumentItem_assignmentId_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocumentItem" DROP CONSTRAINT "BillingDocumentItem_billingDocumentId_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocumentItem" DROP CONSTRAINT "BillingDocumentItem_costCenterId_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocumentItem" DROP CONSTRAINT "BillingDocumentItem_createdById_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocumentItem" DROP CONSTRAINT "BillingDocumentItem_premiumTypeId_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocumentItem" DROP CONSTRAINT "BillingDocumentItem_rateCardItemId_fkey";

-- DropForeignKey
ALTER TABLE "BillingDocumentItem" DROP CONSTRAINT "BillingDocumentItem_timesheetId_fkey";

-- DropForeignKey
ALTER TABLE "_BillingDocumentTimesheets" DROP CONSTRAINT "_BillingDocumentTimesheets_A_fkey";

-- DropForeignKey
ALTER TABLE "_BillingDocumentTimesheets" DROP CONSTRAINT "_BillingDocumentTimesheets_B_fkey";

-- AlterTable
ALTER TABLE "Assignment" DROP COLUMN "agreedRateCardItemId",
DROP COLUMN "customerRateCardItemId",
ADD COLUMN     "qualificationLevel" TEXT NOT NULL,
ADD COLUMN     "rateDeviationApprovedAt" TIMESTAMP(3),
ADD COLUMN     "rateDeviationApprovedById" TEXT,
ADD COLUMN     "rateDeviationOperatorApprovedAt" TIMESTAMP(3),
ADD COLUMN     "rateDeviationOperatorApprovedById" TEXT,
ADD COLUMN     "temporaryWorkAgreementId" TEXT NOT NULL;

-- Die drei Nummernkreise je Belegart (Migration vom 12.11.2026) fallen weg:
-- es gibt keine Belegarten mehr (1.2). Die Zeilen muessen VOR dem Umbau des
-- Primaerschluessels verschwinden, sonst scheitert die neue Pflichtspalte an
-- ihnen. Ihr letzter Zaehlerstand ist nicht zu retten und auch nicht zu
-- retten wert: er zaehlte Belege, die es nicht mehr gibt.
DELETE FROM "BillingNumberRange";

-- AlterTable
ALTER TABLE "BillingNumberRange" DROP CONSTRAINT "BillingNumberRange_pkey",
DROP COLUMN "documentType",
ADD COLUMN     "scope" TEXT NOT NULL,
ADD CONSTRAINT "BillingNumberRange_pkey" PRIMARY KEY ("scope");

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "temporaryWorkAgreementId" TEXT;

-- AlterTable
ALTER TABLE "MasterAgreement" ADD COLUMN     "feeRatePercent" DECIMAL(6,4);

-- AlterTable
ALTER TABLE "RateCard" DROP COLUMN "rateCardScope";

-- AlterTable
ALTER TABLE "RateCardItem" DROP COLUMN "minimumHours",
DROP COLUMN "validFrom",
DROP COLUMN "validTo";

-- DropTable
DROP TABLE "BillingDocument";

-- DropTable
DROP TABLE "BillingDocumentItem";

-- DropTable
DROP TABLE "_BillingDocumentTimesheets";

-- DropEnum
DROP TYPE "BillingDirection";

-- DropEnum
DROP TYPE "BillingDocumentStatus";

-- DropEnum
DROP TYPE "BillingDocumentType";

-- DropEnum
DROP TYPE "RateCardScope";

-- CreateTable
CREATE TABLE "TemporaryWorkAgreement" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "agreementNumber" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "validFrom" TIMESTAMP(3) NOT NULL,
    "validTo" TIMESTAMP(3),
    "designatedAsTemporaryWork" BOOLEAN NOT NULL DEFAULT false,
    "permitDeclaredId" TEXT,
    "activityRequirements" TEXT,
    "requiredQualification" TEXT,
    "essentialWorkingConditions" TEXT,
    "safetyConditionsNote" TEXT,
    "premiumTerms" TEXT,
    "hourRoundingUnit" "HourRoundingUnit" NOT NULL DEFAULT 'quarterHour',
    "hourRoundingMode" "HourRoundingMode" NOT NULL DEFAULT 'commercial',
    "hourRoundingLevel" "HourRoundingLevel" NOT NULL DEFAULT 'calendarDay',
    "paymentTermsDays" INTEGER,
    "noticePeriodDays" INTEGER,
    "customerReleasedAt" TIMESTAMP(3),
    "customerReleasedById" TEXT,
    "supplierReleasedAt" TIMESTAMP(3),
    "supplierReleasedById" TEXT,
    "terminatedAt" TIMESTAMP(3),
    "terminatedById" TEXT,
    "terminationReason" TEXT,
    "terminationRequestedCustomerId" TEXT,
    "terminationRequestedSupplierId" TEXT,
    "status" "TemporaryWorkAgreementStatus" NOT NULL,
    "externalReference" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT,
    "updatedAt" TIMESTAMP(3),
    "updatedById" TEXT,
    "deactivatedAt" TIMESTAMP(3),
    "deactivatedById" TEXT,

    CONSTRAINT "TemporaryWorkAgreement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BillingStatement" (
    "id" TEXT NOT NULL,
    "tenantId" TEXT NOT NULL,
    "statementNumber" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "supplierId" TEXT NOT NULL,
    "temporaryWorkAgreementId" TEXT NOT NULL,
    "billingPeriodId" TEXT NOT NULL,
    "issueDate" TIMESTAMP(3) NOT NULL,
    "netAmount" DECIMAL(14,4) NOT NULL,
    "currency" TEXT NOT NULL,
    "feeRatePercent" DECIMAL(6,4) NOT NULL,
    "feeBase" DECIMAL(14,4) NOT NULL,
    "feeAmount" DECIMAL(14,4) NOT NULL,
    "createdById" TEXT NOT NULL,
    "releasedAt" TIMESTAMP(3),
    "releasedById" TEXT,
    "disputeReason" TEXT,
    "disputedAt" TIMESTAMP(3),
    "disputedById" TEXT,
    "disputeResolutionNote" TEXT,
    "confirmedAt" TIMESTAMP(3),
    "confirmedById" TEXT,
    "cancelledAt" TIMESTAMP(3),
    "cancelledById" TEXT,
    "cancellationReason" TEXT,
    "cancellationOfId" TEXT,
    "status" "BillingStatementStatus" NOT NULL,
    "externalReference" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3),
    "updatedById" TEXT,
    "deactivatedAt" TIMESTAMP(3),
    "deactivatedById" TEXT,

    CONSTRAINT "BillingStatement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BillingStatementItem" (
    "id" TEXT NOT NULL,
    "billingStatementId" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "timesheetId" TEXT NOT NULL,
    "serviceDate" TIMESTAMP(3) NOT NULL,
    "premiumTypeId" TEXT,
    "quantity" DECIMAL(10,4) NOT NULL,
    "unit" "BillingItemUnit" NOT NULL,
    "unitPrice" DECIMAL(12,4) NOT NULL,
    "amount" DECIMAL(14,4) NOT NULL,
    "rateCardItemId" TEXT,
    "costCenterId" TEXT NOT NULL,
    "externalReference" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT,
    "updatedAt" TIMESTAMP(3),

    CONSTRAINT "BillingStatementItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_BillingStatementTimesheets" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_BillingStatementTimesheets_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "TemporaryWorkAgreement_agreementNumber_key" ON "TemporaryWorkAgreement"("agreementNumber");

-- CreateIndex
CREATE INDEX "TemporaryWorkAgreement_tenantId_idx" ON "TemporaryWorkAgreement"("tenantId");

-- CreateIndex
CREATE INDEX "TemporaryWorkAgreement_customerId_idx" ON "TemporaryWorkAgreement"("customerId");

-- CreateIndex
CREATE INDEX "TemporaryWorkAgreement_supplierId_idx" ON "TemporaryWorkAgreement"("supplierId");

-- CreateIndex
CREATE INDEX "TemporaryWorkAgreement_status_idx" ON "TemporaryWorkAgreement"("status");

-- CreateIndex
CREATE UNIQUE INDEX "BillingStatement_statementNumber_key" ON "BillingStatement"("statementNumber");

-- CreateIndex
CREATE UNIQUE INDEX "BillingStatement_cancellationOfId_key" ON "BillingStatement"("cancellationOfId");

-- CreateIndex
CREATE INDEX "BillingStatement_tenantId_idx" ON "BillingStatement"("tenantId");

-- CreateIndex
CREATE INDEX "BillingStatement_billingPeriodId_idx" ON "BillingStatement"("billingPeriodId");

-- CreateIndex
CREATE INDEX "BillingStatement_customerId_idx" ON "BillingStatement"("customerId");

-- CreateIndex
CREATE INDEX "BillingStatement_supplierId_idx" ON "BillingStatement"("supplierId");

-- CreateIndex
CREATE INDEX "BillingStatement_status_idx" ON "BillingStatement"("status");

-- CreateIndex
CREATE INDEX "BillingStatement_temporaryWorkAgreementId_idx" ON "BillingStatement"("temporaryWorkAgreementId");

-- CreateIndex
CREATE INDEX "BillingStatementItem_billingStatementId_idx" ON "BillingStatementItem"("billingStatementId");

-- CreateIndex
CREATE INDEX "BillingStatementItem_timesheetId_idx" ON "BillingStatementItem"("timesheetId");

-- CreateIndex
CREATE INDEX "BillingStatementItem_assignmentId_idx" ON "BillingStatementItem"("assignmentId");

-- CreateIndex
CREATE INDEX "BillingStatementItem_serviceDate_idx" ON "BillingStatementItem"("serviceDate");

-- CreateIndex
CREATE UNIQUE INDEX "BillingStatementItem_billingStatementId_timesheetId_service_key" ON "BillingStatementItem"("billingStatementId", "timesheetId", "serviceDate", "premiumTypeId");

-- CreateIndex
CREATE INDEX "_BillingStatementTimesheets_B_index" ON "_BillingStatementTimesheets"("B");

-- CreateIndex
CREATE INDEX "Assignment_temporaryWorkAgreementId_idx" ON "Assignment"("temporaryWorkAgreementId");

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_permitDeclaredId_fkey" FOREIGN KEY ("permitDeclaredId") REFERENCES "SupplierPermit"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_customerReleasedById_fkey" FOREIGN KEY ("customerReleasedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_supplierReleasedById_fkey" FOREIGN KEY ("supplierReleasedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_terminatedById_fkey" FOREIGN KEY ("terminatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_terminationRequestedCustomerId_fkey" FOREIGN KEY ("terminationRequestedCustomerId") REFERENCES "Customer"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_terminationRequestedSupplierId_fkey" FOREIGN KEY ("terminationRequestedSupplierId") REFERENCES "Supplier"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TemporaryWorkAgreement" ADD CONSTRAINT "TemporaryWorkAgreement_deactivatedById_fkey" FOREIGN KEY ("deactivatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_temporaryWorkAgreementId_fkey" FOREIGN KEY ("temporaryWorkAgreementId") REFERENCES "TemporaryWorkAgreement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_rateDeviationApprovedById_fkey" FOREIGN KEY ("rateDeviationApprovedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_rateDeviationOperatorApprovedById_fkey" FOREIGN KEY ("rateDeviationOperatorApprovedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_temporaryWorkAgreementId_fkey" FOREIGN KEY ("temporaryWorkAgreementId") REFERENCES "TemporaryWorkAgreement"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Customer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "Supplier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_temporaryWorkAgreementId_fkey" FOREIGN KEY ("temporaryWorkAgreementId") REFERENCES "TemporaryWorkAgreement"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_billingPeriodId_fkey" FOREIGN KEY ("billingPeriodId") REFERENCES "BillingPeriod"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_releasedById_fkey" FOREIGN KEY ("releasedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_disputedById_fkey" FOREIGN KEY ("disputedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_confirmedById_fkey" FOREIGN KEY ("confirmedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_cancelledById_fkey" FOREIGN KEY ("cancelledById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_cancellationOfId_fkey" FOREIGN KEY ("cancellationOfId") REFERENCES "BillingStatement"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatement" ADD CONSTRAINT "BillingStatement_deactivatedById_fkey" FOREIGN KEY ("deactivatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatementItem" ADD CONSTRAINT "BillingStatementItem_billingStatementId_fkey" FOREIGN KEY ("billingStatementId") REFERENCES "BillingStatement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatementItem" ADD CONSTRAINT "BillingStatementItem_assignmentId_fkey" FOREIGN KEY ("assignmentId") REFERENCES "Assignment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatementItem" ADD CONSTRAINT "BillingStatementItem_timesheetId_fkey" FOREIGN KEY ("timesheetId") REFERENCES "Timesheet"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatementItem" ADD CONSTRAINT "BillingStatementItem_premiumTypeId_fkey" FOREIGN KEY ("premiumTypeId") REFERENCES "PremiumType"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatementItem" ADD CONSTRAINT "BillingStatementItem_rateCardItemId_fkey" FOREIGN KEY ("rateCardItemId") REFERENCES "RateCardItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatementItem" ADD CONSTRAINT "BillingStatementItem_costCenterId_fkey" FOREIGN KEY ("costCenterId") REFERENCES "CostCenter"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BillingStatementItem" ADD CONSTRAINT "BillingStatementItem_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BillingStatementTimesheets" ADD CONSTRAINT "_BillingStatementTimesheets_A_fkey" FOREIGN KEY ("A") REFERENCES "BillingStatement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BillingStatementTimesheets" ADD CONSTRAINT "_BillingStatementTimesheets_B_fkey" FOREIGN KEY ("B") REFERENCES "Timesheet"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Partieller Index fuer die Grundleistungspositionen (SPEC 3.9).
--
-- Der Index oben deckt nur die Zuschlagspositionen: in SQL sind zwei NULL
-- verschieden, zwei Grundleistungspositionen zum selben Journal und selben
-- Leistungstag waeren also erlaubt -- gerade sie soll der Index verhindern,
-- denn sie waeren eine doppelte Abrechnung derselben Stunden. Prisma kann
-- einen partiellen Index nicht ausdruecken; deshalb steht er hier.
--
-- Neu gegenueber der Fassung vom 12.11.2026: der Leistungstag ist Teil des
-- Schluessels. Ein Journal kann Tage aus zwei Preisanlagen enthalten, wenn
-- eine Preisrunde mitten in die Periode faellt (SPEC 3.3).
CREATE UNIQUE INDEX "BillingStatementItem_base_position_key"
  ON "BillingStatementItem" ("billingStatementId", "timesheetId", "serviceDate")
  WHERE "premiumTypeId" IS NULL;

-- Der Nummernkreis der Aufstellungen (SPEC 3.9).
--
-- Eine Zeile, weil es nur eine Gattung gibt: die Belegarten sind entfallen
-- (1.2). Sie entsteht hier und nicht bei der ersten Aufstellung, damit die
-- Zeile vorhanden ist, wenn sie gesperrt wird (SELECT ... FOR UPDATE); der
-- Dienst legt sie zusaetzlich an, falls sie fehlt.
INSERT INTO "BillingNumberRange" ("scope", "lastNumber")
  VALUES ('billingStatement', 0)
  ON CONFLICT ("scope") DO NOTHING;
