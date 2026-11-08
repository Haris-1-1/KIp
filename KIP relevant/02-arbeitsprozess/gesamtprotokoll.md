# Gesamtprotokoll UmmahOS

Dieses Dokument ist die zentrale, chronologische Dokumentation des Projekts. Es verbindet Entwicklung, Prompts, Entscheidungen, Begruendungen, Pruefungen und naechste Schritte in einer fortlaufenden Reihenfolge.

**Beginn dieses Masterprotokolls:** Projekttag 3, 09.10.2026.

## Regeln fuer neue Eintraege

1. Jede wesentliche Arbeit erhaelt direkt nach Abschluss einen neuen Eintrag.
2. Jeder Eintrag erhaelt die naechste fortlaufende Nummer sowie, sofern bekannt, Projekttag und Datum.
3. Entscheidungen werden zusammen mit ihrer Begruendung und ihren Folgen dokumentiert.
4. Es wird festgehalten, was der Nutzer entschieden hat und was Codex vorgeschlagen oder umgesetzt hat.
5. Geaenderte Bereiche und ausgefuehrte Pruefungen werden genannt. Fehlgeschlagene Versuche und offene Risiken duerfen nicht verschwiegen werden.
6. Alte Eintraege werden nicht still umgeschrieben. Korrekturen erhalten einen neuen Eintrag mit Verweis auf den korrigierten Punkt.

## Projekttage 1 und 2

Die vollstaendigen Ablaeufe der Projekttage 1 und 2 liegen im aktuellen Projektordner nicht als Protokoll vor. Vorhanden ist das urspruengliche Konzept `UmmahOS_App-Konzept_KIP.pdf`. Haris kann fruehere Ideen, Recherche, Skizzen und Entscheidungen spaeter als gekennzeichneten Nachtrag ergaenzen. Es werden keine unbekannten Arbeitsschritte erfunden.

## Projekttag 3 · 09.10.2026

### Eintrag 1 – Ausgangsmaterial und Auftrag erfasst

**Auftrag:** Mit der Programmierung beginnen und ein verstaendliches Projektgeruest in einem Ordner erstellen. UI, Fachlogik beziehungsweise Engines, Security und Konzepte sollten getrennt werden. Der Ordner soll spaeter als Repository in VS Code verwendet werden.

**Ausgangslage:** Im uebergeordneten Arbeitsordner lagen das UmmahOS-Konzept als PDF und ein separates ECHO-Spielbriefing. Es gab noch keinen UmmahOS-App-Code.

**Entscheidung:** Das UmmahOS-Konzept wurde als Projektgrundlage verwendet. Das ECHO-Spielbriefing gehoert zu einem anderen Projekt und wurde nicht als Anforderung uebernommen.

### Eintrag 2 – Produktumfang, Markt und Plattform festgelegt

**Nutzerentscheidungen:** Der Funktionsumfang soll nicht auf Gebetszeiten reduziert werden. Alle vorgesehenen UmmahOS-Bereiche bleiben Teil der Produktvision. Der erste Zielmarkt ist die Schweiz und die erste native Plattform ist das iPhone.

**Folgen:** Als Marktgrundlagen wurden `Europe/Zurich`, CHF, Schweizer Staedte sowie die spaetere Unterstuetzung von Deutsch, Franzoesisch und Italienisch eingeplant. Fuer die native App-Sperre wurden Apples Family Controls, Managed Settings und Device Activity als technische Richtung festgehalten.

### Eintrag 3 – Expo-/React-Native-Projekt angelegt

**Entscheidung:** UmmahOS wird mit Expo, React Native und TypeScript aufgebaut.

**Begruendung:** Eine gemeinsame mobile Codebasis kann zuerst fuer iPhone und spaeter fuer Android verwendet werden. Die Web-Ausgabe dient als schnelle Vorschau; native iPhone-Funktionen bleiben getrennt.

**Ergebnis:** Einstiegspunkt, Expo-Konfiguration, TypeScript-Konfiguration, Editor-Einstellungen und VS-Code-Projektdateien wurden erstellt.

### Eintrag 4 – Abhaengigkeiten eingerichtet

**Arbeit:** npm-Abhaengigkeiten wurden installiert und auf zueinander passende Expo-/React-Native-Versionen abgestimmt.

**Entscheidung:** Sicherheitsmeldungen werden dokumentiert und nicht durch einen erzwungenen, inkompatiblen Framework-Downgrade versteckt.

**Offenes Risiko:** Der npm-Audit meldete weiterhin Probleme in der Expo-/Metro-/Xcode-Werkzeugkette. Die Details stehen unter `KIP relevant/04-sicherheit/abhaengigkeiten.md`.

### Eintrag 5 – Modulare Architektur aufgebaut

**Ergebnis:** Getrennte Bereiche fuer `src/ui`, `src/application`, `src/core`, `src/config`, `src/engines`, `src/features`, `src/platform`, `src/security`, `src/data` und `src/i18n` wurden angelegt. Zusaetzlich entstanden `native/ios`, `services/api`, `tests`, `docs` und `assets`.

**Entscheidung:** Darstellung, Fachlogik, Zustand, Speicherung und Betriebssystem-Anbindung bleiben getrennt. Reine Engines erhalten keine React-Abhaengigkeit und keinen direkten Netzwerk- oder Speicherzugriff.

### Eintrag 6 – Erstes funktionsfaehiges App-Geruest umgesetzt

**Implementiert:** App-Shell mit vier Tabs, sichtbar gekennzeichnete Beispielgebetszeiten, Fokus-Demo, lokale Einstellungen, Schweizer Stadtwahl, Modulkatalog, Quiz, XP, Streak, Rank und Knowledge-Quellensuche. Fuer weitere Module wurden Datenmodelle, Konzepte und Schnittstellen vorbereitet.

**Entscheidung:** Nicht fertige Integrationen werden ehrlich als Demo oder nicht unterstuetzt angezeigt. Es werden keine erfundenen Gebetszeiten, App-Sperren, Orte oder Zertifizierungen als echt ausgegeben.

**Pruefung:** TypeScript-Pruefung, 27 Fachlogiktests, Web-Bundle und manueller Browsercheck wurden ausgefuehrt. Ein kurzzeitig falscher Countdown beim Start wurde korrigiert.

### Eintrag 7 – AI-/Chatbot-Bereich archiviert

**Nutzerentscheidung:** Chatbot- und AI-Funktionen werden wegen unberechenbarer API-Kosten vorerst nicht aktiv weitergebaut.

**Umsetzung:** Relevante Konzepte und vorbereitete Schnittstellen wurden unter `archiv/ai` abgelegt und aus dem aktiven App-Umfang entfernt.

**Reaktivierungsbedingung:** Anbieter, Budgetobergrenze, Rate Limits, automatische Kostenabschaltung und Datenschutz muessen vor einer Reaktivierung festgelegt werden.

### Eintrag 8 – KIP-Unterlagen gebuendelt

**Nutzerentscheidung:** Alles, was fuer das KIP-Modul und den Dozenten wichtig ist, soll unter `KIP relevant` liegen. Technische README-Dateien und Erklaerungen bleiben an ihren sinnvollen Stellen.

**Umsetzung:** Projektunterlagen, Arbeitsprozess, Verstaendnisnachweise, Sicherheit und Quellen wurden in nummerierte KIP-Bereiche gegliedert. Entwicklungs-, Prompt- und Entscheidungsprotokoll wurden angelegt.

### Eintrag 9 – Optionale Python-Umgebung erstellt

**Auftrag:** Eine virtuelle Python-Umgebung starten.

**Ergebnis:** `.venv` mit Python 3.12 und pip 25.0.1 wurde erstellt und in `.gitignore` ausgeschlossen. Es wurden keine zusaetzlichen Python-Pakete installiert.

**Klaerung:** Die Expo-App selbst verwendet TypeScript und benoetigt die Python-Umgebung fuer `npm run web` oder `npm start` nicht.

### Eintrag 10 – PowerShell- und Entwicklungsbefehle geklaert

**Problem:** PowerShell blockierte `Activate.ps1` wegen der lokalen Ausfuehrungsrichtlinie. Ausserdem wurden Bedeutung und Beenden von `npm run web` erklaert.

**Ergebnis:** Die venv kann bei Bedarf ohne dauerhafte Lockerung der Systemrichtlinie verwendet werden. Laufende Entwicklungsserver werden mit `Strg + C` beendet.

### Eintrag 11 – Codex-Agenten und Modell-Routing eingerichtet

**Ziel:** Fuer einfache Aufgaben sparsame Modelle und fuer schwierige oder riskante Aufgaben staerkere Modelle einsetzen. Unabhaengige Arbeit darf sinnvoll auf Unteragenten verteilt werden.

**Umsetzung:** Projektregeln in `AGENTS.md`, Projektkonfiguration in `.codex/config.toml` und spezialisierte Agentendateien unter `.codex/agents` wurden erstellt. Parallele Unteragenten wurden auf drei begrenzt. Winzige Aufgaben werden ohne Delegationsaufwand direkt erledigt.

### Eintrag 12 – Modellstaffelung angepasst

**Nutzerentscheidung:** Leichte Aufgaben verwenden GPT-5.6 Luna High. Die meisten Aufgaben verwenden GPT-5.6 Sol Medium. Schwierigere Aufgaben verwenden GPT-5.6 Sol High. Sehr wichtige oder besonders anspruchsvolle Aufgaben verwenden Astra High.

**Technische Einordnung:** `gpt-6.2-astra` war in der aktuellen Installation nicht verfuegbar. Verwendet wird deshalb `gpt-6-astra` High. Als Agenten sind `quick_worker`, `repo_explorer`, `implementation_worker`, `deep_worker` und `architect_security` definiert.

**Pruefung:** Sechs TOML-Konfigurationsdateien wurden mit Python `tomllib` erfolgreich validiert.

### Eintrag 13 – Vollstaendige Codex CLI installiert

**Problem:** Der mit der Desktop-App gelieferte Launcher war nicht dauerhaft ueber den PowerShell-PATH erreichbar und enthielt kein vollstaendiges lokales CLI-Paket.

**Umsetzung:** Das offizielle Paket `@openai/codex@latest` wurde global ueber npm installiert.

**Pruefung:** `codex-cli 0.162.1` wurde unter `C:\Users\haris\AppData\Roaming\npm\codex.cmd` gefunden. Der npm-Ordner ist im Benutzer-PATH enthalten. Wegen der PowerShell-Ausfuehrungsrichtlinie ist `codex.cmd --no-daemon` der robuste Startbefehl.

### Eintrag 14 – Zentrales Gesamtprotokoll beschlossen

**Nutzerentscheidung:** Vor der weiteren Arbeit im Terminal muss ein vollstaendiges Dokument entstehen, das alle Arbeitsschritte und Entscheidungen in der festgelegten Reihenfolge festhaelt.

**Umsetzung:** Dieses `gesamtprotokoll.md` wurde als fuehrendes chronologisches Dokument erstellt. Die bisherigen Spezialprotokolle bleiben als ergaenzende Detailnachweise erhalten.

**Prozess ab jetzt:** Jeder wesentliche Arbeitsschritt wird vor Abschluss der jeweiligen Codex-Aufgabe hier eingetragen. Entscheidungen enthalten Begruendung und Folgen; Tests, Fehler, offene Punkte und naechste Schritte werden ebenfalls dokumentiert.

**Naechster geplanter Entwicklungsschritt:** Echte, testbare Gebetszeiten fuer die Schweiz mit `Europe/Zurich`, Sommer-/Winterzeit, Schweizer Ortsauswahl, dokumentierter Berechnungsmethode und Quellen. Dieser Schritt ist zum Zeitpunkt dieses Eintrags noch nicht begonnen.

### Eintrag 15 – Format des Gesamtprotokolls vereinfacht

**Projekttag und Datum:** Projekttag 3, 09.10.2026

**Nutzerentscheidung:** Das Gesamtprotokoll soll keine Uhrzeiten oder ungefaehren Zeitangaben enthalten. Die Arbeitsschritte sollen nur als `Eintrag 1`, `Eintrag 2` und so weiter fortlaufend dokumentiert werden.

**Umsetzung:** Alle Uhrzeiten und rekonstruierten Zeitfenster wurden entfernt. Die Regeln in `AGENTS.md` und die Beschreibungen in den README-Dateien wurden an die einfache Nummerierung angepasst.

**Pruefung:** Die Eintraege sind fortlaufend nummeriert. Das Gesamtprotokoll enthaelt keine Uhrzeitmuster oder ungefaehren Zeitangaben mehr.

## Projekttag 4 · 10.10.2026

### Eintrag 16 – Echte Schweizer Gebetszeiten implementiert

**Auftrag:** Die gekennzeichneten Beispielgebetszeiten durch echte, offline berechnete und automatisiert testbare Gebetszeiten für die Schweiz ersetzen. Zeitzone, Sommer-/Winterzeit, Schweizer Städte, Berechnungsmethode und Quellen mussten nachvollziehbar sein; Demodaten durften erst nach funktionierenden Tests entfernt werden.

**Entscheidung:** Die App verwendet vorerst eine explizite MWL-Standardkonfiguration mit Fajr 18 Grad, Isha 17 Grad, Maghrib bei Sonnenuntergang, Asr Standard/Schattenfaktor 1 und Angle-Based-Regel für kurze Sommernächte. Die Auswahl weiterer Methoden bleibt offen. Alle Berechnungen laufen lokal; eine externe API ist weder Laufzeit- noch Testabhängigkeit.

**Begründung:** NOAA-Gleichungen liefern eine nachvollziehbare astronomische Grundlage. MWL ist als in Europa verwendete Konvention dokumentiert. Die Hochbreitenregel verhindert für kurze Schweizer Sommernächte unplausibel weit auseinanderliegende Dämmerungszeiten. `Europe/Zurich` wird explizit verwendet, damit das Ergebnis nicht von der Gerätezeitzone abhängt.

**Umsetzung:** Ein Offline-Ortskatalog mit neun swisstopo-abgeglichenen Schweizer Stadtzentren, eine pure Prayer-Engine, ein berechnender Provider sowie feste Methodenmetadaten wurden ergänzt. App-Zustand, Dashboard, Settings, Zeitanzeige und Settings-Validierung verwenden nun den echten Provider. Der alte Prayer-Demo-Provider wurde erst nach fünf grünen neuen Engine-Tests entfernt. Konzept, Architektur, README und Verifikationsnachweis wurden aktualisiert.

**Prüfung:** Winter und Sommer für alle neun Städte, feste Zürcher Referenztage mit Zwei-Minuten-Toleranz, `Europe/Zurich`-DST, exakte Gebetsgrenzen, Tageswechsel sowie ungültige Daten/Koordinaten sind getestet. Die festen Referenzwerte wurden einmalig im Entwicklungsprozess gegen Aladhan `method=3`, `school=0` verglichen; Tests selbst arbeiten offline. `npm.cmd run check` bestand mit TypeScript und 29/29 Tests. `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich.

**Offene Punkte:** Religiöse/fachliche Freigabe der Standardmethode und Abgleich mit lokalen Schweizer Moscheekalendern stehen aus. Weitere Methoden, nutzerspezifische Korrekturminuten, GPS/weitere Orte, Scheduler und Notifications sind nicht Teil dieses Schritts. Berechnete Zeiten können von veröffentlichten lokalen Moscheezeiten abweichen.

**Nächster Schritt:** Prayer-Scheduler und lokale Benachrichtigungen getrennt von der nativen Screen-Time-Freigabelogik planen und implementieren.

### Eintrag 17 - Gebets-Benachrichtigungsplanung und lokale Zustellung umgesetzt

**Projekttag und Datum:** Projekttag 4, 10.10.2026

**Auftrag:** Als naechsten Meilenstein Erinnerungen vor dem Gebet, Benachrichtigungen zum Gebetsbeginn und Einstellungen pro Gebet umsetzen.

**Entscheidung:** Die fachliche Planung wurde vollstaendig von Berechtigung und nativer Zustellung getrennt. Pro Gebet koennen 5, 10, 15 oder 30 Minuten Vorwarnung sowie die Meldung zum exakten Beginn unabhaengig gewaehlt werden. Neue und migrierte Einstellungen bleiben standardmaessig ausgeschaltet. iOS und Android verwenden lokale Expo-Notifications erst nach einer ausdruecklichen Systemberechtigung; Web bleibt ohne Systemzustellung. Push-Tokens und ein Server werden nicht verwendet.

**Begruendung:** Die reine Engine ist ohne React, Speicher oder Betriebssystem testbar. Ausgeschaltete Defaults und die explizite Permission-Grenze verhindern ungefragte Benachrichtigungen. Plattformspezifische Adapter halten die Web-Vorschau ehrlich und ermoeglichen lokale native Zustellung ohne Cloud-Abhaengigkeit.

**Umsetzung:** Notification-Praeferenzen wurden in das Settings-Modell aufgenommen, streng validiert und ueber eine rueckwaertskompatible Migration von Settings v1 auf v2 ergaenzt. Die Planungs-Engine erzeugt sortierte, eindeutige Vorwarnungs- und Beginn-Eintraege fuer zwei Schweizer Kalendertage und verwirft vergangene Termine. `expo-notifications` und das Config-Plugin wurden eingebunden. Der native Adapter fragt Berechtigung nur durch eine Settings-Aktion an, setzt einen Foreground-Handler, konfiguriert den Android-Kanal und ersetzt bei Stadt- oder Settings-Aenderungen ausschliesslich eigene UmmahOS-Prayer-Termine. Schnelle Aenderungen werden serialisiert. Bei einem Fehler werden neu angelegte Termine zurueckgerollt und alte beibehalten. Settings und Dashboard zeigen Permission- und Plattformstatus. Konzept, Architektur, README und Verifikationsnachweis wurden aktualisiert.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 38 von 38 Tests. Getestet sind Vorwarnung, exakter Beginn, Sortierung, eindeutige IDs, vergangene Zeitpunkte, Werte pro Gebet, ungueltige Eingaben, Settings-v1-Migration, fehlende Permission, selektives Ersetzen eigener Termine, Schutz fremder Termine und Rollback. `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich.

**Offene Punkte:** Die native Integration ist implementiert, aber noch nicht auf einem signierten iPhone oder Android-Geraet verifiziert. Ausstehend sind echte Geraetetests fuer Zustellung, verweigerte und spaeter geaenderte Berechtigung, App-Abbruch, Neustart, Foreground-Verhalten und Sommerzeitwechsel.

**Naechster Schritt:** Einen nativen Development-Build erstellen und Permission, Zustellung sowie Neuterminierung zuerst auf einem signierten Test-iPhone, danach auf Android pruefen.

### Eintrag 18 – Sicherer SalahLock-Funktionskern und ehrliche Statusgrenzen

**Projekttag und Datum:** Projekttag 5, 16.10.2026

**Auftrag:** Nach den Gebetszeiten und Benachrichtigungen die weiteren Funktionen vor der spaeteren UI-Politur fortsetzen. Als naechster Funktionsblock sollte SalahLock testbar vorbereitet werden, ohne in Expo Go, Web oder einem unverbundenen Build eine echte iPhone-Sperre vorzutäuschen. Ausserdem sollten Benachrichtigungen erst nach bestaetigter Scheduler-Synchronisierung als geplant erscheinen.

**Entscheidung:** Native SalahLock-Automatik bleibt standardmaessig ausgeschaltet. Demo-App-IDs und native Family-Controls-Auswahl sind strikt getrennt; gespeichert wird nur eine opaque native Auswahlreferenz. Native Planung erfordert ausdrueckliches Opt-in, aktiviertes Gebet, passenden Modus, vorhandene Auswahlreferenz und mindestens 15 Minuten Dauer. Der Plattformvertrag verlangt eine vor Aktivierung persistierte Deadline sowie idempotente Freigabe fuer manuellen Abbruch und Deadline. Web, Expo Go und der aktuelle Native-Fallback bleiben `unavailable`, bis ein Custom-Build mit Family Controls, Managed Settings und Device-Activity-Extension auf einem signierten iPhone verifiziert ist.

**Begruendung:** Sichtbare Demo-IDs sind keine sicheren iOS-Auswahl-Tokens. Ein JavaScript-Timer garantiert bei geschlossener App keine Freigabe, und eine erteilte Berechtigung beweist weder erfolgreiche Sperrplanung noch Notification-Synchronisierung. Explizite Capability- und Laufzeitzustaende verhindern deshalb falsche Produktversprechen und machen Fehler, Rechteentzug, Pause und Freigabe pruefbar.

