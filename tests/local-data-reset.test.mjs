import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createLocalDataResetCoordinator,
  UMMAH_OS_STORAGE_KEYS,
} from '../src/application/localDataReset.ts';

function fixture(overrides = {}) {
  const foreignKey = 'another-app.value';
  const values = new Map(UMMAH_OS_STORAGE_KEYS.map((key) => [key, `saved:${key}`]));
  values.set(foreignKey, 'keep-me');
  const state = { locked: false, aborts: 0 };
  const calls = { drain: 0, notifications: 0, native: 0, remove: 0, memory: 0, destructive: 0 };
  const ports = {
    storage: {
      async multiRemove(keys) {
        calls.remove += 1;
        for (const key of keys) values.delete(key);
      },
      async multiGet(keys) { return keys.map((key) => [key, values.get(key) ?? null]); },
    },
    canReset: () => ({ allowed: true }),
    async drainWrites() { calls.drain += 1; },
    async cancelOwnedPrayerNotifications() { calls.notifications += 1; },
    async clearNativeLocalData() { calls.native += 1; },
    onResetLock() { state.locked = true; },
    onAbortBeforeDestructive() { state.locked = false; state.aborts += 1; },
    onDestructivePhase() { calls.destructive += 1; },
    async resetMemory() { calls.memory += 1; },
    ...overrides,
  };
  return { coordinator: createLocalDataResetCoordinator(ports), values, foreignKey, calls, state };
}

test('successful reset removes every owned key and preserves foreign storage', async () => {
  const { coordinator, values, foreignKey, calls } = fixture();
  const result = await coordinator.reset();

  assert.equal(result.status, 'success');
  assert.equal(values.get(foreignKey), 'keep-me');
  assert.ok(UMMAH_OS_STORAGE_KEYS.every((key) => !values.has(key)));
  assert.deepEqual(calls, { drain: 1, notifications: 1, native: 1, remove: 1, memory: 1, destructive: 1 });
});

test('storage failure is not reported as success and does not reset memory', async () => {
  const { coordinator, calls, state } = fixture({
    storage: {
      async multiRemove() { throw new Error('disk unavailable'); },
      async multiGet() { throw new Error('must not verify after failed removal'); },
    },
  });
  const result = await coordinator.reset();

  assert.equal(result.status, 'failed');
  assert.equal(result.destructivePhaseStarted, true);
  assert.equal(calls.memory, 0);
  assert.equal(state.locked, false);
  assert.equal(state.aborts, 1);
});

test('double activation shares one in-flight reset', async () => {
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const { coordinator, calls } = fixture({
    async drainWrites() { await gate; },
  });

  const first = coordinator.reset();
  const second = coordinator.reset();
  assert.strictEqual(first, second);
  release();
  assert.equal((await first).status, 'success');
  assert.equal(calls.remove, 1);
});

test('active session blocks before notifications or storage change', async () => {
  const { coordinator, calls, values } = fixture({
    canReset: () => ({ allowed: false, message: 'Beende zuerst die aktive Fokus-Sitzung.' }),
  });
  const before = new Map(values);
  const result = await coordinator.reset();

  assert.equal(result.status, 'blocked');
  assert.match(result.message, /Fokus-Sitzung/);
  assert.deepEqual(values, before);
  assert.deepEqual(calls, { drain: 0, notifications: 0, native: 0, remove: 0, memory: 0, destructive: 0 });
});

test('session appearing while writes drain blocks before destructive work', async () => {
  let checks = 0;
  const { coordinator, calls } = fixture({
    canReset: () => (++checks === 1
      ? { allowed: true }
      : { allowed: false, message: 'Eine Sitzung wurde gestartet.' }),
  });
  const result = await coordinator.reset();

  assert.equal(result.status, 'blocked');
  assert.equal(calls.drain, 1);
  assert.equal(calls.destructive, 0);
  assert.equal(calls.remove, 0);
});

test('a remaining owned value prevents a complete-success result', async () => {
  const { coordinator, calls } = fixture({
    storage: {
      async multiRemove() {},
      async multiGet(keys) { return keys.map((key, index) => [key, index === 0 ? 'still-here' : null]); },
    },
  });
  const result = await coordinator.reset();
  assert.equal(result.status, 'failed');
  assert.equal(calls.memory, 0);
});

test('notification or native cleanup failure stops before owned storage removal', async () => {
  for (const failingPort of ['cancelOwnedPrayerNotifications', 'clearNativeLocalData']) {
    const { coordinator, calls, state } = fixture({
      async [failingPort]() { throw new Error('platform failure'); },
    });
    const result = await coordinator.reset();
    assert.equal(result.status, 'failed');
    assert.equal(result.destructivePhaseStarted, true);
    assert.equal(calls.remove, 0);
    assert.equal(calls.memory, 0);
    assert.equal(state.locked, false);
  }
});

test('unvollstaendige oder doppelte Verifikationsantwort gilt nie als Erfolg', async () => {
  for (const response of [
    UMMAH_OS_STORAGE_KEYS.slice(1).map((key) => [key, null]),
    UMMAH_OS_STORAGE_KEYS.map((key, index) => [index === 1 ? UMMAH_OS_STORAGE_KEYS[0] : key, null]),
    [],
  ]) {
    const { coordinator, calls } = fixture({
      storage: {
        async multiRemove() {},
        async multiGet() { return response; },
      },
    });
    assert.equal((await coordinator.reset()).status, 'failed');
    assert.equal(calls.memory, 0);
  }
});

test('Verifikationsreihenfolge ist egal, solange alle eigenen Keys eindeutig fehlen', async () => {
  const { coordinator } = fixture({
    storage: {
      async multiRemove() {},
      async multiGet() { return [...UMMAH_OS_STORAGE_KEYS].reverse().map((key) => [key, null]); },
    },
  });
  assert.equal((await coordinator.reset()).status, 'success');
});

test('Drain- und Portfehler geben den Reset-Lock fuer einen Retry frei', async () => {
  let failDrain = true;
  const setup = fixture({
    async drainWrites() {
      if (failDrain) throw new Error('pending write failed');
    },
  });
  assert.equal((await setup.coordinator.reset()).status, 'failed');
  assert.equal(setup.state.locked, false);
  failDrain = false;
  assert.equal((await setup.coordinator.reset()).status, 'success');
});
