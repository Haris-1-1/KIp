import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { Appearance, Platform, useColorScheme, View } from 'react-native';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import {
  THEME_PREFERENCE_KEY,
  parseThemePreference,
  resolveThemeMode,
  type ThemePreference,
} from '../data/themePreferenceRepository';
import { themePreferenceStore } from '../application/themePreferenceStore';
import { useResponsiveLayout } from './layout';
import { ThemeContext, makeTheme } from './theme';
import { colorsForMode } from './themeTokens';

if (Platform.OS !== 'web') {
  void SplashScreen.preventAutoHideAsync().catch(() => undefined);
}

applyWebPrepaint();

export function ThemeProvider({ children }: { children: ReactNode }) {
  const layout = useResponsiveLayout();
  const systemMode = useColorScheme();
  const themeState = useSyncExternalStore(
    themePreferenceStore.subscribe,
    themePreferenceStore.getSnapshot,
    themePreferenceStore.getSnapshot,
  );
  const [fontsLoaded, fontError] = useFonts({
    SourceSerif4: require('../../assets/fonts/SourceSerif4-Regular.otf'),
  });

  useEffect(() => { void themePreferenceStore.load(); }, []);

  const setPreference = useCallback(
    (next: ThemePreference) => themePreferenceStore.setPreference(next),
    [],
  );

  const ready = themeState.preference !== null && (fontsLoaded || fontError !== null);
  const selectedPreference = themeState.preference ?? 'system';
  const mode = resolveThemeMode(selectedPreference, systemMode);
  const colors = colorsForMode(mode);

  useEffect(() => {
    if (!themeState.preference || Platform.OS === 'web') return;
    Appearance.setColorScheme(themeState.preference === 'system' ? 'auto' : themeState.preference);
  }, [themeState.preference]);

  useEffect(() => {
    if (!ready) return;
    applyWebTheme(mode);
    void SystemUI.setBackgroundColorAsync(colors.background).catch(() => undefined);
  }, [colors.background, mode, ready]);

  const handleRootLayout = useCallback(() => {
    if (Platform.OS === 'web') return;
    void SystemUI.setBackgroundColorAsync(colors.background)
      .catch(() => undefined)
      .finally(() => SplashScreen.hideAsync().catch(() => undefined));
  }, [colors.background]);

  const value = useMemo(
    () => makeTheme(mode, selectedPreference, setPreference, themeState.error, layout),
    [layout, mode, selectedPreference, setPreference, themeState.error],
  );

  if (!ready) return null;
  return <ThemeContext.Provider value={value}>
    <View style={{ flex: 1, backgroundColor: colors.background }} onLayout={handleRootLayout}>
      {children}
    </View>
  </ThemeContext.Provider>;
}

function applyWebPrepaint() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return;
  let preference: ThemePreference = 'system';
  try {
    preference = parseThemePreference(window.localStorage.getItem(THEME_PREFERENCE_KEY));
  } catch {
    // Privacy modes can deny localStorage; the system preference remains safe.
  }
  const systemMode = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyWebTheme(resolveThemeMode(preference, systemMode));
}

function applyWebTheme(mode: 'light' | 'dark') {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return;
  const background = colorsForMode(mode).background;
  document.documentElement.style.backgroundColor = background;
  document.documentElement.style.colorScheme = mode;
  if (document.body) document.body.style.backgroundColor = background;
}
