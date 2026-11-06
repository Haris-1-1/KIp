import type { KnowledgeEntry, KnowledgeFilter } from '../../features/knowledge/types.ts';

function normalizedSearch(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('de-CH').trim();
}

export function filterKnowledge(
  entries: readonly KnowledgeEntry[],
  filter: KnowledgeFilter = {},
): KnowledgeEntry[] {
  const needle = normalizedSearch(filter.query ?? '');
  const bookmarkIds = new Set(filter.bookmarkIds ?? []);
  return entries.filter((entry) => {
    if (filter.category && entry.category !== filter.category) return false;
    if (filter.bookmarksOnly && !bookmarkIds.has(entry.id)) return false;
    if (!needle) return true;
    const haystack = normalizedSearch([
      entry.title, entry.summary, entry.category, ...entry.topics, entry.source.label,
    ].join(' '));
    return needle.split(/\s+/u).every((term) => haystack.includes(term));
  });
}
