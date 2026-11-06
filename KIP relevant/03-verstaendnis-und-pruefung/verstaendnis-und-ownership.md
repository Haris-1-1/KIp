# Verstaendnis und Ownership


1. Was macht `App.tsx`, und warum steht dort kaum Fachlogik?
2. Wie unterscheiden sich UI, Application und Engine?
3. Wie gelangt eine Fokusdauer vom Button in den lokalen Speicher?
4. Warum werden lokale Einstellungen vor dem Uebernehmen validiert?
5. Warum braucht der Countdown eine feste Endzeit?
6. Warum kann ein JS-Timer alleine keine iPhone-App sicher sperren und wieder freigeben?
7. Wie verhindert die Quiz-Engine mehrfaches XP am selben Tag?
8. Warum verwenden Learning Streaks `Europe/Zurich`?
9. Welche Funktionen sind bereits implementiert, welche nur modelliert?
10. Was beweisen Tests und Typecheck, und was beweisen sie nicht?
11. Warum verwendet die Ramadan-Tagesplanung denselben Prayer-Provider wie das Dashboard?
12. Warum bestätigt ein berechneter Fajr-/Maghrib-Tagesplan weder Ramadan-Beginn noch Mondsichtung, und warum müssen Datumssprünge als Kalendertage statt als feste 24 Stunden behandelt werden?
13. Warum muss ein beschädigter Speicherstand anders behandelt werden als ein fehlender, und weshalb darf nach einem Ladefehler kein leerer Stand gespeichert werden?
14. Wann werden Antwort, XP und perfekte Runde sichtbar, wenn ein Schreibvorgang fehlschlägt? Wie kann dieselbe Antwort erneut versucht werden?
15. Warum bleibt ein ungespeicherter Fokusabschluss nur im Arbeitsspeicher, und wie verhindert die Wiederholung eine doppelte Zählung?
16. Warum werden die Charakterlevel aus bestätigten Lern-XP abgeleitet, statt Freischaltungen zusätzlich im Look-Speicher zu behaupten?
17. Wie unterscheiden sich Vorschau, freigeschalteter Gegenstand und angelegter Look? Was passiert bei einem Speicherfehler?
18. Warum darf das Laden vorhandener XP keine neue Levelaufstiegs-Meldung auslösen, und weshalb haben die zwölf Level keinen Bezug zu religiösem Rang?
19. Warum zählt eine falsche Erstantwort für eine Tagesmission, obwohl sie keine XP bringt? Wie verhindern gespeicherte Antwortschlüssel eine doppelte Zählung?
20. Warum beginnen Tagesmissionen an Schweizer Mitternacht neu, aber nicht beim Zurückstellen der Uhr am Ende der Sommerzeit? Welche Daten bleiben dabei erhalten?

Mini-Aufgaben: Standard-Fokusdauer selbst aendern und Wirkung erklaeren; einen Test fuer eine neue Pausevariante ergaenzen; eine Beispielfrage samt Quelle fachlich pruefen; eine weitere Schweizer Stadt hinzufuegen.

## Verständnisfragen zum Auftrag vom 29.10.2026

Status: persönlich noch zu prüfen; die folgenden Fragen sind keine bereits nachgewiesenen Antworten.

1. Wie wird die Restzeit nach einem App-Wechsel oder Neustart ermittelt und welche Rolle spielt die Geräteuhr?
2. Wie verhindert die Speicherung eine doppelte Verbuchung, auch wenn ein Schreibvorgang fehlschlägt?
3. Welche Fragen gelten als fällig und warum wurde die Wiederholungsregel gewählt?
4. Weshalb dürfen wiederholte Antworten nicht unbegrenzt XP erzeugen?
5. Wie nutzen Tagesübersicht, nächstes Gebet und Erinnerungsplan denselben Provider? Was kann am Sommerzeitwechsel schiefgehen?
6. Worin unterscheiden sich Benachrichtigungsberechtigung, Planung und nachgewiesene Zustellung?
7. Welche Daten werden lokal gespeichert und was ist auf dem iPhone noch zu prüfen?
