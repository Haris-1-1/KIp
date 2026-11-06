import { unavailableNotificationScheduler } from './notificationScheduler';

// Fallback fuer Node-Tests und unbekannte Plattformen.
export const notificationScheduler = unavailableNotificationScheduler;