**Umsetzung:** Settings wurden auf Schema v3 erweitert; v1 und v2 migrieren mit ausgeschalteter nativer Automatik. Validierung lehnt Demo-IDs, Kontrollzeichen und uebergrosse Auswahlreferenzen ab. Die pure SalahLock-Engine erstellt und validiert Plaene, lehnt iOS-Dauern unter 15 Minuten ab und bildet `scheduled`, `active`, `paused`, `released` und `error` einschliesslich Rechteentzug, Adapterfehler und Deadline ab. Ein serialisierter Application-Ablauf plant erst nach bestaetigter Capability, korrigiert veraltete asynchrone Aufrufe und fuehrt manuelle, Pausen- und Deadline-Freigaben ueber den Plattformvertrag. Die minimale Funktions-UI zeigt Capability, Planung und native Grenze, ohne Expo Go oder Web als echte Sperre auszugeben. Der Notification-Status unterscheidet `syncing`, `scheduled` und `failed`; der Zweitageshorizont wird sichtbar genannt.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 46 von 46 Tests. Geprueft sind Opt-in, Mindestdauer, Gebets- und Pausenregeln, opaque Auswahl, Ausschluss von Demo-IDs, ungueltige Plaene, Aktivierung, manuelle und Deadline-Freigabe, Rechteentzug, Adapterfehler, unverfuegbarer Adapter sowie Settings-v1/v2-zu-v3-Migration. `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich. Die Browserausgabe bleibt ohne echte App-Sperre.

**Offene Punkte:** Family-Controls-Entitlement, `FamilyActivityPicker`, Managed Settings, App-Group-Persistenz, `DeviceActivityMonitor`-Extension, Xcode-Kompilierung und signierter iPhone-Test fehlen weiterhin. Die bestehende Swift-Autorisierung allein ist keine vollstaendige Sperre. Auch die lokale Notification-Zustellung und der Zweitageshorizont sind noch auf echter Hardware zu verifizieren.

**Naechster Schritt:** Den nativen iOS-SalahLock-Adapter samt Picker, Shield, persistierter Deadline und Monitor-Extension in einem Custom Development Build implementieren und Freigabe, Rechteentzug, Neustart sowie App-Abbruch auf einem signierten iPhone testen; danach weitere Produktfunktionen fortsetzen, bevor die UI optisch ueberarbeitet wird.

### Eintrag 19 – Quellenbasierter und respektvoller Learning-Fragenpool

**Projekttag und Datum:** Projekttag 5, 16.10.2026

**Auftrag:** Den bisherigen kleinen Beispielpool zu einem größeren, quellenbasierten Fragenpool ausbauen. Die Inhalte sollten islamkonform, respektvoll und so formuliert sein, dass keine Person oder Gruppe angegriffen oder in ihrer Frömmigkeit bewertet wird.

**Entscheidung:** Der erste belastbare Pool bleibt bei direkt aus Quran-Versen belegbaren und weitgehend unstrittigen Grundlagen. Er enthält keine Hadith-Fragen, keine strittigen Fiqh-Details, keine Sekten- oder Gruppenbewertung und keine Takfir- oder Heilsurteile. Jede Frage bleibt bis zu einer dokumentierten Prüfung durch eine qualifizierte islamische Fachperson ausdrücklich `pending-scholar-review`.

**Begruendung:** Direkte Versreferenzen machen Aussagen nachvollziehbar und reduzieren Streit über abgeleitete Detailregeln. Der verbindliche Reviewstatus verhindert, dass eine technische Implementierung als religiöse Freigabe missverstanden wird. Fragen zu Quran 49:6 und 49:11–13 verankern Prüfung von Nachrichten, Schutz vor Spott und übler Nachrede sowie respektvolles Kennenlernen ausdrücklich im Lernbereich.

**Umsetzung:** Der Pool wurde von drei auf 28 Fragen in sieben Kategorien erweitert. Das Datenmodell enthält stabile ID, Kategorie, Schwierigkeit, vier Antwortmöglichkeiten, Antwortindex, Erklärung, strukturierte Quran-Quelle und Reviewstatus. Eine pure Validierung prüft Datengrenzen und erlaubt nur direkte HTTPS-Verslinks. Richtige Antworten werden stabil auf alle vier Positionen verteilt. Die Learning-UI zeigt Kategorie, Schwierigkeit, konkrete Referenz und den ausstehenden Fachreviewstatus. Konzept, README und Verifikationsnachweis wurden aktualisiert.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 50 von 50 Tests. Neue Tests prüfen Poolgröße, Kategorien, eindeutige IDs, vier eindeutige Optionen, Antwortindizes, Quellenformat und -domain, Reviewstatus, unterschiedliche Antwortpositionen sowie definierte abwertende und Frömmigkeit bewertende Formulierungen. Negativtests lehnen doppelte IDs, fehlende Quellen, fremde oder unsichere Links und einen nicht belegten Freigabestatus ab. `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich.

**Offene Punkte:** Die 28 Fragen sind technisch validiert und redaktionell vorsichtig formuliert, aber noch nicht von einer qualifizierten islamischen Fachperson geprüft. Übersetzungsnuancen und die Eignung jeder Antwortoption müssen vor Veröffentlichung fachlich kontrolliert werden. Lernpfade, Daily Challenge, Achievements und Knowledge Challenge sind noch nicht umgesetzt.

**Naechster Schritt:** Auf dem validierten Pool Lernpfade und eine deterministische Daily Challenge nach Schweizer Kalendertag aufbauen; der Fachreview bleibt eine eigene Freigabegrenze.

### Eintrag 20 – Lernpfade und taegliche Schweizer Challenge

**Projekttag und Datum:** Projekttag 6, 17.10.2026

**Auftrag:** Die bestehende Lernarchitektur zuerst pruefen und darauf Lernpfade sowie eine taegliche Challenge aufbauen, deren Auswahl dem Schweizer Kalendertag in `Europe/Zurich` folgt. Passende Fachlogiktests sollten die Erweiterung absichern.

**Entscheidung:** Drei Lernpfade ordnen ausschliesslich die sieben bereits vorhandenen, quellenbelegten Kategorien. Die Challenge wird rein und deterministisch aus dem Schweizer Datum und der stabilen Reihenfolge des Fragenpools bestimmt. Fortschritt wird aus vorhandenen Antwortschluesseln abgeleitet; das persistierte Learning-v1-Schema bleibt deshalb unveraendert und braucht keine Migration.

**Begruendung:** Die vorhandene Trennung zwischen Inhalten, purer Engine, Application-State und UI bleibt erhalten. Die fortlaufende Tagesauswahl garantiert innerhalb eines Schweizer Kalendertags dieselbe und am Folgetag eine andere Frage, unabhaengig von Geraetezeitzone, Sommerzeit oder Netzwerk. Die Wiederverwendung der bestehenden Antwortschluessel verhindert doppelte XP, wenn dieselbe Frage in Pfad und Challenge erscheint.

**Umsetzung:** Neue Pfadtypen und drei Pfaddefinitionen gruppieren 28 Fragen in sieben Schritte. Pure Engines bestimmen die Tagesfrage, filtern Fragen je Pfad und berechnen Schritt- und Gesamtfortschritt. Die Learning-UI zeigt die Challenge mit Datum und Quellenhinweis, alle Lernpfade, Fortschrittswerte und auswaehlbare Schritte mit Quizablauf. Der Modulstatus, das Learning-Konzept und der Verifikationsnachweis wurden aktualisiert.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 56 von 56 Tests. Die neuen Tests pruefen stabile und wechselnde Challenge-Auswahl, Schweizer Mitternacht im Winter und Sommer, beide Zeitumstellungstage, ungueltige Zeitpunkte und Daten, leere Fragenpools, vollstaendige eindeutige Pfadabdeckung, abgeleiteten Fortschritt, fremde Schluessel und leere Schritte. `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich.

**Offene Punkte:** Alle Fragen bleiben `pending-scholar-review`; technische Strukturtests sind keine religioese Freigabe. Achievements, perfekte Runden, Fokus-Statistik und die native Gentle-Knowledge-Challenge sind weiterhin offen. Ein erneuter manueller Browsercheck der erweiterten Learning-UI ist noch sinnvoll.

**Naechster Schritt:** Die erweiterte Learning-UI mobil und im Browser visuell pruefen; danach Achievements oder die native Knowledge-Challenge als getrennten Funktionsblock planen.

### Eintrag 21 – Visuelle Pruefung der erweiterten Learning-UI

**Projekttag und Datum:** Projekttag 6, 17.10.2026

**Auftrag:** Den nach Eintrag 20 unmittelbar offenen Schritt fortsetzen und die erweiterte Learning-UI in normaler Browserbreite sowie in einem mobilen Viewport pruefen.

**Entscheidung:** Geprueft wurde eine lokale Webvorschau in einem isolierten Edge-Profil bei 1280 x 900 und 390 x 844. Neben der reinen Darstellung wurden der Wechsel in das Learning-Modul, die Auswahl des Pfadschritts Grundlagen und eine Quizantwort tatsaechlich ausgeloest. Der Check blieb lokal und verwendete keine produktiven Daten oder externen Dienste.

**Begruendung:** Bundle- und Fachlogiktests erkennen keine abgeschnittenen Karten, unlesbaren Schaltflaechen oder Probleme mit der unteren Navigation. Ein bedienter mobiler Viewport prueft zugleich, ob die neue Pfad- und Challenge-Oberflaeche unter realistischen Platzverhaeltnissen erreichbar bleibt.

**Umsetzung:** Vier aktuelle Nachweisbilder wurden unter `nachweise` erzeugt: Desktopansicht, mobile Learning-Ansicht, mobiler Pfadschritt und mobiles Antwortfeedback. Der Browserlauf bestaetigte Daily Challenge, alle drei Lernpfade, Quellen- und Reviewhinweis, Pfadauswahl, Antwortfeedback und den sichtbaren Wechsel auf 10 XP. Es wurden keine UI-Korrekturen erforderlich. Der Verifikationsnachweis wurde um den aktuellen Lauf ergaenzt.

**Pruefung:** Die Ansichten wurden bei 1280 x 900 und 390 x 844 gerendert und anschliessend visuell kontrolliert. Karten, Texte, Antwortschaltflaechen und die feste untere Navigation blieben innerhalb der Viewportbreite; vertikaler Inhalt war scrollbar. Der Expo-Entwicklungsindikator ueberlagert in der lokalen Entwicklungsansicht kurz einen Teil der unteren linken Navigation, gehoert aber nicht zum exportierten App-UI. `npm.cmd run check` und `npm.cmd run build:web` wurden anschliessend erneut ausgefuehrt.

**Offene Punkte:** Der Browsercheck ersetzt weder Tests auf einem echten iPhone noch das ausstehende islamische Fachreview. Native SalahLock- und Notification-Funktionen bleiben auf signierter Hardware zu pruefen.

**Naechster Schritt:** Als naechsten getrennten Learning-Funktionsblock Achievements und perfekte Runden spezifizieren und implementieren. Die native Gentle-Knowledge-Challenge folgt erst mit der verifizierten iOS-SalahLock-Anbindung.

### Eintrag 22 – Achievements und perfekte Lernrunden

**Projekttag und Datum:** Projekttag 6, 17.10.2026

**Auftrag:** Als nächsten getrennten Learning-Funktionsblock Achievements und perfekte Runden innerhalb der bestehenden Architektur spezifizieren, implementieren und mit Positiv-, Negativ-, Migrations- und Grenztests absichern.

**Entscheidung:** Eine perfekte Runde umfasst genau alle Fragen eines ausdrücklich gestarteten Lernpfad-Schritts. Jede Frage muss in dieser Runde, am selben Schweizer Kalendertag und beim ersten Versuch richtig beantwortet werden. Die Runde vergibt keine Bonus-XP. Pro Datum und Schritt wird höchstens ein eindeutiger Abschlussnachweis gespeichert. Achievements werden ausschließlich aus Lernaktivität und Wissensfortschritt abgeleitet, niemals aus Frömmigkeit.

**Begruendung:** Der abgegrenzte Pfadschritt ist für Nutzer verständlich und besitzt einen vollständigen, stabilen Fragenumfang. Die Tages-/Schritt-ID verhindert farmbare Duplikate, während falsche, wiederholte, fremde und tagesübergreifende Antworten eine perfekte Runde nachvollziehbar ausschließen. Abgeleitete Achievements benötigen keinen separat synchronisierten Freischaltungszustand.

**Umsetzung:** Statische Achievement-Definitionen und zwei pure Gamification-Engines wurden ergänzt. Die Runden-Engine startet, validiert, führt und verbucht perfekte Runden; die Achievement-Engine leitet fünf Lernabzeichen aus Antworten, Pfadfortschritt und Rundennachweisen ab. Der Application-Hook hält laufende Runden flüchtig, persistiert nur abgeschlossene eindeutige Nachweise und liest Learning-v1 rückwärtskompatibel als v2-Fortschritt. Learning- und Gamification-UI zeigen dieselben Achievements; Pfadschritte erklären Definition, Stand und die ehrliche Sperre eines perfekten Neuversuchs bis zum nächsten Schweizer Tag. Modultexte und Learning-Konzept wurden aktualisiert.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 64 von 64 Tests. Neue Tests prüfen erfolgreichen und einmaligen Abschluss, fehlende Bonus-XP, falsche, bereits beantwortete, doppelte, fremde und nach Tageswechsel gegebene Antworten, ungültige Schritt-IDs und Fragenumfänge, Achievement-Schwellen, Ausschluss von Frömmigkeitsbewertung, v1-Migration sowie korrupte oder doppelte Rundennachweise. Zusätzlich sind extern konstruierte, inkonsistente Abschlusszustände und der bis zum nächsten Schweizer Tag blockierte Neustart abgesichert. `npm.cmd run build:web` wurde erfolgreich ausgeführt. Achievement-Liste und perfekte Runde wurden ausserdem bei 390 x 844 gerendert und visuell auf Lesbarkeit, Bedienbarkeit und app-eigene Ueberlaeufe kontrolliert.

**Offene Punkte:** Laufende, noch nicht abgeschlossene Runden beginnen nach App-Neustart bewusst neu. Der automatische Test prüft die UI-Typen und den Web-Export, ersetzt aber keinen erneuten manuellen Mobil- oder iPhone-Check. Alle religiösen Fragen bleiben `pending-scholar-review`.

**Naechster Schritt:** Fokus-Statistik als eigenen, datensparsamen Funktionsblock prüfen oder die native Gentle-Knowledge-Challenge erst zusammen mit der verifizierten iOS-SalahLock-Anbindung umsetzen.

### Eintrag 23 – Kosmetisches Lernlicht und spielerisches Quizfeedback

**Projekttag und Datum:** Projekttag 6, 17.10.2026

**Auftrag:** Die Quiz-Gamification sichtbar hochwertiger und spielerischer gestalten, einen respektvollen neutralen Begleiter ergänzen und kosmetisches Leveln ermöglichen, ohne religiöse Inhalte oder Frömmigkeit zu bewerten.

**Entscheidung:** „Lumi“ ist ein abstraktes, vollständig code-natives Lernlicht ohne menschliche oder heilige Darstellung. Sechs feste kosmetische Lichtstufen werden ausschließlich aus bestehenden XP abgeleitet. Freigeschaltet werden nur Farbpaletten und Lichtakzente. Religiöse Gegenstände und Rangtitel, Zufall, Lootboxen, Währungen, Echtgeld und zusätzliche Leistungs-XP sind ausgeschlossen.

**Begruendung:** Ein aus XP abgeleiteter Kosmetikzustand bleibt deterministisch, nicht kaufbar und benötigt keine neue Persistenz oder Migration. Die abstrakte Lichtform schafft Wiedererkennung, ohne eine religiöse Figur oder Frömmigkeitsstufe anzudeuten. Klare Balken, Rundenzähler und Antwortflächen machen den Quizstatus auf kleinen Bildschirmen schneller erfassbar.

**Umsetzung:** Statische, neutrale Lernlicht-Paletten wurden unter `src/features/gamification` definiert. Eine pure Engine validiert XP und berechnet Level, Fortschritt und nächste Freischaltung. Die neue UI-Komponente zeichnet Lumi nur mit React-Native-Flächen und zeigt Level sowie XP-Fortschritt. Learning- und Gamification-Modul verwenden dieselbe Begleiterkarte. Daily Challenge und perfekte Runde erhielten zugängliche Fortschrittsbalken, sichtbare Zähler und getrennte Feedbackflächen für richtige und falsche Antworten. Das bestehende Learning-v2-Schema, die Fragen, Quellen und Reviewstatus blieben unverändert.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 66 von 66 Tests. Die zwei neuen Tests prüfen alle XP-Grenzen, Zwischenfortschritt, nächste Freischaltung, Höchststufe, negative, nicht-ganzzahlige, nicht-endliche und übergroße XP sowie den Ausschluss definierter religiöser Rang- und Gegenstandsbegriffe aus den kosmetischen Texten. `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich. Lumi und das Quizfeedback wurden zusätzlich in einem isolierten lokalen Edge-Profil bei 1280 x 900 und mit emulierten 390 x 844 gerendert und visuell kontrolliert. Begleiter, Texte, Balken, Feedback, Quellenhinweis und untere Navigation blieben ohne app-eigenen horizontalen Ueberlauf lesbar. Drei aktuelle Screenshots liegen unter `nachweise/learning-light-*.png`.

**Offene Punkte:** Die Darstellung ist im lokalen Browser geprüft, aber noch nicht auf einem echten iPhone mit Bedienhilfen getestet. Alle religiösen Fragen bleiben `pending-scholar-review`; technische und visuelle Prüfungen sind keine religiöse Freigabe.

**Naechster Schritt:** Echte iPhone-Darstellung und Bedienhilfen testen; danach Fokus-Statistik oder die native Gentle-Knowledge-Challenge als eigenen Funktionsblock planen.

### Eintrag 24 – Datensparsame Fokus-Statistik

**Projekttag und Datum:** Projekttag 7, 18.10.2026

**Auftrag:** Als nächsten Projektblock eine kleine, lokal integrierte Fokus-Statistik umsetzen. Die Statistik sollte abgeschlossene, vorzeitig beendete und pausierte Sitzungen klar unterscheiden, keine Frömmigkeit bewerten, datensparsam speichern und durch Fachlogiktests abgesichert sein.

**Entscheidung:** Eine Sitzung wird erst beim Ergebnis erfasst. „Abgeschlossen“ bedeutet erreichte Deadline, „vorzeitig beendet“ den manuellen Abbruch über den Beenden-Knopf und „pausiert“ die Unterbrechung durch die einstündige Pause. Gezählt wird ausschliesslich verstrichene Fokuszeit. Höchstens 30 Schweizer Tagessummen bleiben lokal; Einzelzeitpunkte, App-IDs, Gebetszuordnungen und native Auswahlreferenzen werden nicht gespeichert. Die UI zeigt heute und die letzten sieben Tage und ermöglicht die direkte lokale Löschung.

**Begruendung:** Aggregierte Tagessummen liefern verständliches Feedback mit deutlich weniger personenbezogenen Verhaltensdaten als ein Sitzungsverlauf. Getrennte Ergebniszähler verhindern, dass unterbrochene Sitzungen als Erfolg ausgegeben werden. Die Zuordnung zum Abschlusstag in `Europe/Zurich` passt zur Schweiz-zuerst-Ausrichtung und bleibt unabhängig von der Gerätezeitzone. Die Statistik misst Nutzung, nicht religiöse Leistung.

