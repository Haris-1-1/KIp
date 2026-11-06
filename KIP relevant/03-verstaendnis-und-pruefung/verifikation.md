# Pruefung des Geruests · aktualisiert 21.10.2026

## Automatisiert

- `npm run typecheck`: bestanden.
- `npm test`: **156 Tests bestanden**, keine Fehler oder übersprungenen Tests.
- `npm run build:web`: erfolgreich; Metro hat das Browser-Bundle exportiert.

Ergänzung Tagesmissionen und Level-Reise (21.10.2026, Eintrag 45): Der abschliessende Hauptlauf `npm.cmd run check` bestand mit TypeScript und 156/156 Tests. Zehn neue Tests prüfen bestätigte Tagesantworten inklusive falscher Erstantwort, Wiederholungen, alte/fremde IDs, reduzierte/leere Fragenkataloge, Teil-/Vollabschluss, Schweizer Mitternacht, die doppelte Herbststunde, unveränderte XP und Speicherfehler mit Retry. `npm.cmd run build:web` exportierte erfolgreich 367 Module. Die Level-Reise bietet alle Stufen und eine lokale Avatarvorschau in der ausgewählten Zeile. Tagesmissionen bleiben bis zum Öffnen kompakt und werden bei Ladefehlern nicht als leerer Fortschritt angezeigt. Diese UI-Eigenschaften wurden im Code geprüft; ein neuer interaktiver Browser-/iPhone-Nachweis wurde nicht durchgeführt. Kleine Breiten, grosse Schrift, Screenreader, Vorschau/Anlegen und Tageswechsel in der laufenden App bleiben manuell zu prüfen.

iOS-inspirierte Designverfeinerung (20.10.2026): Das gemeinsame Theme verwendet ruhigere, weitgehend rahmenlose Flächen, feinere Typografie, leichtere Buttons und Eingaben, eine kompaktere Bottom-Navigation und Schatten nur für Hero-Karten. Kategorienfilter und Modulaktionen sind kompakter, behalten aber mindestens 44 Punkte hohe Ziele. Das Dashboard verzichtet auf die dekorative Bogen-/Sonnengrafik und stellt Gebetsname und Uhrzeit in den Mittelpunkt. `npm.cmd run check` bestand mit 112/112 Tests; `npm.cmd run build:web` exportierte 273 Module. `scripts/verify-design-ui.mjs` bestand mit allen acht Ergebnisgruppen bei 390 x 844 und 1280 x 900 ohne horizontalen Überlauf. `nachweise/dashboard-mobile.png`, `nachweise/modules-overview-mobile.png` und `nachweise/settings-sections-mobile.png` wurden visuell geprüft; Hierarchie, Kontrast, Navigation, Umbrüche und Statushinweise blieben lesbar. Der Nachher-Export der Vergleichsseite wurde aktualisiert.

Erweiterung Moschee-Pilotverzeichnis (20.10.2026): Vier weitere Name-/Adressentwürfe aus offiziellen Primärquellen ergänzen den Bestand auf sechs Einrichtungen in BE, BS, GE, LU, VD und ZH. Alle Einträge bleiben `draft`; Sprachen und Jumuah-Zeiten sind bewusst leer. Ein neuer Test prüft die Suche über Einrichtungs- und politische Ortsnamen (Lausanne/Prilly sowie Zürich/Glattbrugg). `npm.cmd run check` bestand mit 112/112 Tests; `npm.cmd run build:web` exportierte 272 Module. Der isolierte Browserlauf `scripts/verify-mosques-ui.mjs` bestätigte Suche, Kantonsfilter, Leerzustände, Favoriten samt Reload und Entfernung, sichtbaren Speicherfehler, Erhalt korrupter Daten sowie Mobil-/Desktop-Layout ohne horizontalen Überlauf. Die vier aktualisierten Moschee-Screenshots wurden visuell geprüft; Pilottext, sechs Kantonsfilter, Karten und Bedienelemente blieben lesbar.

UI-Nachprüfung Design, Module, Einstellungen und Ramadan (20.10.2026): Der reproduzierbare Lauf `scripts/verify-design-ui.mjs` prüfte den Web-Export in einem isolierten Edge-Profil bei **390 x 844** und **1280 x 900**. Bestätigt wurden alle fünf Modulfilter samt Trefferzahlen, die Trennung von nutzbaren Prototypen und vorbereiteten Konzepten, voneinander unabhängige Einstellungsabschnitte, Scrollrücksetzung bei Tab- und Modulwechseln sowie der Ramadan-Ablauf mit gültiger und ungültiger Eingabe, unverändertem letzten gültigen Plan, Vor-/Zurücknavigation, Heute und den Grenzen 2000/2099. Der erweiterte Lauf wählte außerdem ein Preset-Ziel, markierte es erledigt, speicherte ein eigenes Ziel, bestätigte beides nach Reload und löschte alle Tagesziele über die zweistufige Bestätigung. Der DOM-Messlauf fand in beiden Viewports keinen horizontalen App-Überlauf. Die Bilder wurden anschließend tatsächlich visuell geprüft; Texte, Karten, Buttons, Navigation, der geöffnete native Statusabschnitt, die Ramadan-Orientierungszeiten und die Tageszielkarte blieben lesbar. Nachweise: `nachweise/modules-overview-mobile.png`, `nachweise/modules-overview-desktop.png`, `nachweise/settings-sections-mobile.png`, `nachweise/ramadan-mobile.png` und `nachweise/ramadan-goals-mobile.png`. Der Nutzer bestätigte anschließend, dass die bereitgestellte Web-Vorschau auf seinem iPhone sichtbar war und funktionierte. Dieser Nutzernachweis belegt weder einen nativen Build noch eine dokumentierte Prüfung von Safe Areas, dynamischer iOS-Systemschrift oder System-Benachrichtigungen; diese Punkte bleiben getrennt offen.

