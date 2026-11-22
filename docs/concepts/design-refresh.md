# Designüberarbeitung · 20.10.2026

Die erste Überarbeitung betrifft das gemeinsame Erscheinungsbild und das Dashboard. Dunkles Waldgrün bleibt die Basis; hellere Sage-Akzente, wärmerer Text und abgestufte Flächen schaffen eine klarere Hierarchie.

## iOS-inspirierte Verfeinerung

Die zweite Überarbeitung reduziert den zuvor robusten Dashboard-Eindruck. Sie übernimmt keine Apple-Marke und kopiert keine konkrete App, orientiert sich aber an ruhiger iOS-Hierarchie: wenige dominante Elemente, systemnahe Typografie, mindestens 44 Punkte hohe Ziele, feine Trennlinien und weniger dekorative Rahmen.

- Karten sind weitgehend rahmenlos; nur dominante Hero-Flächen erhalten einen sehr dezenten Rand und Schatten.
- Buttons und Eingaben sind leichter, etwas kompakter und behalten klare gedrückte, ausgewählte und deaktivierte Zustände.
- Die untere Navigation ist niedriger und ruhiger; aktive Tabs werden über Farbe und eine dezente Fläche statt einen zusätzlichen Indikator markiert.
- Kategorienfilter verwenden kompakte, weiterhin mindestens 44 Punkte hohe Auswahlziele.
- Modulkarten zeigen eine leise Chevron-Hierarchie und kleinere Öffnen-Aktionen.
- Die dekorative Bogen-/Sonnenillustration der Gebetskarte wurde entfernt. Gebet und Uhrzeit bilden nun allein den visuellen Schwerpunkt.
- Aufklappbare Einstellungsbereiche verwenden einen leichteren Header. Sicherheits-, Demo- und Reviewhinweise bleiben vollständig sichtbar.

## Änderungen

- Header mit kleiner Monogramm-Kachel und zurückhaltender Prototyp-Kennzeichnung.
- Grössere Gebetsuhrzeit, getrennte Countdown-Zeile, Datum in Schweizer Ortszeit und eine rein dekorative Bogenform aus nativen Views.
- Tagesliste mit tabellarischen Ziffern und hervorgehobenem nächsten Zeitpunkt. Ein gleichnamiges Gebet von morgen hebt keinen bereits vergangenen heutigen Termin hervor.
- Navigation mit Icons ohne zusätzliche Bibliothek, Textbeschriftungen und ausgewähltem Zustand für Hilfstechnologien.
- Gemeinsame Abstände, Karten, Eingabefelder und mindestens 48 Punkte hohe Buttons. Gedrückt und deaktiviert sind getrennte Zustände. Lange Labels und Kartenzeilen dürfen umbrechen.
- Hinweise auf berechnete Zeiten, offene fachliche Freigabe und fehlende native Sperrfähigkeit bleiben sichtbar.
- Modulübersicht: Kategorienfilter und getrennte Gruppen für nutzbare Prototypen und vorbereitete Konzepte. Die Karten ordnen sich je nach verfügbarer Breite in eine oder zwei Spalten.
- Einstellungen: Stadt und Methode bleiben direkt sichtbar; Benachrichtigungen und native Automatik sind aufklappbar. Ihr aktueller Status bleibt auch zugeklappt lesbar. Fokusdauer und Modus stehen gemeinsam in einer Karte.
- Tab-, Modul- und Lernpfadwechsel setzen die Scrollposition zum Seitenanfang zurück.

## Vorher und nachher

`nachweise/design/vorher` enthält den vor der Überarbeitung gesicherten Web-Export. `ui-vorher` sichert die damaligen UI-Quelldateien. `scripts/prepare-design-comparison.mjs` kopiert den aktuellen fertigen Export getrennt nach `nachher` und stellt ausschließlich die Script-Pfade der exportierten HTML-Dateien auf relativ um. Die ursprünglichen JavaScript-Bundles werden nicht verändert.

