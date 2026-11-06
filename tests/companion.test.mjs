import assert from 'node:assert/strict';
import test from 'node:test';
import { CompanionStore } from '../src/application/companionStore.ts';
import { LearningProgressStore } from '../src/application/learningProgressStore.ts';
import { emptyProgress } from '../src/features/gamification/progress.ts';
import { QUESTIONS } from '../src/features/learning/questions.ts';
import { answerQuestion } from '../src/engines/learning/quizEngine.ts';
import {
  COMPANION_ITEMS,
  COMPANION_LEVELS,
  DEFAULT_COMPANION,
} from '../src/features/gamification/companion.ts';
import {
  canEquipCompanionItem,
  companionForXp,
  newlyUnlockedItems,
  normalizeCompanionName,
  resolveCompanionAppearance,
} from '../src/engines/gamification/companion.ts';
import {
  COMPANION_KEY,
  MAX_COMPANION_LENGTH,
  createCompanionRepository,
  decodeCompanion,
  encodeCompanion,
} from '../src/data/companionRepository.ts';

test('zwoelf Companion-Stufen besitzen die vereinbarten XP-Grenzen und stabilen Fortschritt', () => {
  assert.deepEqual(COMPANION_LEVELS.map((entry) => entry.minimumXp),
    [0, 20, 50, 100, 180, 280, 420, 600, 850, 1_150, 1_500, 2_000]);
  assert.equal(companionForXp(0).current.level, 1);
  assert.deepEqual(companionForXp(19), {
    current: COMPANION_LEVELS[0], next: COMPANION_LEVELS[1], xp: 19,
    xpIntoLevel: 19, xpForNextLevel: 20, progressPercent: 95,
  });
  assert.equal(companionForXp(20).current.level, 2);
  assert.equal(companionForXp(2_000).progressPercent, 100);
  assert.equal(companionForXp(1_000_000).current.level, 12);
  for (const xp of [-1, 1.5, Number.NaN, 1_000_001]) assert.throws(() => companionForXp(xp), /XP/u);
});

test('Freischaltungen enthalten bei Stufensprung alle neuen Katalogeintraege', () => {
  assert.deepEqual(newlyUnlockedItems(19, 20).map((item) => item.id), ['scarf']);
  assert.deepEqual(newlyUnlockedItems(19, 100).map((item) => item.id), ['scarf', 'cloud', 'sunset']);
  assert.deepEqual(newlyUnlockedItems(2_000, 0), []);
  assert.equal(COMPANION_ITEMS.every((item) => item.level >= 1 && item.level <= 12), true);
  assert.equal(COMPANION_ITEMS.some((item) => item.level === 12), true);
  assert.equal(canEquipCompanionItem('color', 'sky', 0), true);
  assert.equal(canEquipCompanionItem('accessory', 'scarf', 19), false);
  assert.equal(canEquipCompanionItem('accessory', 'scarf', 20), true);
  assert.equal(canEquipCompanionItem('body', 'scarf', 1_000_000), false);
});

test('Jede Levelgrenze hat eine Belohnung und alle Slots sind am Start und am Ende nutzbar', () => {
  assert.equal(new Set(COMPANION_ITEMS.map((item) => item.id)).size, COMPANION_ITEMS.length);
  for (const entry of COMPANION_LEVELS.slice(1)) {
    assert.equal(companionForXp(entry.minimumXp - 1).current.level, entry.level - 1);
    assert.equal(companionForXp(entry.minimumXp).current.level, entry.level);
    assert.ok(newlyUnlockedItems(entry.minimumXp - 1, entry.minimumXp).length > 0);
  }
  for (const slot of ['body', 'color', 'accessory', 'scene']) {
    assert.ok(COMPANION_ITEMS.some((item) => item.slot === slot && canEquipCompanionItem(slot, item.id, 0)));
  }
  assert.ok(COMPANION_ITEMS.every((item) => canEquipCompanionItem(item.slot, item.id, 2_000)));
});

