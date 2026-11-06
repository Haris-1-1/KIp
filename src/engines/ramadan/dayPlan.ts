import type { PrayerCalculationMethodId } from '../../core/types.ts';
import type { RamadanDayPlan } from '../../features/ramadan/types.ts';
import { createSwissPrayerProvider } from '../prayer/swissPrayerProvider.ts';

const MIN_SUPPORTED_YEAR = 2000;
const MAX_SUPPORTED_YEAR = 2099;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function createRamadanDayPlan(
  day: string,
  city: string,
  methodId: PrayerCalculationMethodId,
): RamadanDayPlan {
  const date = parseSupportedIsoDate(day);
  const provider = createSwissPrayerProvider(city, methodId);
  const prayerTimes = provider.getTimes(new Date(Date.UTC(date.year, date.month - 1, date.day, 12)));
  const fajr = prayerTimes.find((prayer) => prayer.id === 'fajr');
  const maghrib = prayerTimes.find((prayer) => prayer.id === 'maghrib');

  if (!fajr || !maghrib || maghrib.at <= fajr.at) {
    throw new Error('Fastenzeit konnte nicht aus den Gebetszeiten bestimmt werden.');
  }

  return {
    localDate: day,
    fastingStartAt: fajr.at,
    iftarAt: maghrib.at,
    durationMinutes: (maghrib.at - fajr.at) / 60_000,
  };
}

export function shiftRamadanDay(day: string, offset: number): string {
  const date = parseSupportedIsoDate(day);
  if (!Number.isInteger(offset) || offset < -31 || offset > 31) {
    throw new Error('Ungueltige Verschiebung des Ramadan-Tages.');
  }

  const shifted = new Date(Date.UTC(date.year, date.month - 1, date.day + offset));
  const shiftedDay = formatIsoDate(shifted);
  parseSupportedIsoDate(shiftedDay);
  return shiftedDay;
}

function parseSupportedIsoDate(value: string): { year: number; month: number; day: number } {
  const match = ISO_DATE_PATTERN.exec(value);
  if (!match) throw new Error('Ungueltiges ISO-Kalenderdatum.');

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < MIN_SUPPORTED_YEAR || year > MAX_SUPPORTED_YEAR) {
    throw new Error(`Kalenderdatum ausserhalb des unterstuetzten Bereichs ${MIN_SUPPORTED_YEAR}-${MAX_SUPPORTED_YEAR}.`);
  }

  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() + 1 !== month || check.getUTCDate() !== day) {
    throw new Error('Ungueltiges ISO-Kalenderdatum.');
  }
  return { year, month, day };
}

function formatIsoDate(date: Date): string {
  return `${date.getUTCFullYear().toString().padStart(4, '0')}-${(date.getUTCMonth() + 1)
    .toString().padStart(2, '0')}-${date.getUTCDate().toString().padStart(2, '0')}`;
}
