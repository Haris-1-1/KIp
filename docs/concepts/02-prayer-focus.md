# Prayer Times, Dashboard und SalahLock

## Verhalten

Gebetszeiten werden vollständig lokal und ohne Netzverbindung aus dem Schweizer Ortskatalog berechnet. Die App verwendet `Europe/Zurich`; dadurch folgen Anzeige, Tageswechsel sowie Sommer- und Winterzeit der IANA-Zeitzonendatenbank und nicht der Gerätezeitzone.

Die Schweizer Standardkonfiguration bleibt **Muslim World League (MWL)**: Fajr bei 18 Grad, Isha bei 17 Grad, Maghrib bei Sonnenuntergang und Asr Standard mit Schattenfaktor 1. Alternativ lassen sich die reinen Winkelmethoden Egyptian General Authority (19,5/17,5 Grad), University of Islamic Sciences Karachi (18/18 Grad) und ISNA (15/15 Grad) auswählen. Für kurze Schweizer Sommernächte begrenzt die Angle-Based-Regel Fajr und Isha auf den jeweiligen Winkelanteil der Nacht. Methoden mit einem festen Minutenabstand für Isha werden nicht angeboten, weil die Engine dieses Modell noch nicht explizit abbildet. Die Auswahl wird lokal gespeichert; Settings-Versionen 1 bis 3 migrieren sicher auf MWL und unbekannte Werte werden abgelehnt. Die technische Konfiguration ist nachvollziehbar; keine Methode besitzt damit eine religiöse oder fachliche Freigabe.

Unterstützt sind gerundete WGS84-Zentrumskoordinaten für Zürich, Basel, Bern, Genève, Lausanne, Lugano, Luzern, St. Gallen und Winterthur. Freitext außerhalb dieses Katalogs wird nicht als berechenbarer Ort akzeptiert.

SalahLock plant nur fuer aktivierte Gebete, mit ausdruecklichem Opt-in, mindestens 15 Minuten Dauer, opaker nativer App-Auswahl und gueltiger nativer Berechtigung. Die sichtbaren Beispiel-App-IDs sind keine nativen Tokens. Reminder erinnert; Gentle und Focus koennen erst nach verifizierter Native-Anbindung eine echte Sperre verwenden.

Pause ist ohne Begruendung moeglich: fuer das naechste Gebet, heute, mehrere Tage oder einen freien Zeitraum. Ein manueller Abbruch bleibt als Produktfunktion vorgesehen. Ablauf, Rechteentzug und Neustart duerfen keine dauerhafte Sperre hinterlassen.

## Stand

Dashboard, Settings, echte lokale Gebetszeiten, Countdown, Benachrichtigungsplanung und lokale Zustellung über Expo Notifications, manueller Fokus-Timer und einstündige Pause neuer Fokusstarts laufen. Im Fokusbereich stehen direkte Dauer-Presets von 15, 25 und 45 Minuten bereit; eine laufende Session behält ihre beim Start festgelegte Dauer. Sie kann pausiert und fortgesetzt werden und wird mit absoluten Zeitpunkten lokal rekonstruiert. Die UI zeigt verbleibende Zeit, Start, Ende und einen geklemmten Fortschritt, kündigt den sekündlichen Countdown aber nicht laufend für Screenreader an. Nach Abschluss, vorzeitigem Ende oder Abbruch durch die Startpause erscheint eine knappe Ergebnisrückmeldung.

Eine lokale Fokus-Statistik unterscheidet abgeschlossene, vorzeitig beendete und durch die Startpause beendete Timer-Sitzungen; das Löschen braucht eine ausdrückliche zweite Bestätigung. Ihre Datenschutz- und Bewertungsgrenzen beschreibt [08-focus-statistics.md](08-focus-statistics.md). Gebetszeiten-, Notification-, Fokus-Statistik- und SalahLock-Planung sind pure TypeScript-Fachlogik ohne React-, Speicher- oder Netzwerkabhängigkeit. SalahLock kann Planung, Pause, Status und Freigabe testen, bleibt auf Web, Expo Go und im unverbundenen Native-Build aber ehrlich `unavailable`; berechnete Zeiten starten dort keine echte App-Sperre. Die eingeklappten UI-Bereiche für Beispiel-App-Auswahl und native Details lassen diese Einschränkung bereits in ihrer sichtbaren Zusammenfassung erkennen.

## Sichere SalahLock-Grenze

Die native Automatik ist in neuen und migrierten Einstellungen ausgeschaltet. Der Plan enthaelt nur eine opaque, vom nativen Picker verwaltete Auswahlreferenz, Gebet, Start, Deadline und Session-ID. Der Plattformvertrag muss die Deadline vor einem Shield persistieren und `release` idempotent fuer manuelle Freigabe, Pause, Konfigurationswechsel, Rechteentzug und Deadline umsetzen. Die JS-Reconciliation ist nur zusaetzliche Zustandskorrektur und kein Ersatz fuer eine `DeviceActivityMonitor`-Extension bei geschlossener App.