**Umsetzung:** Gemeinsame Schweizer Kalenderlogik wurde nach `src/core` gezogen und vom Daily-Challenge-Code weiterverwendet. Neue Fokus-Typen, eine pure Statistik-Engine, ein streng validierendes v1-Repository und ein eigener Application-Hook trennen Fachlogik, lokalen Speicher und Zustand. Der Fokus-Ablauf verbucht Deadline, manuellen Abbruch und Pause genau einmal. Die Fokus-UI zeigt die aggregierten Werte, Datenschutzgrenzen und einen Löschknopf. Ein eigenes Konzept und sechs neue Tests dokumentieren und prüfen den Funktionsblock.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 72 von 72 Tests. Die sechs neuen Tests prüfen getrennte Ergebnisse und Fokuszeit, den Schweizer Abschlusstag über Sommermitternacht, die 30-Tage-Grenze, unmögliche Ergebnisfolgen, Statistikfenster sowie Codec-Validierung, Duplikate und den Ausschluss von App-ID und Einzelstartzeit. `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich.

**Offene Punkte:** Die neue Statistik-Karte wurde noch nicht manuell im Browser oder auf einem echten iPhone bedient. Laufende Demo-Sitzungen bleiben wie bisher flüchtig; ein Schliessen der App erzeugt bewusst keinen behaupteten Abschluss. Native SalahLock-Ergebnisse fliessen erst nach verifizierter iOS-Anbindung ein.

**Naechster Schritt:** Fokus-Statistik mobil und im Browser visuell sowie interaktiv prüfen; native Statistik erst gemeinsam mit einer verifizierten SalahLock-Laufzeit planen.

### Eintrag 25 – Nachprüfung der Fokus-Statistik

**Projekttag und Datum:** Projekttag 7, 18.10.2026

**Auftrag:** Den neu integrierten Fokus-Statistik-Block durch den Hauptagenten unabhängig nachprüfen und soweit lokal möglich visuell kontrollieren.

**Entscheidung:** Die Fach- und Datenschutzgrenzen der Umsetzung bleiben unverändert. Ein visueller Browsercheck wird erst als bestanden dokumentiert, wenn tatsächlich ein Browserbild oder ein echter Gerätecheck vorliegt.

**Begruendung:** Automatische Tests und ein erfolgreicher Web-Export belegen Fachlogik und Baubarkeit, ersetzen aber keine sichtbare Prüfung der mobilen Karte. Ein fehlgeschlagener Browserstart darf deshalb nicht als erfolgreicher UI-Nachweis ausgegeben werden.

**Umsetzung:** Statistik-Engine, validierendes Repository, Application-Hook, Fokus-Screen, Schweizer Kalenderlogik, Tests und Konzept wurden nochmals gezielt gelesen. Der lokale Web-Server wurde gestartet. Die verfügbare Browser-Automation stellte keinen Browser bereit; drei isolierte Headless-Edge-Versuche konnten wegen eines lokalen GPU-Prozessfehlers keinen Screenshot erzeugen und hinterliessen keine Screenshotdatei.

**Pruefung:** `npm.cmd run check` wurde unabhängig erneut ausgeführt und bestand mit TypeScript sowie 72 von 72 Tests. Die Ergebnisverbuchung in `useUmmahApp`, die reine Aggregation, das 30-Tagessummen-Limit, der Ausschluss von Einzelzeitpunkten und App-IDs sowie die Löschfunktion wurden im Code nachgeprüft. Der visuelle Browsercheck bleibt ausdrücklich offen.

**Offene Punkte:** Darstellung und Bedienung der neuen Karte müssen weiterhin in einem verfügbaren Browser und auf einem echten iPhone geprüft werden. Die lokale Browser-Automation und Headless-Edge waren in dieser Umgebung nicht nutzbar.

**Naechster Schritt:** Bei verfügbarer Browser- oder iPhone-Laufzeit die Fokus-Karte in kleinem Viewport öffnen, Start, vorzeitiges Ende, Pause und lokale Löschung bedienen und den sichtbaren Zustand dokumentieren.

### Eintrag 26 – Vorbereitende native SalahLock-Berechtigung und App-Auswahl

**Projekttag und Datum:** Projekttag 7, 18.10.2026

**Auftrag:** Den nächsten abgegrenzten SalahLock-Block umsetzen, ohne bereits Handytests durchzuführen: Screen-Time-Berechtigung und echte native App-Auswahl vorbereiten, Datenschutz- und Capability-Grenzen schließen und keine noch unverifizierte Sperre aktivieren.

**Entscheidung:** Autorisierung, Auswahl und Sperrfähigkeit sind getrennte Zustände. Weder eine erteilte Berechtigung noch eine vorhandene Auswahl darf `ready` oder eine verifizierte Sperre behaupten. `FamilyActivitySelection` und Apple-Tokens bleiben ausschließlich in Swift; JavaScript erhält nur eine zufällige opake Referenz und getrennte Anzahlen. Picker-Abbruch ändert nichts, eine bestätigt leere Auswahl entfernt die alte Referenz. Planung und Freigabe bleiben bis zu einem späteren vollständigen und auf einem iPhone verifizierten Sperrpfad auf TypeScript- und Swift-Seite hart gesperrt.

**Begruendung:** Apple-Auswahltokens sind sensible, plattformspezifische Daten und gehören weder in allgemeine Settings noch in Logs oder JavaScript. Eine Berechtigung beweist keine funktionierende automatische Sperre oder Freigabe. Die doppelte Ablehnung verhindert, dass ein unvollständiger oder fehlerhafter Bridge-Zustand versehentlich als aktive Schutzfunktion ausgegeben wird.

**Umsetzung:** `screenTimeContract` und `AppBlocker` verwenden nun einen gemeinsamen Vertrag für Autorisierung, Auswahl, Counts und Sperrfähigkeit; alle Capability-Felder einschließlich `restrictions` werden strikt validiert und ein gültig behauptetes `verified` im vorbereitenden Adapter auf `unverified` begrenzt. `useUmmahApp` wendet Picker-Ergebnisse nach dem `await` nur auf die aktuellen Settings an; Abbruch bleibt folgenlos, leere Bestätigung löscht die Referenz, und fehlende oder entzogene Autorisierung verwirft die JS-Referenz. Die UI zeigt Berechtigung, Auswahl und Sperrfähigkeit getrennt und lässt Berechtigung sowie Auswahl erreichbar, während Automatik deaktiviert bleibt. Das lokale Expo-Swift-Modul enthält Autorisierung, einen prozessweit serialisierten Picker mit explizitem und interaktivem Abbruch, versionierten 64-KiB-App-Group-Speicher mit vollständigem Dateischutz und harte Sperrablehnungen. Package-Metadaten, Expo-Modulkonfiguration, Podspec und `nativeModulesDir` machen das Modul autolinkbar; Search und Resolve erkennen Paket, Pod und Modulklasse. Die App-Group-ID wird ausschließlich aus `UmmahOSAppGroupIdentifier` der Build-Konfiguration gelesen; es gibt keine erfundene Kennung und keinen Fallback. Eine genaue spätere Xcode-Anleitung steht in `native/ios/README.md`.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 79 von 79 Tests. Neue Tests prüfen Picker-Abbruch, bestätigte Leerung, Auswahl, Erhalt parallel geänderter Settings, Validierung widersprüchlicher und unbekannter nativer Capability-Daten, Herabstufung einer gültigen aber unverifizierten Capability, doppelte Sperrablehnung, zentralen Picker-In-flight-Schutz und Swipe-Abbruch sowie die statischen Grenzen von Versionierung, Größenlimit, Dateischutz, Autolinking und fehlendem App-Group-Fallback. Expo-Autolinking `search` und `resolve` fanden das lokale Paket, `UmmahOSSalahLock` und `UmmahOSSalahLockModule`. `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich.

**Offene Punkte:** Der Swift-Code ist unter Windows nicht mit Xcode/CocoaPods kompiliert worden; die vom Autolinking konfigurierte Registrierung ist deshalb noch nicht in einem erzeugten iOS-Build bestätigt. Der Nutzer muss später auf einem Mac echte Bundle-/App-Group-Kennungen, Family-Controls-Entitlements und Signing einrichten. Picker, Berechtigungsentzug und App-Group-Zugriff sind auf einem signierten iPhone zu testen. Managed Settings, Shields, persistierte Deadline, Device-Activity-Extension sowie automatische und manuelle Freigabe sind absichtlich noch nicht implementiert.

**Naechster Schritt:** Wenn der Nutzer für den iPhone-Block bereit ist, die dokumentierte Xcode-/Developer-Portal-Einrichtung mit seinen echten Kennungen durchführen und zuerst ausschließlich Berechtigung, Abbruch, Leerung, Auswahl und Rechteentzug auf dem Gerät verifizieren. Erst danach den separaten Shield- und Freigabeblock entwerfen.

### Eintrag 27 – Fortsetzungspruefung und Dokumentationskorrektur

**Projekttag und Datum:** Projekttag 7, 18.10.2026

**Auftrag:** Den aktuellen Stand nach dem vorbereitenden SalahLock-Baustein fortsetzen und den naechsten sicheren, lokal pruefbaren Schritt bearbeiten.

**Entscheidung:** Der Shield- und Freigabeblock wird nicht vor dem dokumentierten Test auf einem signierten iPhone begonnen. Stattdessen wurde der noch offene visuelle Fokus-Statistik-Check erneut versucht. Ein visueller Erfolg wird nur mit einem tatsaechlich verfuegbaren Browserbild dokumentiert.

**Begruendung:** Die native Sperre benoetigt echte Apple-Kennungen, Entitlements, Signing und einen Geraetecheck. Ohne diese Voraussetzungen waere eine weitere Sperrimplementierung nicht verifiziert. Die Fokus-Statistik ist fachlich getestet, ihr sichtbarer Zustand aber weiterhin offen.

**Umsetzung:** Der lokale Expo-Webserver wurde auf Port 8082 gestartet. Die Computer-Use-Laufzeit meldete keine verfuegbaren Browser; sowohl der integrierte Browser als auch Edge konnten nicht geoeffnet werden. Die veraltete README-Aussage, das iOS-Modul sei noch nicht an Expo gelinkt, wurde korrigiert: Autolinking ist konfiguriert, waehrend Pod-Install, Xcode-Kompilierung, Signing, Entitlements und echter iPhone-Test offen bleiben. Der Verifikationsnachweis dokumentiert den fehlgeschlagenen Browserzugang ausdruecklich.

**Pruefung:** Repository-Stand, letzter Protokolleintrag, Roadmap, native Anleitung und Expo-Autolinking-Konfiguration wurden abgeglichen. Der Browsercheck wurde nicht als bestanden gewertet. `npm.cmd run check` bestand mit TypeScript und 79 von 79 Tests; `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich.

**Offene Punkte:** Die Fokus-Statistik muss weiterhin sichtbar und interaktiv im Browser oder auf einem echten iPhone geprueft werden. Fuer SalahLock fehlen weiterhin Mac/Xcode, echte Bundle- und App-Group-Kennungen, Apple-Entitlements, Signing und ein signiertes Test-iPhone.

**Naechster Schritt:** Sobald eine Browserlaufzeit verfuegbar ist, die Fokus-Karte in kleinem Viewport bedienen und dokumentieren. Fuer den nativen Pfad zuerst die bestehende Berechtigungs- und Auswahlstufe auf einem signierten iPhone verifizieren; erst danach Shields und automatische sowie manuelle Freigabe entwerfen.

### Eintrag 28 – Dokumentierte Gebetsberechnungsmethoden auswählbar

**Projekttag und Datum:** Projekttag 7, 18.10.2026

**Auftrag:** Als nächsten lokal umsetzbaren Roadmap-Block eine sichere Auswahl dokumentierter Gebetsberechnungsmethoden ergänzen. MWL musste unverändert bleiben, die Auswahl lokal persistiert und alte Einstellungen sicher migriert werden; unbekannte Methoden und nicht sauber modellierte minutenbasierte Isha-Verfahren durften nicht akzeptiert werden.

**Entscheidung:** MWL bleibt Standard. Ergänzt wurden Egyptian General Authority, University of Islamic Sciences Karachi und ISNA als reine Fajr-/Isha-Winkelmethoden mit Asr Standard und Angle-Based-Hochbreitenregel. Methoden mit festem Isha-Minutenabstand bleiben ausgeschlossen. Die UI nennt technische Quelle und Winkel und behauptet ausdrücklich keine religiöse oder fachliche Freigabe.

**Begruendung:** Die drei zusätzlichen Verfahren sind in derselben PrayTimes-Methodentabelle wie MWL dokumentiert und lassen sich mit dem vorhandenen Winkelmodell ohne versteckte Sonderlogik berechnen. Ein versioniertes Whitelist-Feld verhindert, dass korrupte oder künftig unbekannte Speicherwerte ungeprüft Fachlogik steuern. Die sichere Migration bewahrt das bisherige MWL-Verhalten bestehender Installationen.

**Umsetzung:** Das Settings-Modell und der Codec wurden auf Schema v4 erweitert; Versionen 1 bis 3 erhalten bei der Migration explizit MWL. Validierung und Engine akzeptieren nur die vier vollständig dokumentierten Methodendefinitionen. Der Prayer-Provider reicht die Auswahl nun auch bei der Suche nach dem nächsten Gebet durch. Application-Hook, Settings-Auswahl und Dashboard verwenden dieselben dynamischen Methodenmetadaten; Tageszeiten und Benachrichtigungsplan folgen damit derselben lokalen Auswahl. Konzept, Architekturübersicht, README und Verifikationsnachweis wurden aktualisiert.

**Pruefung:** Positivtests decken alle vier Methoden, geordnete Zeiten, persistierte Auswahl und Provider-Durchleitung ab. Negativ- und Grenztests lehnen unbekannte IDs, falsche Typen sowie manipulierte Winkel ab; Migrationstests prüfen Settings v1, v2 und v3 auf MWL. `npm.cmd run check` bestand mit TypeScript und 84 von 84 Tests. `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich.

**Offene Punkte:** Die Methoden wurden noch nicht mit lokalen Schweizer Moscheekalendern abgeglichen oder religiös/fachlich freigegeben. Ein manueller Sicht- und Interaktionstest der neuen Auswahl im Browser oder auf dem iPhone steht aus. Lokale Minutenkorrekturen und Methoden mit festem Isha-Abstand sind weiterhin nicht implementiert.

**Naechster Schritt:** Sobald eine Browserlaufzeit verfügbar ist, Methodenwechsel, dynamische Winkelanzeige, resultierende Tageszeiten und Persistenz in kleinem sowie normalem Viewport sichtbar prüfen. Danach fachlichen Moschee-Abgleich als getrennten Review-Schritt planen.

### Eintrag 29 – Sichere native Freigabe-Vorbereitung ohne Shield-Aktivierung

**Projekttag und Datum:** Projekttag 7, 18.10.2026

**Auftrag:** Mit den nächsten nativen SalahLock-Schritten beginnen, dabei automatische und manuelle Freigabe vorbereiten, ohne vor Xcode- und iPhone-Verifikation eine echte Sperre erreichbar zu machen.

**Entscheidung:** Der Block implementiert ausschließlich validierte Daten- und Freigabegrenzen. `scheduleRestriction` bleibt in Swift und TypeScript hart abgelehnt; `restrictions` bleibt `unverified`. Die Bridge darf nur eine nativ bestätigte Notfreigabe des festen eigenen Managed-Settings-Stores ausführen. Die Monitor-Extension bleibt eine separate, nicht eingebettete Vorlage und setzt beim Start keine Shields.

**Begruendung:** Eine Shield-Aktivierung ohne echte Entitlements, App Group, Xcode-Kompilierung, eingebettete Extension und Gerätetests könnte Nutzer dauerhaft sperren. Eine unabhängige, idempotente Freigabegrenze kann dagegen schon sicher vorbereitet werden. Feste Store- und Activity-Namensräume verhindern, dass UmmahOS fremde Screen-Time-Regeln verändert; Generationen schützen eine neue Sitzung vor verspäteten Callbacks.

**Umsetzung:** `RestrictionPlan.swift` decodiert exakt fünf bekannte Felder und validiert begrenzte Session-ID, bekannte Gebets-ID, kanonische UUID-Auswahlreferenz, sichere ganzzahlige Millisekunden, 15 bis 120 Minuten Dauer, 48 Stunden Planungshorizont und arithmetische Überläufe. `RestrictionStateStore.swift` speichert höchstens den aktuellen versionierten Zustand bis 64 KiB atomisch mit vollständigem Dateischutz; Auswahl-Tokens, App-Namen und Verläufe werden nicht gespeichert. Aktive und freigegebene Generationen verhindern stale Freigaben. `RestrictionReleaseService.swift` löscht idempotent nur `ummah-os.salah-lock`, unabhängig von Autorisierung, Auswahl oder lesbarem Journal, und stoppt höchstens einen validierten eigenen Device-Activity-Namen. Der Picker prüft die Autorisierung nach der asynchronen Präsentation erneut und entfernt die Auswahl bei zwischenzeitlichem Entzug. `SalahLockMonitor` und seine Info-plist liegen außerhalb des Podspec-Globs als Xcode-Targetvorlage; Ende und Fail-open-Ereignis dürfen nur die aktuelle eigene Generation freigeben, während der Startcallback leer bleibt. Vertrag und Adapter erlauben release-only erst nach enger nativer Bestätigung, nie Planung oder Capability-Aufwertung. Native Anleitung, Architektur-, Sicherheits-, Konzept- und Verifikationsdokumentation wurden aktualisiert.

**Pruefung:** Statische Tests prüfen das Aktivierungsgate, fehlende Shield-Zuweisungen, festen Store, release-only Bestätigung, atomaren Dateischutz, Picker-Recheck, Plan-/Journalgrenzen, Generationenvergleich, eigene Activity-Namen und leeren Monitor-Start. `npm.cmd run check` und `npm.cmd run build:web` wurden ausgeführt. Diese Quelltexttests sind ausdrücklich keine iOS-Verifikation.

**Offene Punkte:** Swift und Podspec sind unter Windows nicht mit Xcode/CocoaPods kompiliert. App- und Extension-Targets, echte Bundle-/App-Group-Kennungen, Family-Controls-/Device-Activity-Entitlements, Signing, Extension-Einbettung sowie automatische und manuelle Freigabe auf einem echten iPhone fehlen. Shield-Aktivierung und DeviceActivity-Planung sind weiterhin nicht implementiert.

**Naechster Schritt:** Auf einem Mac mit den echten Apple-Kennungen App Group und Entitlements einrichten, das Monitor-Target aus der Vorlage anlegen, Pod-Installation und Swift-Kompilierung reparieren, anschließend Picker-Rechteentzug und die release-only Notfreigabe auf einem signierten Test-iPhone prüfen. Erst danach Aktivierung und Scheduling in einem getrennten Sicherheitsblock ergänzen.

### Eintrag 30 – Offene Browserpruefungen fuer Fokus und Gebetsmethoden abgeschlossen

**Projekttag und Datum:** Projekttag 8, 19.10.2026

**Auftrag:** Den Projektstand weiterfuehren und den naechsten lokal ausfuehrbaren Schritt abschliessen, ohne die noch nicht verifizierte native iPhone-Sperre vorwegzunehmen.

**Entscheidung:** Die wiederholt offenen Browserpruefungen der Fokus-Statistik und der Gebetsberechnungsmethoden wurden vor neuen Produktfunktionen abgeschlossen. Weil die integrierte Computer-Use-Laufzeit erneut keinen Browser bereitstellte, wurde ein isoliertes lokales Edge-Profil ueber das Chrome DevTools Protocol verwendet. Produktive Browserdaten wurden nicht beruehrt.

**Begruendung:** Beide Funktionsbloecke waren fachlich und automatisiert getestet, aber ihre sichtbare Bedienung, Persistenz und mobile Darstellung waren noch nicht nachgewiesen. Der native SalahLock-Pfad bleibt dagegen bis zu Mac-, Signing- und iPhone-Verifikation bewusst gesperrt.

**Umsetzung:** `scripts/verify-web-ui.mjs` fuehrt den reproduzierbaren lokalen Prueflauf aus. Er rendert die App bei 390 x 844 und 1280 x 900, bedient die Fokus-Demo, prueft getrennte vorzeitige und pausierte Sitzungen samt Aufhebung, wechselt MWL auf Egyptian, laedt die App neu, kontrolliert die persistierte Auswahl, vergleicht die resultierenden Tageszeiten und misst horizontalen Ueberlauf. Fuenf aktuelle Screenshots wurden unter `nachweise/` abgelegt. Das temporaere Edge-Profilmuster wurde in `.gitignore` aufgenommen und der Verifikationsnachweis aktualisiert.

**Pruefung:** Der CDP-Lauf bestaetigte alle sieben Bedingungen: Fokuskarte sichtbar, vorzeitiges Ende und aktive Pause getrennt verbucht, Pause aufgehoben, Egyptian-Winkel sichtbar, Auswahl nach Reload erhalten, Tageszeiten methodenabhaengig geaendert und kein horizontaler Ueberlauf in beiden Viewports. Fajr wechselte im Prueflauf von 06:08 auf 05:59, Isha von 20:08 auf 20:11. `npm.cmd run check` und `npm.cmd run build:web` wurden anschliessend erneut ausgefuehrt.

**Offene Punkte:** Der Browsernachweis ersetzt keinen Test auf einem echten iPhone. Der fachliche Abgleich der Berechnungsmethoden mit lokalen Schweizer Moscheekalendern und die religioese Freigabe bleiben offen. Native SalahLock-Aktivierung bleibt bis zur dokumentierten Apple-/Geraeteverifikation unerreichbar.

**Naechster Schritt:** Als naechsten lokal unabhaengigen Roadmap-Block Schweizer Moschee- und Jumuah-Datenquellen sowie ihre Validierungs- und Reviewgrenzen spezifizieren; keine erfundenen Ortsdaten als echt anzeigen. Parallel bleibt fuer iPhone der bereits dokumentierte Mac-/Signing-/Geraetetest der sichere Einstieg.

### Eintrag 31 – Moschee-Verzeichnis mit Quellen, Suche und lokalen Favoriten

**Projekttag und Datum:** Projekttag 8, 19.10.2026

**Auftrag:** Während der Abwesenheit des Nutzers selbstständig am Projekt weiterarbeiten und die App verbessern; den dokumentierten nächsten Schweizer Alltagsblock konkret umsetzen.

**Entscheidung:** Der bisherige Mosque/Jumuah-Platzhalter wurde zu einem bedienbaren lokalen Verzeichnis-Prototyp. Zwei reale Einrichtungen in Bern und Genève stammen aus öffentlich gelesenen Primärquellen, bleiben aber als redaktionell unbestätigte Entwürfe markiert. Ein Implementierungsagent übernahm die klar getrennte Engine-/Speicher-/Testarbeit; Integration, Quellen, UI, Review und Gesamtprüfung erfolgten durch den Hauptagenten.