`nachweise/design/index.html` zeigt beide echten App-Exporte bei 390 oder 720 Pixel Innenbreite nebeneinander. Die Apps haben eine laufende Uhr und greifen am selben Ursprung auf denselben lokalen Browser-Speicher zu. Der Vergleich ist kein fest datierter Screenshot und kein automatischer visueller Nachweis.

Lokaler Aufruf aus dem Projektverzeichnis:

```powershell
python -m http.server 8084 --bind 127.0.0.1 --directory nachweise/design
```

Danach `http://127.0.0.1:8084/` öffnen. Die Vergleichsseite kann auch direkt als lokale HTML-Datei geöffnet werden; für eine mit der App vergleichbare Speicherumgebung ist der lokale Server vorzuziehen.

## Prüfgrenze

Typecheck, bestehende Tests und Web-Export prüfen Typen, Fachlogik und Baubarkeit. Der zweite Designlauf wurde zusätzlich im isolierten Browser bei 390 x 844 und 1280 x 900 bedient und visuell kontrolliert. Die tatsächliche Wirkung mit grosser iOS-Systemschrift, Tastatursteuerung und Safe Areas muss weiterhin auf einem echten Gerät geprüft werden.

## Verfeinerung mit Bewegung · 21.10.2026

Das gemeinsame Theme verwendet tiefere Emerald-Flächen, wärmere Textfarben,
Sage-Akzente und feine Konturen. Dashboard und Modulübersicht erhalten eine
stärkere visuelle Hierarchie: dezente Lichtkreise hinter der Gebetszeit und
unterschiedliche Kategoriepaletten mit schmalen Akzentleisten. Die gemeinsamen
Karten, Buttons, Eingaben und Tabs tragen die Gestaltung in alle Module.
Kompakte Auswahlziele bleiben mindestens 44 Punkte hoch.

`Motion.tsx` bündelt den Bewegungswunsch des Betriebssystems mit einem einzigen
Listener. Bis zur erfolgreichen Abfrage und bei Fehlern bleibt Bewegung aus.
Änderungen an „Bewegung reduzieren“ werden auch während der Nutzung übernommen.
Kurze Einblendungen mit acht Punkten Versatz dauern 240 ms und laufen nur beim
Eintritt von Karten, Modulen, Tabs oder aufgeklappten Einstellungsinhalten.
Laufende Uhren lösen keine neue Animation aus. Buttons reagieren mit einer
Skalierung auf 97,5 Prozent (90 ms hinein, 170 ms zurück). Bei reduzierter Bewegung
bleiben die Elemente still; Animationen werden gestoppt und Werte zurückgesetzt.
Es gibt keine Endlosschleifen, keine zusätzliche Bibliothek und keine animierten
Fachzustände. Web verwendet den JS-Treiber, native Plattformen den nativen Treiber.

Der aktuelle interaktive Sichtnachweis ist offen: Computer Use stoppte wegen
einer nicht zuverlässig bestimmbaren Browseradresse. Frühere Screenshots sind
kein Nachweis für diesen Designstand. Nachzuholen sind 320/390-Pixel-Layout,
Tabwechsel, Kategorienwechsel, Button-Feedback, Einstellungsabschnitte sowie
aktivierte und während der Nutzung umgeschaltete Bewegungsreduktion.

## Kernabläufe verfeinert · 21.10.2026

Das Dashboard bietet direkte Wege zur Fokusvorbereitung sowie zu Ort,
Gebetsmethode und Erinnerungen. Das nächste Gebet trägt eine Schweizer
Heute-/Morgen-Kennzeichnung; verstrichene Termine werden als vergangene
Zeitpunkte bezeichnet und treffen keine Aussage über verrichtete Gebete.

## Leichteres mobiles Scannen und ruhigerer Sekundentakt · 23.10.2026

Der Standortzugang im Header erscheint als kompakte, klar abgegrenzte Aktion.
Modulkarten verwenden auf kleinen Breiten weniger Innenabstand, eine geringere
Mindesthöhe und einen dezenteren Schatten; Status, Vorschaukennzeichnung,
Beschreibung und Primäraktion bleiben vollständig erhalten. Aufklappbare
Einstellungsbereiche erklären Screenreadern zusätzlich die Wirkung der Aktion.

