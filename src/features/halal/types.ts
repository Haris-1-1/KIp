import type { ContentSource } from '../../core/contentSource';

export interface HalalEntry {
  id: string;
  name: string;
  category: 'restaurant' | 'shop' | 'product';
  city: string | null;
  country: 'CH';
  evidenceType: 'certification' | 'owner-statement' | 'unverified';
  certifier: string | null;
  source: ContentSource;
}
