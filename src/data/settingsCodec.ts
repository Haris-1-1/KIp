import type { Settings } from '../core/types.ts';
import { createDefaultPrayerNotifications } from '../core/defaults.ts';
import { parseSettings } from '../security/validateSettings.ts';

export function decodeSettings(raw: string | null): Settings | null {
  if (!raw || raw.length > 4096) return null;
  try {
    const envelope = JSON.parse(raw) as Record<string, unknown> | null;
    if (!envelope || ![1, 2, 3, 4].includes(envelope.version as number)) return null;
    const stored = envelope.settings;
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return null;
    const withNotifications = envelope.version === 1
      ? { ...stored, prayerNotifications: createDefaultPrayerNotifications() }
      : stored;
    const withSalahLock = envelope.version === 1 || envelope.version === 2
      ? {
        ...withNotifications,
        salahLock: { nativeAutomationEnabled: false, nativeSelectionReference: null },
      }
      : withNotifications;
    const migrated = envelope.version === 1 || envelope.version === 2 || envelope.version === 3
      ? { ...withSalahLock, prayerCalculationMethodId: 'mwl' }
      : withSalahLock;
    return parseSettings(migrated);
  } catch {
    return null;
  }
}

export function encodeSettings(settings: Settings): string {
  const validated = parseSettings(settings);
  if (!validated) throw new Error('Einstellungen sind ungültig.');
  return JSON.stringify({ version: 4, settings: validated });
}
