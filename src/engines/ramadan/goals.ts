import type {
  RamadanDayGoals,
  RamadanGoalItem,
  RamadanGoalPresetId,
  RamadanGoalsState,
} from '../../features/ramadan/goalsTypes.ts';

export const RAMADAN_GOALS_RETENTION_DAYS = 30;
export const RAMADAN_CUSTOM_GOAL_MAX_LENGTH = 80;

export const RAMADAN_GOAL_CATALOG: readonly {
  readonly id: RamadanGoalPresetId;
  readonly label: string;
}[] = [
  { id: 'plan-day', label: 'Den Tag bewusst planen' },
  { id: 'rest-break', label: 'Eine Erholungspause einplanen' },
  { id: 'hydrate', label: 'Zwischen Iftar und Fajr genug trinken' },
  { id: 'screen-free', label: 'Eine bildschirmfreie Zeit einplanen' },
  { id: 'connect', label: 'Kontakt zu einem Menschen pflegen' },
];

const PRESET_IDS = new Set<string>(RAMADAN_GOAL_CATALOG.map((goal) => goal.id));
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const UNSAFE_TEXT_PATTERN = /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/u;

export function emptyRamadanGoals(): RamadanGoalsState {
  return { days: [] };
}

export function getRamadanDayGoals(state: RamadanGoalsState, localDate: string): RamadanDayGoals | null {
  assertSupportedIsoDate(localDate);
  return state.days.find((day) => day.localDate === localDate) ?? null;
}

export function setRamadanDayGoals(
  state: RamadanGoalsState,
  localDate: string,
  presetIds: readonly RamadanGoalPresetId[],
  customText?: string | null,
): RamadanGoalsState {
  assertRamadanGoalsState(state);
  assertSupportedIsoDate(localDate);
  if (presetIds.length > RAMADAN_GOAL_CATALOG.length
    || presetIds.some((id) => !isRamadanGoalPresetId(id))
    || new Set(presetIds).size !== presetIds.length) {
    throw new Error('Auswahl der Tagesziele ist ungueltig.');
  }

  const previous = state.days.find((day) => day.localDate === localDate);
  const goals: RamadanGoalItem[] = presetIds.map((presetId) => ({
    kind: 'preset',
    presetId,
    completed: previous?.goals.some(
      (goal) => goal.kind === 'preset' && goal.presetId === presetId && goal.completed,
    ) ?? false,
  }));

  if (customText !== undefined && customText !== null && customText !== '') {
    assertCustomGoalText(customText);
    goals.push({
      kind: 'custom',
      text: customText,
      completed: previous?.goals.some(
        (goal) => goal.kind === 'custom' && goal.text === customText && goal.completed,
      ) ?? false,
    });
  }

  const otherDays = state.days.filter((day) => day.localDate !== localDate);
  const days = goals.length === 0 ? otherDays : [...otherDays, { localDate, goals }];
  return pruneRamadanGoals({ days: days.sort((a, b) => a.localDate.localeCompare(b.localDate)) });
}

export function toggleRamadanGoal(
  state: RamadanGoalsState,
  localDate: string,
  goalKey: string,
): RamadanGoalsState {
  assertRamadanGoalsState(state);
  assertSupportedIsoDate(localDate);
  if (goalKey !== 'custom' && !isRamadanGoalPresetId(goalKey)) {
    throw new Error('Tagesziel ist ungueltig.');
  }
  const dayIndex = state.days.findIndex((day) => day.localDate === localDate);
  if (dayIndex < 0) throw new Error('Fuer dieses Datum sind keine Tagesziele vorhanden.');
  const day = state.days[dayIndex];
  if (!day) throw new Error('Fuer dieses Datum sind keine Tagesziele vorhanden.');
  const goalIndex = day.goals.findIndex((goal) => goalKey === 'custom'
    ? goal.kind === 'custom'
    : goal.kind === 'preset' && goal.presetId === goalKey);
  if (goalIndex < 0) throw new Error('Tagesziel ist fuer dieses Datum nicht ausgewaehlt.');

  const goal = day.goals[goalIndex];
  if (!goal) throw new Error('Tagesziel ist fuer dieses Datum nicht ausgewaehlt.');
  const goals = [...day.goals];
  goals[goalIndex] = { ...goal, completed: !goal.completed };
  const days = [...state.days];
  days[dayIndex] = { ...day, goals };
  return { days };
}

