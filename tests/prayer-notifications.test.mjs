import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultPrayerNotifications } from '../src/core/defaults.ts';
import { buildPrayerNotificationPlan } from '../src/engines/prayer/prayerNotificationPlan.ts';
import { unavailableNotificationScheduler } from '../src/platform/notifications/notificationScheduler.ts';
import { createExpoPrayerNotificationScheduler } from '../src/platform/notifications/expoPrayerNotificationScheduler.ts';

const minute = 60_000;
const now = Date.UTC(2026, 9, 10, 10);

test('Plan enthaelt Vorwarnung und exakten Beginn, sortiert und eindeutig', () => {
  const preferences = createDefaultPrayerNotifications();
  preferences.fajr.reminderMinutesBefore = 15;
  preferences.fajr.atPrayerTime = true;
  preferences.dhuhr.reminderMinutesBefore = 10;
  preferences.dhuhr.atPrayerTime = true;
  const plan = buildPrayerNotificationPlan([
    { id: 'dhuhr', at: now + 60 * minute },
    { id: 'fajr', at: now + 30 * minute },
  ], preferences, now);
  assert.deepEqual(plan.map((item) => item.scheduledAt), [
    now + 15 * minute, now + 30 * minute, now + 50 * minute, now + 60 * minute,
  ]);
  assert.deepEqual(plan.filter((item) => item.prayerId === 'fajr').map((item) => item.kind), [
    'reminder', 'prayer-time',
  ]);
  assert.equal(new Set(plan.map((item) => item.id)).size, plan.length);
});

test('Vergangene Meldungen entfallen und Einstellungen gelten je Gebet', () => {
  const preferences = createDefaultPrayerNotifications();
  preferences.fajr = { reminderMinutesBefore: null, atPrayerTime: false };
  preferences.dhuhr = { reminderMinutesBefore: 10, atPrayerTime: true };
  const plan = buildPrayerNotificationPlan([
    { id: 'fajr', at: now - minute },
    { id: 'dhuhr', at: now + 5 * minute },
  ], preferences, now);
  assert.deepEqual(plan.map((item) => [item.prayerId, item.kind]), [['dhuhr', 'prayer-time']]);
});

test('Ungueltige und doppelte Zeiten werden abgelehnt', () => {
  const preferences = createDefaultPrayerNotifications();
  assert.throws(() => buildPrayerNotificationPlan([{ id: 'fajr', at: Number.NaN }], preferences, now));
  assert.throws(() => buildPrayerNotificationPlan([
    { id: 'fajr', at: now }, { id: 'fajr', at: now },
  ], preferences, now));
});

test('Nicht angebundener Adapter behauptet keine native Zustellung', async () => {
  assert.equal(unavailableNotificationScheduler.supported, false);
  assert.equal(await unavailableNotificationScheduler.getPermission(), 'unavailable');
  assert.equal(await unavailableNotificationScheduler.requestPermission(), 'unavailable');
  await assert.rejects(unavailableNotificationScheduler.replacePrayerNotifications([]));
  await assert.rejects(unavailableNotificationScheduler.cancelAll());
});

test('Expo-Adapter ersetzt nur eigene Prayer-Termine und bewahrt fremde Meldungen', async () => {
  const calls = { scheduled: [], cancelled: [], prepared: 0 };
  const api = createMockExpoApi(calls, [
    { identifier: 'old-prayer', content: { data: { ummahOsNotification: 'prayer' } } },
    { identifier: 'other-feature', content: { data: { ummahOsNotification: 'learning' } } },
  ]);
  const scheduler = createExpoPrayerNotificationScheduler(api);
  const plan = buildPrayerNotificationPlan(
    [{ id: 'fajr', at: now + 20 * minute }],
    { ...createDefaultPrayerNotifications(), fajr: { reminderMinutesBefore: 5, atPrayerTime: true } },
    now,
  );
  await scheduler.replacePrayerNotifications(plan);
  assert.equal(calls.prepared, 1);
  assert.equal(calls.scheduled.length, 2);
  assert.deepEqual(calls.cancelled, ['old-prayer']);
  assert.ok(calls.scheduled.every((request) => request.content.data.ummahOsNotification === 'prayer'));
  assert.ok(calls.scheduled.every((request) => request.trigger.date instanceof Date));
});

test('Expo-Adapter plant ohne Berechtigung nichts und bildet Status ab', async () => {
  const calls = { scheduled: [], cancelled: [], prepared: 0 };
  const api = createMockExpoApi(calls, [], { granted: false, canAskAgain: true, status: 'undetermined' });
  const scheduler = createExpoPrayerNotificationScheduler(api);
  assert.equal(await scheduler.getPermission(), 'undetermined');
  await assert.rejects(scheduler.replacePrayerNotifications([]), /nicht erteilt/);
  assert.equal(calls.prepared, 0);
  assert.deepEqual(calls.scheduled, []);
});

