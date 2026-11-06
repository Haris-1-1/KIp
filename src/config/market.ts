import { SWISS_CITIES } from './swissCities.ts';

// Schweizer Produktstart.
export const SWISS_MARKET = {
  country: 'CH',
  currency: 'CHF',
  timeZone: 'Europe/Zurich',
  initialLanguage: 'de-CH',
  plannedLanguages: ['de-CH', 'fr-CH', 'it-CH', 'en'],
  launchPlatform: 'ios',
  cities: SWISS_CITIES.map((city) => city.name),
} as const;
