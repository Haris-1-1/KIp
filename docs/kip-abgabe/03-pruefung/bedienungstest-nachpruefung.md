# Bedienungstest: technische Nachprüfung der UX-Korrekturen

> Die im Dokument genannten 215 Tests sind der historische Stand der
> Nachpruefung vom 10.11.2026. Der aktuelle Abschlussstand umfasst 236/236
> Tests und steht unter [Qualitaetssicherung](qualitaetssicherung.md).

**Stand:** 10.11.2026  
**Bezug:** [Ergebnisse des realen Drei-Personen-Tests](bedienungstest-ergebnisse.md)  
**Art des Nachweises:** Codeabgleich, automatisierte Tests, isolierte
Browserabläufe und visuelle Eigenprüfung. Dies ist **kein erneuter Test mit
realen Personen**.

## Ausgangslage und Abgrenzung

Vor der Änderung bestanden TypeScript und 215/215 automatisierte Tests. Der
Codeabgleich bestätigte alle sieben priorisierten Befunde aus P1 bis P3. Die
fünf Exposé-MVP-Bereiche Gebetszeiten, Dashboard, Fokus-Timer, Lernen und
Einstellungen blieben im Umfang. Datenformate, Engines und native Verträge
wurden nicht verändert. Es kamen keine Accounts, Cloud, Community, Backends,
Grossmodule oder neue Abhängigkeiten hinzu.

## Nachprüfung je Befund

### 1. Einstieg und Lernablauf

- **Ursprüngliche Beobachtung:** „Lernen · fünf Fragen“ führte zu einer
  Lernübersicht; die beobachteten Pfadrunden enthielten vier Fragen.
- **Umgesetzte Änderung:** Der Einstieg nennt nun „Lernen · Runde wählen“ und
  beschreibt damit das tatsächliche nächste Ziel.
- **Technische Prüfung:** Ein frischer Browser-Speicher zeigte die neue
  Beschriftung und öffnete danach unverändert die Lernübersicht. Erststart-
  Speicherung und Navigation liefen im vollständigen Browserablauf durch.
- **Verbleibende Grenze:** Die Rundengrösse bleibt abhängig vom vorhandenen
  Fragenbestand und der bestehenden Auswahlregel.
- **Noch ausstehender realer Nachtest:** Prüfen, ob neue Personen nach der
  Beschriftung eine Auswahlübersicht statt einer sofort startenden Runde
  erwarten.

### 2. Stadt-Schnellauswahl und manuelle Speicherung

- **Ursprüngliche Beobachtung:** Schnellwahl speicherte sofort, während der
  manuelle Knopf „Stadt speichern“ weiterhin einen zweiten Klick nahelegte.
- **Umgesetzte Änderung:** Schnellauswahl und manuelle Eingabe sind getrennt
  beschriftet. Schnellwahl zeigt einen bestätigten Speicherzustand. Der
  manuelle Knopf heisst bei unverändertem Wert „Gespeichert“, ist dann
  deaktiviert und bietet nach Fehlern einen Retry. Ein synchroner Guard weist
  schnelle Doppelklicks ab.
- **Technische Prüfung:** Der Browserlauf wechselte per Schnellauswahl nach Bern,
  erkannte die Bestätigung, änderte danach manuell nach Basel und prüfte den
  deaktivierten bestätigten Zustand. Der bestehende Speicherpfad liefert bei
  Schreibfehler `false`; die UI zeigt dann ausdrücklich, dass die Stadt nur in
  der aktuellen Ansicht gilt und lokal nicht bestätigt ist.
- **Verbleibende Grenze:** Im finalen Browserlauf wurde kein echter
  Betriebssystem-Speicherfehler erzwungen; Fehler- und Retry-Regeln sind durch
  bestehende Store-/Repository-Tests und Codeabgleich abgesichert.
- **Noch ausstehender realer Nachtest:** Prüfen, ob vorsichtige Personen
  Schnellwahl und manuelle Eingabe ohne Rückfrage unterscheiden.

### 3. Quellen nach einer Lernrunde

- **Ursprüngliche Beobachtung:** Quellen waren während einer Frage erreichbar,
  fehlten aber in der Rundenzusammenfassung.
