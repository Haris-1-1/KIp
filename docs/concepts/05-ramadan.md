# Ramadan

Suhoor-/Iftar-Zeiten nutzen den echten Prayer-Time-Provider für den ausgewählten Ort. Die Tagesansicht bietet zusätzlich freiwillige, ausschließlich lokale Tagesziele. Ein bestätigter Monatskalender bleibt im Umfang, ist aber noch nicht umgesetzt.

Eigener Codebereich: `src/features/ramadan`; Tagesmodell und Zieltypen sind vorhanden. Die astronomisch berechneten Fajr-/Maghrib-Zeiten werden transparent als Orientierung angezeigt. Ob ein gewähltes Datum tatsächlich zum Ramadan gehört, wird nicht behauptet; verbindliche Monatsgrenzen fehlen weiterhin.

## Freiwillige Tagesziele

- Fünf neutrale Vorschläge und höchstens ein eigener Kurztext pro Tag.
- Erledigt/offen ist eine private Planungshilfe, kein Score, keine Streak und keine Bewertung der Frömmigkeit.
- Speicherung nur nach ISO-Kalendertag, ohne Uhrzeit, Änderungsverlauf, Konto, Cloud oder Analytics.
- Höchstens 30 Tageseinträge; ältere Einträge werden lokal verworfen.
- Strikter versionierter Codec lehnt unbekannte, korrupte und übergroße Daten ab.
- Alle lokal gespeicherten Ziele lassen sich nach einer Bestätigung direkt löschen.
- Bei Ladefehlern bleiben Änderungen gesperrt; „Tagesziele erneut laden“ erlaubt
  einen ausdrücklichen Lese-Retry. Beschädigte Daten werden nicht automatisch
  überschrieben oder gelöscht. Nach erfolgreichem Laden startet ein veralteter
  Retry-Aufruf keinen weiteren Read; laufende Reads werden nicht dupliziert.

Nächste Implementierung: fachlich abgestimmte Monatsquelle und optional lokale Erinnerungen mit eigenem Opt-in. Vor einer Erweiterung ist zu klären, ob Erinnerungen einen echten Produktnutzen bieten, ohne sensible religiöse Gewohnheitsprofile zu erzeugen.
