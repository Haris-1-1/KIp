# Lernrunden und deskriptive Wiederholungsauswertung

Stand: 29.10.2026. Dieser Ausbau macht Lernpfade zu kurzen, abgeschlossenen
Runden und untersucht eine konkrete Frage mit lokalen, bestätigten Antworten.

## Lernrunde

- Eine Pfadrunde enthält höchstens fünf Fragen. Bei einem kleineren fachlich
  zusammengehörigen Pool bleibt sie entsprechend kürzer.
- Die Anzeige nennt aktuelle Frage, Gesamtzahl und sichtbaren Fortschritt.
- Nach der gespeicherten Antwort folgen Erklärung und Quellenangabe. Der Inhalt
  bleibt als fachlich noch zu prüfen gekennzeichnet.
- Der Abschluss nennt richtige Antworten und Fragen zum Wiederholen. Falsche
  Fragen können danach ohne XP erneut geübt werden.
- Lumi zeigt nach dem Abschluss eine kurze, konkrete und deterministisch
  variierte Rückmeldung. Sie ist in den Einstellungen abschaltbar. Die
  Rückmeldung ist statischer Text und erzwingt keine Bewegung.

## Überprüfbare Frage

Untersucht wird deskriptiv: Wie viele zuvor falsch beantwortete Fragen werden
bei der ersten später gespeicherten Antwort richtig beantwortet?

Gezählt wird nur, wenn das unmittelbar vorherige gespeicherte Ergebnis derselben
Frage falsch war und die nächste Antwort am Fälligkeitstag oder später erfolgt.
Die Fälligkeit liegt nach einem Fehler am folgenden Schweizer Kalendertag.
Sofortübungen und ein weiterer Klick am gleichen Tag zählen nicht. Jede
bestätigte Antwort aktualisiert Lernfortschritt, Wiederholungsplan und diese zwei
aggregierten Werte gemeinsam:

- Nenner: spätere Antworten nach einem unmittelbar vorherigen Fehler.
- Zähler: davon richtige Antworten.

Bei Nenner null zeigt die App ausdrücklich, dass noch keine Beobachtung
vorliegt. Es werden keine einzelnen Analyseereignisse, Antwortzeitpunkte oder
Antwortoptionen zusätzlich gespeichert. Die bestehenden Zustände pro Frage
bleiben für den Wiederholungsplan erforderlich.

## Aussagegrenze

Die Auswahl beginnt per Definition mit einer falschen Antwort und hat damit
keine unabhängige Vergleichsgruppe. Die angezeigte Quote beschreibt spätere
Antworten; sie belegt weder einen Vorher-Nachher-Effekt noch, dass der
Wiederholungsalgorithmus eine Veränderung verursacht hat. Kleine Stichproben,
unterschiedliche Fragen, zwischenzeitliches Lernen und wiederholte Fehlversuche
begrenzen die Interpretation zusätzlich.

## Prüfung

Automatisierte Tests decken Migration, strikte Zählergrenzen, Nenner null,
Same-Day-Ausschluss, eine spätere richtige Antwort, unveränderte XP-Regeln und
deterministische Lumi-Texte ab. Manuell offen bleiben grosse Schrift,
VoiceOver, Hell/Dunkel sowie eine vollständige Runde auf dem iPhone.

Die isolierte mobile Webprüfung beantwortet eine vollständige Runde, bestätigt
Erklärung und Quelle nach jeder Antwort sowie Abschluss, Lumi-Rückmeldung und
fehlenden horizontalen Überlauf. Die deskriptive Auswertung steht danach
bewusst eingeklappt unter dem Lerninhalt, damit sie den Rundenstart nicht
verdrängt. Screenshots liegen unter
`KIP relevant/03-verstaendnis-und-pruefung/nachweise`.
