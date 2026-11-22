# KIP-Nachweis: Redesign des Lernbereichs

Stand: 21.11.2026

## A) Ausgangslage

Der Lernbereich verband Lernpfade, Tagesfrage, Missionen, Wiederholungsauswertung und Quiz-Inhalte in einer langen Ansicht. Wichtige Aktionen waren dadurch erst nach Scrollen sichtbar, und die Umschaltung zwischen „Entdecken“ und „Lernmodus“ erzeugte eine zweite Navigationsebene ohne klaren Mehrwert.

Vor diesem Redesign waren zwei Navigationsfehler bereits behoben: „Schnell lernen“ und „Lernpfad fortsetzen“ wechseln vor dem Quiz mit `setSelected('learning')` in die Lernansicht. Diese Korrekturen wurden beibehalten. Die doppelte Statistikzeile in `ModuleOverview.tsx` war ebenfalls bereits entfernt und wurde nicht wieder eingeführt.

## B) Anforderungen und Entscheidungen

Ziel war eine kompakte, für schmale Smartphones geeignete Lernumgebung mit eindeutigen Einstiegen zu Schnelllernen, Lernpfaden, Tageszielen und Tagesfrage. Die bestehenden Daten, Quellen, Quizregeln, XP-Vergabe und lokale Persistenz mussten erhalten bleiben.

Aus dem Nutzerfeedback und den Referenzbildern wurden die zeilenbasierte Navigation, ruhige Flächen, klare Überschriften, kompakte Fortschrittsanzeigen und sparsame dekorative Elemente übernommen. Der bisherige ModeSwitch wurde entfernt. Es wurden keine Lernpfade, Fragen, XP-Werte oder religiösen Aussagen ergänzt.

Die Tagesziele weichen bewusst von den beispielhaften Referenzbezeichnungen ab: Die Oberfläche zeigt die tatsächlich implementierten Missionen „Tägliche Challenge“, „Fragen entdecken“ und „Themenvielfalt“. Das bestehende Modell besitzt keinen separaten, zuverlässig gespeicherten Nachweis für „eine Lektion“ oder „eine Wiederholung“.

## C) KI-gestützter Entwicklungsprozess

Codex unterstützte die Bestandsanalyse, die Zuordnung von UI-Anforderungen zu vorhandenen Zuständen, das Refactoring der Lernnavigation, die Wiederverwendung bestehender Komponenten und die automatisierte Qualitätssicherung.

Geändert wurden:

- `src/ui/screens/ModulesScreen.tsx`
- `src/ui/screens/ModuleOverview.tsx`
- `src/ui/components/LearningPathRow.tsx`
- `src/ui/components/PathQuizCard.tsx`
- `src/ui/theme.ts`

Neu beziehungsweise aus dem begonnenen Arbeitsstand fertig integriert wurden:

- `src/ui/components/LearningPathRow.tsx`
- `src/ui/components/QuizCard.tsx`

`PathQuizCard`, `QuizCard`, `CompanionSummary`, `ProgressMeter`, `LEARNING_PATHS`, `pathProgress`, `dailyMissions`, `dailyChallenge`, `adaptiveQuestionsForRound` und `beginRound` wurden wiederverwendet. Nicht mehr benötigte Zwischenkomponenten für den ModeSwitch und parallele Aktionskarten wurden entfernt.

Eine Grenze der KI-Unterstützung war die visuelle Geräteprüfung: Der lokale Expo-Webserver lief, der verfügbare Browser-Zugriff war in dieser Sitzung jedoch nicht erreichbar. Deshalb wurden keine unbeobachteten visuellen Ergebnisse behauptet.

## D) Verständnis und Ownership

### Navigation

`ModulesScreen` verwaltet die Lernansicht über `learningView` (`home`, `path`, `goals`, `daily`), `selectedPathId` und `selectedStep`. Die Lernstartseite enthält vier direkte Zeilen. Der Lernpfad-Einstieg öffnet zuerst die Übersicht aller echten Pfade. Erst die Auswahl eines Pfads öffnet dessen Detailseite. Ein Schritt startet danach den bestehenden Quiz-Flow. Die Zurück-Funktion geht jeweils genau eine Ebene zurück und löscht keinen gespeicherten Fortschritt.

Der bestehende `onNavigate`-Callback wird bei Ansichts-, Pfad- und Schrittwechseln ausgelöst und setzt den übergeordneten Scrollbereich zurück.

### Lernpfade und Fortschritt

Die Pfade kommen aus `LEARNING_PATHS`. `pathProgress(path, QUESTIONS, learning.progress)` zählt pro Schritt die Fragen, deren datierter Schlüssel in `awardedKeys` vorkommt. „Abgeschlossen“ bedeutet daher: alle Fragen des Schritts wurden mindestens einmal beantwortet. Es bedeutet nicht, dass alle Antworten richtig waren oder religiöses Wissen abschliessend beherrscht wird.

### Quiz und XP