Der sichtbare Countdown bleibt sekundengenau. Astronomische Gebetsberechnungen,
Benachrichtigungspläne sowie Lernpfad-, Missions- und Achievement-Auswertungen
werden dagegen nur noch bei den fachlich relevanten Minuten-, Tages-,
Einstellungs- oder Fortschrittsänderungen neu berechnet. Dadurch beeinflusst der
laufende Countdown die statischen Inhaltsbereiche deutlich weniger.

Die Fokusansicht bündelt Timer, Dauerwahl, Fortschritt und Sitzungsrückmeldung.
Demo-Auswahl und native Details lassen sich aufklappen; die fehlende verifizierte
Sperrfähigkeit bleibt auch zugeklappt sichtbar. Statistiklöschung benötigt eine
zweite bewusste Aktion. Lernpfade bieten nach Fehlern eine eigene Wiederholung
ohne Punkte. Antwort- und Weiter-Schritte sind gegen schnelle Mehrfachtaps geschützt.

Der Browserbestand war bei diesem Durchlauf leer; der integrierte Browser
meldete `Browser is not available: iab`. Deshalb bleiben die aktuellen
320-/390-Pixel-Layouts und die interaktiven Abläufe visuell ungeprüft.

## Mobile UX-Polish · 22.10.2026

Die Einstellungen zeigen den Benachrichtigungsstatus nur noch im aufklappbaren
Kopf und ordnen Berechtigung, App-Auswahl und Sperrfähigkeit als getrennte
Statusfelder. Sicherheits-, Planungs- und Reviewgrenzen bleiben vollständig
sichtbar. Geplante Module tragen nun direkt auf der Karte die Kennzeichnungen
„Vorschau“ und „Noch nicht nutzbar“; ihr Aufruf heisst entsprechend
„Vorschau ansehen“.

Das Charakter-Studio reagiert auf Fensterbreite und Systemschrift. Bis 390
Punkte wird die Vorschau gestapelt und verkleinert, die vier Garderobentabs
stehen in zwei Zeilen und das Lookraster bleibt zweispaltig. Abschnittstitel,
Freischaltungszahl und nächste Belohnung erleichtern die Orientierung in der
langen Ansicht.

Der reproduzierbare Browserlauf prüfte die Modulkennzeichnung, Einstellungen
und das Charakter-Studio bei 390 x 844 sowie 320 x 720 ohne horizontalen
App-Überlauf. Die Screenshots `companion-studio-mobile.png`,
`companion-collection-mobile.png` und `companion-collection-320.png` wurden
zusätzlich visuell kontrolliert. Grosse iOS-Systemschrift, VoiceOver, Safe
Areas und Bewegungsreduktion bleiben echte Geräteprüfungen.

## Mobile-App statt langer Webseite · 22.10.2026

Die mobile Informationsarchitektur folgt nun dem Prinzip „zuerst kompakt,
dann seitlich auswählen, Details bewusst öffnen“. Einstellungen zeigen beim
Start nur fünf zusammengefasste Bereiche mit aktuellem Wert. Formulare,
Gebetszeilen und Sicherheitsinformationen bleiben nach dem Öffnen vertikal,
während kurze Auswahlchips seitlich wischbar sind.

Die Modulübersicht zeigt nutzbare und geplante Module auf Mobile als getrennte
horizontale Kartenleisten. Der Anschnitt der nächsten Karte macht die
Wischrichtung sichtbar. Lernpfade und die Garderobe verwenden dasselbe Muster.
Look-Kategorien bleiben einzeilig; bei 320 Punkten wird die nächste Kategorie
angeschnitten. Meilensteine, Tagesmissionen und Level-Reise starten minimiert.
Quizantworten, Quellenkarten, chronologische Level und längere Lesetexte werden
nicht in horizontale Karussells gezwungen.

