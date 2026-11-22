import AsyncStorage from '@react-native-async-storage/async-storage';

export const MOSQUE_FAVORITES_KEY = 'ummah-os.mosque-favorites.v1';
const MAX_FAVORITES = 250;
const MAX_RAW_LENGTH = 16_384;
const MAX_ID_LENGTH = 80;
const controlCharacters = /[\u0000-\u001f\u007f-\u009f]/u;

function isFavoriteId(value: unknown): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= MAX_ID_LENGTH
    && value.trim() === value
    && !controlCharacters.test(value);
}

function validateIds(value: unknown): value is string[] {
  return Array.isArray(value)
    && value.length <= MAX_FAVORITES
    && value.every(isFavoriteId)
    && new Set(value).size === value.length;
}

export function decodeMosqueFavorites(raw: string | null): string[] {
  if (raw === null) return [];
  if (!raw || raw.length > MAX_RAW_LENGTH) throw new Error('Gespeicherte Moschee-Favoriten sind ungueltig.');
  try {
    const envelope = JSON.parse(raw) as Record<string, unknown> | null;
    if (!envelope || Array.isArray(envelope)
      || Object.keys(envelope).length !== 2
      || envelope.version !== 1
      || !validateIds(envelope.ids)) {
      throw new Error('invalid schema');
    }
    return [...envelope.ids];
  } catch (error) {
    if (error instanceof Error && error.message === 'Gespeicherte Moschee-Favoriten sind ungueltig.') throw error;
    throw new Error('Gespeicherte Moschee-Favoriten sind ungueltig.', { cause: error });
  }
}

export function encodeMosqueFavorites(ids: readonly string[]): string {
  if (!validateIds(ids)) throw new Error('Moschee-Favoriten sind ungueltig.');
  const encoded = JSON.stringify({ version: 1, ids });
  if (encoded.length > MAX_RAW_LENGTH) throw new Error('Moschee-Favoriten sind ungueltig.');
  return encoded;
}

export async function loadMosqueFavorites(): Promise<string[]> {
  return decodeMosqueFavorites(await AsyncStorage.getItem(MOSQUE_FAVORITES_KEY));
}

export async function saveMosqueFavorites(ids: readonly string[]): Promise<void> {
  await AsyncStorage.setItem(MOSQUE_FAVORITES_KEY, encodeMosqueFavorites(ids));
}
