import {
  COMPANION_ITEMS,
  COMPANION_LEVELS,
  DEFAULT_COMPANION,
  type CompanionAppearance,
  type CompanionItem,
  type CompanionLevel,
  type CompanionSlot,
} from '../../features/gamification/companion.ts';

export interface CompanionProgress {
  readonly current: CompanionLevel;
  readonly next: CompanionLevel | null;
  readonly xp: number;
  readonly xpIntoLevel: number;
  readonly xpForNextLevel: number;
  readonly progressPercent: number;
}

const unsafeNameCharacters = /[\u0000-\u001f\u007f-\u009f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u;

export function companionForXp(xp: number): CompanionProgress {
  assertCompanionXp(xp);
  let current = COMPANION_LEVELS[0]!;
  for (const level of COMPANION_LEVELS) {
    if (xp >= level.minimumXp) current = level;
  }
  const next = COMPANION_LEVELS.find((level) => level.level === current.level + 1) ?? null;
  const xpIntoLevel = xp - current.minimumXp;
  const xpForNextLevel = next ? next.minimumXp - current.minimumXp : 0;
  return {
    current,
    next,
    xp,
    xpIntoLevel,
    xpForNextLevel,
    progressPercent: next ? Math.min(100, Math.floor((xpIntoLevel / xpForNextLevel) * 100)) : 100,
  };
}

export function newlyUnlockedItems(previousXp: number, nextXp: number): readonly CompanionItem[] {
  const previousLevel = companionForXp(previousXp).current.level;
  const nextLevel = companionForXp(nextXp).current.level;
  if (nextLevel <= previousLevel) return [];
  return COMPANION_ITEMS.filter((item) => item.level > previousLevel && item.level <= nextLevel);
}

export function canEquipCompanionItem(slot: CompanionSlot, id: string, xp: number): boolean {
  const level = companionForXp(xp).current.level;
  return COMPANION_ITEMS.some((item) => item.slot === slot && item.id === id && item.level <= level);
}

export function resolveCompanionAppearance(appearance: CompanionAppearance, xp: number): CompanionAppearance {
  companionForXp(xp);
  return {
    name: isCompanionName(appearance.name) ? appearance.name : DEFAULT_COMPANION.name,
    body: safeItem('body', appearance.body, xp),
    color: safeItem('color', appearance.color, xp),
    accessory: safeItem('accessory', appearance.accessory, xp),
    scene: safeItem('scene', appearance.scene, xp),
  };
}

export function normalizeCompanionName(name: string): string {
  const normalized = name.trim();
  if (!isCompanionName(normalized)) {
    throw new Error('Der Companion-Name muss 1 bis 24 sichere Zeichen enthalten.');
  }
  return normalized;
}

export function isCompanionName(name: unknown): name is string {
  return typeof name === 'string'
    && name.length >= 1
    && name.length <= 24
    && name.trim() === name
    && !unsafeNameCharacters.test(name);
}

export function assertCompanionXp(xp: number): void {
  if (!Number.isSafeInteger(xp) || xp < 0 || xp > 1_000_000) {
    throw new RangeError('XP muss eine ganze Zahl zwischen 0 und 1.000.000 sein.');
  }
}

function safeItem(slot: CompanionSlot, id: string, xp: number): string {
  return canEquipCompanionItem(slot, id, xp) ? id : DEFAULT_COMPANION[slot];
}
