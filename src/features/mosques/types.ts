import type { ContentSource } from '../../core/contentSource';

export interface Mosque {
  id: string;
  name: string;
  city: string;
  canton: string;
  address: string;
  country: 'CH';
  languages: string[];
  jumuahTimes: { time: string; validFrom: string; validUntil: string }[];
  source: ContentSource;
}
