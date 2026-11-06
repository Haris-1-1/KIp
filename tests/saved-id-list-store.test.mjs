import test from 'node:test';
import assert from 'node:assert/strict';
import { SavedIdListStore } from '../src/application/savedIdListStore.ts';

const messages = { loadError: 'Liste konnte nicht geladen werden.', saveError: 'Liste konnte nicht gespeichert werden.' };

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function storeFor(repository) {
  return new SavedIdListStore(repository, new Set(['one', 'two']), messages);
}

test('Ladefehler bewahrt den gesperrten Zustand und ein Retry übernimmt erst bestätigte IDs', async () => {
  let attempts = 0;
  const store = storeFor({
    load: async () => {
      attempts += 1;
      if (attempts === 1) throw new Error('read failed');
      return ['one'];
    },
    save: async () => {},
  });

  assert.equal(await store.load(), false);
  assert.deepEqual(store.getSnapshot(), {
    ids: [], loadState: 'error', saving: false, error: messages.loadError,
  });
  assert.equal(await store.toggle('two'), false);
  assert.equal(await store.load(), true);
  assert.deepEqual(store.getSnapshot(), {
    ids: ['one'], loadState: 'ready', saving: false, error: null,
  });
});

test('gleichzeitige Ladevorgänge teilen genau einen Repository-Aufruf', async () => {
  const pending = deferred();
  let calls = 0;
  const store = storeFor({ load: () => { calls += 1; return pending.promise; }, save: async () => {} });

  const first = store.load();
  const second = store.load();
  assert.equal(first, second);
  assert.equal(calls, 1);
  pending.resolve(['two']);
  assert.equal(await first, true);
  assert.deepEqual(store.getSnapshot().ids, ['two']);
});

for (const [name, loadedIds] of [
  ['unbekannte IDs', ['unknown']],
  ['Duplikate', ['one', 'one']],
  ['einen ungültigen Laufzeittyp', ['one', 2]],
]) {
  test(`ungültige geladene Listen (${name}) werden vollständig verworfen`, async () => {
    let saves = 0;
    const store = storeFor({
      load: async () => loadedIds,
      save: async () => { saves += 1; },
    });

    assert.equal(await store.load(), false);
    assert.deepEqual(store.getSnapshot(), {
      ids: [], loadState: 'error', saving: false, error: messages.loadError,
    });
    assert.equal(await store.toggle('one'), false);
    assert.equal(saves, 0);
  });
}

test('vor bestätigtem Laden und nach Ladefehler wird das Repository nie beschrieben', async () => {
  const pending = deferred();
  let saves = 0;
  const store = storeFor({
    load: () => pending.promise,
    save: async () => { saves += 1; },
  });

  assert.equal(await store.toggle('one'), false);
  const load = store.load();
  assert.equal(await store.toggle('one'), false);
  pending.reject(new Error('read failed'));
  assert.equal(await load, false);
  assert.equal(await store.toggle('one'), false);
  assert.equal(saves, 0);
});

test('Schreibfehler lässt bestätigte IDs stehen und derselbe Toggle kann wiederholt werden', async () => {
  let saves = 0;
  const store = storeFor({
    load: async () => ['one'],
    save: async () => { saves += 1; if (saves === 1) throw new Error('write failed'); },
  });
  await store.load();

  assert.equal(await store.toggle('two'), false);
  assert.deepEqual(store.getSnapshot().ids, ['one']);
  assert.equal(store.getSnapshot().error, messages.saveError);
  assert.equal(await store.toggle('two'), true);
  assert.deepEqual(store.getSnapshot().ids, ['one', 'two']);
  assert.equal(store.getSnapshot().error, null);
});

