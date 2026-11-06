export type CompanionSlot = 'body' | 'color' | 'accessory' | 'scene';

export interface CompanionAppearance {
  readonly name: string;
  readonly body: string;
  readonly color: string;
  readonly accessory: string;
  readonly scene: string;
}

export interface CompanionItem {
  readonly id: string;
  readonly slot: CompanionSlot;
  readonly name: string;
  readonly description: string;
  readonly level: number;
  readonly colors?: readonly string[];
}

export interface CompanionLevel {
  readonly level: number;
  readonly minimumXp: number;
  readonly name: string;
}

export const COMPANION_LEVELS: readonly CompanionLevel[] = [
  { level: 1, minimumXp: 0, name: 'Startklar' },
  { level: 2, minimumXp: 20, name: 'Erste Schritte' },
  { level: 3, minimumXp: 50, name: 'Wolkenhüpfer' },
  { level: 4, minimumXp: 100, name: 'Farbenfreund' },
  { level: 5, minimumXp: 180, name: 'Guter Rhythmus' },
  { level: 6, minimumXp: 280, name: 'Abendspaziergang' },
  { level: 7, minimumXp: 420, name: 'Kieselkünstler' },
  { level: 8, minimumXp: 600, name: 'Leiser Wirbel' },
  { level: 9, minimumXp: 850, name: 'Kopf voraus' },
  { level: 10, minimumXp: 1_150, name: 'Gipfelstürmer' },
  { level: 11, minimumXp: 1_500, name: 'Sternensammler' },
  { level: 12, minimumXp: 2_000, name: 'Kosmosfreund' },
] as const;

export const COMPANION_ITEMS: readonly CompanionItem[] = [
  { id: 'sprout', slot: 'body', name: 'Sprössling', description: 'Klein, neugierig und startklar.', level: 1 },
  { id: 'sage', slot: 'color', name: 'Salbei', description: 'Ein sanftes Grün.', level: 1, colors: ['#8BAA8B', '#DDE9D8'] },
  { id: 'sky', slot: 'color', name: 'Himmel', description: 'Ein freundliches Blau.', level: 1, colors: ['#78AEDD', '#E2F1FC'] },
  { id: 'none', slot: 'accessory', name: 'Ohne Accessoire', description: 'Ganz schlicht unterwegs.', level: 1 },
  { id: 'garden', slot: 'scene', name: 'Garten', description: 'Ein heller Platz im Grünen.', level: 1 },
  { id: 'scarf', slot: 'accessory', name: 'Schal', description: 'Weich und bereit für Wind.', level: 2 },
  { id: 'cloud', slot: 'body', name: 'Wölkchen', description: 'Schwebt federleicht durch den Tag.', level: 3 },
  { id: 'sunset', slot: 'color', name: 'Sonnenuntergang', description: 'Warme Korallentöne.', level: 4, colors: ['#E98D73', '#FFD6B8'] },
  { id: 'headphones', slot: 'accessory', name: 'Kopfhörer', description: 'Für den eigenen Lernrhythmus.', level: 5 },
  { id: 'dusk', slot: 'scene', name: 'Dämmerung', description: 'Ein ruhiger Abendhimmel.', level: 6 },
  { id: 'pebble', slot: 'body', name: 'Kiesel', description: 'Rund, ruhig und unerschütterlich.', level: 7 },
  { id: 'lilac', slot: 'color', name: 'Flieder', description: 'Ein verspieltes Violett.', level: 8, colors: ['#A795D6', '#EEE8FF'] },
  { id: 'cap', slot: 'accessory', name: 'Kappe', description: 'Sitzt auch bei Abenteuern.', level: 9 },
  { id: 'satchel', slot: 'accessory', name: 'Umhängetasche', description: 'Platz für kleine Entdeckungen.', level: 10 },
  { id: 'mountains', slot: 'scene', name: 'Berge', description: 'Klare Luft und weite Sicht.', level: 10 },
  { id: 'gold', slot: 'color', name: 'Gold', description: 'Ein heller goldener Akzent.', level: 11, colors: ['#D6AA4C', '#FFF0B0'] },
  { id: 'star-pin', slot: 'accessory', name: 'Stern-Pin', description: 'Ein kleiner funkelnder Begleiter.', level: 11 },
  { id: 'cosmos', slot: 'scene', name: 'Kosmos', description: 'Ein Zuhause zwischen Sternen.', level: 12 },
] as const;

export const DEFAULT_COMPANION: CompanionAppearance = {
  name: 'Lumi',
  body: 'sprout',
  color: 'sage',
  accessory: 'none',
  scene: 'garden',
};