Der Browserlauf prüft vorgesehene horizontale Scrollcontainer getrennt vom
Seitenüberlauf. Er bestand bei 390 x 844 und 320 x 720. Der erste Sichtlauf
zeigte überlagerte Garderobentabs; feste mobile Tabbreiten und ein eigener
innerer Zeilencontainer behoben den Fehler. Der zweite Sichtlauf zeigte klare
Tabs, angeschnittene Look- und Modulkarten, kompakte Einstellungen sowie
minimierte Meilensteine.

## System-, Hell- und Dunkeldarstellung

Die aktive Oberfläche besitzt eine zentrale semantische Farbpalette für helle
und dunkle Darstellung. In den Einstellungen kann zwischen „System“, „Hell“
und „Dunkel“ gewählt werden. „System“ reagiert weiter auf Änderungen des
Betriebssystems; eine explizite Auswahl bleibt stabil. Gespeichert wird nur der
validierte Darstellungswert unter einem eigenen AsyncStorage-Schlüssel.

Auf Web wird die gespeicherte Wahl vor dem React-Render auf den Seitenhintergrund
und `color-scheme` angewendet. Native App-Hintergrund, Splash Screen, Statusleiste
und Android-Navigationsleiste folgen dem aufgelösten Modus. Lade- und
Schreibfehler fallen sicher auf Systemdarstellung beziehungsweise die zuletzt
bestätigte Auswahl zurück und werden in den Einstellungen benannt.

Automatisierte Tests decken Auflösung, Repository-Grenze und zentrale
WCAG-AA-Kontraste ab. Der isolierte Browserlauf prüft beide Modi bei 320, 390
und 1280 Punkten, Reload-Persistenz, reaktive Systemwechsel, Touchziele und
Seitenüberlauf. Auswahlbuttons geben ihren Zustand auf Web mit `aria-pressed`
aus. Safe Areas, grosse Schrift, Screenreader und native Systemleisten bleiben
zusätzlich auf Geräten zu prüfen.

Die Darstellungspräferenz wird seit dem 24.10.2026 von einem gemeinsamen
Application-Store verwaltet. Mehrere Initialisierungsaufrufe teilen einen
Lesevorgang; eine Neueinbindung des Providers erhält den Zustand und die
laufende Schreibwarteschlange. Die Auswahl wird weiterhin sofort angezeigt.
Schreibvorgänge laufen der Reihe nach, und nur ein Fehler der neuesten Auswahl
darf auf den zuletzt erfolgreich gespeicherten Wert zurücksetzen. Identische
bereits bestätigte oder unmittelbar ausstehende Auswahlen erzeugen keinen
zusätzlichen Schreibvorgang. Eine bewusste Auswahl nach einem Speicherfehler
ermöglicht einen erneuten Versuch. Ein Ladefehler alleine überschreibt keine
gespeicherte Präferenz.

Kontrollierte Store-Tests prüfen diese zeitlichen Abläufe einschließlich
Ab-/Neuanmeldung und Fehlerbehandlung. Der Browserlauf ergänzt absichtlich
ausgelöste Lese- und Schreibfehler am Theme-Speicherschlüssel, prüft Auswahl,
Fehlermeldung und Wiederherstellung und verwendet ausschließlich ein isoliertes
Testprofil.

## Großschrift-Reflow im schmalen Web-Viewport · 24.10.2026

Ein eigener Stresslauf vergrößert sichtbare Texte im 320-Pixel-Web-Viewport auf
150 Prozent. Er prüft repräsentative Zustände von Dashboard, Fokus,
Modulübersicht, Lernen, Charakter und Einstellungen auf Seitenüberlauf,
Bedienelemente außerhalb des Viewports, überlagerte Bedienelemente,
abgeschnittene Texte und Texte außerhalb ihrer Touchfläche. Die Prüfung ist
eine reproduzierbare Reflow-Approximation; sie ersetzt weder iOS Dynamic Type
noch VoiceOver oder einen echten Gerätecheck.

