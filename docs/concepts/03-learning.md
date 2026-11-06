# Islamic Learning und Gamification

## Inhaltliche Leitplanken

Der erste belastbare Fragenpool enthält 28 Fragen in sieben Kategorien: Grundlagen, Gebet, Gebetswaschung, Fasten, Quran, Prophetengeschichte und respektvolles Miteinander. Jede Frage besitzt eine stabile ID, Schwierigkeit, vier eindeutige Antwortmöglichkeiten, den richtigen Index, eine kurze Erklärung, strukturierte Quellen und einen Reviewstatus.

Die Inhalte sind bewusst eng begrenzt:

- nur direkt aus Quran-Versen belegbare, weitgehend unstrittige Grundlagen;
- keine Abwertung von Gruppen, Rechtsschulen oder Menschen;
- keine Takfir-, Frömmigkeits- oder Heilsbewertung;
- keine strittigen Fiqh-Details;
- im ersten Pool keine Hadith-Fragen, um Authentizitäts- und Einordnungsfragen nicht ohne Fachreview zu vereinfachen.

Die Kategorie „Respektvolles Miteinander“ greift Quran 49:6 und 49:11–13 auf: Nachrichten prüfen, nicht verspotten, keine üble Nachrede und gegenseitiges Kennenlernen. Fortschritt bewertet ausschließlich beantwortete Wissensfragen und Aktivität in der App, niemals den Glauben oder die Frömmigkeit eines Menschen.

## Quellen und Review