Ergänzung freiwillige Ramadan-Tagesziele (20.10.2026): Sieben neue Tests prüfen Auswahl und Umschalten, Erhalt des Status identischer Ziele, Entfernung leerer Tage, unbekannte Zielschlüssel, strikte ISO-Daten 2000 bis 2099, normalisierten und begrenzten eigenen Kurztext, die 30-Tage-Grenze sowie den versionierten Codec gegen unbekannte, korrupte, übergroße und mehrdeutige Daten. Der gespeicherte Zustand enthält nur Kalendertag, Zielkennung beziehungsweise eigenen Kurztext und den Offen-/Erledigt-Wert; keine Uhrzeit, Änderungshistorie, Monatsbehauptung, Analytics oder Frömmigkeitswertung. `npm.cmd run check` bestand mit TypeScript und 111/111 Tests; `npm.cmd run build:web` exportierte 273 Module erfolgreich. Der isolierte Browserlauf bestätigte Preset, eigenes Ziel, Status, Reload-Persistenz, zweistufige Löschung und schmales Layout. Screenshot: `nachweise/ramadan-goals-mobile.png`.

Fortsetzung Design (20.10.2026): Modulübersicht mit Kategorienfilter, Prototyp-/Konzeptgruppen und flexiblen Karten ergänzt. Einstellungen gliedern Benachrichtigungen und native Automatik in zugänglich aufklappbare Abschnitte; Status und fehlende verifizierte Sperrfähigkeit bleiben im geschlossenen Zustand sichtbar. Navigation setzt die Scrollposition bei Tab-, Modul- und Lernpfadwechsel zurück. `npm.cmd run check` bestand mit 104/104 Tests; nach der finalen Statuszusammenfassung bestanden Typecheck und Web-Build erneut (270 Module). Vergleichsexport aktualisiert. Lokale App auf Port 8085, Vergleich auf 8084 und Nachher-Seite lieferten HTTP 200. Der angefragte Browserstart über die Standard-URL-Zuordnung wurde erfolgreich ausgeführt. Das belegt den Öffnungsauftrag, keine visuelle Prüfung der dargestellten Seite.

Designüberarbeitung (20.10.2026): Gemeinsames Theme, Header, Bottom-Navigation, Button-Zustände und Dashboard wurden überarbeitet. `npm.cmd run check` bestand mit 104/104 Tests; nach der abschließenden Anpassung von Umbrüchen und Tab-Schrift bestanden Typecheck und Web-Export erneut. Die Vergleichsseite unter `nachweise/design/index.html` bindet den gesicherten Vorher-Export und den getrennten Nachher-Export ein. HTTP-Prüfung über Port 8084 bestätigte Status 200 für Vergleichsseite, beide App-Seiten und beide jeweils referenzierten JavaScript-Bundles. Die Überprüfung der dynamischen Darstellung und Screenshots ist noch offen; HTTP und Bundle sind kein visueller Nachweis. Der frühere Computer-Use-Versuch endete an der URL-Sicherheitsprüfung und wurde in diesem Block nicht wiederholt. Einzelheiten: `docs/concepts/design-refresh.md`.

Tests betreffen: Fokus-Deadline, Hintergrundrückkehr, Reminder/Apps/Pause, Settings-Validierung und -Codec, vier dokumentierte lokale Winkelmethoden für Schweizer Gebetszeiten, MWL-Referenzen für neun Schweizer Städte, Winter/Sommer, `Europe/Zurich`-DST und Tageswechsel, ehrliche OS-Adapter-Fehler, Quiz-XP-/Tagesgrenzen, Learning Streaks und den Ausschluss des archivierten AI-Moduls aus der aktiven App.

Ergänzung Ramadan-Tagesplanung (20.10.2026): Fünf Tests prüfen die Übernahme von Fajr/Maghrib aus dem Schweizer Provider, verstrichene Dauer, Methodenwechsel, Schalt-/Monats-/Jahresgrenzen, beide Sommerzeitwechsel sowie ungültige Daten, Orte, Methoden, Offsets und Bereichsgrenzen von 2000 bis 2099. `npm.cmd run check` besteht mit TypeScript und 104/104 Tests. Die Ansicht zeigt Datumseingabe, Tagesnavigation, aktuelle Settings, Quellen und ausstehenden fachlichen Review; sie bestätigt keine Ramadan-Monatsdaten und speichert keine Fastenhistorie. Die Browser-Inventur lieferte keine Browser; das Öffnen des integrierten Browsers scheiterte mit „Browser is not available: iab“. Deshalb sind Bedienung, Fehlerzustand, Mitternachtswechsel, Methodenwechsel und kleines Layout noch nicht visuell bestätigt. Frühere Browsernachweise anderer Module gelten nicht für diesen neuen Screen.

Ergänzung Gebetsberechnungsmethoden: MWL bleibt der unveränderte Standard. Egyptian, Karachi und ISNA sind als reine, dokumentierte Fajr-/Isha-Winkelmethoden auswählbar; minutenbasierte Isha-Methoden bleiben ausgeschlossen. Auswahl, Berechnung des nächsten Gebets, Tagesliste und Benachrichtigungsgrundlage verwenden denselben Provider. Settings v1 bis v3 migrieren auf MWL, v4 persistiert die Auswahl, und unbekannte sowie manipulierte Methoden werden abgelehnt. Die technische Prüfung ist keine religiöse oder fachliche Freigabe. Der Browsercheck der Auswahl, Winkelanzeige, Tageszeiten und Persistenz wurde am 19.10.2026 nachgeholt; der iPhone-Check bleibt offen.

Ergänzung Fokus-Statistik: Abgeschlossene, vorzeitig beendete und pausierte Demo-Sitzungen werden als getrennte Aktivität behandelt; nur die tatsächlich verstrichene Zeit wird summiert. Schweizer Abschlusstag, Sieben-Tage-Fenster, 30-Tage-Aufbewahrungsgrenze, ungültige Ergebnisfolgen, ungültige Statistikfenster sowie gültige, doppelte, negative, unbekannt versionierte und übergrosse Speicherdaten sind automatisiert geprüft. Der Codec-Nachweis bestätigt, dass weder Demo-App-ID noch einzelner Startzeitpunkt persistiert werden. Die Oberfläche beschreibt ausdrücklich, dass Sitzungsaktivität und nicht Frömmigkeit ausgewertet wird, und bietet lokale Löschung. `npm.cmd run check` bestand am 18.10.2026 mit 72 von 72 Tests; `npm.cmd run build:web` exportierte das Browser-Bundle erfolgreich. Der interaktive Browsercheck der Karte wurde am 19.10.2026 nachgeholt; der iPhone-Check bleibt offen.

