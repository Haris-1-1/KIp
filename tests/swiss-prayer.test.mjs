import test from 'node:test';
import assert from 'node:assert/strict';
import { SWISS_CITIES } from '../src/config/swissCities.ts';
import { PRAYERS } from '../src/core/types.ts';
import { createSwissPrayerProvider, getNextPrayer, getPrayerTimesForDays } from '../src/engines/prayer/swissPrayerProvider.ts';
import { createDefaultPrayerNotifications } from '../src/core/defaults.ts';
import { buildPrayerNotificationPlan } from '../src/engines/prayer/prayerNotificationPlan.ts';
import { calculateSwissPrayerTimes, findPrayerCalculationMethod, PRAYER_CALCULATION_METHODS, zurichLocalDate } from '../src/engines/prayer/swissPrayerTimes.ts';

const zurich = SWISS_CITIES.find((city) => city.name === 'Zürich');
const localClock = new Intl.DateTimeFormat('de-CH', {
  timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

test('MWL-Berechnung liefert fuer alle Schweizer Staedte fuenf geordnete Zeiten', () => {
  for (const city of SWISS_CITIES) {
    for (const date of [{ year: 2026, month: 1, day: 15 }, { year: 2026, month: 6, day: 21 }]) {
      const times = calculateSwissPrayerTimes(date, city);
      assert.deepEqual(times.map((time) => time.id), PRAYERS);
      assert.ok(times.every((time, index) => index === 0 || time.at > times[index - 1].at));
    }
  }
});

test('alle dokumentierten reinen Winkelmethoden liefern geordnete Schweizer Zeiten', () => {
  assert.deepEqual(PRAYER_CALCULATION_METHODS.map((method) => method.id), ['mwl', 'egyptian', 'karachi', 'isna']);
  for (const method of PRAYER_CALCULATION_METHODS) {
    for (const date of [{ year: 2026, month: 1, day: 15 }, { year: 2026, month: 6, day: 21 }]) {
      const times = calculateSwissPrayerTimes(date, zurich, method);
      assert.deepEqual(times.map((time) => time.id), PRAYERS);
      assert.ok(times.every((time, index) => index === 0 || time.at > times[index - 1].at));
    }
  }
  const mwl = calculateSwissPrayerTimes({ year: 2026, month: 1, day: 15 }, zurich, findPrayerCalculationMethod('mwl'));
  const isna = calculateSwissPrayerTimes({ year: 2026, month: 1, day: 15 }, zurich, findPrayerCalculationMethod('isna'));
  assert.ok(isna[0].at > mwl[0].at);
  assert.ok(isna[4].at < mwl[4].at);
});

test('Provider verwendet die ausgewaehlte Methode auch fuer das naechste Gebet', () => {
  const provider = createSwissPrayerProvider('Zürich', 'isna');
  const times = provider.getTimes(new Date('2026-01-15T10:00:00Z'));
  assert.equal(provider.method.id, 'isna');
  assert.equal(getNextPrayer(provider, times[0].at - 1).at, times[0].at);
  assert.throws(() => createSwissPrayerProvider('Zürich', 'unknown'));
});

test('nicht dokumentierte oder manipulierte Methoden werden abgelehnt', () => {
  const mwl = findPrayerCalculationMethod('mwl');
  assert.throws(() => findPrayerCalculationMethod('unknown'));
  assert.throws(() => calculateSwissPrayerTimes(
    { year: 2026, month: 1, day: 15 }, zurich, { ...mwl, fajrAngle: 0 },
  ));
  assert.throws(() => calculateSwissPrayerTimes(
    { year: 2026, month: 1, day: 15 }, zurich, { ...mwl, ishaAngle: 16 },
  ));
});

test('Zuerich-Sommer- und Winterreferenz sind minutenstabil', () => {
  assert.ok(zurich);
  const winter = calculateSwissPrayerTimes({ year: 2026, month: 1, day: 15 }, zurich);
  const summer = calculateSwissPrayerTimes({ year: 2026, month: 6, day: 21 }, zurich);
  // Unabhaengig am 09.10.2026 gegen Aladhan method=3/school=0 gegengeprueft;
  // NOAA- und PrayTimes-Algorithmen koennen rundungsbedingt bis zu 2 Minuten abweichen.
  assertTimesNear(winter, ['06:19', '12:35', '14:41', '17:02', '18:46'], 2);
  assertTimesNear(summer, ['03:04', '13:28', '17:42', '21:26', '23:43'], 2);
});

function assertTimesNear(times, expectedClocks, toleranceMinutes) {
  const minutes = (clock) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));
  times.forEach((time, index) => {
    const actual = minutes(localClock.format(time.at));
    const expected = minutes(expectedClocks[index]);
    const wrappedDifference = Math.min(Math.abs(actual - expected), 1_440 - Math.abs(actual - expected));
    assert.ok(wrappedDifference <= toleranceMinutes,
      `${time.id}: ${localClock.format(time.at)} weicht von ${expectedClocks[index]} ab`);
  });
}

