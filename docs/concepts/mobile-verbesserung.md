# Mobile Verbesserung: Ausgangslage und Arbeitsplan

Stand 29.10.2026. Der Auftrag stammt aus `Codex_Prompt_Mobile_Anwendung.md`. Das Verzeichnis besitzt kein Git-Repository; ein Git-Vergleich bestehender Änderungen ist deshalb nicht verfügbar. Der Ausgangscheck `npm.cmd run check` bestand: TypeScript und 195 Tests. Installiert sind Expo ~58.0.17, React Native 0.88, TypeScript ~6.0 und expo-notifications ~58.1.6. Vier Tabs werden ohne Router verwaltet; Engines, lokale Repositories und Plattformadapter sind getrennt.

| Ist-Zustand | Änderung | Abnahme |
| --- | --- | --- |
| Bestehende grüne UI, Gebetskarte, Lumi und Fokusdemo | Hierarchie und Bedienbarkeit der fünf Bereiche verbessern | Lesbare Zustände, echte Daten, Web-Bundle und Sichtprüfung soweit möglich |
| Fokus mit Deadline, aber flüchtiger Sitzung | Lokale Wiederherstellung und einmalige Verbuchung prüfen und ergänzen | Tests für Ablauf, Pause, Neustart und Fehler |
| Bestehendes Quiz und XP | Nachvollziehbare lokale Wiederholungsregel | Tests für neue, fällige und entfernte Fragen sowie XP |
| Gleicher Schweizer Prayer-Provider für Anzeige und Zwei-Tage-Plan; Benachrichtigungsadapter mit stabilen Plan-IDs | Konsistenz an Tages- und DST-Grenzen prüfen | Vergleich Anzeige, nächstes Gebet und Plan in Tests |
| KIP-Nachweise vorhanden | Entscheidungen und echte Prüfungsergebnisse ergänzen | Protokoll und offene Verständnisfragen aktuell |

Gebetszeiten sind offline berechnete Näherungen, keine bestätigten Moscheezeiten. Keine lokale Korrekturtabelle wurde bei der Prüfung des Providers festgestellt. Der Scheduler ersetzt ausschliesslich eigene Einträge und vermeidet Duplikate anhand der Plan-ID. Die [Expo-SDK-58-Dokumentation](https://docs.expo.dev/versions/v58.0.0/sdk/notifications/) beschreibt lokale Benachrichtigungen auf iOS und Android; eine Planung belegt keine Zustellung. Web nutzt den nicht verfügbaren Adapter. Expo Go und tatsächliche Zustellung müssen auf einem Gerät geprüft werden.

## Start und manuelle Demonstration

Im Projektverzeichnis `npm.cmd install` nur bei fehlenden Abhängigkeiten, dann `npm.cmd run web` für die Webvorschau beziehungsweise `npm.cmd start` für Expo. `npm.cmd run check` führt Typprüfung und Tests aus; `npm.cmd run build:web` exportiert das Web-Bundle. Für native Funktionen ein geeignetes iPhone und den passenden Build verwenden.

Manuell noch zu prüfen: Stadt und Methode wechseln und Übersicht/nächstes Gebet vergleichen; Fokus starten, App verlassen, neu öffnen, pausieren, fortsetzen und Abschluss prüfen; eine falsche Lernantwort am nächsten Schweizer Tag wiederholen; Lumi-Vorschau schliessen und freigeschalteten Look anlegen; Hell/Dunkel/System, grosse Schrift, schmale und breite Ansichten sowie VoiceOver und reduzierte Bewegung prüfen; Benachrichtigungsrecht ablehnen und anschliessend auf einem echten Gerät Planung und Zustellung prüfen. Ein Web-Bundle beweist keine iPhone-Zustellung oder Hintergrundausführung.

Ein künftiger Nutzertest mit 3–5 Personen kann diese Kernabläufe und Verständlichkeit prüfen; Ergebnisse liegen derzeit nicht vor. KI-generierte Vorschläge können fachlich falsch oder unvollständig sein: Tests, Quellenprüfung und persönliche Erklärung der Entscheidungen bleiben erforderlich. Das bisherige Exposé war in den hier zugänglichen Unterlagen nicht eindeutig auffindbar; ein konkreter Abweichungsvergleich bleibt offen.

## Umsetzung und Prüfungsgrenzen

Die UI wurde durch einen Umsetzungsagenten überarbeitet: Navigationsnamen vereinheitlicht, reale Lernempfehlung ergänzt, Fokuszustände und Siebentagesübersicht geklärt, Symbole differenziert, Lumi-Garderobe zusammengefasst und Einstellungen gruppiert. Die vorhandene Illustration bleibt; eine neue Tageszeitvariante wurde nicht ergänzt. Ein Sichtvergleich konnte nicht erstellt werden: Der lokale Expo-Server startete, der Browserzugang meldete jedoch „browser access host is unavailable“. Die DevTools-Installation meldete ausserdem einen Zugriffsfehler und nutzte den Fallback.

Ein Fachagent ergänzte eine gespeicherte Fokus-Sitzung. Der lokale Fokusdatensatz enthält während einer Sitzung Kennung, Zeitpunkte und Pausenstand; Abschluss und Entfernen der genauen Zeitpunkte werden gemeinsam mit den Tagessummen gespeichert. Frühere Statistikdaten werden migriert. Die Geräteuhr beeinflusst die Berechnung; Hintergrundausführung und Abschlussbenachrichtigung sind nicht garantiert. Details und Grenzen stehen in `08-focus-statistics.md`.

Ein weiterer Fachagent ergänzte regelbasierte Wiederholung: Fehler sind am nächsten Schweizer Kalendertag fällig, richtige Antworten erhalten Abstände von 3, 7, 14 und maximal 30 Tagen. Gespeichert werden Frage-ID, Fälligkeit, Intervall und letztes Ergebnis. Fällige Fragen werden bevorzugt, bis zu zwei neue beigemischt, entfernte IDs bereinigt und XP bleiben auf einmal je Frage und Schweizer Tag begrenzt. Das ist keine nachgewiesene Lernverbesserung. Religiöse Inhalte und Quellen benötigen weiterhin fachlichen Review.

Der Hauptagent prüfte Provider und Benachrichtigungsadapter und ergänzte einen Test, der Anzeige, nächstes Gebet und Plan für zwei Städte und Methoden an beiden DST-Wechseln vergleicht. Der bestehende Adapter verwendet stabile IDs und entfernt veraltete eigene Termine; eine tatsächliche iPhone-Zustellung wurde nicht geprüft. Die KI-Vorschläge wurden durch gezielte Tests und Projektprüfungen überprüft; eine erfundene Nutzerstudie oder ein fachlicher Review wird nicht behauptet.