- **Umgesetzte Änderung:** Unterhalb von Ergebnis und Folgeaktionen liegt der
  zunächst eingeklappte Bereich „Fragen und Quellen“. Er zeigt jede verwendete
  Frage, alle vorhandenen Referenzen und bewusst auszulösende Quellenknöpfe.
- **Technische Prüfung:** Eine vollständige perfekte Vier-Fragen-Runde zeigte
  danach alle vier Grundlagenfragen und deren vorhandene Quran-Referenzen. Die
  Ansicht blieb bei 320 Punkten ohne horizontalen Überlauf und wurde visuell
  geprüft.
- **Verbleibende Grenze:** Inhaltliche und religiöse Fachprüfung bleibt
  ausstehend; es wurden keine neuen Quellen oder Aussagen ergänzt.
- **Noch ausstehender realer Nachtest:** Prüfen, ob Personen den eingeklappten
  Bereich nach Abschluss finden und die Zuordnung Frage–Quelle verstehen.

### 4. Level-Hinweis im Lernfluss

- **Ursprüngliche Beobachtung:** Ein globaler Level-Hinweis erschien während
  einer kurzen Runde zusätzlich zum Antwortfeedback und musste geschlossen
  werden.
- **Umgesetzte Änderung:** Bestätigte Aufstiege werden während des gesamten
  Lernmoduls gesammelt. Das Antwortfeedback bleibt auf Erklärung und XP
  konzentriert; die globale Freischaltung erscheint erst ausserhalb des
  Lernmoduls. Damit gibt es keine doppelte Level-Kommunikation zwischen Fragen.
- **Technische Prüfung:** Der Browserlauf überschritt in der Runde die erste
  Levelgrenze und bestätigte nach jeder Antwort sowie auf dem Ergebnis, dass
  kein globaler Hinweis eingeblendet war. Nach Wechsel zu „Heute“ erschien der
  gesammelte Aufstieg. Die bestehende Logik ignoriert geladenen Altstand,
  XP-Senkung und fehlgeschlagene Lernwrites weiterhin.
- **Verbleibende Grenze:** Der nachgelagerte Hinweis ist bewusst global und
  erscheint beim Verlassen des Lernmoduls, nicht direkt auf dem Ergebnis.
- **Noch ausstehender realer Nachtest:** Prüfen, ob die spätere Meldung noch
  verständlich zugeordnet wird und nicht vom nächsten Dashboard-Schritt ablenkt.

### 5. Aussagen zur Sofortwiederholung

- **Ursprüngliche Beobachtung:** „Alle Fehler geklärt“ behauptete mehr, als eine
  sofortige Wiederholung belegt. „Der Nachweis für heute ist gespeichert“ klang
  formeller und weitergehend als der lokale Store-Zustand.
- **Umgesetzte Änderung:** Die Texte lauten „Sofortwiederholung abgeschlossen“,
  „Für diese Übung richtig beantwortet“ und „Perfekte Runde für heute lokal
  gespeichert“.
- **Technische Prüfung:** Der Browserlauf beantwortete in einer Gebetsrunde eine
  Frage zuerst falsch, schloss die Runde ab und löste die einzelne
  Sofortwiederholung richtig. Die neuen Texte erschienen, die alte Aussage
  nicht. XP- und Wiederholungslogik wurden nicht geändert.
- **Verbleibende Grenze:** Die Sofortwiederholung belegt weiterhin weder
  Verständnis noch langfristiges Behalten.
- **Noch ausstehender realer Nachtest:** Prüfen, wie Personen die vorsichtigere
  Aussage ohne zusätzliche Erklärung deuten.

### 6. Direkter Link zur Berechnungsmethode

- **Ursprüngliche Beobachtung:** „Methode ändern“ öffnete Einstellungen, liess
  den Bereich „Berechnungsmethode“ aber geschlossen.
- **Umgesetzte Änderung:** Die Navigation trägt eine kleine explizite
  Einstellungsabsicht. Nur dieser Dashboard-Link öffnet den Methodenbereich;
  normale Tab-Navigation startet weiterhin ohne erzwungene Sektion.
- **Technische Prüfung:** Der Browserlauf öffnete den Bereich direkt und prüfte,
  dass „Gebetserinnerungen“ geschlossen blieb. Es werden weder DOM-Suche noch
  Zeitverzögerung für die Produktnavigation verwendet.
