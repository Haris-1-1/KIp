import type { PrayerId, Settings } from '../../core/types.ts';
import { parseSettings } from '../../security/validateSettings.ts';

export const IOS_MINIMUM_NATIVE_LOCK_MINUTES = 15;

export type SalahLockPlanRejection =
  | 'automation-disabled'
  | 'prayer-disabled'
  | 'reminder-mode'
  | 'paused'
  | 'duration-below-ios-minimum'
  | 'selection-missing'
  | 'invalid-input';

export interface SalahLockPlan {
  readonly sessionId: string;
  readonly prayerId: PrayerId;
  readonly selectionReference: string;
  readonly startsAt: number;
  readonly endsAt: number;
}

export type SalahLockPlanResult =
  | { readonly ok: true; readonly plan: SalahLockPlan }
  | { readonly ok: false; readonly reason: SalahLockPlanRejection };

export function buildSalahLockPlan(
  settings: Settings,
  prayerId: PrayerId,
  prayerAt: number,
  now: number,
  pauseUntil: number | null = null,
): SalahLockPlanResult {
  const validated = parseSettings(settings);
  if (!validated || !Number.isSafeInteger(prayerAt) || !Number.isSafeInteger(now) || now < 0
    || prayerAt <= now || (pauseUntil !== null && (!Number.isSafeInteger(pauseUntil) || pauseUntil < 0))) {
    return { ok: false, reason: 'invalid-input' };
  }
  if (!validated.salahLock.nativeAutomationEnabled) return { ok: false, reason: 'automation-disabled' };
  if (!validated.enabledPrayers.includes(prayerId)) return { ok: false, reason: 'prayer-disabled' };
  if (validated.mode === 'reminder') return { ok: false, reason: 'reminder-mode' };
  if (pauseUntil !== null && pauseUntil > now) return { ok: false, reason: 'paused' };
  if (validated.focusMinutes < IOS_MINIMUM_NATIVE_LOCK_MINUTES) {
    return { ok: false, reason: 'duration-below-ios-minimum' };
  }
  const selectionReference = validated.salahLock.nativeSelectionReference;
  if (!selectionReference) return { ok: false, reason: 'selection-missing' };
  return {
    ok: true,
    plan: {
      sessionId: `salah-lock:${prayerId}:${prayerAt}`,
      prayerId,
      selectionReference,
      startsAt: prayerAt,
      endsAt: prayerAt + validated.focusMinutes * 60_000,
    },
  };
}

export type SalahLockReleaseReason =
  | 'manual'
  | 'deadline'
  | 'paused'
  | 'configuration-changed'
  | 'permission-revoked'
  | 'adapter-error';

export type SalahLockRuntimeState =
  | { readonly status: 'inactive' }
  | { readonly status: 'scheduled' | 'active'; readonly plan: SalahLockPlan }
  | { readonly status: 'paused'; readonly pauseUntil: number; readonly releasedAt: number }
  | { readonly status: 'released'; readonly reason: SalahLockReleaseReason; readonly releasedAt: number; readonly sessionId: string | null }
  | { readonly status: 'error'; readonly message: string; readonly releasedAt: number };

export type SalahLockCapabilityStatus =
  | 'unavailable'
  | 'unverified'
  | 'permission-required'
  | 'selection-required'
  | 'ready'
  | 'denied'
  | 'error';

function isValidPlan(plan: SalahLockPlan): boolean {
  return typeof plan.sessionId === 'string' && plan.sessionId.length > 0 && plan.sessionId.length <= 160
    && PRAYER_ID_SET.has(plan.prayerId)
    && typeof plan.selectionReference === 'string' && plan.selectionReference.length > 0
    && plan.selectionReference.length <= 512
    && Number.isSafeInteger(plan.startsAt) && Number.isSafeInteger(plan.endsAt)
    && plan.startsAt >= 0 && plan.endsAt > plan.startsAt;
}

const PRAYER_ID_SET = new Set<PrayerId>(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']);

export function scheduleSalahLock(plan: SalahLockPlan): SalahLockRuntimeState {
  if (!isValidPlan(plan)) {
    return { status: 'error', message: 'Ungueltiger nativer Sperrplan.', releasedAt: 0 };
  }
  return { status: 'scheduled', plan };
}

export function reconcileSalahLock(
  state: SalahLockRuntimeState,
  now: number,
  capability: SalahLockCapabilityStatus,
): SalahLockRuntimeState {
  if (!Number.isSafeInteger(now)) return { status: 'error', message: 'Ungueltige Systemzeit.', releasedAt: 0 };
  if (state.status === 'paused') return now >= state.pauseUntil ? { status: 'inactive' } : state;
  if (state.status !== 'scheduled' && state.status !== 'active') return state;
  if (capability !== 'ready' && capability !== 'error') {
    return { status: 'released', reason: 'permission-revoked', releasedAt: now, sessionId: state.plan.sessionId };
  }
  if (capability === 'error') {
    return { status: 'released', reason: 'adapter-error', releasedAt: now, sessionId: state.plan.sessionId };
  }
  if (now >= state.plan.endsAt) {
    return { status: 'released', reason: 'deadline', releasedAt: now, sessionId: state.plan.sessionId };
  }
  if (state.status === 'scheduled' && now >= state.plan.startsAt) return { status: 'active', plan: state.plan };
  return state;
}

export function pauseSalahLock(now: number, pauseUntil: number): SalahLockRuntimeState {
  if (!Number.isSafeInteger(now) || !Number.isSafeInteger(pauseUntil) || pauseUntil <= now) {
    return { status: 'error', message: 'Ungueltige Pause.', releasedAt: Number.isSafeInteger(now) ? now : 0 };
  }
  return { status: 'paused', pauseUntil, releasedAt: now };
}

export function releaseSalahLock(
  now: number,
  reason: SalahLockReleaseReason = 'manual',
  sessionId: string | null = null,
): SalahLockRuntimeState {
  if (!Number.isSafeInteger(now)) return { status: 'error', message: 'Ungueltige Systemzeit.', releasedAt: 0 };
  return { status: 'released', reason, releasedAt: now, sessionId };
}

export function failSalahLock(now: number, message: string): SalahLockRuntimeState {
  const safeMessage = message.trim().slice(0, 160) || 'Native Sperre fehlgeschlagen.';
  return { status: 'error', message: safeMessage, releasedAt: Number.isSafeInteger(now) ? now : 0 };
}
