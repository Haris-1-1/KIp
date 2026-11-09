# UmmahOS

**Pause the scroll. Remember your Salah.**

Mobile Muslim-Digital-Wellbeing- und Lifestyle-App. Erster Zielmarkt: **Schweiz**. Erste native Plattform: **iPhone**. Dieses Projektgeruest umfasst die gesamte Produktvision; die Funktionen werden schrittweise implementiert.

Unter **Module → Dein Charakter** lässt sich der eigene Lernbegleiter benennen und gestalten. Zwölf Level aus bestehenden Lern-XP schalten Formen, Farben, Accessoires und Welten frei; Vorschau, angelegter Look und lokale Speicherung sind getrennt. Der erste neue Look wartet bei 20 XP. Details: [Charakter und Belohnungen](docs/concepts/09-companion.md).

## Start in VS Code

Oeffne **diesen Ordner `ummah-os`** als Projekt. Das Git-Repository ist [Haris-1-1/KIp](https://github.com/Haris-1-1/KIp), Hauptbranch `main`. Die Originalunterlagen liegen zusaetzlich unveraendert im uebergeordneten Arbeitsordner.

Auf einem weiteren Rechner mit Zugriff auf das private Repository:

```powershell
git clone https://github.com/Haris-1-1/KIp.git ummah-os
cd ummah-os
```

Voraussetzung: Node.js **24.13 oder neuer innerhalb der 24er LTS-Reihe** und npm. Die App verwendet Expo SDK 58 mit React Native 0.88.

```powershell
npm ci
npm run web
```

Browser-Vorschau: die im Terminal ausgegebene lokale Adresse oeffnen.

```powershell
npm start          # Expo-Entwicklungsserver
npm run check     # TypeScript und Kernlogik-Tests
npm run build:web # Browser-Bundle als Integrationspruefung
```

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
    concepts/               Produktkonzepte aller Bereiche
    architecture/           Struktur und Abhaengigkeitsregeln
    security/               Risiken, Schutzmassnahmen, Package-Audit
    references/             Wegweiser zu den gebuendelten KIP-Quellen
  KIP relevant/             Unterlagen und Nachweise fuer Dozent und Pruefung
    01-projektunterlagen/   Urspruengliches KIP-Projektkonzept
    02-arbeitsprozess/      Entwicklungs-, Prompt- und Entscheidungsprotokoll
    03-verstaendnis-und-pruefung/ Ownership, Verifikation und Screenshots
    04-sicherheit/          Bedrohungsmodell und Abhaengigkeitspruefung
    05-quellen/             Lizenzen und weitere Abgabequellen
  assets/                   Bilder, Icons, Fonts und Audio
  .vscode/                  Projekteinstellungen fuer VS Code
```

Neue Fachlogik kommt in die passende Engine. Die UI zeigt deren Ergebnis an. Standort, Benachrichtigungen und Screen Time kommen hinter Plattform-Schnittstellen. Dadurch landet nicht alles in einer grossen `App.tsx`.

## Bereits nutzbar

- Dashboard mit lokal berechneten Gebetszeiten und Countdown für neun Schweizer Städte.
- Fokus-Demo mit konfigurierbarer Dauer, manuellem Ende und einer einstündigen Pause.
- Auswahl von Demo-Apps und Gebeten; Stadt, Modus und Dauer werden lokal gespeichert.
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

Demo-Sessions und Pause liegen im Arbeitsspeicher und enden beim Schliessen/Neuladen. Einstellungen und Lernfortschritt bleiben lokal gespeichert. Hintergrundfortsetzung der Demo prueft beim Wiederkehren die Deadline; sie ersetzt keine native Hintergrundfreigabe.

Die aktuelle UI ist Deutsch. Franzoesisch und Italienisch sind als Sprachpakete vorgesehen, noch nicht uebersetzt. Der Learning-Pool vermeidet strittige Fiqh- und Gruppenfragen und ist vollständig als `pending-scholar-review` gekennzeichnet; ein qualifiziertes islamisches Fachreview steht vor einer Veröffentlichung weiterhin aus. Schweizer Moschee-, Halal- und Janazah-Daten muessen aus bestaetigten Quellen angebunden werden.

## Sicherheit

Keine Zugangsdaten, Cloud-Synchronisierung oder Analytics im eigenen App-Code. Externe Quellen werden nur durch bewusstes Oeffnen eines Links aufgerufen. AsyncStorage ist fuer Einstellungen/Lernfortschritt gedacht, nicht fuer Secrets. Der Entwicklungsserver ist getrennt von der fertigen App zu betrachten.

Der aktuelle npm-Audit ist **nicht sauber**: 15 Meldungen mit hoher Einstufung, ueberwiegend entlang der Expo-/Metro-Werkzeugkette. Das Upgrade auf Expo SDK 58 entfernte die bisherigen moderaten Meldungen; fuer die verbleibenden Findings bietet npm weiterhin nur inkompatible Downgrades an. Vor Distribution erneut pruefen. Details: [Abhaengigkeitspruefung](KIP%20relevant/04-sicherheit/abhaengigkeiten.md).

## Stand der Gebets-Benachrichtigungen

Vorwarnung und Meldung zum Gebetsbeginn lassen sich pro Gebet einstellen. Neue und migrierte Einstellungen starten ausgeschaltet. Auf iOS und Android fragt die App die Systemberechtigung erst nach dem bewussten Button-Klick an. Nur bei `granted` werden eigene kommende UmmahOS-Gebetstermine für zwei Schweizer Kalendertage lokal geplant und bei Stadt- oder Einstellungsänderungen ersetzt; andere App-Termine bleiben unberührt. Die UI meldet eine Planung erst nach bestätigtem Scheduler-Abschluss und unterscheidet Synchronisierung und Fehler. Web zeigt nur die berechnete Zweitagesplanung, stellt aber keine System-Benachrichtigungen zu. Push-Tokens und ein Server werden nicht verwendet. Für dauerhafte Vorausplanung muss die App innerhalb dieses Horizonts erneut laufen; ein echter Gerätecheck steht noch aus.

## Stand von SalahLock

Native Automatik ist standardmäßig aus. Die pure Engine prüft Gebetsauswahl, Pause, Modus, opaque native Auswahlreferenz und die iOS-Mindestdauer von 15 Minuten. Sie bildet geplante und aktive Sessions sowie manuelle, Deadline-, Pausen-, Rechteentzugs- und Fehlerfreigaben ab. Sichtbare Demo-App-IDs werden ausdrücklich nicht als native Tokens akzeptiert. Settings v1 und v2 erhalten bei der Migration sichere SalahLock-Defaults; Settings v1 bis v3 migrieren auf das aktuelle Schema v4 mit MWL als Gebetsberechnungsstandard.

Der Plattformvertrag verlangt eine persistierte Deadline vor Aktivierung und eine idempotente manuelle oder automatische Freigabe. Der aktuelle Adapter bleibt absichtlich `unavailable`: Family Controls, `FamilyActivityPicker`, Managed Settings, Device-Activity-Extension und Entitlements sind noch nicht verbunden oder auf einem signierten iPhone verifiziert. Ein echter Custom Development Build auf iPhone ist dafür zwingend; Expo Go kann eigenen Swift-Code nicht laden.

## Weiterbauen

Die Versionsverwaltung wurde am 06.11.2026 nach Beginn der lokalen Entwicklung eingerichtet. Der erste Commit ist ein gekennzeichneter Import des bestehenden Gesamtstands. Er belegt keine frueheren Einzelcommits. Vorhandene Entwicklungsnachweise bleiben im Gesamtprotokoll erhalten. Die [Git-Historie und Anleitung fuer weitere Commits](KIP%20relevant/02-arbeitsprozess/git-history.md) beschreibt die Ausgangslage, Pruefungen und den weiteren Ablauf.

Der gesamte Umfang steht in [Produktvision](docs/concepts/01-product.md). Die Reihenfolge steht in [Roadmap](docs/roadmap.md). Der aktuelle Stand mit gruener, oranger und roter Einordnung steht unter [Produktstatus](docs/product-status.md). Die Reihenfolge ist keine Streichung von Funktionen.

Die gebuendelten Modulnachweise stehen unter [KIP relevant](KIP%20relevant/README.md). Quellenbasis ist `KIP relevant/01-projektunterlagen/UmmahOS_App-Konzept_KIP.pdf` sowie die anschliessenden Vorgaben: iPhone zuerst, Schweiz zuerst und spaeter die Archivierung der AI-Funktionen. Das ECHO-Spielbriefing aus dem uebergeordneten Ordner gehoert zu einem anderen Projekt und wurde nicht als App-Anforderung uebernommen.

Der gesamte Projektverlauf wird fortlaufend im [Gesamtprotokoll](KIP%20relevant/02-arbeitsprozess/gesamtprotokoll.md) mit fortlaufender Eintragsnummer, Projekttag, sofern bekanntem Datum, Entscheidungen, Begruendungen und Pruefungen dokumentiert. Uhrzeiten werden dort nicht erfasst.