test('Expo-Adapter rollt neu angelegte Termine bei einem Planungsfehler zurueck', async () => {
  const calls = { scheduled: [], cancelled: [], prepared: 0 };
  const api = createMockExpoApi(calls, [
    { identifier: 'old-prayer', content: { data: { ummahOsNotification: 'prayer' } } },
  ]);
  let attempt = 0;
  api.scheduleNotificationAsync = async (request) => {
    calls.scheduled.push(request);
    attempt += 1;
    if (attempt === 2) throw new Error('OS scheduling failed');
    return 'new-1';
  };
  const scheduler = createExpoPrayerNotificationScheduler(api);
  const preferences = createDefaultPrayerNotifications();
  preferences.fajr = { reminderMinutesBefore: 5, atPrayerTime: true };
  const plan = buildPrayerNotificationPlan([{ id: 'fajr', at: now + 20 * minute }], preferences, now);
  await assert.rejects(scheduler.replacePrayerNotifications(plan), /OS scheduling failed/);
  assert.deepEqual(calls.cancelled, ['new-1']);
  assert.equal(calls.cancelled.includes('old-prayer'), false);
});

test('Expo-Adapter verwendet bereits passende eigene Termine idempotent weiter', async () => {
  const calls = { scheduled: [], cancelled: [], prepared: 0 };
  const preferences = createDefaultPrayerNotifications();
  preferences.fajr = { reminderMinutesBefore: null, atPrayerTime: true };
  const plan = buildPrayerNotificationPlan([{ id: 'fajr', at: now + 20 * minute }], preferences, now);
  const api = createMockExpoApi(calls, [{
    identifier: 'matching-prayer',
    content: { data: { ummahOsNotification: 'prayer', planId: plan[0].id } },
  }]);

  await createExpoPrayerNotificationScheduler(api).replacePrayerNotifications(plan);

  assert.deepEqual(calls.scheduled, []);
  assert.deepEqual(calls.cancelled, []);
  assert.equal(calls.prepared, 1);
});

test('Expo-Adapter erzeugt nach fehlgeschlagener Alttermin-Bereinigung beim Retry keine Duplikate', async () => {
  const calls = { scheduled: [], cancelled: [], prepared: 0 };
  const preferences = createDefaultPrayerNotifications();
  preferences.fajr = { reminderMinutesBefore: null, atPrayerTime: true };
  const plan = buildPrayerNotificationPlan([{ id: 'fajr', at: now + 20 * minute }], preferences, now);
  const scheduledRequests = [{
    identifier: 'old-prayer',
    content: { data: { ummahOsNotification: 'prayer', planId: 'obsolete-plan' } },
  }];
  let nextIdentifier = 1;
  let failOldCancellation = true;
  const api = createMockExpoApi(calls, scheduledRequests);
  api.scheduleNotificationAsync = async (request) => {
    calls.scheduled.push(request);
    const identifier = `new-${nextIdentifier++}`;
    scheduledRequests.push({ identifier, content: request.content });
    return identifier;
  };
  api.cancelScheduledNotificationAsync = async (identifier) => {
    calls.cancelled.push(identifier);
    if (identifier === 'old-prayer' && failOldCancellation) {
      failOldCancellation = false;
      throw new Error('temporary cancellation failure');
    }
    const index = scheduledRequests.findIndex((request) => request.identifier === identifier);
    if (index >= 0) scheduledRequests.splice(index, 1);
  };
  const scheduler = createExpoPrayerNotificationScheduler(api);

  await assert.rejects(scheduler.replacePrayerNotifications(plan), /temporary cancellation failure/);
  await scheduler.replacePrayerNotifications(plan);

  assert.equal(calls.scheduled.length, 1);
  assert.deepEqual(scheduledRequests.map((request) => request.identifier), ['new-1']);
  assert.deepEqual(calls.cancelled, ['old-prayer', 'old-prayer']);
});

test('Expo-Adapter storniert beim Reset nur eigene Gebetsmeldungen und verifiziert das Ergebnis', async () => {
  const calls = { scheduled: [], cancelled: [], prepared: 0 };
  const scheduledRequests = [
    { identifier: 'owned', content: { data: { ummahOsNotification: 'prayer' } } },
    { identifier: 'foreign', content: { data: { anotherApp: true } } },
  ];
  const api = createMockExpoApi(calls, scheduledRequests);
  api.cancelScheduledNotificationAsync = async (identifier) => {
    calls.cancelled.push(identifier);
    const index = scheduledRequests.findIndex((request) => request.identifier === identifier);
    if (index >= 0) scheduledRequests.splice(index, 1);
  };

  await createExpoPrayerNotificationScheduler(api).cancelAll();

  assert.deepEqual(calls.cancelled, ['owned']);
  assert.deepEqual(scheduledRequests.map((request) => request.identifier), ['foreign']);
});

test('Expo-Adapter meldet verbliebene eigene Gebetsmeldungen nicht als gelöscht', async () => {
  const calls = { scheduled: [], cancelled: [], prepared: 0 };
  const scheduledRequests = [
    { identifier: 'owned', content: { data: { ummahOsNotification: 'prayer' } } },
  ];
  const api = createMockExpoApi(calls, scheduledRequests);

  await assert.rejects(
    createExpoPrayerNotificationScheduler(api).cancelAll(),
    /noch geplant/,
  );
});

function createMockExpoApi(calls, scheduledRequests, permission = {
  granted: true, canAskAgain: true, status: 'granted',
}) {
  return {
    async getPermissionsAsync() { return permission; },
    async requestPermissionsAsync() { return permission; },
    async getAllScheduledNotificationsAsync() { return scheduledRequests; },
    async scheduleNotificationAsync(request) {
      calls.scheduled.push(request);
      return `new-${calls.scheduled.length}`;
    },
    async cancelScheduledNotificationAsync(identifier) { calls.cancelled.push(identifier); },
    async prepare() { calls.prepared += 1; },
  };
}