Der erste Lauf zeigte zwei konkrete Engstellen. Look-Beschreibungen im
Charakter-Studio waren auf zwei Zeilen begrenzt und wurden bei großer Schrift
abgeschnitten. Sie dürfen nun vollständig wachsen. Die sichtbaren unteren
Navigationslabels verwenden die kurzen Begriffe „Module“ und „Mehr“, während
die vollständigen zugänglichen Namen „Entdecken“ und „Einstellungen“ erhalten
bleiben. Dadurch bleiben die vier Ziele auch bei starker Vergrößerung getrennt
lesbar.

Der abschließende Lauf `scripts/verify-large-text-ui.mjs` bestand mit neun
Aufnahmen und ohne die genannten Reflowfehler oder Browser-Laufzeitfehler. Die
Ergebnisse und Screenshots liegen unter `nachweise/large-text/`. Große native
iOS-Systemschrift, VoiceOver, Safe Areas und tatsächliche Touchgesten bleiben
weiterhin auf einem signierten iPhone zu prüfen.

## Navigation und Tastaturfokus · 24.10.2026

Die kurzen sichtbaren Tablabels bleiben „Module“ und „Mehr“. Ihre zugänglichen
Namen lauten jetzt „Module entdecken“ und „Mehr, Einstellungen“. Damit findet
sich die sichtbare Beschriftung auch im zugänglichen Namen wieder. Dies
präzisiert die beim Großschriftblock verwendeten Namen.

Aufklappbare Einstellungsbereiche geben zusätzlich zu Titel und Aktion ihre
sichtbare Zusammenfassung im zugänglichen Namen aus, etwa „Deine Stadt öffnen.
Zürich · offline berechnet“. Der Auf-/Zuklappzustand bleibt separat angegeben.
Standortaktion, untere Navigation, gemeinsame Buttons und Einstellungsbereiche
verwenden denselben farblich angepassten Fokusrahmen. Beim Verlassen des
Elements wird die Markierung entfernt. Für den Web-Export werden der aktive
Tab und der Aufklappzustand zusätzlich ausdrücklich mit `aria-selected`
beziehungsweise `aria-expanded` ausgegeben; die native Zustandsangabe bleibt
erhalten. Der Browsernachweis prüft diese Werte nach Tastaturaktivierung.

Der Theme-Browserlauf prüft Tab-Erreichbarkeit, Aktivierung mit Enter und
Leertaste, Fokusfarben in beiden Darstellungen sowie die Zusammenfassung im
Accessibility-Baum des Browsers. Diese Nachweise ersetzen keine Prüfung mit
VoiceOver auf einem iPhone.

## Zurückhaltende Gestaltung und Bewegung · 26.10.2026

Der Header zeigt die Marke ohne Claim. Das Dashboard verwendet das Schweizer
Tagesdatum statt einer Werbezeile. Neutrale sekundäre Buttons, schwächere
Hero-Schatten und kompakte Modulkarten ohne Kategorie-Übertitel beruhigen die
Flächen. Symbole und aktive Zustände bleiben klar erkennbar. Die kleine
Moscheeillustration bleibt statisch und entfällt bei erhöhter Systemschrift.

Die Bewegung folgt einer gemeinsamen Regel: Seiten treten in 200 ms mit
höchstens vier Punkten Versatz ein; verschachtelte Karten wiederholen diese
Bewegung nicht. Buttons und Modulkarten verkleinern sich beim Drücken auf
98,5 Prozent (90 ms hinein, 160 ms zurück). Disclosure-Pfeile drehen sich in
160 ms. Geöffnete Inhalte erhalten einen eigenen kurzen Eintritt; die Höhe
wird nicht animiert. Es gibt keine Schleifen oder animierten Countdown-Ziffern.
Die Systemeinstellung zur Bewegungsreduktion wird laufend berücksichtigt.

TypeScript, 188 Tests und Web-Export bestehen. Die aktuelle visuelle und
native Bewegungsprüfung ist noch offen; der integrierte Browser war nicht
verfügbar.

## Lesbarkeit ohne Funktionsänderung · 14.11.2026

Der begrenzte UI-Audit nach der PWA-Bereinigung konzentriert sich auf
abgeschnittene Texte und sehr kleine Beschriftungen. Die bestehenden Farben,
Navigation, Inhalte und Abläufe bleiben erhalten. Die Regeln von
`ui-ux-pro-max` wurden vollständig gelesen; auf ausdrücklichen Nutzerwunsch
erfolgt dieser Durchlauf ohne die Python-basierte Skill-Suche.

