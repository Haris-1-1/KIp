import type { LearningProgress } from '../../features/gamification/progress.ts';
import type { QuizQuestion } from '../../features/learning/types.ts';
import { swissDay } from '../learning/dailyChallenge.ts';

export interface PerfectRoundState {
  readonly stepId: string;
  readonly day: string;
  readonly questionIds: readonly string[];
  readonly answeredIds: readonly string[];
  readonly failed: boolean;
  readonly complete: boolean;
}

export function startPerfectRound(
  stepId: string,
  questions: readonly QuizQuestion[],
  now: number,
  awardedKeys: readonly string[] = [],
): PerfectRoundState {
  if (!/^[a-z0-9-]{1,60}$/u.test(stepId)) throw new Error('Ungültige Lernschritt-ID.');
  const questionIds = questions.map((question) => question.id);
  if (questionIds.length === 0 || new Set(questionIds).size !== questionIds.length
    || questionIds.some((id) => !id || id.length >= 100)) throw new Error('Ungültiger Fragenumfang für die Runde.');
  const day = swissDay(now);
  const alreadyAnswered = questionIds.some((id) => awardedKeys.includes(`${day}:${id}`));
  return { stepId, day, questionIds, answeredIds: [], failed: alreadyAnswered, complete: false };
}

export function advancePerfectRound(
  state: PerfectRoundState,
  questionId: string,
  correct: boolean,
  alreadyAnswered: boolean,
  now: number,
): PerfectRoundState {
  if (state.complete) return state;
  const wrongDay = swissDay(now) !== state.day;
  const known = state.questionIds.includes(questionId);
  const duplicate = state.answeredIds.includes(questionId);
  if (!known || duplicate) return { ...state, failed: true };
  const answeredIds = [...state.answeredIds, questionId];
  const failed = state.failed || wrongDay || !correct || alreadyAnswered;
  return { ...state, answeredIds, failed, complete: !failed && answeredIds.length === state.questionIds.length };
}

export function recordPerfectRound(progress: LearningProgress, state: PerfectRoundState): LearningProgress {
  if (!isValidCompletedRound(state)) return progress;
  const key = `${state.day}:${state.stepId}`;
  if (progress.perfectRoundKeys.includes(key)) return progress;
  return { ...progress, perfectRoundKeys: [...progress.perfectRoundKeys, key].slice(-1000) };
}

function isValidCompletedRound(state: unknown): state is PerfectRoundState {
  if (!state || typeof state !== 'object') return false;
  const candidate = state as Partial<PerfectRoundState>;
  if (candidate.complete !== true || candidate.failed !== false || typeof candidate.stepId !== 'string'
    || !/^[a-z0-9-]{1,60}$/u.test(candidate.stepId) || typeof candidate.day !== 'string') return false;
  if (!Array.isArray(candidate.questionIds) || !Array.isArray(candidate.answeredIds)) return false;
  const date = new Date(`${candidate.day}T00:00:00Z`);
  if (Number.isNaN(date.valueOf()) || date.toISOString().slice(0, 10) !== candidate.day) return false;
  if (candidate.questionIds.length === 0 || new Set(candidate.questionIds).size !== candidate.questionIds.length
    || candidate.questionIds.some((id) => typeof id !== 'string' || !id || id.length >= 100)) return false;
  if (candidate.answeredIds.length !== candidate.questionIds.length
    || new Set(candidate.answeredIds).size !== candidate.answeredIds.length
    || candidate.answeredIds.some((id) => typeof id !== 'string')) return false;
  const answered = new Set(candidate.answeredIds);
  return candidate.questionIds.every((id) => answered.has(id));
}
