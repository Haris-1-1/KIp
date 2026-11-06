import { SWISS_MARKET } from '../config/market.ts';

export const SWISS_DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/u;

export function swissDay(now: number): string {
  if (!Number.isFinite(now)) throw new Error('Ungueltiger Zeitpunkt.');
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SWISS_MARKET.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  const year = get('year');
  const month = get('month');
  const day = get('day');
  if (!year || !month || !day) throw new Error('Schweizer Kalendertag konnte nicht bestimmt werden.');
  return `${year}-${month}-${day}`;
}

export function isSwissDay(day: string): boolean {
  if (!SWISS_DAY_PATTERN.test(day)) return false;
  const midday = Date.parse(`${day}T12:00:00Z`);
  return Number.isFinite(midday) && swissDay(midday) === day;
}

export function swissDayIndex(day: string): number {
  if (!isSwissDay(day)) throw new Error('Ungueltiger Schweizer Kalendertag.');
  const [year, month, date] = day.split('-').map(Number);
  return Math.floor(Date.UTC(year!, month! - 1, date!) / 86_400_000);
}
