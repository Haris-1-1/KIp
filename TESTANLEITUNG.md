# Testanleitung fuer die KIP-Abgabe

Diese Anleitung beschreibt den reproduzierbaren Test des abgegebenen
UmmahOS-Prototyps. Die Webversion ist der einfachste und vollstaendigste
Pruefweg fuer die fuenf im Expose zugesagten MVP-Bereiche.

## Voraussetzungen

- Zugriff auf das private Repository `Haris-1-1/KIp`
- Git
- Node.js 24.13 oder neuer innerhalb der 24er-LTS-Reihe
- npm und ein aktueller Browser

Python, Docker, Datenbank, Backend, `.env`-Datei und API-Schluessel werden nicht
benoetigt.

## Installation und Start

```powershell
git clone https://github.com/Haris-1-1/KIp.git ummah-os
cd ummah-os
npm ci
npm run web
```

`npm ci` installiert die im Lockfile festgelegten Abhaengigkeiten. `npm run
web` startet die gesamte Webversion; es muessen keine einzelnen Dateien oder
weiteren Dienste gestartet werden. Die lokale Adresse erscheint im Terminal.

## Technische Pruefung

```powershell
npm run check
npm run build:web
npx expo-doctor
```

Dokumentierter Abschlussstand vom 23.11.2026:

- TypeScript erfolgreich;
- 236/236 automatisierte Tests bestanden;
- Webexport erfolgreich mit 435 Modulen;
- Expo Doctor 20/20.

## Empfohlener manueller Ablauf

1. Erststart durchfuehren und Zuerich auswaehlen.
2. Dashboard, Gebetszeiten und Countdown ansehen.
3. Fokus-Timer starten, pausieren, fortsetzen und beenden.
4. Eine Lernrunde abschliessen und XP beziehungsweise Fortschritt ansehen.
5. Charakter und kosmetische Freischaltungen oeffnen.
6. Moscheesuche, Kantonsfilter und Favoriten pruefen.
7. Ramadan-Tagesplanung oeffnen.
8. Einstellungen, Hell/Dunkel und Berechnungsmethode wechseln.
9. Datenhinweise und den zweistufigen lokalen Datenreset ansehen.

## Bekannte Grenzen

- Web und Expo Go sperren keine anderen Apps; SalahLock ist dort nicht
  verfuegbar.
- Benachrichtigungszustellung und native Sperre sind nicht auf einem signierten
  iPhone nachgewiesen.
- Es gibt keine Konten, Cloud-Synchronisierung oder produktives Backend.
- VoiceOver, echtes Dynamic Type und Reduce Motion wurden nicht auf einem
  iPhone getestet.
- Religioese Inhalte und Berechnungsmethoden besitzen keine fachliche
  Veroeffentlichungsfreigabe.

Weitere Nachweise stehen unter [docs/kip-abgabe](docs/kip-abgabe/README.md).
