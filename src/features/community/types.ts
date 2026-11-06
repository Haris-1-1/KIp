export interface CommunityEvent {
  id: string;
  groupId: string;
  title: string;
  city: string;
  startsAt: number;
  visibility: 'public' | 'members';
  moderationStatus: 'pending' | 'approved' | 'rejected';
}

export interface CommunityReport {
  targetId: string;
  reason: string;
}
