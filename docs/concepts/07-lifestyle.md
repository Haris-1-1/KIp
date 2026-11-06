# Student, Halal und Zakat & Finance

## Student Mode

Eigener Bereich `src/features/student`: Aufgaben und Lernbloecke sind als Modelle vorhanden. Vorgesehen sind Stundenplan, Fokusphasen, Aufgaben und Salah-Pausen. Fachregeln fuer Zeitkonflikte bekommen eine eigene Planungs-Engine.

## Halal

Eigener Bereich `src/features/halal`: Orte und Produkte mit Quelle, Evidenztyp und gegebenenfalls Zertifizierungsstelle. Schweiz zuerst. Suchfilter, Favoriten und aktuelle Nachweise werden implementiert. Selbstauskunft, bestaetigte Zertifizierung und unbekannter Status muessen unterscheidbar bleiben.

## Zakat & Finance

Eigener Bereich `src/features/finance`: Betraege als ganze Rappen in CHF, Quelle und Stand des Nisab, Haltedauer und explizite Berechnungsregel. Rechner und persoenliche Uebersicht sind geplant. Die Berechnungspolitik und Behandlung der Vermoegensarten sind noch offen; das Geruest liefert noch keinen pauschalen Religions-/Finanzrechner.

Die bisherigen Modelle sind ein Startpunkt, keine vollstaendigen Implementierungen. Datenquellen, konkretes Finanzmodell und Screens werden als naechste Schritte ergaenzt.
