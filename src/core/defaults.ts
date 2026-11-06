import type { PrayerNotificationPreferences, Settings } from './types.ts';

export function createDefaultPrayerNotifications(): PrayerNotificationPreferences {
  return {
    fajr: { reminderMinutesBefore: null, atPrayerTime: false },
    dhuhr: { reminderMinutesBefore: null, atPrayerTime: false },
    asr: { reminderMinutesBefore: null, atPrayerTime: false },
    maghrib: { reminderMinutesBefore: null, atPrayerTime: false },
    isha: { reminderMinutesBefore: null, atPrayerTime: false },
  };
}

// Factory statt gemeinsam veraenderbarer Arrays.
export function createDefaultSettings(): Settings {
  return {
    city: 'Zürich',
    prayerCalculationMethodId: 'mwl',
    focusMinutes: 15,
    mode: 'focus',
    enabledPrayers: ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'],
    selectedApps: ['instagram', 'tiktok'],
    prayerNotifications: createDefaultPrayerNotifications(),
    salahLock: {
      nativeAutomationEnabled: false,
      nativeSelectionReference: null,
    },
  };
}
