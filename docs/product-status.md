# Produktstatus und Weg zur nutzerfertigen App

Stand: 27.11.2026

## Legende

- ✅ **Als Prototyp vorhanden:** Kernablauf ist implementiert und dokumentiert.
  Das bedeutet noch nicht automatisch App-Store- oder Produktionsreife.
- 🟠 **Vorhanden, aber nachschleifen:** Funktion oder Vorbereitung existiert,
  braucht jedoch noch Designarbeit, echte Geraetetests, Inhaltspruefung,
  breitere Daten oder Sicherheitsarbeit.
- 🔴 **Fehlt als echte Funktion:** Bisher nur Idee, Datenmodell, Platzhalter oder
  noch gar nicht umgesetzt.

## Kurzfazit

UmmahOS besitzt ein tragfaehiges technisches Grundgeruest und mehrere
funktionierende lokale Kernablaeufe. Dashboard, Fokus-Demo, Lernen, Charakter,
Einstellungen und persoenlicher Einstieg sind nicht mehr nur Konzepte. Die App
ist damit ein umfangreicher Prototyp, aber noch kein Produkt fuer reale Konten
oder eine oeffentliche Veroeffentlichung.

Die naechste sinnvolle Phase ist nicht, moeglichst viele neue Module zu beginnen.
Zuerst sollten die vorhandenen orangen Bereiche geschlossen werden: Design und
Bedienung verfeinern, reale Personen testen lassen, iPhone-Verhalten pruefen,
Inhalte fachlich kontrollieren sowie Sicherheit und rechtliche Grundlagen fuer
echte Nutzer vorbereiten. Konten und Cloud-Synchronisierung folgen danach als
eigene Architekturphase.

## 1. Fundament und zentrale App-Ablaeufe

| Status | Bereich | Aktueller Stand | Was noch zu tun ist |
| --- | --- | --- | --- |
| ✅ | Architektur | UI, Application-State, Engines, Speicher, Plattform und Security sind getrennt. | Struktur bei neuen Funktionen beibehalten. |
| ✅ | Tests und Web-Build | TypeScript, 236 automatisierte Tests, Webexport mit 435 Modulen und Expo Doctor 20/20 sind am 27.11.2026 dokumentiert erfolgreich. | Vor wichtigen Commits erneut ausfuehren und echte Geraetetests ergaenzen. |
| ✅ | Navigation und App-Shell | Zentrale mobile Navigation und gemeinsame Screens sind vorhanden. | Nur noch beobachtete UX-Probleme korrigieren. |
| ✅ | Erststart und Personalisierung | Stadt, bevorzugter Bereich, Schnellzugriffe und Lumi-Einstellung werden lokal gespeichert. | Mit realen Personen pruefen, ob der Einstieg selbsterklaerend ist. |
| ✅ | Dashboard | Gebetsuebersicht, naechstes Gebet, Countdown und Schnellwege sind vorhanden. | Darstellung anhand von Nutzertests weiter vereinfachen. |
| ✅ | Fokus-Demo | Timer, Presets, Pause, Fortsetzen, Wiederherstellung und lokale Statistik sind vorhanden. | Hintergrundverhalten auf einem echten iPhone pruefen. |
| ✅ | Lernen | Fragen, Lernrunden, Erklaerungen, Quellen, Fehlerwiederholung, XP und Streaks sind vorhanden. | Inhaltspool erweitern und fachlich freigeben lassen. |
| ✅ | Charakter und Belohnungen | Level, Freischaltungen, Farben, Formen, Accessoires und lokale Auswahl sind vorhanden. | Motivation und Verstaendlichkeit mit Nutzern pruefen. |
| ✅ | Einstellungen | Stadt, Darstellung, Gebetsberechnung und Benachrichtigungsauswahl sind vorhanden. | Native Berechtigungszustaende und grosse Systemschrift auf iPhone pruefen. |

## 2. Vorhanden, aber noch nicht fertig

