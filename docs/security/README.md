# Sicherheitsdokumentation

Die produktbezogene Sicherheitsdokumentation bleibt unabhängig von Kurs- und
Abgabeunterlagen direkt im Repository:

- [Bedrohungsmodell](threat-model.md)
- [Abhaengigkeitspruefung](dependency-audit.md)
- [Validierung und Codegrenzen](../../src/security/README.md)

## SalahLock-Freigabegrenze

Die native Vorbereitung verwendet einen festen eigenen Managed-Settings-Store, ein auf 64 KiB begrenztes und vollständig dateigeschütztes App-Group-Journal sowie Generationen gegen verspätete Monitor-Callbacks. Die Notfreigabe darf unabhängig von Berechtigung, Auswahl und Journalzustand den eigenen Store leeren, aber niemals fremde oder pauschal alle Device-Activity-Namen stoppen. Die Monitor-Vorlage setzt beim Start keine Shields. Aktivierung bleibt bis zur Xcode-/iPhone-Verifikation doppelt gesperrt.

Die vorhandenen Prüfungen lesen Quelltextgrenzen statisch. Sie sind kein Nachweis für Swift-Kompilierung, Entitlements, OS-Callback-Zustellung oder tatsächliche Freigabe auf einem iPhone.
