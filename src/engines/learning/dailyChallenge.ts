import { isSwissDay, swissDay, swissDayIndex } from '../../core/swissCalendar.ts';
import type { QuizQuestion } from '../../features/learning/types.ts';

export { swissDay } from '../../core/swissCalendar.ts';

export function dailyChallengeForDay(
  questions: readonly QuizQuestion[],
  day: string,
): QuizQuestion {
  if (!isSwissDay(day)) {
    throw new Error('Ungueltiger Schweizer Kalendertag.');
  }
  if (questions.length === 0) throw new Error('Die taegliche Challenge benoetigt Fragen.');
  const index = swissDayIndex(day) % questions.length;
  const question = questions[index];
  if (!question) throw new Error('Challenge konnte nicht ausgewaehlt werden.');
  return question;
}

export function dailyChallenge(questions: readonly QuizQuestion[], now: number): QuizQuestion {
  return dailyChallengeForDay(questions, swissDay(now));
}

