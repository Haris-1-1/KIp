import AsyncStorage from '@react-native-async-storage/async-storage';
import { COMPANION_ITEMS, DEFAULT_COMPANION, type CompanionAppearance, type CompanionSlot } from '../features/gamification/companion.ts';
import { isCompanionName } from '../engines/gamification/companion.ts';

export const COMPANION_KEY = 'ummah-os.companion.v1';
export const MAX_COMPANION_LENGTH = 2_048;

export interface CompanionStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}

export function decodeCompanion(raw: string | null): CompanionAppearance {
  if (raw === null) return { ...DEFAULT_COMPANION };
  if (raw.length === 0 || raw.length > MAX_COMPANION_LENGTH) throw invalidStoredCompanion();
  try {
    const envelope: unknown = JSON.parse(raw);
    if (!isRecord(envelope) || !hasExactKeys(envelope, ['version', 'appearance']) || envelope.version !== 1
      || !isCompanionAppearance(envelope.appearance)) {
      throw invalidStoredCompanion();
    }
    return { ...envelope.appearance };
  } catch (error) {
    if (error instanceof Error && error.message === 'Gespeicherter Companion ist ungueltig.') throw error;
    throw invalidStoredCompanion(error);
  }
}

export function encodeCompanion(appearance: CompanionAppearance): string {
  if (!isCompanionAppearance(appearance)) throw new Error('Companion kann nicht gespeichert werden.');
  const raw = JSON.stringify({ version: 1, appearance });
  if (raw.length > MAX_COMPANION_LENGTH) throw new Error('Companion kann nicht gespeichert werden.');
  return raw;
}

export function createCompanionRepository(storage: CompanionStorage) {
  return {
    async load(): Promise<CompanionAppearance> {
      return decodeCompanion(await storage.getItem(COMPANION_KEY));
    },
    async save(appearance: CompanionAppearance): Promise<void> {
      await storage.setItem(COMPANION_KEY, encodeCompanion(appearance));
    },
  };
}

function isCompanionAppearance(value: unknown): value is CompanionAppearance {
  if (!isRecord(value) || !hasExactKeys(value, ['name', 'body', 'color', 'accessory', 'scene'])
    || !isCompanionName(value.name)) return false;
  return (['body', 'color', 'accessory', 'scene'] as const).every((slot) => isItemForSlot(slot, value[slot]));
}

function isItemForSlot(slot: CompanionSlot, id: unknown): id is string {
  return typeof id === 'string' && COMPANION_ITEMS.some((item) => item.slot === slot && item.id === id);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasExactKeys(value: Record<string, unknown>, expected: readonly string[]): boolean {
  const keys = Object.keys(value);
  return keys.length === expected.length && expected.every((key) => keys.includes(key));
}

function invalidStoredCompanion(cause?: unknown): Error {
  return new Error('Gespeicherter Companion ist ungueltig.', cause === undefined ? undefined : { cause });
}

export const companionRepository = createCompanionRepository(AsyncStorage);
export type CompanionRepository = ReturnType<typeof createCompanionRepository>;