| Status | Bereich | Warum orange? | Konkreter Abschluss |
| --- | --- | --- | --- |
| 🟠 | Gesamtdesign | Clean-Redesign, Hell/Dunkel, Animationen und mobile Breiten sind vorhanden; einzelne Ansichten koennen noch konsistenter und hochwertiger werden. | Visuelle Hierarchie, Abstaende, Leerzustaende und Uebergaenge screenweise nachschleifen. |
| 🟠 | Gebetszeiten | Schweizer Orte und Offline-Berechnung funktionieren; Methode und Spezialfaelle sind technisch getestet. | Fachliche Freigabe und Vergleich mit verlaesslichen Referenzwerten. |
| 🟠 | Gebetsbenachrichtigungen | Planung, Berechtigungslogik und Duplikatschutz sind implementiert. | Zustellung, verweigerte Rechte und Neuplanung auf echtem iPhone pruefen. |
| 🟠 | Moscheesuche | Suche, Kantonsfilter, Favoriten und Kartenlinks funktionieren mit einem kleinen Pilotverzeichnis. | Einrichtungen bestaetigen, Abdeckung vergroessern und datierte Jumuah-Zeiten pflegen. |
| 🟠 | Ramadan | Tagesplanung, Gebetsbezug und lokale Tagesziele sind vorhanden. | Monatsdaten, Erinnerungen, Inhalte und fachlichen Abgleich ergaenzen. |
| 🟠 | Knowledge | Lokale Quellen, Suche und Lesezeichen sind vorbereitet beziehungsweise vorhanden. | Guides redaktionell ausbauen, pruefen und mit Lernen verbinden. |
| 🟠 | Speicherung und Fehlerfaelle | Versionierung, Validierung, Migrationen und sichtbare Fehlerzustaende sind vorhanden. | Auf echten Geraeten sowie bei App-Abbruch und Speicherknappheit pruefen. |
| 🟠 | Barrierefreiheit | Touchziele, Kontraste, reduzierte Bewegung und Web-Textvergroesserung wurden geprueft. | VoiceOver, Dynamic Type, Reduce Motion und Touchgefuehl auf iPhone testen. |
| ✅ | Bedienungstests | Drei reale, anonymisierte Personen testeten die lokale Webversion am 09.11.2026; sieben priorisierte UX-Befunde wurden am 10.11. korrigiert und technisch nachgeprueft. | Einen erneuten realen Nachtest durchfuehren; bis dahin keine gemessene Verbesserung behaupten. |
| 🟠 | Sicherheit | Eingabevalidierung, Datenlimits, Bedrohungsmodell und Secret-Pruefung existieren. | Offene Risiken erneut bewerten, Abhaengigkeiten aktualisieren und produktive Datenfluesse pruefen. |
| 🟠 | Abhaengigkeiten | Das Projekt baut; der aktuelle npm-Audit enthaelt 3 moderate, 0 hohe und 0 kritische transitive `minimatch`-Meldungen in der Expo-Werkzeugkette. | Vor Distribution mit kompatiblen Updates erneut pruefen; keinen inkompatiblen Expo-52-Zwangsdowngrade ausfuehren. |
| ✅ | Dokumentation und KIP-Abgabe | Entwicklungsbericht, Expose-Abgleich, Prozessnachweise, Bedienungstest, Pruefergebnisse sowie Security-/Legal-Abgrenzung sind erstellt. | Finale PDF extern einreichen, Repository-Zugriff pruefen und Abgabe rechtzeitig abschliessen. |

## 3. Als echte Produktfunktion noch fehlend

| Status | Bereich | Was fehlt? | Abhaengigkeiten |
| --- | --- | --- | --- |
| 🔴 | Native SalahLock-Sperre | Andere Apps werden noch nicht wirklich gesperrt. | macOS/Xcode, Apple Family Controls, Entitlements, Signing, Extension und Test-iPhone. |
| 🔴 | Benutzerkonten | Keine Registrierung, Anmeldung, Kontoinhaberschaft oder Profilverwaltung. | Produktentscheidung, Auth-Anbieter, Datenschutzmodell und Backend. |
| 🔴 | Cloud-Synchronisierung | Lokale Daten werden nicht geraeteuebergreifend gesichert oder synchronisiert. | Konten, sichere API, Konfliktstrategie, Verschluesselung und Loeschkonzept. |
| 🔴 | Produktives Backend | Es gibt noch keinen produktiven Server fuer Konten, Community oder gepflegte Daten. | Hosting, Datenbank, Authentifizierung, Monitoring, Backups und Kostenkontrolle. |
| 🔴 | Community | Gruppen, Veranstaltungen, Austausch und Moderation sind keine nutzbare Funktion. | Konten, Backend, Meldesystem, Moderation, Missbrauchsschutz und Regeln. |
| 🔴 | Vollstaendige Lifestyle-Module | Student, Halal, Zakat/Finance und Janazah sind noch keine fertigen App-Bereiche. | Je Modul Inhalte, Fachreview, UI, Speicherung, Tests und gegebenenfalls Backend. |
| 🔴 | Mehrsprachigkeit | Franzoesisch und Italienisch sind nicht als fertige Uebersetzungen vorhanden. | Uebersetzungsprozess, Inhaltsreview und Layoutpruefung. |
| 🔴 | Rechtliche Produktionsunterlagen | Keine fertige Datenschutzerklaerung, Nutzungsbedingungen, Kontoloeschregeln oder vollstaendige Store-Angaben. | Endgueltige Datenfluesse und Funktionen muessen zuerst feststehen; fachkundige Rechtspruefung einplanen. |
| 🔴 | Kontorechte und Datenkontrolle | Kein Datenexport, keine Kontoloeschung, keine Sitzungsverwaltung und keine Rollen. | Benutzerkonten, Backend, Aufbewahrungsfristen und Supportprozess. |
| 🔴 | App-Store-Verteilung | Kein signierter, auf echter Hardware freigegebener iOS-Produktionsbuild. | Native Funktionen, Security/Legal, Geraetetests, Apple-Angaben und Pilotfreigabe. |