**Begruendung:** Der lokale Verzeichnisblock kann unter Windows vollständig entwickelt und überprüft werden. Such- und Favoritenfunktionen machen das Modul nutzbar, während transparente Quellen- und Zeitgrenzen unbelegte Orts-/Jumuah-Angaben vermeiden. Native iPhone-Sperren benötigen weiterhin die bereits dokumentierten Geräte-/Signingnachweise.

**Umsetzung:** `features/mosques/directory.ts` enthält zwei validierte Einträge mit Herausgeber, URL und Online-Abgleichdatum. Eine pure Engine validiert Schweizer Kantone, begrenzte Felder, echte Kalenderdaten, 24-Stunden-Zeiten und öffentliche HTTPS-DNS-Links; sie filtert akzentunabhängig mit Stadtaliasen und berechnet den Bezugsfreitag in Europe/Zurich. Nur reviewed-Quellen mit gültigen Freitagsfenstern dürfen Zeiten zeigen. Sprachen und Zeiten bleiben im Pilot leer. Favoriten werden als begrenzte, versionierte ID-Liste gespeichert; der tabübergreifende Hook bestätigt nur erfolgreiche Schreibvorgänge und bewahrt korrupte Daten. Die Modulansicht bietet Suche, Kantonsfilter, Favoriten, Leermeldungen, Quelle und Apple-Kartenlink. Konzept, Roadmap, Architektur, Entscheidungs- und Verifikationsnachweise wurden aktualisiert.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 99/99 Tests; `npm.cmd run build:web` exportierte erfolgreich. Neun Moscheetests prüfen unter anderem DST/Freitagsgrenzen, Review/Gültigkeit, URLs, Suche, echte Pilotdaten und Codec-Grenzen. Im Review wurden die URL-Regeln vereinfacht und ein Encoder-/Decoder-Größenwiderspruch behoben. Der Entwicklungsserver lieferte im Prüfbrowser eine leere Seite; deshalb wurde der frische Export isoliert auf Port 8083 geprüft. Der reproduzierbare Browserlauf bestätigte Suche, Kantonsfilter, Leermeldungen, Favoritenpersistenz, Entfernen, fehlgeschlagenes Speichern, Erhalt korrupter Daten und Darstellung bei 390 x 844 sowie 1280 x 900. Vier Screenshots unter `nachweise/mosques-*.png` dokumentieren das Ergebnis; Startansicht, Favoritenkarte und Desktop wurden visuell geprüft.

**Offene Punkte:** Die Auswahl umfasst nur zwei Einrichtungen. Bestätigung durch Einrichtungen, datierte Jumuah-Kalender, Predigtsprachen, redaktionelle Verantwortung, Wiederprüfungsrhythmus und echte iPhone-Tests fehlen. Online-Abgleich und technische Tests sind keine religiöse oder fachliche Freigabe. Keine automatischen Updates, kein Nutzerimport und keine Synchronisierung. Der bestehende Entwicklungsserver wurde nicht ersetzt; der Browsernachweis bezieht sich auf den exportierten Build.

**Naechster Schritt:** Abdeckung mit weiteren eindeutig belegten Primärquellen erweitern und ein überprüfbares Verfahren für datierte Freitagsangaben etablieren. Als nächster lokal entwickelbarer Produktblock kann Ramadan auf dem vorhandenen Schweizer Prayer-Provider aufbauen; native SalahLock-Aktivierung bleibt an die dokumentierte Mac-/iPhone-Verifikation gebunden.

### Eintrag 32 – Ramadan-Tagesplanung auf dem Schweizer Prayer-Provider

**Projekttag und Datum:** Projekttag 9, 20.10.2026

**Auftrag:** Selbstständig am dokumentierten Projektstand weiterarbeiten und den nächsten lokal entwickelbaren Alltagsbaustein umsetzen.

**Entscheidung:** Das Ramadan-Modul bekommt eine begrenzte Tagesplanung mit frei wählbarem gregorianischem Datum und den berechneten Fajr-/Maghrib-Zeiten des vorhandenen Providers. Stadt und Methode kommen aus den aktuellen Einstellungen. Monatsbeginn und Monatsende werden nicht als bestätigt ausgegeben. Ein Implementierungsagent bearbeitete ausschließlich Engine, Typen und Tests; der Hauptagent integrierte und prüfte Oberfläche und Dokumentation.

**Begruendung:** Die bestehenden Gebetsberechnungen lassen sich ohne neue Ortsdaten, Netzwerkzugriffe oder religiöse Kalenderbehauptungen wiederverwenden. Die Datumsauswahl macht den bisherigen Platzhalter bedienbar. Eine flüchtige Auswahl vermeidet die Speicherung persönlicher Fastenaktivität.

**Umsetzung:** Eigene pure Engine unter `engines/ramadan` mit strikter Datumsprüfung für 2000 bis 2099, begrenzter Kalendertagverschiebung und verstrichener Dauer. `RamadanScreen` bietet Datumseingabe, vorherigen/nächsten Tag, Heute-Modus, Zeiten in Europe/Zurich, Methodenangabe und Quellen zu Quran 2:187 sowie PrayTimes. Ungültige Eingaben zeigen eine Meldung und lassen den gültigen Plan bestehen. Heute folgt dem laufenden App-Zeitgeber. Modulstatus, Konzept, Architektur, Roadmap und Verifikationsnachweis wurden ergänzt.

