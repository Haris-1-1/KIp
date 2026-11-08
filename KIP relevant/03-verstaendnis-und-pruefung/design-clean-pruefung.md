# Designüberarbeitung – Prüfnachweis

Datum: 06.11.2026. Projekttag nicht ffestgestellt.

## Ergebnis

- `npm.cmd run check`: TypeScript und 215/215 Tests erfolgreich, einschliesslich Farbkontrasten und bestehender Speicher-/Fokus-/Lernlogik.
- `npm.cmd run build:web`: erfolgreich exportiert, keine neuen Abhängigkeiten.
- `git diff --check`: erfolgreich.
- `node scripts/verify-clean-ui.mjs`: 49 Screenshots und Messungen erfolgreich; keine unbehandelten Browserfehler.

## Browserprüfung

Isoliertes temporäres Headless-Edge-Profil, lokaler Webexport. Keine persönlichen Browserdaten verwendet. Einstellungen, Fokus und Entdecken bei 320, 390 und 1280 CSS-Punkten in beiden Farbmodi geprüft. Zusätzlich 150 % Textvergrösserung als Web-Reflow-Stresstest bei allen drei Breiten. Kein horizontaler Seiten- oder Bedienelementüberlauf; geprüfte Buttons, Tabs und Schalter mindestens 44 × 44 Punkte. Ausnahmen für ausdrücklich horizontal scrollbar angelegte Auswahlleisten sind im Prüfer berücksichtigt.

Interaktiv geprüft: Stadtwahl und auf-/zuklappende Einstellungen, Erinnerungsdetails, Fokus-Preset, Start, Pause, Fortsetzen, vorzeitiges Beenden sowie Navigation. Eine echte vorhandene Tagesfrage wurde im Testprofil korrekt beantwortet; Rückmeldung, Quellenbereich und anschliessender gespeicherter Fortschritt in Entdecken geprüft. Testdaten wurden ausschliesslich im separaten Testprofil erzeugt.

Hell wurde mit emulierter reduzierter Bewegung geprüft, Dunkel mit normaler Bewegung. Quellcodeprüfung: Animationen richten sich nach dem gemeinsamen MotionProvider, stoppen bei geänderter Präferenz, verzögern keine Aktion und verwenden keine dekorativen Endlosschleifen. Auf-/Zuklappen, aktive Navigation und Lernfeedback dauern 200 ms; Druckfeedback 150–180 ms. Timer-Statuswechsel nutzt die vorhandene MotionView.

Visuell gesichtet: Einstellungen bei 320 Punkten, Fokus in Hell/Dunkel bei 390, Entdecken mobil und bei 1280 sowie grosse Schrift in Dunkel bei 320. Browserprüfung deckte zunächst zu kleine Switch-Trefferflächen und überlaufende Navigationsbeschriftung auf. Beide wurden korrigiert und erneut geprüft.

Maschinenlesbare Ergebnisse und Bilder: `nachweise/clean-redesign/report.json` und benachbarte PNGs. Reproduzierbarer Prüfer: `scripts/verify-clean-ui.mjs`; Webserver auf 8087 und isolierter CDP-Browser auf 9228 erforderlich. Frühere Designprüfer enthalten teilweise historische Beschriftungen und Kategorien; für diesen Stand ist der neue Prüfer massgeblich.

## Grenzen und nächste Geräteprüfung

Web-Textvergrösserung ersetzt keine native Dynamic-Type-Prüfung. Auf einem iPhone bleiben VoiceOver, grösste Systemschrift, Reduce Motion, Touchgefühl sowie Timerabschluss und Wiederaufnahme nach Hintergrundaufenthalt zu prüfen. Die automatische zeitbedingte Beendigung wurde in diesem Browserdurchlauf nicht abgewartet; ihre Fachlogik ist durch bestehende Tests abgedeckt. Native App-Sperre und Benachrichtigungszustellung wurden nicht neu verifiziert. Die UI kennzeichnet diese Grenzen weiterhin. Fachlicher Review religiöser Inhalte bleibt ausstehend.

## Verständnisfragen für die Projektreflexion

1. Warum werden Antworten, XP und Fokuszeit aus bestehenden Zuständen gelesen statt für das Design erzeugt?
2. Weshalb benötigt ein optisch kleiner Schalter eine grössere Trefferfläche?
3. Welche Aussagen erlaubt ein Web-Reflow-Test, welche erst eine echte iPhone-Prüfung?

Antworten des Projektverfassers stehen noch aus und wurden nicht erfunden.