Am 18.10.2026 wurde der visuelle Fokus-Statistik-Check erneut vorbereitet. Der lokale Expo-Webserver startete, aber die Computer-Use-Laufzeit stellte weder einen integrierten Browser noch Edge bereit. Deshalb wurde kein visueller Erfolg behauptet; der interaktive Browser- oder iPhone-Nachweis bleibt offen.

Ergänzung Learning-Pool: 28 Fragen in sieben Kategorien sind auf eindeutige IDs, genau vier eindeutige Antworten, gültige Antwortindizes, vollständige Kategorien, direkte Quran-Verslinks, ausschließlich ausstehenden Fachreviewstatus und das Fehlen definierter abwertender oder Frömmigkeit bewertender Formulierungen geprüft. Negativtests decken Duplikate, fehlende Quellen, unsichere oder fremde Links und einen fälschlich als geprüft ausgegebenen Status ab. Die technische Prüfung ersetzt kein islamisches Fachreview.

Ergaenzung Lernpfade und Daily Challenge: Drei Lernpfade mit sieben Schritten decken alle Kategorien und alle 28 Fragen genau einmal ab. Pfadfortschritt, leere Schritte sowie ungueltige und fremde Fortschrittsschluessel sind getestet. Die Challenge-Auswahl ist fuer denselben Schweizer Kalendertag stabil, wechselt am Folgetag und wird fuer Winter- und Sommermitternacht sowie beide DST-Wechseltage in `Europe/Zurich` geprueft. Ungueltige Zeitpunkte, Datumswerte und leere Fragenpools werden abgewiesen.

Ergaenzung Achievements und perfekte Runden: Eine perfekte Runde umfasst genau einen gestarteten Lernpfad-Schritt, denselben Schweizer Kalendertag und ausschließlich richtige Erstantworten auf alle zugehörigen Fragen. Erfolg, eindeutige Speicherung, fehlende Bonus-XP, falsche und wiederholte Antworten, Fremdfragen, Tageswechsel, leere und doppelte Fragenumfänge sowie ungültige Schritt-IDs sind getestet. Extern konstruierte Abschlusszustände mit ungültigem Datum, Schritt oder inkonsistenten Fragen-/Antwortmengen werden nicht persistiert. Bereits am selben Tag beantwortete Schrittfragen sperren einen irreführenden Neustart bis zum nächsten Schweizer Tag. Learning-v1-Daten migrieren ohne erfundene Rundennachweise; korrupte, ungültige und doppelte Nachweise werden abgelehnt. Achievements werden aus korrekten Antworten, Pfadabschluss und eindeutigen Rundennachweisen abgeleitet und enthalten keine Frömmigkeitsbewertung.

Ergaenzung kosmetisches Lernlicht: Sechs feste XP-Grenzen, exakte Grenzwechsel, Fortschritt innerhalb der Stufe, nächste Freischaltung, Höchststufe und ungültige XP sind automatisiert geprüft. Ein Texttest schließt definierte religiöse Rang- und Gegenstandsbegriffe aus den kosmetischen Stufen aus. „Lumi“ ist eine abstrakte code-native Lichtform; Stufen und Paletten werden nur aus bestehenden XP abgeleitet und verändern das Learning-v2-Speicherschema nicht. Die Learning-UI ergänzt zugängliche Level- und Quiz-Fortschrittsbalken sowie visuell getrenntes Richtig-/Weiterlernen-Feedback. `npm.cmd run check` bestand am 17.10.2026 mit 66 von 66 Tests; `npm.cmd run build:web` exportierte das Web-Bundle erfolgreich. Ein neuer manueller Browser- oder iPhone-Check dieser visuellen Änderung wurde nicht durchgeführt.

Ergaenzung Gebets-Benachrichtigungen: Die pure Planung fuer Vorwarnung und exakten Beginn, Sortierung, eindeutige IDs, vergangene Zeitpunkte, Einstellungen pro Gebet und Settings-v1-Migration sind automatisiert geprueft. Der mockbare Expo-Adapter ist fuer Permission-Grenze, selektives Ersetzen eigener Termine und Rollback geprueft. iOS-/Android-Zustellung auf echter Hardware ist noch nicht verifiziert; Web bleibt absichtlich ohne Systemzustellung.

Ergaenzung SalahLock: Automatik-Opt-in, opaque native Auswahlreferenz, Ausschluss der Demo-App-IDs, iOS-Mindestdauer, Planerstellung, Pause, Aktivierung, Deadline- und manuelle Freigabe, Rechteentzug, Adapterfehler, ungueltige Daten sowie Settings-v1/v2-zu-v3-Migration sind automatisiert geprueft. Der unverbundene Adapter lehnt Auswahl, Planung und Freigabe ab und meldet `unavailable`. Der vorbereitende iOS-Auswahladapter trennt Autorisierung, Auswahl und Sperrfähigkeit, reicht nur opake Referenz und getrennte Anzahlen weiter und lehnt Planung weiterhin hart ab. Freigabe ist ausschließlich als eng bestätigter, weiterhin `unverified` markierter release-only Pfad des eigenen Stores erlaubt. Tests unterscheiden Picker-Abbruch, bestätigte Leerung und Auswahl; bei Anwendung auf den neuesten Settings-Stand bleiben parallel geänderte Werte erhalten. Die UI behauptet Notification-Planung erst nach erfolgreichem Scheduler-Abschluss und weist den Zweitageshorizont aus.

Ergänzung native SalahLock-Freigabevorbereitung: `scheduleRestriction` bleibt in Swift und TypeScript hart gesperrt; weder Modul noch Monitor-Vorlage enthalten eine Shield-Zuweisung. Statische Quelltexttests prüfen exakte Planfelder, bekannte Gebete, kanonische UUID-Auswahlreferenz, ganzzahlige Millisekunden, 15- bis 120-Minuten-Dauer, 48-Stunden-Horizont und überlaufsichere Arithmetik. Sie prüfen außerdem das versionierte 64-KiB-Journal, atomaren vollständigen Dateischutz, Generationenvergleich gegen stale Callbacks, den festen eigenen Managed-Settings-Store, das Stoppen nur eigener Activity-Namen, den leeren Monitor-Startcallback und die erneute Autorisierungsprüfung nach dem Picker-`await`. Der release-only Bridgepfad akzeptiert nur die enge native Bestätigung für den UmmahOS-Store und bleibt `unverified`.

