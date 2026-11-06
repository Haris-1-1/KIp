import { findSwissCity } from '../../config/swissCities.ts';
import type { PrayerCalculationMethodId, PrayerTime } from '../../core/types.ts';
import { addCalendarDays, calculateSwissPrayerTimes, findPrayerCalculationMethod, zurichLocalDate } from './swissPrayerTimes.ts';
import type { PrayerCalculationMethod } from './swissPrayerTimes.ts';

export interface PrayerTimeProvider {
  readonly kind: 'calculated';
  readonly city: string;
  readonly method: PrayerCalculationMethod;
  getTimes(date: Date): PrayerTime[];
}

export function createSwissPrayerProvider(cityName: string, methodId: PrayerCalculationMethodId = 'mwl'): PrayerTimeProvider {
  const city = findSwissCity(cityName);
  if (!city) throw new Error(`Nicht unterstuetzte Schweizer Stadt: ${cityName}`);
  const method = findPrayerCalculationMethod(methodId);
  return {
    kind: 'calculated',
    city: cityName,
    method,
    getTimes(date) {
      return calculateSwissPrayerTimes(zurichLocalDate(date), city, method);
    },
  };
}

export function getNextPrayer(provider: PrayerTimeProvider, now: number): PrayerTime {
  if (!Number.isFinite(now)) throw new Error('Ungueltiger Zeitpunkt.');
  const localDate = zurichLocalDate(new Date(now));
  const city = findSwissCity(provider.city);
  if (!city) throw new Error('Der Gebetszeiten-Provider hat keine gueltige Stadt.');
  const next = calculateSwissPrayerTimes(localDate, city, provider.method).find((prayer) => prayer.at > now);
  if (next) return next;
  const first = calculateSwissPrayerTimes(addCalendarDays(localDate, 1), city, provider.method)[0];
  if (!first) throw new Error('Der Gebetszeiten-Provider liefert keine Zeiten.');
  return first;
}

export function getPrayerTimesForDays(
  provider: PrayerTimeProvider,
  from: Date,
  dayCount: number,
): PrayerTime[] {
  if (!Number.isInteger(dayCount) || dayCount < 1 || dayCount > 31) {
    throw new Error('Ungueltige Anzahl Planungstage.');
  }
  const city = findSwissCity(provider.city);
  if (!city) throw new Error(`Nicht unterstuetzte Schweizer Stadt: ${provider.city}`);
  const firstDate = zurichLocalDate(from);
  return Array.from({ length: dayCount }, (_, offset) => (
    calculateSwissPrayerTimes(addCalendarDays(firstDate, offset), city, provider.method)
  )).flat();
}
