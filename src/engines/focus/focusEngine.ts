import type { FocusSession, PrayerId, Settings } from '../../core/types.ts';
import { parseSettings } from '../../security/validateSettings.ts';
import type { FocusSessionOutcome } from '../../features/focus/statisticsTypes.ts';

export interface FocusResult {
  outcome: FocusSessionOutcome;
  focusedSeconds: number;
  endedAt: number;
}

const SESSION_ID_PATTERN = /^focus-[a-z0-9-]{8,80}$/u;

export function createFocusSessionId(now: number, entropy: number): string {
  if (!Number.isSafeInteger(now) || now < 0 || !Number.isFinite(entropy) || entropy < 0 || entropy >= 1) {
    throw new Error('Ungültige Fokus-Sitzungskennung.');
  }
  return `focus-${now.toString(36)}-${Math.floor(entropy * 0x1_0000_0000).toString(36).padStart(7, '0')}`;
}

/** Ein verspäteter Tick zählt nur bis zur Deadline; eine zurückgestellte Uhr keine negative Zeit. */
export function finishFocus(
  session: FocusSession, now: number, interruption: 'ended-early' | 'paused',
): FocusResult {
  if (!Number.isSafeInteger(now) || !isFocusSession(session)
    || !['ended-early', 'paused'].includes(interruption)) {
    throw new Error('Ungültiger Fokus-Abschluss.');
  }
  const effectiveNow = session.pausedAt === null ? now : session.pausedAt;
  const endedAt = Math.max(session.startedAt, Math.min(effectiveNow, session.endsAt));
  const focusedMilliseconds = Math.max(0, endedAt - session.startedAt - session.pausedDurationMs);
  return {
    outcome: session.pausedAt === null && now >= session.endsAt ? 'completed' : interruption,
    focusedSeconds: Math.floor(focusedMilliseconds / 1000),
    endedAt,
  };
}

export function isPaused(pauseUntil: number | null, now: number): boolean {
  return pauseUntil !== null && pauseUntil > now;
}

// Kuenftiger Scheduler kann diese Regel nutzen. Demozeiten loesen keine Sessions aus.
export function shouldStartForPrayer(
  settings: Settings, prayer: PrayerId, pauseUntil: number | null, now: number,
): boolean {
  return Boolean(parseSettings(settings)) && settings.enabledPrayers.includes(prayer)
    && settings.mode !== 'reminder' && settings.selectedApps.length > 0
    && !isPaused(pauseUntil, now);
}

export function startFocus(settings: Settings, now: number, id = `focus-${now.toString(36)}-0000000`): FocusSession {
  const validated = parseSettings(settings);
  if (!validated || !Number.isSafeInteger(now) || now < 0 || !SESSION_ID_PATTERN.test(id)) {
    throw new Error('Ungültige Fokus-Konfiguration.');
  }
  if (validated.mode === 'reminder' || validated.selectedApps.length === 0) {
    throw new Error('Wähle einen Fokusmodus und mindestens eine Demo-App.');
  }
  const endsAt = now + validated.focusMinutes * 60_000;
  if (!Number.isSafeInteger(endsAt)) throw new Error('Ungültige Fokus-Deadline.');
  return {
    id,
    startedAt: now,
    endsAt,
    pausedAt: null,
    pausedDurationMs: 0,
    apps: [...validated.selectedApps],
  };
}

export function remainingSeconds(session: FocusSession | null, now: number): number {
  return session ? Math.max(0, Math.ceil((session.endsAt - (session.pausedAt ?? now)) / 1000)) : 0;
}

export function reconcileFocus(session: FocusSession | null, now: number): FocusSession | null {
  return session && (session.pausedAt !== null || now < session.endsAt) ? session : null;
}

export function pauseFocus(session: FocusSession, now: number): FocusSession {
  if (!isFocusSession(session) || !Number.isSafeInteger(now) || session.pausedAt !== null
    || now < session.startedAt || now >= session.endsAt) {
    throw new Error('Fokuszeit kann jetzt nicht pausiert werden.');
  }
  return { ...session, pausedAt: now };
}

export function resumeFocus(session: FocusSession, now: number): FocusSession {
  if (!isFocusSession(session) || !Number.isSafeInteger(now) || session.pausedAt === null
    || now < session.pausedAt) {
    throw new Error('Fokuszeit kann jetzt nicht fortgesetzt werden.');
  }
  const pauseDuration = now - session.pausedAt;
  const endsAt = session.endsAt + pauseDuration;
  const pausedDurationMs = session.pausedDurationMs + pauseDuration;
  if (!Number.isSafeInteger(endsAt) || !Number.isSafeInteger(pausedDurationMs)) {
    throw new Error('Fokuszeit kann jetzt nicht fortgesetzt werden.');
  }
  return {
    ...session,
    endsAt,
    pausedAt: null,
    pausedDurationMs,
  };
}

export function isFocusSession(value: unknown): value is FocusSession {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const session = value as Partial<FocusSession>;
  return typeof session.id === 'string' && SESSION_ID_PATTERN.test(session.id)
    && Number.isSafeInteger(session.startedAt) && (session.startedAt as number) >= 0
    && Number.isSafeInteger(session.endsAt) && (session.endsAt as number) > (session.startedAt as number)
    && (session.pausedAt === null || (Number.isSafeInteger(session.pausedAt)
      && (session.pausedAt as number) >= (session.startedAt as number)
      && (session.pausedAt as number) < (session.endsAt as number)))
    && Number.isSafeInteger(session.pausedDurationMs) && (session.pausedDurationMs as number) >= 0
    && (session.endsAt as number) - (session.startedAt as number) > (session.pausedDurationMs as number)
    && Array.isArray(session.apps);
}
