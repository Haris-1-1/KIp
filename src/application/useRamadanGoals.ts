import { useEffect, useRef, useSyncExternalStore } from 'react';
import {
  clearRamadanGoals,
  loadRamadanGoals,
  saveRamadanGoals,
} from '../data/ramadanGoalsRepository';
import type { RamadanGoalPresetId } from '../features/ramadan/goalsTypes';
import { RamadanGoalsStore } from './ramadanGoalsStore';

export function useRamadanGoals() {
  const storeRef = useRef<RamadanGoalsStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new RamadanGoalsStore({
      load: loadRamadanGoals,
      save: saveRamadanGoals,
      clear: clearRamadanGoals,
    });
  }
  const store = storeRef.current;
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  useEffect(() => { void store.load(); }, [store]);

  return {
    state: snapshot.state,
    ready: snapshot.loadState === 'ready',
    loading: snapshot.loadState === 'loading',
    saving: snapshot.saving,
    error: snapshot.error,
    retryLoad: (): Promise<boolean> => store.load(),
    setDay: (localDate: string, presetIds: readonly RamadanGoalPresetId[], customText?: string): Promise<boolean> => (
      store.setDay(localDate, presetIds, customText)
    ),
    toggle: (localDate: string, goalId: string): Promise<boolean> => store.toggle(localDate, goalId),
    clear: (): Promise<boolean> => store.clear(),
  };
}

export type RamadanGoalsApp = ReturnType<typeof useRamadanGoals>;
