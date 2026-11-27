# Aktuelle Qualitaetssicherung

Stand: 27.11.2026.

## Automatisiert und reproduzierbar

| Pruefung | Ergebnis |
| --- | --- |
| TypeScript | erfolgreich |
| Fachlogik-, Speicher-, Migrations- und Grenztests | 236/236 bestanden |
| Webexport | erfolgreich, 435 Module |
| Expo Doctor | 20/20 bestanden |
| `npm ls --depth=0` | keine fehlenden oder zusaetzlichen Direktabhaengigkeiten |
| saubere Lockfile-Installation | `npm ci` (484 Pakete), Tests, Web-Build, Expo Doctor und Abhaengigkeitsbaum erfolgreich |
| `npm audit --omit=dev` | 3 moderate, 0 hohe, 0 kritische transitive Befunde |
| Secret-Mustersuche | keine echten Zugangsdaten gefunden |

Der angebotene Audit-Force-Fix wurde nicht ausgefuehrt, weil er Expo
inkompatibel auf Version 52 zuruecksetzen wuerde.

## Browserpruefungen

Reproduzierbare Browserablaeufe prueften die korrigierten Kernablaeufe nach dem
Drei-Personen-Test sowie Darstellungen bei 320, 390 und 1280 CSS-Punkten,
Hell/Dunkel, reduzierte Bewegung und vergroesserten Webtext. Der
Release-Readiness-Lauf pruefte den Datenschutzdialog ausserdem auf kleinen
Breiten, Desktop, 200-Prozent-Zoom-Aequivalent und simulierter
200-Prozent-Grossschrift. In den geprueften Ablaeufen gab es keine
unbehandelten Browserfehler oder horizontalen Ueberlaeufe; Escape-Schliessung
und Fokusrueckgabe bestanden.

Die vollstaendigen Bildmatrizen sind durch die Pruefscripte reproduzierbar. Im
Repository bleiben 26 kuratierte Screenshots und die maschinenlesbaren Berichte
statt 203 weitgehend redundanter Varianten.

## Reale Personen

Am 09.11.2026 testeten drei reale, anonymisierte Personen die lokale
Webversion. Sieben priorisierte UX-Befunde wurden am 10.11. umgesetzt und
technisch nachgeprueft. Ein erneuter realer Nachtest wurde nicht durchgefuehrt;
deshalb wird keine gemessene Verbesserung der Bedienbarkeit behauptet.

## Nicht nachgewiesen

- kein signierter iPhone- oder Xcode-Build;
- keine reale native App-Sperre;
- keine nachgewiesene Benachrichtigungszustellung auf echter Hardware;
- kein VoiceOver-, Dynamic-Type-/Systemschrift- oder Reduce-Motion-Geraetetest;
- keine fachliche Freigabe religioeser Inhalte und Berechnungsmethoden.

Automatisierte Tests und Browserpruefungen belegen definierte Regeln und
Webablaeufe, ersetzen aber diese offenen Nachweise nicht.
