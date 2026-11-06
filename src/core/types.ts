export const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
export type PrayerId = (typeof PRAYERS)[number];
export const PRAYER_NAMES: Record<PrayerId, string> = {
  fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha',
};
export const DEMO_APPS = [
  { id: 'instagram', name: 'Instagram' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'youtube', name: 'YouTube' },
] as const;
export type AppId = (typeof DEMO_APPS)[number]['id'];
export type FocusMode = 'reminder' | 'gentle' | 'focus';

export const PRAYER_CALCULATION_METHOD_IDS = ['mwl', 'egyptian', 'karachi', 'isna'] as const;
export type PrayerCalculationMethodId = (typeof PRAYER_CALCULATION_METHOD_IDS)[number];

export const PRAYER_REMINDER_MINUTES = [5, 10, 15, 30] as const;
export type PrayerReminderMinutes = (typeof PRAYER_REMINDER_MINUTES)[number];

export interface PrayerNotificationPreference {
  reminderMinutesBefore: PrayerReminderMinutes | null;
  atPrayerTime: boolean;
}

export type PrayerNotificationPreferences = Record<PrayerId, PrayerNotificationPreference>;

export interface SalahLockSettings {
  /** Explicit user opt-in. This never implies that the OS capability is available. */
  nativeAutomationEnabled: boolean;
  /** Opaque reference owned by a native picker. Demo app IDs must never be stored here. */
  nativeSelectionReference: string | null;
}

export interface Settings {
  city: string;
  prayerCalculationMethodId: PrayerCalculationMethodId;
  focusMinutes: number;
  mode: FocusMode;
  enabledPrayers: PrayerId[];
  selectedApps: AppId[];
  prayerNotifications: PrayerNotificationPreferences;
  salahLock: SalahLockSettings;
}

export interface PrayerTime {
  id: PrayerId;
  at: number;
}

export interface FocusSession {
  /** Opaque technical identifier used only to make local completion idempotent. */
  id: string;
  startedAt: number;
  endsAt: number;
  /** Exact pause start while paused; null while the countdown is running. */
  pausedAt: number | null;
  /** Sum of completed pause intervals. */
  pausedDurationMs: number;
  apps: AppId[];
}
