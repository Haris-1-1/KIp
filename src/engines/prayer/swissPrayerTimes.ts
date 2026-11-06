import { SWISS_MARKET } from '../../config/market.ts';
import type { SwissCity } from '../../config/swissCities.ts';
import { PRAYERS } from '../../core/types.ts';
import type { PrayerCalculationMethodId, PrayerTime } from '../../core/types.ts';

export interface PrayerCalculationMethod {
  readonly id: PrayerCalculationMethodId;
  readonly label: string;
  readonly fajrAngle: number;
  readonly ishaAngle: number;
  readonly asrShadowFactor: 1;
  readonly highLatitudeRule: 'angle-based';
}

// Muslim World League: Fajr 18 Grad, Isha 17 Grad; Asr Standard (Faktor 1).
// Methodendefinition: https://praytimes.org/docs/methods
// Fachlicher Review-Status: technisch dokumentiert, religioese Freigabe ausstehend.
export const SWISS_DEFAULT_PRAYER_METHOD: PrayerCalculationMethod = {
  id: 'mwl',
  label: 'Muslim World League (MWL)',
  fajrAngle: 18,
  ishaAngle: 17,
  asrShadowFactor: 1,
  highLatitudeRule: 'angle-based',
};

// Reine Winkelmethoden aus der PrayTimes-Methodentabelle. Methoden mit festem
// Minutenabstand fuer Isha werden erst angeboten, wenn die Engine sie explizit modelliert.
// Quelle: https://praytimes.org/docs/methods
export const PRAYER_CALCULATION_METHODS: readonly PrayerCalculationMethod[] = [
  SWISS_DEFAULT_PRAYER_METHOD,
  {
    id: 'egyptian',
    label: 'Egyptian General Authority',
    fajrAngle: 19.5,
    ishaAngle: 17.5,
    asrShadowFactor: 1,
    highLatitudeRule: 'angle-based',
  },
  {
    id: 'karachi',
    label: 'University of Islamic Sciences, Karachi',
    fajrAngle: 18,
    ishaAngle: 18,
    asrShadowFactor: 1,
    highLatitudeRule: 'angle-based',
  },
  {
    id: 'isna',
    label: 'Islamic Society of North America (ISNA)',
    fajrAngle: 15,
    ishaAngle: 15,
    asrShadowFactor: 1,
    highLatitudeRule: 'angle-based',
  },
];

export function findPrayerCalculationMethod(id: PrayerCalculationMethodId): PrayerCalculationMethod {
  const method = PRAYER_CALCULATION_METHODS.find((candidate) => candidate.id === id);
  if (!method) throw new Error(`Nicht unterstuetzte Gebetsberechnungsmethode: ${id}`);
  return method;
}

export interface LocalDate {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

const localDateFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: SWISS_MARKET.timeZone,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function zurichLocalDate(at: Date): LocalDate {
  const parts = localDateFormatter.formatToParts(at);
  const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((part) => part.type === type)?.value);
  const date = { year: value('year'), month: value('month'), day: value('day') };
  if (!date.year || !date.month || !date.day) throw new Error('Schweizer Kalenderdatum konnte nicht bestimmt werden.');
  return date;
}

export function addCalendarDays(date: LocalDate, days: number): LocalDate {
  const shifted = new Date(Date.UTC(date.year, date.month - 1, date.day + days));
  return { year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate() };
}

export function calculateSwissPrayerTimes(
  date: LocalDate,
  city: SwissCity,
  method: PrayerCalculationMethod = SWISS_DEFAULT_PRAYER_METHOD,
): PrayerTime[] {
  validateInput(date, city);
  validateMethod(method);
  const solar = solarParameters(date);
  const noonMinutes = 720 - 4 * city.longitude - solar.equationOfTimeMinutes;
  const rawFajr = optionalEventMinutes(noonMinutes, city.latitude, solar.declinationDegrees, -method.fajrAngle, 'morning');
  const sunrise = eventMinutes(noonMinutes, city.latitude, solar.declinationDegrees, -0.833, 'morning');
  const maghrib = eventMinutes(noonMinutes, city.latitude, solar.declinationDegrees, -0.833, 'evening');
  const rawIsha = optionalEventMinutes(noonMinutes, city.latitude, solar.declinationDegrees, -method.ishaAngle, 'evening');
  // In Schweizer Sommernaechten liegen 17/18-Grad-Zeiten sehr tief in der kurzen
  // Nacht. Die empfohlene AngleBased-Regel begrenzt sie auf Winkel/60 der Nacht.
  // https://praytimes.org/docs/calculation#higher-latitudes
  const nightMinutes = 1_440 - maghrib + sunrise;
  const fajr = sunrise - Math.min(
    rawFajr === null ? Number.POSITIVE_INFINITY : sunrise - rawFajr,
    nightMinutes * method.fajrAngle / 60,
  );
  const isha = maghrib + Math.min(
    rawIsha === null ? Number.POSITIVE_INFINITY : rawIsha - maghrib,
    nightMinutes * method.ishaAngle / 60,
  );
  const asrAltitude = radiansToDegrees(Math.atan(1 / (
    method.asrShadowFactor + Math.tan(degreesToRadians(Math.abs(city.latitude - solar.declinationDegrees)))
  )));
  const asr = eventMinutes(noonMinutes, city.latitude, solar.declinationDegrees, asrAltitude, 'evening');
  const minutes = [fajr, noonMinutes, asr, maghrib, isha];
  const midnightUtc = Date.UTC(date.year, date.month - 1, date.day);
  const times = PRAYERS.map((id, index) => ({
    id,
    at: midnightUtc + Math.round(minutes[index]!) * 60_000,
  }));
  if (times.some((time, index) => index > 0 && time.at <= times[index - 1]!.at)) {
    throw new Error('Die berechneten Gebetszeiten sind nicht chronologisch.');
  }
  return times;
}

