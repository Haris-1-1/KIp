import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PERSONAL_PREFERENCES_KEY,
  createDefaultPersonalPreferences,
  createPersonalPreferencesRepository,
  decodePersonalPreferences,
  encodePersonalPreferences,
  parsePersonalPreferences,
} from '../src/data/personalPreferencesRepository.ts';
import { PersonalPreferencesStore } from '../src/application/personalPreferencesStore.ts';

test('fehlende persönliche Einstellungen starten einen ehrlichen, frischen Einstieg', () => {
  const defaults = decodePersonalPreferences(null);
  assert.deepEqual(defaults, {
    onboardingCompleted: false,
    preferredArea: 'learning',
    quickActions: ['learning', 'focus'],
    lumiFeedbackEnabled: true,
  });
  assert.notEqual(defaults, decodePersonalPreferences(null));
});

test('Codec akzeptiert genau zwei unterschiedliche bekannte Schnellzugriffe', () => {
  const preferences = {
    ...createDefaultPersonalPreferences(),
    onboardingCompleted: true,
    preferredArea: 'focus',
    quickActions: ['focus', 'mosques'],
    lumiFeedbackEnabled: false,
  };
  assert.deepEqual(decodePersonalPreferences(encodePersonalPreferences(preferences)), preferences);
  assert.equal(parsePersonalPreferences({ ...preferences, quickActions: ['focus', 'focus'] }), null);
  assert.equal(parsePersonalPreferences({ ...preferences, quickActions: ['focus', 'community'] }), null);
  assert.equal(parsePersonalPreferences({ ...preferences, extra: true }), null);
  assert.throws(() => decodePersonalPreferences('{"version":1,"preferences":{"onboardingCompleted":true}}'));
  assert.throws(() => decodePersonalPreferences('x'.repeat(1_025)));
});

test('Repository verwendet nur seinen Schlüssel und validiert vor dem Schreiben', async () => {
  const calls = [];
  const storage = {
    async getItem(key) { calls.push(['get', key]); return null; },
    async setItem(key, value) { calls.push(['set', key, value]); },
  };
  const repository = createPersonalPreferencesRepository(storage);
  assert.equal((await repository.load()).onboardingCompleted, false);
  const preferences = { ...createDefaultPersonalPreferences(), onboardingCompleted: true };
  await repository.save(preferences);
  assert.deepEqual(calls.map((call) => call.slice(0, 2)), [
    ['get', PERSONAL_PREFERENCES_KEY], ['set', PERSONAL_PREFERENCES_KEY],
  ]);
  assert.deepEqual(decodePersonalPreferences(calls[1][2]), preferences);
  await assert.rejects(repository.save({ ...preferences, quickActions: ['focus', 'focus'] }));
});

test('Store bestätigt Einstieg erst nach erfolgreichem Laden und Schreiben', async () => {
  let saved = null;
  const store = new PersonalPreferencesStore({
    async load() { return createDefaultPersonalPreferences(); },
    async save(value) { saved = value; },
  });
  assert.equal(store.getSnapshot().ready, false);
  assert.equal(await store.load(), true);
  const completed = { ...store.getSnapshot().preferences, onboardingCompleted: true, preferredArea: 'focus' };
  assert.equal(await store.set(completed), true);
  assert.deepEqual(saved, completed);
  assert.deepEqual(store.getSnapshot(), { preferences: completed, ready: true, saving: false, error: null });
});

test('Schreibfehler stellt den bestätigten Zustand wieder her', async () => {
  const initial = createDefaultPersonalPreferences();
  const store = new PersonalPreferencesStore({
    async load() { return initial; },
    async save() { throw new Error('disk full'); },
  });
  await store.load();
  assert.equal(await store.set({ ...initial, onboardingCompleted: true }), false);
  assert.deepEqual(store.getSnapshot().preferences, initial);
  assert.match(store.getSnapshot().error, /nicht gespeichert/u);
});

test('Ladefehler überschreibt keine beschädigten Daten und lässt Einstieg offen', async () => {
  const store = new PersonalPreferencesStore({
    async load() { throw new Error('corrupt'); },
    async save() {},
  });
  assert.equal(await store.load(), false);
  assert.equal(store.getSnapshot().ready, true);
  assert.equal(store.getSnapshot().preferences.onboardingCompleted, false);
  assert.match(store.getSnapshot().error, /nicht geladen/u);
});
