import { unavailableAppBlocker } from './appBlocker';

// Fallback fuer Node-Tests und Plattformen ohne angebundenes Native-Modul.
export const appBlocker = unavailableAppBlocker;