Ein Pfadschritt filtert vorhandene Fragen über die Kategorie und wählt mit `adaptiveQuestionsForRound` eine Runde. `learning.beginRound(step.id, questions)` startet den vorhandenen Rundenzustand. `PathQuizCard` verwendet weiterhin `learning.answerRound`; die Tagesfrage verwendet `learning.answer`.

Die XP-Regel bleibt in der Engine: Eine richtige, erstmalig gewertete Antwort gibt 10 XP. Eine falsche Antwort oder eine Wiederholung derselben Frage am selben Schweizer Tag gibt keine zusätzlichen XP. Der Store sperrt parallele Antworten und veröffentlicht Fortschritt erst nach erfolgreichem Speichern.

### Speicherung

Der Lernzustand wird versioniert über das bestehende Repository in AsyncStorage gespeichert. Dieses Redesign ändert weder Storage-Key noch Schema. Laufende Teilrunden bleiben wie zuvor flüchtig; beantwortete Fragen, XP, Streak, Reviewzustände und perfekte Runden bleiben persistiert.

## E) Qualitätssicherung

Tatsächlich ausgeführt:

- `npm.cmd run typecheck`: erfolgreich.
- `npm.cmd run check`: erfolgreich, 215 von 215 Tests bestanden.
- `npx.cmd expo export --platform web`: erfolgreich, 497 Module gebündelt und nach `dist` exportiert.
- `git diff --check`: ohne Befund.

Die vorhandenen Tests prüfen unter anderem Pfadfortschritt, Tagesmissionen, Schweizer Tagesgrenzen, Antwortauswertung, XP, parallele Doppelklicks, Schreibfehler, Persistenz und Reviewlogik. Damit sind die fachlichen Grundlagen der neu verdrahteten Aktionen abgedeckt. Das Repository besitzt keine React-Native-UI-Testbibliothek; neue Klickpfade wurden daher über TypeScript-Verträge, Codeprüfung und den erfolgreichen Bundle-Build geprüft, nicht durch simulierte Komponenten-Tests.

Gefundene und behobene Integrationsfehler:

- Der erste Patch enthielt noch den alten ModeSwitch; er wurde vollständig entfernt.
- „Lernpfad fortsetzen“ führte zunächst direkt in einen Schritt; der Einstieg öffnet nun zuerst die Pfadübersicht.
- Nicht mehr verwendete Zwischenkomponenten und Styles wurden entfernt.

Verbleibende Einschränkungen:

- Kein visueller Browsercheck bei 320, 375 und 390 Pixeln, weil der Browser-Zugriff der Testumgebung nicht verfügbar war.
- Kein Test auf einem echten iPhone, mit VoiceOver oder grossen Dynamic-Type-Stufen.
- Laufende Teilrunden werden weiterhin nicht über einen App-Neustart wiederhergestellt.
- Alle Lernfragen tragen weiterhin den bestehenden Status `pending-scholar-review`.

## F) Vorher–Nachher

Vorher lagen Lernpfade, Missionen, Tagesfrage und Auswertung gleichzeitig beziehungsweise hinter einer Modusumschaltung. Nachher zeigt die Startseite nur den Lumi-/XP-Kontext und vier nächste Aktionen. Lernpfade besitzen eine Übersicht und eine getrennte Detailseite; Tagesziele und Tagesfrage besitzen fokussierte Ansichten; Quiz-Inhalte erscheinen erst nach einer bewussten Auswahl.

Die drei Bilder in `docs/references/design/learning-optimization/` dienten als visuelle Referenzen. Es wurden keine neuen Ergebnis-Screenshots erzeugt, weil die visuelle Browsersteuerung nicht verfügbar war.

## G) Reflexion und Bezug zu den Leistungsnachweisen

### LE1 – Nutzungs- und Anspruchsszenarien

Das Redesign leitet aus dem Szenario „kurz lernen oder gezielt einen Pfad fortsetzen“ vier klar unterscheidbare Aktionen ab. Schmale Displays, lange deutsche Texte, echte Fortschrittswerte und verständliche Rückwege wurden als zentrale Ansprüche berücksichtigt.

### LE2 – Umgang mit KI-Editoren

KI beschleunigte die Codebasis-Erkundung, das Refactoring und die Prüfung von Randfällen. Ein generierter Zwischenstand musste dennoch fachlich kontrolliert werden: ModeSwitch und Direktnavigation entsprachen noch nicht dem Auftrag und wurden korrigiert. Das zeigt, dass generierter Code nicht ohne Review übernommen werden darf.

### LE3 – Verständnis und Ownership

Die Änderungen bleiben auf vorhandenen Zuständen und Engines aufgebaut. Pfadfortschritt, Tagesmissionen, Quizstart, XP-Regeln und Speicherung sind oben nachvollziehbar beschrieben. Kontrolle wurde durch gezielte Dateiprüfung, Typecheck, 215 Tests, Web-Export und Diff-Prüfung erhalten. Annahme: Die übergeordnete Scroll-Reset-Funktion hinter `onNavigate` bleibt die vorgesehene zentrale Lösung für Ansichtswechsel.
