import { isSwissDay } from '../../core/swissCalendar.ts';

export interface LearningProgress {
  xp: number;
  correctAnswers: number;
  totalAnswers: number;
  streak: number;
  lastDay: string | null;
  awardedKeys: string[];
  perfectRoundKeys: string[];
  reviewStates: QuestionReviewState[];
  reviewOutcomeStats: ReviewOutcomeStats;
}

export interface ReviewOutcomeStats {
  laterAfterIncorrectAttempts: number;
  laterAfterIncorrectCorrect: number;
}

export interface QuestionReviewState {
  questionId: string;
  dueDay: string;
  intervalDays: number;
  lastResult: 'correct' | 'incorrect';
}

export function emptyProgress(): LearningProgress {
  return { xp: 0, correctAnswers: 0, totalAnswers: 0, streak: 0, lastDay: null,
    awardedKeys: [], perfectRoundKeys: [], reviewStates: [],
    reviewOutcomeStats: { laterAfterIncorrectAttempts: 0, laterAfterIncorrectCorrect: 0 } };
}

export function rankForXp(xp: number): string {
  if (xp >= 5000) return 'Mastery';
  if (xp >= 2500) return 'Luminary';
  if (xp >= 1000) return 'Knowledge Keeper';
  if (xp >= 500) return 'Learner';
  if (xp >= 100) return 'Seeker';
  return 'Explorer';
}

export function activeStreak(progress: LearningProgress, today: string): number {
  if (!progress.lastDay) return 0;
  const gap = (Date.parse(today) - Date.parse(progress.lastDay)) / 86_400_000;
  return gap === 0 || gap === 1 ? progress.streak : 0;
}

export function parseProgress(value: unknown): LearningProgress | null {
  if (!value || typeof value !== 'object') return null;
  const data = value as Record<string, unknown>;
  const counts = ['xp', 'correctAnswers', 'totalAnswers', 'streak'] as const;
  if (!counts.every((key) => Number.isSafeInteger(data[key]) && Number(data[key]) >= 0 && Number(data[key]) <= 1_000_000)) return null;
  if (Number(data.correctAnswers) > Number(data.totalAnswers)) return null;
  if (data.lastDay !== null && (typeof data.lastDay !== 'string' || !isSwissDay(data.lastDay))) return null;
  if (!Array.isArray(data.awardedKeys) || data.awardedKeys.length > 3000
    || !data.awardedKeys.every((item) => typeof item === 'string' && item.length < 100 && isAwardedKey(item))
    || new Set(data.awardedKeys).size !== data.awardedKeys.length) return null;
  const perfectRoundKeys = data.perfectRoundKeys === undefined ? [] : data.perfectRoundKeys;
  if (!Array.isArray(perfectRoundKeys) || perfectRoundKeys.length > 1000
    || !perfectRoundKeys.every((item) => typeof item === 'string' && isPerfectRoundKey(item))
    || new Set(perfectRoundKeys).size !== perfectRoundKeys.length) return null;
  const reviewStates = data.reviewStates === undefined ? [] : data.reviewStates;
  if (!Array.isArray(reviewStates) || reviewStates.length > 1000
    || !reviewStates.every(isQuestionReviewState)
    || new Set(reviewStates.map((state) => state.questionId)).size !== reviewStates.length) return null;
  const reviewOutcomeStats = data.reviewOutcomeStats === undefined
    ? { laterAfterIncorrectAttempts: 0, laterAfterIncorrectCorrect: 0 }
    : parseReviewOutcomeStats(data.reviewOutcomeStats);
  if (!reviewOutcomeStats) return null;
  return {
    xp: Number(data.xp), correctAnswers: Number(data.correctAnswers), totalAnswers: Number(data.totalAnswers),
    streak: Number(data.streak), lastDay: data.lastDay as string | null, awardedKeys: [...data.awardedKeys],
    perfectRoundKeys: [...perfectRoundKeys], reviewStates: reviewStates.map((state) => ({ ...state })),
    reviewOutcomeStats,
  };
}

function parseReviewOutcomeStats(value: unknown): ReviewOutcomeStats | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  const data = value as Record<string, unknown>;
  if (Object.keys(data).length !== 2
    || !Number.isSafeInteger(data.laterAfterIncorrectAttempts)
    || !Number.isSafeInteger(data.laterAfterIncorrectCorrect)
    || Number(data.laterAfterIncorrectAttempts) < 0
    || Number(data.laterAfterIncorrectAttempts) > 1_000_000
    || Number(data.laterAfterIncorrectCorrect) < 0
    || Number(data.laterAfterIncorrectCorrect) > Number(data.laterAfterIncorrectAttempts)) return null;
  return {
    laterAfterIncorrectAttempts: Number(data.laterAfterIncorrectAttempts),
    laterAfterIncorrectCorrect: Number(data.laterAfterIncorrectCorrect),
  };
}

function isQuestionReviewState(value: unknown): value is QuestionReviewState {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const state = value as Record<string, unknown>;
  return Object.keys(state).length === 4
    && typeof state.questionId === 'string'
    && /^[\p{Ll}0-9]+(?:-[\p{Ll}0-9]+)*$/u.test(state.questionId)
    && state.questionId.length < 100
    && typeof state.dueDay === 'string' && isSwissDay(state.dueDay)
    && Number.isSafeInteger(state.intervalDays) && Number(state.intervalDays) >= 1 && Number(state.intervalDays) <= 30
    && (state.lastResult === 'correct' || state.lastResult === 'incorrect');
}

function isAwardedKey(value: string): boolean {
  const match = /^(\d{4}-\d{2}-\d{2}):([\p{Ll}0-9]+(?:-[\p{Ll}0-9]+)*)$/u.exec(value);
  return Boolean(match?.[1] && isSwissDay(match[1]));
}

function isPerfectRoundKey(value: string): boolean {
  const match = /^(\d{4}-\d{2}-\d{2}):([a-z0-9-]{1,60})$/u.exec(value);
  if (!match?.[1]) return false;
  const date = new Date(`${match[1]}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === match[1];
}
