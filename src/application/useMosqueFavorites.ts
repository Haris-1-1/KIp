import { useEffect, useRef, useSyncExternalStore } from 'react';
import { loadMosqueFavorites, saveMosqueFavorites } from '../data/mosqueFavoritesRepository';
import { MOSQUES } from '../features/mosques/directory';
import { SavedIdListStore } from './savedIdListStore';

const knownIds = new Set(MOSQUES.map((mosque) => mosque.id));

export function useMosqueFavorites() {
  const store = useRef<SavedIdListStore | null>(null);
  if (!store.current) store.current = new SavedIdListStore(
    { load: loadMosqueFavorites, save: saveMosqueFavorites },
    knownIds,
    {
      loadError: 'Favoriten konnten nicht geladen werden. Gespeicherte Daten wurden nicht überschrieben.',
      saveError: 'Die Änderung konnte nicht gespeichert werden. Bitte versuche es erneut.',
    },
  );
  const favoritesStore = store.current;
  const state = useSyncExternalStore(favoritesStore.subscribe, favoritesStore.getSnapshot, favoritesStore.getSnapshot);

  useEffect(() => { void favoritesStore.load(); }, [favoritesStore]);

  return {
    ...state,
    ready: state.loadState === 'ready',
    retryLoad: () => favoritesStore.load(),
    toggle: (id: string) => favoritesStore.toggle(id),
  };
}
