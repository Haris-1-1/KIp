# Personalisierter Einstieg und Schnellzugriffe

Stand: 29.10.2026

## Ziel

Beim ersten Öffnen wählt die Person ohne Standort- oder Benachrichtigungsrecht eine unterstützte Schweizer Stadt und den ersten Bereich Lernen oder Fokus. Erst wenn die Stadt in den bestehenden Einstellungen und die Auswahl im getrennten persönlichen Zustand gespeichert sind, gilt der Einstieg als abgeschlossen. Danach öffnet die App direkt den gewählten Bereich.

Installationen mit bereits gespeicherten App-Einstellungen werden als bestehende Nutzung erkannt: Ihre Stadt bleibt unverändert und der Einstieg wird im Hintergrund als abgeschlossen migriert. So erscheint der neue Erststart nicht unerwartet nach einem Update. Bei beschädigten persönlichen Daten erfolgt keine automatische Überschreibung.

Die Startseite zeigt zwei frei wählbare Schnellzugriffe aus Lernen, Fokus, Moscheen und Nachlesen. Die beiden Werte müssen bekannt und unterschiedlich sein. Ein doppelter Wert tauscht die Plätze, statt einen ungültigen Zustand zu speichern.

## Lokale Daten

`ummah-os.personal-preferences.v1` enthält ausschliesslich:

- Abschlussstatus des Einstiegs,
- bevorzugten Startbereich Lernen oder Fokus,
- zwei Schnellzugriff-IDs,
- die abschaltbare Lumi-Rückmeldung.

Der versionierte Codec lehnt unbekannte Felder, unbekannte oder doppelte Schnellzugriffe und übergrosse Daten ab. Stadt, Gebetsmethode und Fokusdauer verbleiben im bestehenden validierten Settings-Datensatz. Der neue Zustand enthält keine Zeitpunkte, Standortkoordinaten, Antworten oder App-Namen.

## Direkte Bedienwege

- Antippen der Stadt im Kopfbereich öffnet direkt die Stadtauswahl.
- Antippen der Fokusdauer im Timerkreis öffnet die vorhandenen Dauerwerte.
- Antippen der Gebetskarte zeigt Stadt, Berechnungsmethode, Zeitzone und fachliche Grenze; Stadt und Methode lassen sich von dort aus ändern.

## Grenzen und Prüfung

Der Einstieg ist ein lokaler Produktzustand, kein Konto. Er synchronisiert nicht zwischen Geräten. Die Stadt wird manuell gewählt und ist keine präzise Standortbestimmung. Erinnerungen werden im Einstieg bewusst weder aktiviert noch angefragt.

Codec, Repository, Ladefehler und Rollback nach Schreibfehler sind automatisiert geprüft. Manuell offen bleiben Erststart auf iPhone, grosse Schrift, VoiceOver, Abbruch während des Speicherns und die Verständlichkeit mit drei Personen.

Die isolierte Webprüfung `scripts/verify-personal-flow-ui.mjs` durchläuft den
frischen Einstieg bei 390 × 844 Punkten, wählt Bern und Lernen, öffnet danach
Gebetsdetails und die Fokusdauer und prüft alle Ansichten auf horizontalen
Überlauf. Der Nachweis ersetzt keine native iPhone- oder VoiceOver-Prüfung.