## Browser

- Dashboard und alle vier Tabs geoeffnet.
- Schweizer Stadt Bern und eine Minute Fokusdauer gespeichert; nach Neuladen erhalten.
- Fokus-Demo gestartet; nach Ablauf automatisch beendet.
- Pause aktiviert; Startbutton waehrend der Pause deaktiviert; Pause wieder aufgehoben.
- Gesamte Moduluebersicht und Quiz geoeffnet.
- Nach der Archivierung: Moduluebersicht enthaelt keinen AI-/Chatbot-Eintrag mehr.
- Richtige Antwort gab 10 XP; Fortschritt nach Neuladen erhalten.
- Dieselbe Antwort am selben Tag erneut gegeben; keine zusaetzlichen XP.
- Dashboard bei **390 x 844** und in normaler Browserbreite visuell kontrolliert.
- Vorschau wieder auf Zuerich und 15 Minuten Fokus gestellt. Quiz-Testfortschritt (10 XP) bleibt nur im lokalen Speicher dieser Browser-Vorschau.
- Erweiterte Learning-UI am 17.10.2026 erneut in Edge bei **1280 x 900** und **390 x 844** gerendert. Daily Challenge, drei Lernpfade, Pfadauswahl, Antwortfeedback, Quellenhinweis und untere Navigation waren sichtbar und ohne horizontalen Layoutueberlauf bedienbar. Der isolierte Pruefbrowser erhielt 10 XP fuer die richtige Testantwort; dies veraendert keine produktiven Nutzerdaten.

Screenshots des aktuellen Learning-Checks: `nachweise/learning-desktop.png`, `nachweise/learning-mobile.png`, `nachweise/learning-mobile-path.png` und `nachweise/learning-mobile-feedback.png`.

Screenshots des mobilen Achievement-Checks bei **390 x 844**: `nachweise/achievements-mobile.png` und `nachweise/perfect-round-mobile.png`. Achievement-Liste, Rundenstand, Regeln, Fragen, Quellenhinweis und untere Navigation blieben ohne app-eigenen horizontalen Ueberlauf lesbar und erreichbar.

Das kosmetische Lernlicht und das neue Quizfeedback wurden am 17.10.2026 zusätzlich in einem isolierten lokalen Edge-Profil bei **1280 x 900** und mit emulierten **390 x 844** geprüft. Lumi, Leveltitel, XP-Leiste, Streak, Achievements, Tagesquiz, Feedbackfläche, Quellenhinweis und untere Navigation blieben lesbar und ohne app-eigenen horizontalen Ueberlauf. Die Entwicklungsanzeige unten links gehört zu Expo und nicht zum exportierten App-UI. Aktuelle Nachweise: `nachweise/learning-light-desktop.png`, `nachweise/learning-light-mobile.png` und `nachweise/learning-light-feedback-mobile.png`.

Am 19.10.2026 wurden Fokus-Statistik und Gebetsmethodenauswahl in einem isolierten Edge-Profil interaktiv geprüft. Bei **390 x 844** wurden eine Sitzung vorzeitig beendet, eine zweite aktive Sitzung pausiert und die Pause wieder aufgehoben; die Karte zeigte danach getrennt `1 vorzeitig beendet` und `1 pausiert`. Die Auswahl wurde von MWL auf Egyptian geändert und blieb nach Neuladen erhalten. Winkeltext und Dashboard wechselten gemeinsam; für den Prüftag änderte sich Fajr von 06:08 auf 05:59 und Isha von 20:08 auf 20:11, während Dhuhr, Asr und Maghrib unverändert blieben. Der DOM-Messlauf fand weder bei **390 x 844** noch bei **1280 x 900** horizontalen App-Ueberlauf. Der reproduzierbare CDP-Prüflauf liegt in `scripts/verify-web-ui.mjs`; Screenshots: `nachweise/focus-statistics-mobile.png`, `nachweise/focus-statistics-interaction-mobile.png`, `nachweise/prayer-method-egyptian-mobile.png`, `nachweise/prayer-method-egyptian-dashboard-mobile.png` und `nachweise/prayer-method-egyptian-desktop.png`.

Am 20.10.2026 wurde die offene Nachprüfung der Designfortsetzung abgeschlossen. `scripts/verify-design-ui.mjs` bediente Filter, Einstellungsabschnitte und Ramadan-Datumsauswahl im isolierten Browser und kontrollierte die Scrollrücksetzung des React-Native-Web-Scrollbereichs direkt. Die vier aktuellen Screenshots wurden visuell beurteilt; es zeigte sich kein korrekturbedürftiger Darstellungsfehler. Der erste Skriptversuch erwartete zu streng ein serialisiertes `aria-expanded="false"`; React Native Web lässt den falschen Wert in diesem Export weg. Der Nachweis verwendet deshalb die wechselnden zugänglichen Öffnen-/Schliessen-Labels und die tatsächliche Sichtbarkeit des Abschnittsinhalts.

## Mosque/Jumuah – aktueller Nachweis

Ergänzung Mosque/Jumuah vom 19.10.2026: Neun neue Tests decken alle Kantonscodes, strikte Datums-/Zeitgrenzen, ungültige Quellenlinks, Akzent- und Stadtalias-Suche, kombinierte Filter, Schweizer Freitags-/DST-Grenzen, Review-/Gültigkeitsstatus, Kartenkodierung, Favoriten-Codec samt Größenlimit und das tatsächliche Pilotverzeichnis ab. `npm.cmd run check` bestand mit 99/99 Tests und TypeScript; `npm.cmd run build:web` exportierte erfolgreich.

Der interaktive Nachweis wurde am frisch exportierten `dist` durchgeführt, weil der bereits laufende Expo-Server im Prüfbrowser eine leere Seite lieferte. `scripts/verify-mosques-ui.mjs` bestand mit acht bestätigten Ergebnisgruppen: Suche (Genf → Genève), Kantonsfilter, leere Suche/fehlende Favoriten, Favorit nach Reload, Entfernen, simulierter Schreibfehler ohne falsche Erfolgsanzeige, unverändert erhaltener korrupter Speicher mit deaktivierten Favoritenaktionen sowie mobile/desktop Darstellung ohne gemessenen horizontalen Überlauf. Screenshots bei 390 x 844 und 1280 x 900: `nachweise/mosques-mobile.png`, `nachweise/mosques-favorite-mobile.png`, `nachweise/mosques-empty-mobile.png`, `nachweise/mosques-desktop.png`; Startansicht, Eintragskarte und Desktop wurden zusätzlich visuell geprüft. Die Prüfung nutzte ein isoliertes Edge-Profil und nur den eigenen Favoritenschlüssel. Externe Links wurden technisch erzeugt/geprüft, aber keine Kontaktformulare versendet und kein iPhone-Kartenaufruf behauptet.

