# KIP-relevante Unterlagen

Dieser Ordner buendelt die Nachweise und Unterlagen fuer das Modul **KI-gestuetztes Programmieren (KIP)**. Er ist der Einstiegspunkt fuer Dozent, Abgabe und muendliche Pruefung.

## Inhalt

### 01 · Projektunterlagen

- `01-projektunterlagen/UmmahOS_App-Konzept_KIP.pdf`: urspruengliches Projektkonzept.

### 02 · Arbeitsprozess

- [Gesamtprotokoll](02-arbeitsprozess/gesamtprotokoll.md): fuehrende chronologische Dokumentation mit fortlaufender Eintragsnummer, Projekttag, sofern bekanntem Datum, Auftrag, Entscheidungen, Begruendungen, Umsetzung, Pruefung und naechstem Schritt. Uhrzeiten werden nicht erfasst.
- [Entwicklungsprotokoll](02-arbeitsprozess/entwicklungsprotokoll.md): Ziele, KI-Einsatz, Ergebnisse, Pruefung, Eigenleistung und naechste Schritte.
- [Prompt-Protokoll](02-arbeitsprozess/prompt-protokoll.md): relevante Nutzerauftraege, nachtraegliche Vorgaben und wichtige Strategiewechsel.
- [Entscheidungsprotokoll](02-arbeitsprozess/entscheidungsprotokoll.md): zentrale technische und produktbezogene Entscheidungen mit Begruendung.

### 03 · Verstaendnis und Pruefung

- [Verstaendnis und Ownership](03-verstaendnis-und-pruefung/verstaendnis-und-ownership.md): Fragen und Mini-Aufgaben fuer den eigenen Verstaendnisnachweis.
- [Verifikation](03-verstaendnis-und-pruefung/verifikation.md): ausgefuehrte Tests, Browserpruefung und bekannte Grenzen.
- `03-verstaendnis-und-pruefung/nachweise/`: Screenshots der geprueften Oberflaeche.

### 04 · Sicherheit

- [Bedrohungsmodell](04-sicherheit/bedrohungsmodell.md): Daten, Vertrauensgrenzen, Risiken und Schutzmassnahmen.
- [Abhaengigkeiten](04-sicherheit/abhaengigkeiten.md): dokumentierter npm-Audit und Umgang mit offenen Meldungen.

### 05 · Quellen und Lizenzen

- `05-quellen/expo-template-license.txt`: Lizenz der verwendeten offiziellen Expo-Vorlage.
- Religioese Beispielinhalte enthalten ihre konkreten Quell-URLs direkt im Code unter `src/features/learning/questions.ts` und `src/features/knowledge/library.ts`.

### 06 · Abgabe

- [Entwicklungsbericht-Grundgeruest](06-abgabe/entwicklungsbericht-grundgeruest.md):
  Gliederung fuer 8–12 Seiten mit belegbaren Projektfakten, Beispielen und klar
  markierten persoenlichen Reflexionsstellen.
- [Abgabe-Checkliste](06-abgabe/abgabe-checkliste.md): noch offene Nachweise,
  persoenliche Antworten, Repositorykontrollen und Zeitplan bis zur Abgabe.
- [KIP-Abgrenzung und Messplan](06-abgabe/kip-abgrenzung-und-messplan.md):
  fester Abgabeumfang, messbare Nachweise, Sitzungsprotokoll und klare Grenze
  zu spaeteren Produktfunktionen.
- [Expose-Soll-Ist-Matrix und Mehrleistung](06-abgabe/expose-soll-ist-mehrleistung.md):
  fuenf verbindliche MVP-Bereiche, umgesetzte Stretch Goals und weitere
  belegbare Zusatzleistungen.
- [Security- und Legal-Abgabecheck](06-abgabe/security-legal-abgabecheck.md):
  aktuelle Datenfluesse, Schutzmassnahmen, offene Risiken sowie Themen vor
  einer spaeteren Veroeffentlichung.

## Technische Erklaerungen bleiben an ihrem Platz

Diese Dateien sind fuer Verstaendlichkeit und Entwicklung wichtig und wurden deshalb nicht verschoben:

- [Projekt-README](../README.md): Installation, Start, aktueller Funktionsstand und Ordnerstruktur.
- [Architektur](../docs/architecture/README.md): Verantwortungen und Datenfluss.
- [Produktkonzepte](../docs/concepts/01-product.md): aktive Produktvision und Detailkonzepte.
- [Roadmap](../docs/roadmap.md): Umsetzungsreihenfolge.
- [iPhone-Anbindung](../native/ios/README.md): native Screen-Time-Planung und Grenzen.
- [Security-Code](../src/security/README.md): Ort und Zweck der Eingabevalidierung.
- `tests/`: ausfuehrbare Nachweise fuer die Fachlogik.

## Aktueller Abgabestatus

Das Projekt ist ein umfangreich gepruefter Prototyp, keine fertige Gesamt-App.
Der dokumentierte Stand besteht aus TypeScript, 215 automatisierten Tests und
einem Web-Build. Dashboard, offline berechnete Gebetszeiten, Fokus, Lernen,
Einstellungen, Moschee-Pilotverzeichnis, Ramadan-Planung, Knowledge und
Charakter sind als lokale Funktionen beziehungsweise Prototypen vorhanden.
Native iPhone-Sperre, echte Geraetepruefung, fachlicher Review und mehrere
spaetere Produktmodule sind weiterhin offen. Der AI-/Chatbot-Bereich ist wegen
unberechenbarer API-Kosten unter `archiv/ai` pausiert.

Das Gesamtprotokoll muss nach jeder wesentlichen Aufgabe aktualisiert werden. Entwicklungs-, Prompt-, Entscheidungs- und Verstaendnisprotokoll liefern zusaetzliche Detailnachweise. Haris muss die zentralen Komponenten in eigenen Worten erklaeren koennen.
