# Entwicklungsprotokoll

> Chronologischer Prozessnachweis. Testzahlen und offene Punkte innerhalb
> einzelner Datumsabschnitte beschreiben den damaligen Stand. Der aktuelle
> Abschlussstand steht unter
> [Qualitaetssicherung](../03-pruefung/qualitaetssicherung.md).

## 09.10.2026 · Projektgeruest

**Ziel:** Ein gut gegliedertes Projekt in einem einzigen Ordner, spaeter als VS-Code-/Git-Projekt nutzbar.

**Ausgangslage:** Zwei Dateien im Arbeitsordner: UmmahOS-Konzept als PDF und ein separates ECHO-Spielbriefing. Kein vorhandener App-Code. Das App-Konzept wurde als Grundlage gelesen; ECHO nicht uebernommen.

**Nutzerentscheidungen:** Gesamten Funktionsumfang behalten, iPhone zuerst, Schweizer Markt zuerst. Ein vorgeschlagener engerer Einstieg wurde um alle Module erweitert; die gesamte Produktvision ist dokumentiert.

**KI-Einsatz:** Codex erstellte Architektur, TypeScript-/React-Native-Code, Swift-Vorbereitung, Tests und Dokumentation. Offizielle Expo-npm-Vorlage fuer die kompatiblen Framework-Versionen. Primärquellen fuer Screen Time und die Quiz-Beispielfragen nachgeschlagen.

**Implementiert:** App-Shell, vier Tabs, Fokus-Demo, Settings, lokale Speicherung, Schweizer Stadtwahl, Modulkatalog, Quiz/XP/Streak/Rank, Knowledge-Quellensuche, Datenmodelle der weiteren aktiven Bereiche und OS-Vertraege. Ein vorbereiteter AI-Vertrag wurde spaeter am selben Tag wegen unberechenbarer API-Kosten unter `archiv/ai` pausiert.

**Pruefung:** TypeScript, Fachlogik-Tests, Browser-Bundle und manueller Browsercheck. Ein beim Start kurz zu hoher Countdown wurde durch Aktualisieren der Start-Uhrzeit korrigiert. Package-Audit hat weiterhin offene Findings; separat dokumentiert.

**Ownership:** Der Code dieser Sitzung wurde von KI erzeugt. Eigene fachliche Durchsicht und Erklaerung durch Haris stehen noch aus. Vor Weiterbau die Fragen im Verstaendnisprotokoll beantworten.

**Naechste Arbeit:** Echte Gebetszeiten und iPhone-Screen-Time-Prototyp aufbauen, fachliche Lerninhaltspruefung starten und alle Module gemaess Roadmap ausbauen.

## 09.10.2026 · Optionale Python-venv

**Ziel:** Eine isolierte Python-Umgebung fuer spaetere Hilfsskripte oder Auswertungen vorbereiten.

**Ergebnis:** `.venv` mit Python 3.12 und pip 25.0.1 erstellt und ueber `.gitignore` vom Repository ausgeschlossen. Es wurden keine Zusatzpakete installiert. Die Expo-/TypeScript-App benoetigt diese Umgebung nicht.

**Pruefung:** Aktivierung ueber PowerShell und Aufloesung des Python-Befehls auf `.venv/Scripts/python.exe` kontrolliert.

## 09.10.2026 · Codex-Modell- und Agenten-Routing

**Ziel:** Tokenverbrauch und Laufzeit reduzieren, ohne schwierige Architektur-, Debugging- oder Sicherheitsaufgaben mit einem zu schwachen Modell zu bearbeiten.

**Entscheidung:** Luna ist der kostensparende Projektstandard. Klar begrenzte mechanische Arbeiten und Erkundung verwenden spezialisierte Luna-Agenten. Mehrstufige Implementierung verwendet GPT-6.1 Sol. Schwierige Architektur- und Security-Analyse verwendet Astra, mit GPT-6.1 Sol als Ausweichmodell, falls Astra nicht verfuegbar ist.

**Agenten:** `quick_worker`, `repo_explorer`, `implementation_worker` und `architect_security` liegen projektbezogen unter `.codex/agents`. Maximal drei unabhaengige Unteragenten duerfen parallel arbeiten. Parallele Schreibarbeit an denselben Dateien ist ausgeschlossen.

**Tokenregeln:** Winzige Aufgaben werden ohne Delegationsaufwand direkt erledigt. Suche und Dateilesung bleiben gezielt; Abhaengigkeiten, Build-Ausgaben und Archive werden nicht unnoetig eingelesen. Unteragenten liefern kurze Ergebniszusammenfassungen statt kompletter Arbeitsprotokolle.

