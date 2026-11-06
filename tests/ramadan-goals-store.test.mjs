import test from 'node:test';
import assert from 'node:assert/strict';
import { RamadanGoalsStore } from '../src/application/ramadanGoalsStore.ts';
import { emptyRamadanGoals, setRamadanDayGoals } from '../src/engines/ramadan/goals.ts';

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function repository(overrides = {}) {
  return {
    load: async () => emptyRamadanGoals(),
    save: async () => {},
    clear: async () => {},
    ...overrides,
  };
}

test('Ramadan-Store dedupliziert paralleles Laden und benachrichtigt Abonnenten', async () => {
  const pending = deferred();
  let reads = 0;
  let notifications = 0;
  const store = new RamadanGoalsStore(repository({
    load: async () => { reads += 1; return pending.promise; },
  }));
  const unsubscribe = store.subscribe(() => { notifications += 1; });

  const first = store.load();
  const second = store.load();
  assert.equal(first, second);
  assert.equal(reads, 1);
  pending.resolve(setRamadanDayGoals(emptyRamadanGoals(), '2026-03-01', ['hydrate']));

  assert.equal(await first, true);
  assert.equal(store.getSnapshot().loadState, 'ready');
  assert.equal(store.getSnapshot().state.days.length, 1);
  assert.equal(notifications, 1);
  unsubscribe();
});

test('Ramadan-Store erlaubt nach Ladefehler einen expliziten Retry', async () => {
  let reads = 0;
  const store = new RamadanGoalsStore(repository({
    load: async () => {
      reads += 1;
      if (reads === 1) throw new Error('temporary');
      return emptyRamadanGoals();
    },
  }));

  assert.equal(await store.load(), false);
  assert.equal(store.getSnapshot().loadState, 'error');
  assert.match(store.getSnapshot().error, /nicht geladen/);
  assert.equal(await store.load(), true);
  assert.equal(store.getSnapshot().loadState, 'ready');
  assert.equal(store.getSnapshot().error, null);
  assert.equal(reads, 2);
});

test('Ramadan-Store sperrt Aenderungen vor erfolgreichem Laden und waehrend eines Writes', async () => {
  const pendingSave = deferred();
  let saves = 0;
  let clears = 0;
  const store = new RamadanGoalsStore(repository({
    save: async () => { saves += 1; return pendingSave.promise; },
    clear: async () => { clears += 1; },
  }));

  assert.equal(await store.setDay('2026-03-01', ['hydrate']), false);
  assert.equal(saves, 0);
  await store.load();

  const write = store.setDay('2026-03-01', ['hydrate']);
  assert.equal(store.getSnapshot().saving, true);
  assert.equal(await store.toggle('2026-03-01', 'hydrate'), false);
  assert.equal(await store.clear(), false);
  assert.equal(saves, 1);
  assert.equal(clears, 0);

  pendingSave.resolve();
  assert.equal(await write, true);
  assert.equal(store.getSnapshot().saving, false);
  assert.equal(store.getSnapshot().state.days.length, 1);
});

test('Ramadan-Store behaelt bei Schreib- und Loeschfehlern den bestaetigten Zustand', async () => {
  let failSave = false;
  const store = new RamadanGoalsStore(repository({
    save: async () => { if (failSave) throw new Error('disk full'); },
    clear: async () => { throw new Error('remove failed'); },
  }));
  await store.load();
  assert.equal(await store.setDay('2026-03-01', ['hydrate']), true);
  const committed = store.getSnapshot().state;

  failSave = true;
  assert.equal(await store.toggle('2026-03-01', 'hydrate'), false);
  assert.equal(store.getSnapshot().state, committed);
  assert.match(store.getSnapshot().error, /nicht lokal gespeichert/);

  assert.equal(await store.clear(), false);
  assert.equal(store.getSnapshot().state, committed);
  assert.match(store.getSnapshot().error, /nicht gelöscht/);
});

test('Ramadan-Store meldet ungueltige Eingaben ohne Repository-Schreibzugriff', async () => {
  let saves = 0;
  const store = new RamadanGoalsStore(repository({ save: async () => { saves += 1; } }));
  await store.load();

  assert.equal(await store.setDay('2026-03-01', ['hydrate'], ' mit Rand'), false);
  assert.match(store.getSnapshot().error, /80 normale Schriftzeichen/);
  assert.equal(await store.toggle('2026-03-01', 'hydrate'), false);
  assert.match(store.getSnapshot().error, /nicht geändert/);
  assert.equal(saves, 0);
});
