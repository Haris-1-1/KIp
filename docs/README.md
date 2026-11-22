# Dokumentationsstruktur

Die Unterlagen sind nach ihrem Zweck gruppiert:

- `concepts/`: Produktentscheidungen und Fachkonzepte
- `architecture/`: technische Struktur und Abhaengigkeitsregeln
- `security/`: Schutzmassnahmen, Bedrohungsmodell und Abhaengigkeitspruefung
- `references/design/`: historische Designreferenzen, Prompts und fruehe Entwuerfe
- `kip/`: KIP-bezogene Nachweise, die direkt eine Produktarbeit erklaeren

Weitere zusammengehoerige Bereiche im Repository:

- Design und Darstellung: `src/ui/`, `assets/`, `docs/concepts/design-refresh.md`
- Schutz und Sicherheit: `src/security/`, `src/platform/blocking/`,
  `src/platform/ios/`, `native/ios/` und `docs/security/`
- Fachlogik und Produktmodule: `src/engines/` und `src/features/`
- Automatische Pruefungen: `tests/` und `scripts/`
- Visuelle Pruefnachweise: `nachweise/`
- Pausierter AI-Bereich: `archiv/ai/`

Die fuehrende KIP-Dokumentation liegt absichtlich ausserhalb dieses
Produktrepositorys unter `../KIP-Dokumentation/`. Sie wird nicht in `docs/kip/`
kopiert. Der interne Ordner enthaelt nur produktnahe KIP-Nachweise.