export function pruneRamadanGoals(state: RamadanGoalsState): RamadanGoalsState {
  assertRamadanGoalsState(state, false);
  const days = [...state.days]
    .sort((a, b) => a.localDate.localeCompare(b.localDate))
    .slice(-RAMADAN_GOALS_RETENTION_DAYS);
  return { days };
}

export function isRamadanGoalsState(value: unknown): value is RamadanGoalsState {
  try {
    assertRamadanGoalsState(value);
    return true;
  } catch {
    return false;
  }
}

export function assertCustomGoalText(value: unknown): asserts value is string {
  if (typeof value !== 'string'
    || value.length === 0
    || value.length > RAMADAN_CUSTOM_GOAL_MAX_LENGTH
    || value.trim() !== value
    || value.normalize('NFC') !== value
    || UNSAFE_TEXT_PATTERN.test(value)) {
    throw new Error('Eigenes Tagesziel ist ungueltig.');
  }
}

function assertRamadanGoalsState(value: unknown, enforceRetention = true): asserts value is RamadanGoalsState {
  if (!isPlainObject(value) || !hasExactKeys(value, ['days']) || !Array.isArray(value.days)
    || (enforceRetention && value.days.length > RAMADAN_GOALS_RETENTION_DAYS)) {
    throw new Error('Ramadan-Tagesziele sind ungueltig.');
  }
  let previousDate = '';
  for (const day of value.days) {
    if (!isPlainObject(day) || !hasExactKeys(day, ['localDate', 'goals'])
      || typeof day.localDate !== 'string' || !Array.isArray(day.goals)
      || day.goals.length === 0 || day.goals.length > RAMADAN_GOAL_CATALOG.length + 1) {
      throw new Error('Ramadan-Tagesziele sind ungueltig.');
    }
    assertSupportedIsoDate(day.localDate);
    if (day.localDate <= previousDate) throw new Error('Ramadan-Tagesziele sind ungueltig.');
    previousDate = day.localDate;
    const keys = new Set<string>();
    for (const goal of day.goals) {
      if (!isRamadanGoalItem(goal)) throw new Error('Ramadan-Tagesziele sind ungueltig.');
      const key = goal.kind === 'custom' ? 'custom' : goal.presetId;
      if (keys.has(key)) throw new Error('Ramadan-Tagesziele sind ungueltig.');
      keys.add(key);
    }
  }
}

function isRamadanGoalItem(value: unknown): value is RamadanGoalItem {
  if (!isPlainObject(value) || typeof value.completed !== 'boolean') return false;
  if (value.kind === 'preset') {
    return hasExactKeys(value, ['kind', 'presetId', 'completed']) && isRamadanGoalPresetId(value.presetId);
  }
  if (value.kind === 'custom' && hasExactKeys(value, ['kind', 'text', 'completed'])) {
    try {
      assertCustomGoalText(value.text);
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

function isRamadanGoalPresetId(value: unknown): value is RamadanGoalPresetId {
  return typeof value === 'string' && PRESET_IDS.has(value);
}

function assertSupportedIsoDate(value: string): void {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) throw new Error('Ungueltiges ISO-Kalenderdatum.');
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (year < 2000 || year > 2099 || date.getUTCFullYear() !== year
    || date.getUTCMonth() + 1 !== month || date.getUTCDate() !== day) {
    throw new Error('Ungueltiges ISO-Kalenderdatum.');
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean {
  const keys = Object.keys(value);
  return keys.length === expected.length && expected.every((key) => keys.includes(key));
}
