export interface ContentSource {
  url: string;
  publisher: string;
  checkedAt: string;
  status: 'draft' | 'reviewed' | 'expired';
}
