# Native iPhone-Anbindung: vorbereitender SalahLock-Baustein

Dieser Ordner enthält ein autolinkbares lokales Expo-iOS-Modul. `package.json`, `expo-module.config.json`, Podspec und die App-Konfiguration mit `expo.autolinking.nativeModulesDir` machen es bei einem späteren Prebuild für Expo auffindbar. Es kann nach der Xcode-Einrichtung die individuelle Screen-Time-Berechtigung anfragen und den `FamilyActivityPicker` zeigen. Es aktiviert keine Shields und plant keine Sperren. Neu vorbereitet sind ausschließlich die sichere Plangrenze, ein minimales App-Group-Journal, eine release-only Freigabe für einen fest benannten UmmahOS-`ManagedSettingsStore` und eine noch nicht eingebettete `DeviceActivityMonitor`-Targetvorlage.

Die Auswahl bleibt als `FamilyActivitySelection` ausschließlich nativ. An JavaScript gehen nur eine zufällige UUID als opake Referenz und getrennte Anzahlen für Apps, Kategorien und Webdomains. Abbruch, bestätigte leere Auswahl und bestätigte Auswahl sind verschiedene Ergebnisse. Die versionierte Datei ist auf 64 KiB begrenzt und verwendet vollständigen iOS-Dateischutz.

## Spätere Einrichtung auf einem Mac

Die folgenden Schritte benötigen den Nutzer bzw. den Apple-Developer-Account. Keine Team-ID, Bundle-ID oder App-Group-ID ist im Repository erfunden oder vorbelegt.

1. In Apple Developer eine eindeutige Bundle-ID für UmmahOS festlegen und für das App-Target die Capability **Family Controls** beantragen/aktivieren.
2. Eine App Group im eigenen Developer-Team anlegen. Deren echte Kennung notieren; Beispieltexte oder Platzhalter niemals als produktive Kennung übernehmen.
3. Mit `npx expo-modules-autolinking search --platform apple` und `npx expo-modules-autolinking resolve --platform apple` prüfen, dass `ummah-os-salah-lock`, der Pod `UmmahOSSalahLock` und die Klasse `UmmahOSSalahLockModule` gefunden werden.
4. Einen Expo Development Build bzw. mit `npx expo prebuild --platform ios` ein lokales iOS-Projekt erzeugen. Expo Go genügt nicht. Vor `prebuild --clean` lokale Änderungen sichern, weil der generierte `ios/`-Ordner neu erstellt werden kann. Das lokale Modul wird über Expo-Autolinking eingebunden; Swift-Dateien nicht zusätzlich manuell in das App-Target kopieren.
5. Im App-Target unter **Signing & Capabilities** dieselbe echte App Group aktivieren. Das spätere Monitor-Extension-Target muss exakt dieselbe Gruppe sowie seine eigenen passenden Family-Controls-/Device-Activity-Entitlements erhalten.
6. In der Build-Konfiguration bzw. generierten `Info.plist` den Schlüssel `UmmahOSAppGroupIdentifier` auf diese echte App-Group-Kennung setzen. `SelectionStore` bricht bei fehlendem oder ungültigem Wert ab; es gibt absichtlich keinen Fallback.
7. Einen signierten Development Build auf einem echten iPhone ab iOS 16 installieren. Berechtigung ablehnen, erlauben, Picker abbrechen, leer bestätigen und eine Auswahl bestätigen. Danach Berechtigungsentzug in den Systemeinstellungen prüfen: Die native Auswahl muss verworfen werden und die App muss eine neue Auswahl verlangen.
8. In Xcode ein echtes **Device Activity Monitor Extension**-Target anlegen und die Hinweise in `SalahLockMonitor/README.md` befolgen. `Info.plist.template` ist nur eine Vorlage; der App-Group-Platzhalter muss durch die echte Kennung ersetzt werden. Die Extension ist im Repository weder als Target eingebettet noch kompiliert.
9. Für Distribution Apples Family-Controls-Entitlement für App und nötige Extensions beantragen. Development-Berechtigung ist keine Distributionsfreigabe.
10. Erst nach erfolgreicher Xcode-Kompilierung und Geräteprüfung die Shield-Aktivierung als eigenen Sicherheitsblock implementieren. Vorher darf `restrictions` nie `verified` melden.

## Vorbereitete Freigabegrenze

`RestrictionPlan` akzeptiert nur exakt die fünf bekannten Felder, bekannte Gebets-IDs, eine kanonische UUID-Auswahlreferenz, ganzzahlige Millisekunden, 15 bis 120 Minuten Dauer und einen Start innerhalb von 48 Stunden. Subtraktion und Horizontaddition prüfen Überläufe. Diese Decodierung ist vorbereitet, aber nicht an `scheduleRestriction` angeschlossen; Aktivierung bleibt nativ und in TypeScript gesperrt.

`RestrictionStateStore` hält höchstens die aktuelle versionierte Generation mit Session, eigenem Activity-Namen und Deadline. Es speichert keine Auswahl-Tokens, App-Namen oder Verläufe, ist auf 64 KiB begrenzt und schreibt atomisch mit vollständigem Dateischutz. Ein verspäteter Monitor-Callback kann eine neuere aktive Generation nicht freigeben.

`RestrictionReleaseService` löscht idempotent nur `ManagedSettingsStore.Name("ummah-os.salah-lock")`. Die Notfreigabe hängt nicht von Autorisierung, Auswahl oder lesbarem Journal ab; gestoppt wird höchstens der validierte eigene Activity-Name. Das ist keine Aussage über fremde Screen-Time-Regeln. Die Bridge bestätigt nur diese enge Freigabe und hält `restrictions: unverified`.

## Noch offene Prüfungen

Der Swift-Code und die Podspec wurden auf diesem Windows-Rechner nicht mit Xcode/CocoaPods kompiliert. Expo-Autolinking erkennt das lokale Paket, den Pod und die Modulklasse; der tatsächliche Pod-Install, Signing, Entitlements, App-Group-Zugriff, Picker und Release-Service sind auf einem Mac bzw. echten iPhone offen. Der Picker besitzt einen prozessweiten In-flight-Schutz; explizites Abbrechen und interaktives Herunterziehen liefern beide `cancelled`. Nach der Präsentation wird die Autorisierung erneut geprüft; bei zwischenzeitlichem Entzug wird die Auswahl entfernt. `scheduleRestriction` lehnt nativ und in TypeScript hart ab. `cancelRestriction` ist nur als bestätigter release-only Pfad angebunden. Web und Expo Go bleiben `unavailable`. Quelltexttests belegen Grenzen und fehlende Shield-Zuweisungen, ersetzen aber keine Swift-Kompilierung oder iOS-Verifikation.

## Primärquellen

- [Family Controls](https://developer.apple.com/documentation/familycontrols)
- [FamilyActivityPicker](https://developer.apple.com/documentation/familycontrols/familyactivitypicker)
- [App Groups](https://developer.apple.com/documentation/xcode/configuring-app-groups)
- [File protection](https://developer.apple.com/documentation/foundation/fileprotectiontype)
- [ManagedSettingsStore](https://developer.apple.com/documentation/managedsettings/managedsettingsstore)
- [DeviceActivityMonitor](https://developer.apple.com/documentation/deviceactivity/deviceactivitymonitor)
- [Distribution Entitlement](https://developer.apple.com/documentation/familycontrols/requesting-the-family-controls-entitlement)
- [Expo: eigenen nativen Code hinzufügen](https://docs.expo.dev/workflow/customizing/)
