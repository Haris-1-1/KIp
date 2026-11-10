# Fokus-Timer und Statistik

## Ziel und Grenze

Der Fokus-Timer macht eine selbst gewählte Timerzeit verständlich und über App-Wechsel hinweg rekonstruierbar. Die Statistik bewertet ausschliesslich Timeraktivität und niemals Gebet, Religiosität oder Frömmigkeit. Aus ihr werden weder Rang noch religiöse Empfehlungen abgeleitet.

## Semantik

- **Abgeschlossen:** Die konfigurierte Deadline wurde erreicht. Als Fokuszeit zählt die geplante Dauer abzüglich ausdrücklicher Pausen.
- **Vorzeitig beendet:** Die Person beendet eine noch laufende Sitzung. Es zählt nur die bis dahin abgelaufene Timerzeit ohne Pausen.
- **Pausiert und fortgesetzt:** Die Restzeit wird am gespeicherten Pausenzeitpunkt eingefroren. Beim Fortsetzen verschiebt sich die Deadline um die Pausendauer. Eine Pause allein erzeugt noch kein Statistikereignis.
- **Durch Startpause beendet:** Beendet die separate einstündige Pause neuer Fokusstarts einen laufenden Fokus-Timer, bleibt dies als `paused` von einem bewussten vorzeitigen Ende unterscheidbar.
- Nach einem App-Wechsel oder Neustart wird die laufende oder pausierte Sitzung aus ihren Zeitpunkten rekonstruiert. Eine beim Öffnen bereits abgelaufene Sitzung wird bis zu ihrer Deadline rückwirkend genau einmal als abgeschlossen verbucht.

Der Schweizer Kalendertag in `Europe/Zurich`, an dem das Ergebnis feststeht, erhält die Tagessumme. Dadurch ist die Darstellung unabhängig von der Gerätezeitzone; eine Sitzung über Mitternacht erscheint vollständig am Abschlusstag.

## Datenschutz und Speicherung

Gespeichert werden im lokalen AsyncStorage höchstens 30 Tagessummen: drei Ergebniszähler und abgelaufene Fokussekunden. Solange eine Sitzung aktiv oder pausiert ist, enthält derselbe Datensatz zusätzlich ihre opake Sitzungskennung, Start, Deadline, Pausenbeginn und die bereits abgeschlossene Pausendauer. App-IDs, Gebetszuordnungen, native Auswahl-Tokens und Inhalte werden nicht in diesen Laufzeitdatensatz übernommen.

Bei der Abschlussbuchung werden die Tagessumme aktualisiert und alle genauen Sitzungszeitpunkte im selben bestätigten Schreibvorgang entfernt. Die Oberfläche zeigt heute und die letzten sieben Schweizer Kalendertage und bietet eine zweistufig bestätigte lokale Löschung.

Die pure Engine unter `src/engines/focus` validiert Sitzung, Ergebnissemantik, Aggregation und Aufbewahrung. Repository, Application-Hook und UI bleiben getrennt. Das v2-Speicherformat nimmt neben eindeutigen validierten Tagessummen höchstens eine aktive Sitzung an; bestehende v1-Tagessummen werden ohne erfundene Sitzung gelesen.

## Fehlerbehandlung

Fehlende Daten beginnen leer. Beschädigte, unbekannt versionierte oder übergrosse Daten lösen einen Ladefehler aus und werden nicht mit leeren Werten überschrieben. Die restliche App bleibt erreichbar; neue Fokuszeiten und Statistikänderungen warten auf erfolgreiches erneutes Laden.

`focusStatisticsStore.ts` koordiniert Speicheraktionen unabhängig von React. Start, Pause und Fortsetzen gelten erst nach bestätigtem lokalem Schreiben. Beim Abschluss stehen aktualisierte Tagessummen und `activeSession: null` im selben Speicherwert. Wiederholte Lifecycle-Ereignisse oder Klicks können eine bereits entfernte Sitzungskennung deshalb nicht erneut verbuchen.

Schlägt der Abschluss fehl, bleiben die persistierte aktive Sitzung und der Wiederholungsauftrag im Arbeitsspeicher erhalten; ein neuer Start wartet auf die erfolgreiche Wiederholung. Beim vollständigen Prozessabbruch während eines Speicherfehlers bleibt die zuvor bestätigte Sitzung erhalten und wird beim nächsten Öffnen wieder rekonstruiert. Eine Löschung ändert die Anzeige erst nach erfolgreichem Entfernen des Speicherschlüssels und ist während Sitzung, Speicheraktion oder ausstehendem Abschluss gesperrt.

## Zeit- und Plattformgrenzen

Der Countdown verwendet keine Anzahl erfolgreicher Intervall-Ticks als Zeitquelle, sondern vergleicht die aktuelle Systemzeit mit der gespeicherten Deadline. App-Wechsel und verspätete Lifecycle-Ereignisse ändern die Restzeit daher nicht. Eine pausierte Sitzung läuft auch nach einem Neustart nicht unbemerkt weiter.

Eine manuelle Änderung der Systemuhr kann das Ergebnis beeinflussen: Ein Sprung nach vorn kann eine laufende Sitzung als abgelaufen erkennen. Ein Sprung vor den Start wird auf null verstrichene Zeit begrenzt; eine rückwärts verstellte Uhr verlängert beim Fortsetzen die Pause nicht künstlich. Die App garantiert keine Hintergrundausführung und keine Meldung bei geschlossener App. Sie rekonstruiert den Zustand erst beim nächsten Öffnen.

Die ausgewiesene Zeit bedeutet abgelaufene, um ausdrückliche Pausen bereinigte Timerzeit. Die App beobachtet weder andere Apps noch Aufmerksamkeit und weist damit keine ununterbrochene Konzentration nach.

## Automatisierte Prüfung und offene Geräteprüfung

Automatisiert geprüft sind Start nach bestätigtem Schreiben, laufende und pausierte Wiederherstellung, mehrere Pause-/Fortsetzen-Schritte, verspätet erkannter Ablauf, fehlgeschlagener Abschluss mit Retry, genau einmalige Verbuchung, v1-Migration, Schweizer Tageszuordnung und die 30-Tage-Grenze.

Auf einem echten iPhone offen bleiben Prozessbeendigung während einer Sitzung, mehrmaliger Vorder-/Hintergrundwechsel, Systemuhränderung sowie die Anzeige bei grosser Schrift. Der Timer behauptet keine Benachrichtigung oder native App-Sperre.

## Offene Erweiterungen

Eine spätere native SalahLock-Statistik darf erst nach verifizierter iOS-Anbindung hinzukommen. Sie muss native Freigabegründe ehrlich abbilden und darf opaque Auswahl-Tokens niemals in die Statistik kopieren. Gerätesynchronisation, Cloud-Profile und Verhaltensbewertung gehören nicht zu diesem Funktionsblock.
