# Knowledge

Knowledge v1 ist eine lokal durchsuch- und filterbare Quellenbibliothek. Sie fuehrt
noch keine redaktionellen Lehrtexte oder fachlich freigegebenen Guides ein. Die drei
bereits vorhandenen Quran-Verweise bleiben direkte Links zur Quelle und tragen
sichtbar den Status `pending-scholar-review`.

## Modell und Grenzen

Jeder Eintrag besitzt eine stabile ID, Titel, Kurzbeschreibung, Kategorie, Themen,
Quellenlabel und HTTPS-Link, eine ganzzahlige Inhaltsversion sowie einen
Review-Status. V1 kennt die Kategorien Quran, Gebet & Reinigung und Ramadan. Der
einzige zulaessige Review-Status ist vorerst `pending-scholar-review`; eine
fachliche Freigabe darf erst nach dokumentierter Pruefung ergaenzt werden.

Die Suche und Filterung in `src/engines/knowledge/library.ts` ist pure Fachlogik
ohne React, Netzwerk oder Speicherzugriff. Sie durchsucht Titel, Kurzbeschreibung,
Kategorie, Themen und Quellenlabel akzentunabhaengig. Kategorie- und
Lesezeichenfilter sind kombinierbar.

## Lokale Lesezeichen

Lesezeichen werden ausschliesslich als bekannte Eintrags-IDs in einem
schema-versionierten AsyncStorage-Envelope gespeichert:
`ummah-os.knowledge-bookmarks.v1` mit `{ version: 1, ids: [...] }`.
Codec-Grenzen begrenzen Rohdaten, Anzahl und ID-Laenge. Unbekannte IDs, Duplikate,
abweichende Schemas, Kontrollzeichen und korrupte oder uebergrosse Daten werden
abgelehnt. Bei einem Ladefehler bleibt Speichern gesperrt, damit bestehende Daten
nicht still ueberschrieben werden.

Der Application-Hook verwendet wie die Moschee-Favoriten `SavedIdListStore`.
Parallele Ladevorgänge teilen eine Anfrage. Hinzufügen und Entfernen werden erst
nach erfolgreichem Speichern bestätigt; währenddessen sind weitere Änderungen
gesperrt. „Lesezeichen erneut laden“ wiederholt nach einem Ladefehler das Lesen,
ohne gespeicherte Daten zurückzusetzen. Bei weiterhin korrupten Daten bleibt die
Liste gesperrt. Die Karten kennzeichnen diesen Zustand ausdrücklich und zeigen
nur während eines laufenden Ladevorgangs eine Lademeldung.

Die Instanz bleibt während der Lebensdauer der App-Shell erhalten, auch bei
Tabwechseln. Ein vollständiger neuer Mount liest den lokalen Speicher erneut.

## Reproduzierbare Fehlerfallprüfung

`node scripts/verify-saved-lists-ui.mjs` prüft beide Listen im Web-Export:
vorübergehenden Lesefehler mit Wiederholung, fehlgeschlagenes Entfernen mit
erhaltenem Speicherstand, erneutes Speichern, Persistenz nach Reload sowie
wiederholtes Laden korrupter Daten. Voraussetzung: `npm.cmd run build:web`,
`node scripts/serve-web-preview.mjs 8083` und ein frisches isoliertes
Headless-Edge-Profil mit Debug-Port 9224. Kein persönliches Browserprofil
verwenden. Das Skript verändert nur die beiden Listenschlüssel und legt Bericht
und Screenshots unter `nachweise/saved-lists/` ab. Die externe Reparatur im Test
ist eine simulierte Speicheränderung; sie ist keine automatische App-Funktion.

## UI

Der Knowledge-Bereich bietet lokale Suche, Kategoriefilter, einen Filter nur fuer
Lesezeichen und je Quelle einen Lesezeichen-Toggle. Version, Themen, Quellenlabel
und der ausstehende fachliche Review sind sichtbar. Das Oeffnen eines Links bleibt
ein expliziter externer Schritt.

## Naechste Schritte

- Fachlich und redaktionell gepruefte Guides mit dokumentierter Autorenschaft und
  Pruefdatum einfuehren.
- Unterschiede in Auffassungen nachvollziehbar modellieren.
- Offline-Lesemodus erst nach Klaerung der Inhalts- und Nutzungsrechte umsetzen.