test('Entfernen wird erst nach erfolgreichem Write sichtbar', async () => {
  const pending = deferred();
  const saveCalls = [];
  const store = storeFor({
    load: async () => ['one', 'two'],
    save: (ids) => { saveCalls.push([...ids]); return pending.promise; },
  });
  await store.load();

  const removal = store.toggle('one');
  assert.deepEqual(saveCalls, [['two']]);
  assert.deepEqual(store.getSnapshot().ids, ['one', 'two']);
  assert.equal(store.getSnapshot().saving, true);
  pending.resolve();
  assert.equal(await removal, true);
  assert.deepEqual(store.getSnapshot().ids, ['two']);
});

test('fehlgeschlagenes Entfernen bewahrt die bestätigten IDs', async () => {
  const saveCalls = [];
  const store = storeFor({
    load: async () => ['one', 'two'],
    save: async (ids) => { saveCalls.push([...ids]); throw new Error('write failed'); },
  });
  await store.load();

  assert.equal(await store.toggle('one'), false);
  assert.deepEqual(saveCalls, [['two']]);
  assert.deepEqual(store.getSnapshot().ids, ['one', 'two']);
  assert.equal(store.getSnapshot().saving, false);
  assert.equal(store.getSnapshot().error, messages.saveError);
});

test('unbekannte IDs und parallele Doppelklicks erzeugen keine zusätzlichen Writes', async () => {
  const pending = deferred();
  let saves = 0;
  const store = storeFor({
    load: async () => [],
    save: () => { saves += 1; return pending.promise; },
  });
  await store.load();

  assert.equal(await store.toggle('unknown'), false);
  const first = store.toggle('one');
  assert.equal(await store.toggle('one'), false);
  assert.equal(saves, 1);
  assert.deepEqual(store.getSnapshot().ids, []);
  pending.resolve();
  assert.equal(await first, true);
  assert.deepEqual(store.getSnapshot().ids, ['one']);
});

test('Laden während eines Writes überholt den bestätigten Schreibstand nicht', async () => {
  const pending = deferred();
  let loads = 0;
  const store = storeFor({
    load: async () => { loads += 1; return []; },
    save: () => pending.promise,
  });
  await store.load();

  const write = store.toggle('one');
  const load = store.load();
  assert.equal(loads, 1);
  assert.equal(await load, true);
  assert.deepEqual(store.getSnapshot().ids, []);
  pending.resolve();
  assert.equal(await write, true);
  assert.deepEqual(store.getSnapshot().ids, ['one']);
});

test('abgemeldete Listener erhalten keine späteren Zustandsmeldungen', async () => {
  const pending = deferred();
  const store = storeFor({ load: () => pending.promise, save: async () => {} });
  let notifications = 0;
  const unsubscribe = store.subscribe(() => { notifications += 1; });
  const load = store.load();
  unsubscribe();
  const atUnsubscribe = notifications;
  pending.resolve([]);
  await load;
  assert.equal(notifications, atUnsubscribe);
});

test('erneutes Abonnieren während eines Writes erhält den laufenden und bestätigten Zustand', async () => {
  const pending = deferred();
  const store = storeFor({ load: async () => ['one'], save: () => pending.promise });
  await store.load();

  const firstSnapshots = [];
  const unsubscribeFirst = store.subscribe(() => { firstSnapshots.push(store.getSnapshot()); });
  const write = store.toggle('two');
  assert.equal(firstSnapshots.at(-1)?.saving, true);
  unsubscribeFirst();

  const snapshotAtResubscribe = store.getSnapshot();
  assert.deepEqual(snapshotAtResubscribe.ids, ['one']);
  assert.equal(snapshotAtResubscribe.saving, true);
  const secondSnapshots = [];
  const unsubscribeSecond = store.subscribe(() => { secondSnapshots.push(store.getSnapshot()); });
  pending.resolve();
  assert.equal(await write, true);
  unsubscribeSecond();

  assert.equal(firstSnapshots.length, 1);
  assert.equal(secondSnapshots.length, 1);
  assert.deepEqual(secondSnapshots[0], {
    ids: ['one', 'two'], loadState: 'ready', saving: false, error: null,
  });
});
