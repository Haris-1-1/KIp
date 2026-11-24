# Entscheidungsprotokoll

> Chronologischer Nachweis zentraler Entscheidungen. Fruehere offene Punkte
> bleiben als damalige Begruendung erhalten; der aktuelle Status steht im
> [Produktstatus](../../product-status.md).

## 09.10.2026 · Ein gemeinsames mobiles Projekt

**Entscheidung:** UmmahOS wird als Expo-/React-Native-Projekt mit TypeScript aufgebaut.

**Begruendung:** Eine gemeinsame Codebasis kann iPhone und spaeter Android bedienen. Expo erlaubt eine schnelle Browser-Vorschau, waehrend Betriebssystem-Funktionen in klar getrennten nativen Bereichen umgesetzt werden.

**Grenze:** Die Browser-Vorschau beweist keine native iPhone-Funktion. Screen Time muss auf einem echten iPhone mit einer passenden Buildumgebung getestet werden.

## 09.10.2026 · Kleine getrennte Verantwortungen

**Entscheidung:** UI, Application-State, Fachlogik, lokaler Speicher, Security, Plattform-Anbindung und Produktmodule erhalten eigene Ordner.

**Begruendung:** Zentrale Regeln bleiben erklaerbar und unabhaengig von der Darstellung testbar. `App.tsx` bleibt ein kleiner Einstiegspunkt.

## 09.10.2026 · Schweiz und iPhone zuerst

**Entscheidung:** Der erste Markt ist die Schweiz; die erste native Plattform ist iPhone.

**Folgen:** `Europe/Zurich`, CHF, Schweizer Staedte und eine spaetere Aufteilung in Deutsch, Franzoesisch und Italienisch sind vorbereitet. Family Controls, Managed Settings und Device Activity bestimmen die native SalahLock-Planung.

## 09.10.2026 · Keine vorgetaeuschten Integrationen

**Entscheidung:** Beispielgebetszeiten und Fokus-Simulation werden sichtbar als Demo bezeichnet. Der App-Blocker meldet derzeit `supported: false`.

**Begruendung:** Nutzer und Dozent sollen erkennen koennen, welche Funktionen tatsaechlich implementiert sind und welche erst als Vertrag oder Konzept existieren.

## 09.10.2026 · Lokale Daten validieren

**Entscheidung:** Auch Daten aus lokalem Speicher werden vor Verwendung validiert und versioniert.

**Begruendung:** Alte App-Versionen, manuelle Veraenderungen oder korrupte Daten duerfen keine ungueltigen Zustaende erzeugen. Unbekannte Felder werden nicht uebernommen.

## 09.10.2026 · AI-/Chatbot-Bereich archivieren

**Entscheidung:** Ask Ummah AI, Chatbot und intelligente AI-Planung sind aus dem aktiven Produktumfang entfernt und unter `archiv/ai` aufbewahrt.

**Begruendung:** Laufende API-Kosten sind ohne Anbieterwahl, Budgetgrenze und automatische Abschaltung unberechenbar. Die aktive App sendet keine AI-Anfragen und enthaelt keinen Provider-Schluessel.

**Reaktivierungsbedingung:** Ausdruecklicher Nutzerentscheid sowie festgelegter Anbieter, maximales Budget, Rate Limits, automatische Kostenabschaltung und Datenschutzkonzept.

## 19.10.2026 · Moscheeverzeichnis mit getrenntem Online-Abgleich und Review

**Entscheidung:** Zwei reale Einrichtungen aus Primärquellen beginnen als klar begrenzte Startauswahl mit Status `draft`. Quellenabgleich, technische Validierung und Bestätigung durch Einrichtungen sind unterschiedliche Nachweise. Zeiten werden erst mit redaktionell geprüfter Quelle und passendem Gültigkeitsfenster angezeigt.

**Begruendung:** Website-Sprachen, allgemeine Gebetszeiten und undatierte Freitagsangaben rechtfertigen keine aktuellen Predigtsprachen oder Jumuah-Uhrzeiten. Der nächste Schweizer Freitag ist der Bezugstag; eine am Montag noch gültige, vor Freitag ablaufende Zeit darf nicht als Empfehlung erscheinen.

