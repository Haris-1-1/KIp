import AsyncStorage from '@react-native-async-storage/async-storage';
import { emptyRamadanGoals, isRamadanGoalsState } from '../engines/ramadan/goals.ts';
import type { RamadanGoalsState } from '../features/ramadan/goalsTypes.ts';

export const RAMADAN_GOALS_KEY = 'ummah-os.ramadan-goals.v1';
const MAX_RAW_LENGTH = 16_384;

export function decodeRamadanGoals(raw: string | null): RamadanGoalsState | null {
  if (raw === null) return null;
  if (!raw || raw.length > MAX_RAW_LENGTH) throw invalidStoredGoals();
  try {
    const envelope = JSON.parse(raw) as Record<string, unknown> | null;
    if (!envelope || Array.isArray(envelope)
      || Object.keys(envelope).length !== 2
      || envelope.version !== 1
      || !isRamadanGoalsState(envelope.state)) {
      throw new Error('invalid schema');
    }
    return envelope.state;
  } catch (error) {
    if (error instanceof Error && error.message === 'Gespeicherte Ramadan-Tagesziele sind ungueltig.') throw error;
    throw invalidStoredGoals(error);
  }
}

export function encodeRamadanGoals(state: RamadanGoalsState): string {
  if (!isRamadanGoalsState(state)) throw new Error('Ramadan-Tagesziele sind ungueltig.');
  const encoded = JSON.stringify({ version: 1, state });
  if (encoded.length > MAX_RAW_LENGTH) throw new Error('Ramadan-Tagesziele sind ungueltig.');
  return encoded;
}

export async function loadRamadanGoals(): Promise<RamadanGoalsState> {
  return decodeRamadanGoals(await AsyncStorage.getItem(RAMADAN_GOALS_KEY)) ?? emptyRamadanGoals();
}

export async function saveRamadanGoals(state: RamadanGoalsState): Promise<void> {
  await AsyncStorage.setItem(RAMADAN_GOALS_KEY, encodeRamadanGoals(state));
}

export async function clearRamadanGoals(): Promise<void> {
  await AsyncStorage.removeItem(RAMADAN_GOALS_KEY);
}

function invalidStoredGoals(cause?: unknown): Error {
  return new Error('Gespeicherte Ramadan-Tagesziele sind ungueltig.', cause === undefined ? undefined : { cause });
}