Ein autolinkbares lokales Expo-iOS-Modul trennt nun Screen-Time-Berechtigung, native App-Auswahl und Sperrfähigkeit. Der Picker unterscheidet Abbruch, bestätigte Leerung und Auswahl; ein zentraler In-flight-Schutz verhindert parallele Picker und behandelt auch interaktives Herunterziehen als Abbruch. `FamilyActivitySelection` und Token bleiben im geschützten, versionierten und größenbegrenzten App-Group-Speicher; JavaScript erhält nur eine opake UUID sowie getrennte Anzahlen. Die App-Group-ID muss später aus der echten Build-Konfiguration kommen und besitzt keinen Fallback.

Als nächster Sicherheitsbaustein liegen eine strikte native Plan-Decodierung, ein geschütztes 64-KiB-Generationen-Journal und eine idempotente release-only Notfreigabe vor. Die Freigabe löscht nur den fest benannten UmmahOS-Store und stoppt nur validierte eigene Device-Activity-Namen. Eine separate Monitor-Extension-Vorlage kann Ende und Fail-open-Ereignis nur für die aktuell aktive Generation freigeben; ihr Startcallback setzt keine Shields. So kann ein verspäteter Callback keine neuere Generation lösen.

Offen sind weiterhin echte Xcode-Targets, Apple-Kennungen, Entitlements, App Group, CocoaPods-Kompilierung und Tests auf einem signierten iPhone. Die Monitor-Vorlage ist nicht eingebettet. Berechtigung und Auswahl behaupten ausdrücklich weder `ready` noch eine verifizierte Sperrfähigkeit. `scheduleRestriction` und jede Shield-Anwendung werden TypeScript- und nativseitig hart abgelehnt; die release-only Bestätigung bleibt `unverified` und bestätigt keine Freigabe fremder Screen-Time-Regeln.

## Benachrichtigungsplanung

Pro Gebet lassen sich eine Vorwarnung von 5, 10, 15 oder 30 Minuten und eine Meldung exakt zum berechneten Gebetsbeginn unabhaengig einstellen. Die pure Planungs-Engine erzeugt stabile, eindeutige Eintraege fuer zwei Schweizer Kalendertage, sortiert sie und verwirft bereits vergangene Zeitpunkte. Die UI unterscheidet Berechnung, laufende Synchronisierung, bestaetigte OS-Planung und Fehler; Berechtigung allein gilt nicht als Planung.

Neue und aus Settings-Version 1 migrierte Einstellungen beginnen sicher mit ausgeschalteten Benachrichtigungen. Planung, Berechtigungsstatus und OS-Zustellung sind getrennt. Auf iOS und Android fordert nur ein bewusster Klick in den Settings oder auf dem Dashboard die Systemberechtigung an. Bei `granted` ersetzt der Expo-Adapter ausschließlich zukünftige UmmahOS-Prayer-Termine; Web verwendet weiterhin den `unavailable`-Adapter. Es werden keine Push-Tokens und kein Server benötigt.

Automatisiert geprueft sind Vorwarnung, exakter Beginn, vergangene Eintraege, Sortierung, eindeutige IDs, Einstellungen pro Gebet, Settings-Migration, Permission-Grenze, Ersetzen nur eigener Termine und Rollback bei einem Planungsfehler. Offen bleiben echte iOS-/Android-Geraetetests fuer Zustellung, Berechtigungsablehnung, App-Abbruch, OS-Neustart und Sommerzeitwechsel.

## Quellen und Rechenweg

- Sonnenmittag, Deklination, Zeitgleichung und der Horizontwinkel von 0,833 Grad folgen den NOAA-Solar-Calculator-Gleichungen: <https://gml.noaa.gov/grad/solcalc/solareqns.PDF> sowie <https://gml.noaa.gov/grad/solcalc/calcdetails.html>.
- MWL-, Egyptian-, Karachi- und ISNA-Winkel, Asr-Schattenfaktor und Angle-Based-Hochbreitenregel: <https://praytimes.org/docs/methods> und <https://praytimes.org/docs/calculation>.
- Ortszentren: offizieller swisstopo GeoAdmin SearchServer, Herkunft `gg25`, Ausgabe `sr=4326`: <https://api3.geo.admin.ch/services/sdiservices.html#search>. Abgleich am 10.10.2026; Werte im Code auf vier Dezimalstellen gerundet.
- Feste Testreferenzen für Zürich am 15.01. und 21.06.2026 wurden am 09.10.2026 einmalig mit Aladhan `method=3`, `school=0` gegengeprüft. Das ist nur ein Entwicklungsvergleich mit Zwei-Minuten-Toleranz, keine Laufzeit- oder Test-Netzabhängigkeit.

## Pruefung

Automatisiert geprüft sind alle neun Orte in Winter und Sommer, feste MWL-Winter-/Sommerreferenzen, alle vier dokumentierten Methoden, Methodendurchleitung bis zum nächsten Gebet, Settings-v1/v2/v3-Migration, Ablehnung unbekannter oder manipulierter Methoden, der `Europe/Zurich`-Sommerzeitwechsel, Mitternacht, exakte Gebetsgrenzen sowie ungültige Daten und Koordinaten. Offen bleiben lokale Moschee-Abgleiche, Reisen außerhalb des Katalogs, verweigerte native Rechte, App-Abbruch, OS-Neustart und Deadline. Natives Background-Unlock separat auf iPhone testen.