**Umsetzung:** Pure Engine, versionierter ID-Speicher, Suche/Kantonsfilter, Quellen-/Kartenlinks und Favoriten mit bestätigtem Speichererfolg. Keine Standortabfrage, kein Konto und keine automatische Kontaktaufnahme. Korrupter Favoritenspeicher wird nicht still überschrieben.

## 21.10.2026 · Kernabläufe statt zusätzlicher Module verfeinern

**Entscheidung:** Fokus erhält direkte Dauerwahl und flüchtige Ergebnisrückmeldung;
Lernen erhält einen getrennten Übungsmodus für Fehler der aktuellen Runde.
Das Dashboard verlinkt die bestehenden Einstellungs- und Fokusansichten.

**Begruendung:** Die vorhandenen Kernfunktionen werden mit weniger Suchwegen
benutzbar. Fehlerwiederholung unterstützt Lernen ohne zusätzliche XP oder
Änderung der Regeln für perfekte Runden. Die Fokus-Rückmeldung braucht kein
neues Speicherformat und keine zusätzlichen gespeicherten Einzelzeitpunkte.

**Grenzen:** Fokus bleibt ausdrücklich Demo. Vergangene Gebetszeitpunkte sind
keine Erledigt-Markierungen. Die bestehende Statistik enthält weiterhin nur
lokale Tagessummen. Browser- und iPhone-Bediennachweis dieses Stands sind offen.

## 21.10.2026 · Speichererfolg vor Fortschrittsbestätigung

**Entscheidung:** Lernen und Fokusstatistik erhalten testbare Application-Stores.
Ein fehlender Speicherstand beginnt leer; ein beschädigter oder nicht lesbarer
Stand sperrt Änderungen und bietet einen erneuten Ladeversuch an. Bestehende
Schlüssel und gültige Lernstände der Versionen 1 und 2 bleiben kompatibel.

**Begruendung:** Zuvor konnte ein Ladefehler wie ein leerer Stand wirken und
später überschrieben werden. Optimistisch angezeigte XP oder geleerte Statistiken
konnten ausserdem Erfolg vortäuschen, wenn der Speicherzugriff scheiterte.

**Umsetzung:** Lernantworten veröffentlichen XP und Rundenstatus gemeinsam nach
erfolgreichem Schreiben. Fokusabschlüsse werden bei Fehlern ohne App-Auswahl
flüchtig zum erneuten Speichern vorgehalten; die Anzeige enthält nur bestätigte
Summen. Löschen wird erst nach Entfernen des Schlüssels angezeigt. Neue Demos
warten während Fehler-/Speicherzuständen; die übrigen Module bleiben erreichbar.

**Grenze:** Flüchtige Fokusabschlüsse überleben keinen App-Neustart. Es gibt keine
automatische Reparatur, Löschung oder Cloudkopie beschädigter Daten.

## 21.10.2026 · Eigener Charakter als kosmetisches Spielsystem

**Entscheidung:** Die aktive Lernlicht-Darstellung wird durch einen benennbaren
Charakter mit zwölf Leveln und 18 kosmetischen Katalogeinträgen ersetzt.
Form, Farbe, Accessoire und Welt können unabhängig kombiniert werden.
Bestehende bestätigte Lern-XP bleiben die einzige Grundlage der Freischaltungen.

**Begruendung:** Der Nutzer möchte mehr Freude am Leveln, einen eigenen
Charakter und sichtbare Freischaltungen. Eine erste Belohnung bei 20 XP und
eine neue Belohnung je Level machen den Fortschritt früher erlebbar.
Ausgewählte Looks werden separat lokal gespeichert; das bestehende
Lernspeicherformat und seine XP-Regeln bleiben kompatibel.

**Umsetzung:** Garderobe mit getrennten Vorschau-/Anlegen-Aktionen,
Lade-/Speicherfehlerbehandlung, kurze Levelmeldungen im Quiz und in der
App-Shell sowie Meilensteine mit Abzeichen. Levelmeldungen erscheinen bei
neuen bestätigten XP, nicht beim Wiederladen eines alten Lernstands.

**Grenzen:** Die kosmetischen Belohnungen bewerten keine religiöse Praxis.
Es werden weder neue religiöse Inhalte noch native Fähigkeiten eingeführt.
Browser-/iPhone-Sichtprüfung und Bediennachweis sind weiterhin offen.

## 21.10.2026 · Tagesmissionen und sichtbare Level-Reise

