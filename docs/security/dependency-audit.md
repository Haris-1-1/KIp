# Abhaengigkeitspruefung · 22.10.2026

Basis: Expo SDK 58.0.17, React Native 0.88.0 und dazu passende Versionen ueber
`expo install --fix`. `package-lock.json` ist Teil des Projekts; eine frische
Installation verwendet `npm ci`.

Das Projekt wurde am 22.10.2026 schrittweise von Expo SDK 57 auf SDK 58
aktualisiert. `npx expo install --fix` richtete Expo-, React- und
React-Native-Pakete aufeinander aus; `npx expo-doctor` bestand danach 20 von 20
Pruefungen. `npm audit fix --force` wurde nicht ausgefuehrt, weil npm als
Abhilfe weiterhin inkompatible Wechsel zu Expo 44 beziehungsweise React Native
0.72 vorschlug.

## Dokumentierter Befund

15 Package-Meldungen: **15 high, 0 moderate, 0 critical**. Mehrere transitive
Meldungen betreffen dieselben Grundprobleme und sind nicht 15 unabhaengige
App-Code-Fehler.

- `braces`: GHSA-vfj7-8cjw-p6xm, ueber micromatch und Metro.
- `node-forge`: GHSA-86w9-cpqp-85rv, ueber Expo CLI/Code Signing.

Die Pfade betreffen insbesondere Build- und Entwicklungswerkzeuge. Das ist
keine Bewertung, dass alle Meldungen im konkreten Setup harmlos sind.
Erreichbarkeit und geeignete gepatchte Versionen muessen vor einem Release
erneut geprueft werden. Keine pauschalen Overrides oder inkompatiblen
Downgrades fuer unbekannte Major-Versionen hinzufuegen.

Wiederholbare Pruefung: `npm audit`. Ein erfolgreicher Typecheck, Test oder
Build bedeutet nicht, dass der Audit bestanden wurde. Datum und Zahlen nach
jeder erneuten Pruefung aktualisieren.
