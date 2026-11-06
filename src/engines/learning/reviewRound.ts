import type { QuizQuestion } from '../../features/learning/types.ts';

export function questionsForReview(
  questions: readonly QuizQuestion[],
  incorrectQuestionIds: readonly string[],
): QuizQuestion[] {
  const incorrectIds = new Set(incorrectQuestionIds);
  return questions.filter((question) => incorrectIds.has(question.id));
}

export function isPracticeAnswerCorrect(question: QuizQuestion, choice: number): boolean {
  if (!Number.isInteger(choice) || choice < 0 || choice >= question.options.length) {
    throw new Error('Ungültige Antwortauswahl.');
  }
  return choice === question.correctIndex;
}
