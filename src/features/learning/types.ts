export const LEARNING_CATEGORIES = [
  'Grundlagen', 'Gebet', 'Gebetswaschung', 'Fasten', 'Quran',
  'Prophetengeschichte', 'Respektvolles Miteinander',
] as const;

export type LearningCategory = (typeof LEARNING_CATEGORIES)[number];
export type QuestionDifficulty = 'leicht' | 'mittel';
export type QuestionReviewStatus = 'pending-scholar-review';

export interface QuestionSource {
  readonly kind: 'quran';
  readonly title: string;
  readonly reference: string;
  readonly url: string;
}

export interface QuizQuestion {
  readonly id: string;
  readonly category: LearningCategory;
  readonly difficulty: QuestionDifficulty;
  readonly prompt: string;
  readonly options: readonly [string, string, string, string];
  readonly correctIndex: number;
  readonly explanation: string;
  readonly sources: readonly QuestionSource[];
  readonly reviewStatus: QuestionReviewStatus;
}

export interface LearningPathStep {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: LearningCategory;
}

export interface LearningPath {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly steps: readonly LearningPathStep[];
}
