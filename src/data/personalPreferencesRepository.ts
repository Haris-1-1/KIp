import AsyncStorage from '@react-native-async-storage/async-storage';

export const QUICK_ACTION_IDS = ['learning', 'focus', 'mosques', 'knowledge'] as const;
export type QuickActionId = (typeof QUICK_ACTION_IDS)[number];
export type PreferredArea = 'learning' | 'focus';

export interface PersonalPreferences {
  readonly onboardingCompleted: boolean;
  readonly preferredArea: PreferredArea;
  readonly quickActions: readonly [QuickActionId, QuickActionId];
  readonly lumiFeedbackEnabled: boolean;
}

export const PERSONAL_PREFERENCES_KEY = 'ummah-os.personal-preferences.v1';
const MAX_RAW_LENGTH = 1_024;

export function createDefaultPersonalPreferences(): PersonalPreferences {
  return {
    onboardingCompleted: false,
    preferredArea: 'learning',
    quickActions: ['learning', 'focus'],
    lumiFeedbackEnabled: true,
  };
}

export function parsePersonalPreferences(value: unknown): PersonalPreferences | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  if (Object.keys(data).some((key) => ![
    'onboardingCompleted', 'preferredArea', 'quickActions', 'lumiFeedbackEnabled',
  ].includes(key))) return null;
  if (typeof data.onboardingCompleted !== 'boolean'
    || (data.preferredArea !== 'learning' && data.preferredArea !== 'focus')
    || typeof data.lumiFeedbackEnabled !== 'boolean'
    || !Array.isArray(data.quickActions)
    || data.quickActions.length !== 2
    || !data.quickActions.every((id) => QUICK_ACTION_IDS.includes(id as QuickActionId))
    || new Set(data.quickActions).size !== 2) return null;
  return {
    onboardingCompleted: data.onboardingCompleted,
    preferredArea: data.preferredArea,
    quickActions: [data.quickActions[0] as QuickActionId, data.quickActions[1] as QuickActionId],
    lumiFeedbackEnabled: data.lumiFeedbackEnabled,
  };
}

export function decodePersonalPreferences(raw: string | null): PersonalPreferences {
  if (raw === null) return createDefaultPersonalPreferences();
  if (!raw || raw.length > MAX_RAW_LENGTH) throw new Error('Persönliche Einstellungen sind ungültig.');
  try {
    const envelope = JSON.parse(raw) as Record<string, unknown> | null;
    if (!envelope || Array.isArray(envelope) || Object.keys(envelope).length !== 2
      || envelope.version !== 1) throw new Error('invalid schema');
    const parsed = parsePersonalPreferences(envelope.preferences);
    if (!parsed) throw new Error('invalid preferences');
    return parsed;
  } catch (error) {
    throw new Error('Persönliche Einstellungen sind ungültig.', { cause: error });
  }
}

export function encodePersonalPreferences(preferences: PersonalPreferences): string {
  const parsed = parsePersonalPreferences(preferences);
  if (!parsed) throw new Error('Persönliche Einstellungen sind ungültig.');
  return JSON.stringify({ version: 1, preferences: parsed });
}

export interface PersonalPreferencesRepository {
  load(): Promise<PersonalPreferences>;
  save(preferences: PersonalPreferences): Promise<void>;
}

export function createPersonalPreferencesRepository(storage: Pick<typeof AsyncStorage, 'getItem' | 'setItem'>): PersonalPreferencesRepository {
  return {
    async load() { return decodePersonalPreferences(await storage.getItem(PERSONAL_PREFERENCES_KEY)); },
    async save(preferences) {
      await storage.setItem(PERSONAL_PREFERENCES_KEY, encodePersonalPreferences(preferences));
    },
  };
}

export const personalPreferencesRepository = createPersonalPreferencesRepository(AsyncStorage);
