-- SPEC 3.1 und 4.0 (Entscheidung zu Frage 59): gemeindegebundene Feiertage.
--
-- Drei Feiertage gelten nur in Teilen eines Landes -- das Augsburger
-- Friedensfest, Mariae Himmelfahrt in ueberwiegend katholischen Gemeinden
-- Bayerns und Fronleichnam in einzelnen Gemeinden Sachsens und Thueringens.
-- Sie stehen am Standort und nicht in einer Gemeindeschluesseltabelle: ob
-- Mariae Himmelfahrt gilt, haengt in Bayern an der Konfession der Mehrheit in
-- ueber 2 000 Gemeinden, und eine unvollstaendige Tabelle waere ein
-- stillschweigend falscher Kalender.
--
-- Die Spalte ist eine Liste und hat kein DEFAULT: ein leeres Array bedeutet
-- "nur die Feiertage des Landes" und ist fuer jeden bestehenden Standort die
-- richtige Aussage.

-- CreateEnum
CREATE TYPE "MunicipalHoliday" AS ENUM ('augsburgPeaceFestival', 'assumptionDay', 'corpusChristi');

-- AlterTable
ALTER TABLE "Site" ADD COLUMN     "municipalHolidays" "MunicipalHoliday"[];
