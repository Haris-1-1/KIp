# Abhaengigkeits- und Release-Pruefung · 27.11.2026

## Reproduzierbare Installation

- Node-Anforderung: `>=24.13.0`
- Paketmanager-Grundlage: das versionierte `package-lock.json`
- Expo wurde innerhalb von SDK 58 auf den von Expo Doctor erwarteten Stand
  `58.1.0` aktualisiert. `expo-notifications` und `expo-splash-screen` wurden
  ebenfalls auf ihre kompatiblen SDK-58-Patchstaende gebracht.
- `npm ls --depth=0`: erfolgreich, keine `extraneous` oder fehlenden direkten
  Abhaengigkeiten. Insbesondere wird `@expo/vector-icons` nicht mehr benoetigt.
- `npx expo-doctor`: 20/20 Pruefungen bestanden.

Ein erfolgreicher Build ersetzt weder den Dependency-Audit noch echte
iPhone-Tests.

## Ausgefuehrte Release-Verifikation

- `npm run check`: TypeScript und **236/236 Tests** bestanden.
- `npm run build:web`: erfolgreich, 435 Module gebuendelt; das exportierte
  Web-JavaScript umfasst rund 927 KB.
- Saubere Lockfile-Installation: `npm ci` installierte 484 Pakete neu.
  Anschliessend bestanden erneut `npm run check` mit 236/236 Tests,
  `npm run build:web`, `npx expo-doctor` und `npm ls --depth=0`.
- Lokaler Headless-Edge-Lauf: Datenschutzhinweise bei 320 px, 390 px und
  Desktopbreite, ein 1280-px-Desktop als 640-CSS-px-Aequivalent fuer 200 %
  Browserzoom sowie eine 200-%-Grossschrift-Simulation geprueft. Der Dialog
  blieb horizontal ohne Ueberlauf, scrollbar und bis zum letzten Hinweis
  erreichbar. Schliessen mit Escape und Fokusrueckgabe zum Ausloeser wurden
  bestaetigt; keine Browser-Runtime-Fehler. Der maschinenlesbare Bericht und
  zwei repraesentative Screenshots liegen
  unter `nachweise/release-readiness/`. Die komplette Bildmatrix kann mit dem
  zugehoerigen Pruefscript lokal neu erzeugt werden.

Grenze: Die Grossschriftpruefung ist ein Web-Reflow-Stresstest, kein echter
iPhone-Dynamic-Type-, VoiceOver- oder signierter Custom-Build-Test. Swift wurde
in dieser Windows-Umgebung nicht kompiliert.

## npm-Audit

Ausgefuehrt: `npm audit --omit=dev` mit erreichbarer npm-Registry.

Ergebnis: **3 moderate, 0 high, 0 critical**. Alle drei Meldungen gehen auf
`minimatch` (GHSA-g3hv-75wg-m249) im transitiven Pfad
`expo` -> `@expo/fingerprint` -> `minimatch` zurueck. npm bietet nur
`npm audit fix --force` an und wuerde dabei Expo 52 installieren. Dieser
inkompatible Major-Downgrade wurde bewusst nicht ausgefuehrt. Es wurden weder
pauschale Overrides noch ein erzwungener Fix gesetzt.

Der Befund betrifft die aktuelle Expo-Werkzeugkette und bleibt bis zu einem
kompatiblen Upstream-Update offen. Das ist keine Behauptung, die Meldung sei
harmlos.

## Secrets-Pruefung

Git-erfasste Dateien wurden auf typische Secret-Dateinamen sowie Signaturen fuer
private Schluessel, AWS-, Google-, GitHub- und OpenAI-Schluessel und gaengige
API-Key-/Client-Secret-Zuweisungen geprueft. Ergebnis: keine geheimen Werte und
keine verdaechtigen Dateinamen. Ein Inhaltstreffer in `tests/settings.test.mjs`
wurde als absichtliches Dummy-Feld eines Negativtests bestaetigt; der Parser
prueft dort gerade, dass ein unbekanntes `apiKey`-Feld nicht gespeichert wird.
Werte werden bei dieser Pruefung absichtlich nicht ausgegeben. Das ersetzt
keine Historienpruefung eines spaeter veroeffentlichten Repositories und keinen
Provider-seitigen Secret-Scanner.

## Runtime-Pakete und Lizenzmetadaten

Die direkten Runtime-Abhaengigkeiten sind: `@expo/metro-runtime`,
`@react-native-async-storage/async-storage`, `expo`, `expo-font`,
`expo-navigation-bar`, `expo-notifications`, `expo-splash-screen`,
`expo-status-bar`, `expo-system-ui`, `react`, `react-dom`, `react-native`,
`react-native-safe-area-context` und `react-native-web`. Alle 14 deklarieren in
der installierten Version MIT als Lizenz.

Das Produktionsinventar aus `package-lock.json` umfasst 504 direkte und
transitive Eintraege ohne `dev`-Markierung. Die Lockfile-Metadaten enthalten
fuer alle einen Lizenzwert: 438 MIT, 28 ISC, 12 MPL-2.0, 7 Apache-2.0,
5 BSD-3-Clause, 3 BSD-2-Clause, 2 Unlicense, 2 BlueOak-1.0.0,
2 `(MIT OR CC0-1.0)` sowie je 1 Python-2.0, `(MIT OR Apache-2.0)`, 0BSD,
CC-BY-4.0 und `(BSD-3-Clause OR GPL-2.0)`. Das Lockfile bleibt die exakte,
versionierte Paketliste mit Integritaetswerten. Paketmetadaten sind ein
technisches Inventar, keine abschliessende rechtliche Lizenzbewertung.

Wiederholbare Befehle:

```text
npm ls --depth=0
npm audit --omit=dev
npx expo-doctor
npm run check
npm run build:web
```
