import { useEffect, useRef, useSyncExternalStore } from 'react';
import { companionRepository } from '../data/companionRepository.ts';
import type { CompanionSlot } from '../features/gamification/companion.ts';
import { resolveCompanionAppearance } from '../engines/gamification/companion.ts';
import { CompanionStore } from './companionStore.ts';

export function useCompanion(xp: number, learningReady: boolean) {
  const storeRef = useRef<CompanionStore | null>(null);
  if (!storeRef.current) storeRef.current = new CompanionStore(companionRepository);
  const store = storeRef.current;
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);

  useEffect(() => {
    store.setLearningContext(xp, learningReady);
  }, [store, xp, learningReady]);
  useEffect(() => { void store.load(); }, [store]);

  return {
    appearance: resolveCompanionAppearance(state.appearance, xp),
    ready: state.loadState === 'ready' && learningReady,
    loading: state.loadState === 'loading',
    saving: state.saving,
    error: state.error,
    equip: (slot: CompanionSlot, id: string): Promise<boolean> => {
      store.setLearningContext(xp, learningReady);
      return store.equip(slot, id);
    },
    rename: (name: string): Promise<boolean> => {
      store.setLearningContext(xp, learningReady);
      return store.rename(name);
    },
    retryLoad: (): Promise<boolean> => {
      store.setLearningContext(xp, learningReady);
      return store.load();
    },
  };
}

export type CompanionApp = ReturnType<typeof useCompanion>;