**Angepasste Modellstaffelung:** Auf Nutzerwunsch wurde die Staffelung auf GPT-5.6 Luna High fuer leichte Arbeiten, GPT-5.6 Sol Medium fuer die meisten Aufgaben, GPT-5.6 Sol High fuer schwierigere Aufgaben und GPT-6 Astra High fuer besonders wichtige oder sehr anspruchsvolle Analysen geaendert. Die Bezeichnung `GPT-6.2 Astra` war in der aktuellen Codex-Installation nicht verfuegbar; deshalb wird das verfuegbare `gpt-6-astra` eingesetzt.

## 23.10.2026 · UI- und Render-Optimierung

**Ziel:** Die aktive App auf kleinen Breiten ruhiger gestalten und unnötige
Berechnungen durch den sekündlichen App-Zeitgeber reduzieren.

**Implementiert:** Standortaktion im Header vereinheitlicht, mobile Modulkarten
verdichtet und Screenreader-Hinweise für aufklappbare Einstellungen ergänzt.
Prayer-Provider, Tagestabellen und Benachrichtigungsplan sowie Lernpfad-,
Missions-, Achievement- und Streak-Auswertungen verwenden nun fachlich enge
Memoisierungsgrenzen. Der Countdown und die Sperr-Reconciliation bleiben
sekundengenau.

**Prüfung:** TypeScript und 160/160 Tests bestanden. Der Web-Export enthält
410 Module. Der isolierte Theme-/Browserlauf bestand mit 86 Aufnahmen in Hell
und Dunkel, Persistenz/Systemreaktion, ohne Laufzeitfehler, Seitenüberlauf oder
Touchziele unter 44 Punkten.

**Offen:** Keine native CPU-/Akkumessung und kein neuer iPhone-, VoiceOver- oder
Dynamic-Type-Nachweis.

## 24.10.2026 · Theme-Speicherung und Fehlerbehandlung

**Ziel:** Die noch offene Theme-Testlücke schließen und redundante
Speicherzugriffe vermeiden.

**Implementiert:** `ThemePreferenceStore` verwaltet gemeinsame Initialisierung,
sofort sichtbare Auswahl, serielle Writes und Rückfall bei Schreibfehlern.
`ThemeProvider` abonniert diesen Zustand über `useSyncExternalStore`.
Die gemeinsame Instanz überlebt Provider-Neueinbindungen. Identische
bestätigte oder unmittelbar ausstehende Auswahlen werden zusammengefasst;
bewusste Wiederholungen nach Fehlern bleiben möglich. Die UI bleibt von der
Speicherkoordination getrennt.

**Prüfung:** 173/173 Tests, davon 13 neue Store-Tests, TypeScript und
Web-Export erfolgreich. Der erweiterte Theme-Browserlauf bestand mit
86 Aufnahmen einschließlich gezielt ausgelöster Lese-/Schreibfehler und
Wiederherstellung. Die ursprüngliche Reihenfolge innerhalb eines Providers
war bereits korrekt; der neue Block erweitert Lebensdauer und Prüfbarkeit.

**Offen:** Kein eigener React-StrictMode-Mounttest und kein nativer Gerätenachweis.

## 25.10.2026 · Favoriten- und Lesezeichen-Speicherung abschließen

**Ziel:** Den bereits begonnenen `SavedIdListStore`-Block reviewen und mit
reproduzierbaren Fehlerprüfungen abschließen.

**Implementiert:** Die beiden Hooks verwenden denselben Store-Typ mit getrennten
Instanzen, Repositories und bekannten IDs. Laden hat die Zustände loading,
ready und error; nach einem Fehler ist erneutes Lesen möglich. Schreiben bleibt
bis zu einem erfolgreichen Load gesperrt. Änderungen werden erst nach
erfolgreichem Write angezeigt, parallele Toggles werden abgewiesen. Der
Abschluss korrigiert die irreführende Ladebeschriftung der Karten bei Fehlern
und erweitert die sechs vorhandenen Store-Tests auf 13. Der neue Browserlauf
prüft die reale Hook-/UI-Integration beider Listen; der bestehende Moschee-Test
prüft gesperrte Karten nun mit einer expliziten Anzahl von sechs.

**Prüfung:** TypeScript und 186/186 Tests bestanden, Web-Export mit 412 Modulen.
Beide Listen bestanden alle sechs Fehler-/Wiederherstellungsgruppen im neuen
Browserlauf; der Moschee-Lauf bestand alle acht Ergebnisgruppen. Sechs neue
Screenshots und Bericht unter `nachweise/saved-lists/`, beide Ladefehleransichten
visuell geprüft. Keine Browser-Laufzeitfehler oder gemessenen Seitenüberläufe.

