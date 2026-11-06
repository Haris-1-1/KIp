export type KnowledgeCategoryId = 'quran' | 'worship' | 'ramadan';
export type KnowledgeReviewStatus = 'pending-scholar-review';

export interface KnowledgeEntry {
  id: string;
  title: string;
  summary: string;
  category: KnowledgeCategoryId;
  topics: readonly string[];
  source: { label: string; url: string };
  contentVersion: number;
  reviewStatus: KnowledgeReviewStatus;
}

export interface KnowledgeFilter {
  query?: string;
  category?: KnowledgeCategoryId | null;
  bookmarksOnly?: boolean;
  bookmarkIds?: readonly string[];
}
