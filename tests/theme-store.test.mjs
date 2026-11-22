import assert from 'node:assert/strict';
import test from 'node:test';
import { ThemePreferenceStore } from '../src/application/themePreferenceStore.ts';

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function controlledRepository(initial = 'system') {
  const load = deferred();
  const writes = [];
  return {
    load,
    writes,
    repository: {
      load: () => load.promise,
      save(preference) {
        const operation = deferred();
        writes.push({ preference, ...operation });
        return operation.promise;
      },
    },
    resolveLoad: () => load.resolve(initial),
  };
}

async function nextTurn() {
  await Promise.resolve();
  await Promise.resolve();
}

async function untilWriteCount(writes, expected) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    if (writes.length === expected) return;
    await nextTurn();
  }
  assert.equal(writes.length, expected);
}

test('theme store shares one in-flight load and publishes its stored preference', async () => {
  const controlled = controlledRepository('dark');
  const store = new ThemePreferenceStore(controlled.repository);
  const first = store.load();
  const second = store.load();
  assert.equal(first, second);
  controlled.resolveLoad();
  assert.equal(await first, true);
  assert.deepEqual(store.getSnapshot(), { preference: 'dark', error: null });
  assert.equal(await store.load(), true);
});

test('theme load failure shows system fallback and never writes by itself', async () => {
  const controlled = controlledRepository();
  const store = new ThemePreferenceStore(controlled.repository);
  const loading = store.load();
  controlled.load.reject(new Error('unavailable'));
  assert.equal(await loading, false);
  assert.equal(store.getSnapshot().preference, 'system');
  assert.match(store.getSnapshot().error, /nicht geladen/);
  assert.deepEqual(controlled.writes, []);
});

test('an explicit selection after a load failure is saved and clears the load error', async () => {
  const controlled = controlledRepository();
  const store = new ThemePreferenceStore(controlled.repository);
  const loading = store.load();
  controlled.load.reject(new Error('unavailable'));
  await loading;

  const saving = store.setPreference('dark');
  assert.deepEqual(store.getSnapshot(), { preference: 'dark', error: null });
  await untilWriteCount(controlled.writes, 1);
  controlled.writes[0].resolve();
  await saving;
  assert.deepEqual(store.getSnapshot(), { preference: 'dark', error: null });
});

test('a selection made during initial loading remains visible and is saved afterwards', async () => {
  const controlled = controlledRepository('light');
  const store = new ThemePreferenceStore(controlled.repository);
  const saving = store.setPreference('dark');
  assert.equal(store.getSnapshot().preference, 'dark');
  controlled.resolveLoad();
  await untilWriteCount(controlled.writes, 1);
  assert.equal(store.getSnapshot().preference, 'dark');
  controlled.writes[0].resolve();
  await saving;
  assert.deepEqual(store.getSnapshot(), { preference: 'dark', error: null });
});

test('a selection during a failed load stays visible without a contradictory system message', async () => {
  const controlled = controlledRepository();
  const store = new ThemePreferenceStore(controlled.repository);
  const saving = store.setPreference('dark');
  controlled.load.reject(new Error('unavailable'));
  await untilWriteCount(controlled.writes, 1);
  assert.deepEqual(store.getSnapshot(), { preference: 'dark', error: null });
  controlled.writes[0].resolve();
  await saving;
  assert.deepEqual(store.getSnapshot(), { preference: 'dark', error: null });
});

test('rapid theme changes save serially and keep the latest optimistic selection', async () => {
  const controlled = controlledRepository();
  const store = new ThemePreferenceStore(controlled.repository);
  controlled.resolveLoad();
  await store.load();

  const dark = store.setPreference('dark');
  const light = store.setPreference('light');
  const darkAgain = store.setPreference('dark');
  await untilWriteCount(controlled.writes, 1);
  assert.equal(store.getSnapshot().preference, 'dark');
  assert.deepEqual(controlled.writes.map(({ preference }) => preference), ['dark']);

  controlled.writes[0].resolve();
  await untilWriteCount(controlled.writes, 2);
  assert.deepEqual(controlled.writes.map(({ preference }) => preference), ['dark', 'light']);
  controlled.writes[1].resolve();
  await untilWriteCount(controlled.writes, 3);
  assert.deepEqual(controlled.writes.map(({ preference }) => preference), ['dark', 'light', 'dark']);
  controlled.writes[2].resolve();
  await Promise.all([dark, light, darkAgain]);
  assert.deepEqual(store.getSnapshot(), { preference: 'dark', error: null });
});

test('an earlier save failure does not roll back a newer successful preference', async () => {
  const controlled = controlledRepository();
  const store = new ThemePreferenceStore(controlled.repository);
  controlled.resolveLoad();
  await store.load();
  const first = store.setPreference('dark');
  const second = store.setPreference('light');
  await untilWriteCount(controlled.writes, 1);
  controlled.writes[0].reject(new Error('first failed'));
  await untilWriteCount(controlled.writes, 2);
  assert.equal(store.getSnapshot().preference, 'light');
  controlled.writes[1].resolve();
  await Promise.all([first, second]);
  assert.deepEqual(store.getSnapshot(), { preference: 'light', error: null });
});

