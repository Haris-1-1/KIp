import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Settings } from '../core/types.ts';
import { decodeSettings, encodeSettings } from './settingsCodec.ts';

export const SETTINGS_KEY = 'ummah-os.settings.v1';

export async function loadSettings(): Promise<Settings | null> {
  return decodeSettings(await AsyncStorage.getItem(SETTINGS_KEY));
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, encodeSettings(settings));
}
