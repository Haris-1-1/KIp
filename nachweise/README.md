# Kuratierte Pruefnachweise

Dieser Ordner enthaelt eine bewusst kleine Auswahl aussagekraeftiger
Screenshots, maschinenlesbare Berichte und den dokumentierten
Vorher-/Nachher-Designvergleich. Am 27.11.2026 wurde die Bildmenge von 203 auf
26 Screenshots reduziert. Varianten desselben Screens in jeder Breite und
Farbgebung werden nicht als eigene Abgabenachweise aufbewahrt.

## Auswahlprinzip

Ein Bild bleibt nur erhalten, wenn es mindestens einen eigenen Nachweiszweck
hat:

- sichtbare Korrektur aus dem Drei-Personen-Bedienungstest;
- repraesentativer Stand einer wichtigen Produktfunktion;
- gezielter Grenzfall wie Grossschrift, Datenschutzdialog oder Speicherfehler;
- klarer Hell-/Dunkel- oder Reflow-Nachweis, der nicht bereits durch ein
  anderes Bild abgedeckt ist.

Die JSON-Berichte enthalten die strukturierten Resultate der vollstaendigen
Prueflaeufe. Die Scripte unter `scripts/verify-*.mjs` koennen die umfassenden
lokalen Screenshot-Matrizen erneut erzeugen. Neu erzeugte PNGs sind deshalb
standardmaessig ignoriert; nur eine bewusst kuratierte Auswahl wird mit
`git add -f` versioniert.

## Behaltene Gruppen

- `ux-after-person-test/`: sieben Screens fuer die sieben direkt
  nachgeprueften UX-Korrekturen plus Bericht;
- `clean-redesign/`: vier repraesentative Screens fuer Dashboard,
  Einstellungen, Fokus/Grossschrift und Lernfeedback plus Bericht;
- `large-text/`: drei gezielte 150-Prozent-Reflow-Beispiele plus Bericht;
- `release-readiness/`: Datenschutzdialog auf kleiner Breite und mit
  simulierter 200-Prozent-Grossschrift plus Bericht;
- `saved-lists/`: je ein sichtbarer Fehlerfall fuer Favoriten und Lesezeichen
  plus Bericht;
- direkt unter `nachweise/`: je ein kompakter Funktionsbeleg fuer Module,
  Charakter, Meilensteine, Lernen, Fokusstatistik, Moschee, Ramadan und
  Gebetsmethode;
- `design/`: historischer, explizit dokumentierter Vorher-/Nachher-Vergleich;
- `theme-redesign/`: nur der alte maschinenlesbare Bericht bleibt als
  historischer Lauf; seine redundante Bildmatrix wurde entfernt.

Die Auswahl ist ein visueller Zusatz. Massgeblich fuer reproduzierbare
Qualitaetsaussagen sind Quellcode, automatische Tests, Build, Expo Doctor und
die maschinenlesbaren Browserberichte.
