import { filterKnowledge } from '../../engines/knowledge/library.ts';
import type { KnowledgeEntry } from './types.ts';

export const KNOWLEDGE_CATEGORIES = [
  { id: 'quran', label: 'Quran' },
  { id: 'worship', label: 'Gebet & Reinigung' },
  { id: 'ramadan', label: 'Ramadan' },
] as const;

// V1 contains source references only, not editorial guides. Their religious
// review state therefore remains explicit and must not be inferred from the URL.
export const KNOWLEDGE_SOURCES: readonly KnowledgeEntry[] = [
  {
    id: 'fatiha', title: 'Al-Fatiha · Quran 1',
    summary: 'Direkter Verweis auf Sure Al-Fatiha in der Originalquelle.',
    category: 'quran', topics: ['Quran', 'Grundlagen', 'Al-Fatiha'],
    source: { label: 'Quran.com · Sure 1', url: 'https://quran.com/1' },
    contentVersion: 1, reviewStatus: 'pending-scholar-review',
  },
  {
    id: 'fasting', title: 'Ramadan · Quran 2:185',
    summary: 'Direkter Verweis auf den Quran-Vers zum Fasten im Ramadan.',
    category: 'ramadan', topics: ['Fasten', 'Ramadan', 'Quran'],
    source: { label: 'Quran.com · 2:185', url: 'https://quran.com/2/185' },
    contentVersion: 1, reviewStatus: 'pending-scholar-review',
  },
  {
    id: 'purification', title: 'Reinigung · Quran 5:6',
    summary: 'Direkter Verweis auf den Quran-Vers zu Reinigung und Gebet.',
    category: 'worship', topics: ['Wudu', 'Salah', 'Reinigung', 'Quran'],
    source: { label: 'Quran.com · 5:6', url: 'https://quran.com/5/6' },
    contentVersion: 1, reviewStatus: 'pending-scholar-review',
  },
];

// Compatibility helper for the original prototype API. New consumers call the
// pure engine with their explicit catalog and filter state.
export function searchKnowledge(query: string): readonly KnowledgeEntry[] {
  return filterKnowledge(KNOWLEDGE_SOURCES, { query });
}
