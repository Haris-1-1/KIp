# Ausgelieferte Assets

Stand: 23.11.2026.

Im aktuellen App-/Web-Build referenziert:

- `assets/splash-icon.png`: Splash-Screen fuer Hell- und Dunkelmodus; eigenes
  UmmahOS-Asset.
- `assets/fonts/SourceSerif4-Regular.otf`: Source Serif 4, Copyright 2014 The
  Source Serif 4 Project Authors, SIL Open Font License 1.1. Der vollstaendige
  Lizenztext liegt in `assets/fonts/OFL-SourceSerif4.txt` und wird mitgefuehrt.
- `public/icon-192.png`, `public/icon-512.png` und
  `public/apple-touch-icon.png`: Web-App-Icons; eigene UmmahOS-Assets.

Im Repository vorhanden, aber in `app.json` und dem aktuellen Web-Manifest
nicht referenziert: `assets/icon.png`, `assets/favicon.png` sowie die drei
`assets/android-icon-*`-Dateien. Sie gelten deshalb nicht als fuer diesen
Build bestaetigt ausgeliefert. Die vielen Dateien unter `nachweise/`, den
Designordnern und den Screenshot-Ordnern sind Entwicklungsnachweise bzw.
Referenzen und werden nicht aus dem Runtime-Code importiert.

Neue fremde Assets muessen vor Aufnahme mit Quelle, Urheber und Lizenz hier
oder in einer verlinkten Inventardatei dokumentiert werden.
