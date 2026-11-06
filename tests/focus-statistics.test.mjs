import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultSettings } from '../src/core/defaults.ts';
import { startFocus } from '../src/engines/focus/focusEngine.ts';
import {
  emptyFocusStatistics,
  recordFocusOutcome,
  summarizeFocusActivity,
} from '../src/engines/focus/focusStatistics.ts';
import {
  decodeFocusStatistics,
  encodeFocusStatistics,
} from '../src/data/focusStatisticsRepository.ts';

const start = Date.parse('2026-10-18T10:00:00Z');

test('Abschluss, vorzeitiges Ende und Pause bleiben getrennte Aktivitaeten', () => {
  const completed = startFocus({ ...createDefaultSettings(), focusMinutes: 15 }, start);
  const ended = startFocus({ ...createDefaultSettings(), focusMinutes: 15 }, start + 60 * 60_000);
  const paused = startFocus({ ...createDefaultSettings(), focusMinutes: 15 }, start + 2 * 60 * 60_000);
  let statistics = recordFocusOutcome(emptyFocusStatistics(), completed, 'completed', completed.endsAt);
  statistics = recordFocusOutcome(statistics, ended, 'ended-early', ended.startedAt + 90_000);
  statistics = recordFocusOutcome(statistics, paused, 'paused', paused.startedAt + 30_000);

  assert.deepEqual(summarizeFocusActivity(statistics, paused.endsAt, 1), {
    day: '2026-10-18', completedSessions: 1, endedEarlySessions: 1, pausedSessions: 1,
    focusedSeconds: 15 * 60 + 90 + 30,
  });
});

test('Aktivitaet wird dem Schweizer Abschlusstag zugeordnet', () => {
  const session = {
    id: 'focus-midnight-0000001',
    startedAt: Date.parse('2026-06-30T21:55:00Z'),
    endsAt: Date.parse('2026-06-30T22:05:00Z'),
    pausedAt: null,
    pausedDurationMs: 0,
    apps: ['instagram'],
  };
  const statistics = recordFocusOutcome(emptyFocusStatistics(), session, 'completed', session.endsAt);
  assert.equal(statistics.days[0].day, '2026-07-01');
  assert.equal(summarizeFocusActivity(statistics, session.endsAt, 1).focusedSeconds, 600);
});

test('Nur die neuesten 30 Schweizer Tagessummen bleiben erhalten', () => {
  let statistics = emptyFocusStatistics();
  for (let day = 1; day <= 31; day += 1) {
    const startedAt = Date.parse(`2026-01-${String(day).padStart(2, '0')}T12:00:00Z`);
    const session = {
      id: `focus-retention-${String(day).padStart(2, '0')}`,
      startedAt, endsAt: startedAt + 60_000, pausedAt: null, pausedDurationMs: 0,
      apps: ['instagram'],
    };
    statistics = recordFocusOutcome(statistics, session, 'completed', session.endsAt);
  }
  assert.equal(statistics.days.length, 30);
  assert.equal(statistics.days[0].day, '2026-01-02');
  assert.equal(statistics.days.at(-1).day, '2026-01-31');
});

test('Unmoegliche Ergebnissemantik und Statistikfenster werden abgelehnt', () => {
  const session = startFocus(createDefaultSettings(), start);
  assert.throws(() => recordFocusOutcome(emptyFocusStatistics(), session, 'completed', start + 1));
  assert.throws(() => recordFocusOutcome(emptyFocusStatistics(), session, 'paused', session.endsAt));
  assert.throws(() => recordFocusOutcome(emptyFocusStatistics(), session, 'ended-early', start - 1));
  assert.throws(() => recordFocusOutcome(emptyFocusStatistics(), session, 'unknown', start + 1));
  assert.throws(() => summarizeFocusActivity(emptyFocusStatistics(), start, 0));
  assert.throws(() => summarizeFocusActivity(emptyFocusStatistics(), start, 31));
});

test('Codec speichert nur validierte Tagessummen ohne Sitzungsdetails', () => {
  const session = startFocus(createDefaultSettings(), start);
  const statistics = recordFocusOutcome(emptyFocusStatistics(), session, 'completed', session.endsAt);
  const encoded = encodeFocusStatistics(statistics);
  assert.deepEqual(decodeFocusStatistics(encoded), statistics);
  assert.equal(encoded.includes('instagram'), false);
  assert.equal(encoded.includes(String(session.startedAt)), false);
  assert.equal(decodeFocusStatistics('{"version":1,"days":[{"day":"2026-99-99"}]}'), null);
  assert.equal(decodeFocusStatistics('{"version":1,"days":[]}'.repeat(2000)), null);
  assert.equal(decodeFocusStatistics(JSON.stringify({ version: 2, days: [] })), null);
});

test('Codec lehnt doppelte Tage und negative Zaehler ab', () => {
  const day = { day: '2026-10-18', completedSessions: 1, endedEarlySessions: 0, pausedSessions: 0, focusedSeconds: 900 };
  assert.equal(decodeFocusStatistics(JSON.stringify({ version: 1, days: [day, day] })), null);
  assert.equal(decodeFocusStatistics(JSON.stringify({ version: 1, days: [{ ...day, pausedSessions: -1 }] })), null);
  assert.throws(() => encodeFocusStatistics({ days: [day, day] }));
});