- Lernpfad-Beschreibungen, Zusammenfassungen vorbereiteter Module und Look-Namen
  in der Level-Reise erhalten keine Zweizeilenbegrenzung mehr. Ihre Container
  dürfen mit dem Text wachsen.
- Navigationslabels verwenden 12 statt 11 Punkte; die Wochentage und
  Minutenwerte im Fokusdiagramm 12 statt 9 Punkte mit 17 Punkten Zeilenhöhe.
- Die bereits gespeicherte ausgewählte Stadt bleibt lesbar hervorgehoben.
  Ein optionaler Darstellungsparameter am gemeinsamen Button unterdrückt nur
  dort die reduzierte Deckkraft. Deaktivierung, zugänglicher Zustand,
  Speicherung und Klickbehandlung bleiben unverändert. Während eines
  Speichervorgangs bleibt die bisherige deaktivierte Darstellung bestehen.

Die Sichtprüfung dieses Durchlaufs ist offen: Der Browserzugriff war nicht
verfügbar; das vorhandene minimierte Edge-Fenster konnte über die bereitgestellte
Computersteuerung nicht gelesen werden. Frühere Browsernachweise gelten nicht
als Nachweis für diese Änderungen. Nachzuprüfen sind insbesondere 320/390 Punkte,
Querformat, grosse Schrift, Hell/Dunkel und lange Fokus-Minutenwerte.

Abschlussprüfung: `npm run check` besteht mit TypeScript und 215 Tests;
`npx expo export --platform web` erzeugt den Export mit 423 Modulen erfolgreich.
`git diff --check` bleibt ohne Befund. Die Diff-Prüfung zeigt keine Änderungen
an Fachlogik, Speicherformaten, Handlern oder nativen Integrationen.

## Referenzgestütztes Betterdesign · 15.11.2026

Die Bildreferenzen aus `docs/references/design/betterdesign-prompt/` bestimmen die visuelle Richtung:
warme Cremeflächen, Salbei- und Smaragdgrün, grosse Serifentitel, ruhige
Vollflächen und eine fest verankerte untere Navigation. Die Datei
`UmmahOS-Codex-Prompt (2).md` enthält trotz ihrer Endung ein PNG und wurde daher
als visuelle Referenz, nicht als Textanweisung, ausgewertet.

- Heute hebt Begrüssung, nächstes Gebet und die Gebetszeiten deutlich hervor.
  Uhrzeit, Ort und Gebetsstatus stammen weiterhin aus den vorhandenen echten
  Zuständen; die Moschee bleibt eine rein dekorative Code-Illustration.
- Fokus verwendet den hohen Bogen und die grosse Zeitanzeige der Vorlage. Die
  vorhandene lokale Timerlogik bleibt unverändert; eine native App-Sperre wird
  weiterhin nicht als verifiziert ausgegeben.
- Entdecken ordnet Lernweg und Alltagsmodule ruhiger und grosszügiger. Fortschritt,
  XP und Inhalte werden weiterhin aus den bestehenden Daten gelesen.
- Einstellungen übernimmt dieselbe Typografie, Flächenhierarchie und Abstände,
  ohne Speicherung, Berechnungsregeln oder Berechtigungen zu verändern.

Abschlussprüfung: `npm run check` bestand mit TypeScript und 215/215 Tests;
`npm run build:web` exportierte 423 Module erfolgreich; `git diff --check` blieb
ohne Befund. Heute, Fokus, Entdecken und Einstellungen wurden zusätzlich in
Edge bei 342 × 675 CSS-Punkten visuell geprüft. Im sichtbaren Ausschnitt waren
keine abgeschnittenen Inhalte oder horizontalen Überläufe erkennbar.

Prüfgrenze: Der Edge-Lauf ersetzt keinen signierten iPhone-Test. Dynamic Type,
VoiceOver, Safe Areas, Querformat und die vollständige Hell-/Dunkel-Matrix
bleiben offen. Es wurde keine Verbesserung aus einem Personentest behauptet.