Moscheegrenzen: Zwei Online-Abgleiche sind kein vollständiges Verzeichnis oder bestätigte Jumuah-Auskunft. Einrichtungsbestätigung, Sprachen, datierte Zeiten und deren redaktioneller Review sowie iPhone-Speicher-/Linktests bleiben offen. Quellen und Reviewverfahren stehen in `docs/concepts/04-mosques.md`.

## Noch nicht verifiziert

Charakter und Spielsystem vom 21.10.2026 (Eintrag 44): Der abschliessende
Hauptlauf bestand mit TypeScript und 146/146 Tests. Der Web-Export gelang mit
365 Modulen. Elf neue Tests prüfen die zwölf Level, jede Freischaltgrenze,
Stufensprünge, Slot-Zuordnung, Starts/Endkatalog, Namen, strikten Codec,
eigenen Speicherschlüssel, Ladefehler, bestätigte Änderungen, Doppelklickschutz
und Fallback bei niedriger wiederhergestellten XP. Ein Integrationstest
verknüpft den Lernstore mit Freischaltungen: Ein fehlgeschlagenes Speichern
der zweiten richtigen Antwort lässt den Schal gesperrt; der erfolgreiche
erneute Versuch schaltet ihn bei 20 XP frei.

Im Code geprüft: Vorschau ändert keine gespeicherte Auswahl; gesperrte Looks
können nicht angelegt werden; bestehende XP erzeugen beim Laden keine neue
Aufstiegsmeldung. Neue UI-Komponenten verwenden die zentrale Bewegungsreduktion,
beschriftete Fortschrittsbalken und mindestens 44 Punkte grosse Aktionen.
Die Browserinventur über Computer Use lieferte keine Apps oder Browser.
Deshalb sind 320-/390-Pixel-Darstellung, Garderobe, Name, Persistenz nach Reload,
Quiz-/Levelmeldungen, Screenreader und Bewegung weiterhin interaktiv offen.
Es wurden keine neuen Screenshots erstellt und keine Geräteerfolge behauptet.

Speicherzuverlässigkeit vom 21.10.2026 (Eintrag 43): Abschliessend bestanden
TypeScript und 135/135 Tests; der Web-Export gelang mit 358 Modulen. Zwölf neue
Tests prüfen Learning-v1-Migration, ungültige Versionen und Kalenderdaten,
doppelte/fehlerhafte Antwortschlüssel, Erhalt beschädigter Rohdaten, Lade- und
Schreibwiederholung, Doppelklicks, gemeinsame Übernahme einer perfekten Runde,
Fokus-Speicherreihenfolge, Löschfehler und Abschluss während einer Löschung.
Die Controller werden ohne React mit injizierten Speicherports und gezielt
verzögerten oder fehlschlagenden Promises geprüft. Das ist ein Nachweis der
Fehlerbehandlung, kein Browser- oder iPhone-Bediennachweis. Echte Speicherfehler,
Rückmeldung über Screenreader, Navigation während eines Schreibvorgangs und
kleine Layouts bleiben auf dem Gerät beziehungsweise im Browser nachzuprüfen.
In diesem Block wurde keine weitere Computer-Use-Prüfung durchgeführt.

Kernverfeinerung vom 21.10.2026: TypeScript und 123/123 Tests bestanden;
der Web-Export nach `dist` gelang mit 355 Modulen. Neue Fachtests prüfen
Fokusabschluss an und nach der Deadline, Abbruch/Pause, Uhr-Rückstellung und
ungültige Grenzen sowie Fehlerauswahl, lokale Übungsantworten und unveränderte
Eingaben. Heute/Morgen wird über Schweizer Kalendertage geprüft, einschliesslich
beider Sommerzeitwechsel und Jahreswechsel. Der Code-Review bestätigt, dass
die Übungsantworten keine Application-Persistenz oder XP-Vergabe aufrufen.
Antwort- und Weiter-Guards verhindern mehrfache Auswertung vor dem nächsten Render.

Interaktiv offen bleiben die direkten Dashboard-Wege, Fokus-Presets samt
Persistenz, unveränderte Dauer einer laufenden Sitzung, Ergebnisankündigung,
Pause, aufklappbare Details, zweistufige Statistiklöschung und das Durchspielen
von Quiz plus Fehlerübung. Browserinventur leer; `createBrowserTab('iab', …)`
meldete `Browser is not available: iab`. Deshalb kein aktueller Screenshot,
kein 320-/390-Pixel-Nachweis und kein behaupteter iPhone- oder Screenreader-Test.

Ergänzung vom 21.10.2026: Knowledge v1 ergänzt Kategorien, kombinierte Suche und
lokale versionierte Lesezeichen. Vier Tests prüfen Suche/Filter, Katalogstatus,
Codec-Grenzen und Repository-Roundtrip. Die nachfolgende Designverfeinerung ergänzt
Theme, Dashboard, Kategoriepaletten und zentrale kurzzeitige Animationen. Der
abschliessende Gesamtcheck besteht mit TypeScript und 116/116 Tests. Web wurde
erfolgreich exportiert. Die Animationen nutzen AccessibilityInfo mit stillem
Default, Live-Listener und Cleanup; der native Ablauf und die tatsächliche
Bewegungsreduktion sind damit noch nicht interaktiv nachgewiesen. Computer Use
beendete den Sichtprüfversuch, weil die Windows-Browseradresse nicht zuverlässig
festgestellt werden konnte. Deshalb werden weder aktuelle Screenshots noch ein
bestandener Mobile-/Desktop- oder Animationstest behauptet.

