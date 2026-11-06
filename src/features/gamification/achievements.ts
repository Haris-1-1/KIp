export interface AchievementDefinition {
  readonly id: 'erste-richtige' | 'zehn-richtige' | 'erster-lernpfad' | 'perfekte-runde' | 'fuenf-perfekte-runden';
  readonly title: string;
  readonly description: string;
}

// Diese Auszeichnungen beschreiben ausschliesslich Lernaktivitaet und Wissen in der App.
export const ACHIEVEMENTS = [
  { id: 'erste-richtige', title: 'Erster Lernerfolg', description: 'Eine Wissensfrage richtig beantwortet.' },
  { id: 'zehn-richtige', title: 'Drangeblieben', description: 'Zehn Wissensfragen richtig beantwortet.' },
  { id: 'erster-lernpfad', title: 'Pfad abgeschlossen', description: 'Einen Lernpfad vollständig beantwortet.' },
  { id: 'perfekte-runde', title: 'Perfekte Runde', description: 'Einen Pfadschritt in einer Runde vollständig und fehlerfrei beantwortet.' },
  { id: 'fuenf-perfekte-runden', title: 'Rundensicher', description: 'Fünf eindeutige perfekte Runden abgeschlossen.' },
] as const satisfies readonly AchievementDefinition[];
