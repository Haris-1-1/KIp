import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarDayLabel } from '../src/ui/format.ts';

test('Tageslabel verwendet Schweizer Mitternacht statt Browserdatum oder 24-Stunden-Abstand', () => {
  const beforeMidnight = Date.parse('2026-10-21T21:59:00Z');
  assert.equal(calendarDayLabel(Date.parse('2026-10-21T21:59:59Z'), beforeMidnight), 'Heute');
  assert.equal(calendarDayLabel(Date.parse('2026-10-21T22:01:00Z'), beforeMidnight), 'Morgen');
  assert.equal(calendarDayLabel(Date.parse('2026-10-21T22:01:00Z'), Date.parse('2026-10-21T22:00:00Z')), 'Heute');
});

test('Tageslabel bleibt über beide Zeitumstellungen und den Jahreswechsel korrekt', () => {
  for (const [now, next] of [
    ['2026-03-28T23:30:00Z', '2026-03-29T22:30:00Z'],
    ['2026-10-24T22:30:00Z', '2026-10-25T23:30:00Z'],
    ['2026-12-31T22:59:00Z', '2026-12-31T23:01:00Z'],
  ]) assert.equal(calendarDayLabel(Date.parse(next), Date.parse(now)), 'Morgen');
  assert.match(calendarDayLabel(Date.parse('2026-10-25T12:00:00Z'), Date.parse('2026-10-21T12:00:00Z')), /25.*Oktober/);
});
