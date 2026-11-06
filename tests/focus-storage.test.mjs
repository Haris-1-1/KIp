import test from 'node:test';
import assert from 'node:assert/strict';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createFocusStatisticsStore } from '../src/application/focusStatisticsStore.ts';
import { createDefaultSettings } from '../src/core/defaults.ts';
import {
  decodeFocusPersistence, encodeFocusPersistence, encodeFocusStatistics, loadFocusPersistence,
} from '../src/data/focusStatisticsRepository.ts';
import { startFocus } from '../src/engines/focus/focusEngine.ts';
import { emptyFocusStatistics, recordFocusOutcome } from '../src/engines/focus/focusStatistics.ts';

const startedAt = Date.parse('2026-10-21T12:00:00Z');
const session = startFocus(createDefaultSettings(), startedAt, 'focus-storage-0000001');
const initial = recordFocusOutcome(emptyFocusStatistics(), session, 'completed', session.endsAt);

function fixture(overrides = {}, persisted = { statistics: structuredClone(initial), session: null }) {
  let disk = structuredClone(persisted);
  const writes = [];
  const repository = {
    load: async () => structuredClone(disk),
    save: async (next) => { disk = structuredClone(next); writes.push(structuredClone(next)); },
    clear: async () => { disk = null; },
    ...overrides,
  };
  return { store: createFocusStatisticsStore(repository), writes, disk: () => disk };
}

test('Ladefehler sperrt Mutationen und Retry uebernimmt den bestehenden Stand', async () => {
  let fails = true;
  let mutations = 0;
  const { store } = fixture({
    load: async () => { if (fails) throw new Error('read failed'); return { statistics: initial, session: null }; },
    save: async () => { mutations += 1; },
    clear: async () => { mutations += 1; },
  });
  await store.load();
  assert.equal(store.getSnapshot().available, false);
  assert.equal(store.canStart(), false);
  assert.equal(await store.start(session), null);
  assert.equal(await store.clear(), false);
  assert.equal(mutations, 0);
  fails = false;
  await store.retry();
  assert.deepEqual(store.getSnapshot().statistics, initial);
  assert.equal(store.canStart(), true);
});

test('Start erscheint erst nach bestaetigtem Schreiben und wird beim Neustart rekonstruiert', async () => {
  let fail = true;
  const persisted = { statistics: emptyFocusStatistics(), session: null };
  const { store, disk } = fixture({
    save: async (next) => { if (fail) throw new Error('write failed'); Object.assign(persisted, structuredClone(next)); },
  }, persisted);
  await store.load();
  assert.equal(await store.start(session), null);
  assert.equal(store.getSnapshot().session, null);
  fail = false;
  assert.deepEqual(await store.start(session), session);
  assert.deepEqual(store.getSnapshot().session, session);

  const restored = createFocusStatisticsStore({
    load: async () => structuredClone(persisted), save: async () => {}, clear: async () => {},
  });
  await restored.load();
  assert.deepEqual(restored.getSnapshot().session, session);
  assert.equal(disk().session, null); // custom writer intentionally owns this fixture branch
});

test('Pause und Fortsetzen bleiben ueber mehrere Wiedereintritte zeitpunktbasiert erhalten', async () => {
  const { store, disk } = fixture({}, { statistics: emptyFocusStatistics(), session: null });
  await store.load();
  await store.start(session);
  const paused = await store.pause(session.id, startedAt + 60_000);
  assert.equal(paused.pausedAt, startedAt + 60_000);
  assert.deepEqual(disk().session, paused);
  const resumed = await store.resume(session.id, startedAt + 6 * 60_000);
  assert.equal(resumed.endsAt, session.endsAt + 5 * 60_000);
  assert.equal(resumed.pausedDurationMs, 5 * 60_000);
  assert.deepEqual(disk().session, resumed);
});

test('Abschluss aggregiert und entfernt genaue Zeitpunkte atomar und genau einmal', async () => {
  const { store, writes, disk } = fixture({}, { statistics: emptyFocusStatistics(), session: null });
  await store.load();
  await store.start(session);
  const result = await store.finish(session.id, 'ended-early', startedAt + 12_000);
  assert.equal(result.outcome, 'ended-early');
  assert.equal(disk().session, null);
  assert.equal(disk().statistics.days[0].focusedSeconds, 12);
  assert.equal(await store.finish(session.id, 'ended-early', startedAt + 12_000), null);
  assert.equal(writes.length, 2); // start + one completion
  assert.equal(store.getSnapshot().statistics.days[0].endedEarlySessions, 1);
});

test('Fehlgeschlagener Abschluss bleibt retrybar und wird danach nur einmal verbucht', async () => {
  let completionFails = true;
  const writes = [];
  const { store } = fixture({ save: async (next) => {
    if (next.session === null && completionFails) throw new Error('write failed');
    writes.push(structuredClone(next));
  } }, { statistics: emptyFocusStatistics(), session: null });
  await store.load();
  await store.start(session);
  assert.equal(await store.finish(session.id, 'ended-early', startedAt + 12_000), null);
  assert.equal(store.getSnapshot().session.id, session.id);
  assert.equal(store.getSnapshot().pendingCount, 1);
  completionFails = false;
  assert.equal((await store.retry()).focusedSeconds, 12);
  assert.equal(await store.retry(), null);
  assert.equal(store.getSnapshot().statistics.days[0].endedEarlySessions, 1);
  assert.equal(writes.filter((item) => item.session === null).length, 1);
});

test('Eine beim Neustart bereits abgelaufene Sitzung kann rueckwirkend abgeschlossen werden', async () => {
  const { store } = fixture({}, { statistics: emptyFocusStatistics(), session });
  await store.load();
  const result = await store.finish(session.id, 'ended-early', session.endsAt + 86_400_000);
  assert.equal(result.outcome, 'completed');
  assert.equal(result.focusedSeconds, 15 * 60);
  assert.equal(store.getSnapshot().session, null);
  assert.equal(store.getSnapshot().statistics.days[0].completedSessions, 1);
});

test('Loeschen ist waehrend einer Sitzung gesperrt und behaelt Daten bei Fehlern', async () => {
  let fail = true;
  const { store } = fixture({ clear: async () => { if (fail) throw new Error('delete failed'); } });
  await store.load();
  assert.equal(await store.clear(), false);
  assert.deepEqual(store.getSnapshot().statistics, initial);
  fail = false;
  assert.equal(await store.clear(), true);
  assert.deepEqual(store.getSnapshot().statistics, emptyFocusStatistics());
});

test('Codec migriert v1 und speichert aktive Sitzung ohne App-Auswahl', async () => {
  const v1 = encodeFocusStatistics(initial);
  assert.deepEqual(decodeFocusPersistence(v1), { statistics: initial, session: null });
  const v2 = encodeFocusPersistence({ statistics: initial, session });
  assert.equal(v2.includes('instagram'), false);
  assert.equal(v2.includes(session.id), true);
  assert.deepEqual(decodeFocusPersistence(v2), {
    statistics: initial, session: { ...session, apps: [] },
  });
  assert.equal(decodeFocusPersistence(JSON.stringify({ version: 2, days: [], activeSession: { id: 'broken' } })), null);

  const previous = AsyncStorage.getItem;
  AsyncStorage.getItem = async () => v2;
  try { assert.deepEqual(await loadFocusPersistence(), decodeFocusPersistence(v2)); }
  finally {
    if (previous === undefined) delete AsyncStorage.getItem;
    else AsyncStorage.getItem = previous;
  }
});