## 4. Empfohlene Reihenfolge ab jetzt

### Phase A – Vorhandenen Prototyp fertigschleifen

- [x] Drei-Personen-Bedienungstest durchfuehren.
- [x] Beobachtete Probleme nach Auswirkung priorisieren und korrigieren.
- [ ] Dashboard, Fokus, Lernen, Charakter und Einstellungen visuell vereinheitlichen.
- [ ] iPhone-Pruefung fuer Hintergrundtimer, Benachrichtigungen,
      VoiceOver, Dynamic Type und Reduce Motion durchfuehren.
- [ ] Religioese Inhalte und Gebetsberechnung fachlich pruefen lassen.

### Phase B – Sicherheit und rechtliche Grundlage fuer reale Nutzer

- [ ] Vollstaendige Dateninventur erstellen: Welche Daten entstehen wo und warum?
- [ ] Entscheiden, welche Funktionen wirklich ein Konto benoetigen.
- [ ] Bedrohungsmodell um Konten, Backend, Missbrauch und Datenverlust erweitern.
- [ ] Abhaengigkeiten, Logs, Backups, Loeschung und Supportprozess definieren.
- [ ] Datenschutzerklaerung, Nutzungsbedingungen und Store-Angaben auf Basis der
      finalen Datenfluesse erstellen und fachkundig pruefen lassen.

### Phase C – Konten und sichere Synchronisierung

- [ ] Kontoarchitektur und Authentifizierung waehlen, bevorzugt mit etabliertem
      Anbieter statt selbst gebauter Passwortspeicherung.
- [ ] Minimalprofil und Kontoinhaberschaft implementieren.
- [ ] Sichere API, Autorisierung und geraeteuebergreifende Synchronisierung bauen.
- [ ] Datenexport, Kontoloeschung und Sitzungsverwaltung implementieren.
- [ ] Erst danach Community- und andere serverabhaengige Funktionen beginnen.

### Phase D – Ausbau und Veroeffentlichung

- [ ] Moschee-, Ramadan- und Knowledge-Daten produktionsreif pflegen.
- [ ] Lifestyle-Module einzeln priorisieren statt parallel anzufangen.
- [ ] Native SalahLock-Integration auf signiertem iPhone abschliessen.
- [ ] Sicherheits-, Inhalts-, Barrierefreiheits- und Pilotpruefung wiederholen.
- [ ] App-Store-Build und begrenzten Schweizer Pilotbetrieb vorbereiten.

## 5. Wichtige Produktgrenze

Ein Konto macht die App nicht automatisch nutzerfertig. Sobald Konten und ein
Backend hinzukommen, entstehen neue Pflichten: sichere Anmeldung,
Zugriffskontrolle, Datenminimierung, Export und Loeschung, Backups,
Missbrauchsschutz, Support sowie nachvollziehbare Datenschutzinformationen.
Deshalb sollte Phase C erst beginnen, wenn die vorhandenen Kernablaeufe durch
reale Bedienungs- und Geraetetests stabil genug sind.

Diese Seite ist eine Produkt- und Entwicklungsuebersicht, keine Rechtsberatung.
Vor einer oeffentlichen Veroeffentlichung muessen die tatsaechlichen Datenfluesse
und Pflichten fuer die Schweiz und die verwendeten Plattformen fachkundig
geprueft werden.