**Pruefung:** `npm.cmd run check` bestand nach Integration und Review mit TypeScript und 104/104 Tests. `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich (268 Module). Neue Tests prüfen Provider-Übereinstimmung, Methodenunterschiede, echte Datumseingaben, Schaltjahre, Jahresgrenzen, beide Sommerzeitwechsel und ungültige Orte/Methoden/Offsets. Die Primärquellen Quran 2:187 und PrayTimes-Methodentabelle wurden online gelesen. Die Browserlaufzeit meldete keine verfügbaren Browser; der integrierte Browserstart scheiterte ebenfalls. Ein sichtbarer Bediennachweis wird deshalb nicht behauptet.

**Offene Punkte:** Manueller Browser- und iPhone-Test des neuen Screens, fachlicher Moscheekalender-Abgleich, religiöse Freigabe, bestätigter Monatskalender, persönliche Ziele und Erinnerungen bleiben offen. Die native SalahLock-Aktivierung bleibt an die bestehende Mac-/Signing-/Geräteverifikation gebunden.

**Naechster Schritt:** Sobald ein Browser verfügbar ist, Datumseingabe samt Fehlerzustand, Bereichsgrenzen, Heute, Methodenwechsel und schmales Layout sichtbar prüfen. Anschließend persönliche Tagesziele mit expliziter lokaler Datenhaltung als eigenen Block umsetzen.

### Eintrag 33 – Designgrundlage, Dashboard und bedienbarer Vorher-Nachher-Vergleich

**Projekttag und Datum:** Projekttag 9, 20.10.2026

**Auftrag:** Mit der Designoptimierung beginnen und Vorher-Nachher-Nachweise bereitstellen; nach dem blockierten Browserzugriff weitere direkt ausführbare Verbesserungen umsetzen.

**Entscheidung:** Zuerst gemeinsame Designgrundlage und Dashboard überarbeiten. Der zuvor gesicherte Ausgangsexport bleibt als eigene Version erhalten; eine lokale Vergleichsseite zeigt beide echten App-Builds. Visuelle Screenshots werden ohne erfolgreiche Aufnahme nicht behauptet. Ein Implementierungsagent bearbeitete Theme, App-Shell und Buttons, während der Hauptagent Dashboard, Integration, Vergleich und Prüfung übernahm.

**Begruendung:** Gemeinsame Farben, Typografie, Karten und Navigation verbessern alle Module. Das Dashboard erhält eine klare Gewichtung des nächsten Gebets. Zwei getrennte Exporte ermöglichen einen konkreten Vergleich trotz beendeter Browsersteuerung.

**Umsetzung:** Verfeinerte Waldgrün-/Sage-Palette, abgestufte Flächen, Monogramm-Header, native View-Icons ohne neue Bibliothek, ausgewählte Tab-Zustände, mindestens 48 Punkte hohe Buttons und getrennte Pressed-/Disabled-Darstellung. Flexible Umbrüche helfen bei langen Labels und kleinen Displays. Das Dashboard zeigt Schweizer Datum, grosse Gebetsuhrzeit, eigenen Countdown, dekorativen Bogen und hervorgehobenen nächsten Zeitpunkt. Die Hervorhebung vergleicht Zeitpunkte statt nur Gebetsnamen, damit ein Termin von morgen keinen heutigen vergangenen Termin markiert. Review- und Capability-Hinweise bleiben sichtbar. `prepare-design-comparison.mjs` kopiert den aktuellen Export nach `nachweise/design/nachher` und stellt die HTML-Scriptpfade für beide Versionen auf relativ um; die kompilierten Bundles des Ausgangsstands bleiben unverändert. Vergleichsseite mit 390-/720-Pixel-Auswahl und Konzept-/Verifikationsdokumentation ergänzt.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 104/104 Tests. Nach den letzten Umbruch- und Tab-Schriftanpassungen bestanden Typecheck und `npm.cmd run build:web` erneut. Der lokale Vergleich auf Port 8084 lieferte HTTP 200 für Vergleichsseite, beide App-Seiten und die jeweils verlinkten JavaScript-Bundles. Keine neue Bibliothek und keine Fachlogikänderung. Der vorherige Computer-Use-Versuch wurde durch die URL-Sicherheitsprüfung beendet; daher kein behaupteter Screenshot- oder visueller Bediennachweis.

**Offene Punkte:** Tatsächliche visuelle Darstellung bei kleinen Viewports, grosser Systemschrift, Tastaturfokus und iPhone-Safe-Areas prüfen; statische Vorher-Nachher-Bilder fehlen noch. Beide Vergleichsframes teilen denselben Browser-Speicher und haben dynamische Uhr-/Gebetswerte. Der Vergleich ist keine eingefrorene Screenshotserie.

**Naechster Schritt:** Vergleich im verfügbaren Browser beurteilen und echte identische Vorher-Nachher-Aufnahmen erstellen; danach gezielt die Modulübersicht und die langen Einstellungsabschnitte gestalten.

### Eintrag 34 – Modulübersicht, kompakte Einstellungen und geöffnete Web-Vorschau

**Projekttag und Datum:** Projekttag 9, 20.10.2026

**Auftrag:** Die Designoptimierung fortsetzen und anschließend die aktuelle App im Web zum Anschauen öffnen.

**Entscheidung:** Die Modulübersicht erhält eine eigene kleine Komponente mit Kategorienfiltern und einer klaren Trennung von Prototypen und vorbereiteten Konzepten. Lange Einstellungsgruppen werden aufklappbar; wichtige Zustandsangaben bleiben zugeklappt sichtbar. Ein Implementierungsagent überarbeitete die Einstellungen, der Hauptagent integrierte Modulübersicht, Scrollverhalten und Vorschau.

**Begruendung:** Die bisherige flache Liste und lange Einstellungsseite erschwerten die Orientierung. Verfügbare Prototypen dürfen nicht wie vollständig implementierte Module erscheinen. Ein direkter Browserstart erfüllt den ausdrücklichen Wunsch, die neue Oberfläche selbst anzusehen.

**Umsetzung:** `ModuleOverview` ergänzt Kategorienfilter, Trefferanzahl, flexible Karten und getrennte Gruppen. `SettingsSection` bietet einen beschrifteten Pressable mit erweitertem Accessibility-Zustand. Benachrichtigungsstatus sowie nicht verifizierte native Sperrfähigkeit stehen auch in der Zusammenfassung. Fokusdauer und Modus sind gemeinsam angeordnet. App-Shell und Modulnavigation setzen die Scrollposition bei Ansichtswechseln zurück. Der Nachher-Export wurde aktualisiert. Zwei unsichtbar gestartete lokale Python-Server stellen App (8085) und Vergleich (8084) ausschließlich an 127.0.0.1 bereit. Die App-URL wurde wie angefragt über den Standardbrowser geöffnet.

**Pruefung:** `npm.cmd run check` bestand mit 104/104 Tests. Nach abschließender Anpassung der Statuszusammenfassungen bestanden Typecheck und Web-Export erneut (270 Module). HTTP 200 für App, Vergleich und Nachher-Seite. Der Browserstart meldete Erfolg; eine tatsächliche visuelle Bedienprüfung oder neue Screenshots werden daraus nicht abgeleitet.

**Offene Punkte:** Layout, Filter, Aufklappen und Scrollrücksetzung müssen im geöffneten Browser und auf iPhone manuell geprüft werden. Identische Vorher-Nachher-Screenshots und grosse Systemschrift bleiben offen. Die Vorschau benötigt laufende lokale Server.

**Naechster Schritt:** Rückmeldung des Nutzers zur geöffneten Web-Version aufnehmen und danach die gezielten Layoutkorrekturen beziehungsweise die Fokusansicht weiterbearbeiten.

### Eintrag 35 – Sicht- und Bedienprüfung der Designfortsetzung

**Projekttag und Datum:** Projekttag 9, 20.10.2026

**Auftrag:** Die nach Eintrag 34 noch offene Prüfung der aktuellen Web-Oberfläche durchführen.

**Entscheidung:** Die Prüfung erfolgt reproduzierbar am exportierten Browser-Build in einem isolierten lokalen Edge-Profil. Geprüft werden die konkret offenen Bedienwege und nicht nur das erfolgreiche Laden der Seite. Screenshots werden erst nach einem bestandenen Interaktionslauf als Nachweis verwendet.

**Begruendung:** Der zuvor erfolgreiche Browserstart belegte weder Darstellung noch Bedienbarkeit. Modulfilter, aufklappbare Einstellungen, Scrollrücksetzung und der neue Ramadan-Screen benötigten deshalb eine eigene Zustands- und Layoutprüfung. Das isolierte Profil berührt keine persönlichen Browserdaten.

**Umsetzung:** `scripts/verify-design-ui.mjs` wurde als eigener CDP-Prüflauf ergänzt. Er bedient alle Modulfilter, kontrolliert die Gruppen für Prototypen und vorbereitete Konzepte, öffnet und schliesst die beiden Einstellungsabschnitte unabhängig, misst die Scrollrücksetzung bei Tab- und Modulwechseln und prüft im Ramadan-Modul gültige sowie ungültige Eingaben, Erhalt des letzten gültigen Plans, Tagesnavigation, Heute und die Datumsgrenzen. Vier aktuelle Screenshots wurden unter `nachweise/` gespeichert. Ein kurzer lesender Prüfagent lieferte dafür die vorhandenen Labels, Risiken und offenen Nachweise; Integration und visuelle Beurteilung erfolgten durch den Hauptagenten.

**Pruefung:** Der Interaktionslauf bestand mit sieben Ergebnisgruppen. Bei 390 x 844 und 1280 x 900 wurde kein horizontaler App-Überlauf gemessen. Die Bilder der mobilen Modulübersicht, des geöffneten nativen Einstellungsabschnitts, der Ramadan-Orientierungszeiten und der Desktop-Modulübersicht wurden visuell kontrolliert; Texte, Karten, Buttons und untere Navigation blieben lesbar. Ein zunächst zu strenger DOM-Nachweis für `aria-expanded="false"` wurde auf die tatsächlich von React Native Web ausgegebenen Öffnen-/Schliessen-Labels und die Inhaltsichtbarkeit korrigiert. Abschliessend bestanden `npm.cmd run check` mit 104/104 Tests und `npm.cmd run build:web` erneut.

**Offene Punkte:** Die Browserprüfung ersetzt keinen echten iPhone-Test. Safe Areas, dynamische iOS-Systemschrift und vollständige Tastaturnavigation bleiben offen. Der fachliche Abgleich der Gebets- und Ramadan-Zeiten ist weiterhin keine technische Layoutaufgabe und noch nicht freigegeben.

**Naechster Schritt:** Als nächsten lokal unabhängigen Produktblock persönliche Ramadan-Tagesziele mit ausdrücklicher lokaler Datenhaltung und ohne Frömmigkeitsbewertung konzipieren; alternativ bei verfügbarer Apple-Umgebung den dokumentierten SalahLock-Gerätepfad verifizieren.

### Eintrag 36 – Freiwillige lokale Ramadan-Tagesziele

**Projekttag und Datum:** Projekttag 9, 20.10.2026

**Auftrag:** Den nach der erfolgreichen UI-Prüfung vorgeschlagenen nächsten Ramadan-Block umsetzen.

**Entscheidung:** Die Tagesziele sind eine freiwillige private Planungshilfe und kein religiöser Leistungsnachweis. Fünf neutrale Vorschläge und höchstens ein eigener Kurztext können pro gewähltem Tag offen oder erledigt sein. Es gibt keinen Score, keine Streak, keine Monatszugehörigkeitsbehauptung und keine automatische Erinnerung. Gespeichert werden höchstens 30 Kalendertage ohne Einzelzeitpunkte oder Verlauf.

**Begruendung:** Eine kleine lokale Checkliste erweitert den Tagesplan sinnvoll, ohne sensible religiöse Gewohnheitsprofile, Cloud-Abhängigkeit oder Gamification von Frömmigkeit einzuführen. Die Begrenzung und die direkte Gesamtlöschung reduzieren die gespeicherte Datenmenge. Erinnerungen werden getrennt betrachtet, weil sie zusätzliche Berechtigungs- und Profilrisiken erzeugen.

**Umsetzung:** Neue Ramadan-Zieltypen, ein neutraler Katalog, eine pure Engine und ein versioniertes AsyncStorage-Repository trennen Fachlogik und Speicherung. Ein eigener Application-Hook lädt, validiert und bestätigt Änderungen erst nach erfolgreichem Schreiben; korrupte Daten werden nicht überschrieben. Die Ramadan-Ansicht bietet Preset-Auswahl, einen auf 80 Zeichen begrenzten eigenen Text, offen/erledigt, Fehleranzeigen und eine zweistufige Gesamtlöschung. Datenschutzhinweise nennen 30 Tage, fehlende Uhrzeiten, fehlende Cloud und Analytics. Konzept, Roadmap, Architektur, README, Browserprüfskript und Verifikationsnachweis wurden aktualisiert. Ein Implementierungsagent bearbeitete ausschließlich Engine, Typen, Repository und Tests; Integration, UI, Review, Browserprüfung und Dokumentation erfolgten durch den Hauptagenten.

**Pruefung:** Sieben neue Tests decken Setzen, Umschalten, Statusbewahrung, Entfernung leerer Tage, ungültige Ziele, Datums- und Textgrenzen, 30-Tage-Pruning und den strikten Codec ab. Zusammen mit den vorhandenen Ramadan-Tests bestanden 12/12. Der vollständige Lauf bestand mit TypeScript und 111/111 Tests; der Web-Export umfasste 273 Module. `scripts/verify-design-ui.mjs` bestätigte Preset-Auswahl, Erledigt-Status, eigenes Ziel, Persistenz nach Reload, zweistufige Löschung und fehlenden horizontalen Überlauf bei 390 x 844 sowie 1280 x 900. `nachweise/ramadan-goals-mobile.png` wurde visuell geprüft; Texte, Eingabe, Ziele und Navigation blieben lesbar. Das Trinkziel nennt nach dem Review ausdrücklich den Zeitraum zwischen Iftar und Fajr.

**Offene Punkte:** Ein echter iPhone-Test mit Safe Areas und dynamischer Systemschrift fehlt. Eine fachlich abgestimmte Monatsquelle und der Abgleich der Orientierungszeiten mit Schweizer Moscheekalendern bleiben offen. Lokale Erinnerungen sind absichtlich nicht umgesetzt und benötigen vorab eine eigene Datenschutz- und Berechtigungsentscheidung.

**Naechster Schritt:** Die verbleibenden Schweizer Inhaltsgrenzen priorisieren: entweder ein belastbares Verfahren für bestätigte Ramadan-Monatsdaten entwerfen oder die vorhandenen Mosque/Jumuah-Entwürfe mit weiteren Primärquellen und redaktionellem Review erweitern. Native SalahLock-Aktivierung bleibt weiterhin an Mac-, Signing- und iPhone-Verifikation gebunden.

### Eintrag 37 – iPhone-Webnachweis und Schweizer Moschee-Pilotverzeichnis

**Projekttag und Datum:** Projekttag 9, 20.10.2026

**Auftrag:** Nach der erfolgreichen iPhone-Vorschau selbstständig mit dem nächsten sinnvollen Projektblock fortfahren.

**Entscheidung:** Die Nutzerrückmeldung wird als iPhone-Webnachweis dokumentiert, aber nicht als nativer Build- oder Safe-Area-Nachweis ausgegeben. Danach wird das lokale Mosque/Jumuah-Verzeichnis auf sechs quellenbelegte Adressentwürfe aus sechs Kantonen erweitert. Alle neuen Einträge bleiben `draft`; Sprachen und Jumuah-Zeiten bleiben leer, auch wenn einzelne Webseiten solche Angaben nennen.

**Begruendung:** Die iPhone-Anzeige bestätigt die praktische Erreichbarkeit der Web-Vorschau. Für native Benachrichtigungen oder SalahLock reicht sie nicht. Das Moschee-Verzeichnis ist der nächste lokal unabhängige Schweizer Produktblock aus der Roadmap und lässt sich mit offiziellen Adressquellen verbessern, ohne ungeprüfte religiöse Zeitangaben zu veröffentlichen.

**Umsetzung:** Offizielle Seiten der Islamischen Kulturstiftung Basel, des Islamischen Zentrums Zürich in Glattbrugg, des Complexe Culturel Musulman de Lausanne in Prilly und der Moschee Barmherzigkeit in Luzern wurden am 20.10.2026 geprüft. `directory.ts` enthält nun sechs eindeutige Entwürfe in BE, BS, GE, LU, VD und ZH. Tests sichern genaue Anzahl, Kantonsabdeckung, leere unbestätigte Felder und die Suche über Lausanne/Prilly sowie Zürich/Glattbrugg. Die Moschee-Ansicht nennt dynamisch sechs Einträge in sechs Orten; Browserprüfskript, Konzept, Roadmap, README und Verifikationsnachweis wurden angepasst. Ein lesender Agent priorisierte den Produktblock; ein Implementierungsagent bearbeitete Verzeichnis, Tests und Konzept. Integration, Quellenprüfung, UI, Gesamtprüfung und Dokumentation erfolgten durch den Hauptagenten.

**Pruefung:** Der Moschee-Einzellauf bestand mit 10/10 Tests. `npm.cmd run check` bestand mit TypeScript und 112/112 Tests. `npm.cmd run build:web` exportierte 272 Module. `scripts/verify-mosques-ui.mjs` bestand mit acht Ergebnisgruppen für Suche, Kantonsfilter, Leerzustände, Favoriten-Persistenz und -Entfernung, Speicherfehler, Erhalt korrupter Daten sowie Mobil-/Desktop-Layout. Die vier aktualisierten Screenshots wurden visuell geprüft; bei 390 x 844 und 1280 x 900 blieb die Ansicht ohne gemessenen horizontalen Überlauf. Testserver, isolierter Edge und dessen temporäres Profil wurden anschließend entfernt.

**Offene Punkte:** Die Einrichtungen haben die Einträge noch nicht redaktionell bestätigt. Aktuelle, datierte Jumuah-Zeiten und Predigtsprachen fehlen bewusst. Der Nutzer bestätigte die allgemeine Web-Vorschau auf dem iPhone, aber Kartenaufruf, lokale Favoriten, Safe Areas, dynamische Systemschrift, native Benachrichtigungen und SalahLock wurden auf dem Gerät nicht einzeln nachgewiesen.

**Naechster Schritt:** Für das Pilotverzeichnis einen redaktionellen Verantwortlichen und Wiederprüfungsrhythmus festlegen oder als nächsten rein lokalen Funktionsblock Kategorien und Lesezeichen der Knowledge-Bibliothek umsetzen. Native SalahLock-Arbeit bleibt an Mac, Apple-Signing, Entitlements und einen echten Development Build gebunden.

### Eintrag 38 – Ruhiger iOS-inspirierter Designpass

**Projekttag und Datum:** Projekttag 9, 20.10.2026

**Auftrag:** Den stellenweise robust und KI-generiert wirkenden Entwurf deutlich verfeinern und ihm einen etwas Apple-/iOS-ähnlichen Look geben.

**Entscheidung:** Die dunkle UmmahOS-Markenwelt bleibt erhalten, wird aber visuell beruhigt. Der Designpass orientiert sich an iOS-Hierarchie, Systemtypografie, feinen Trennlinien, wenigen dominanten Flächen und mindestens 44 Punkte hohen Zielen, ohne Apple-Markenelemente oder eine konkrete App zu kopieren. Fachliche, Sicherheits- und Prototyp-Hinweise bleiben unverändert ehrlich.

**Begruendung:** Der bisherige Aufbau kombinierte viele grosse Karten, Rahmen, Pillen-Buttons, Grossbuchstaben und Status-Badges. Dadurch wirkte die App eher wie ein generiertes Dashboard als wie eine fokussierte mobile Anwendung. Eine reine Farbänderung hätte dieses Strukturproblem nicht gelöst.

**Umsetzung:** Theme, Card, Button, SettingsSection und AppShell wurden auf ruhigere fast rahmenlose Flächen, feinere Typografie, leichtere Eingaben und Buttons, dezente Hero-Schatten und eine kompaktere Bottom-Navigation umgestellt. Der Button unterstützt kompakte, weiterhin 44 Punkte hohe Filter. Die Modulübersicht nutzt diese Filter, kleinere Aktionen und Chevrons. Im Dashboard wurde die dekorative Bogen-/Sonnenillustration entfernt, sodass Gebetsname und Uhrzeit den klaren Schwerpunkt bilden. Vergleichsexport, Designkonzept, Screenshotlauf und Verifikationsnachweis wurden aktualisiert. Ein lesender Agent lieferte den dateibezogenen UI-Audit; ein Implementierungsagent bearbeitete das gemeinsame Designsystem. Integration, Dashboard, Module, Tests und visuelle Beurteilung erfolgten durch den Hauptagenten.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 112/112 Tests. `npm.cmd run build:web` exportierte 273 Module. Der erste vollständige Browserlauf bestand; ein zweiter Lauf hing nach Wiederverwendung des isolierten Profils und wurde beendet. Mit einem frischen isolierten Profil bestand der abschliessende Lauf erneut mit allen acht Ergebnisgruppen und ohne horizontalen Überlauf bei 390 x 844 sowie 1280 x 900. Die aktuellen Dashboard-, Modul- und Einstellungsbilder wurden visuell geprüft. Testserver, Edge-Prozesse und temporäre Profile wurden anschliessend entfernt.

**Offene Punkte:** Grosse iOS-Systemschrift, VoiceOver, Tastaturfokus und Safe Areas brauchen weiterhin einen gezielten Test auf dem echten iPhone. Lange Inhaltsmodule besitzen naturgemäss weiterhin Karten; weitere strukturelle Vereinfachungen sollten anhand des Nutzerfeedbacks erfolgen statt alle Ansichten gleichzeitig umzubauen.

**Naechster Schritt:** Nutzerfeedback zum neuen Dashboard, zur Modulübersicht und zu den Einstellungen einholen. Danach gezielt den am schwersten wirkenden Einzelscreen weiter vereinfachen oder mit dem nächsten Produktblock fortfahren.

### Eintrag 39 – Projektordner bereinigt

**Projekttag und Datum:** Projekttag 9, 20.10.2026

**Auftrag:** Den Projektordner übersichtlicher und kompakter machen, ohne wichtige Projektinhalte zu verlieren.

**Entscheidung:** Ausschliesslich reproduzierbare Entwicklungsaltlasten und nachweislich unreferenzierte Dateien werden entfernt. Quellcode, `node_modules`, der aktuelle Web-Export, das pausierte AI-Archiv, KIP-Unterlagen, verwendete Screenshots und der funktionsfähige Vorher-/Nachher-Vergleich bleiben erhalten.

**Begruendung:** Der sichtbare Umfang stammte überwiegend nicht aus dem eigentlichen Projekt: Vier alte isolierte Edge-Profile und ein projektlokaler npm-Cache belegten zusammen rund 746 MB. Ein Zusammenlegen der fachlich getrennten Quellordner würde dagegen die Architektur verschlechtern und kaum Speicher sparen.

**Umsetzung:** Nach einer lesenden Bestands- und Grössenprüfung wurden vier unbenutzte `.visual-edge-cdp-*`-Profile, `.npm-cache`, `.expo`, die ungenutzte `.venv`, ein nicht referenzierter alter Headless-Screenshot und drei nicht mehr von der Designvergleichsseite geladene JavaScript-Bundles entfernt. Vor dem Löschen wurde bestätigt, dass kein passender Edge-, Expo- oder Metro-Prozess läuft und dass alle Ziele innerhalb des Projektordners liegen. Die README erklärt nun kompakt, welche lokalen Entwicklungsordner reproduzierbar sind. `dist` und `node_modules` bleiben bewusst vorhanden, damit Vorschau und Entwicklung direkt weiterlaufen. Ein lesender Agent prüfte Nutzung, Grössen und Referenzen; Auswahl, Löschung und Abschlussprüfung erfolgten durch den Hauptagenten.

**Pruefung:** Elf gezielte Altlasten wurden entfernt. Der belegte Umfang sank um rund 759 MB; ausser `node_modules` verbleiben nur kleine Projektbereiche. Der Designvergleich enthält im Nachher-Export nur noch das von dessen `index.html` referenzierte Bundle. Anschliessend bestand `npm.cmd run check` erneut mit TypeScript und 112/112 Tests.

**Offene Punkte:** `node_modules` bleibt mit rund 288 MB der grösste Ordner, ist aber für die direkte Weiterarbeit erforderlich und über `npm ci` reproduzierbar. `dist` ist ebenfalls reproduzierbar, wird jedoch für die aktuelle Web-Vorschau und Browserprüfungen behalten. Historische Protokolle zur früher erstellten `.venv` bleiben unverändert; dieser Eintrag dokumentiert ihre spätere Entfernung.

**Naechster Schritt:** Die kompakte Struktur beibehalten und temporäre Browserprofile nach künftigen UI-Prüfungen immer direkt entfernen. Fachordner erst bei echter inhaltlicher Notwendigkeit umstrukturieren.

### Eintrag 40 – Knowledge-Kategorien und lokale Lesezeichen

**Projekttag und Datum:** Projekttag 10, 21.10.2026

**Auftrag:** Mit dem nächsten dokumentierten Produktblock fortfahren.

**Entscheidung:** Die vorhandene Quellenbibliothek erhält Kategorien und lokale Lesezeichen mit versioniertem Speicherformat.

**Begruendung:** Dieser lokale Funktionsblock ist ohne zusätzliche redaktionelle Freigaben umsetzbar und war als nächster Schritt dokumentiert.

**Umsetzung:** Ein Umsetzungsagent ergänzte Knowledge-Typen, Metadaten, pure Suche/Filter, Repository, Application-Hook, UI und Tests. Der Hauptagent kontrollierte die zentralen Dateien und wiederholte Gesamtcheck und Export. Die drei vorhandenen Quran-Verweise bleiben mit ausstehendem Fachreview gekennzeichnet. Korrupte Daten sperren Änderungen, statt still überschrieben zu werden. Dieser Eintrag holt den beim unterbrochenen Browserprüfversuch noch offenen Dokumentationsabschluss nach.

**Pruefung:** Vier Knowledge-Tests und der Gesamtcheck mit TypeScript und 116/116 Tests bestanden. Der damalige Web-Export umfasste 276 Module. Die Browseranbindung war nicht verfügbar; der anschliessende Startversuch für einen isolierten Browser wurde abgebrochen. Kein visueller Erfolg wird behauptet.

**Offene Punkte:** Interaktive Filter-/Persistenzprüfung, Schreibfehlerverhalten im UI und iPhone-Nachweis bleiben offen. Fachreview und redaktionelle Guides fehlen weiterhin.

**Naechster Schritt:** Den anschliessenden Nutzerauftrag zur optischen Verfeinerung und Animation umsetzen.

### Eintrag 41 – Gemeinsame Designverfeinerung und dezente Animationen

**Projekttag und Datum:** Projekttag 10, 21.10.2026

**Auftrag:** Alles optisch schöner gestalten und einige Animationen ergänzen.

**Entscheidung:** Gemeinsame Emerald-/Sage-Gestaltung, feinere Oberflächen und Typohierarchie mit kurzen Übergängen für Navigation, Karten, Buttons und Einstellungsinhalte verbinden. Bewegung folgt der Systemeinstellung.

**Begruendung:** Zentrale Komponenten verbreiten das Erscheinungsbild in alle aktiven Module. Kurze Bewegungen unterstützen Interaktionen, ohne dauernde Ablenkung zu erzeugen.

**Umsetzung:** Ein Umsetzungsagent bearbeitete Theme, Dashboard-Hero und Modulübersicht. Der Hauptagent ergänzte MotionProvider/MotionView, animierte Buttons mit Fokusmarkierung, Karten, Tabinhalte, Modulkacheln und aufklappbare Einstellungen. Die zentrale Preference-Abfrage startet still, behandelt Laufzeitänderungen und räumt Listener/Animationen auf. Die Eintrittsanimation dauert 240 ms; das Button-Feedback 90/170 ms. Es wurden keine neuen Abhängigkeiten installiert. Designkonzept und Verifikationsnachweis wurden aktualisiert.

**Pruefung:** Der abschliessende Gesamtcheck bestand mit TypeScript und 116/116 Tests. Der Web-Export gelang. Bei der Codeprüfung wurden kompakte Touchziele auf mindestens 44 Punkte gehalten und Animationen von der laufenden Uhr entkoppelt. Die Computer-Use-Sichtprüfung wurde vom Sicherheitsmechanismus wegen nicht zuverlässig bestimmbarer Browseradresse gestoppt; danach erfolgten keine weiteren UI-Aktionen.

**Offene Punkte:** Der aktuelle visuelle Browser-/iPhone-Nachweis, kleine Breiten, grosse Systemschrift, Tastaturfokus und die interaktive Prüfung von „Bewegung reduzieren“ stehen aus. Frühere Screenshots gelten nicht für diese Änderung.

**Naechster Schritt:** Die aktualisierte App bei 320/390 Pixeln und auf dem iPhone ansehen; Übergänge und Bewegungsreduktion interaktiv prüfen und danach gezielt verfeinern.

### Eintrag 42 – Fokus, Gebetsübersicht und Fehlerwiederholung verfeinert

**Projekttag und Datum:** Projekttag 10, 21.10.2026

**Auftrag:** Weitere optische und funktionale Verbesserungen umsetzen und die Kernfunktionen verfeinern.

**Entscheidung:** Fokus erhält direkte Dauerwahl und flüchtiges Abschlussfeedback. Fehler der aktuellen Lernrunde können in einem eigenen Modus ohne XP geübt werden. Das Dashboard verkürzt Wege zu Fokus und Einstellungen. Keine zusätzliche Integration und kein neues Speicherformat sind erforderlich.

**Begruendung:** Die Fokusdauer war nur über Einstellungen erreichbar, das Sitzungsende hatte keine eigene Rückmeldung und falsche Quizantworten liessen sich nur durch vollständige Runden wiederholen. Vergangene Gebetszeiten dürfen keine verrichteten Gebete suggerieren.

**Umsetzung:** Ein lesender Prüfagent identifizierte Bedienlücken; zwei Umsetzungsagenten bearbeiteten getrennt Fokusansicht und Lernwiederholung. Integration und Abschlussprüfung erfolgten durch den Hauptagenten. Fokus bietet 5/15/25/45-Minuten-Presets, Start-/Endzeit, zugänglichen Fortschritt, Start-Hinderungsgründe, Ergebnisfeedback, zweistufige Statistiklöschung und aufklappbare Auswahl-/Native-Details. Die pure Abschlussfunktion begrenzt verspätete Ticks auf die Deadline und negative Zeit nach Uhr-Rückstellung auf null. Das Dashboard ergänzt Heute/Morgen nach Schweizer Kalender und direkte Wege zu Fokus, Ort/Methode und Erinnerungen. Lernpfade merken falsche Fragen nur für die laufende Runde und üben sie lokal bis zur korrekten Antwort, ohne XP, perfekte Runden, Serie oder gespeicherten Fortschritt zu verändern. Antwort- und Weiter-Schritte sind gegen Mehrfachtaps geschützt. Quellenhinweise unterscheiden den Übungsmodus. Konzepte, Entscheidungsprotokoll und Verifikationsnachweis sind aktualisiert.

**Pruefung:** `npm.cmd run check` bestand abschliessend mit TypeScript und 123/123 Tests. Sieben neue Tests prüfen Fokusabschluss, Uhr-Rückstellung, Schweizer Kalendergrenzen inklusive Sommerzeit/Jahreswechsel sowie Auswahl, Antwortauswertung und unveränderte Eingaben der Fehlerwiederholung. `npm.cmd run build:web` exportierte erfolgreich 355 Module nach `dist`. Die Browserinventur war leer; der integrierte Browser meldete `Browser is not available: iab`. Kein aktueller visueller oder interaktiver UI-Erfolg wird behauptet. Git-Prüfungen waren nicht verfügbar, weil der Projektordner kein erkanntes Git-Repository ist.

**Offene Punkte:** 320-/390-Pixel-Layout, Screenreader, grosse Systemschrift, Preset-Persistenz, Löschbestätigung und vollständige Quiz-/Übungsbedienung müssen im Browser beziehungsweise auf iPhone nachgeprüft werden. Echte native Sperrfähigkeit und religiöses Inhaltsreview bleiben offen.

**Naechster Schritt:** Den aktuellen Web-Export auf dem iPhone ansehen und Fokusstart/-ende, Pause, Fehlerwiederholung sowie Dashboard-Navigation gezielt bedienen; bei verfügbarer Browseroberfläche den Interaktionsnachweis nachholen.

### Eintrag 43 – Lernfortschritt und Fokusstatistik gegen Speicherfehler abgesichert

**Projekttag und Datum:** Projekttag 10, 21.10.2026

**Auftrag:** Die optischen und funktionalen Verfeinerungen der Kernfunktionen fortsetzen.

**Entscheidung:** Die Zuverlässigkeit der lokalen Lern- und Fokusdaten verbessern. Beschädigte Daten bleiben erhalten; Erfolg wird erst nach bestätigter Speicherung angezeigt. Bestehende Speicherschlüssel und gültige Versionen bleiben kompatibel.

**Begruendung:** Das bisherige Lernen behandelte ungültige oder übergrosse Daten teilweise still wie einen leeren Stand und zeigte XP vor dem Schreibabschluss. Die Fokusstatistik wurde vor erfolgreicher Löschung geleert und konnte nach Ladefehlern ebenfalls überschrieben werden. Diese Fehlerfälle betreffen den tatsächlichen Nutzen der Kernfunktionen.

**Umsetzung:** Ein Umsetzungsagent übernahm Lernrepository, Transaktions-Store, Hook, Quiz-UI und Tests; der Hauptagent implementierte unabhängig Fokus-Store, Repository, Integration und Oberfläche und prüfte die Gesamtlösung. Antworten, XP, Serie und perfekte Runden werden nach erfolgreichem Schreiben gemeinsam übernommen. Bei Fehlern bleibt die Frage offen und kann erneut beantwortet werden. Ladefehler bieten Retry statt stiller Rücksetzung. Unmögliche Tage, doppelte Antwortschlüssel und fremde Envelope-Felder werden abgelehnt; gültige IDs ausgelaufener Fragen bleiben lesbar. Fokusabschlüsse erscheinen erst nach Speicherung in den Summen und bleiben bei Schreibfehlern ohne App-Auswahl flüchtig zum erneuten Speichern erhalten. Löschfehler erhalten Anzeige und Bestätigung. Neue Demo-Starts warten bis zur Klärung der Statistik; die übrige App bleibt bedienbar. Speicherzustände, Fehler und Löschbestätigung sind sichtbar und zugänglich beschriftet. Konzepte, Entscheidungsprotokoll und Verständnisfragen sind aktualisiert.

**Pruefung:** Der abschliessende Hauptlauf `npm.cmd run check` bestand mit TypeScript und 135/135 Tests. Zwölf neue Tests decken Migration, beschädigte/ungültige Daten, Retry, Doppelklicks, bestätigte Zustandsübernahme und die Reihenfolge von Fokus-Speichern/Löschen ab. `npm.cmd run build:web` exportierte erfolgreich 358 Module nach `dist`. Es wurde kein neuer Browser-/iPhone-Sichtnachweis durchgeführt; die zuletzt fehlende Browseroberfläche wurde in diesem Block nicht erneut gestartet.

**Offene Punkte:** Speicherfehler und ihre Hinweise müssen zusätzlich im Browser beziehungsweise auf iPhone bedient werden. Ein ungespeicherter Fokusabschluss bleibt nur bis zum Schliessen der App erhalten; die UI nennt diese Grenze. Beschädigte Daten werden absichtlich weder automatisch repariert noch gelöscht. Native Sperrfähigkeit und fachlicher Inhaltsreview sind weiterhin offen.

**Naechster Schritt:** Den aktuellen Export mit Fokusabschluss, Speicher-Retry, Löschbestätigung und Lernantworten auf dem iPhone prüfen. Danach gezielt die Navigation zu einer fortsetzbaren Lernrunde und die Orientierung innerhalb langer Module verbessern.

### Eintrag 44 – Eigener Charakter, zwölf Level und freischaltbare Garderobe

**Projekttag und Datum:** Projekttag 10, 21.10.2026

**Auftrag:** Das Gamification-/Spielsystem ausbauen, damit Leveln mehr Spass macht; eigener Charakter und mit höheren Leveln freischaltbare Gegenstände.

**Entscheidung:** Ein benennbarer Fantasiecharakter mit zwölf aus bestehenden Lern-XP berechneten Leveln ersetzt das einfache Lernlicht in der aktiven Oberfläche. 18 Katalogeinträge bilden drei Formen, fünf Farben, sechs Accessoire-Optionen und vier Welten. Jede neue Stufe eröffnet eine Belohnung; der erste Schal ist bei 20 XP erreichbar. Nur Name und angelegte kosmetische IDs werden zusätzlich lokal gespeichert.

**Begruendung:** Persönliche Gestaltung, früh erreichbare Extras und konkrete Belohnungsmeldungen geben dem Lernfortschritt eine sichtbare Bedeutung. Bestehende XP bleiben erhalten. Das Spielsystem verändert keine fachlichen Antworten, religiöse Bewertung, Praxisdaten oder native Fähigkeiten. Die alte Lernlicht-Implementierung bleibt als Vorgängerdatei erhalten, wird aber nicht mehr aktiv gerendert.

**Umsetzung:** Zwei Agenten bearbeiteten getrennt Level-/Katalog-/Speicherregeln und Charakter-/Garderoben-UI; der Hauptagent integrierte App-Shell, Lernmodul, Navigation, Meilensteine und Levelmeldungen. Formen, Farben, Accessoires und Szenen werden mit React-Native-Views gezeichnet. „Dein Charakter“ bietet Namen, Garderobentabs, sichtbare Levelgrenzen, grosse und kompakte Vorschau sowie bewusstes Anlegen nach Speichererfolg. Gesperrte Gegenstände sind nur vorschauweise nutzbar. Der getrennte, strikt validierte Companion-v1-Speicher schützt ungültige Rohdaten vor Überschreiben und sperrt parallele Schreibaktionen. Quizfeedback und eine schliessbare App-Meldung feiern nur neu bestätigte XP-Level; alte XP werden beim Laden nicht erneut gefeiert. Vorhandene Achievements erscheinen als Meilensteine mit Abzeichen und Fortschrittsbalken. Neue Einblendungen verwenden die zentrale Bewegungsreduktion. Konzepte, Roadmap, Architektur, README, Entscheidungen und Verständnisfragen wurden aktualisiert.

**Pruefung:** Der abschliessende Hauptlauf `npm.cmd run check` bestand mit TypeScript und 146/146 Tests. Elf neue Tests prüfen Level-/Freischaltgrenzen, Slots, Namen, Codec, Repository und Speicherfehler; ein Integrationstest bestätigt Freischaltung erst nach erfolgreichem Lernspeichern. `npm.cmd run build:web` exportierte 365 Module erfolgreich nach `dist`. Die Browserinventur lieferte keine Apps oder Browser. Daher kein aktueller visueller oder interaktiver Nachweis und keine neuen Screenshots. Kein neues Paket und keine Änderung bestehender XP-Vergabe oder nativer Sperrregeln.

**Offene Punkte:** Charakter, Accessoire-Positionen, 320-/390-Pixel-Layout, grosse Schrift, VoiceOver, Namenseingabe, Vorschau/Anlegen, Persistenz und Levelmeldungen auf dem iPhone prüfen. Bewegungsreduktion interaktiv nachweisen. Die technische Speicherung ersetzt weder Inhaltsreview noch einen Gerätecheck.

**Naechster Schritt:** „Module → Dein Charakter“ auf dem iPhone ausprobieren, einen eigenen Namen und eine Startfarbe anlegen und über zwei richtige neue Antworten die erste Freischaltung prüfen. Danach die gewünschten Charakterformen und nächste spielerische Erweiterungen anhand des Nutzerfeedbacks verfeinern.

### Eintrag 45 – Tagesmissionen und interaktive Level-Reise

**Projekttag und Datum:** Projekttag 10, 21.10.2026

**Auftrag:** Das Spielsystem weiter verbessern und zusätzliche sinnvolle Erweiterungen umsetzen.

**Entscheidung:** Drei Tagesmissionen aus bereits bestätigten Lernantworten und eine aufklappbare Reise durch alle zwölf Charakterlevel ergänzen. Es entstehen keine zusätzlichen XP, Speicherformate oder religiösen Bewertungen.

**Begruendung:** Kleine Ziele machen den nächsten Lernschritt greifbar; sichtbare kommende Looks stärken die persönliche Motivation. Auch eine falsche Erstantwort zählt als Lernversuch. Kompakte, aufklappbare Bereiche halten die Garderobe erreichbar.

**Umsetzung:** Ein lesender Agent prüfte die vorhandenen Lernregeln. Zwei Umsetzungsagenten bearbeiteten unabhängig Missions-Engine samt Tests sowie Level-Reise samt Studio-Anbindung. Der Hauptagent integrierte Missionskarten und den bestehenden App-Zeitgeber in die Modulansicht, ergänzte kompakte Zustände, prüfte die Änderungen und erweiterte die Tageswechseltests. Die Missionen zählen heutige Challenge, drei verschiedene Fragen und zwei Kategorien aus bekannten, deduplizierten Antwortschlüsseln. Kleine oder leere Fragekataloge werden berücksichtigt. Level-Looks sind aus der Reise anwählbar; die Vorschau erscheint direkt in der ausgewählten Zeile und im passenden Garderobentab. „Vorschau beenden“ stellt den angelegten Look dar. Konzept, Entscheidungen und Verständnis-/Prüfungsnachweise wurden aktualisiert.

**Pruefung:** `npm.cmd run check` bestand abschliessend mit TypeScript und 156/156 Tests. Zehn neue Tests prüfen Missionen, falsche Erstversuche, Wiederholungen, unbekannte/alte IDs, kleinere/leere Kataloge, unveränderte Eingaben, Schweizer Mitternacht inklusive Sommerzeit und die doppelte Herbststunde sowie fehlgeschlagenes Lernspeichern mit Retry. `npm.cmd run build:web` exportierte erfolgreich 367 Module. Der Hauptagent prüfte Vorschau, gesperrtes Anlegen, kompakte Ansichten und Ladezustände im Code. Kein neuer visueller oder interaktiver Browser-/iPhone-Nachweis wurde durchgeführt.

**Offene Punkte:** Missionsnavigation, Tageswechsel in der laufenden App, kleine Breiten, grosse Systemschrift, VoiceOver und die Vorschau innerhalb der ausgeklappten Reise auf dem iPhone prüfen. Native Sperrfähigkeit und fachliches Inhaltsreview bleiben offen.

**Naechster Schritt:** Unter „Dein Charakter“ die Tagesmissionen öffnen, eine Mission bearbeiten und kommende Looks in der Level-Reise ausprobieren; danach anhand des Gerätefeedbacks die Bedienung weiter verfeinern.

### Eintrag 46 – Expo SDK 58 und React Native 0.88

**Projekttag und Datum:** Projekttag 11, 22.10.2026

**Auftrag:** Mit den Upgrades des Projekts fortfahren.

**Entscheidung:** Den dokumentierten offiziellen Upgrade-Pfad von Expo SDK 57 auf SDK 58 ausführen und alle direkten Expo-/React-Native-Pakete gemeinsam ausrichten. Keine erzwungenen Audit-Downgrades oder unkontrollierten Overrides verwenden.

**Begruendung:** Expo SDK 58 ist der aktuelle stabile SDK-Pfad und bündelt React Native 0.88. Ein abgestimmtes Upgrade reduziert Versionsdrift und sieben bisherige moderate Audit-Meldungen, ohne die App über inkompatible Sicherheitsfixes auf alte Frameworkstände zurückzusetzen.

**Umsetzung:** Expo wurde auf 58.0.17, React Native auf 0.88.0 und React/React DOM auf 19.3.0 aktualisiert. `expo install --fix` richtete Metro Runtime, Notifications, Status Bar, Safe Area Context und React-Typen aus; der Status-Bar-Config-Plugin-Eintrag wurde automatisch ergänzt. Die strikte React-Native-TypeScript-API erforderte in `AppShell` den offiziellen `ScrollViewInstance`-Typ. Das lokale SalahLock-Podspec verwendet nun das zu ExpoModulesCore passende iOS-Mindestziel 16.4. README, Sicherheitsbericht und Verifikationsnachweis wurden aktualisiert. Ein Umsetzungsagent wurde nach einer ohne Änderungen hängen gebliebenen Vorprüfung gestoppt; Installation, Migration, Prüfung und Dokumentation übernahm danach der Hauptagent.

**Pruefung:** `npx expo-doctor` bestand 20 von 20 Prüfungen. `npm.cmd run check` bestand mit TypeScript und 156/156 Tests. `npm.cmd run build:web` exportierte erfolgreich nach `dist`. Der aktuelle `npm audit` enthält 15 high, 0 moderate und 0 critical Findings; die frühere `uuid`-Meldung und sieben moderate Meldungen sind entfallen. Der angebotene Force-Fix würde inkompatibel auf Expo 44 beziehungsweise React Native 0.72 wechseln und wurde nicht ausgeführt.

**Offene Punkte:** Swift, CocoaPods, Xcode, iOS-27-Szenenlebenszyklus im generierten nativen Projekt, Signing und echter iPhone-Build sind unter Windows nicht verifiziert. Der Audit bleibt wegen transitiver `braces`-/Metro- und `node-forge`-/Code-Signing-Pfade nicht sauber. Expo Go für SDK 58 ist laut Release-Hinweis noch nicht zwingend in allen Stores verfügbar; ein Development Build bleibt für das lokale Swift-Modul erforderlich.

**Naechster Schritt:** Auf einer Mac-/Xcode-Umgebung einen frischen SDK-58-Development-Build erzeugen, CocoaPods und den generierten Szenenlebenszyklus prüfen und danach Notifications sowie den vorbereiteten SalahLock-Auswahlpfad auf einem signierten iPhone verifizieren. Lokal kann parallel der offene 320-/390-Pixel- und Missions-/Level-Reise-Browsercheck fortgesetzt werden.

### Eintrag 47 – Mobile UX-Polish für Einstellungen, Module und Charakter

**Projekttag und Datum:** Projekttag 11, 22.10.2026

**Auftrag:** An der App weiterarbeiten, sinnvolle Dinge optimieren und die Oberfläche verschönern.

**Entscheidung:** Den offenen mobilen Qualitätsblock abschliessen, statt ein neues Fachmodul zu beginnen. Einstellungen, geplante Module und das Charakter-Studio werden gezielt vereinfacht; Sicherheits- und Reviewgrenzen bleiben sichtbar.

**Begruendung:** Diese drei Stellen waren die dichtesten beziehungsweise am wenigsten klar getrennten Oberflächen. Das Charakter- und Missionssystem war zudem seit seiner Einführung noch nicht bei 320/390 Pixeln visuell nachgewiesen.

**Umsetzung:** Ein lesender Agent ermittelte den nächsten zusammenhängenden Scope; ein Umsetzungsagent bearbeitete die drei UI-Dateien. Der Hauptagent prüfte und verfeinerte die Integration. In den Einstellungen entfällt die doppelte Zustellstatus-Ausgabe; native Berechtigung, Auswahl und Sperrfähigkeit stehen in getrennten Statusfeldern. Geplante Modulkarten tragen „Vorschau“, „Noch nicht nutzbar“ und den ehrlichen CTA „Vorschau ansehen“. Das Charakter-Studio nutzt Fensterbreite und Schriftfaktor für eine kleinere gestapelte Vorschau, zweizeilige Tabs, ein stabiles zweispaltiges Lookraster und klarere Abschnittsorientierung. Der bestehende Browserprüflauf deckt diese Zustände und neue Screenshots ab. Konzept, Entscheidung, Prompt- und Verifikationsnachweis wurden aktualisiert.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 156/156 Tests. `npm.cmd run build:web` exportierte erfolgreich. `scripts/verify-design-ui.mjs` bestand mit Vorschaukennzeichnung, Einstellungsinteraktion, Scrollrücksetzung und ohne horizontalen App-Überlauf. Charakter-Kopf und Garderobe wurden bei 390 x 844 sowie 320 x 720 gerendert und visuell kontrolliert. Der integrierte Browser blieb nicht verfügbar; der Nachweis lief deshalb reproduzierbar über ein isoliertes lokales Edge-Profil.

**Offene Punkte:** Grosse iOS-Systemschrift, VoiceOver, Safe Areas, Tastaturbedienung, Bewegungsreduktion und der native iPhone-Build bleiben offen. Die fachlichen und nativen Grenzen der bestehenden Module sind unverändert.

**Naechster Schritt:** Den Stand auf einem signierten iPhone testen und danach anhand echten Gerätefeedbacks Typografie, Safe Areas und Fokusführung verfeinern.

### Eintrag 48 – Mobile-App-Navigation mit kompakten und horizontalen Bereichen

**Projekttag und Datum:** Projekttag 11, 22.10.2026

**Auftrag:** UmmahOS konsequenter wie eine Mobile-App gestalten: weniger langes Herunterscrollen, geeignete Inhalte seitlich verschieben, Bereiche zuerst minimieren und erst danach vorsichtig verkleinern.

**Entscheidung:** Die globale Screenstruktur bleibt vertikal. Kurze Auswahlgruppen, Module, Lernpfade und Looks werden auf Mobile horizontal wischbar. Einstellungen, Meilensteine, Tagesmissionen und Level-Reise starten kompakt. Formulare, Quizantworten, Gebetszeilen, Quellen, chronologische Level und Sicherheitsinformationen bleiben vertikal.

**Begruendung:** Seitliche Kartenleisten mit sichtbarem Anschnitt reduzieren die Anfangslänge und entsprechen mobilen Auswahlmustern. Kritische oder längere Inhalte bleiben ohne versteckte Wischabhängigkeit lesbar. Touchziele und Typografie werden nicht pauschal verkleinert.

**Umsetzung:** Ein lesender Agent ordnete die vorhandenen Bereiche nach horizontal, minimiert oder vertikal ein. Zwei Umsetzungsagenten bearbeiteten getrennt Einstellungen/Modulübersicht sowie Lernen/Charakter. Einstellungen zeigen fünf geschlossene Zusammenfassungen; ihre kurzen Wahlgruppen laufen horizontal. Nutzbare und geplante Module erscheinen unter 720 Punkten in getrennten Kartenleisten, Desktop behält das Grid. Lernpfade und Wissenskategorien werden auf Mobile seitlich gewischt. Charakterkategorien bleiben einzeilig, Looks erscheinen als horizontale Kartenrail, der Hero ist kompakter. Meilensteine starten geschlossen. Der Hauptagent erweiterte den Browsernachweis, entdeckte eine Überlagerung der mobilen Look-Tabs und korrigierte sie mit festen Tabbreiten und einem eigenen Zeilencontainer.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 156/156 Tests; `npm.cmd run build:web` gelang. `scripts/verify-design-ui.mjs` bestätigte horizontale Modul-, Lernpfad-, Stadt- und Lookbereiche, kompakte Einstellungen, unabhängige Abschnitte, Scrollrücksetzung und keinen unbeabsichtigten Seitenüberlauf. 390 x 844 und 320 x 720 wurden gerendert. Screenshots von Modulübersicht, Lernpfaden, Garderobe, Meilensteinen und Einstellungen wurden visuell kontrolliert.

**Offene Punkte:** Reale Touch-Wischgesten, grosse iOS-Systemschrift, VoiceOver, Safe Areas und der native iPhone-Build bleiben offen. Horizontale Bereiche müssen auf dem Gerät auf Trägheit, Fokusführung und Erkennbarkeit geprüft werden.

**Naechster Schritt:** Den Stand auf einem iPhone bedienen und besonders Modulrails, Lernpfade, Garderobentabs sowie das unabhängige Öffnen der Einstellungen mit VoiceOver und grosser Schrift prüfen.

### Eintrag 49 – Persistente System-, Hell- und Dunkeldarstellung

**Projekttag und Datum:** Projekttag 12, 23.10.2026

**Auftrag:** Den zuletzt begonnenen Darstellungsblock kurz abschliessen und den aktuellen Arbeitsstand einordnen.

**Entscheidung:** UmmahOS erhält eine zentrale, persistente Auswahl zwischen System, Hell und Dunkel. Die Systemoption folgt laufenden Betriebssystemänderungen. Alle aktiven Oberflächen verwenden dieselben semantischen Farbtokens; die Auswahl bleibt ein eigener, streng begrenzter lokaler Wert.

**Begruendung:** Eine systemgerechte Dunkeldarstellung verbessert die mobile Nutzung, ohne Fachlogik oder bestehende Speicherformate zu verändern. Zentrale Tokens vermeiden voneinander abweichende Einzelstile. Die Web-Vorbelegung reduziert einen falschen hellen Erstframe.

**Umsetzung:** Theme-Tokens, Context/Provider und ein eigenes AsyncStorage-Repository wurden ergänzt. Die Einstellungen bieten „System“, „Hell“ und „Dunkel“ und zeigen Speicherfehler sichtbar an. Web übernimmt die Präferenz vor dem ersten React-Render; native Hintergründe, Splash Screen, Statusleiste und Android-Navigationsleiste folgen dem aufgelösten Modus. Der Abschlussreview korrigierte die zuvor vertauschte Hell-/Dunkelwahl der Android-Navigationsbuttons. Der Browserlauf deckte zusätzlich eine fehlende Web-Ausgabesemantik und verlorene Button-Styles auf: Auswahlbuttons melden nun `aria-pressed`, und die Animation liegt um einen normal gestylten Pressable, ohne Touchfläche oder Flex-Umbruch zu verlieren. Der lokale Vorschau-Server akzeptiert optional den benötigten Port. Aktive Screens und gemeinsame Komponenten beziehen Farben und Styles aus dem Theme. Der pausierte Bereich `archiv/ai` blieb unberührt.

**Pruefung:** `npm.cmd run check` bestand abschliessend mit TypeScript und 160/160 Tests. Vier Theme-Tests prüfen erlaubte Werte, Systemauflösung, den eigenen Speicherschlüssel und zentrale WCAG-AA-Kontraste. `npm.cmd run build:web` exportierte 410 Module erfolgreich nach `dist`. `scripts/verify-theme-ui.mjs` bestand im isolierten Edge-Profil mit 86 Aufnahmen: Hell/Dunkel blieben nach Reload erhalten, System reagierte auf beide simulierten OS-Modi, es gab keine Browser-Laufzeitfehler, gemessenen Seitenüberläufe oder Touchziele unter 44 Punkten. Die hellen Einstellungen bei 320 Punkten und das dunkle Dashboard bei 390 Punkten wurden zusätzlich visuell kontrolliert.

**Offene Punkte:** Grosse iOS-Systemschrift, VoiceOver, Safe Areas, native Status-/Navigationsleisten und ein signierter iPhone-Build bleiben Geräteprüfungen. Provider-Race- und Schreibfehlerverhalten sind noch nicht als Integrationstest abgedeckt. Der Browserlauf ersetzt keine realen Touch- oder Systemleistenprüfungen.

**Naechster Schritt:** System/Hell/Dunkel mit grosser Schrift und VoiceOver auf einem iPhone sowie die helle/dunkle Navigationsleiste auf Android prüfen.

### Eintrag 50 – Ruhigeres Mobile-Design und entkoppelte Zeitberechnungen

**Projekttag und Datum:** Projekttag 12, 23.10.2026

**Auftrag:** Das Design weiter verbessern und sinnvolle Dinge optimieren.

**Entscheidung:** Einen zusammenhängenden Qualitätsblock umsetzen: mobile
Modulkarten und den Standortzugang visuell beruhigen, Screenreader-Hinweise
präzisieren und rechenintensive Gebets-, Benachrichtigungs- und
Lernauswertungen vom sekundengenauen Countdown entkoppeln.

**Begruendung:** Die App war fachlich stabil, berechnete aber durch ihren
Sekundentakt auch minutengenaue oder statische Werte immer wieder neu. Zugleich
wirkten Modulkarten auf 320 Punkten noch relativ schwer. Der gewählte Block
verbessert Effizienz und Scanbarkeit ohne neue Fach-, Speicher- oder
Sicherheitsgrenzen.

**Umsetzung:** Zwei lesende Agenten prüften getrennt Design und Performance.
Drei klar getrennte Umsetzungsaufgaben bearbeiteten UI-Screens, App-Zeitlogik
und mobile Oberflächen ohne Dateikonflikte; der Hauptagent integrierte und
prüfte. Der Gebetsprovider wird nur bei Ort-/Methodenwechsel erstellt,
Tagestabellen folgen dem Schweizer Kalendertag und Benachrichtigungsfilter sowie
das nächste Gebet der Minute. Lernpfade, Missionen, Achievements, Streak und
Schrittfragen sind passend memoisiert. Der sichtbare Countdown und die native
Sperr-Reconciliation bleiben sekundengenau. Im UI ist der Standortzugang eine
kompakte Secondary-Aktion; Modulkarten besitzen weniger Padding, Höhe und
Schatten. Aufklappbare Einstellungen erklären ihre Aktion zusätzlich per
Accessibility-Hinweis. `archiv/ai` blieb unberührt.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 160/160 Tests.
`npm.cmd run build:web` exportierte 410 Module erfolgreich nach `dist`. Der
erste visuelle Lauf stoppte einmal bei einer Screenshot-Zeitgrenze; der
vollständig wiederholte Lauf `scripts/verify-theme-ui.mjs` bestand danach mit
86 Aufnahmen, Hell-/Dunkel-Persistenz, reaktiver Systemwahl, keinen
Laufzeitfehlern, keinem gemessenen Seitenüberlauf und keinen Touchzielen unter
44 Punkten. Dashboard und Modulübersicht wurden bei 320 Punkten zusätzlich
visuell kontrolliert.

**Offene Punkte:** Es gibt noch keine native CPU-/Akkumessung. Grosse
iOS-Systemschrift, VoiceOver, Safe Areas, reale Wischgesten und ein signierter
iPhone-Build bleiben Geräteprüfungen.

**Naechster Schritt:** Den Stand auf einem iPhone mit grosser Systemschrift und
VoiceOver bedienen und dabei besonders Header, Modulrails, Schweizer
Tageswechsel und Akkunutzung beobachten.

### Eintrag 51 – Großschrift-Reflow bei schmaler Mobile-Darstellung

**Projekttag und Datum:** Projekttag 13, 24.10.2026

**Auftrag:** Mit der App anhand des zuletzt dokumentierten Stands sinnvoll
weiterarbeiten.

**Entscheidung:** Den offenen Großschrift-Risikoblock lokal als reproduzierbare
Web-Reflow-Approximation bearbeiten. Native iOS-Systemschrift, VoiceOver und
Safe Areas werden weiterhin nicht ohne echten Gerätecheck als geprüft
ausgewiesen.

**Begruendung:** Der nächste dokumentierte Schritt verlangt einen signierten
iPhone-Build, der in der vorhandenen Windows-Umgebung nicht belastbar möglich
ist. Ein 320-Pixel-Stresslauf mit 150 Prozent Textgröße prüft jedoch bereits
lokal die besonders riskanten schmalen Layouts und liefert konkrete,
wiederholbare Befunde statt einer unbelegten Gerätebehauptung.

**Umsetzung:** Ein lesender Agent ordnete den letzten Stand und die offenen
Punkte ein; ein Umsetzungsagent übernahm den zusammenhängenden Reflow-Block.
Das neue Skript `scripts/verify-large-text-ui.mjs` prüft neun repräsentative
Zustände auf Seitenüberlauf, außerhalb liegende oder überlagerte
Bedienelemente, abgeschnittene Texte und Text außerhalb seiner Touchfläche.
Der erste Lauf fand zweizeilig abgeschnittene Look-Beschreibungen sowie zu
lange sichtbare Beschriftungen in der unteren Navigation. Look-Beschreibungen
dürfen nun vollständig wachsen. Die sichtbaren Tabs heißen kompakt „Module“
und „Mehr“, während ihre vollständigen Accessibility-Namen „Entdecken“ und
„Einstellungen“ erhalten bleiben. Konzept und Verifikationsnachweis wurden
ergänzt; `archiv/ai` blieb unberührt.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 160/160 Tests.
`npm.cmd run build:web` exportierte 410 Module erfolgreich. Der isolierte Lauf
`node scripts/verify-large-text-ui.mjs` bestand bei 320 x 720 und 150 Prozent
Textgröße mit 9/9 Zuständen, ohne Browser-Laufzeitfehler oder die geprüften
Reflowprobleme. Dashboard, Charakter und Benachrichtigungseinstellungen wurden
zusätzlich visuell kontrolliert. Bericht und Screenshots liegen unter
`nachweise/large-text/`.

**Offene Punkte:** Die DOM-Schriftvergrößerung ist keine native Dynamic-Type-
Prüfung. Große iOS-Systemschrift, VoiceOver, Safe Areas, reale Touch- und
Wischgesten, native Leistungs-/Akkumessung sowie der signierte iPhone-Build
bleiben offen. Der Projektordner enthält derzeit keinen `.git`-Ordner; eine
Abgrenzung uncommitteter Änderungen über Git war deshalb nicht möglich.

**Naechster Schritt:** Auf einem signierten iPhone große Systemschrift und
VoiceOver prüfen, besonders Header, untere Navigation, Modulrails,
Charakter-Looks und aufgeklappte Einstellungen; danach echte Befunde gezielt
nachbessern.

### Eintrag 52 – Zuverlässige und sparsamere Speicherung der Darstellung

**Projekttag und Datum:** Projekttag 13, 24.10.2026

**Auftrag:** Die App weiter optimieren.

**Entscheidung:** Die in Eintrag 49 offene Testlücke bei Theme-Schreibfehlern
und konkurrierenden Änderungen schließen. Der ThemeProvider verwendet dafür
einen gemeinsamen Application-Store mit einer seriellen Schreibwarteschlange.

**Begruendung:** Die bisherige Reihenfolge innerhalb eines Providers war
bereits korrekt, aber an dessen Lebensdauer gebunden und nur indirekt geprüft.
Ein gemeinsamer Store erhält laufende Writes bei einer Neueinbindung und
verhindert unnötige Schreibvorgänge bei identischen Auswahlen. Kontrollierte
Fehlerfälle machen Rückfall und Wiederholung nachvollziehbar prüfbar.

**Umsetzung:** Ein lesender Agent untersuchte die bestehenden Grenzen, ein
Umsetzungsagent extrahierte den Store und ergänzte gezielte Tests. Der
Hauptagent prüfte die Integration, ließ zusätzliche Grenzfälle ergänzen und
erweiterte den Browserlauf um simulierte Theme-Lese- und Schreibfehler.
Mehrere Initialisierungen teilen einen Lesevorgang. Die Auswahl bleibt sofort
sichtbar; ältere Fehler setzen neuere Auswahlen nicht zurück. Scheitert der
letzte Write, wird der zuletzt erfolgreich gespeicherte Wert angezeigt. Ein
Ladefehler überschreibt keine Daten; eine bewusste Auswahl erlaubt erneutes
Speichern. Abgemeldete UI-Abonnenten erhalten keine späteren Benachrichtigungen.
Konzept, Entwicklungsprotokoll und Verifikationsnachweis wurden ergänzt.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 173/173 Tests,
darunter 13 neue Store-Tests. `npm.cmd run build:web` exportierte 411 Module.
Der erweiterte Lauf `scripts/verify-theme-ui.mjs` bestand mit 86 Aufnahmen,
Hell-/Dunkel-Persistenz, reaktiver Systemwahl, Schreibfehler-Rückfall,
erfolgreicher Wiederholung und expliziter Erholung nach Ladefehler. Keine
Browser-Laufzeitfehler, gemessenen Seitenüberläufe oder Touchziele unter 44
Punkten. Die hellen Einstellungen bei 320 Punkten wurden visuell kontrolliert.

**Offene Punkte:** Die Store-Tests simulieren Ab-/Neuanmeldung; sie sind kein
eigener React-StrictMode-Mounttest. Native Systemleisten, Dynamic Type,
VoiceOver und der signierte iPhone-Build bleiben Geräteprüfungen.

**Naechster Schritt:** Den aktuellen Stand auf einem iPhone prüfen, besonders
Darstellungswechsel, große Systemschrift und VoiceOver; echte Gerätebefunde
gezielt nachbessern.

### Eintrag 53 – Wiederholbares Laden von Favoriten und Lesezeichen

**Projekttag und Datum:** Projekttag 14, 25.10.2026

**Auftrag:** Am bestehenden Arbeitsstand weiterarbeiten.

**Entscheidung:** Den bereits im Arbeitsordner begonnenen Speicherblock für
Moschee-Favoriten und Wissens-Lesezeichen abschließen, statt einen weiteren
Funktionsbereich zu beginnen. Die native iPhone-Prüfung bleibt offen.

**Begruendung:** Beim Einstieg waren der gemeinsame Listen-Store, beide Hooks,
Retry-Oberflächen und sechs Tests bereits vorhanden, aber noch nicht im
führenden Protokoll dokumentiert. Ein Ladefehler darf bestehende Daten weder
überschreiben noch dauerhaft ohne Wiederholungsmöglichkeit sperren. Eine
Fehleranzeige darf außerdem keinen weiterhin laufenden Ladevorgang behaupten.

**Umsetzung:** Ein lesender Agent prüfte den begonnenen Block, ein
Umsetzungsagent korrigierte die Kartenbeschriftungen und ergänzte Grenztests.
Der Hauptagent integrierte und prüfte den Abschluss. `SavedIdListStore`
koordiniert Lesen und bestätigte Schreibvorgänge; die Hooks abonnieren ihn mit
`useSyncExternalStore`. Fehler bieten einen expliziten Lese-Retry, während
Änderungen gesperrt bleiben. Karten zeigen bei Fehlern nun „derzeit gesperrt“.
Das neue Skript `scripts/verify-saved-lists-ui.mjs` prüft beide Listen mit
simulierten Speicherfehlern. Der bestehende Moschee-Test wurde an den aktuellen
Startbildschirm und die gesperrten Beschriftungen angepasst; seine Prüfung
fordert tatsächlich sechs deaktivierte Kartenaktionen. Konzepte,
Entwicklungsprotokoll und Prüfnachweis wurden ergänzt. `archiv/ai` blieb
unberührt.

**Pruefung:** Der Ausgangsstand bestand mit 179 Tests. Abschließend bestanden
`npm.cmd run check` mit TypeScript und 186/186 Tests, davon 13 Store-Tests.
`npm.cmd run build:web` exportierte 412 Module. Der neue isolierte Browserlauf
bestand für beide Listen bei 320 Pixeln: Lese-Retry, fehlgeschlagenes Entfernen
ohne Datenverlust, Schreib-Retry, Persistenz nach Reload, wiederholtes Laden
korrupter Daten ohne Überschreiben und Wiederherstellung nach externer
Test-Reparatur. Keine Browser-Laufzeitfehler oder gemessenen Seitenüberläufe.
Sechs Screenshots und Bericht liegen unter `nachweise/saved-lists/`; beide
Ladefehleransichten wurden visuell geprüft. Der bestehende Moschee-Lauf bestand
zusätzlich mit allen acht Ergebnisgruppen einschließlich Suche, Kantonsfilter
und mobiler/Desktop-Darstellung. Zwei anfängliche Annahmen des neuen Testskripts
(alter Tabname und Reihenfolge der Moscheekarten) wurden vor dem erfolgreichen
Gesamtlauf korrigiert.

**Offene Punkte:** Kein nativer iPhone-, VoiceOver- oder Dynamic-Type-Nachweis.
Die Store-Abonnententests ersetzen keinen React-Mounttest. Die Listen-Stores
sind an die App-Shell gebunden; parallele vollständige App-Shell-Instanzen
werden nicht koordiniert. Für beschädigte Daten gibt es keine automatische
Reparatur. Der Projektordner enthält weiterhin keine Git-Metadaten.

**Naechster Schritt:** Den vergleichbaren Ladefehler ohne Wiederholung bei den
Ramadan-Tageszielen gezielt bearbeiten; sobald die Geräteumgebung verfügbar ist,
die dokumentierten iPhone-Prüfungen durchführen.

### Eintrag 54 – Wiederholbares Laden der Ramadan-Tagesziele

**Projekttag und Datum:** Projekttag 14, 25.10.2026

**Auftrag:** Am bestehenden Arbeitsstand weiterarbeiten.

**Entscheidung:** Den in Eintrag 53 genannten nächsten Schritt umsetzen und
Ramadan-Tagesziele nach einem Ladefehler ausdrücklich erneut ladbar machen.

**Begruendung:** Der bisherige Hook meldete einen Lesefehler korrekt und sperrte
Änderungen, ließ die Ansicht danach aber dauerhaft in diesem Zustand. Ein
erneuter Versuch erforderte einen kompletten Neustart der App.

**Umsetzung:** `useRamadanGoals` besitzt nun einen wiederverwendbaren,
gegen parallele Aufrufe geschützten Ladevorgang. Er setzt den Fehler vor dem
Retry zurück, übernimmt Daten erst nach erfolgreichem Lesen und gibt
`loading` sowie `retryLoad` an die UI. Die Ramadan-Ansicht zeigt bei einem
Ladefehler die zugängliche Aktion „Tagesziele erneut laden“. Bestehende Daten
werden bei einem Fehler weiterhin nicht überschrieben; Schreiben und Löschen
bleiben bis zu einem bestätigten Ladevorgang gesperrt. `archiv/ai` blieb
unberührt.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 186/186 Tests.
`npm.cmd run build:web` exportierte 412 Module erfolgreich.

**Offene Punkte:** Für den Retry existiert noch kein isolierter Hook-Test und
in diesem kurzen Block wurde kein neuer interaktiver Browser- oder
iPhone-Nachweis erstellt.

**Naechster Schritt:** Die Ramadan-Speicherlogik wie die anderen
persistierenden Bereiche in einen unabhängig testbaren Store überführen und
Ladefehler, parallele Retries, Schreibfehler sowie Abmeldung gezielt testen.

### Eintrag 55 – Ramadan-Retry gegen veraltete Aufrufe absichern

**Projekttag und Datum:** Projekttag 14, 25.10.2026

**Auftrag:** Die Arbeit für weitere zwei Minuten fortsetzen.

**Entscheidung:** Den bestehenden Hook gezielt absichern und die
Repository-Fehlerfälle durch zwei Regressionstests belegen.

**Begruendung:** Die neue Retry-Funktion war auch nach erfolgreichem Laden
aufrufbar. Ein veralteter Aufruf hätte dadurch einen unnötigen Lesevorgang
parallel zu Änderungen starten können. Der Ladezustand muss synchron geprüft
werden, unabhängig vom Renderstand einer aufbewahrten Callback-Funktion.

**Umsetzung:** Eine Referenz hält den bestätigten Ladezustand. Erneutes Laden
wird nach Erfolg, während eines Writes und nach Unmount abgewiesen.
Schreib-, Lösch- und Zielaktionen prüfen Mount-, Lade- und Busy-Zustand vor
der Ausführung. Ein Test-Agent ergänzte zwei Repository-Tests; der Hauptagent
prüfte und integrierte sie. Konzept und Entwicklungsnachweis wurden ergänzt.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 188/188 Tests.
Die beiden neuen Tests bestätigen erfolgreichen Lese-Retry nach temporärem
Fehler sowie wiederholte Ablehnung beschädigter Daten ohne Schreib-/Löschaufruf.
`npm.cmd run build:web` exportierte erfolgreich 411 Module.

**Offene Punkte:** Die neuen Tests prüfen die Repository-Grenze, nicht den
React-Hook. Ein isolierter Hook-/Mounttest und ein Browser-/iPhone-Nachweis
für den Retry sind weiterhin offen. Die Store-Extraktion aus Eintrag 54
wurde in diesem kurzen Block nicht begonnen.

**Naechster Schritt:** Die Hook-Integration mit kontrollierten Lese-/Schreib-
Promises testen und den sichtbaren Retry im Browser prüfen.

### Eintrag 56 – Ruhigere Oberflaechen und natuerliche App-Texte

**Projekttag und Datum:** Projekttag 14, 25.10.2026

**Auftrag:** Die App optisch verbessern, lange Texte kuerzen und kuenstlich
wirkende Ueberthemen und Formulierungen entfernen.

**Entscheidung:** Bestehende gruene Gestaltung beibehalten, Karten beruhigen,
doppelte Titel und Slogans entfernen und Zusatzinformationen aufklappbar machen.

**Begruendung:** Handlungen und Inhalte sollen vor Projektbegriffen stehen.
Sicherheitsgrenzen, Fehler und fachlicher Pruefstatus bleiben erkennbar.

**Umsetzung:** Die vorangegangene Oberflaechenrunde erhielt weichere Karten,
mehr Abstand, kuerzere Texte und eine zugaengliche DetailsDisclosure-Komponente.
Diese Runde ersetzt Modul-/Marketingbegriffe durch Entdecken, Lernen, Nachlesen
und Moscheen. Kategorie-Uebertitel und wiederholte Prototyp-Labels auf den
Entdecken-Karten entfallen; der appweite Prototyp-Hinweis bleibt bestehen.
Noch nicht verfuegbare Funktionen sind unter Noch in Planung aufklappbar.
Fokus, Ramadan, Einstellungen und Moscheen erhalten einfachere Beschriftungen.
Ein Umsetzungsagent vereinfachte acht Lern-/Charakterkomponenten; der Hauptagent
integrierte die Arbeit und pruefte repraesentative Aenderungen.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 188/188 Tests.
Der Komponentenagent bestaetigte zusaetzlich TypeScript nach seinen Aenderungen.
`npm.cmd run build:web` exportierte erfolgreich 413 Module.

**Offene Punkte:** Kein neuer visueller Browser-/iPhone-Nachweis. Die vorherige
Browserautomation war wegen nicht sicher erkennbarer Browseradresse abgebrochen;
die aktuelle Browserinventur bot keine angebundene Browser-Session.

**Naechster Schritt:** Darstellung auf dem iPhone pruefen, insbesondere grosse
Schrift, horizontale Karten und aufklappbare Zusatzinformationen.

### Eintrag 57 – Kompakte Entdecken-Karten

**Projekttag und Datum:** Projekttag 14, 25.10.2026

**Auftrag:** In einem weiteren kurzen Arbeitsblock die Optik verbessern.

**Entscheidung:** Entdecken auf dem Handy als vertikale Liste vollstaendig
antippbarer Karten darstellen; auf breiten Bildschirmen bleibt ein Raster.

**Begruendung:** Die bisherigen horizontalen Karten verdeckten weitere Angebote
und wiederholten auf jeder Karte einen Oeffnen-Button.

**Umsetzung:** Kompaktere neutrale Karten, farbige Initialen, kuerzere Typografie,
einheitlicher Pfeil und deutliche Press-/Tastaturfokus-Zustaende. Beschreibungen
werden nicht abgeschnitten; bei grosser Systemschrift entfallen die dekorativen
Initialen. Geplante Funktionen bleiben gekennzeichnet und aufklappbar.

**Pruefung:** TypeScript und 188/188 Tests erfolgreich. Web-Export siehe
ergaenzenden Verifikationsnachweis.

**Offene Punkte:** Kein neuer visueller iPhone-Nachweis in diesem Zeitfenster.

**Naechster Schritt:** Karten mit grosser Schrift auf dem iPhone pruefen.

### Eintrag 58 – Nachtrag zur ersten optischen Verfeinerung

**Projekttag und Datum:** Projekttag 15, 26.10.2026

**Auftrag:** Die App optisch verbessern. Dieser Eintrag dokumentiert den
vorangegangenen Arbeitsblock nachtraeglich, dessen Abschluss durch den
Computer-Use-Stopp unterbrochen wurde.

**Entscheidung:** Header, Gebetskarte, Entdecken-Karten und Navigation verfeinern.

**Begruendung:** Die wichtigsten Inhalte sollten schneller erkennbar werden.

**Umsetzung:** Markenmonogramm, groessere Gebetszeit, separate Countdown-Zeile,
Kategoriesymbole und staerker markierter aktiver Tab. Ein lesender Agent und
ein Umsetzungsagent unterstuetzten den Hauptagenten.

**Pruefung:** TypeScript und 188/188 Tests bestanden; Web-Export mit 413 Modulen.
Computer Use beendete den Sichtversuch, weil die Edge-Adresse unter Windows
nicht sicher bestimmbar war. Es entstand kein aktueller visueller Nachweis.

**Offene Punkte:** Visuelle Wirkung und Grossschrift auf einem echten iPhone.

**Naechster Schritt:** Gestaltung auf Wunsch des Nutzers weiter beruhigen und
dezente Animationen integrieren; siehe Eintrag 59.

### Eintrag 59 – Zurueckhaltende Gestaltung und gezielte Bewegung

**Projekttag und Datum:** Projekttag 15, 26.10.2026

**Auftrag:** Die Optik weiter verbessern, dezente Animationen verwenden und
einen generischen, kuenstlich wirkenden Eindruck vermeiden.

**Entscheidung:** Weniger dekorative Beschriftungen, kompaktere Formen und
Bewegung nur bei Navigation und bewusster Interaktion.

**Begruendung:** Klar erkennbare Inhalte und konsistente Reaktionen geben der
App einen eigenen Charakter. Die Bewertung der Aesthetik bleibt subjektiv.

**Umsetzung:** Header ohne Claim, Tagesdatum statt Slogan, schwaecherer
Hero-Schatten, neutrale sekundaere Buttons und ruhigere Navigation. Entdecken
zeigt kompakte Symbolkarten ohne Kategorie-Uebertitel und Akzentleisten.
Gebetskarte mit kurzer Berechnungskennzeichnung; Methode und fachliche Grenzen
bleiben unter Zur Berechnung verfuegbar. Schmale Gebetszeit kleiner, Countdown
umbruchfaehig, dekorative Illustration bei erhoehter Systemschrift ausgeblendet.
Ein Umsetzungsagent ueberarbeitete die gemeinsamen Motion-Komponenten;
der Hauptagent integrierte das Druckfeedback in die Modulkarten.
Eintritt: 200 ms und 4 Punkte Versatz, verschachtelte Standard-Eintritte
unterdrueckt. Druckfeedback: 98,5 Prozent Skalierung, 90/160 ms.
Aufklapp-Pfeile drehen sich in 160 ms; Inhalte erhalten einen kurzen Eintritt.
Bewegungsreduktion setzt Effekte still, Cleanup stoppt laufende Animationen.
Keine Endlosschleifen oder sekundenweise neu gestarteten Uebergaenge.

**Pruefung:** Abschliessendes `npm.cmd run check`: TypeScript und 188/188 Tests
bestanden. `npm.cmd run build:web`: 414 Module erfolgreich exportiert.
Code-Review der Bewegungsreduktion, Cleanup-Pfade und Disclosure-Zustaende.
Der integrierte Browser meldete `Browser is not available: iab`; kein aktueller
Sicht- oder Bewegungsnachweis. Die Tests pruefen nicht die wahrgenommene Animation.

**Offene Punkte:** Mobile Darstellung bei 320/390 Punkten, native Grossschrift,
VoiceOver, reduzierte Bewegung und subjektive Animationswirkung am Geraet.

**Naechster Schritt:** Aktuellen Build auf dem iPhone ansehen und Interaktionen
mit normaler sowie reduzierter Bewegung pruefen.

### Eintrag 60 – Robustere lokale Zustaende und idempotente Benachrichtigungen

**Projekttag und Datum:** Projekttag 15, 26.10.2026

**Auftrag:** Weitere Mechanismen verfeinern und sinnvolle Bereiche der App
optimieren.

**Entscheidung:** Die offene Ramadan-Store-Extraktion abschliessen, die
Prayer-Notification-Ersetzung gegen Duplikate bei teilweisen OS-Fehlern
absichern und kleine, verhaltensneutrale UI-/Render-Optimierungen umsetzen.

**Begruendung:** Tagesziele waren im React-Hook schwer isoliert pruefbar. Bei
Benachrichtigungen konnten bereits neu angelegte Termine nach einem Fehler beim
Loeschen alter Termine im naechsten Sync nochmals angelegt werden. Horizontale
Rails benoetigten eine klarere verschachtelte Scroll-Konfiguration; die
Wissensfilterung lief bei unbeteiligten Re-Renders erneut.

**Umsetzung:** Ein `RamadanGoalsStore` trennt Lade-, Retry-, Schreib- und
Loeschkoordination vom Hook, fuehrt parallele Loads zusammen und behaelt bei
Fehlern den bestaetigten Zustand. Der Expo-Notification-Adapter verwendet
vorhandene eigene Termine anhand stabiler Plan-IDs weiter, entfernt nur
veraltete oder doppelte Termine und erzeugt beim Retry nach einem reinen
Loeschfehler keine neue Kopie. Die mobilen Lernpfad-, Wissens- und Look-Rails
unterstuetzen verschachteltes Scrollen; Knowledge-Filterergebnisse werden
memoisiert. Konzept- und Pruefnachweise wurden aktualisiert. `archiv/ai` und
die unverifizierte native iOS-Sperre blieben unberuehrt.

**Pruefung:** `npm.cmd run check` bestand mit TypeScript und 195/195 Tests.
Fuenf neue Store-Tests pruefen Load-Deduplizierung, Retry, Schreibsperren,
Fehlererhalt und ungueltige Aktionen. Zwei neue Adaptertests pruefen
Wiederverwendung passender Termine und den Duplikatschutz nach einem
Loeschfehler. `npm.cmd run build:web` exportierte 415 Module erfolgreich.

**Offene Punkte:** Kein neuer visueller Browser-, iPhone-, VoiceOver- oder
Dynamic-Type-Nachweis. Die OS-Zustellung und das Verhalten der nativen
Notification-API sind unter Windows nur ueber den Adaptervertrag simuliert.
Die Ramadan-Inhalte und Gebetszeiten benoetigen weiterhin fachlichen Review.

**Naechster Schritt:** Die Settings-Persistenz aus `useUmmahApp` in einen
testbaren Store ueberfuehren und fehlgeschlagene, schnelle sowie
aufeinanderfolgende Einstellungswrites gezielt pruefen.

## Vorlage fuer den naechsten Eintrag (61)

```markdown
### Eintrag 61 – Kurzer Titel