test('Ein fehlgeschlagenes Lernspeichern schaltet keinen Look frei; erfolgreicher Retry schon', async () => {
  const now = Date.parse('2026-10-21T12:00:00Z');
  const tenXp = answerQuestion(emptyProgress(), QUESTIONS[0], QUESTIONS[0].correctIndex, now).progress;
  let fail = true;
  const learning = new LearningProgressStore({
    load: async () => ({ progress: tenXp, sourceVersion: 2 }),
    save: async () => { if (fail) throw new Error('write failed'); },
  });
  await learning.load();
  assert.equal(await learning.answer(QUESTIONS[1], QUESTIONS[1].correctIndex, false, now), null);
  assert.equal(canEquipCompanionItem('accessory', 'scarf', learning.getSnapshot().progress.xp), false);
  assert.deepEqual(newlyUnlockedItems(tenXp.xp, learning.getSnapshot().progress.xp), []);
  fail = false;
  await learning.answer(QUESTIONS[1], QUESTIONS[1].correctIndex, false, now);
  assert.equal(learning.getSnapshot().progress.xp, 20);
  assert.equal(canEquipCompanionItem('accessory', 'scarf', learning.getSnapshot().progress.xp), true);
  assert.deepEqual(newlyUnlockedItems(tenXp.xp, learning.getSnapshot().progress.xp).map((item) => item.id), ['scarf']);
});

test('Aufloesung ersetzt unbekannte oder gesperrte Auswahl ohne die Eingabe zu mutieren', () => {
  const preferred = { name: 'Nova', body: 'pebble', color: 'gold', accessory: 'star-pin', scene: 'cosmos' };
  assert.deepEqual(resolveCompanionAppearance(preferred, 0), { ...DEFAULT_COMPANION, name: 'Nova' });
  assert.deepEqual(preferred, { name: 'Nova', body: 'pebble', color: 'gold', accessory: 'star-pin', scene: 'cosmos' });
  assert.deepEqual(resolveCompanionAppearance(preferred, 2_000), preferred);
  assert.deepEqual(resolveCompanionAppearance({ ...preferred, body: 'unknown' }, 2_000), {
    ...preferred, body: DEFAULT_COMPANION.body,
  });
});

test('Namen werden getrimmt und Steuer- sowie Bidi-Zeichen abgewiesen', () => {
  assert.equal(normalizeCompanionName('  Lumi Zwei  '), 'Lumi Zwei');
  assert.equal(normalizeCompanionName('x'.repeat(24)), 'x'.repeat(24));
  for (const name of ['', '   ', 'x'.repeat(25), 'Lu\nmi', 'Lumi\u202Eabc', 'Lumi\u2066abc']) {
    assert.throws(() => normalizeCompanionName(name), /Name/u);
  }
});

test('Codec ist strikt, begrenzt und liefert bei fehlendem Eintrag einen frischen validen Standard', () => {
  assert.deepEqual(decodeCompanion(null), DEFAULT_COMPANION);
  assert.notEqual(decodeCompanion(null), DEFAULT_COMPANION);
  assert.deepEqual(decodeCompanion(encodeCompanion(DEFAULT_COMPANION)), DEFAULT_COMPANION);
  for (const raw of [
    '', '{', '[]',
    JSON.stringify({ version: 2, appearance: DEFAULT_COMPANION }),
    JSON.stringify({ version: 1, appearance: DEFAULT_COMPANION, ignored: true }),
    JSON.stringify({ version: 1, appearance: { ...DEFAULT_COMPANION, body: 'cloud', extra: true } }),
    JSON.stringify({ version: 1, appearance: { ...DEFAULT_COMPANION, color: 'cloud' } }),
    JSON.stringify({ version: 1, appearance: { ...DEFAULT_COMPANION, name: 'Lumi\u202E' } }),
    'x'.repeat(MAX_COMPANION_LENGTH + 1),
  ]) assert.throws(() => decodeCompanion(raw), /ungueltig/u);
  assert.throws(() => encodeCompanion({ ...DEFAULT_COMPANION, scene: 'unknown' }), /gespeichert/u);
});