test('the latest save failure rolls back and the failed selection can be retried', async () => {
  const controlled = controlledRepository('light');
  const store = new ThemePreferenceStore(controlled.repository);
  controlled.resolveLoad();
  await store.load();
  const failed = store.setPreference('dark');
  await nextTurn();
  controlled.writes[0].reject(new Error('failed'));
  await failed;
  assert.equal(store.getSnapshot().preference, 'light');
  assert.match(store.getSnapshot().error, /nicht dauerhaft gespeichert/);

  const retry = store.setPreference('dark');
  await nextTurn();
  assert.equal(controlled.writes.length, 2);
  controlled.writes[1].resolve();
  await retry;
  assert.deepEqual(store.getSnapshot(), { preference: 'dark', error: null });
});

test('the latest failure rolls back to an earlier value confirmed in the same queue', async () => {
  const controlled = controlledRepository();
  const store = new ThemePreferenceStore(controlled.repository);
  controlled.resolveLoad();
  await store.load();
  const dark = store.setPreference('dark');
  const light = store.setPreference('light');
  await untilWriteCount(controlled.writes, 1);
  controlled.writes[0].resolve();
  await untilWriteCount(controlled.writes, 2);
  controlled.writes[1].reject(new Error('latest failed'));
  await Promise.all([dark, light]);
  assert.equal(store.getSnapshot().preference, 'dark');
  assert.match(store.getSnapshot().error, /nicht dauerhaft gespeichert/);
});

test('identical confirmed or pending selections do not create redundant writes', async () => {
  const controlled = controlledRepository('light');
  const store = new ThemePreferenceStore(controlled.repository);
  controlled.resolveLoad();
  await store.load();
  await store.setPreference('light');
  assert.equal(controlled.writes.length, 0);

  const first = store.setPreference('dark');
  const duplicate = store.setPreference('dark');
  await nextTurn();
  assert.equal(controlled.writes.length, 1);
  controlled.writes[0].resolve();
  await Promise.all([first, duplicate]);
  assert.equal(controlled.writes.length, 1);
});

test('unsubscribe stops notifications while a shared pending write survives resubscribe', async () => {
  const controlled = controlledRepository();
  const store = new ThemePreferenceStore(controlled.repository);
  controlled.resolveLoad();
  await store.load();
  let oldNotifications = 0;
  const unsubscribe = store.subscribe(() => { oldNotifications += 1; });
  const saving = store.setPreference('dark');
  unsubscribe();
  const countAtUnmount = oldNotifications;
  let newNotifications = 0;
  const unsubscribeNew = store.subscribe(() => { newNotifications += 1; });
  await nextTurn();
  controlled.writes[0].resolve();
  await saving;
  assert.equal(oldNotifications, countAtUnmount);
  assert.equal(newNotifications, 0, 'successful optimistic value does not need a duplicate update');
  assert.deepEqual(store.getSnapshot(), { preference: 'dark', error: null });
  unsubscribeNew();
});

test('a new subscriber can queue another preference while an old write is still pending', async () => {
  const controlled = controlledRepository();
  const store = new ThemePreferenceStore(controlled.repository);
  controlled.resolveLoad();
  await store.load();
  let oldNotifications = 0;
  const unsubscribeOld = store.subscribe(() => { oldNotifications += 1; });
  const oldSave = store.setPreference('dark');
  await untilWriteCount(controlled.writes, 1);
  unsubscribeOld();
  const oldCountAtUnmount = oldNotifications;

  let newNotifications = 0;
  const unsubscribeNew = store.subscribe(() => { newNotifications += 1; });
  const newSave = store.setPreference('light');
  assert.equal(newNotifications, 1);
  assert.equal(controlled.writes.length, 1, 'the second write waits for the first');
  controlled.writes[0].reject(new Error('old write failed'));
  await untilWriteCount(controlled.writes, 2);
  assert.equal(oldNotifications, oldCountAtUnmount);
  assert.equal(newNotifications, 1, 'an obsolete failure does not publish another state');
  assert.deepEqual(store.getSnapshot(), { preference: 'light', error: null });

  controlled.writes[1].resolve();
  await Promise.all([oldSave, newSave]);
  assert.deepEqual(store.getSnapshot(), { preference: 'light', error: null });
  assert.equal(oldNotifications, oldCountAtUnmount);
  unsubscribeNew();
});

test('runtime-invalid theme values are normalized consistently before display and storage', async () => {
  const controlled = controlledRepository('dark');
  const store = new ThemePreferenceStore(controlled.repository);
  controlled.resolveLoad();
  await store.load();
  const saving = store.setPreference('sepia');
  assert.equal(store.getSnapshot().preference, 'system');
  await nextTurn();
  assert.equal(controlled.writes[0].preference, 'system');
  controlled.writes[0].resolve();
  await saving;
});

test('drain waits for loading and a preference queued before its repository write', async () => {
  const controlled = controlledRepository('system');
  const store = new ThemePreferenceStore(controlled.repository);
  const saving = store.setPreference('dark');
  let drained = false;
  const draining = store.drainWrites().then(() => { drained = true; });

  await nextTurn();
  assert.equal(drained, false);
  assert.equal(controlled.writes.length, 0);
  controlled.resolveLoad();
  await untilWriteCount(controlled.writes, 1);
  assert.equal(drained, false);
  controlled.writes[0].resolve();
  await Promise.all([saving, draining]);
  assert.equal(drained, true);
});