**Entscheidung:** Drei freiwillige Tagesmissionen und eine aufklappbare Reise
durch alle zwölf Charakterlevel ergänzen das Spielsystem. Missionen zählen
bestätigte Antwortversuche und Themenvielfalt; sie erzeugen keine Bonus-XP.

**Begruendung:** Kleine erreichbare Ziele geben dem Lernen Orientierung.
Auch falsche Antworten gehören zum Lernen. Eine Vorschau aller Freischaltungen
macht kommende kosmetische Belohnungen konkret und lässt Nutzer selbst wählen.

**Umsetzung:** Die pure Missions-Engine leitet den Zustand aus bestehenden
Antwortschlüsseln und dem Schweizer Tag ab. Kompakte Karten erscheinen im
Charakter- und Lernbereich. Die Level-Reise zeigt XP-Grenzen, Looknamen und
die ausgewählte Avatarvorschau direkt in der betreffenden Stufe. Der bestehende
App-Zeitgeber aktualisiert die Tagesanzeige. Kein neues Speicherformat nötig.

**Grenzen:** Missionsabschluss bewertet Antwortversuche, nicht richtige
Antworten oder Frömmigkeit. Die bestehende Begrenzung der Antwortschlüssel
bleibt erhalten. Browser-/iPhone-Bediennachweis steht aus.

## 22.10.2026 · Mobile Klarheit vor neuem Funktionsumfang

**Entscheidung:** Der nächste Verbesserungsblock vereinfacht drei vorhandene
Oberflächen, statt ein weiteres Modul zu beginnen. Geplante Module werden als
Vorschau bezeichnet, technische Statusinformationen in den Einstellungen
hierarchisiert und das Charakter-Studio für 320/390 Punkte verdichtet.

**Begründung:** Die grösste offene Qualitätslücke lag im mobilen Sichtnachweis
der zuletzt ausgebauten Oberflächen. Klare Produktzustände und weniger Dichte
verbessern die Bedienung, ohne neue Fach-, Speicher- oder Sicherheitsrisiken
einzuführen.

**Grenzen:** Der Browsernachweis ersetzt weder VoiceOver noch grosse
iOS-Systemschrift, Safe Areas oder einen echten iPhone-Build. Native Sperren
und fachlich nicht freigegebene Inhalte bleiben unverändert offen.

## 22.10.2026 · Horizontale Auswahl nur für kurze mobile Gruppen

**Entscheidung:** Modul- und Lernpfadkarten, Look-Kategorien, Looks sowie kurze
Auswahlchips werden auf schmalen Geräten horizontal wischbar. Einstellungen
und Meilensteine starten minimiert. Der globale Screen, Formulare,
Quizantworten, Gebetszeilen, Quellenkarten, chronologische Level und
Sicherheitsinformationen bleiben vertikal.

**Begründung:** So sinkt die anfängliche Seitenlänge und die Oberfläche wirkt
wie eine native App, ohne zusammengehörige Lesetexte oder wichtige
Entscheidungen hinter schwer auffindbaren Gesten zu verstecken. Sichtbare
Anschnitte signalisieren, dass weitere Karten seitlich erreichbar sind.

**Grenzen:** Horizontales Wischen ist eine Ergänzung, keine alleinige
Navigation. Alle Elemente bleiben fokussierbar und beschriftet; Touchziele
werden nicht unter 44 Punkte verkleinert.

## 23.10.2026 · Eine zentrale Darstellung mit kleiner Speichergrenze

**Entscheidung:** Die aktive Oberfläche verwendet eine zentrale semantische
Light-/Dark-Palette. Nutzer wählen System, Hell oder Dunkel; gespeichert wird
ausschliesslich dieser eine validierte Wert unter einem eigenen Schlüssel.

**Begründung:** Die Systemoption ist auf Mobilgeräten erwartbar, eine explizite
Auswahl bleibt trotzdem möglich. Zentrale Tokens halten Kontrast und Zustände
über alle Screens konsistent und vermeiden fest verdrahtete Hintergrundfarben.

**Grenzen:** Der Theme-Speicher enthält keine Nutzungs- oder Profildaten. Ein
erfolgreicher Typecheck und Kontrasttest ersetzt keine Prüfung von Safe Areas,
Screenreader, grosser Systemschrift oder nativen Systemleisten auf Geräten.

## 23.10.2026 · Sekundengenauer Countdown ohne sekündliche Vollberechnung