function validateMethod(method: PrayerCalculationMethod): void {
  const documented = PRAYER_CALCULATION_METHODS.find((candidate) => candidate.id === method.id);
  if (!documented
    || method.label !== documented.label
    || method.fajrAngle !== documented.fajrAngle
    || method.ishaAngle !== documented.ishaAngle
    || !Number.isFinite(method.fajrAngle) || method.fajrAngle <= 0 || method.fajrAngle >= 60
    || !Number.isFinite(method.ishaAngle) || method.ishaAngle <= 0 || method.ishaAngle >= 60
    || method.asrShadowFactor !== 1 || method.highLatitudeRule !== 'angle-based') {
    throw new Error('Ungueltige Gebetsberechnungsmethode.');
  }
}

function validateInput(date: LocalDate, city: SwissCity): void {
  const check = new Date(Date.UTC(date.year, date.month - 1, date.day));
  if (check.getUTCFullYear() !== date.year || check.getUTCMonth() + 1 !== date.month || check.getUTCDate() !== date.day) {
    throw new Error('Ungueltiges Kalenderdatum.');
  }
  if (!Number.isFinite(city.latitude) || city.latitude < -90 || city.latitude > 90
    || !Number.isFinite(city.longitude) || city.longitude < -180 || city.longitude > 180) {
    throw new Error('Ungueltige Ortskoordinaten.');
  }
}

function solarParameters(date: LocalDate): { equationOfTimeMinutes: number; declinationDegrees: number } {
  // NOAA Solar Calculator equations, evaluated at 12:00 UTC for the requested date.
  // https://gml.noaa.gov/grad/solcalc/solareqns.PDF
  const julianDay = Date.UTC(date.year, date.month - 1, date.day, 12) / 86_400_000 + 2_440_587.5;
  const century = (julianDay - 2_451_545) / 36_525;
  const geomMeanLongitude = normalizeDegrees(280.46646 + century * (36_000.76983 + century * 0.0003032));
  const geomMeanAnomaly = 357.52911 + century * (35_999.05029 - 0.0001537 * century);
  const eccentricity = 0.016708634 - century * (0.000042037 + 0.0000001267 * century);
  const anomalyRadians = degreesToRadians(geomMeanAnomaly);
  const equationOfCenter = Math.sin(anomalyRadians) * (1.914602 - century * (0.004817 + 0.000014 * century))
    + Math.sin(2 * anomalyRadians) * (0.019993 - 0.000101 * century)
    + Math.sin(3 * anomalyRadians) * 0.000289;
  const trueLongitude = geomMeanLongitude + equationOfCenter;
  const omega = 125.04 - 1934.136 * century;
  const apparentLongitude = trueLongitude - 0.00569 - 0.00478 * Math.sin(degreesToRadians(omega));
  const meanObliquity = 23 + (26 + (21.448 - century * (46.815 + century * (0.00059 - century * 0.001813))) / 60) / 60;
  const obliquity = meanObliquity + 0.00256 * Math.cos(degreesToRadians(omega));
  const declinationDegrees = radiansToDegrees(Math.asin(
    Math.sin(degreesToRadians(obliquity)) * Math.sin(degreesToRadians(apparentLongitude)),
  ));
  const y = Math.tan(degreesToRadians(obliquity) / 2) ** 2;
  const longitudeRadians = degreesToRadians(geomMeanLongitude);
  const equationOfTimeMinutes = 4 * radiansToDegrees(
    y * Math.sin(2 * longitudeRadians)
    - 2 * eccentricity * Math.sin(anomalyRadians)
    + 4 * eccentricity * y * Math.sin(anomalyRadians) * Math.cos(2 * longitudeRadians)
    - 0.5 * y * y * Math.sin(4 * longitudeRadians)
    - 1.25 * eccentricity * eccentricity * Math.sin(2 * anomalyRadians),
  );
  return { equationOfTimeMinutes, declinationDegrees };
}

function eventMinutes(
  noonMinutes: number,
  latitude: number,
  declination: number,
  solarAltitude: number,
  side: 'morning' | 'evening',
): number {
  const hourAngle = eventHourAngle(latitude, declination, solarAltitude);
  if (hourAngle === null) throw new Error('Sonnenwinkel ist fuer Ort und Datum nicht berechenbar.');
  return noonMinutes + (side === 'morning' ? -4 : 4) * hourAngle;
}

function optionalEventMinutes(
  noonMinutes: number,
  latitude: number,
  declination: number,
  solarAltitude: number,
  side: 'morning' | 'evening',
): number | null {
  const hourAngle = eventHourAngle(latitude, declination, solarAltitude);
  return hourAngle === null ? null : noonMinutes + (side === 'morning' ? -4 : 4) * hourAngle;
}

function eventHourAngle(latitude: number, declination: number, solarAltitude: number): number | null {
  const latitudeRadians = degreesToRadians(latitude);
  const declinationRadians = degreesToRadians(declination);
  const cosine = (Math.sin(degreesToRadians(solarAltitude))
    - Math.sin(latitudeRadians) * Math.sin(declinationRadians))
    / (Math.cos(latitudeRadians) * Math.cos(declinationRadians));
  if (cosine < -1 || cosine > 1) return null;
  return radiansToDegrees(Math.acos(cosine));
}

function degreesToRadians(value: number): number { return value * Math.PI / 180; }
function radiansToDegrees(value: number): number { return value * 180 / Math.PI; }
function normalizeDegrees(value: number): number { return ((value % 360) + 360) % 360; }
