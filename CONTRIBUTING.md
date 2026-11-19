# Beitragshinweise

## Projektstruktur & Module

- `src/ui` - Bildschirme und Darstellung (React Native/Expo).
- `src/engines` - reine Fachlogik ohne React-, Netzwerk- oder Speicherzugriff.
- `src/features` - neue Module erhalten einen eigenen Bereich plus Konzept unter `docs/concepts`.
- `tests` - Node-Tests (`*.test.mjs`), `native/ios` - native Anbindung, `assets` und `public` - statische Inhalte.
- `archiv/ai` - pausierter Bereich: nicht importieren, bauen oder reaktivieren.

## Build, Test & Entwicklung

- `npm start` - Expo-Dev-Server starten.
- `npm run ios` / `npm run android` / `npm run web` - App auf der jeweiligen Plattform starten.
- `npm run typecheck` - TypeScript-Pruefung ohne Ausgabe.
- `npm test` - alle Tests unter `tests/*.test.mjs` ausfuehren.
- `npm run check` - Typecheck und Tests in einem Durchlauf (vor jedem Push).
- `npm run build:web` - Web-Bundle erzeugen.

## Code-Stil & Konventionen

- Kleine, verstaendliche Dateien; UI, Fachlogik, App-Zustand, Speicher und native Anbindung getrennt halten.
- Neue Dateien nach Zustaendigkeit benennen (z. B. `PrayerScreen.tsx` in `src/ui`, `prayerTimes.ts` in `src/engines`).
- Fachregeln gehoeren in `src/engines`, nicht in Komponenten.
- Einstellungen und externe Inhalte validieren; keine API-Keys im Code.
- UI-Texte auf Deutsch (Schweiz zuerst), weitere Sprachregionen vorbereiten.

## Tests

- Node-Testrunner (`node --test`), Dateien als `tests/<thema>.test.mjs`.
- Fachlogik und Datengrenzen immer mit Tests abdecken.
- UI-Aenderungen mit einem Bundle und bei Bedarf Browsercheck verifizieren.

## Commits & Pull Requests

- Conventional Commits mit deutscher Beschreibung, z. B. `feat(ui): Lernfluss verbessern` oder `docs: Konzept ergaenzen`.
- PRs: klare Beschreibung, betroffene Module, Tests/Befehle, die ausgefuehrt wurden; Screenshots bei UI-Aenderungen; verknuepfte Issues angeben.
- Sicherheitsmeldungen nicht durch Framework-Downgrades verstecken.

## Sicherheit & native iOS

- Native iOS-Auswahl-Tokens nie durch Demo-App-IDs ersetzen.
- Native Sperre erst mit verifizierter Freigabe, manueller Aufhebung und Berechtigungsbehandlung aktivieren.
- KIP-Dokumentation bleibt extern (unter `../KIP-Dokumentation`) und wird nicht in dieses Repository kopiert.
