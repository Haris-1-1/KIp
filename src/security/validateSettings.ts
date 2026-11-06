import { DEMO_APPS, PRAYERS, PRAYER_CALCULATION_METHOD_IDS, PRAYER_REMINDER_MINUTES } from '../core/types.ts';
import type { Settings } from '../core/types.ts';
import { findSwissCity } from '../config/swissCities.ts';

export function isFocusDuration(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 120;
}

function isAllowedList(value: unknown, allowed: readonly string[]): value is string[] {
  return Array.isArray(value) && value.length <= allowed.length
    && value.every((item) => typeof item === 'string' && allowed.includes(item))
    && new Set(value).size === value.length;
}

// Lokale Daten sind ebenfalls untrusted: alte Versionen oder korrupte Daten ablehnen.
export function parseSettings(value: unknown): Settings | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  if (typeof data.city !== 'string' || !data.city.trim() || data.city.length > 80) return null;
  if (/[\u0000-\u001f\u007f]/u.test(data.city)) return null;
  const city = data.city.trim();
  if (!findSwissCity(city)) return null;
  if (typeof data.prayerCalculationMethodId !== 'string'
    || !PRAYER_CALCULATION_METHOD_IDS.includes(data.prayerCalculationMethodId as never)) return null;
  if (!isFocusDuration(data.focusMinutes)) return null;
  if (typeof data.mode !== 'string' || !['reminder', 'gentle', 'focus'].includes(data.mode)) return null;
  if (!isAllowedList(data.enabledPrayers, PRAYERS)) return null;
  if (!isAllowedList(data.selectedApps, DEMO_APPS.map((app) => app.id))) return null;
  if (!data.prayerNotifications || typeof data.prayerNotifications !== 'object'
    || Array.isArray(data.prayerNotifications)) return null;
  const rawNotifications = data.prayerNotifications as Record<string, unknown>;
  if (Object.keys(rawNotifications).some((key) => !PRAYERS.includes(key as never))) return null;
  const prayerNotifications = {} as Settings['prayerNotifications'];
  for (const prayer of PRAYERS) {
    const raw = rawNotifications[prayer];
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const preference = raw as Record<string, unknown>;
    const reminderMinutesBefore = preference.reminderMinutesBefore;
    if (reminderMinutesBefore !== null
      && !PRAYER_REMINDER_MINUTES.includes(reminderMinutesBefore as never)) return null;
    if (typeof preference.atPrayerTime !== 'boolean') return null;
    prayerNotifications[prayer] = {
      reminderMinutesBefore: reminderMinutesBefore as Settings['prayerNotifications'][typeof prayer]['reminderMinutesBefore'],
      atPrayerTime: preference.atPrayerTime,
    };
  }
  if (!data.salahLock || typeof data.salahLock !== 'object' || Array.isArray(data.salahLock)) return null;
  const rawSalahLock = data.salahLock as Record<string, unknown>;
  if (typeof rawSalahLock.nativeAutomationEnabled !== 'boolean') return null;
  if (rawSalahLock.nativeSelectionReference !== null
    && (typeof rawSalahLock.nativeSelectionReference !== 'string'
      || rawSalahLock.nativeSelectionReference.length < 1
      || rawSalahLock.nativeSelectionReference.length > 512
      || /[\u0000-\u001f\u007f]/u.test(rawSalahLock.nativeSelectionReference)
      // Die sichtbaren Demo-IDs sind nie gueltige native Family-Controls-Tokens.
      || DEMO_APPS.some((app) => app.id === rawSalahLock.nativeSelectionReference))) return null;
  // Nur bekannte Felder uebernehmen, unbekannte Felder nicht weiterreichen.
  return {
    city,
    prayerCalculationMethodId: data.prayerCalculationMethodId as Settings['prayerCalculationMethodId'],
    focusMinutes: data.focusMinutes,
    mode: data.mode as Settings['mode'],
    enabledPrayers: [...data.enabledPrayers] as Settings['enabledPrayers'],
    selectedApps: [...data.selectedApps] as Settings['selectedApps'],
    prayerNotifications,
    salahLock: {
      nativeAutomationEnabled: rawSalahLock.nativeAutomationEnabled,
      nativeSelectionReference: rawSalahLock.nativeSelectionReference as string | null,
    },
  };
}