test('Europe/Zurich wechselt am DST-Wochenende, nicht die Geraetezeitzone', () => {
  assert.deepEqual(zurichLocalDate(new Date('2026-03-28T23:30:00Z')), { year: 2026, month: 3, day: 29 });
  const before = calculateSwissPrayerTimes({ year: 2026, month: 3, day: 28 }, zurich);
  const after = calculateSwissPrayerTimes({ year: 2026, month: 3, day: 29 }, zurich);
  const dhuhrShift = Number(localClock.format(after[1].at).slice(0, 2)) * 60
    + Number(localClock.format(after[1].at).slice(3))
    - Number(localClock.format(before[1].at).slice(0, 2)) * 60
    - Number(localClock.format(before[1].at).slice(3));
  assert.ok(dhuhrShift >= 59 && dhuhrShift <= 61);
});

test('Naechstes Gebet respektiert exakte Grenze und Schweizer Tageswechsel', () => {
  const provider = createSwissPrayerProvider('Zürich');
  const times = provider.getTimes(new Date('2026-10-09T10:00:00Z'));
  assert.equal(provider.kind, 'calculated');
  assert.equal(getNextPrayer(provider, times[0].at - 1).id, 'fajr');
  assert.equal(getNextPrayer(provider, times[0].at).id, 'dhuhr');
  const next = getNextPrayer(provider, times[4].at);
  assert.equal(next.id, 'fajr');
  assert.ok(next.at > times[4].at);
  assert.deepEqual(zurichLocalDate(new Date(next.at)), { year: 2026, month: 10, day: 10 });
});

test('Ungueltige Datums- und Koordinatengrenzen werden abgelehnt', () => {
  assert.throws(() => calculateSwissPrayerTimes({ year: 2026, month: 2, day: 30 }, zurich));
  assert.throws(() => calculateSwissPrayerTimes({ year: 2026, month: 1, day: 1 }, { name: 'X', latitude: 91, longitude: 0 }));
});

test('Anzeige, naechstes Gebet und Planung teilen Zeiten an beiden Sommerzeitwechseln', () => {
  for (const date of ['2026-03-28T22:30:00Z', '2026-10-24T22:30:00Z']) {
    for (const [city, method] of [['Zürich', 'mwl'], ['Bern', 'isna']]) {
      const provider = createSwissPrayerProvider(city, method);
      const now = Date.parse(date);
      const today = provider.getTimes(new Date(now));
      const planning = getPrayerTimesForDays(provider, new Date(now), 2);
      assert.deepEqual(planning.slice(0, 5), today);
      const next = getNextPrayer(provider, now);
      assert.ok(planning.some((prayer) => prayer.id === next.id && prayer.at === next.at));
      const preferences = createDefaultPrayerNotifications();
      for (const id of PRAYERS) preferences[id].atPrayerTime = true;
      const plan = buildPrayerNotificationPlan(planning, preferences, now);
      assert.ok(plan.some((item) => item.kind === 'prayer-time' && item.prayerId === next.id && item.prayerAt === next.at));
    }
  }
});
