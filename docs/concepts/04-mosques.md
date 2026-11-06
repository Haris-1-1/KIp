# Mosque & Jumuah

Schweizer Moscheeverzeichnis mit Stadt, Kanton, Adresse, Sprachen, mehreren moeglichen Freitagsgebetszeiten, Favoriten, Suche und Navigation. Eine Gebetszeit braucht einen Gueltigkeitszeitraum und eine bestaetigte Quelle.

Eigener Codebereich: `src/features/mosques`. Der lokale Verzeichnis-Prototyp enthält sechs echte Einrichtungen in Bern, Genève, Basel, Glattbrugg, Prilly und Luzern. Name und Adresse wurden am 19. beziehungsweise 20.10.2026 mit den öffentlichen Angaben der Einrichtungen abgeglichen. Der Status bleibt `draft`: Online-Abgleich ist keine redaktionelle oder persönliche Bestätigung. Partnerschafts- oder Kontaktnachrichten wurden nicht versendet.

## Bedienung und Datenfluss

Die Modulansicht bietet Suche nach Name, Stadt und Adresse, Kantonsfilter für die vorhandene Startauswahl, lokale Favoriten und externe Quellen-/Apple-Kartenlinks. Leere Trefferlisten lassen sich zurücksetzen. Akzente und die Stadtbezeichnungen Genf/Genève werden bei der Suche berücksichtigt. Einrichtungen mit einem regionalen Namen und einer anderen politischen Standortgemeinde sind über beide vorhandenen Felder auffindbar, etwa Lausanne/Prilly und Zürich/Glattbrugg. Die Auswahl ist ausdrücklich kein vollständiges Schweizer Verzeichnis.

`engines/mosques/directory.ts` übernimmt ohne React, Speicher oder Netzwerk die Validierung, Suche und Freitagsauswertung. `data/mosqueFavoritesRepository.ts` speichert ausschließlich Eintrags-IDs in einem versionierten lokalen Schema. Der Application-Hook bestätigt eine Änderung erst nach erfolgreichem Speichern und verhindert konkurrierende Schreibvorgänge; bei fehlerhaften gespeicherten Daten wird kein leerer Ersatz zurückgeschrieben. Sein Zustand bleibt beim Tabwechsel erhalten.

Karten und Quellen werden nur auf bewussten Tastendruck geöffnet. Es werden kein GPS-Standort, keine Hintergrundabfragen und kein Benutzerkonto benötigt. Der Kartenlink übergibt die öffentliche Zieladresse an Apple Karten. Favoriten verlassen im App-Code nicht den lokalen Speicher; eine Geräte-/Browser-Sicherung kann diesen Speicher einschließen.

Der Hook verwendet den auch für Wissens-Lesezeichen eingesetzten
`SavedIdListStore`. Nach einem Ladefehler bleibt die Liste gesperrt; „Favoriten
erneut laden“ wiederholt ausschließlich das Lesen. Korrupte Daten werden auch
bei wiederholtem Laden nicht gelöscht oder ersetzt. Die Karten unterscheiden
laufendes Laden von einem gesperrten Fehlerzustand. Fehlgeschlagenes Hinzufügen
oder Entfernen erhält den zuletzt bestätigten Stand und kann erneut versucht
werden. Die Store-Instanz gehört zur App-Shell; der Tabwechsel erhält sie,
ein vollständiger neuer Mount lädt erneut aus dem Speicher.

## Quellen und Reviewgrenzen

