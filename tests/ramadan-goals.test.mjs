import test from 'node:test';
import assert from 'node:assert/strict';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  emptyRamadanGoals,
  getRamadanDayGoals,
  pruneRamadanGoals,
  setRamadanDayGoals,
  toggleRamadanGoal,
} from '../src/engines/ramadan/goals.ts';
import {
  decodeRamadanGoals,
  encodeRamadanGoals,
  loadRamadanGoals,
} from '../src/data/ramadanGoalsRepository.ts';

test('Repository-Retry liest nach einem vorübergehenden Fehler weiter und schreibt nie beim Laden', async () => {
  const storage = AsyncStorage;
  const previousGetItem = storage.getItem;
  const previousSetItem = storage.setItem;
  const previousRemoveItem = storage.removeItem;
  const state = setRamadanDayGoals(emptyRamadanGoals(), '2026-03-01', ['hydrate']);
  const raw = encodeRamadanGoals(state);
  let reads = 0;
  let writes = 0;
  let removes = 0;
  try {
    storage.getItem = async (key) => {
      assert.equal(key, 'ummah-os.ramadan-goals.v1');
      reads += 1;
      if (reads === 1) throw new Error('temporary read failure');
      return raw;
    };
    storage.setItem = async () => { writes += 1; };
    storage.removeItem = async () => { removes += 1; };

    await assert.rejects(loadRamadanGoals(), /temporary read failure/);
    assert.deepEqual(await loadRamadanGoals(), state);
    assert.equal(writes, 0);
    assert.equal(removes, 0);
  } finally {
    storage.getItem = previousGetItem;
    storage.setItem = previousSetItem;
    storage.removeItem = previousRemoveItem;
  }
});

test('Repository-Retry lässt beschädigte Daten unverändert und verlangt einen neuen expliziten Leseversuch', async () => {
  const storage = AsyncStorage;
  const previousGetItem = storage.getItem;
  const previousSetItem = storage.setItem;
  const previousRemoveItem = storage.removeItem;
  const corrupt = '{"version":1,"state":{"days":[';
  let reads = 0;
  let writes = 0;
  let removes = 0;
  try {
    storage.getItem = async () => { reads += 1; return corrupt; };
    storage.setItem = async () => { writes += 1; };
    storage.removeItem = async () => { removes += 1; };

    await assert.rejects(loadRamadanGoals(), /Gespeicherte Ramadan-Tagesziele sind ungueltig/);
    await assert.rejects(loadRamadanGoals(), /Gespeicherte Ramadan-Tagesziele sind ungueltig/);
    assert.equal(reads, 2);
    assert.equal(writes, 0);
    assert.equal(removes, 0);
  } finally {
    storage.getItem = previousGetItem;
    storage.setItem = previousSetItem;
    storage.removeItem = previousRemoveItem;
  }
});

test('Tagesziele werden lokal pro ISO-Datum gesetzt und umgeschaltet', () => {
  let state = setRamadanDayGoals(emptyRamadanGoals(), '2026-03-01', ['plan-day', 'hydrate'], 'Familie anrufen');
  assert.deepEqual(getRamadanDayGoals(state, '2026-03-01'), {
    localDate: '2026-03-01',
    goals: [
      { kind: 'preset', presetId: 'plan-day', completed: false },
      { kind: 'preset', presetId: 'hydrate', completed: false },
      { kind: 'custom', text: 'Familie anrufen', completed: false },
    ],
  });
  state = toggleRamadanGoal(state, '2026-03-01', 'hydrate');
  state = toggleRamadanGoal(state, '2026-03-01', 'custom');
  assert.equal(state.days[0].goals[1].completed, true);
  assert.equal(state.days[0].goals[2].completed, true);
  assert.equal(toggleRamadanGoal(state, '2026-03-01', 'hydrate').days[0].goals[1].completed, false);
});

test('Aktualisierte Auswahl bewahrt nur den Status identischer Ziele', () => {
  let state = setRamadanDayGoals(emptyRamadanGoals(), '2026-03-01', ['hydrate', 'connect'], 'Notizen ordnen');
  state = toggleRamadanGoal(state, '2026-03-01', 'hydrate');
  state = toggleRamadanGoal(state, '2026-03-01', 'custom');
  const same = setRamadanDayGoals(state, '2026-03-01', ['hydrate', 'screen-free'], 'Notizen ordnen');
  assert.deepEqual(same.days[0].goals.map((goal) => goal.completed), [true, false, true]);
  const changed = setRamadanDayGoals(same, '2026-03-01', ['hydrate'], 'Spaziergang planen');
  assert.deepEqual(changed.days[0].goals.map((goal) => goal.completed), [true, false]);
});

