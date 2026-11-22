import AsyncStorage from '@react-native-async-storage/async-storage';
import { KNOWLEDGE_SOURCES } from '../features/knowledge/library.ts';

export const KNOWLEDGE_BOOKMARKS_KEY = 'ummah-os.knowledge-bookmarks.v1';
const MAX_BOOKMARKS = 250;
const MAX_RAW_LENGTH = 16_384;
const MAX_ID_LENGTH = 80;
const controlCharacters = /[\u0000-\u001f\u007f-\u009f]/u;
const knownIds = new Set(KNOWLEDGE_SOURCES.map((entry) => entry.id));

function isBookmarkId(value: unknown): value is string {
  return typeof value === 'string'
    && value.length > 0
    && value.length <= MAX_ID_LENGTH
    && value.trim() === value
    && !controlCharacters.test(value)
    && knownIds.has(value);
}

function validateIds(value: unknown): value is string[] {
  return Array.isArray(value)
    && value.length <= MAX_BOOKMARKS
    && value.every(isBookmarkId)
    && new Set(value).size === value.length;
}

function invalidBookmarks(cause?: unknown): Error {
  return new Error('Gespeicherte Wissens-Lesezeichen sind ungueltig.',
    cause === undefined ? undefined : { cause });
}

export function decodeKnowledgeBookmarks(raw: string | null): string[] {
  if (raw === null) return [];
  if (!raw || raw.length > MAX_RAW_LENGTH) throw invalidBookmarks();
  try {
    const envelope = JSON.parse(raw) as Record<string, unknown> | null;
    if (!envelope || Array.isArray(envelope)
      || Object.keys(envelope).length !== 2
      || envelope.version !== 1
      || !validateIds(envelope.ids)) throw new Error('invalid schema');
    return [...envelope.ids];
  } catch (error) {
    if (error instanceof Error && error.message === 'Gespeicherte Wissens-Lesezeichen sind ungueltig.') throw error;
    throw invalidBookmarks(error);
  }
}

export function encodeKnowledgeBookmarks(ids: readonly string[]): string {
  if (!validateIds(ids)) throw new Error('Wissens-Lesezeichen sind ungueltig.');
  const encoded = JSON.stringify({ version: 1, ids });
  if (encoded.length > MAX_RAW_LENGTH) throw new Error('Wissens-Lesezeichen sind ungueltig.');
  return encoded;
}

export async function loadKnowledgeBookmarks(): Promise<string[]> {
  return decodeKnowledgeBookmarks(await AsyncStorage.getItem(KNOWLEDGE_BOOKMARKS_KEY));
}

export async function saveKnowledgeBookmarks(ids: readonly string[]): Promise<void> {
  await AsyncStorage.setItem(KNOWLEDGE_BOOKMARKS_KEY, encodeKnowledgeBookmarks(ids));
}
