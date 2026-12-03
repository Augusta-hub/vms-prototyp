-- Der Wortlaut eines Schriftstücks, das das System selbst erzeugt (SPEC 3.10).
--
-- Anlass ist die Urkunde des Überlassungsvertrags (4.8.2): § 12 Abs. 1 Satz 1
-- AÜG verlangt seit dem 01.01.2025 Textform, und § 126b BGB versteht darunter
-- eine lesbare, **dauerhafte** Wiedergabe in Schriftzeichen. Eine
-- Datenbanksicht, die sich mit dem nächsten Pflegevorgang ändert, ist keine --
-- deshalb wird der Text mit dem Übergang festgeschrieben.
--
-- Datenerhaltend: die Spalte ist optional, bestehende Zeilen bleiben leer.

-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "contentText" TEXT;
