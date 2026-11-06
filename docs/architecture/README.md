# Architektur

## Datenfluss

```text
UI -> Application -> Engines -> Core-Typen
         |             |
         v             v
       Data         validierte Eingaben
         |
         v
       lokaler Speicher

Application -> Platform-Vertrag -> native iPhone-Implementierung
Application -> Community-Vertrag -> zukuenftiges Backend
```

Eine Engine berechnet ein Ergebnis. Sie zeigt keine Buttons an, liest keinen Speicher und fordert keine OS-Rechte an. Ein Application-Hook koordiniert State, Speicher und die Engine. UI-Komponenten rendern diesen State und loesen Benutzeraktionen aus.

## Bereiche

| Bereich | Verantwortung | Beispiel |
| --- | --- | --- |
| UI | Screens und Darstellung | Fokus-Countdown anzeigen |
| Application | Ablauforchestrierung | Einstellungen laden, Fokus starten |
| Core | Gemeinsame Typen | Settings, PrayerTime, FocusSession |
| Engines | Fachregeln | Deadline und XP berechnen |
| Features | Modulspezifische Modelle/Inhalte | Mosque, QuizQuestion |
| Security | Validierung an Grenzen | unbekannte App-IDs ablehnen |
| Data | Speicher und Schema-Versionen | Settings v1/v2/v3 lesen und auf v4 migrieren |
| Platform | Betriebssystem-Vertraege | Screen-Time-Berechtigung |
| Native | Swift und spaeter Android-Code | Family Controls |
| Services | Server-Funktionen | Community-Rechte und Moderation |
| Archiv | Pausierte Ideen ohne Build-Anbindung | AI-/Chatbot-Konzept |

## Wichtige Entscheidungen

- Expo/React Native/TypeScript: gemeinsame mobile UI und Browser-Vorschau, native Erweiterungen separat.
- Kein Router fuer das erste Geruest: vier einfache Tabs und eine Moduluebersicht halten den Einstieg leicht erklaerbar.
- `application` heisst bewusst nicht `app`, damit Expo den Ordner nicht als Router-Verzeichnis interpretiert.
- Einstellungen und Lernfortschritt werden getrennt versioniert gespeichert.
- Der Charakter leitet seine zwölf Level und Freischaltungen aus bestätigten Lern-XP ab. Companion-v1 speichert getrennt nur Name und vier kosmetische IDs. Pure Engine, bestätigender Store und UI-Garderobe trennen Freischaltregeln, Speicherung und Darstellung; gesperrte Vorschauen verändern den angelegten Look nicht.
- Schreiboperationen werden nacheinander ausgefuehrt, damit schnelle UI-Aktionen keine alten Settings zurueckschreiben.
- Fokus verwendet eine Endzeit statt einen nur heruntergezaehlten Counter.
- Der Prayer-Provider berechnet offline aus validierten Schweizer Stadtkoordinaten; nicht unterstützte Plattformen verwenden eine explizite `unavailable`-Variante.
- Schweizer Lern- und Gebetstage verwenden `Europe/Zurich`. Epoch-Zeitpunkte bleiben UTC-basiert; erst Anzeige und Kalendertagswahl nutzen die Schweizer Zeitzone.
- Die pure Notification-Engine plant Vorwarnung und Gebetsbeginn. Berechtigung und Zustellung bleiben hinter dem Plattformvertrag; native Plattformen verwenden Expo Notifications, Web bleibt explizit nicht verfügbar.
- Der native Adapter ersetzt nur anhand eigener Metadaten markierte Prayer-Termine. Neue Termine werden zuerst vollständig angelegt; bei einem Fehler werden sie zurückgerollt, bevor alte Termine entfernt werden.
- Settings v1 bis v3 werden beim Lesen auf v4 migriert. Notification- und SalahLock-Automatik-Defaults bleiben dabei ausgeschaltet; die Gebetsberechnung bleibt für alte Daten sicher auf MWL, damit kein Plattformadapter oder unbekannter Methodenwert ungefragt aktiv wird.
- SalahLock trennt sichtbare Demo-App-IDs strikt von einer opaken nativen Auswahlreferenz. Der Plattformvertrag verlangt persistierte Deadline, idempotente Freigabe und ehrliche Capability-Zustaende. Web, Expo Go und der aktuelle Native-Fallback bleiben `unavailable`.
- Native SalahLock-Operationen werden serialisiert. Erst ein erfolgreich abgeschlossener Adapteraufruf wechselt den Laufzeitstatus auf `scheduled`; Konfigurationswechsel, Pause, Rechteentzug, Deadline und manueller Abbruch fuehren ueber den Freigabevertrag.
- Der vorbereitende iOS-Auswahladapter vereinheitlicht den Vertrag unter `screenTimeContract`: Autorisierung, Auswahl und verifizierte Sperrfähigkeit sind getrennt. Picker-Token verlassen Swift nie. Der aktuelle Adapter kann selbst bei erteilter Berechtigung und vorhandener Auswahl keine Planung oder Sperre auslösen. Er darf nur eine nativ bestätigte, weiterhin `unverified` markierte Notfreigabe des festen eigenen Managed-Settings-Stores ausführen.
- Die native Freigabevorbereitung trennt strikte Plan-Decodierung, aktuelles versioniertes Generationen-Journal, festen eigenen `ManagedSettingsStore` und eine separate Monitor-Extension-Vorlage. Das Journal enthält keine Auswahl-Tokens, App-Namen oder Historie; stale Callbacks dürfen keine neuere Generation löschen. Der Monitor-Start setzt absichtlich keine Shields.
- Der Notification-Status unterscheidet `syncing`, `scheduled` und `failed`. Erteilte Berechtigung allein gilt nicht als bestaetigte Planung; der aktuelle Planungshorizont umfasst zwei Schweizer Kalendertage.
- Mosque/Jumuah trennt gebündelte, quellenbelegte Einträge (`features/mosques`), pure Validierung/Suche/Freitagsauswertung (`engines/mosques`), versionierte Favoriten-IDs (`data`) und den tabübergreifenden Application-Hook. Speichern wird erst nach Erfolg im UI bestätigt. Online-Abgleich bleibt `draft`; nur redaktionell geprüfte Zeitfenster für den nächsten Schweizer Freitag dürfen als aktuelle Zeiten erscheinen.
- Ramadan leitet einen validierten gregorianischen Tagesplan in einer puren Engine aus dem vorhandenen Schweizer Prayer-Provider ab. Die Ansicht nutzt aktuelle Settings und den App-Zeitgeber; die Datumsauswahl ist flüchtig. Freiwillige Tagesziele liegen getrennt als strikt validierter, versionierter Zustand für höchstens 30 ISO-Kalendertage im lokalen Speicher; der Application-Hook bestätigt Änderungen erst nach erfolgreichem Schreiben. Es gibt weder eine behauptete Monatsbestätigung noch Zeitpunkte, Änderungshistorie, Score, Streak oder gespeicherte Fastenhistorie.
