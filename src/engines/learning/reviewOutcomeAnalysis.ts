import type { QuestionReviewState, ReviewOutcomeStats } from '../../features/gamification/progress.ts';

export interface ReviewOutcomeSummary {
  readonly attempts: number;
  readonly correct: number;
  readonly correctPercent: number | null;
  readonly description: string;
}

/** Records the first answer on a later Swiss day after the immediately prior
 * saved result for this question was incorrect. Same-day retries never enter
 * this function because quiz answers are idempotent per question and day. */
export function recordReviewOutcome(
  stats: ReviewOutcomeStats,
  states: readonly QuestionReviewState[],
  questionId: string,
  correct: boolean,
  answeredDay: string,
): ReviewOutcomeStats {
  const previous = states.find((state) => state.questionId === questionId);
  if (!previous || previous.lastResult !== 'incorrect' || answeredDay < previous.dueDay
    || stats.laterAfterIncorrectAttempts >= 1_000_000) return stats;
  return {
    laterAfterIncorrectAttempts: stats.laterAfterIncorrectAttempts + 1,
    laterAfterIncorrectCorrect: stats.laterAfterIncorrectCorrect + Number(correct),
  };
}

export function summarizeReviewOutcomes(stats: ReviewOutcomeStats): ReviewOutcomeSummary {
  const attempts = stats.laterAfterIncorrectAttempts;
  const correct = stats.laterAfterIncorrectCorrect;
  if (attempts === 0) return {
    attempts, correct, correctPercent: null,
    description: 'Noch keine spätere Wiederholung nach einer falschen Antwort vorhanden.',
  };
  const correctPercent = Math.round((correct / attempts) * 100);
  return {
    attempts, correct, correctPercent,
    description: `${correct} von ${attempts} späteren Wiederholungen wurden richtig beantwortet (${correctPercent} %).`,
  };
}