test('Repository nutzt nur den eigenen Schluessel und schreibt versionierte Daten', async () => {
  const values = new Map();
  const storage = {
    async getItem(key) { assert.equal(key, COMPANION_KEY); return values.get(key) ?? null; },
    async setItem(key, value) { assert.equal(key, COMPANION_KEY); values.set(key, value); },
  };
  const repository = createCompanionRepository(storage);
  assert.deepEqual(await repository.load(), DEFAULT_COMPANION);
  assert.equal(values.size, 0);
  const selected = { ...DEFAULT_COMPANION, name: 'Sami', color: 'sky' };
  await repository.save(selected);
  assert.equal(JSON.parse(values.get(COMPANION_KEY)).version, 1);
  assert.deepEqual(await repository.load(), selected);
});

test('Ladefehler blockiert Schreiben, bewahrt Rohdaten und erlaubt expliziten Retry', async () => {
  const original = '{"version":99,"appearance":{}}';
  let raw = original;
  let writes = 0;
  const repository = createCompanionRepository({
    async getItem() { return raw; },
    async setItem(_key, value) { writes += 1; raw = value; },
  });
  const store = new CompanionStore(repository);
  store.setLearningContext(100, true);
  assert.equal(await store.load(), false);
  assert.equal(store.getSnapshot().loadState, 'error');
  assert.equal(await store.equip('color', 'sunset'), false);
  assert.equal(await store.rename('Nova'), false);
  assert.equal(raw, original);
  assert.equal(writes, 0);

  raw = encodeCompanion({ ...DEFAULT_COMPANION, name: 'Nova', color: 'sunset' });
  assert.equal(await store.load(), true);
  assert.equal(store.getSnapshot().loadState, 'ready');
  assert.equal(store.getSnapshot().appearance.name, 'Nova');
});

test('Store bestaetigt Aenderungen erst nach erfolgreichem Schreiben und sperrt Doppelklicks', async () => {
  let release;
  let fail = false;
  let writes = 0;
  const pending = new Promise((resolve) => { release = resolve; });
  const repository = {
    async load() { return { ...DEFAULT_COMPANION }; },
    async save() { writes += 1; await pending; if (fail) throw new Error('disk full'); },
  };
  const store = new CompanionStore(repository);
  store.setLearningContext(100, true);
  await store.load();
  const first = store.equip('color', 'sunset');
  assert.equal(store.getSnapshot().saving, true);
  assert.equal(store.getSnapshot().appearance.color, 'sage');
  assert.equal(await store.equip('color', 'sky'), false);
  assert.equal(await store.rename('Nova'), false);
  assert.equal(writes, 1);
  release();
  assert.equal(await first, true);
  assert.equal(store.getSnapshot().appearance.color, 'sunset');

  fail = true;
  assert.equal(await store.rename('Nova'), false);
  assert.equal(store.getSnapshot().appearance.name, 'Lumi');
  assert.match(store.getSnapshot().error, /erneut versuchen/u);
});

test('Store blockiert ohne bestaetigten Lernstand und zeigt nach XP-Senkung keine gesperrte Praeferenz', async () => {
  const preferred = { name: 'Nova', body: 'pebble', color: 'gold', accessory: 'star-pin', scene: 'cosmos' };
  let writes = 0;
  const store = new CompanionStore({
    async load() { return preferred; },
    async save() { writes += 1; },
  });
  store.setLearningContext(2_000, false);
  await store.load();
  assert.deepEqual(store.getSnapshot().appearance, preferred);
  assert.equal(await store.rename('Lumi Zwei'), false);
  assert.equal(writes, 0);

  store.setLearningContext(0, true);
  assert.deepEqual(store.getSnapshot().appearance, { ...DEFAULT_COMPANION, name: 'Nova' });
  assert.equal(await store.equip('body', 'pebble'), false);
  assert.equal(await store.equip('color', 'sky'), true);
  assert.equal(writes, 1);

  store.setLearningContext(2_000, true);
  assert.deepEqual(store.getSnapshot().appearance, { ...preferred, color: 'sky' });
});
