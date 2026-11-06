import type { ContentSource } from '../../core/contentSource';

export interface JanazahContact {
  id: string;
  organisation: string;
  city: string;
  canton: string;
  publicPhone: string;
  languages: string[];
  source: ContentSource;
}
