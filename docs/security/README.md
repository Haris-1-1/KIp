# Sicherheitsdokumentation

Die ausfuehrlichen KIP-Nachweise wurden unter [KIP relevant/04-sicherheit](../../KIP%20relevant/04-sicherheit/) gebuendelt:

- [Bedrohungsmodell](../../KIP%20relevant/04-sicherheit/bedrohungsmodell.md)
- [Abhaengigkeitspruefung](../../KIP%20relevant/04-sicherheit/abhaengigkeiten.md)

Dieser README bleibt hier, damit der technische Dokumentationspfad `docs/security` weiterhin leicht auffindbar ist.

## SalahLock-Freigabegrenze

Die native Vorbereitung verwendet einen festen eigenen Managed-Settings-Store, ein auf 64 KiB begrenztes und vollständig dateigeschütztes App-Group-Journal sowie Generationen gegen verspätete Monitor-Callbacks. Die Notfreigabe darf unabhängig von Berechtigung, Auswahl und Journalzustand den eigenen Store leeren, aber niemals fremde oder pauschal alle Device-Activity-Namen stoppen. Die Monitor-Vorlage setzt beim Start keine Shields. Aktivierung bleibt bis zur Xcode-/iPhone-Verifikation doppelt gesperrt.

Die vorhandenen Prüfungen lesen Quelltextgrenzen statisch. Sie sind kein Nachweis für Swift-Kompilierung, Entitlements, OS-Callback-Zustellung oder tatsächliche Freigabe auf einem iPhone.
