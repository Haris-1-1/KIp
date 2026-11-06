import type { PlannedPrayerNotification } from '../../engines/prayer/prayerNotificationPlan';

export type NotificationPermission = 'unavailable' | 'undetermined' | 'denied' | 'granted';

export interface NotificationScheduler {
  readonly supported: boolean;
  getPermission(): Promise<NotificationPermission>;
  requestPermission(): Promise<NotificationPermission>;
  replacePrayerNotifications(plan: readonly PlannedPrayerNotification[]): Promise<void>;
  cancelAll(): Promise<void>;
}

// Eigene OS-Anbindung: Notification-Permission ist von Screen-Time-Permission getrennt.
// Dieser Adapter ist absichtlich ehrlich: Planung ist implementiert, native Zustellung noch nicht.
export const unavailableNotificationScheduler: NotificationScheduler = {
  supported: false,
  async getPermission() { return 'unavailable'; },
  async requestPermission() { return 'unavailable'; },
  async replacePrayerNotifications() {
    throw new Error('Lokale Benachrichtigungen sind auf dieser Plattform noch nicht angebunden.');
  },
  async cancelAll() {
    throw new Error('Lokale Benachrichtigungen sind auf dieser Plattform noch nicht angebunden.');
  },
};
