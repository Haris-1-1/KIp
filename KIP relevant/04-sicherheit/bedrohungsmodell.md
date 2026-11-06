# Sicherheitsmodell des Geruests

## Daten und Grenzen

Settings und Lernfortschritt liegen lokal. Stadt ist eine manuelle Angabe; das Geruest fordert keinen GPS-Zugriff an. Keine Konten, Provider-Keys oder Remote-Persistenz. Religiöse Lern-/Alltagsdaten koennen sensibel sein; das weitere Datenmodell muss das beruecksichtigen.

## Schutz und offene Arbeit

| Risiko | Bereits vorhanden | Weitere Arbeit |
| --- | --- | --- |
| Korrupte Settings | Groessenlimit, Version, Allowlist, Dauer-/Stringgrenzen | Migrationen testen |
| Alte Werte nach schnellen Klicks | Schreibvorgaenge nacheinander | Speicherfehler und Wiederholungen testen |
| Endlose Sperre | Keine erreichbare Shield-Aktivierung; idempotente release-only Löschung des festen eigenen Stores, geschütztes Generationen-Journal und Monitor-Vorlage ohne Start-Aktivierung | Xcode-Kompilierung, echte Extension-Einbettung, Restart-/Deadline-/Rechteentzug-Tests auf iPhone |
| Verspäteter nativer Callback | Freigabe nur bei eigenem Activity-Namen und passender aktiver Journal-Generation | Parallelitäts- und OS-Callback-Test auf iPhone |
| Fremde Screen-Time-Regeln verändert | Fester eigener `ManagedSettingsStore`; kein Default-Store und kein parameterloses Stoppen aller Aktivitäten | Mit weiteren Screen-Time-Regeln auf Testgerät prüfen |
| Unnoetige Rechte | Kein GPS-/Notification-/Screen-Time-Request im Geruest | Rechte getrennt und bedarfsgerecht anfordern |
| Secrets im Repository | `.gitignore`, keine Keys im Code | Secret Scan vor Remote-Push |
| Ungepruefte Lerninhalte | Quellen und Draft-Status | Fachliches Review vor Release |
| Erfundenes Verzeichnis | Noch keine Fake-Orte importiert | Quellen, Gueltigkeit und Aktualisierung |
| Community-Missbrauch | Noch keine externe API | Auth, Rechte, Rate Limits, Moderation |
| Manipulierte lokale XP | Validierung und Tageslimit im normalen Ablauf | Kein manipulationssicheres Ranking versprechen |
| Package-Schwachstellen | Audit durchgefuehrt und dokumentiert | Bekannte Meldungen vor Distribution beheben |

AsyncStorage ist nicht fuer Zugangsdaten vorgesehen. Kuenftige Tokens in einen geeigneten sicheren Speicher legen. Keine Standortverlaeufe oder begruendungspflichtige Pause planen. Logs sollen keine persoenlichen Angaben oder Lerninhalte enthalten. Der archivierte AI-Bereich hat keine aktive Datenuebertragung.

Die App ist noch nicht sicherheitsgeprueft oder fuer Produktion freigegeben. Das ist eine dokumentierte Ausgangsbasis fuer die weitere Umsetzung.