## Korrektur des Referenzabgleichs · 15.11.2026

Der erste Betterdesign-Durchlauf traf Farben und Stilrichtung, übernahm aber
mehrere Referenzgrössen zu gross. Für die Korrektur wurden die vier massgeblichen
Referenzen auf denselben Web-Viewport von 342 × 675 CSS-Punkten skaliert und
direkt mit der laufenden App verglichen. Die Dateinamen der nummerierten
Bildserie sind inhaltlich teilweise verschoben; massgeblich war deshalb der
sichtbare Screen, nicht der Dateiname. Als verworfen bezeichnete Varianten
blieben unberücksichtigt.

- Der gemeinsame Header verwendet nun eine 34-Punkte-Marke, eine kompakte
  Standortauswahl und eine 74-Punkte-Bottom-Navigation.
- Heute folgt bei Begrüssung, Gebetsfläche, Gebetskarte, Fokusaktion und
  Weiterlernen-Zeile den gemessenen Referenzhöhen.
- Fokus verwendet einen kleineren Spitzbogen mit goldenen Ornamenten,
  15-/25-Minuten-Auswahl und einer getrennten Pausenaktion unterhalb des
  Referenz-Ausschnitts. Der Hinweis auf die fehlende App-Sperre bleibt sichtbar.
- Entdecken zeigt die kompakte Lernwegfläche mit Charakter-Bühne sowie drei
  flache Alltagszeilen und referenznahe Kurztexte.
- Einstellungen ordnet Titel, grüne Gebetsgruppe, Darstellungsauswahl und
  Lumi-Schalter auf denselben vertikalen Positionen wie die Referenz an.

Fachlogik, Speicherformate und native Verträge wurden nicht geändert.
`npm run check` bestand erneut mit 215/215 Tests; `npm run build:web`
exportierte 423 Module; `git diff --check` blieb ohne Befund. Alle vier
Hauptansichten wurden in Edge erneut bei 342 × 675 CSS-Punkten visuell
abgeglichen. Der Nachweis ersetzt weiterhin keinen signierten iPhone-Test mit
Dynamic Type, VoiceOver und echten Safe Areas.

## Vollstaendiger Abgleich der aktualisierten Referenzen · 15.11.2026

Nach dem Austausch der Bilder unter `docs/references/design/betterdesign-prompt/` wurde die Zuordnung
erneut anhand des sichtbaren Inhalts statt der teils vertauschten Dateinamen
vorgenommen. Shell, Heute, Fokus, Entdecken und Einstellungen verwenden nun
durchgaengig die aktualisierte Creme-, Salbei- und Smaragdgestaltung. Die
bestehenden echten Gebets-, Lern- und Fokuszustaende sowie alle Hinweise zur
nicht verifizierten nativen Sperre bleiben erhalten.

Der reproduzierbare Edge-Lauf `scripts/verify-clean-ui.mjs` wurde an die neue
sichtbare Aktion `Fokus starten` angepasst und um Dashboard-Aufnahmen erweitert.
Er erzeugte 55 Aufnahmen in Hell und Dunkel bei 320, 390 und 1280 CSS-Punkten,
bediente Stadt, aufklappbare Bereiche sowie Start, Pause, Fortsetzen und Ende
des Fokus-Timers und meldete keine Laufzeitfehler, Seitenueberlaeufe oder
Bedienelemente unter 44 Punkten. Ein beim ersten Lauf gefundenes 28-Punkte-Ziel
`Lumi ansehen` wurde auf die Mindesthoehe von 44 Punkten korrigiert.

`npm run check` bestand mit TypeScript und 215/215 Tests, `npm run build:web`
erzeugte den Web-Export und `git diff --check` blieb ohne Befund. Ein signierter
iPhone-Test mit VoiceOver, Dynamic Type und echten Safe Areas bleibt weiterhin
offen; aus dem visuellen Abgleich wird keine Personentest-Verbesserung abgeleitet.