- **Verbleibende Grenze:** Der Screen scrollt an den Anfang; auf sehr kleinen
  Geräten kann der gesamte Methodentext weiteres vertikales Scrollen brauchen.
- **Noch ausstehender realer Nachtest:** Prüfen, ob Personen den geöffneten
  Bereich unmittelbar als Ziel des Dashboard-Klicks erkennen.

### 7. Fokusbegriffe

- **Ursprüngliche Beobachtung:** „Fokus-Demo“, „Fokusautomatik“, „Fokuszeit“ und
  „App-Sperre“ standen teilweise für unterschiedliche oder unklare Funktionen.
- **Umgesetzte Änderung:** Die lokale Funktion heisst in Dashboard, Fokus und
  Einstellungen „Fokus-Timer“. Die Auswahl nennt nicht sperrende
  „Beispiel-Apps“. Die einstündige Aktion pausiert ausdrücklich neue
  Fokusstarts. „Native App-Sperre“ bleibt der getrennten, unverifizierten
  iPhone-Funktion vorbehalten.
- **Technische Prüfung:** Start, Pause, Fortsetzung und vorzeitiges Ende liefen
  im Browser. Der neue Prüfer fand in der Fokusansicht weder „Fokus-Demo“ noch
  „Fokusautomatik“ und bestätigte die sichtbare Grenze „sperrt keine anderen
  Apps“.
- **Verbleibende Grenze:** Expo Go und Web sperren weiterhin keine Apps; eine
  native iPhone-Sperre wurde nicht aktiviert oder behauptet.
- **Noch ausstehender realer Nachtest:** Prüfen, ob Personen Timer und spätere
  native Sperre nun ohne Vorwissen auseinanderhalten.

### 8. Lernhierarchie (Soll-Punkt)

- **Ursprüngliche Beobachtung:** Während einer Runde konkurrierten Charakter,
  Gesamtstatistik und Motivationselemente mit der aktuellen Lernaufgabe.
- **Umgesetzte Änderung:** Charakterzusammenfassung und allgemeine Lernstatistik
  bleiben in der Übersicht, werden während einer aktiven Pfadrunde aber
  ausgeblendet. Das Dashboard nennt den konkreten Lernpfad beim Fortschritt.
- **Technische Prüfung:** Runde, Antworten, Erklärung, Quelle und Ergebnis
  blieben vollständig erreichbar. Die vorhandenen Motivationselemente wurden
  nicht gelöscht.
- **Verbleibende Grenze:** Die Lernübersicht bleibt funktionsreich und benötigt
  weiterhin redaktionelle Priorisierung.
- **Noch ausstehender realer Nachtest:** Prüfen, ob die aktive Runde ruhiger
  wirkt, ohne dass Motivationselemente schlechter auffindbar werden.

### 9. Berechnungsmethoden (Soll-Punkt)

- **Ursprüngliche Beobachtung:** MWL, Egyptian, Karachi und ISNA waren für P3
  nicht allgemeinverständlich erklärt.
- **Umgesetzte Änderung:** Jede Methode besitzt eine neutrale Kurzbeschreibung
  mit Bezeichnung und Winkeln. Zusätzlich erklärt die App den technischen
  Standardwert MWL und sagt ausdrücklich, dass dies keine Empfehlung für die
  Schweiz oder fachliche Freigabe ist.
- **Technische Prüfung:** Der direkt geöffnete Methodenbereich wurde bei 390
  Punkten visuell geprüft; Auswahlzustände und vorhandene Berechnung blieben
  unverändert.
- **Verbleibende Grenze:** Lokaler Abgleich und fachliche Prüfung fehlen
  weiterhin. Die Kurztexte ersetzen keine religiöse Beratung.
- **Noch ausstehender realer Nachtest:** Prüfen, ob die Erklärung für Personen
  ohne technisches Vorwissen reicht.

### 10. Auswahlgruppen (Soll-Punkt)

- **Ursprüngliche Beobachtung:** Es lag kein bestätigter Checkbox-Semantikfehler
  vor; die Zusammengehörigkeit kurzer Einzelauswahlen konnte visuell klarer sein.
