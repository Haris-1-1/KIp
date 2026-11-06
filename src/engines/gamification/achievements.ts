import { ACHIEVEMENTS } from '../../features/gamification/achievements.ts';
import type { LearningProgress } from '../../features/gamification/progress.ts';
import type { LearningPath, QuizQuestion } from '../../features/learning/types.ts';
import { pathProgress } from '../learning/learningPaths.ts';

export interface AchievementState {
  readonly achievement: (typeof ACHIEVEMENTS)[number];
  readonly current: number;
  readonly target: number;
  readonly unlocked: boolean;
}

export function achievementStates(
  progress: LearningProgress,
  paths: readonly LearningPath[],
  questions: readonly QuizQuestion[],
): readonly AchievementState[] {
  const completedPaths = paths.filter((path) => pathProgress(path, questions, progress).complete).length;
  const values = [progress.correctAnswers, progress.correctAnswers, completedPaths,
    progress.perfectRoundKeys.length, progress.perfectRoundKeys.length] as const;
  const targets = [1, 10, 1, 1, 5] as const;
  return ACHIEVEMENTS.map((achievement, index) => ({
    achievement, current: Math.min(values[index] ?? 0, targets[index] ?? 1),
    target: targets[index] ?? 1, unlocked: (values[index] ?? 0) >= (targets[index] ?? 1),
  }));
}
