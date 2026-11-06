# Ramadan-Tagesplanung

Stand: 26.10.2026. Lokaler Prototyp; fachlicher und religiöser Review ausstehend.

Die Tagesplanung verwendet den vorhandenen Schweizer Prayer-Provider mit Stadt und Methode aus den Einstellungen. Fajr und Maghrib werden für ein explizites gregorianisches Datum berechnet. Die Dauer ist die tatsächlich verstrichene Zeit zwischen beiden Zeitpunkten, keine Subtraktion angezeigter Ortsstunden. Alle Anzeigen gelten für Europe/Zurich.

## Kalender- und Inhaltsgrenze

Ein frei ausgewählter Tag wird niemals als bestätigter Ramadan-Tag ausgegeben. Monatsbeginn, Monatsende, Mondsichtung und eine Hijri-Tagesnummer sind nicht hinterlegt. Die lokale Gemeinschaft muss den Monatskalender bestätigen. Es gibt keinen zusätzlichen Imsak-Abstand. Inhaltlicher Bezug: Quran 2:187 (https://quran.com/2/187); technische Methoden: https://praytimes.org/docs/methods. Das ist keine fachliche Freigabe der berechneten Zeiten.

## Struktur und Bedienung

- `features/ramadan/types.ts`: berechneter Tagesvertrag ohne erfundene Kalenderquelle oder Zielhistorie.
- `engines/ramadan/dayPlan.ts`: pure Datumskontrolle, Kalendertagwechsel und Ableitung aus dem bestehenden Provider. Keine React-, Netzwerk- oder Speicherabhängigkeit.
- `application/ramadanGoalsStore.ts`: separat testbarer Lade- und Schreibzustand für lokale Tagesziele. Parallele Ladevorgänge werden zusammengeführt; vor erfolgreichem Laden und während eines Schreibvorgangs sind Änderungen gesperrt.
- `ui/screens/RamadanScreen.tsx`: heutiger Tag, Datumseingabe, vorheriger/nächster Tag, Zeiten, Methode, lokale Tagesziele und sichtbarer Reviewstatus.

Datumseingaben sind auf echte Kalenderdaten von 2000 bis 2099 begrenzt. Ein fehlerhafter Eintrag verändert die angezeigte Planung nicht und erzeugt eine Fehlermeldung. Im Heute-Modus folgt der Tag dem laufenden App-Zeitgeber auch über Schweizer Mitternacht. Bei manuell gewähltem Datum bleibt die Auswahl stehen. Ein Orts- oder Methodenwechsel verwendet die aktuellen App-Einstellungen.

Es werden keine Fastentage, Gesundheitsdaten oder religiösen Leistungen gespeichert. Die Datumsauswahl ist flüchtig. Freiwillige persönliche Tagesziele und ihr Erledigt-Status werden ausschließlich lokal für höchstens 30 Kalendertage gespeichert; es gibt dafür keinen Score, kein Konto, keine Cloud und keine Analytics. Systemerinnerungen, Monatskalender und ein lokaler fachlicher Abgleich sind weitere, getrennte Schritte.