- **Umgesetzte Änderung:** Horizontale Auswahlgruppen besitzen nun einen
  gemeinsamen ruhigen Rahmen und Hintergrund. Buttons, `aria-pressed`,
  Tastaturbedienung und Touchgrössen blieben erhalten.
- **Technische Prüfung:** Der breite UI-Lauf meldete bei 320, 390 und 1280
  Punkten keine geprüften Touchziele unter 44 Punkten und keinen Überlauf der
  Bedienelemente ausserhalb ausdrücklich scrollbar angelegter Rails.
- **Verbleibende Grenze:** Horizontales Wischen bleibt auf schmalen Geräten für
  längere Gruppen erforderlich.
- **Noch ausstehender realer Nachtest:** Prüfen, ob die Gruppen als
  zusammengehörige Einzelauswahl verstanden werden.

### 11. Lokale Datenübersicht (Soll-Punkt)

- **Ursprüngliche Beobachtung:** Die Einstellungen nannten lokale Speicherung,
  aber nicht die einzelnen gespeicherten Datenarten und Löschgrenzen.
- **Umgesetzte Änderung:** Die Übersicht nennt Stadt/Einstellungen,
  Lernfortschritt, Fokus-Statistik, Moschee-Favoriten, Wissens-Lesezeichen,
  Ramadan-Ziele und Charakterauswahl. Sie verweist auf vorhandene Lösch- und
  Entfernaktionen und nennt offen, wofür keine gemeinsame Löschung existiert.
- **Technische Prüfung:** Der Text erschien in Hell/Dunkel sowie beim
  150-Prozent-Web-Reflow ohne horizontalen Seitenüberlauf. Es wird weder
  Gesamtexport noch Kontolöschung behauptet.
- **Verbleibende Grenze:** Kein Konto, keine Cloud, kein Gesamtexport und keine
  zentrale Löschfunktion.
- **Noch ausstehender realer Nachtest:** Prüfen, ob die Übersicht die erwartete
  Datentransparenz schafft und die dezentralen Löschwege auffindbar sind.

## Technische Abschlussprüfung

- Ausgangslauf: `npm.cmd run check` erfolgreich, TypeScript und 215/215 Tests.
- Abschlusslauf: `npm.cmd run check` erfolgreich, TypeScript und 215/215 Tests.
- `npm.cmd run build:web`: erfolgreich, 423 Module, keine neue Abhängigkeit.
- `scripts/verify-ux-after-person-test.mjs`: sieben korrigierte Kernabläufe in
  frischem Speicher bestanden; 320/390 Punkte, reduzierte Bewegung, keine
  unbehandelten Browserfehler.
- `scripts/verify-clean-ui.mjs`: 49 Aufnahmen/Messungen bei 320, 390 und 1280
  Punkten, Hell/Dunkel und 150 Prozent Webtext; keine geprüften horizontalen
  Überläufe oder Touchziele unter 44 Punkten.
- Visuell geprüft: Einstieg 390 hell/reduziert, Ergebnis und Quellen 320,
  Methoden-Direktlink und Stadtstatus 390, Fokus 390, Sofortwiederholung 320,
  dunkle Einstellungen mit 150 Prozent Text bei 320 und dunkler Fokus bei 1280.

Maschinenlesbare Berichte und Screenshots liegen lokal im Produktrepository
unter `nachweise/ux-after-person-test/` und `nachweise/clean-redesign/`.

## Offene Grenzen

- Kein erneuter Test mit P1, P2, P3 oder anderen realen Personen wurde
  durchgeführt; eine gemessene Verbesserung wird nicht behauptet.
- Native iPhone-Prüfung, VoiceOver, Dynamic Type, Safe Areas,
  Benachrichtigungszustellung und native App-Sperre bleiben offen.
- Religiöse Lerninhalte und Gebetsberechnung bleiben fachlich ungeprüft.
- Browser-Reflow und Headless-Interaktion ersetzen keine reale Gerätebedienung.

## Status des realen Nachtests

Ein erneuter realer Test mit denselben Aufgaben aus
Ein erneuter realer Nachtest ist weiterhin offen. Dabei sollen insbesondere die
neuen Erwartungen an Einstieg, Stadtbestätigung, Quellenauffindbarkeit,
nachgelagerte Levelmeldung, Methodenlink und Fokusbegriffe beobachtet werden.
