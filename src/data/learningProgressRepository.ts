import AsyncStorage from '@react-native-async-storage/async-storage';
import { emptyProgress, parseProgress, type LearningProgress } from '../features/gamification/progress.ts';

export const LEARNING_PROGRESS_KEY = 'ummah-os.learning.v1';
export const MAX_LEARNING_PROGRESS_LENGTH = 300_000;

export interface LearningProgressStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export interface LoadedLearningProgress {
  readonly progress: LearningProgress;
  readonly sourceVersion: 1 | 2 | 3 | 4 | null;
}

export function decodeLearningProgress(raw: string | null): LoadedLearningProgress {
  if (raw === null) return { progress: emptyProgress(), sourceVersion: null };
  if (raw.length === 0 || raw.length > MAX_LEARNING_PROGRESS_LENGTH) {
    throw new Error('Gespeicherter Lernfortschritt hat eine ungültige Größe.');
  }
  let value: unknown;
  try { value = JSON.parse(raw); }
  catch { throw new Error('Gespeicherter Lernfortschritt ist kein gültiges JSON.'); }
  if (!isRecord(value) || !hasExactEnvelopeFields(value)
    || (value.version !== 1 && value.version !== 2 && value.version !== 3 && value.version !== 4)) {
    throw new Error('Gespeicherte Lernfortschritts-Version wird nicht unterstützt.');
  }
  const progress = parseProgress(value.progress);
  if (!progress) throw new Error('Gespeicherter Lernfortschritt ist ungültig.');
  return { progress, sourceVersion: value.version };
}

export function encodeLearningProgress(progress: LearningProgress): string {
  const validated = parseProgress(progress);
  if (!validated) throw new Error('Lernfortschritt kann nicht gespeichert werden.');
  const raw = JSON.stringify({ version: 4, progress: validated });
  if (raw.length > MAX_LEARNING_PROGRESS_LENGTH) {
    throw new Error('Lernfortschritt überschreitet die Speichergrenze.');
  }
  return raw;
}

export function createLearningProgressRepository(storage: LearningProgressStorage) {
  return {
    async load(): Promise<LoadedLearningProgress> {
      return decodeLearningProgress(await storage.getItem(LEARNING_PROGRESS_KEY));
    },
    async save(progress: LearningProgress): Promise<void> {
      await storage.setItem(LEARNING_PROGRESS_KEY, encodeLearningProgress(progress));
    },
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasExactEnvelopeFields(value: Record<string, unknown>): boolean {
  const keys = Object.keys(value);
  return keys.length === 2 && keys.includes('version') && keys.includes('progress');
}

export const learningProgressRepository = createLearningProgressRepository(AsyncStorage);
export type LearningProgressRepository = ReturnType<typeof createLearningProgressRepository>;