test('Leere Auswahl entfernt den Tag und unbekannte Ziele werden abgelehnt', () => {
  const state = setRamadanDayGoals(emptyRamadanGoals(), '2026-03-01', ['rest-break']);
  assert.deepEqual(setRamadanDayGoals(state, '2026-03-01', []).days, []);
  assert.throws(() => toggleRamadanGoal(state, '2026-03-01', 'custom'));
  assert.throws(() => toggleRamadanGoal(state, '2026-03-02', 'rest-break'));
  assert.throws(() => setRamadanDayGoals(state, '2026-03-01', ['hydrate', 'hydrate']));
  assert.throws(() => setRamadanDayGoals(state, '2026-03-01', ['unknown']));
});

test('Datum und benutzerdefinierter Kurztext werden streng validiert', () => {
  for (const day of ['2026-02-29', '2026-13-01', '1999-12-31', '2100-01-01', '01.03.2026']) {
    assert.throws(() => setRamadanDayGoals(emptyRamadanGoals(), day, ['hydrate']), day);
  }
  for (const text of [' zu viel Rand ', 'Zeile\nZwei', '\u202everdeckt', 'x'.repeat(81), 'e\u0301']) {
    assert.throws(() => setRamadanDayGoals(emptyRamadanGoals(), '2026-03-01', [], text), text);
  }
  assert.equal(setRamadanDayGoals(emptyRamadanGoals(), '2000-02-29', [], 'Kurz und klar').days.length, 1);
  assert.equal(setRamadanDayGoals(emptyRamadanGoals(), '2099-12-31', ['connect']).days.length, 1);
});

test('Pruning behaelt ohne Zeitpunkte nur die neuesten 30 Kalendertage', () => {
  const days = Array.from({ length: 31 }, (_, index) => ({
    localDate: `2026-01-${String(index + 1).padStart(2, '0')}`,
    goals: [{ kind: 'preset', presetId: 'plan-day', completed: false }],
  }));
  const pruned = pruneRamadanGoals({ days });
  assert.equal(pruned.days.length, 30);
  assert.equal(pruned.days[0].localDate, '2026-01-02');
  assert.equal(pruned.days.at(-1).localDate, '2026-01-31');
  assert.equal(JSON.stringify(pruned).includes('At'), false);
});

test('Versionierter Codec roundtrippt nur das kanonische datensparsame Schema', () => {
  const state = toggleRamadanGoal(
    setRamadanDayGoals(emptyRamadanGoals(), '2026-03-01', ['screen-free'], 'Buch bereitlegen'),
    '2026-03-01',
    'screen-free',
  );
  const encoded = encodeRamadanGoals(state);
  assert.deepEqual(decodeRamadanGoals(encoded), state);
  assert.deepEqual(Object.keys(JSON.parse(encoded)), ['version', 'state']);
  assert.equal(/timestamp|created|updated|history|analytics/i.test(encoded), false);
  assert.equal(decodeRamadanGoals(null), null);
});

test('Codec lehnt unbekannte, korrupte, uebergrosse und mehrdeutige Daten ab', () => {
  const validDay = {
    localDate: '2026-03-01',
    goals: [{ kind: 'preset', presetId: 'hydrate', completed: false }],
  };
  const invalid = [
    '',
    '{',
    JSON.stringify({ version: 2, state: { days: [] } }),
    JSON.stringify({ version: 1, state: { days: [] }, extra: true }),
    JSON.stringify({ version: 1, state: { days: [], extra: true } }),
    JSON.stringify({ version: 1, state: { days: [{ ...validDay, extra: true }] } }),
    JSON.stringify({ version: 1, state: { days: [validDay, validDay] } }),
    JSON.stringify({ version: 1, state: { days: [{ ...validDay, goals: [
      ...validDay.goals, ...validDay.goals,
    ] }] } }),
    JSON.stringify({ version: 1, state: { days: [{ ...validDay, goals: [{
      ...validDay.goals[0], completed: false, extra: true,
    }] }] } }),
    'x'.repeat(16_385),
  ];
  for (const raw of invalid) assert.throws(() => decodeRamadanGoals(raw));
  assert.throws(() => encodeRamadanGoals({ days: [validDay, validDay] }));
});
