import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemePreference = 'system' | 'light' | 'dark';

export const THEME_PREFERENCE_KEY = '@ummah-os/theme-preference:v1';

export interface ThemePreferenceStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface ThemePreferenceRepository {
  load(): Promise<ThemePreference>;
  save(preference: ThemePreference): Promise<void>;
}

export function parseThemePreference(raw: unknown): ThemePreference {
  return raw === 'light' || raw === 'dark' || raw === 'system' ? raw : 'system';
}

export function resolveThemeMode(
  preference: ThemePreference,
  systemMode: 'light' | 'dark' | null | undefined,
): 'light' | 'dark' {
  return preference === 'system' ? (systemMode === 'dark' ? 'dark' : 'light') : preference;
}

export function createThemePreferenceRepository(storage: ThemePreferenceStorage): ThemePreferenceRepository {
  return {
    async load(): Promise<ThemePreference> {
      return parseThemePreference(await storage.getItem(THEME_PREFERENCE_KEY));
    },
    async save(preference: ThemePreference): Promise<void> {
      await storage.setItem(THEME_PREFERENCE_KEY, parseThemePreference(preference));
    },
  };
}

export const themePreferenceRepository = createThemePreferenceRepository(AsyncStorage);