**Projekttag und Datum:** Falls bekannt

**Auftrag:** Was sollte gemacht werden?

**Entscheidung:** Was wurde entschieden?

**Begruendung:** Warum wurde so entschieden?

**Umsetzung:** Was wurde konkret geaendert und welche Dateien oder Bereiche waren betroffen?

**Pruefung:** Welche Tests oder Kontrollen wurden ausgefuehrt und mit welchem Ergebnis?

**Offene Punkte:** Was ist noch nicht fertig oder birgt ein Risiko?

**Naechster Schritt:** Was folgt danach?
```

### Eintrag 61 – Mobile Anwendung gezielt verbessert

**Projekttag und Datum:** Projekttag nicht festgestellt, 29.10.2026.

**Auftrag:** Abschnitte A bis D des bereitgestellten Mobile-Prompts bearbeiten: Bestandsaufnahme, fünf Ansichten, Fokus, Lernwiederholung, Gebetszeiten, Prüfungen und KIP-Nachweise.

**Entscheidung:** Bestehende Architektur und grüne Identität beibehalten; Fokus lokal wiederherstellen und Lernwiederholung regelbasiert ausführen. Keine neue native Sperre oder Push-Infrastruktur. Eine tageszeitabhängige Illustration wurde nicht ergänzt.

**Begründung:** Absolute Zeitpunkte ermöglichen eine Rekonstruktion ohne garantierte Hintergrundausführung; eine einfache erklärbare Wiederholungsregel benötigt keinen externen KI-Dienst. Gebetsanzeigen und Planung verwenden bereits denselben Schweizer Provider.

**Umsetzung:** Drei beauftragte Agenten bearbeiteten Oberfläche, Fokus und Lernen; der Hauptagent integrierte Prüfung und Dokumentation. Fokus speichert aktive Sitzung und Tagessummen gemeinsam und entfernt Zeitpunkte bei bestätigtem Abschluss. Lernschema v3 speichert fällige Fragen und schützt Tages-XP. UI verbessert Navigation, Fokus, Entdecken, Lumi und Einstellungen. Ein zusätzlicher Test vergleicht Gebetsanzeige und Erinnerungsplanung an beiden Zeitumstellungen. Details und Plan stehen in `docs/concepts/mobile-verbesserung.md`, Fokusdetails in `docs/concepts/08-focus-statistics.md`. Verständnisfragen sind ausdrücklich noch nicht beantwortet.

**Prüfung:** Ausgangszustand: `npm.cmd run check` mit 195/195 Tests und Typprüfung erfolgreich. Abschliessend `npm.cmd run check`: Typprüfung und 206/206 Tests erfolgreich; `npm.cmd run build:web`: 416 Module exportiert. Der Webserver startete, aber der Browserzugang war nicht verfügbar; kein neuer Screenshot oder visueller Nachweis. Git-Status war nicht verfügbar, da dieses Verzeichnis kein Git-Repository ist. Offizielle Expo-SDK-58-Dokumentation wurde für lokale Benachrichtigungen geprüft; Zustellung wurde nicht getestet.

**Offene Punkte:** iPhone-Lifecycle und Uhrzeitänderung, Zustellung und verweigerte Rechte auf Gerät, VoiceOver, grosse Schrift, Hell/Dunkel und schmale/breite Ansichten manuell prüfen. Gebets- und Lerninhalte benötigen fachlichen Review. Exposé für konkreten Abweichungsvergleich nicht eindeutig gefunden. Ein Nutzertest ist nur geplant. Geräteuhränderungen beeinflussen den Timer; Hintergrundabschluss ist nicht garantiert.

**Nächster Schritt:** Kernabläufe gemäss `docs/concepts/mobile-verbesserung.md` auf einem iPhone durchführen und Ergebnisse sowie persönliche Antworten auf die Verständnisfragen dokumentieren.

### Eintrag 62 – Einstieg, Lernrunden und persönliche Schnellwege

**Projekttag und Datum:** Projekttag nicht festgestellt, 29.10.2026.

**Auftrag:** Einen kurzen Erststart, abgeschlossene Lernrunden, zwei persönliche Schnellzugriffe, abschaltbare Lumi-Reaktionen und direkte Einstellwege ergänzen. Zusätzlich die Frage deskriptiv auswerten, ob später wiederholte frühere Fehler richtig beantwortet werden, und einen Drei-Personen-Bedienungstest vorbereiten.

**Entscheidung:** Der Erststart fragt nur Stadt und bevorzugten Bereich ab; Berechtigungen bleiben ausserhalb. Lernrunden verwenden bis zu fünf vorhandene Fragen, bei den aktuellen fachlichen Kategorien vier. Die Auswertung speichert nur zwei aggregierte Zähler und wird unter dem Lerninhalt eingeklappt. Sie wird ausdrücklich nicht als Wirkungs- oder Kausalnachweis bezeichnet.

**Begründung:** Neue Personen erreichen so ohne Berechtigungsumweg einen ersten nutzbaren Bereich. Erklärung und Quelle bleiben direkt an der bestätigten Antwort. Die erste spätere Antwort am Fälligkeitstag nach einem unmittelbar vorherigen Fehler ist eine nachvollziehbare Beobachtungseinheit; Sofortübungen würden den Nenner verzerren. Die Auswertung darf den priorisierten Lernstart nicht nach unten schieben.

**Umsetzung:** Ein versionierter, validierter persönlicher Zustand speichert Einstieg, bevorzugten Bereich, zwei unterschiedliche Schnellzugriffe und Lumi-Schalter. Bestehende Installationen behalten ihre Stadt. Stadt, Fokusdauer und Gebetsberechnung sind direkt erreichbar. Lernschema v4 ergänzt aggregierte Wiederholungszähler; alte Versionen werden ohne erfundene Beobachtungen gelesen. Runden zeigen Fortschritt, Erklärung und Quelle, Abschluss mit richtig/zu wiederholen, XP-Grenzen, Fehlerübung ohne XP und deterministisch variierte Lumi-Texte. Eine qualitative Testvorlage für drei Personen wurde unter `KIP relevant/03-verstaendnis-und-pruefung/bedienungstest-mobile.md` erstellt. Zwei beauftragte Agenten erreichten während der Arbeit ein Nutzungslimit; der Hauptagent prüfte, korrigierte und integrierte ihren bereits geschriebenen Stand.

**Prüfung:** Ausgangszustand 206/206 Tests. Abschliessend `npm.cmd run check`: TypeScript und 215/215 Tests erfolgreich. `npm.cmd run build:web`: Webexport erfolgreich. Die isolierte Prüfung `scripts/verify-personal-flow-ui.mjs` bestand bei 390 × 844 Punkten für Einstieg, Stadtwahl, Lernrunde, Erklärung/Quelle, Ergebnis/Lumi, Gebetsdetails, Fokusdauer und horizontalen Überlauf. Vier Screenshots wurden visuell geprüft. Computer Use stoppte zuvor, weil die Adresse des vorhandenen persönlichen Edge-Fensters nicht sicher bestimmbar war; die erfolgreiche Prüfung nutzte danach ein getrenntes temporäres Headless-Profil.

**Offene Punkte:** Der qualitative Test benötigt drei reale Personen und wurde nicht erfunden. Native iPhone-Prüfung, VoiceOver, sehr grosse Schrift und echtes Hell-/Dunkel-Sichtfeedback bleiben ausstehend. Die kleine lokale Stichprobe und Selbstselektion begrenzen die Wiederholungsquote; sie beweist keine Ursache. Religiöse Fragen und Quellen benötigen weiterhin fachlichen Review.

**Nächster Schritt:** Den protokollierten Drei-Personen-Test und die iPhone-Barrierefreiheitsprüfung durchführen; erst danach konkrete Beobachtungen und abgeleitete Änderungen als neuen Eintrag dokumentieren.

### Eintrag 63 – Git-Repository und nachvollziehbaren Erstimport eingerichtet

**Projekttag und Datum:** Projekttag nicht festgestellt, 06.11.2026.

**Auftrag:** Nach anfaenglicher lokaler Entwicklung das Projekt in `Haris-1-1/KIp` uebernehmen und die Anforderung einer sauberen Commit-History mit sinnvollen Nachrichten beruecksichtigen. Der Nutzer bestaetigte das zuvor erklaerte Vorgehen und stellte die Mini-Challenge-Anleitung bereit.

**Entscheidung:** Einen ausdruecklich gekennzeichneten Erstimport des vorhandenen Gesamtstands erstellen und die anschliessende Git-Dokumentation separat committen. Keine kuenstliche fruehere Entwicklungsfolge und keine rueckdatierten Commits. Das Ziel-Repository bleibt privat.

**Begruendung:** Das lokale Verzeichnis hatte kein Git-Repository; das GitHub-Repository war leer. Ein lesender Unteragent suchte nach Sicherungen. Die ergaenzend gepruefte VS-Code-History enthielt keine passenden Eintraege. Einzelne alte UI-Dateien und kompilierte Designexporte reichen nicht fuer eine vollstaendige fruehere Quellhistorie. Die PDF fordert sinnvolle Commit-Messages, nennt aber keine Mindestzahl an Commits. Die spaete Git-Einrichtung wird als Einschraenkung dokumentiert.

**Umsetzung:** Branch `main` initialisiert und `origin` mit dem gewuenschten Repository verbunden. `.gitignore` um temporaere Arbeitsdateien, lokale History, Logs und den Expo-QR ergaenzt; `.gitattributes` fuer stabile Text-Diffs angelegt. Erstimport `39a09a7` umfasst 396 Dateien mit dem bestehenden App-Code, Tests und Nachweisen. README und `git-history.md` erlaeutern Einrichtung, Grenzen und den weiteren Commit-Ablauf. Der vorhandene AI-Bereich bleibt archiviert und ohne aktive Einbindung. Bereits vorhandene Protokolle wurden nicht umgeschrieben.

**Pruefung:** `npm.cmd run check`: TypeScript und 215/215 Tests bestanden. `npm.cmd run build:web`: 421 Module erfolgreich exportiert. Kein Treffer bei gaengigen Secret-/Private-Key-Mustern in den vorgemerkten Textdateien, keine ausgeschlossenen Entwicklungsdateien im Erstimport. Die Whitespace-Pruefung zeigte bestehende Hinweise in sieben Dateien; Fremdlizenz, historische Sicherung und App-Dateien wurden deswegen nicht nachtraeglich umformatiert. GitHub meldete Schreibberechtigung. Sandboxzugriffe auf Git-Metadaten und VS-Code-History benoetigten die vorgesehene Freigabe; die Pruefungen wurden danach erfolgreich ausgefuehrt.

**Offene Punkte:** Der OneDrive-Cloud-Versionsverlauf wurde nicht geprueft. Die bisherige lokale Entwicklung besitzt weiterhin keine kontinuierliche Git-Historie. Keine neue iPhone- oder visuelle Pruefung. Die Bewertung des spaeten Erstimports liegt bei der betreuenden Person. Der Upload-Abgleich wird nach der Uebertragung separat protokolliert.

**Naechster Schritt:** Die beiden Commits ohne Force-Push auf GitHub uebertragen und die Commit-ID mit dem lokalen `main` abgleichen. Weitere echte Aenderungen jeweils zeitnah, zusammenhaengend und mit konkreter Nachricht committen.

### Eintrag 64 – GitHub-Upload und Remote-Abgleich bestaetigt

**Projekttag und Datum:** Projekttag nicht festgestellt, 06.11.2026.

**Auftrag:** Die in Eintrag 63 vorbereitete Uebertragung abschliessen und den erreichten Stand belegen.

**Entscheidung:** Den vorhandenen Branch `main` normal pushen und den tatsaechlichen Remote-Stand abfragen. Den Nachweis als eigenen Dokumentationscommit sichern.

**Begruendung:** Ein lokaler Commit allein belegt noch keine Sicherung auf GitHub. Der Vergleich der Commit-IDs bestaetigt die Uebertragung der gesamten zugehoerigen Historie.

**Umsetzung:** Erstimport `39a09a7` und Dokumentationscommit `90773bd` erfolgreich zu `https://github.com/Haris-1-1/KIp` uebertragen. `main` verfolgt jetzt `origin/main`. Kein Force-Push; keine Aenderung der privaten Sichtbarkeit oder von Zugriffsrechten.