Der neue native Freigabeblock ist nur als Quelltext vorbereitet. Swift und Podspec wurden unter Windows nicht mit Xcode/CocoaPods kompiliert. `SalahLockMonitor` ist eine separate, nicht eingebettete Targetvorlage. Echte Apple-Kennungen, App Group, Entitlements, Signing und iPhone-Test fehlen. Es existiert keine erreichbare Shield-Aktivierung; `restrictions` bleibt `unverified`. Statische Quelltexttests sind kein Nachweis für Swift-Kompilierung, iOS-Callbacks oder eine echte automatische/manuelle Freigabe.

FamilyActivityPicker, geschützte App-Group-Persistenz, Plangrenze und release-only Managed-Settings-Service liegen als Quelltext vor; Expo-Autolinking erkennt Paket, Pod und Modulklasse. DeviceActivityMonitor liegt nur als nicht eingebettete Targetvorlage vor. Expo Go kann diese Native-Funktionen nicht laden. Andere Module sind teilweise Datenmodelle/Konzepte; der Browsercheck beweist keine fertigen Integrationen. Der npm-Audit meldet nach dem Expo-58-Upgrade weiterhin 15 Findings mit hoher Einstufung; siehe `../04-sicherheit/abhaengigkeiten.md`.

Expo-58-Upgrade vom 22.10.2026: Die direkten Laufzeitpakete wurden auf Expo 58.0.17, React Native 0.88.0 und React 19.3.0 ausgerichtet. Expo Doctor bestand 20/20 Prüfungen. Die neue strikte React-Native-TypeScript-API machte den bisherigen `ScrollView`-Ref-Typ sichtbar; er wurde auf den offiziellen `ScrollViewInstance`-Typ umgestellt. Danach bestanden TypeScript und 156/156 Tests, und der Web-Export nach `dist` gelang. Das lokale SalahLock-Podspec nennt nun passend zu `ExpoModulesCore` iOS 16.4 als Mindestziel. Swift, CocoaPods, Xcode, Signing und ein echter iPhone-Development-Build wurden unter Windows weiterhin nicht verifiziert.

Die Gebetszeiten sind astronomisch testbar und ohne Laufzeit-Netzwerk berechnet. Ein Abgleich der auswählbaren Methoden mit lokalen Schweizer Moscheekalendern sowie eine religiöse/fachliche Freigabe stehen noch aus; Moscheezeiten können deshalb abweichen.

Mobile-UX-Polish vom 22.10.2026: `npm.cmd run check` bestand mit TypeScript und
156/156 Tests; `npm.cmd run build:web` exportierte die App erfolgreich. Der
erweiterte Lauf `scripts/verify-design-ui.mjs` bestätigte die fünf geplanten
Vorschau-CTAs, unabhängige Einstellungsabschnitte, Scrollrücksetzung und keinen
horizontalen App-Überlauf. Das Charakter-Studio wurde bei 390 x 844 und
320 x 720 geprüft. Die Screenshots der Studio-Kopfansicht und der Garderobe
zeigen gestapelte Vorschau, zweizeilige Tabs und ein zweispaltiges Lookraster.
Nicht nachgewiesen sind grosse iOS-Systemschrift, VoiceOver, Safe Areas,
Bewegungsreduktion und ein nativer iPhone-Build.

Mobile-App-Interaktion vom 22.10.2026: Einstellungen beginnen mit fünf
geschlossenen Bereichen; Stadt, Methode und Fokus lassen sich unabhängig
öffnen. Modul-, Lernpfad- und Look-Leisten besitzen auf Mobile messbaren
horizontalen Inhalt, während die Dokumentbreite innerhalb des Viewports bleibt.
Der automatisierte Lauf bediente weiterhin Einstellungen und Ramadan und
bestand bei 390 x 844 sowie 320 x 720. Ein visueller Zwischenlauf entdeckte
überlagerte Look-Tabs; nach Korrektur zeigen die Screenshots eine klare
einzeilige Tab-Leiste, den Anschnitt weiterer Karten, minimierte Meilensteine
und die kompakte Einstellungsstartseite. `npm.cmd run check` bestand mit
156/156 Tests; der Web-Export gelang. Reale Wischgesten, VoiceOver-Rotor,
grosse Systemschrift und iPhone-Safe-Areas bleiben Geräteprüfungen.

Theme-Abschluss vom 23.10.2026: `npm.cmd run check` bestand mit TypeScript und
160/160 Tests. Die vier neuen Theme-Tests prüfen die strikte Präferenzauflösung,
den getrennten AsyncStorage-Schlüssel und acht zentrale Text-/Flächenkontraste
gegen WCAG AA. `npm.cmd run build:web` exportierte 410 Module erfolgreich nach
`dist`. Der Code-Review korrigierte die Android-Navigationsbuttons auf helle
Symbole im dunklen und dunkle Symbole im hellen Modus. Der isolierte Lauf
`scripts/verify-theme-ui.mjs` bestand mit 86 Screenshots, bestätigter
Hell-/Dunkel-Persistenz, reaktiver Systemwahl, keinen Laufzeitfehlern, keinem
gemessenen Seitenüberlauf und keinen Touchzielen unter 44 Punkten. Er deckte
fehlende `aria-pressed`-Semantik und unter React Native Web verlorene
Button-Styles auf; beide Befunde wurden korrigiert und im erfolgreichen Lauf
erneut geprüft. Helle Einstellungen bei 320 Punkten und dunkles Dashboard bei
390 Punkten wurden visuell kontrolliert. Offen bleiben grosse Systemschrift,
VoiceOver, Safe Areas, reale Touchgesten und native Systemleisten.

UI-/Render-Optimierung vom 23.10.2026: `npm.cmd run check` bestand weiterhin mit
TypeScript und 160/160 Tests; `npm.cmd run build:web` exportierte 410 Module.
Der wiederholte isolierte Lauf `scripts/verify-theme-ui.mjs` bestand mit 86
Aufnahmen, persistenter Hell-/Dunkelwahl, reaktiver Systemwahl, ohne
Browser-Laufzeitfehler, gemessenen Seitenüberlauf oder Touchziele unter 44
Punkten. Die neuen Aufnahmen der Modulübersicht bei 320 und 390 Punkten zeigen
die kompakteren Karten und den abgegrenzten Standortzugang. Code-Review und
Fachtests bestätigen die unveränderten Schweizer Tageswechsel- und
Gebetsgrenzen; eine native Leistungs- oder Akkumessung wurde nicht durchgeführt.