**Offen:** Native Geräteprüfung und eigener React-Mounttest. Die nächste
vergleichbare Lücke liegt bei `useRamadanGoals`: Nach fehlgeschlagenem Laden
fehlt ein expliziter Retry. Sie wurde in diesem Abschluss nicht verändert.

## 25.10.2026 · Ramadan-Lese-Retry und Absicherung (Einträge 54/55)

Der Hook bietet einen expliziten erneuten Leseversuch nach Fehlern; die
Tageszielkarte zeigt dafür einen Button. Der bestätigte Ladezustand wird
synchron in einer Referenz geprüft, damit alte Callbacks keinen erneuten
Read nach erfolgreichem Laden oder während eines Writes starten. Mutationen
prüfen ebenfalls Lade-, Mount- und Busy-Zustand, bevor sie arbeiten.
Zwei neue Repository-Tests simulieren temporäre Lesefehler und korrupte Daten
und verlangen null Schreib-/Löschaufrufe. Gesamtprüfung: TypeScript,
188/188 Tests und Web-Export mit 411 Modulen erfolgreich. Hook-/Mount- und
Browserprüfung stehen weiterhin aus; die Store-Extraktion bleibt offen.

## 25.10.2026 · Oberflaeche und Sprache (Eintrag 56)

Karten beruhigt und Abstaende verbessert. DetailsDisclosure stellt sekundaere
Informationen mit Expanded-Zustand, Tastaturfokus und ausreichender Touchflaeche
bereit. Entdecken ersetzt Module; kuerzere deutsche Namen und weniger doppelte
Uebertitel machen die Navigation verstaendlicher. Geplante Funktionen bleiben
als nicht verfuegbar markiert und sind gesammelt aufklappbar. Lern- und
Charaktertexte wurden mit einem Umsetzungsagenten vereinfacht.
TypeScript, 188 Tests und Web-Export (413 Module) erfolgreich. Visuelle
Geraetepruefung steht aus.

## 26.10.2026 · Ruhige Gestaltung und Animationen (Eintrag 59)

Die vorherige Runde ergaenzte Claims, Kategorie-Uebertitel und Akzentleisten.
Auf den Wunsch nach einer natuerlicheren Wirkung wurden diese Elemente wieder
entfernt. Datum, Gebetszeit und Modulnamen tragen nun die Hierarchie.
Motion.tsx teilt ein Druckfeedback zwischen Buttons und Modulkarten und
verhindert doppelte Standard-Eintrittsanimationen ueber einen Vorfahren-Context.
Aufklappbare Inhalte koennen einen eigenen Eintritt ausdruecklich aktivieren.
DisclosureChevron zeichnet und animiert den Pfeil aus nativen Views.
TypeScript, 188 Tests und Web-Export mit 414 Modulen erfolgreich; der aktuelle
visuelle Nachweis ist wegen nicht verfuegbarem integriertem Browser offen.

## 26.10.2026 · Ramadan-Store und Notification-Synchronisation (Eintrag 60)

`useRamadanGoals` delegiert die Speicherkoordination nun an einen unabhaengig
testbaren `RamadanGoalsStore`. Dessen Snapshot trennt loading, ready, error und
saving; parallele Loads teilen ein Promise, Mutationen bleiben vor einem
bestaetigten Load und waehrend eines Writes gesperrt. Fehlgeschlagene Writes
oder Loeschungen veraendern den bestaetigten Zustand nicht.

Der Expo-Notification-Adapter gleicht eigene geplante Termine anhand ihrer
stabilen `planId` ab. Bereits passende Termine bleiben erhalten; nur fehlende
werden angelegt und veraltete oder doppelte werden entfernt. Scheitert allein
die Bereinigung, erkennt der Retry den zuvor angelegten passenden Termin und
erzeugt keine weitere Kopie. Horizontale mobile Rails erlauben verschachteltes
Scrollen; die Knowledge-Filterung ist memoisiert.

Pruefung: TypeScript, 195/195 Tests und Web-Export mit 415 Modulen erfolgreich.
Kein neuer visueller oder nativer Geraetenachweis.

## 10.11.2026 · UX-Korrekturen nach dem Drei-Personen-Test

**Ziel:** Alle sieben bestätigten Muss-Befunde beheben und sinnvolle
risikoarme Soll-Punkte umsetzen, ohne Fachlogik, Datenformate oder native
Verträge zu verändern.