**Entscheidung:** Der sichtbare Countdown und die native Sperr-Reconciliation
bleiben sekundengenau. Gebetsprovider und Tagestabellen werden nach Ort,
Methode und Schweizer Kalendertag wiederverwendet; nächstes Gebet und
Benachrichtigungsfilter aktualisieren minutenweise. Lernpfade, Missionen,
Achievements und Streak werden nach Fortschritt und Schweizer Tag memoisiert.

**Begründung:** Die statischen und minutengenauen Werte wurden bisher durch den
Sekundentakt unnötig wiederholt berechnet. Die neue Taktung senkt CPU-Arbeit,
ohne sichtbare Zeitauflösung, Tageswechsel oder Einstellungsreaktion zu ändern.

**Grenzen:** Es wird keine native Leistungs- oder Akkumessung behauptet. Grosse
iOS-Systemschrift, VoiceOver, Safe Areas und reale Touchgesten bleiben auf einem
Gerät zu prüfen.

## 10.11.2026 · Beobachtete UX-Probleme vor neuem Funktionsumfang

**Entscheidung:** Die sieben bestätigten Muss-Befunde aus dem realen
Drei-Personen-Test werden innerhalb der bestehenden UI korrigiert. Zusätzlich
werden nur vier eng verbundene, risikoarme Soll-Punkte umgesetzt. Engines,
Datenformate, native Verträge und die fünf Exposé-MVP-Bereiche bleiben
unverändert.

**Begruendung:** Die Beobachtungen betreffen Erwartungen, Zustandsbestätigung,
Quellenauffindbarkeit, Lernfluss, Sprache und Navigation. Kleine explizite
UI-Zustände lösen diese Probleme nachvollziehbarer als neue Fachlogik oder ein
Redesign. Ein realer Nachtest darf nicht durch automatisierte Prüfung ersetzt
oder als bereits bestanden ausgegeben werden.

**Umsetzung:** Einstieg nennt Rundenwahl; Stadtwege sind getrennt bestätigt;
Quellen bleiben nach der Runde erreichbar; Levelaufstiege werden während des
Lernmoduls gesammelt; Wiederholungstexte sind enger; Dashboard-Navigation trägt
eine stabile Methodenabsicht; die lokale Funktion heisst Fokus-Timer.
Lernhierarchie, Methodenerklärungen, Auswahlrahmen und lokale Datenübersicht
wurden ergänzend verbessert.

**Grenzen:** Kein erneuter realer Personentest, kein iPhone-/VoiceOver-/Dynamic-
Type-Nachweis und keine fachliche Freigabe. Native App-Sperre bleibt
unverifiziert und klar vom Fokus-Timer getrennt.

## 23.11.2026 · Abgabereife vor neuem Funktionsumfang

**Entscheidung:** Bis zur KIP-Abgabe werden keine Konten, Cloud-, Community-,
Backend-, Zahlungs- oder AI-Funktionen begonnen. Prioritaet haben belegbarer
MVP-Stand, Bericht, Datenschutzgrenzen, reproduzierbare Tests und ehrliche
Kennzeichnung offener nativer Funktionen.

**Begruendung:** Alle fuenf Expose-MVP-Bereiche sind vorhanden. Weitere
Grossmodule wuerden neue Datenfluesse und Risiken erzeugen, ohne die bewertete
Reflexion und Nachweisqualitaet zu verbessern. Der aktuelle Nutzen liegt in
Stabilisierung, Verstaendlichkeit und einem nachvollziehbaren Abschlussstand.

**Umsetzung:** Lokale Daten werden inventarisiert und nur ueber eine
zweistufige, verifizierende Loeschaktion entfernt. Fremde Storage-Werte bleiben
erhalten; Teilfehler werden sichtbar. Datenschutztexte nennen lokale
Datenkategorien, fehlende Konten, Cloud, Analytics, Werbung und GPS sowie
bewusst geoeffnete externe Links. Fehlende Betreiber- und Hosterangaben bleiben
als offene Veroeffentlichungsgrenze dokumentiert.

**Grenzen:** Die Entscheidung ist eine Prototyp- und Abgabegrenze, keine
Produktions- oder Rechtsfreigabe. Der echte iPhone-, VoiceOver-, Dynamic-Type-,
Benachrichtigungs-, Fach- und Nachtest bleibt ausstehend.
