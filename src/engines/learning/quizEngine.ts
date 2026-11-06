import type { QuizQuestion } from '../../features/learning/types.ts';
import type { LearningProgress } from '../../features/gamification/progress.ts';
import { swissDay } from './dailyChallenge.ts';
import { updateReviewSchedule } from './reviewSchedule.ts';
import { recordReviewOutcome } from './reviewOutcomeAnalysis.ts';

export { swissDay } from './dailyChallenge.ts';

export function answerQuestion(progress: LearningProgress, question: QuizQuestion, choice: number, now: number) {
  if (!Number.isInteger(choice) || choice < 0 || choice >= question.options.length) {
    throw new Error('Ungültige Antwortauswahl.');
  }
  const correct = choice === question.correctIndex;
  const day = swissDay(now);
  const key = `${day}:${question.id}`;
  if (progress.awardedKeys.includes(key)) return { progress, correct, awardedXp: 0, alreadyAnswered: true };
  const gap = progress.lastDay ? (Date.parse(day) - Date.parse(progress.lastDay)) / 86_400_000 : null;
  const streak = gap === 0 ? progress.streak : gap === 1 ? progress.streak + 1 : 1;
  return {
    correct, awardedXp: correct ? 10 : 0, alreadyAnswered: false,
    progress: {
      xp: progress.xp + (correct ? 10 : 0),
      correctAnswers: progress.correctAnswers + Number(correct), totalAnswers: progress.totalAnswers + 1,
      streak, lastDay: day, awardedKeys: [...progress.awardedKeys, key].slice(-3000),
      perfectRoundKeys: progress.perfectRoundKeys,
      reviewStates: updateReviewSchedule(progress.reviewStates, question.id, correct, day),
      reviewOutcomeStats: recordReviewOutcome(
        progress.reviewOutcomeStats, progress.reviewStates, question.id, correct, day,
      ),
    } satisfies LearningProgress,
  };
}
