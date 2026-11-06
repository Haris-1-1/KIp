import { isSwissDay, swissDay, swissDayIndex } from '../../core/swissCalendar.ts';
import type { FocusSession } from '../../core/types.ts';
import { isFocusSession } from './focusEngine.ts';
import type {
  FocusDayActivity,
  FocusSessionOutcome,
  FocusStatistics,
} from '../../features/focus/statisticsTypes.ts';

export const FOCUS_STATISTICS_RETENTION_DAYS = 30;

export function emptyFocusStatistics(): FocusStatistics {
  return { days: [] };
}

export function isFocusDayActivity(value: unknown): value is FocusDayActivity {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const day = value as Partial<FocusDayActivity>;
  return typeof day.day === 'string' && isSwissDay(day.day)
    && isCount(day.completedSessions) && isCount(day.endedEarlySessions)
    && isCount(day.pausedSessions) && isCount(day.focusedSeconds);
}

export function recordFocusOutcome(
  statistics: FocusStatistics,
  session: FocusSession,
  outcome: FocusSessionOutcome,
  endedAt: number,
): FocusStatistics {
  validateSession(session);
  if (!['completed', 'ended-early', 'paused'].includes(outcome)) {
    throw new Error('Ungueltiges Sitzungsergebnis.');
  }
  if (!Number.isSafeInteger(endedAt) || endedAt < session.startedAt) {
    throw new Error('Ungueltiges Sitzungsende.');
  }
  if (outcome === 'completed' && endedAt < session.endsAt) {
    throw new Error('Eine laufende Sitzung ist noch nicht abgeschlossen.');
  }
  if (outcome !== 'completed' && endedAt >= session.endsAt) {
    throw new Error('Eine abgelaufene Sitzung muss als abgeschlossen gelten.');
  }

  const effectiveEnd = outcome === 'completed' ? session.endsAt : endedAt;
  const focusedMilliseconds = Math.max(0,
    effectiveEnd - session.startedAt - session.pausedDurationMs,
  );
  const day = swissDay(effectiveEnd);
  const existing = statistics.days.find((item) => item.day === day) ?? createDay(day);
  const updated: FocusDayActivity = {
    ...existing,
    completedSessions: existing.completedSessions + (outcome === 'completed' ? 1 : 0),
    endedEarlySessions: existing.endedEarlySessions + (outcome === 'ended-early' ? 1 : 0),
    pausedSessions: existing.pausedSessions + (outcome === 'paused' ? 1 : 0),
    focusedSeconds: existing.focusedSeconds + Math.floor(focusedMilliseconds / 1000),
  };
  const days = statistics.days.filter((item) => item.day !== day).concat(updated)
    .sort((a, b) => a.day.localeCompare(b.day));
  const newestDayIndex = swissDayIndex(days.at(-1)!.day);
  return {
    days: days.filter((item) => newestDayIndex - swissDayIndex(item.day) < FOCUS_STATISTICS_RETENTION_DAYS),
  };
}

export function summarizeFocusActivity(
  statistics: FocusStatistics,
  now: number,
  dayCount = 7,
): FocusDayActivity {
  if (!Number.isSafeInteger(dayCount) || dayCount < 1 || dayCount > FOCUS_STATISTICS_RETENTION_DAYS) {
    throw new Error('Ungueltiges Statistikfenster.');
  }
  const currentDay = swissDay(now);
  const currentIndex = swissDayIndex(currentDay);
  return statistics.days
    .filter((item) => {
      const distance = currentIndex - swissDayIndex(item.day);
      return distance >= 0 && distance < dayCount;
    })
    .reduce<FocusDayActivity>((sum, item) => ({
      day: currentDay,
      completedSessions: sum.completedSessions + item.completedSessions,
      endedEarlySessions: sum.endedEarlySessions + item.endedEarlySessions,
      pausedSessions: sum.pausedSessions + item.pausedSessions,
      focusedSeconds: sum.focusedSeconds + item.focusedSeconds,
    }), createDay(currentDay));
}

function createDay(day: string): FocusDayActivity {
  return { day, completedSessions: 0, endedEarlySessions: 0, pausedSessions: 0, focusedSeconds: 0 };
}

function isCount(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}

function validateSession(session: FocusSession): void {
  if (!isFocusSession(session)) {
    throw new Error('Ungueltige Fokus-Sitzung.');
  }
}
