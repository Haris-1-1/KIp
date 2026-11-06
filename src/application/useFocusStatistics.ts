import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  clearFocusStatistics,
  loadFocusPersistence,
  saveFocusPersistence,
} from '../data/focusStatisticsRepository.ts';
import { createFocusStatisticsStore } from './focusStatisticsStore.ts';

export function useFocusStatistics() {
  const [store] = useState(() => createFocusStatisticsStore({
    load: loadFocusPersistence, save: saveFocusPersistence, clear: clearFocusStatistics,
  }));
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  useEffect(() => { void store.load(); }, [store]);
  return {
    ...state, ready: state.hydrated,
    start: store.start, pause: store.pause, resume: store.resume, finish: store.finish,
    clear: store.clear, retry: store.retry, canStart: store.canStart,
  };
}
