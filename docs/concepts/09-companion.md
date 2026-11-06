# Companion und kosmetische Lernbelohnungen

Der Companion ist eine spielerische, rein kosmetische Begleitung des vorhandenen Lernbereichs. Seine zwoelf Stufen werden deterministisch aus den bereits bestaetigten Lern-XP abgeleitet. Er vergibt und veraendert selbst keine XP und bewertet weder Wissen ausserhalb der App noch Glauben, Charakter oder Froemmigkeit.

## Stufen und Freischaltungen

Die Stufen beginnen bei 0, 20, 50, 100, 180, 280, 420, 600, 850, 1.150, 1.500 und 2.000 XP. Schon zum Start stehen zwei Farben sowie Koerper, neutrale Accessoire-Auswahl und Gartenszene zur Verfuegung. Weitere Koerper, Farben, Accessoires und Szenen werden schrittweise freigeschaltet; mit Stufe 12 ist der vollstaendige Katalog erreichbar. Ein Ueberspringen mehrerer Stufen liefert alle dazwischen neu freigeschalteten Gegenstaende in stabiler Katalogreihenfolge.

## Lokaler Zustand und Sicherheitsgrenzen

Gespeichert werden nur der vom Nutzer gewaehlte Name und die vier kosmetischen Katalog-IDs in einem streng validierten, groessenbegrenzten Version-1-Schema. XP oder Freischaltungen werden nicht im Companion-Speicher abgelegt. Namen werden getrimmt, auf 24 Zeichen begrenzt und duerfen keine Steuer- oder bidirektionalen Formatierungszeichen enthalten.

Eine Auswahl wird erst nach bestaetigtem lokalem Schreibvorgang sichtbar. Solange der Lernfortschritt nicht sicher geladen ist, bei einem parallelen Schreibvorgang oder nach einem Companion-Ladefehler bleiben Aenderungen gesperrt. Korrupte Rohdaten werden nie automatisch durch Standardwerte ueberschrieben; ein ausdruecklicher erneuter Ladeversuch ist moeglich.

Wird ein zuvor erreichter XP-Stand spaeter niedriger geladen, werden nun gesperrte gespeicherte Kosmetika in der Anzeige durch sichere Standardwerte ersetzt. Die Praeferenz wird dabei nicht destruktiv geloescht und kann bei wieder ausreichenden, bestaetigten XP erneut erscheinen.

## Technische Trennung

Katalog und Datentypen liegen unter `src/features/gamification`, die XP-, Freischalt- und Aufloesungsregeln als pure Engine unter `src/engines/gamification`. Repository, bestaetigender Store und React-Hook bilden davon getrennt die lokale Speicher- und UI-Grenze. Die bestehenden XP-Regeln bleiben unveraendert. Der Charakter ersetzt das sechsfarbige Lernlicht in der aktiven Oberfläche; die Vorgängerdateien bleiben erhalten.

## Oberfläche und Belohnungsmomente

„Module → Dein Charakter“ öffnet die Garderobe. Form, Farbe, Extras und Welt
sind getrennte Kategorien. Vorschauen verändern den angelegten Look nicht;
der Button „Look anlegen“ bestätigt eine freigeschaltete Auswahl nach
erfolgreicher Speicherung. Eine kleine Figur beim Anlegen zeigt die Vorschau
auch dann, wenn der grosse Hero aus dem sichtbaren Bereich gescrollt ist.
Name und Look bleiben lokal erhalten. Ein Ladefehler sperrt Änderungen,
zeigt eine Standardvorschau und bietet erneutes Laden an.

Ein kompakter Charakterbereich erscheint bei den Lernpfaden und in der
Modulübersicht. Das Quizfeedback nennt neue Level und Extras direkt nach der
bestätigten Antwort; eine zusätzliche schliessbare Meldung führt zur Garderobe.
Beim Laden bestehender XP werden keine alten Aufstiege erneut gefeiert.
Die vorhandenen Achievements erscheinen als Meilensteine mit Abzeichen und
Fortschrittsbalken. Die neue Darstellung verändert ihre Bedingungen nicht.

Figuren und Szenen sind aus React-Native-Views aufgebaut. Die kurzen
Einblendungen für Vorschauen und Aufstiege verwenden die vorhandene zentrale
Bewegungsreduktion. Die Figur führt keine dauernden Animationen aus.

## Tagesmissionen und Level-Reise

Die Charakteransicht und die Lernübersicht zeigen drei kompakt aufklappbare
Tagesmissionen: die heutige Challenge beantworten, drei verschiedene Fragen
beantworten und Fragen aus zwei Kategorien entdecken. Die Auswertung liest
ausschliesslich bestätigte Antwortschlüssel des aktuellen Schweizer Tages und
des aktuellen Fragenkatalogs. Auch eine falsche Erstantwort zählt als Versuch;
Wiederholungen, unbekannte IDs und frühere Tage zählen nicht zusätzlich.
Bei einem kleineren Katalog sinken die Ziele auf die verfügbaren Fragen und
Kategorien. Ein leerer Katalog erzeugt keine automatisch erfüllten Missionen.

Die Missionen vergeben keine Bonus-XP und speichern keine zusätzlichen Daten.
Die bestehenden XP-, Level- und Speicherregeln bleiben erhalten. Nach Schweizer
Mitternacht beginnt die Anzeige neu; vorhandene XP und Looks bleiben erhalten.
Die Lernansicht verwendet den bestehenden App-Zeitgeber für den Tageswechsel.
Eine Übersicht mit Fortschrittsbalken, Erledigt-Markierungen und einer freiwilligen
Abschlussmeldung führt vom Charakter direkt zum Lernbereich.

Die aufklappbare Level-Reise zeigt alle zwölf Stufen mit ihren XP-Grenzen und
allen dazugehörigen Looks. Eine Auswahl setzt den passenden Garderobentab und
zeigt den Look zusätzlich direkt in der gewählten Level-Zeile als Avatar.
Gesperrte Looks bleiben Vorschauen. „Vorschau beenden“ stellt die Anzeige des
angelegten Looks wieder her; nur „Look anlegen“ kann den Speicher verändern.

## Prüfung und offene Punkte

Automatisiert geprüft werden Levelgrenzen, Belohnungen bei Stufensprüngen,
Slot-/Levelgrenzen beim Anlegen, Name, strikter Codec, eigener Speicherschlüssel,
Lade-/Schreibfehler, Doppelklickschutz sowie ein niedrigerer wiederhergestellter
XP-Stand. Ein Integrationstest bestätigt, dass eine fehlgeschlagene Lernantwort
keinen Look freischaltet und erst ihr erfolgreiches erneutes Speichern zählt.
Zehn zusätzliche Missionstests prüfen falsche Erstantworten, Deduplizierung,
fremde/alte IDs, Teil- und Vollabschluss, reduzierte und leere Kataloge,
Schweizer Mitternacht, Sommerzeitwechsel, unveränderte Eingaben und einen
fehlgeschlagenen Lernschreibvorgang mit erfolgreichem Retry.
Die vollständige Garderobenbedienung, kleine Breiten, Screenreader,
Systemschrift und native AsyncStorage-Persistenz benötigen noch einen
Browser-/iPhone-Nachweis. Die Browserinventur lieferte in diesem Durchlauf
keine steuerbare Oberfläche.
