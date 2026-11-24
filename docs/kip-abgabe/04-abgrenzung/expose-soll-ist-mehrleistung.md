# Expose-Soll-Ist-Matrix und Mehrleistung

Stand: 23.11.2026. Grundlage ist das eingereichte Expose vom 25.10.2026.

## 1. Verbindlicher MVP aus dem Expose

Das Expose definiert fuer die erste funktionsfaehige Version genau fuenf
Kernbereiche. Fuer die KIP-Abgabe muessen diese Bereiche vorhanden,
nachvollziehbar bedienbar und angemessen geprueft sein.

| Expose-Zusage | Aktueller Ist-Stand | Implementierung | Bis zur Abgabe noch absichern |
| --- | --- | --- | --- |
| Gebetszeiten anhand einer gewaehlten Stadt oder Region | Offline berechnete taegliche Gebetszeiten fuer den Schweizer Ortskatalog, naechstes Gebet und Countdown | ✅ vorhanden | 🟠 fachliche Plausibilisierung, finale Kernablaufpruefung und Grenze der Methode dokumentieren |
| Dashboard als zentrale Uebersicht | Gebetskarte, Countdown, Schnellzugriffe und Statusinformationen | ✅ vorhanden | 🟠 mit drei Personen auf Verstaendlichkeit pruefen und nur beobachtete Probleme korrigieren |
| Fokusfunktion als Timer oder vergleichbarer Ansatz | Fokus-Timer mit Presets, Start, Pause, Fortsetzen, Ende, Wiederherstellung und lokaler Statistik | ✅ vorhanden | 🟠 Hintergrundverhalten auf iPhone pruefen oder die fehlende Geraetepruefung offen nennen |
| Lernbereich mit interaktiven Fragen, moeglicherweise Fortschrittsanzeige | Fragen, Antworten, Erklaerungen, Quellen, Lernrunden, Wiederholung, XP und Streaks | ✅ vorhanden und ueber die Mindestzusage hinaus erweitert | 🟠 fachlicher Inhaltsreview bleibt vor einer Veroeffentlichung offen |
| Einstellungen fuer ausgewaehlte Funktionen | Stadt, Berechnung, Darstellung, Gebetsbenachrichtigungen, Fokusdauer und persoenliche Auswahl | ✅ vorhanden | 🟠 Speicherung und Berechtigungszustaende im finalen Ablauf pruefen |

## 2. Abnahmekriterien fuer die fuenf Pflichtbereiche

Ein Pflichtbereich gilt fuer die KIP-Abgabe als ausreichend nachgewiesen, wenn:

1. ein klarer Startpunkt und ein sichtbares Ergebnis vorhanden sind;
2. der Kernablauf ohne blockierenden Fehler abgeschlossen werden kann;
3. gespeicherte Daten nach einem Neustart korrekt wieder erscheinen, sofern der
   Bereich Speicherung verspricht;
4. mindestens ein normaler Ablauf und relevante Fehler- oder Grenzfaelle durch
   Tests oder reproduzierbare Pruefung belegt sind;
5. nicht verifizierte native oder fachliche Teile sichtbar als Grenze genannt
   werden;
6. der Bereich im Bericht mit einem konkreten Screenshot oder Nachweis belegt
   wird.

Die native Sperre anderer Apps ist kein Abnahmekriterium fuer die im Expose
versprochene Fokusfunktion. Dort wurde ausdruecklich ein Timer oder ein
vergleichbarer Ansatz genannt. Die vorbereitete SalahLock-Integration ist
deshalb Zusatzarbeit und muss weiterhin ehrlich als nicht nativ verifiziert
gekennzeichnet bleiben.

## 3. Im Expose genannte Stretch Goals, die umgesetzt wurden

| Stretch Goal aus dem Expose | Erreichte Mehrleistung | Status |
| --- | --- | --- |
| Regionale Moscheensuche | Schweizer Pilotverzeichnis mit Suche, Kantonsfilter, Favoriten und Kartenlinks | 🟠 funktionsfaehiger Pilot; Datenabdeckung und Bestaetigung offen |
| Tagesplanung fuer Ramadan | Datumsauswahl, berechnete Orientierungszeiten und lokale Tagesziele | 🟠 funktionsfaehiger Prototyp; Monatsdaten, Erinnerungen und Fachreview offen |
| Zusaetzliche Lern- und Motivationssysteme | XP, Streaks, Lernpfade, Fehlerwiederholung, Missionen, Achievements sowie Charakter und kosmetische Freischaltungen | ✅ deutlich ueber die Mindestzusage hinaus umgesetzt |