**Ausgangslage:** `npm.cmd run check` bestand vor der Bearbeitung mit
TypeScript und 215/215 Tests. Der Code bestätigte die irreführende
Fünf-Fragen-Beschriftung, unklare Stadtbestätigung, fehlende Ergebnisquellen,
doppelte Levelkommunikation, zu starke Wiederholungstexte, den geschlossenen
Methodenbereich und uneinheitliche Fokusbegriffe.

**Implementiert:** Die sieben Muss-Punkte wurden in App-Shell, Dashboard,
Einstellungen, Fokus- und Lernkomponenten umgesetzt. Ergänzend wurden sekundäre
Lerninformationen während aktiver Runden ausgeblendet, Methoden neutral
erklärt, kurze Auswahlgruppen sichtbar gerahmt und lokale Datenarten samt
Löschgrenzen aufgelistet. Produktkonzepte und reproduzierbare Browserprüfer
wurden aktualisiert. Drei spezialisierte Unteragenten unterstützten
Bestandsaufnahme, Fokusbegriffe und mechanische Prüferbeschriftungen; der
Hauptagent integrierte und prüfte den Gesamtstand.

**Pruefung:** Abschlusslauf mit TypeScript und 215/215 Tests erfolgreich;
Webexport mit 423 Modulen. Der neue UX-Browserlauf bestand alle sieben
Kernabläufe in frischem Speicher. Der breite UI-Lauf bestand mit 49
Aufnahmen/Messungen bei 320, 390 und 1280 Punkten, Hell/Dunkel, reduzierter
Bewegung und 150 Prozent Webtext. Keine unbehandelten Browserfehler,
geprüften horizontalen Überläufe oder Touchziele unter 44 Punkten.
`git diff --check` ohne Befund. Ausgewählte Screenshots wurden visuell geprüft
und eine zu lange 320-Punkte-Überschrift anschliessend korrigiert.

**Offen:** Erneuter realer Personentest, echtes iPhone, VoiceOver, Dynamic Type,
Safe Areas, Benachrichtigungszustellung, native App-Sperre sowie fachlicher
Review von Lerninhalten und Gebetsberechnung. Keine gemessene UX-Verbesserung
wird behauptet.

## 14.–23.11.2026 · Designverfeinerung und Release-Readiness

**Ziel:** Die vorhandenen MVP-Bereiche gestalterisch vereinheitlichen und den
lokalen Prototyp vor der Abgabe auf Datenschutz-, Loesch- und
Abhaengigkeitsgrenzen pruefen, ohne neue Grossmodule, Konten oder ein Backend
einzufuehren.

**Implementiert:** Dashboard, App-Shell, Fokus, Entdecken, Einstellungen,
Ramadan, Charakter und Lernbereich wurden in mehreren kleinen Schritten
visuell beruhigt. Die Lernstartseite erhielt vier klare Einstiege sowie
getrennte Pfad-, Ziel- und Tagesfrageansichten; Quiz-, XP- und Speicherlogik
blieben erhalten. In den Einstellungen kamen transparente Datenhinweise und
eine zweistufige Loeschung aller neun inventarisierten eigenen Storage-Keys,
eigener Gebetsbenachrichtigungen und der eng begrenzten nativen UmmahOS-Daten
hinzu. Externe Links werden auf erwartete HTTPS-Ziele begrenzt. Der native
Sperradapter bleibt deaktiviert und unverifiziert.

**Pruefung:** Am 23.11.2026 bestanden TypeScript und 236/236 Tests, Webexport
mit 435 Modulen, Expo Doctor 20/20 und `npm ls --depth=0`. Eine isolierte Kopie
bestand nach `npm ci` erneut Tests, Build und Abhaengigkeitspruefung. Der
Release-Readiness-Browserlauf pruefte den Datenschutzdialog bei mobilen und
Desktopbreiten sowie 200-Prozent-Zoom- und Grossschrift-Simulation ohne
horizontalen Ueberlauf; Escape und Fokusrueckgabe bestanden. `npm audit
--omit=dev` meldete 3 moderate, 0 hohe und 0 kritische transitive Befunde. Der
angebotene inkompatible Expo-52-Force-Fix wurde nicht ausgefuehrt.

**Offen:** Kein signierter iPhone-, Swift-/Xcode-, VoiceOver- oder echter
Dynamic-Type-Test. Reale Benachrichtigungszustellung, native Sperre, fachliche
Freigabe und ein erneuter Personentest bleiben offen. Betreiber-, Kontakt-,
Hoster- und dauerhafte Datenschutz-URL-Angaben wurden nicht erfunden.
