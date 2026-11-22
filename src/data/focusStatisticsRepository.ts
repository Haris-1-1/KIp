import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FocusSession } from '../core/types.ts';
import { isFocusSession } from '../engines/focus/focusEngine.ts';
import { FOCUS_STATISTICS_RETENTION_DAYS, isFocusDayActivity } from '../engines/focus/focusStatistics.ts';
import type { FocusStatistics } from '../features/focus/statisticsTypes.ts';

export const FOCUS_STATISTICS_KEY = 'ummah-os.focus-statistics.v1';

export interface FocusPersistence {
  statistics: FocusStatistics;
  session: FocusSession | null;
}

export function decodeFocusPersistence(raw: string | null): FocusPersistence | null {
  if (!raw || raw.length > 16_384) return null;
  try {
    const envelope = JSON.parse(raw) as Record<string, unknown> | null;
    if (!envelope || typeof envelope !== 'object' || Array.isArray(envelope)) return null;
    if (envelope.version === 1) {
      const statistics = decodeFocusStatistics(raw);
      return statistics ? { statistics, session: null } : null;
    }
    if (envelope.version !== 2 || Object.keys(envelope).length !== 3
      || !Array.isArray(envelope.days)) return null;
    const statistics = decodeDays(envelope.days);
    const session = decodeSession(envelope.activeSession);
    if (!statistics || session === undefined) return null;
    return { statistics, session };
  } catch {
    return null;
  }
}

export function encodeFocusPersistence(value: FocusPersistence): string {
  validateStatistics(value.statistics);
  if (value.session !== null && !isFocusSession(value.session)) {
    throw new Error('Fokus-Sitzung ist ungueltig.');
  }
  return JSON.stringify({
    version: 2,
    days: serializeDays(value.statistics),
    activeSession: value.session === null ? null : {
      id: value.session.id,
      startedAt: value.session.startedAt,
      endsAt: value.session.endsAt,
      pausedAt: value.session.pausedAt,
      pausedDurationMs: value.session.pausedDurationMs,
    },
  });
}

export function decodeFocusStatistics(raw: string | null): FocusStatistics | null {
  if (!raw || raw.length > 16_384) return null;
  try {
    const envelope = JSON.parse(raw) as Record<string, unknown> | null;
    if (!envelope || envelope.version !== 1 || !Array.isArray(envelope.days)
      || Object.keys(envelope).length !== 2) return null;
    return decodeDays(envelope.days);
  } catch {
    return null;
  }
}

export function encodeFocusStatistics(statistics: FocusStatistics): string {
  validateStatistics(statistics);
  return JSON.stringify({ version: 1, days: serializeDays(statistics) });
}

export async function loadFocusPersistence(): Promise<FocusPersistence | null> {
  const raw = await AsyncStorage.getItem(FOCUS_STATISTICS_KEY);
  if (raw === null) return null;
  const decoded = decodeFocusPersistence(raw);
  if (!decoded) throw new Error('Gespeicherte Fokusdaten sind ungültig.');
  return decoded;
}

export async function saveFocusPersistence(value: FocusPersistence): Promise<void> {
  await AsyncStorage.setItem(FOCUS_STATISTICS_KEY, encodeFocusPersistence(value));
}

// Compatibility helpers for existing consumers and the v1 migration tests.
export async function loadFocusStatistics(): Promise<FocusStatistics | null> {
  const persisted = await loadFocusPersistence();
  return persisted?.statistics ?? null;
}

export async function saveFocusStatistics(statistics: FocusStatistics): Promise<void> {
  await AsyncStorage.setItem(FOCUS_STATISTICS_KEY, encodeFocusStatistics(statistics));
}

export async function clearFocusStatistics(): Promise<void> {
  await AsyncStorage.removeItem(FOCUS_STATISTICS_KEY);
}

function decodeDays(daysValue: unknown[]): FocusStatistics | null {
  if (daysValue.length > FOCUS_STATISTICS_RETENTION_DAYS
    || !daysValue.every((day) => isFocusDayActivity(day) && Object.keys(day).length === 5)) return null;
  const days = [...daysValue] as FocusStatistics['days'];
  days.sort((a, b) => a.day.localeCompare(b.day));
  if (new Set(days.map((item) => item.day)).size !== days.length) return null;
  return { days };
}

function decodeSession(value: unknown): FocusSession | null | undefined {
  if (value === null) return null;
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 5) return undefined;
  const session = { ...(value as Omit<FocusSession, 'apps'>), apps: [] };
  return isFocusSession(session) ? session : undefined;
}

function validateStatistics(statistics: FocusStatistics): void {
  if (statistics.days.length > FOCUS_STATISTICS_RETENTION_DAYS
    || !statistics.days.every(isFocusDayActivity)
    || new Set(statistics.days.map((item) => item.day)).size !== statistics.days.length) {
    throw new Error('Fokus-Statistik ist ungueltig.');
  }
}

function serializeDays(statistics: FocusStatistics) {
  return statistics.days.map((day) => ({
    day: day.day, completedSessions: day.completedSessions, endedEarlySessions: day.endedEarlySessions,
    pausedSessions: day.pausedSessions, focusedSeconds: day.focusedSeconds,
  }));
}
