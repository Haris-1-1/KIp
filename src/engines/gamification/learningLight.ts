import { LEARNING_LIGHT_LEVELS } from '../../features/gamification/learningLight.ts';
import type { LearningLightLevel } from '../../features/gamification/learningLight.ts';

export interface LearningLightState {
  readonly current: LearningLightLevel;
  readonly next: LearningLightLevel | null;
  readonly xp: number;
  readonly xpIntoLevel: number;
  readonly xpForNextLevel: number;
  readonly progressPercent: number;
}

export function learningLightForXp(xp: number): LearningLightState {
  assertXp(xp);
  let current: LearningLightLevel = LEARNING_LIGHT_LEVELS[0]!;
  for (const level of LEARNING_LIGHT_LEVELS) {
    if (xp >= level.minimumXp) current = level;
  }
  const next = LEARNING_LIGHT_LEVELS.find((level) => level.level === current.level + 1) ?? null;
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

function assertXp(xp: number): void {
  if (!Number.isSafeInteger(xp) || xp < 0 || xp > 1_000_000) {
    throw new RangeError('XP muss eine ganze Zahl zwischen 0 und 1.000.000 sein.');
  }
}
