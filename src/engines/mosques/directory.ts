import type { ContentSource } from '../../core/contentSource.ts';
import type { Mosque } from '../../features/mosques/types.ts';

export const SWISS_CANTON_CODES = [
  'AG', 'AI', 'AR', 'BE', 'BL', 'BS', 'FR', 'GE', 'GL', 'GR', 'JU', 'LU', 'NE',
  'NW', 'OW', 'SG', 'SH', 'SO', 'SZ', 'TG', 'TI', 'UR', 'VD', 'VS', 'ZG', 'ZH',
] as const;

const cantonCodes = new Set<string>(SWISS_CANTON_CODES);
const sourceStatuses = new Set(['draft', 'reviewed', 'expired']);
const dayPattern = /^(\d{4})-(\d{2})-(\d{2})$/;
const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const controlCharacters = /[\u0000-\u001f\u007f-\u009f]/u;
const zurichDayFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short',
});

type JumuahStatus = {
  status: 'current' | 'unknown' | 'expired' | 'unreviewed' | 'upcoming';
  times: string[];
};

function isBoundedText(value: unknown, maximumLength: number): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= maximumLength
    && value.trim() === value
    && !controlCharacters.test(value);
}

function isCalendarDay(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = dayPattern.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
}

function isPublicHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string'
    || value.length === 0
    || value.length > 2048
    || /[\s\u0000-\u001f\u007f-\u009f]/u.test(value)) return false;
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || (url.port && url.port !== '443')) return false;
    const hostname = url.hostname.toLowerCase().replace(/^\[|\]$/gu, '').replace(/\.$/u, '');
    if (!hostname || ['.localhost', '.local', '.internal', '.lan', '.home']
      .some((suffix) => hostname === suffix.slice(1) || hostname.endsWith(suffix))) return false;
    // Constrain stored sources to DNS-form hostnames. This is input validation,
    // not a network-level guarantee about where a hostname resolves.
    if (hostname.includes(':')) return false;
    if (/^\d+(?:\.\d+){3}$/u.test(hostname)) return false;
    return hostname.includes('.');
  } catch {
    return false;
  }
}

function isContentSource(value: unknown): value is ContentSource {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const source = value as Record<string, unknown>;
  return Object.keys(source).length === 4
    && isPublicHttpsUrl(source.url)
    && isBoundedText(source.publisher, 160)
    && isCalendarDay(source.checkedAt)
    && typeof source.status === 'string'
    && sourceStatuses.has(source.status);
}

function isJumuahTime(value: unknown): value is Mosque['jumuahTimes'][number] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const item = value as Record<string, unknown>;
  return Object.keys(item).length === 3
    && typeof item.time === 'string'
    && timePattern.test(item.time)
    && isCalendarDay(item.validFrom)
    && isCalendarDay(item.validUntil)
    && item.validFrom <= item.validUntil;
}

export function validateMosque(value: unknown): value is Mosque {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const mosque = value as Record<string, unknown>;
  if (Object.keys(mosque).length !== 9
    || !isBoundedText(mosque.id, 80)
    || !isBoundedText(mosque.name, 160)
    || !isBoundedText(mosque.city, 100)
    || !isBoundedText(mosque.address, 240)
    || mosque.country !== 'CH'
    || typeof mosque.canton !== 'string'
    || !cantonCodes.has(mosque.canton)
    || !Array.isArray(mosque.languages)
    || mosque.languages.length > 16
    || !mosque.languages.every((language) => isBoundedText(language, 60))
    || new Set(mosque.languages).size !== mosque.languages.length
    || !Array.isArray(mosque.jumuahTimes)
    || mosque.jumuahTimes.length > 12
    || !mosque.jumuahTimes.every(isJumuahTime)
    || !isContentSource(mosque.source)) return false;

  return new Set(mosque.jumuahTimes.map((item) => `${item.time}|${item.validFrom}|${item.validUntil}`)).size
    === mosque.jumuahTimes.length;
}

function normalizedSearch(value: string): string {
  const folded = value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('de-CH').trim();
  const aliases: Record<string, string> = {
    bern: 'bern', berne: 'bern', genf: 'geneve', geneve: 'geneve', zurich: 'zurich', zuerich: 'zurich',
  };
  return folded.split(/\s+/u).map((term) => aliases[term] ?? term).join(' ');
}

export function filterMosques(
  mosques: readonly Mosque[],
  query: string,
  canton: string,
  favoritesOnly: boolean,
  favoriteIds: readonly string[],
): Mosque[] {
  const needle = normalizedSearch(query);
  const favoriteSet = new Set(favoriteIds);
  return mosques.filter((mosque) => {
    if (canton && mosque.canton !== canton) return false;
    if (favoritesOnly && !favoriteSet.has(mosque.id)) return false;
    if (!needle) return true;
    const haystack = normalizedSearch([
      mosque.name, mosque.city, mosque.canton, mosque.address, ...mosque.languages,
    ].join(' '));
    return needle.split(/\s+/u).every((term) => haystack.includes(term));
  }).sort((left, right) => left.city.localeCompare(right.city, 'de-CH', { sensitivity: 'base' })
    || left.name.localeCompare(right.name, 'de-CH', { sensitivity: 'base' })
    || left.id.localeCompare(right.id));
}

export function nextFridayDay(now: number): string {
  if (!Number.isFinite(now)) throw new Error('Zeitpunkt ist ungueltig.');
  const parts = zurichDayFormatter.formatToParts(new Date(now));
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value;
  const year = Number(get('year'));
  const month = Number(get('month'));
  const day = Number(get('day'));
  const fridayOffset = (5 - new Date(Date.UTC(year, month - 1, day)).getUTCDay() + 7) % 7;
  const friday = new Date(Date.UTC(year, month - 1, day + fridayOffset));
  return `${friday.getUTCFullYear()}-${String(friday.getUTCMonth() + 1).padStart(2, '0')}-${String(friday.getUTCDate()).padStart(2, '0')}`;
}

export function jumuahStatus(mosque: Mosque, now: number): JumuahStatus {
  if (mosque.jumuahTimes.length === 0) return { status: 'unknown', times: [] };
  if (mosque.source.status === 'draft') return { status: 'unreviewed', times: [] };
  if (mosque.source.status === 'expired') return { status: 'expired', times: [] };

  const friday = nextFridayDay(now);
  const current = mosque.jumuahTimes.filter((item) => item.validFrom <= friday && friday <= item.validUntil);
  if (current.length > 0) {
    return { status: 'current', times: [...new Set(current.map((item) => item.time))].sort() };
  }
  if (mosque.jumuahTimes.every((item) => item.validUntil < friday)) return { status: 'expired', times: [] };
  if (mosque.jumuahTimes.every((item) => item.validFrom > friday)) return { status: 'upcoming', times: [] };
  return { status: 'unknown', times: [] };
}

export function mapUrl(mosque: Mosque): string {
  const query = encodeURIComponent(`${mosque.address}, ${mosque.city}, CH`);
  return `https://maps.apple.com/?q=${query}`;
}
