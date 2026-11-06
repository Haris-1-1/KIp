# Git-Historie und weitere Commits

## Ausgangslage am 06.11.2026

UmmahOS wurde zuerst lokal ohne Git entwickelt. Das Ziel-Repository
`https://github.com/Haris-1-1/KIp` war bei der Pruefung leer und privat.
Der Nutzer beauftragte die Einrichtung, sinnvolle Commits und den Upload.

Die bereitgestellte Mini-Challenge-Anleitung, Version 1.1, nennt auf Seite 3
unter den Lieferobjekten: "Saubere Commit-History (sinnvolle Commit-Messages)".
Sie nennt keine Mindestanzahl an Commits. Quelle:
`HS25_MiniChallenge_Info_v1-1761340243 (2).pdf`, vom Nutzer bereitgestellt.
Die nachtraegliche Einrichtung ersetzt keinen Nachweis kontinuierlicher
Versionsverwaltung waehrend der bisherigen Entwicklung.

## Suche nach frueheren Staenden

- Im Projektumfeld wurden keine vollstaendigen frueheren Quellstaende oder
  projektbezogenen ZIP-Sicherungen gefunden.
- Die lokale VS-Code-History enthielt keine zum Projekt passenden Eintraege.
- `nachweise/design/ui-vorher` enthaelt einzelne fruehere UI-Dateien.
  `nachweise/design/vorher` und `nachher` enthalten eingefrorene Webexporte
  fuer den vorhandenen Designvergleich. Diese Nachweise bleiben erhalten,
  ergeben aber keine vollstaendige fruehere Quellcode-Version.
- Der OneDrive-Cloud-Versionsverlauf wurde nicht geprueft. Ein lokaler
  OneDrive-Pfad allein beweist nicht, dass dort alte Versionen verfuegbar sind.

Es wurden keine frueheren Commits erfunden oder Commit-Daten zurueckgesetzt.
Die vorhandenen chronologischen Arbeitsprotokolle bleiben unveraendert als
separate Belege bestehen; sie sind keine Git-Historie.

## Einrichtung

1. `chore: bestehenden UmmahOS-Projektstand in Git uebernehmen`
   (Erstimport `39a09a7`): vorhandener App-Code, Tests, native Vorarbeiten,
   Projektkonfiguration, Quellen, Dokumentation und Nachweise als Gesamtstand.
   `.gitignore` schliesst Entwicklungsdateien, Secrets-Dateitypen, lokale
   History, temporaere Dateien und den kurzlebigen Expo-QR aus.
   `.gitattributes` vereinheitlicht Textdateien auf LF im Repository.
2. `docs: Git-Einrichtung und weiteren Commit-Ablauf dokumentieren`:
   README mit Repository-/Clone-Anleitung, dieses Dokument und neue
   Protokoll-/Pruefeintraege fuer die tatsaechlich erfolgte Einrichtung.
3. `docs: erfolgreichen GitHub-Upload nachweisen`:
   Ergebnis der Uebertragung und des Remote-Abgleichs nachtragen.

Die ersten beiden Commits wurden erfolgreich auf `origin/main` hochgeladen.
Der anschliessende Abruf mit `git ls-remote origin refs/heads/main` bestaetigte
`90773bd672779ef7ed14be2e66b58d98f2aed7c3`, identisch zum lokalen Stand
nach dem zweiten Commit. Der dritte Commit sichert diesen Nachweis.

Der pausierte Bereich `archiv/ai` wird als bestehendes Archiv mitgesichert,
aber weder in die Anwendung eingebunden noch gebaut oder reaktiviert.
Die historischen Designexporte sind bewusst erhaltene Nachweise;
der aktuelle reproduzierbare Build unter `dist` bleibt ausgeschlossen.

## Pruefungen vor dem Upload

- `npm.cmd run check`: TypeScript und 215/215 Tests erfolgreich.
- `npm.cmd run build:web`: erfolgreicher Export mit 421 Modulen.
- 396 Dateien im Erstimport; keine Dateien aus `node_modules`, `dist`,
  `.expo`, lokaler History oder temporaeren Arbeitsverzeichnissen vorgemerkt.
- Suche in den vorgemerkten Textdateien nach gaengigen Token- und
  Private-Key-Mustern ohne Treffer. Zusaetzliche Suche nach
  Zugangsdatenbezeichnern ergab Testwerte und normale Berechtigungslogik.
  Das ist eine gezielte Pruefung, keine Garantie fuer beliebige Secret-Formate.
- Die Whitespace-Pruefung des Erstimports meldete bestehende Leerzeichen
  und Leerzeilen in sieben Dateien, darunter eine Fremdlizenz und eine alte
  UI-Sicherung. Diese wurden fuer den Import nicht umgeschrieben.
- Keine neue visuelle oder native iPhone-Pruefung; die Einrichtung aendert
  weder App-Funktionen noch deren bisherigen fachlichen Review-Status.

## Ablauf ab jetzt

Je Commit eine zusammenhaengende, nachvollziehbare Aenderung abschliessen.
Bei Fachlogik die passenden Tests ergaenzen; vor dem Commit pruefen:

```powershell
git status
git diff
npm run check
# Bei UI-Aenderungen zusaetzlich:
npm run build:web
```

Danach nur die zu dieser Aenderung gehoerenden Dateien mit `git add`
vormerken, `git diff --cached` und `git diff --cached --check` ansehen,
mit einer konkreten Nachricht committen und mit `git push` sichern.
Beispiele fuer Nachrichtentypen: `feat:` fuer eine neue Funktion,
`fix:` fuer eine Korrektur, `test:` fuer Tests und `docs:` fuer Dokumentation.
Ein Titel beschreibt das Ergebnis, beispielsweise
`fix: Fokusende nach erneutem Oeffnen nur einmal verbuchen`.
Das Beispiel bezeichnet keine hier neu implementierte Aenderung.

Die bestehende gemeinsame Historie nicht mit Force-Push ueberschreiben.
Falls spaeter echte alte Sicherungen gefunden werden, diese separat pruefen
und einen nachtraeglichen historischen Import ausdruecklich kennzeichnen.
Fuer die Abgabe benoetigt die betreuende Person Zugriff auf das private
Repository. Der Entwicklungsbericht und persoenliche Reflexionen bleiben
eigenstaendige Lieferobjekte.
