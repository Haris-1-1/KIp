import type { LearningProgress } from '../../features/gamification/progress.ts';
import type { LearningPath, LearningPathStep, QuizQuestion } from '../../features/learning/types.ts';

export interface LearningStepProgress {
  readonly step: LearningPathStep;
  readonly answered: number;
  readonly total: number;
  readonly complete: boolean;
}

export interface LearningPathProgress {
  readonly answered: number;
  readonly total: number;
  readonly percent: number;
  readonly complete: boolean;
  readonly steps: readonly LearningStepProgress[];
}

export function questionsForPath(
  path: LearningPath,
  questions: readonly QuizQuestion[],
): readonly QuizQuestion[] {
  const categories = new Set(path.steps.map((step) => step.category));
  return questions.filter((question) => categories.has(question.category));
}

export function pathProgress(
  path: LearningPath,
  questions: readonly QuizQuestion[],
  progress: LearningProgress,
): LearningPathProgress {
  const answeredIds = answeredQuestionIds(progress.awardedKeys);
  const steps = path.steps.map((step) => {
    const stepQuestions = questions.filter((question) => question.category === step.category);
    const answered = stepQuestions.filter((question) => answeredIds.has(question.id)).length;
    return { step, answered, total: stepQuestions.length, complete: stepQuestions.length > 0 && answered === stepQuestions.length };
  });
  const answered = steps.reduce((sum, step) => sum + step.answered, 0);
  const total = steps.reduce((sum, step) => sum + step.total, 0);
  return {
    answered,
    total,
    percent: total === 0 ? 0 : Math.round((answered / total) * 100),
    complete: total > 0 && answered === total,
    steps,
  };
}

function answeredQuestionIds(keys: readonly string[]): ReadonlySet<string> {
  const ids = new Set<string>();
  for (const key of keys) {
    const match = /^(\d{4}-\d{2}-\d{2}):(.+)$/u.exec(key);
    if (!match) continue;
    const [, day, questionId] = match;
    if (!day || !questionId) continue;
    const parsedDay = new Date(`${day}T00:00:00Z`);
    if (Number.isNaN(parsedDay.valueOf()) || parsedDay.toISOString().slice(0, 10) !== day) continue;
    ids.add(questionId);
  }
  return ids;
}