Jede Frage verweist mit Suren- und Versnummer auf einen direkten HTTPS-Link bei [Quran.com](https://quran.com/). Die Anwendung zeigt Referenz und Link an. Alle 28 Fragen tragen zwingend den Status `pending-scholar-review`. Dieser Status bedeutet: technisch und redaktionell vorbereitet, aber nicht durch eine qualifizierte islamische Fachperson für eine Veröffentlichung freigegeben.

Die Poolvalidierung lehnt doppelte oder ungültige IDs, unbekannte Kategorien und Schwierigkeitswerte, eine andere Zahl als vier Antworten, ungültige Antwortindizes, fehlende Quellen, indirekte oder unsichere Links und jeden anderen Reviewstatus ab. Eine spätere fachliche Freigabe braucht einen dokumentierten Reviewprozess; der aktuelle Status darf nicht einfach im Datensatz umbenannt werden.

## Lernfortschritt

Bereits vorhanden sind Antwortauswertung, 10 XP pro richtiger Erstantwort je Schweizer Kalendertag, lokaler Fortschritt und aufeinanderfolgende Lerntage nach `Europe/Zurich`. Wiederholen am selben Tag erzeugt keine weiteren XP. Richtige Antworten sind im Pool stabil auf unterschiedliche Positionen verteilt.

## Kosmetisches Levelsystem und Lernbegleiter

Seit 21.10.2026 begleitet ein individuell gestaltbarer Charakter den Lernfortschritt. Der Startbegleiter „Lumi“ kann umbenannt werden; Form, Farbe, Accessoire und Welt lassen sich getrennt auswählen. Die Figuren sind originale code-native Fantasieformen. Religiöse Rangtitel oder Gegenstände werden nicht als Belohnung verwendet.

Zwölf Charakterlevel beginnen bei 0, 20, 50, 100, 180, 280, 420, 600, 850, 1.150, 1.500 und 2.000 XP. Jede Stufe eröffnet einen weiteren Look; der erste Schal ist nach zwei richtigen Erstantworten erreichbar. 18 Katalogeinträge umfassen drei Formen, fünf Farben, sechs Accessoire-Optionen inklusive „ohne“ und vier Welten. Freischaltungen werden ausschliesslich aus bestätigten bestehenden Lern-XP berechnet. Das Learning-v2-Speicherschema bleibt unverändert; nur die persönliche Auswahl und der Name liegen im getrennten Companion-v1-Speicher. Details: [Companion-Konzept](09-companion.md).

Level und Meilensteine visualisieren ausschliesslich App-Lernaktivität. Die bisherige sechsfarbige Lernlicht-Darstellung ist durch den Charakterbereich abgelöst; ihre alten Komponenten und Tests bleiben als Vorgänger erhalten und sind nicht mehr in die aktive Oberfläche eingebunden. Bestehende XP werden ohne Rücksetzung für die neuen zwölf Level verwendet.

Die Quizkarten zeigen einen zugänglichen Fortschrittsbalken, sichtbaren Rundenstand und unterscheidbares Antwortfeedback. Die mögliche XP-Menge wird als Obergrenze ausgewiesen, weil falsche oder am selben Schweizer Tag bereits beantwortete Fragen keine XP vergeben. Inhalt, Quelle und ausstehender Fachreviewstatus der religiösen Fragen bleiben unverändert.

Nach einer Lernpfad-Runde können ausschließlich die in dieser Runde falsch beantworteten Fragen gezielt geübt werden. Dieser klar gekennzeichnete Übungsmodus wertet Antworten lokal aus und wiederholt jede offene Frage bis zur richtigen Lösung. Er ruft weder die normale Antwort- noch die Rundenlogik auf und verändert deshalb keine XP, Serie, perfekte Runde oder gespeicherten Lernfortschritt. Quellenhinweis und ausstehender Fachreview bleiben auch beim Üben sichtbar; eine vollständige normale Runde kann jederzeit neu gestartet werden.

## Lernpfade

Die 28 vorhandenen Fragen sind in drei Lernpfade mit sieben Schritten gegliedert: Grundlagen und Miteinander, Gebet und Fasten sowie Quran und Prophetengeschichte. Jeder Schritt verweist nur auf eine bereits vorhandene Kategorie; die Pfade fügen keine neuen religiösen Aussagen hinzu. Zusammen decken sie jede Kategorie und jede Frage genau einmal ab.

Der Fortschritt eines Schritts und Pfads wird aus den bereits lokal gespeicherten Antwortschlüsseln abgeleitet. Deshalb bleibt das bestehende Speicherschema kompatibel und braucht keine Migration. Angezeigt wird beantwortetes Wissen, nicht Frömmigkeit. Ungültige oder fremde Fortschrittsschlüssel werden bei der Ableitung ignoriert.

## Tägliche Challenge

Die Daily Challenge wird ohne Zufall, Netzwerk oder Gerätezeitzone aus dem aktuellen Kalendertag in `Europe/Zurich` und dem stabilen Fragenpool bestimmt. Innerhalb desselben Schweizer Tages bleibt die Frage identisch; aufeinanderfolgende Kalendertage wählen nacheinander andere Fragen und rotieren nach dem Ende des Pools. Damit gelten die Schweizer Mitternachtsgrenzen im Winter und Sommer einschließlich der Zeitumstellungen.

Die Challenge nutzt dieselbe Antwort- und XP-Regel wie die Lernpfade. Eine Frage kann daher auch dann nicht mehrfach XP erzeugen, wenn sie am selben Tag sowohl im Lernpfad als auch als Challenge erscheint.

## Achievements und perfekte Runden

Achievements bilden ausschließlich messbare Lernaktivität in der App ab: richtige Wissensantworten, einen vollständig beantworteten Lernpfad und perfekte Runden. Sie treffen keine Aussage über Glauben, Charakter oder Frömmigkeit. Die fünf ersten Auszeichnungen werden aus den validierten Fortschrittsdaten abgeleitet und vergeben keine zusätzlichen XP.

Eine perfekte Runde beginnt ausdrücklich beim Öffnen eines Lernpfad-Schritts. Sie ist nur erfolgreich, wenn alle Fragen dieses Schritts innerhalb derselben gestarteten Runde, am selben Schweizer Kalendertag und jeweils beim ersten Versuch richtig beantwortet werden. Eine falsche, bereits früher am Tag beantwortete, doppelte, fremde oder nach dem Tageswechsel gegebene Antwort verhindert die perfekte Runde. In diesem Fall erklärt die UI ehrlich, dass ein neuer perfekter Versuch erst nach dem nächsten Schweizer Tageswechsel möglich ist; die Fragen bleiben normal lernbar. Pro Schweizer Tag und Pfadschritt wird höchstens ein eindeutiger Nachweis gespeichert; Wiederholen erzeugt weder weitere Nachweise noch Bonus-XP.

Das lokale Speicherformat wurde von Learning-v1 auf Learning-v2 erweitert. Version 1 wird rückwärtskompatibel mit einer leeren Liste perfekter Runden gelesen und beim nächsten Speichervorgang als Version 2 geschrieben. Rundennachweise werden auf gültiges Datum, sichere Schritt-ID, Eindeutigkeit und Größenbegrenzung validiert. Vor dem Verbuchen validiert die pure Engine zusätzlich, dass Fragen- und Antwortmengen nicht leer, jeweils eindeutig und vollständig identisch sind; ein extern konstruierter `complete`-Wert genügt nicht. Die laufende Runde bleibt absichtlich flüchtiger Application-State und wird nicht als unvollständige Leistung persistiert.

Der Speicherzugriff verwendet weiterhin denselben Schlüssel, unterscheidet aber jetzt strikt zwischen einem leeren Speicher und nicht lesbaren Daten. Nur begrenzte, vollständig validierte Version-1- oder Version-2-Daten werden freigegeben; unbekannte Versionen, ungültiges JSON, ungültige Fortschrittswerte und übergroße Datensätze sperren Lernschreibvorgänge. Die Rohdaten werden dabei weder gelöscht noch durch einen vermeintlich leeren Fortschritt überschrieben. Die Oberfläche zeigt den Ladefehler ausdrücklich und bietet einen erneuten Ladeversuch an.

Antwort, XP, Serie, Rundenfortschritt und ein möglicher Nachweis für eine perfekte Runde werden als ein gemeinsamer lokaler Schreibvorgang behandelt. Erst nach dessen Erfolg erscheinen Antwortfeedback und Belohnung in der Oberfläche. Bei einem Schreibfehler bleibt dieselbe Frage offen, der zuletzt bestätigte Fortschritt unverändert und die Antwort kann erneut versucht werden. Während eines Schreibvorgangs verhindern Store und Oberfläche parallele Doppelantworten. Der reine Fehler-Übungsmodus bleibt davon getrennt und schreibt weiterhin keine XP oder Fortschrittsdaten.

## Offen

Vor einer Veröffentlichung müssen alle Fragen von einer qualifizierten Fachperson geprüft, Übersetzungsnuancen kontrolliert und der Review nachvollziehbar dokumentiert werden. Die Fokus-Statistik ist als getrennter lokaler Funktionsblock umgesetzt; native Gentle-Knowledge-Challenges bleiben offen. Perfekte Runden werden derzeit bei einem App-Neustart bewusst neu begonnen; nur abgeschlossene Nachweise bleiben lokal erhalten.
