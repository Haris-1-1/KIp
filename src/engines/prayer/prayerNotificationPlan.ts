import { PRAYERS } from '../../core/types.ts';
import type {
  PrayerId,
  PrayerNotificationPreferences,
  PrayerTime,
} from '../../core/types.ts';

export type PrayerNotificationKind = 'reminder' | 'prayer-time';

export interface PlannedPrayerNotification {
  readonly id: string;
  readonly prayerId: PrayerId;
  readonly kind: PrayerNotificationKind;
  readonly scheduledAt: number;
  readonly prayerAt: number;
  readonly title: string;
  readonly body: string;
}

/** Pure plan: it does not request permission and does not claim OS delivery. */
export function buildPrayerNotificationPlan(
  times: readonly PrayerTime[],
  preferences: PrayerNotificationPreferences,
  now: number,
): PlannedPrayerNotification[] {
  if (!Number.isFinite(now)) throw new Error('Ungueltiger Planungszeitpunkt.');
  validateTimes(times);

  const plan: PlannedPrayerNotification[] = [];
  for (const prayer of times) {
    const preference = preferences[prayer.id];
    if (!preference) throw new Error(`Fehlende Benachrichtigungseinstellung: ${prayer.id}`);
    if (preference.reminderMinutesBefore !== null) {
      const scheduledAt = prayer.at - preference.reminderMinutesBefore * 60_000;
      if (scheduledAt > now) plan.push({
        id: notificationId(prayer, 'reminder', preference.reminderMinutesBefore),
        prayerId: prayer.id,
        kind: 'reminder',
        scheduledAt,
        prayerAt: prayer.at,
        title: `${prayerName(prayer.id)} in ${preference.reminderMinutesBefore} Minuten`,
        body: 'Zeit, dich in Ruhe auf das Gebet vorzubereiten.',
      });
    }
    if (preference.atPrayerTime && prayer.at > now) plan.push({
      id: notificationId(prayer, 'prayer-time', 0),
      prayerId: prayer.id,
      kind: 'prayer-time',
      scheduledAt: prayer.at,
      prayerAt: prayer.at,
      title: `${prayerName(prayer.id)} beginnt`,
      body: 'Die lokal berechnete Gebetszeit hat begonnen.',
    });
  }
  return plan.sort((left, right) => left.scheduledAt - right.scheduledAt || left.id.localeCompare(right.id));
}

function validateTimes(times: readonly PrayerTime[]): void {
  const seen = new Set<string>();
  for (const time of times) {
    if (!PRAYERS.includes(time.id) || !Number.isFinite(time.at)) throw new Error('Ungueltige Gebetszeit.');
    const key = `${time.id}:${time.at}`;
    if (seen.has(key)) throw new Error('Doppelte Gebetszeit im Benachrichtigungsplan.');
    seen.add(key);
  }
}

function notificationId(prayer: PrayerTime, kind: PrayerNotificationKind, offset: number): string {
  return `prayer:${prayer.id}:${prayer.at}:${kind}:${offset}`;
}

function prayerName(prayer: PrayerId): string {
  return prayer[0]!.toLocaleUpperCase('de-CH') + prayer.slice(1);
}
