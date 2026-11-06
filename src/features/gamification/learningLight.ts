export interface LearningLightPalette {
  readonly glow: string;
  readonly core: string;
  readonly frame: string;
  readonly trail: string;
}

export interface LearningLightLevel {
  readonly level: number;
  readonly minimumXp: number;
  readonly name: string;
  readonly unlock: string;
  readonly palette: LearningLightPalette;
}

/** Rein kosmetische Lernstufen. Sie beschreiben weder Glauben noch Frömmigkeit. */
export const LEARNING_LIGHT_LEVELS: readonly LearningLightLevel[] = [
  { level: 1, minimumXp: 0, name: 'Erstes Glimmen', unlock: 'Salbeigrüner Lichtkern',
    palette: { glow: '#C9DFAC', core: '#F3F7D4', frame: '#476354', trail: '#82A88F' } },
  { level: 2, minimumXp: 100, name: 'Warmes Licht', unlock: 'Goldener Lichtsaum',
    palette: { glow: '#E7C978', core: '#FFF0B8', frame: '#705D36', trail: '#BE9A55' } },
  { level: 3, minimumXp: 250, name: 'Ruhiger Schein', unlock: 'Türkiser Lichtbogen',
    palette: { glow: '#7DD8C7', core: '#D6FFF4', frame: '#356A64', trail: '#55A99E' } },
  { level: 4, minimumXp: 500, name: 'Klares Leuchten', unlock: 'Korallenfarbener Akzent',
    palette: { glow: '#F2A889', core: '#FFE1CA', frame: '#815345', trail: '#D97E67' } },
  { level: 5, minimumXp: 1_000, name: 'Heller Horizont', unlock: 'Violetter Lichtkranz',
    palette: { glow: '#BAA7F2', core: '#EEE8FF', frame: '#625582', trail: '#9580D4' } },
  { level: 6, minimumXp: 2_000, name: 'Volles Spektrum', unlock: 'Mehrfarbiger Nachtschein',
    palette: { glow: '#8BE3D1', core: '#FFF2BD', frame: '#6F5E86', trail: '#D58FAE' } },
] as const;