**Pruefung:** `git push -u origin main` erfolgreich. Der danach separat abgerufene Remote-Branch meldete `90773bd672779ef7ed14be2e66b58d98f2aed7c3` und entsprach dem lokalen Stand. Die vorgemerkte Git-Dokumentation bestand `git diff --cached --check`. App-Code blieb seit dem erfolgreichen TypeScript-, Test- und Web-Build unveraendert.

**Offene Punkte:** Die in Eintrag 63 genannten Grenzen der frueheren Historie und der fachlichen beziehungsweise nativen Verifikation bleiben bestehen. Die betreuende Person benoetigt fuer die Abgabe Zugriff auf das private Repository; es wurde keine Einladung versendet.

**Naechster Schritt:** Diesen Nachweis ebenfalls committen und pushen, danach die identische lokale und entfernte Commit-ID sowie einen sauberen Arbeitsbaum kontrollieren. Kuenftige Entwicklung fortlaufend mit sinnvollen Commits dokumentieren.

### Eintrag 65 – Ruhigere Oberfläche für Einstellungen, Fokus und Entdecken

**Projekttag und Datum:** Projekttag nicht festgestellt, 06.11.2026.

**Auftrag:** Das bestehende Design clean, hochwertig und lesbar überarbeiten, dezente Animationen ergänzen und Funktionen sowie Nutzerdaten erhalten. Einstellungen und Fokus zuerst, danach Entdecken und gemeinsame Gestaltung.