Damit wurden alle drei im Expose beispielhaft genannten Stretch-Goal-Bereiche
mindestens als lokaler Prototyp bearbeitet. Im Bericht muss trotzdem zwischen
vollstaendig gepruefter Kernfunktion und ausbaufahigem Pilot unterschieden
werden.

## 4. Weitere Mehrleistungen gegenueber dem Expose

Diese Punkte waren nicht als Pflichtfunktion des MVP zugesagt, erhoehen aber die
technische und methodische Tiefe des Projekts:

- modulare Trennung von UI, Application-State, Fachlogik, Daten und Plattform;
- 236 automatisierte Tests einschliesslich Fehler-, Migrations- und
  Zeitgrenzen;
- versionierte und validierte lokale Speicherung mit sichtbaren Lade- und
  Schreibfehlern;
- lokale Gebetsbenachrichtigungsplanung mit ausdruecklicher Berechtigung und
  Duplikatschutz;
- Erststart, persoenliche Schnellzugriffe und lokale Personalisierung;
- Knowledge-Bereich mit Suche, Quellen und Lesezeichen;
- Charakter- und Belohnungssystem mit zwoelf Leveln und lokaler Garderobe;
- Hell-/Dunkeldarstellung, reduzierte Bewegung, Kontrast- und
  Touchzielpruefungen;
- reproduzierbare Browserpruefungen fuer mehrere Breiten und vergroesserten
  Text;
- vorbereitete native iOS-Screen-Time-Architektur, obwohl die echte Sperre nicht
  zum zugesagten MVP gehoerte;
- Bedrohungsmodell, Abhaengigkeitspruefung, Secret-Pruefung und dokumentierte
  Produktgrenzen;
- durchgefuehrter qualitativer Bedienungstest mit drei realen, anonymisierten
  Personen und dokumentierter technischer Nachpruefung der Korrekturen.

## 5. Bewusst nicht als Pflicht oder fertige Mehrleistung ausgeben

- Ein KI-Chatbot und Community-Bereiche waren laut Expose zunaechst nicht
  vorgesehen. Der archivierte AI-Bereich ist deshalb kein unerreichtes MVP-Ziel.
- Data-Science- und intelligente Funktionen wurden im Expose als offene
  Untersuchung beschrieben, nicht als feste Lieferzusage. Die lokale
  Wiederholungsstatistik ist eine kleine deskriptive Auswertung, aber kein
  Vorhersagemodell oder nachgewiesener USP.
- Benutzerkonten, Cloud-Synchronisierung und ein produktives Backend gehoeren
  zur spaeteren Produktentwicklung, nicht zum zugesagten KIP-MVP.
- Die native SalahLock-Sperre ist vorbereitet, aber nicht auf einem signierten
  iPhone verifiziert und darf nicht als fertig bezeichnet werden.

## 6. Formulierung fuer den Entwicklungsbericht

> Alle fuenf im Expose definierten MVP-Bereiche wurden als lokale
> Prototypfunktionen umgesetzt: Gebetszeiten, Dashboard, Fokus-Timer,
> Lernbereich und Einstellungen. Darueber hinaus wurden alle drei beispielhaft
> genannten Stretch-Goal-Richtungen bearbeitet: Moscheensuche,
> Ramadan-Tagesplanung sowie zusaetzliche Lern- und Motivationssysteme. Weitere
> Mehrleistungen liegen insbesondere in der modularen Architektur, der
> robusteren lokalen Speicherung, 236 automatisierten Tests, reproduzierbaren
> UI-Pruefungen, lokaler Benachrichtigungsplanung und vorbereiteter nativer
> iOS-Integration. Nicht verifizierte Geraetefunktionen und fachlich noch zu
> pruefende Inhalte werden bewusst nicht als produktionsreif dargestellt.

Diese Aussage zeigt die Mehrleistung, ohne aus Prototypen oder Vorarbeiten
fertige Produktfunktionen zu machen.

## 7. Nachtrag nach dem Bedienungstest

Am 10.11.2026 wurden alle sieben priorisierten UX-Befunde aus dem realen
Drei-Personen-Test im Produktcode korrigiert und technisch nachgeprüft. Die
fünf MVP-Bereiche blieben erhalten. Zusätzlich wurden vier risikoarme
Soll-Punkte umgesetzt: ruhigere Lernhierarchie, neutrale Methodenerklärungen,
klarer gruppierte Auswahlfelder und eine vollständigere Übersicht lokaler
Daten. TypeScript, 236/236 Tests, Webexport und die aktualisierten
Browserprüfungen bestanden. Ein erneuter Test mit realen Personen bleibt offen;
deshalb wird keine gemessene Verbesserung der Bedienbarkeit behauptet. Der
vollständige Nachweis steht unter
`../03-pruefung/bedienungstest-nachpruefung.md`.