| Eintrag | Primärquelle für Name/Adresse | Status |
| --- | --- | --- |
| Moschee im Haus der Religionen, Europaplatz 1, 3008 Bern | [Haus der Religionen](https://haus-der-religionen.ch/); ergänzend [Trägerverein](https://muslimischer-verein.ch/about/) | Online abgeglichen; redaktionelle Bestätigung offen |
| Mosquée Genève-Nations (CCISG), Rue de Vermont 18bis, 1202 Genève | [Kontakt der Einrichtung](https://www.ccisg.ch/contact/) | Online abgeglichen; redaktionelle Bestätigung offen |
| Islamische Kulturstiftung Basel / Al-Ferdaws, Leimgrubenweg 6, 4053 Basel | [Kontakt der Einrichtung](https://www.iksb.ch/kontakt/) | Am 20.10.2026 online abgeglichen; redaktionelle Bestätigung offen |
| Islamisches Zentrum Zürich, Müllackerstrasse 36, 8152 Glattbrugg | [Angaben der Einrichtung](https://www.islamy.ch/mitgliedschaften) | Am 20.10.2026 online abgeglichen; redaktionelle Bestätigung offen |
| Complexe Culturel Musulman de Lausanne (CCML), Avenue de la Confrérie 11, 1008 Prilly | [Koordinaten der Einrichtung](https://ccmgl.ch/fr/content/coordonn%C3%A9es) | Am 20.10.2026 online abgeglichen; redaktionelle Bestätigung offen |
| Moschee Barmherzigkeit – Xhamia Mëshira Luzern, Baselstrasse 61a, 6003 Luzern | [Website der Einrichtung](https://www.meshira-luzern.ch/) | Am 20.10.2026 online abgeglichen; redaktionelle Bestätigung offen |

Sprachen und Jumuah-Zeiten sind in allen sechs Einträgen bewusst leer, auch wenn einzelne Quellen dazu Angaben enthalten. Die Sprache einer Website belegt keine Predigtsprache; allgemeine Dhuhr-Zeiten oder undatierte Wochenangaben belegen keine gültige Jumuah-Zeit. Diese Angaben benötigen einen eigenen, datierten fachlichen Review. Es werden keine Bewertungen, Zertifizierungen oder religiösen Empfehlungen abgeleitet.

## Gültigkeit und Importgrenze

Einträge benötigen begrenzte Felder, einen der 26 Schweizer Kantonscodes, `country: CH`, eine öffentliche HTTPS-Quelle, deren Herausgeber, Prüftag und Reviewstatus. Jumuah-Zeiten benötigen eine gültige 24-Stunden-Zeit und echte, geordnete Kalendertage. Ungültige Daten werden abgelehnt. Eine technische Validierung erhöht den Reviewstatus niemals automatisch.

Der Bezugsfreitag ist heute, falls in `Europe/Zurich` Freitag ist, sonst der nächste Freitag. Nur `reviewed`-Einträge mit einem dafür gültigen Zeitraum zeigen Zeiten. Unbekannte, ungeprüfte, zukünftige oder abgelaufene Angaben bleiben als solche sichtbar, ohne unpassende Uhrzeiten anzuzeigen. Eine Bestätigung muss die verlinkte Quelle einschließlich aller Zeitfenster umfassen. Änderungen an Zeiten oder Quelle setzen den Status wieder auf `draft`.

Nächste Schritte: redaktionellen Verantwortlichen und Wiederprüfungsrhythmus festlegen, Bestätigung der Einrichtungen einholen, datierte Freitagskalender mit eigener Belegführung ergänzen und die Schweizer Abdeckung erweitern. Freier Nutzerimport, automatische Updates und Favoritensynchronisierung sind noch nicht implementiert. iPhone-Kartenaufruf und lokale Speicherung brauchen einen echten Gerätetest.

## Lokale Browserprüfung

Nach `npm.cmd run build:web` den Export mit `python -m http.server 8083 --bind 127.0.0.1 --directory dist` bereitstellen. Einen separaten Headless-Edge mit `--remote-debugging-port=9224`, einem neuen isolierten `--user-data-dir` und `--no-first-run` starten; kein persönliches Browserprofil verwenden. Anschließend `node scripts/verify-mosques-ui.mjs` ausführen. Der Test verändert ausschließlich den Favoritenschlüssel im isolierten Profil, simuliert Schreibfehler und korrupte Daten und legt vier Screenshots unter `nachweise/` ab. Bei Erfolg sind alle acht Ergebnisgruppen `true`; fehlgeschlagene Assertions führen zu einem Fehlerstatus. Danach Testserver und isolierten Browser beenden.