**Entscheidung:** Bestehende Design-Tokens und Komponenten weiterentwickeln. Verwandte Inhalte mit Zeilen und Trennlinien gruppieren, Fokus-Timer priorisieren, Lernen mit echten gespeicherten Werten hervorheben. Neutrale Flächen mit gezielten Mint-/Grünakzenten und 16-Punkte-Fliesstext. Keine neue Abhängigkeit oder Änderung der Speicherformate.

**Begründung:** Klare Schwerpunkte und weniger gleichartige Karten erleichtern die Orientierung. Kurze aktuelle Werte, erreichbare Details und grosse Trefferflächen reduzieren Bedienaufwand. Die vorhandene Daten- und Berechtigungslogik bewahrt die Unterscheidung zwischen Demo und verifizierten Integrationen.

**Umsetzung:** Drei beauftragte Agenten bearbeiteten getrennte Ansichten; der Hauptagent integrierte gemeinsame Farben, Typografie, gemessene Auf-/Zuklappanimation, Navigationsüberblendung und Lernfeedback. Einstellungen gruppieren Stadt, Methode und Erinnerungen; Fokus zeigt einen grossen Timer mit Ring und 15/25/45-Presets, echte Statistik beziehungsweise Leerzustand und Datenaktionen im Detail. Entdecken führt mit Lernen und integriertem Charakter, danach Moscheen, Ramadan und Nachlesen. Details unter `design-clean-entscheidungen.md`. Archivierter AI-Bereich, Engines und Datenformate blieben unverändert.

**Prüfung:** `npm.cmd run check`: TypeScript und 215/215 Tests bestanden. Web-Build erfolgreich. Neuer Browserprüfer `scripts/verify-clean-ui.mjs`: 49 Aufnahmen/Messungen für 320/390/1280 Punkte, Hell/Dunkel und 150 Prozent Web-Textgrösse; keine unbehandelten Browserfehler oder geprüften Überläufe. Stadtwahl, Details, Fokus-Start/Pause/Fortsetzen/Beenden und echte Lernantwort mit anschliessendem Fortschritt geprüft. Zu kleine Schalter-Trefferflächen und Navigationsüberlauf wurden gefunden, korrigiert und erneut geprüft. Ausgewählte Screenshots visuell gesichtet. `git diff --check` erfolgreich. Nachweise unter `nachweise/clean-redesign` und `../03-verstaendnis-und-pruefung/design-clean-pruefung.md`.

**Offene Punkte:** iPhone mit nativer grosser Schrift, VoiceOver, reduzierter Bewegung und Timerabschluss im Hintergrund prüfen. Browser-Textvergrösserung ersetzt keine Dynamic-Type-Prüfung. Automatischen Timerabschluss in diesem Browserdurchlauf nicht abgewartet; vorhandene Fachtests bestanden. Native Sperre, Benachrichtigungszustellung und religiöser Review bleiben gesondert zu verifizieren. Frühere visuelle Prüfer enthalten historische UI-Annahmen. Kein Commit oder Upload angefragt oder vorgenommen.

**Nächster Schritt:** Den dokumentierten Gerätecheck auf einem iPhone durchführen und reale Beobachtungen sowie eigene Antworten auf die Verständnisfragen ergänzen.