Großschrift-Reflow vom 24.10.2026: Der neue isolierte Stresslauf
`scripts/verify-large-text-ui.mjs` vergrößerte sichtbare Texte bei 320 x 720
auf 150 Prozent und prüfte neun repräsentative Zustände. Der erste Lauf fand
eine zweizeilige Abschneidung der Look-Beschreibungen sowie visuell ineinander
laufende untere Navigationslabels. Nach vollständigem Wachstum der
Beschreibungen und den kurzen sichtbaren Labels „Module“/„Mehr“ bestand der
Lauf ohne Seitenüberlauf, außerhalb liegende oder überlagerte Bedienelemente,
abgeschnittene Texte, Text außerhalb seiner Touchfläche oder
Browser-Laufzeitfehler. Die vollständigen Accessibility-Namen der Tabs blieben
„Entdecken“ und „Einstellungen“. `npm.cmd run check` bestand mit TypeScript und
160/160 Tests; `npm.cmd run build:web` exportierte 410 Module. Bericht und neun
Screenshots liegen unter `nachweise/large-text/`. Die DOM-Schriftvergrößerung
ist nur eine Web-Reflow-Approximation; native iOS-Systemschrift, VoiceOver,
Safe Areas und Touchgesten sind damit ausdrücklich nicht nachgewiesen.

Theme-Persistenz vom 24.10.2026: TypeScript und 173/173 Tests bestanden.
13 neue Store-Tests prüfen gemeinsame Initialisierung, Ladefehler ohne
automatisches Überschreiben, explizite Auswahl während/nach dem Laden,
serielle schnelle Wechsel, frühe und letzte Schreibfehler, Rückfall auf den
zuletzt bestätigten Wert, Wiederholung, Deduplizierung, Ab-/Neuanmeldung und
konsistente Normalisierung ungültiger Laufzeitwerte. Die Tests verwenden
kontrollierte Promises und simulierte Repository-Antworten; ein eigener
React-StrictMode-Mounttest ist darin nicht enthalten.

Der Web-Export enthält 411 Module. Der erweiterte isolierte Lauf
`scripts/verify-theme-ui.mjs` bestand mit 86 Aufnahmen und bestätigte außerdem
am realen Provider: Schreibfehler zeigen einen Hinweis und stellen die
bestätigte Auswahl wieder her, ein erneuter Versuch speichert erfolgreich,
und ein Ladefehler lässt gespeicherte Werte unverändert, bis ausdrücklich
eine neue Auswahl erfolgt. Hell/Dunkel bleiben nach Reload erhalten; System
reagiert auf simulierte OS-Wechsel. Keine Browser-Laufzeitfehler, gemessenen
Seitenüberläufe oder Touchziele unter 44 Punkten. Die hellen Einstellungen
bei 320 Punkten wurden visuell geprüft. Ergebnisse liegen unter
`nachweise/theme-redesign/report.json`. Native Geräteprüfungen bleiben offen.

Favoriten-/Lesezeichen-Abschluss vom 25.10.2026: `npm.cmd run check` bestand
mit TypeScript und 186/186 Tests. Die 13 Tests in
`tests/saved-id-list-store.test.mjs` prüfen Lese-Retry, gemeinsame laufende
Loads, unbekannte/duplizierte/nichtstringförmige IDs, tatsächlich ausbleibende
Writes vor erfolgreichem Laden, bestätigtes Hinzufügen und Entfernen,
Schreibfehler mit erhaltenem Zustand, blockierte parallele Toggles und
Ab-/Neuanmeldung während laufender Vorgänge. Das sind Store-Tests, keine
React-Mounttests.

Der Web-Export enthält 412 Module. `scripts/verify-saved-lists-ui.mjs` bestand
im isolierten Headless-Edge bei 320 x 760 für Moschee-Favoriten und
Wissens-Lesezeichen: gespeicherte IDs bleiben bei simuliertem Lesefehler
unverändert; Retry übernimmt sie ohne Reload. Fehlgeschlagenes Entfernen
erhält Anzeige und Speicher, Wiederholung speichert erfolgreich. Hinzufügen
bleibt nach Reload erhalten. Erneutes Lesen kaputter Daten überschreibt sie
nicht. Erst die explizite externe Test-Reparatur mit anschließendem Retry
stellt einen gültigen Stand her; die App bietet keine automatische Reparatur.
Es gab keine Browser-Laufzeitfehler oder gemessenen Seitenüberläufe. Sechs
Screenshots und `report.json` liegen unter `nachweise/saved-lists/`. Die beiden
Ladefehleransichten wurden visuell auf lesbare Meldung, sichtbare Retry-Aktion
und gesperrte Bedienelemente geprüft.

`scripts/verify-mosques-ui.mjs` bestand zusätzlich mit allen acht
Ergebnisgruppen. Die Prüfung korrupter Daten fordert sechs tatsächlich
vorhandene gesperrte Kartenaktionen, sodass eine leere Trefferliste den Test
nicht mehr versehentlich bestehen lässt. Native iPhone-Bedienung, VoiceOver
und Dynamic Type bleiben offen.
Ergänzung Ramadan-Lese-Retry (25.10.2026, Eintrag 54): Nach einem Ladefehler
zeigt die Tageszielkarte nun eine explizite Aktion „Tagesziele erneut laden“.
Der gemeinsame Ladevorgang verhindert parallele Repository-Aufrufe, löscht die
Fehlermeldung während des erneuten Versuchs und übernimmt den Zustand erst nach
bestätigtem Lesen. Bis dahin bleiben Mutationen gesperrt und gespeicherte Daten
 unangetastet. `npm.cmd run check` bestand mit TypeScript und 186/186 Tests;
 `npm.cmd run build:web` exportierte 412 Module. Ein
eigener Hook-/Browser-/iPhone-Nachweis für den neuen Retry bleibt offen.

Ergänzung Ramadan-Retry-Absicherung (25.10.2026, Eintrag 55): Der Hook weist
veraltete Retry-Aufrufe nach erfolgreichem Laden, während eines Writes oder
nach Unmount ab. Zwei neue Tests an der Repository-Grenze belegen Lese-Retry
nach temporärem Speicherfehler und wiederholte Ablehnung korrupter Daten,
jeweils ohne Schreib- oder Löschaufruf. Die neuen Hook-Guards wurden im Code
geprüft; diese Repository-Tests ersetzen keinen Hook-/Mounttest.
`npm.cmd run check` bestand mit 188/188 Tests und TypeScript;
`npm.cmd run build:web` exportierte 411 Module. Kein neuer Browsernachweis.

