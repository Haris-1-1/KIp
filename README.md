# UmmahOS

**Pause the scroll. Remember your Salah.**

Mobile Muslim-Digital-Wellbeing- und Lifestyle-App. Erster Zielmarkt: **Schweiz**. Erste native Plattform: **iPhone**. Dieses Projektgeruest umfasst die gesamte Produktvision; die Funktionen werden schrittweise implementiert.

Unter **Module → Dein Charakter** lässt sich der eigene Lernbegleiter benennen und gestalten. Zwölf Level aus bestehenden Lern-XP schalten Formen, Farben, Accessoires und Welten frei; Vorschau, angelegter Look und lokale Speicherung sind getrennt. Der erste neue Look wartet bei 20 XP. Details: [Charakter und Belohnungen](docs/concepts/09-companion.md).

## Projekt ausfuehren und pruefen

Oeffne **diesen Ordner `ummah-os`** als Projekt. Das Git-Repository ist [Haris-1-1/KIp](https://github.com/Haris-1-1/KIp), Hauptbranch `main`. Die Originalunterlagen liegen zusaetzlich unveraendert im uebergeordneten Arbeitsordner.

Auf einem weiteren Rechner mit Zugriff auf das private Repository:

```powershell
git clone https://github.com/Haris-1-1/KIp.git ummah-os
cd ummah-os
```

Voraussetzung: Git, ein aktueller Browser, Node.js **24.13 oder neuer innerhalb
der 24er-LTS-Reihe** und npm. Die App verwendet Expo SDK 58 mit React Native
0.88. Python, Docker, Datenbank, `.env`-Datei und API-Schluessel werden nicht
benoetigt.

### 1. Installation

```powershell
npm ci
```

`npm ci` installiert exakt die im versionierten Lockfile festgelegten
Abhaengigkeiten.

### 2. App starten

```powershell
npm run web
```

Die im Terminal ausgegebene lokale Adresse im Browser oeffnen. Dieser eine
Befehl startet die vollstaendige Webversion; weitere Dienste sind nicht
noetig. Alternativ startet `npm start` den Expo-Entwicklungsserver. `npm run
ios` benoetigt macOS mit Xcode; Expo Go kann das eigene native SalahLock-Modul
nicht laden.

### 3. Automatische Pruefung

```powershell
npm run check
npm run build:web
npx expo-doctor
```

- `npm run check` prueft TypeScript und alle automatisierten Fachlogik-,
  Speicher-, Migrations- und Grenztests.
- `npm run build:web` erzeugt den produktionsnahen Webexport unter `dist/`.
- `npx expo-doctor` prueft die Expo-Konfiguration und kompatible
  Paketversionen.

Verifizierter Stand vom **27.11.2026**: TypeScript erfolgreich, 236/236 Tests
bestanden, Webexport erfolgreich mit 435 Modulen und Expo Doctor 20/20.

### 4. Empfohlener manueller Test

1. Erststart durchfuehren und Zuerich auswaehlen.
2. Dashboard, Gebetszeiten und Countdown pruefen.
3. Fokus-Timer starten, pausieren, fortsetzen und beenden.
4. Eine Lernrunde abschliessen; Quellen, XP und Fortschritt ansehen.
5. Charakter und kosmetische Freischaltungen oeffnen.
6. Moscheesuche, Kantonsfilter und Favoriten pruefen.
7. Ramadan-Tagesplanung oeffnen.
8. In den Einstellungen Hell/Dunkel und Berechnungsmethode wechseln.
9. Datenhinweise und den zweistufigen lokalen Datenreset ansehen.

### 5. Bekannte Testgrenzen

- Web und Expo Go sperren keine anderen Apps; SalahLock ist dort nicht
  verfuegbar.
- Benachrichtigungszustellung und native Sperre sind nicht auf einem signierten
  iPhone nachgewiesen.
- VoiceOver, echtes Dynamic Type und Reduce Motion sind nicht auf einem iPhone
  getestet.
- Religioese Inhalte und Berechnungsmethoden besitzen noch keine fachliche
  Veroeffentlichungsfreigabe.
- Es gibt keine Konten, Cloud-Synchronisierung oder produktives Backend.

## KIP-Abgabe pruefen

- [Ausfuehrliche Testanleitung in dieser README](#projekt-ausfuehren-und-pruefen)
- [Bereinigte KIP-Abgabenachweise](docs/kip-abgabe/README.md)
- [Direkte Zuordnung zu den Assessment-Schwerpunkten](docs/kip-abgabe/assessment-nachweis.md)
- [Aktueller Produktstatus](docs/product-status.md)
- [Architektur](docs/architecture/README.md)
- [Security](docs/security/README.md)

Die vollstaendige Entwicklungsbericht-PDF wird als eigenes Lieferobjekt
eingereicht. Die Unterlagen im Repository ergaenzen den Bericht mit
reproduzierbaren Prozess-, Test- und Abgrenzungsnachweisen.

## Codex im Projekt

Codex liest beim Start in diesem Ordner die Projektregeln aus `AGENTS.md`. Die projektbezogene Konfiguration unter `.codex/` verwendet GPT-5.6 Sol mit mittlerem Reasoning als Standard. Spezialisierte Unteragenten verwenden GPT-5.6 Luna High fuer leichte Arbeit, GPT-5.6 Sol Medium fuer normale Umsetzung, GPT-5.6 Sol High fuer schwierigere Arbeit und GPT-6 Astra High fuer besonders wichtige Architektur- und Security-Entscheidungen. Parallele Agenten sind auf drei begrenzt.

Nach Aenderungen an `.codex/` eine laufende Codex-CLI-Sitzung neu starten, damit die Konfiguration sicher neu geladen wird.

Die Browser-Version dient als Vorschau. Echtes iPhone-App-Blocking benoetigt die native Integration und einen passenden iOS-Build. Der iOS-Quellcodebereich ist als lokales Expo-Modul vorbereitet und fuer Expo-Autolinking konfiguriert; Pod-Install, Xcode-Kompilierung, Signing, Entitlements und der Test auf einem echten iPhone stehen noch aus. Details: [native/ios](native/ios/README.md).

## Lokale Entwicklungsdateien

Die mobile UmmahOS-App verwendet TypeScript und Expo; eine Python-Umgebung wird nicht benötigt. `node_modules`, `.expo`, `dist`, lokale npm-Caches und isolierte Browser-Testprofile sind reproduzierbare Entwicklungsdateien und deshalb über `.gitignore` ausgeschlossen. `node_modules` bleibt lokal erhalten, damit das Projekt ohne erneute Installation weiterläuft.

## Wo gehoert welcher Code hin?

```text
ummah-os/
  App.tsx                   Kleiner Einstiegspunkt
  src/
    ui/                     Screens, Komponenten, Farben, Darstellung
    application/            App-Zustand und Zusammenspiel der Module
    core/                   Gemeinsame Datentypen und Standardwerte
    config/                 Schweiz-, Sprach- und Plattformvorgaben
    engines/                Reine, testbare Fachlogik
      prayer/               Gebetszeiten-Provider
      focus/                Fokusdauer, Pause, Ablauf und Startregeln
      learning/             Quiz-Auswertung, XP und Schweizer Tagesgrenzen
    features/               Eigener Bereich fuer jedes Produktmodul
      learning/             Fragenpool und Quiz
      gamification/         XP, Ranks und Fortschritt
      mosques/              Mosque & Jumuah
      ramadan/              Ramadan-Tagesmodell
      knowledge/            Quellen und Suche
      student/              Aufgaben und Lernbloecke
      halal/                Orte, Produkte und Nachweise
      finance/              Zakat & Finance in CHF
      community/            Veranstaltungen und Moderation
      janazah/              Kontakte und Quellen
    platform/               Schnittstellen zu Betriebssystem-Funktionen
      ios/                  Screen-Time-Vertrag
      blocking/             App-Sperren
      notifications/        Lokale Benachrichtigungen
      location/             Standortzugriff
    security/               Eingabevalidierung und technischer Wegweiser
    data/                   Lokaler Speicher, Versionierung und Decoder
    i18n/                   Vorbereitung weiterer Sprachpakete
  native/ios/                Handgeschriebener Swift-Code fuer iPhone
  services/api/              Separater Bereich fuer das Community-Backend
  archiv/ai/                 Pausierter Chatbot-/AI-Bereich
  tests/                    Tests fuer Fachlogik und Datengrenzen
  docs/
    README.md               Wegweiser fuer Produkt-, Design-, Security- und KIP-Unterlagen
    concepts/               Produktkonzepte aller Bereiche
    architecture/           Struktur und Abhaengigkeitsregeln
    security/               Risiken, Schutzmassnahmen, Package-Audit
    references/             Quellen, Lizenzen und historische Designreferenzen
    kip/                    Produktnahe KIP-Nachweise; Hauptdokumentation bleibt extern
  nachweise/                Screenshots und Berichte, nach Prueflauf gruppiert
  scripts/                  Wiederholbare Build- und UI-Pruefungen
  assets/                   Bilder, Icons, Fonts und Audio
  .vscode/                  Projekteinstellungen fuer VS Code
```

Neue Fachlogik kommt in die passende Engine. Die UI zeigt deren Ergebnis an. Standort, Benachrichtigungen und Screen Time kommen hinter Plattform-Schnittstellen. Dadurch landet nicht alles in einer grossen `App.tsx`.

## Bereits nutzbar

- Dashboard mit lokal berechneten Gebetszeiten und Countdown für neun Schweizer Städte.
- Fokus-Timer mit konfigurierbarer Dauer, Pause, Fortsetzung, manuellem Ende und einer einstündigen Startpause.
- Auswahl von Beispiel-Apps und Gebeten; Stadt, Modus und Dauer werden lokal gespeichert. Die Beispielauswahl sperrt keine Apps.
- Schweizer Staedte als Schnellwahl; CHF und `Europe/Zurich` als Markt-Konfiguration.
- Moduluebersicht fuer zehn aktive Erweiterungsbereiche; der AI-/Chatbot-Bereich liegt separat im Archiv.
- Quellenbasierter Pool mit 28 Quran-belegten Fragen in sieben Kategorien, lokal gespeichertem Fortschritt, XP und Learning Streak.
- Pro Frage einmal pro Schweizer Kalendertag eine Wertung; Ranks von Explorer bis Mastery.
- Durchsuchbare Knowledge-Quellen mit Links.
- Lokales Schweizer Moschee-Pilotverzeichnis mit sechs quellenbelegten Adressentwürfen, Suche, Kantonsfiltern, Favoriten und Apple-Kartenlinks.
- Ramadan-Tagesplanung mit berechneten Orientierungszeiten und freiwilligen lokalen Tageszielen für höchstens 30 gewählte Tage.

## Implementierungsstand ehrlich einordnen

Das ist das **erste Geruest**, noch keine fertige Gesamt-App. Echte Gebetszeiten und die kommenden Benachrichtigungstermine werden offline für den Schweizer Ortskatalog berechnet. Lokale Zustellung ist auf iOS und Android über `expo-notifications` angebunden und beginnt erst nach ausdrücklicher Systemberechtigung; Web bleibt eine Vorschau ohne Systemzustellung. SalahLock hat eine testbare Planungs-, Pausen- und Freigabelogik, aber noch keinen angebundenen nativen iPhone-Adapter. Expo Go und Web sperren deshalb keine Apps und zeigen `unavailable`. Weitere Methoden, lokale Anpassungen und die native OS-Sperre sind noch zu implementieren. Die anderen aktiven Module haben eigene Bereiche, Datenmodelle und dokumentierte Funktionen; noch keine vollständigen Screens/Integrationen. Community hat noch keinen Server. Fachliche Freigabe der Gebetsmethode und des religiösen Fragenpools steht aus.

Ask Ummah AI, Chatbot und intelligente AI-Planung sind wegen unberechenbarer API-Kosten pausiert. Die Unterlagen und der vorbereitete Vertrag bleiben unter [archiv/ai](archiv/ai/README.md) erhalten, werden aber nicht in die App eingebunden.

Fokus-Timer-Sitzungen werden lokal gespeichert und nach erneutem Oeffnen aus ihren Zeitpunkten wiederhergestellt. Die einstündige Startpause liegt im Arbeitsspeicher und endet beim Schliessen/Neuladen. Einstellungen und Lernfortschritt bleiben lokal gespeichert. Die Wiederherstellung des Fokus-Timers prueft beim Wiederkehren die Deadline; sie ersetzt keine native Hintergrundfreigabe oder App-Sperre.

Die aktuelle UI ist Deutsch. Franzoesisch und Italienisch sind als Sprachpakete vorgesehen, noch nicht uebersetzt. Der Learning-Pool vermeidet strittige Fiqh- und Gruppenfragen und ist vollständig als `pending-scholar-review` gekennzeichnet; ein qualifiziertes islamisches Fachreview steht vor einer Veröffentlichung weiterhin aus. Schweizer Moschee-, Halal- und Janazah-Daten muessen aus bestaetigten Quellen angebunden werden.

## Sicherheit

Keine Zugangsdaten, Cloud-Synchronisierung oder Analytics im eigenen App-Code. Externe Quellen werden nur durch bewusstes Oeffnen eines Links aufgerufen. AsyncStorage ist fuer Einstellungen/Lernfortschritt gedacht, nicht fuer Secrets. Der Entwicklungsserver ist getrennt von der fertigen App zu betrachten.

Der aktuelle npm-Audit ist **nicht vollstaendig sauber**: 3 transitive Meldungen
mit mittlerer Einstufung betreffen `minimatch` in der Expo-Werkzeugkette; hohe
oder kritische Meldungen liegen nicht vor. Der von npm angebotene Force-Fix
wuerde inkompatibel auf Expo 52 zurueckstufen und wurde deshalb nicht
ausgefuehrt. Vor einer Distribution erneut pruefen. Details:
[Abhaengigkeitspruefung](docs/security/dependency-audit.md).

## Stand der Gebets-Benachrichtigungen

Vorwarnung und Meldung zum Gebetsbeginn lassen sich pro Gebet einstellen. Neue und migrierte Einstellungen starten ausgeschaltet. Auf iOS und Android fragt die App die Systemberechtigung erst nach dem bewussten Button-Klick an. Nur bei `granted` werden eigene kommende UmmahOS-Gebetstermine für zwei Schweizer Kalendertage lokal geplant und bei Stadt- oder Einstellungsänderungen ersetzt; andere App-Termine bleiben unberührt. Die UI meldet eine Planung erst nach bestätigtem Scheduler-Abschluss und unterscheidet Synchronisierung und Fehler. Web zeigt nur die berechnete Zweitagesplanung, stellt aber keine System-Benachrichtigungen zu. Push-Tokens und ein Server werden nicht verwendet. Für dauerhafte Vorausplanung muss die App innerhalb dieses Horizonts erneut laufen; ein echter Gerätecheck steht noch aus.

## Stand von SalahLock

Native Automatik ist standardmäßig aus. Die pure Engine prüft Gebetsauswahl, Pause, Modus, opaque native Auswahlreferenz und die iOS-Mindestdauer von 15 Minuten. Sie bildet geplante und aktive Sessions sowie manuelle, Deadline-, Pausen-, Rechteentzugs- und Fehlerfreigaben ab. Sichtbare Demo-App-IDs werden ausdrücklich nicht als native Tokens akzeptiert. Settings v1 und v2 erhalten bei der Migration sichere SalahLock-Defaults; Settings v1 bis v3 migrieren auf das aktuelle Schema v4 mit MWL als Gebetsberechnungsstandard.

Der Plattformvertrag verlangt eine persistierte Deadline vor Aktivierung und eine idempotente manuelle oder automatische Freigabe. Der aktuelle Adapter bleibt absichtlich `unavailable`: Family Controls, `FamilyActivityPicker`, Managed Settings, Device-Activity-Extension und Entitlements sind noch nicht verbunden oder auf einem signierten iPhone verifiziert. Ein echter Custom Development Build auf iPhone ist dafür zwingend; Expo Go kann eigenen Swift-Code nicht laden.

## Weiterbauen

Die Versionsverwaltung wurde am 06.11.2026 nach Beginn der lokalen Entwicklung eingerichtet. Der erste Commit ist ein gekennzeichneter Import des bestehenden Gesamtstands und belegt keine frueheren Einzelcommits. Weitere Aenderungen sollen zeitnah, zusammenhaengend und mit konkreten Nachrichten dokumentiert werden.

Der gesamte Umfang steht in [Produktvision](docs/concepts/01-product.md). Die Reihenfolge steht in [Roadmap](docs/roadmap.md). Der aktuelle Stand mit gruener, oranger und roter Einordnung steht unter [Produktstatus](docs/product-status.md). Die Reihenfolge ist keine Streichung von Funktionen.

Kurs-, Abgabe- und Reflexionsunterlagen werden getrennt vom Produktrepository
verwaltet. Dieses Repository bleibt dadurch auf App-Code, Produktkonzepte,
technische Dokumentation und reproduzierbare Pruefungen ausgerichtet.
