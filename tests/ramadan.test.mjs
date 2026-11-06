import test from 'node:test';
import assert from 'node:assert/strict';
import { createRamadanDayPlan, shiftRamadanDay } from '../src/engines/ramadan/dayPlan.ts';
import { createSwissPrayerProvider } from '../src/engines/prayer/swissPrayerProvider.ts';

const localClock = new Intl.DateTimeFormat('de-CH', {
  timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

test('Ramadan-Tagesplan uebernimmt Fajr und Maghrib aus dem Schweizer Provider', () => {
  const day = '2026-03-15';
  const plan = createRamadanDayPlan(day, 'Bern', 'mwl');
  const times = createSwissPrayerProvider('Bern', 'mwl').getTimes(new Date(`${day}T12:00:00Z`));
  const fajr = times.find((prayer) => prayer.id === 'fajr');
  const maghrib = times.find((prayer) => prayer.id === 'maghrib');

  assert.equal(plan.localDate, day);
  assert.equal(plan.fastingStartAt, fajr.at);
  assert.equal(plan.iftarAt, maghrib.at);
  assert.equal(plan.durationMinutes, (maghrib.at - fajr.at) / 60_000);
  assert.ok(Number.isInteger(plan.durationMinutes));
  assert.ok(plan.durationMinutes > 0);
});

test('Berechnungsmethoden veraendern den Fastenbeginn nachvollziehbar', () => {
  const mwl = createRamadanDayPlan('2026-03-15', 'Basel', 'mwl');
  const isna = createRamadanDayPlan('2026-03-15', 'Basel', 'isna');
  assert.ok(isna.fastingStartAt > mwl.fastingStartAt);
  assert.equal(isna.iftarAt, mwl.iftarAt);
  assert.ok(isna.durationMinutes < mwl.durationMinutes);
});

test('Tagesverschiebung bleibt ueber Monats-, Jahres- und Schaltjahresgrenzen korrekt', () => {
  assert.equal(shiftRamadanDay('2028-02-28', 1), '2028-02-29');
  assert.equal(shiftRamadanDay('2028-03-01', -1), '2028-02-29');
  assert.equal(shiftRamadanDay('2026-12-31', 1), '2027-01-01');
  assert.equal(shiftRamadanDay('2026-01-15', 0), '2026-01-15');
});

test('Sommerzeitwechsel veraendert lokale Uhrzeiten, nicht das angeforderte Datum', () => {
  const before = createRamadanDayPlan('2026-03-28', 'Basel', 'mwl');
  const after = createRamadanDayPlan('2026-03-29', 'Basel', 'mwl');
  assert.equal(before.localDate, '2026-03-28');
  assert.equal(after.localDate, '2026-03-29');

  const localMinutes = (timestamp) => {
    const clock = localClock.format(timestamp);
    return Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
  };
  const shift = localMinutes(after.iftarAt) - localMinutes(before.iftarAt);
  assert.ok(shift >= 60 && shift <= 65, `Unerwartete lokale DST-Verschiebung: ${shift} Minuten`);
  const autumnBefore = createRamadanDayPlan('2026-10-24', 'Basel', 'mwl');
  const autumnAfter = createRamadanDayPlan(shiftRamadanDay('2026-10-24', 1), 'Basel', 'mwl');
  assert.equal(autumnAfter.localDate, '2026-10-25');
  const autumnShift = localMinutes(autumnAfter.iftarAt) - localMinutes(autumnBefore.iftarAt);
  assert.ok(autumnShift >= -65 && autumnShift <= -60);
  assert.equal(autumnAfter.durationMinutes, (autumnAfter.iftarAt - autumnAfter.fastingStartAt) / 60_000);
});

test('ungueltige oder nicht unterstuetzte Eingaben werden abgelehnt', () => {
  for (const day of ['2000-01-01', '2000-02-29', '2099-12-31']) {
    assert.equal(createRamadanDayPlan(day, 'Bern', 'mwl').localDate, day);
  }
  for (const day of ['2026-02-29', '2026-02-30', '2026-13-01', '2026-1-01', '01.03.2026', '', '1999-12-31', '2100-01-01']) {
    assert.throws(() => createRamadanDayPlan(day, 'Bern', 'mwl'), day);
    assert.throws(() => shiftRamadanDay(day, 0), day);
  }
  assert.throws(() => createRamadanDayPlan('2026-03-15', 'Nicht vorhanden', 'mwl'));
  assert.throws(() => createRamadanDayPlan('2026-03-15', 'Bern', 'unknown'));
  for (const offset of [-32, 32, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.throws(() => shiftRamadanDay('2026-03-15', offset), String(offset));
  }
  assert.throws(() => shiftRamadanDay('2000-01-01', -1));
  assert.throws(() => shiftRamadanDay('2099-12-31', 1));
});
