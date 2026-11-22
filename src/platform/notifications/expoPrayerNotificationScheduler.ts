import type { PlannedPrayerNotification } from '../../engines/prayer/prayerNotificationPlan.ts';
import type { NotificationPermission, NotificationScheduler } from './notificationScheduler.ts';

const OWNER_KEY = 'ummahOsNotification';
const OWNER_VALUE = 'prayer';

export interface ExpoPermissionResult {
  readonly granted: boolean;
  readonly canAskAgain: boolean;
  readonly status: string;
}

export interface ExpoScheduledRequest {
  readonly identifier: string;
  readonly content: { readonly data?: Record<string, unknown> };
}

export interface ExpoNotificationApi {
  getPermissionsAsync(): Promise<ExpoPermissionResult>;
  requestPermissionsAsync(request: {
    ios: { allowAlert: boolean; allowSound: boolean; allowBadge: boolean };
  }): Promise<ExpoPermissionResult>;
  getAllScheduledNotificationsAsync(): Promise<ExpoScheduledRequest[]>;
  scheduleNotificationAsync(request: {
    content: { title: string; body: string; sound: 'default'; data: Record<string, unknown> };
    trigger: { type: 'date'; date: Date; channelId: string };
  }): Promise<string>;
  cancelScheduledNotificationAsync(identifier: string): Promise<void>;
  prepare(): Promise<void>;
}

export function createExpoPrayerNotificationScheduler(api: ExpoNotificationApi): NotificationScheduler {
  async function permissionFrom(result: ExpoPermissionResult): Promise<NotificationPermission> {
    if (result.granted) return 'granted';
    if (result.status === 'undetermined' && result.canAskAgain) return 'undetermined';
    return 'denied';
  }

  async function ownedRequests(): Promise<ExpoScheduledRequest[]> {
    return (await api.getAllScheduledNotificationsAsync()).filter(
      (request) => request.content.data?.[OWNER_KEY] === OWNER_VALUE,
    );
  }

  async function cancelIdentifiers(identifiers: readonly string[]): Promise<void> {
    const results = await Promise.allSettled(
      identifiers.map((identifier) => api.cancelScheduledNotificationAsync(identifier)),
    );
    const failure = results.find((result): result is PromiseRejectedResult => result.status === 'rejected');
    if (failure) throw failure.reason instanceof Error
      ? failure.reason
      : new Error('Nicht alle UmmahOS-Gebetsbenachrichtigungen konnten storniert werden.');
  }

  function planIdOf(request: ExpoScheduledRequest): string | null {
    const planId = request.content.data?.planId;
    return typeof planId === 'string' && planId.length > 0 ? planId : null;
  }

  return {
    supported: true,
    async getPermission() {
      return permissionFrom(await api.getPermissionsAsync());
    },
    async requestPermission() {
      return permissionFrom(await api.requestPermissionsAsync({
        ios: { allowAlert: true, allowSound: true, allowBadge: false },
      }));
    },
    async replacePrayerNotifications(plan) {
      if (await this.getPermission() !== 'granted') {
        throw new Error('Benachrichtigungsberechtigung wurde nicht erteilt.');
      }
      if (new Set(plan.map((item) => item.id)).size !== plan.length) {
        throw new Error('Der Benachrichtigungsplan enthaelt doppelte Eintraege.');
      }
      await api.prepare();
      const existing = await ownedRequests();
      const reusableByPlanId = new Map<string, ExpoScheduledRequest>();
      for (const request of existing) {
        const planId = planIdOf(request);
        if (planId !== null && !reusableByPlanId.has(planId)) reusableByPlanId.set(planId, request);
      }
      const retainedIdentifiers = new Set<string>();
      const created: string[] = [];
      try {
        for (const item of plan) {
          const reusable = reusableByPlanId.get(item.id);
          if (reusable) {
            retainedIdentifiers.add(reusable.identifier);
            continue;
          }
          created.push(await api.scheduleNotificationAsync({
            content: {
              title: item.title,
              body: item.body,
              sound: 'default',
              data: {
                [OWNER_KEY]: OWNER_VALUE,
                prayerId: item.prayerId,
                notificationKind: item.kind,
                prayerAt: item.prayerAt,
                planId: item.id,
              },
            },
            trigger: { type: 'date', date: new Date(item.scheduledAt), channelId: 'prayer-reminders' },
          }));
        }
      } catch (error) {
        try { await cancelIdentifiers(created); }
        catch { /* Der urspruengliche Planungsfehler bleibt fuer den Aufrufer erhalten. */ }
        throw error;
      }
      await cancelIdentifiers(existing
        .filter((request) => !retainedIdentifiers.has(request.identifier))
        .map((request) => request.identifier));
    },
    async cancelAll() {
      await cancelIdentifiers((await ownedRequests()).map((request) => request.identifier));
      if ((await ownedRequests()).length !== 0) {
        throw new Error('UmmahOS-Gebetsbenachrichtigungen sind noch geplant.');
      }
    },
  };
}
