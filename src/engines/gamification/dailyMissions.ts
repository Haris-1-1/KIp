import type { LearningProgress } from '../../features/gamification/progress.ts';
import type { QuizQuestion } from '../../features/learning/types.ts';
import { dailyChallenge, swissDay } from '../learning/dailyChallenge.ts';

export type DailyMissionId = 'challenge' | 'explore' | 'variety';

export interface DailyMission {
  readonly id: DailyMissionId;
  readonly title: string;
  readonly description: string;
  readonly current: number;
  readonly target: number;
  readonly complete: boolean;
}

export interface DailyMissionsState {
  readonly day: string;
  readonly missions: readonly DailyMission[];
  readonly completedCount: number;
  readonly totalCount: number;
  readonly answeredCount: number;
  readonly categoryCount: number;
  readonly allComplete: boolean;
}

export function dailyMissions(
  progress: LearningProgress,
  questions: readonly QuizQuestion[],
  now: number,
): DailyMissionsState {
  const day = swissDay(now);
  if (questions.length === 0) {
    return {
      day,
      missions: [],
      completedCount: 0,
      totalCount: 0,
      answeredCount: 0,
      categoryCount: 0,
      allComplete: false,
    };
  }

  const questionsById = new Map(questions.map((question) => [question.id, question]));
  const answeredIds = new Set<string>();
  const keyPrefix = `${day}:`;
  for (const key of progress.awardedKeys) {
    if (!key.startsWith(keyPrefix)) continue;
    const id = key.slice(keyPrefix.length);
    if (questionsById.has(id)) answeredIds.add(id);
  }

  const answeredCategories = new Set(
    [...answeredIds].map((id) => questionsById.get(id)?.category).filter((category) => category !== undefined),
  );
  const poolCategories = new Set(questions.map((question) => question.category));
  const challengeId = dailyChallenge(questions, now).id;
  const answeredCount = answeredIds.size;
  const categoryCount = answeredCategories.size;
  const exploreTarget = Math.min(3, questions.length);
  const varietyTarget = Math.min(2, poolCategories.size);

  const missions: readonly DailyMission[] = [
    {
      id: 'challenge',
      title: 'Tägliche Challenge',
      description: 'Beantworte die heutige Challenge.',
      current: Number(answeredIds.has(challengeId)),
      target: 1,
      complete: answeredIds.has(challengeId),
    },
    {
      id: 'explore',
      title: 'Fragen entdecken',
      description: exploreTarget === 1
        ? 'Beantworte heute 1 Frage.'
        : `Beantworte heute ${exploreTarget} verschiedene Fragen.`,
      current: Math.min(answeredCount, exploreTarget),
      target: exploreTarget,
      complete: answeredCount >= exploreTarget,
    },
    {
      id: 'variety',
      title: 'Themenvielfalt',
      description: varietyTarget === 1
        ? 'Beantworte heute eine Frage aus 1 Kategorie.'
        : `Beantworte heute Fragen aus ${varietyTarget} verschiedenen Kategorien.`,
      current: Math.min(categoryCount, varietyTarget),
      target: varietyTarget,
      complete: categoryCount >= varietyTarget,
    },
  ];
  const completedCount = missions.filter((mission) => mission.complete).length;

  return {
    day,
    missions,
    completedCount,
    totalCount: missions.length,
    answeredCount,
    categoryCount,
    allComplete: completedCount === missions.length,
  };
}
