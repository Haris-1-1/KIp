# Projektregeln

## Modell- und Agenten-Routing

- Vor jeder substanziellen Aufgabe intern pruefen: Umfang, Unklarheit, Risiko, benoetigte Recherche und ob unabhaengige Teilaufgaben existieren. Der Nutzer muss Modellwahl oder Unteragenten nicht eigens verlangen.
- Fuer kleine, klar begrenzte Aenderungen, Extraktionen, Umbenennungen, Formatierungen und wiederholbare Arbeiten `quick_worker` mit `gpt-5.6-luna` und Reasoning `high` verwenden, sofern die Delegation mehr als nur einen winzigen Einzelschritt umfasst.
- Winzige Einzelschritte direkt erledigen. Einen Unteragenten nur zum Sparen weniger Zeilen zu starten verbraucht meist mehr Tokens.
- Fuer die meisten normalen Aufgaben, mehrstufige Implementierung und koordinierte Arbeiten `implementation_worker` mit `gpt-5.6-sol` und Reasoning `medium` verwenden.
- Fuer schwierigere Implementierung, Migrationen, komplexe Fehlerbehebung und Aufgaben mit vielen zusammenhaengenden Randfaellen `deep_worker` mit `gpt-5.6-sol` und Reasoning `high` verwenden.
- Fuer sehr wichtige oder besonders anspruchsvolle Architekturentscheidungen, tiefe Fehlersuche, Datenschutz, Authentifizierung, Berechtigungen, native iOS-Sperren und Security-Reviews `architect_security` mit `gpt-6-astra` und Reasoning `high` verwenden. Falls Astra nicht verfuegbar ist, `gpt-5.6-sol` mit hoher Reasoning-Stufe verwenden.
- Fuer reine Codebasis-Erkundung und Beweissammlung `repo_explorer` verwenden. Dieser Agent arbeitet nur lesend und liefert kurze, dateibezogene Ergebnisse.
- Unteragenten nur parallel starten, wenn mindestens zwei Teilaufgaben wirklich unabhaengig sind. Parallel bevorzugt lesen, analysieren und testen. Schreibarbeit so aufteilen, dass Agenten keine gleichen Dateien bearbeiten.
- Hoechstens drei Unteragenten gleichzeitig verwenden. Ergebnisse abwarten, knapp zusammenfassen und durch den Hauptagenten integrieren und pruefen lassen.
- Keine rekursive Delegation ohne besonderen Grund. Ein Unteragent soll seine klar begrenzte Aufgabe selbst abschliessen und nur das relevante Ergebnis zurueckgeben.
- Tokenverbrauch klein halten: zuerst `rg` und gezielte Dateilesungen nutzen, `node_modules`, Build-Ausgaben und Archive nicht breit einlesen und lange Logs zusammenfassen.
- Modellstaerke erhoehen, wenn ein guenstigerer Versuch wegen echter Komplexitaet scheitert oder die Folgen einer falschen Entscheidung hoch sind. Nicht allein wegen einer langen Dateiliste eskalieren.
- Die Routing-Entscheidung muss nicht jedes Mal ausgegeben werden. Nur erwaehnen, wenn ein Unteragent eingesetzt wurde oder die Modellwahl fuer das Ergebnis wichtig ist.

- Produkt: UmmahOS, Muslim-Digital-Wellbeing- und Lifestyle-App. Der AI-/Chatbot-Bereich ist auf Nutzerwunsch unter `archiv/ai` pausiert und gehoert derzeit nicht zum aktiven Umfang.
- Schweiz zuerst, iPhone zuerst. Aktuelle UI Deutsch; weitere Schweizer Sprachregionen einplanen.
- Kleine, verstaendliche Dateien. UI, Fachlogik, App-Zustand, Speicher und native Anbindung trennen.
- `src/ui` darf Darstellung enthalten; Fachregeln kommen in `src/engines`.
- Pure Engines sollen keine React-/React-Native-Abhaengigkeit und keinen direkten Netzwerk-/Speicherzugriff haben.
- Neue Module bekommen einen eigenen Bereich unter `src/features` und ein Konzept unter `docs/concepts`.
- Nicht implementierte Integrationen sichtbar kennzeichnen. Keine Fake-Gebetszeiten, Fake-App-Sperren oder erfundenen Orts-/Zertifizierungsdaten als echt ausgeben.
- Native iOS-Auswahl-Tokens nie durch hart codierte Demo-App-IDs ersetzen.
- Native Sperre erst mit verifizierter automatischer Freigabe, manueller Aufhebung und Berechtigungsbehandlung aktivieren.
- Settings und externe Inhalte validieren. Keine API-Keys im App-Code oder im Repository.
- Religioese Inhalte mit Quellen und fachlichem Review-Status. Lernfortschritt bewertet Wissen, keine Froemmigkeit.
- Bei Fachlogik oder Datengrenzen relevante Tests ergaenzen. `npm run check` ausfuehren; UI-Aenderungen mit einem Bundle und bei Bedarf Browsercheck verifizieren.
- Sicherheitsmeldungen nicht mit erzwungenen Framework-Downgrades verstecken.
- `KIP relevant/02-arbeitsprozess/gesamtprotokoll.md` ist das fuehrende chronologische Arbeitsprotokoll. Vor Abschluss jeder wesentlichen Aufgabe dort den naechsten Eintrag mit fortlaufender Nummer, Projekttag und, sofern bekannt, Datum sowie Auftrag, Entscheidung, Begruendung, Umsetzung, Pruefung, offenen Punkten und naechstem Schritt ergaenzen. Keine Uhrzeiten oder erfundene Zeitangaben eintragen. Alte Eintraege nicht still umschreiben; Korrekturen als neuen Eintrag dokumentieren.
- Ergaenzende Prompt-, Entscheidungs- und Entwicklungsdetails unter `KIP relevant/02-arbeitsprozess` pflegen; Verstaendnis- und Pruefungsnachweise unter `KIP relevant/03-verstaendnis-und-pruefung` aktualisieren.
- Repository-Initialisierung, Commits oder Veroeffentlichung nur im jeweils angefragten Umfang vornehmen.
- Dateien unter `archiv/ai` nicht importieren, bauen oder reaktivieren, bis der Nutzer dies ausdruecklich verlangt.
