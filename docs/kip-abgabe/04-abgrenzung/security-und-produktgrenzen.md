# Security- und Produktgrenzen

Stand: 23.11.2026. Diese Bestandsaufnahme ist keine Rechtsberatung und keine
Produktionsfreigabe.

## Aktueller Prototyp

- Einstellungen, Lernfortschritt, Fokusstatistik, Favoriten, Lesezeichen,
  Ramadan-Ziele und Charakterauswahl werden lokal gespeichert.
- Es gibt keine Konten, Cloud-Synchronisierung, Analytics, Werbung, Zahlungen
  oder produktives Backend.
- Der aktive App-Code benoetigt keine fest eingetragenen API-Schluessel.
- Externe Quellen- und Kartenlinks werden nur nach bewusster Nutzeraktion
  geoeffnet und gegen erwartete HTTPS-Ziele begrenzt.
- Der lokale Gesamtreset entfernt ausschliesslich inventarisierte eigene Daten
  und bestaetigt Teilfehler nicht als Erfolg.

## Technische Schutzmassnahmen

- versionierte Decoder und Validierung lokaler Daten;
- Groessen- und Feldgrenzen;
- getrennte Behandlung fehlender, korrupter und nicht lesbarer Daten;
- Fortschrittsbestaetigung erst nach erfolgreichem Schreiben;
- Tests fuer parallele Aktionen, Wiederholungen und Schreibfehler;
- explizite Berechtigungsanfrage vor Gebetsbenachrichtigungen;
- sichtbare Trennung zwischen Web-/Expo-Go-Demo und nativer Faehigkeit;
- Bedrohungsmodell und Abhaengigkeitspruefung unter [docs/security](../../security/README.md).

## Offene Grenzen

- 3 moderate transitive `minimatch`-Befunde in der Expo-Werkzeugkette;
- keine echten iOS-Berechtigungs-, Zustellungs- oder Freigabetests;
- keine fachliche Freigabe religioeser Inhalte oder Gebetsmethoden;
- keine vollstaendigen Betreiber-, Kontakt-, Store- und
  Datenschutzunterlagen fuer eine Veroeffentlichung;
- Konten, Backend und Community wuerden ein neues Datenschutz-,
  Authentifizierungs-, Loesch- und Missbrauchsschutzkonzept erfordern.

## Quellen und Fremdcode

Als Grundgeruest wurde das offizielle Expo-Template verwendet; seine Lizenz
liegt unter [05-quellen](../05-quellen/expo-template-license.txt). Weitere
Open-Source-Abhaengigkeiten werden ueber npm und das Lockfile eingebunden.
Source Serif 4 liegt mit SIL-OFL-Lizenz unter `assets/fonts`. Es wurden keine
Git-Submodule oder kopierten `vendor`-/`third_party`-Quellordner gefunden.
KI-Vorschlaege wurden projektspezifisch ueberprueft; eine unbekannte Herkunft
generierter Vorschlaege laesst sich nicht absolut ausschliessen.
