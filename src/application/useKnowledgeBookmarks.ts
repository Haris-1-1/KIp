import { useEffect, useRef, useSyncExternalStore } from 'react';
import { loadKnowledgeBookmarks, saveKnowledgeBookmarks } from '../data/knowledgeBookmarksRepository';
import { KNOWLEDGE_SOURCES } from '../features/knowledge/library';
import { SavedIdListStore } from './savedIdListStore';

const knownIds = new Set(KNOWLEDGE_SOURCES.map((entry) => entry.id));

export function useKnowledgeBookmarks() {
  const store = useRef<SavedIdListStore | null>(null);
  if (!store.current) store.current = new SavedIdListStore(
    { load: loadKnowledgeBookmarks, save: saveKnowledgeBookmarks },
    knownIds,
    {
      loadError: 'Lesezeichen konnten nicht geladen werden. Gespeicherte Daten wurden nicht überschrieben.',
      saveError: 'Das Lesezeichen konnte nicht lokal gespeichert werden.',
    },
  );
  const bookmarksStore = store.current;
  const state = useSyncExternalStore(bookmarksStore.subscribe, bookmarksStore.getSnapshot, bookmarksStore.getSnapshot);

  useEffect(() => { void bookmarksStore.load(); }, [bookmarksStore]);

  return {
    ...state,
    ready: state.loadState === 'ready',
    retryLoad: () => bookmarksStore.load(),
    toggle: (id: string) => bookmarksStore.toggle(id),
  };
}

export type KnowledgeBookmarksApp = ReturnType<typeof useKnowledgeBookmarks>;