Ergaenzung Oberflaeche (25.10.2026, Eintrag 56): Ueberfluessige Uebertitel,
Slogans und technische Navigationsnamen reduziert; geplante Funktionen
aufklappbar, Quellen und Sicherheitsgrenzen weiterhin vorhanden.
`npm.cmd run check`: TypeScript und 188/188 Tests erfolgreich.
`npm.cmd run build:web`: 413 Module erfolgreich exportiert.
Kein neuer visueller Browser- oder iPhone-Nachweis; automatisierte Tests
belegen keine visuelle Qualitaet oder Bedienbarkeit auf einem echten Geraet.

Ergaenzung Entdecken-Karten (25.10.2026, Eintrag 57): Vollstaendig antippbare
Karten mit Beschriftung fuer Screenreader, Tastaturfokus und Press-Zustand.
Mobil vertikale Liste, Desktop Raster; keine gekuerzten Beschreibungen.
`npm.cmd run check`: TypeScript und 188/188 Tests bestanden.
`npm.cmd run build:web`: 413 Module erfolgreich exportiert.
Visuelle Geraetepruefung weiterhin offen.

Ergaenzung dezente Gestaltung und Bewegung (26.10.2026, Eintrag 59):
TypeScript und 188/188 Tests bestanden; Web-Export mit 414 Modulen erfolgreich.
Code-Review bestaetigt geteiltes Druckfeedback (98,5 Prozent, 90/160 ms),
200-ms-Eintritte mit 4 Punkten Versatz, unterdrueckte verschachtelte
Standard-Eintritte und 160-ms-Disclosure-Pfeile. Die Effekte besitzen Cleanup
und reagieren auf Bewegungsreduktion. Disclosure-Zustand wird auf Web und
nativ ausgegeben. Keine neue Fachlogik oder Speichergrenze eingefuehrt.
Kein aktueller visueller Nachweis: `iab` war nicht verfuegbar. Fruehere
Screenshots belegen diesen Stand nicht. 320/390-Pixel-Reflow, Dynamic Type,
VoiceOver und die tatsaechliche Bewegung sind noch am Geraet zu pruefen.

Ergaenzung robuste Zustaende und Notification-Sync (26.10.2026, Eintrag 60):
`npm.cmd run check` bestand mit TypeScript und 195/195 Tests. Fuenf neue
Ramadan-Store-Tests verwenden kontrollierte Promises fuer parallele Loads,
Retry, Schreibsperren und Fehlerpfade. Zwei neue Expo-Adaptertests belegen die
Wiederverwendung passender Plan-IDs sowie einen Retry ohne neue Duplikate nach
einem simulierten Fehler beim Entfernen alter Termine. Der Web-Export mit 415
Modulen gelang. Diese Tests simulieren den Adaptervertrag; echte iOS-Zustellung,
native verschachtelte Wischgesten, VoiceOver und Dynamic Type wurden nicht
geprueft.


Prüfung Mobile-Auftrag vom 29.10.2026 (Eintrag 61): Ausgangscheck 195/195, abschliessend Typprüfung und 206/206 Tests erfolgreich; Webexport mit 416 Modulen erfolgreich. Browserzugang nicht verfügbar, daher kein aktueller Sichtnachweis. iPhone-Lifecycle, echte Benachrichtigungszustellung, Barrierefreiheit und manuelle Kernabläufe stehen aus. Verständnisfragen sind in `verstaendnis-und-ownership.md` offen markiert.

Ergänzung personalisierter Einstieg und Lernrunden vom 29.10.2026 (Eintrag 62):
`npm.cmd run check` bestand mit TypeScript und 215/215 Tests. Der Webexport war
erfolgreich. `scripts/verify-personal-flow-ui.mjs` bestand im isolierten Edge-
Profil bei 390 × 844 Punkten: frischer Einstieg, manuelle Stadtwahl, direkter
Lernstart, vollständige Vier-Fragen-Runde, Erklärung und Quelle, Ergebnis und
Lumi, Gebetsdetails, direkte Fokusdauer sowie fehlender horizontaler Überlauf.
Visuell geprüft wurden `nachweise/onboarding-mobile.png`,
`learning-round-mobile.png`, `learning-result-mobile.png` und
`focus-duration-mobile.png`. Ein iPhone-, VoiceOver- oder Drei-Personen-Test
wurde nicht behauptet; dafür liegt eine ausführbare Vorlage in
`bedienungstest-mobile.md` vor.

## Git-Einrichtung vom 06.11.2026 (Eintrag 63)

Der unveraenderte App-Stand bestand TypeScript und 215/215 Tests mit
`npm.cmd run check`; `npm.cmd run build:web` exportierte 421 Module.
Der lokale Erstimport `39a09a7` umfasst 396 Dateien. Ignorierte Abhaengigkeiten,
aktuelle Build-Ausgaben, lokale Umgebungsdateien und der temporaere Expo-QR
sind nicht enthalten. Die Suche nach gaengigen Token-/Private-Key-Mustern
in den vorgemerkten Textdateien blieb ohne Treffer.

Die initiale Whitespace-Pruefung meldete bestehende Hinweise in sieben Dateien,
darunter eine Fremdlizenz und ein historischer UI-Auszug; diese wurden beim
Import beibehalten. Ein gruener Testlauf ist kein Nachweis fuer echte
iPhone-Sperren, fachliche Freigabe oder nachtraeglich rekonstruierte Historie.
Die Git-Pruefung ersetzt keinen Bedienungstest und keinen persoenlichen
Verstaendnisnachweis. Details: [Git-Historie](../02-arbeitsprozess/git-history.md).

Upload-Nachweis (Eintrag 64): `git push -u origin main` war erfolgreich.
`git ls-remote origin refs/heads/main` bestaetigte anschliessend
`90773bd672779ef7ed14be2e66b58d98f2aed7c3`, identisch zum lokalen zweiten
Commit. Der Erstimport ist dessen direkter Vorgaenger. Der anschliessende
Dokumentationscommit sichert diesen nach der Uebertragung erhobenen Nachweis.
