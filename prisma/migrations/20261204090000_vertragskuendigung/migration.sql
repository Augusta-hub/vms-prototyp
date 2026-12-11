-- Die **Kündigung des Organisationsvertrags** (SPEC 3.3, 4.8.1).
--
-- 4.8.1 macht den Kündigungsgrund zur Vorbedingung des Übergangs
-- `→ terminated`; das Objekt führte ihn bisher nicht. Drei Spalten, alle
-- optional — datenerhaltend.
--
-- **Keine Kettenwirkung:** die Überlassungsverträge der Gegenpartei bleiben
-- unberührt (4.8.1). Der Vendor Manager beendet keinen Vertrag zwischen zwei
-- Dritten, indem er seinen eigenen beendet; bestehen noch aktive, ist das
-- ein Eskalationsanlass.

-- AlterTable
ALTER TABLE "MasterAgreement" ADD COLUMN     "terminatedAt" TIMESTAMP(3),
ADD COLUMN     "terminatedById" TEXT,
ADD COLUMN     "terminationReason" TEXT;

-- AddForeignKey
ALTER TABLE "MasterAgreement" ADD CONSTRAINT "MasterAgreement_terminatedById_fkey" FOREIGN KEY ("terminatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

