# Sicherheitsmodell des Produkts

## Daten und Grenzen

Settings und Lernfortschritt liegen lokal. Stadt ist eine manuelle Angabe; die
App fordert keinen GPS-Zugriff an. Es gibt derzeit keine Konten, Provider-Keys
oder Remote-Persistenz. Religioese Lern- und Alltagsdaten koennen sensibel sein;
spaetere Datenmodelle muessen das beruecksichtigen.

## Schutz und offene Arbeit

| Risiko | Bereits vorhanden | Weitere Arbeit |
| --- | --- | --- |
| Korrupte Settings | Groessenlimit, Version, Allowlist, Dauer- und Stringgrenzen | Migrationen bei weiteren Schemen erneut testen |
| Alte Werte nach schnellen Klicks | serialisierte Schreibvorgaenge und bestaetigte Zustaende | weitere Speicherfehler und Wiederholungen testen |
| Endlose Sperre | keine erreichbare Shield-Aktivierung; idempotente release-only-Loeschung des eigenen Stores | Xcode-, Restart-, Deadline- und Rechteentzugstests auf iPhone |
| Verspaeteter nativer Callback | Freigabe nur bei eigenem Activity-Namen und passender Journal-Generation | Parallelitaets- und OS-Callback-Test auf iPhone |
| Fremde Screen-Time-Regeln veraendert | fester eigener Managed-Settings-Store | mit weiteren Regeln auf Testgeraet pruefen |
| Unnoetige Rechte | kein GPS; Benachrichtigungen und Screen Time nur bedarfsgerecht | reale Berechtigungsablaeufe pruefen |
| Secrets im Repository | `.gitignore`, keine Keys im App-Code | Secret-Scan vor Veroeffentlichung |
| Ungepruefte Lerninhalte | Quellen und Draft-Status | fachliches Review vor Release |
| Community-Missbrauch | noch keine externe API | Auth, Rechte, Rate Limits und Moderation vor Umsetzung |
| Manipulierte lokale XP | Validierung und Tageslimit im normalen Ablauf | kein manipulationssicheres Ranking versprechen |
| Package-Schwachstellen | Audit dokumentiert | bekannte Meldungen vor Distribution erneut pruefen |

AsyncStorage ist nicht fuer Zugangsdaten vorgesehen. Kuenftige Tokens gehoeren
in einen geeigneten sicheren Speicher. Logs sollen keine persoenlichen Angaben
oder Lerninhalte enthalten. Der archivierte AI-Bereich hat keine aktive
Datenuebertragung.

Die App ist noch nicht sicherheitsgeprueft oder fuer Produktion freigegeben.
Dieses Modell ist eine fortlaufend zu aktualisierende technische Grundlage.
