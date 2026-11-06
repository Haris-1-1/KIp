import { isSwissDay, swissDay } from '../../core/swissCalendar.ts';
import type { LearningProgress, QuestionReviewState } from '../../features/gamification/progress.ts';
import type { QuizQuestion } from '../../features/learning/types.ts';

const CORRECT_INTERVALS = [3, 7, 14, 30] as const;
const NEW_QUESTIONS_PER_ROUND = 2;

export function updateReviewSchedule(
  states: readonly QuestionReviewState[],
  questionId: string,
  correct: boolean,
  answeredDay: string,
): QuestionReviewState[] {
  if (!isSwissDay(answeredDay)) throw new Error('Ungültiger Schweizer Kalendertag.');
  const previous = states.find((state) => state.questionId === questionId);
  const intervalDays = correct ? nextCorrectInterval(previous?.intervalDays) : 1;
  const next: QuestionReviewState = {
    questionId,
    dueDay: addCalendarDays(answeredDay, intervalDays),
    intervalDays,
    lastResult: correct ? 'correct' : 'incorrect',
  };
  return [...states.filter((state) => state.questionId !== questionId), next].slice(-1000);
}

export function adaptiveQuestionsForRound(
  questions: readonly QuizQuestion[],
  states: readonly QuestionReviewState[],
  now: number,
  maximum = 5,
): QuizQuestion[] {
  if (!Number.isSafeInteger(maximum) || maximum < 1) throw new Error('Die Rundengröße muss positiv sein.');
  const today = swissDay(now);
  const stateById = new Map(reconcileReviewStates(states, questions).map((state) => [state.questionId, state]));
  const sourceOrder = new Map(questions.map((question, index) => [question.id, index]));
  const due = questions.filter((question) => {
    const state = stateById.get(question.id);
    return state !== undefined && state.dueDay <= today;
  }).sort((left, right) => compareDue(left, right, stateById, sourceOrder));
  const fresh = questions.filter((question) => !stateById.has(question.id));
  const later = questions.filter((question) => {
    const state = stateById.get(question.id);
    return state !== undefined && state.dueDay > today;
  }).sort((left, right) => {
    const byDay = stateById.get(left.id)!.dueDay.localeCompare(stateById.get(right.id)!.dueDay);
    return byDay || sourceOrder.get(left.id)! - sourceOrder.get(right.id)!;
  });

  const limit = Math.min(maximum, questions.length);
  const freshSlots = Math.min(fresh.length, NEW_QUESTIONS_PER_ROUND, limit);
  const selected = [...due.slice(0, limit - freshSlots), ...fresh.slice(0, freshSlots)];
  const selectedIds = new Set(selected.map((question) => question.id));
  for (const question of [...due, ...fresh, ...later]) {
    if (selected.length >= limit) break;
    if (!selectedIds.has(question.id)) {
      selected.push(question);
      selectedIds.add(question.id);
    }
  }
  return selected;
}

export function reviewReason(
  questionId: string,
  states: readonly QuestionReviewState[],
  now: number,
): string | null {
  const state = states.find((item) => item.questionId === questionId);
  if (!state || state.dueDay > swissDay(now)) return null;
  return state.lastResult === 'incorrect'
    ? 'Diese Frage wiederholst du, weil du sie zuletzt falsch beantwortet hast.'
    : 'Diese Frage ist heute zur Wiederholung fällig.';
}

export function reconcileReviewStates(
  states: readonly QuestionReviewState[],
  questions: readonly QuizQuestion[],
): QuestionReviewState[] {
  const currentIds = new Set(questions.map((question) => question.id));
  return states.filter((state) => currentIds.has(state.questionId)).map((state) => ({ ...state }));
}

export function reconcileLearningReviewStates(
  progress: LearningProgress,
  questions: readonly QuizQuestion[],
): LearningProgress {
  const reviewStates = reconcileReviewStates(progress.reviewStates, questions);
  return reviewStates.length === progress.reviewStates.length ? progress : { ...progress, reviewStates };
}

function nextCorrectInterval(previous: number | undefined): number {
  if (previous === undefined || previous <= 1) return CORRECT_INTERVALS[0];
  return CORRECT_INTERVALS.find((interval) => interval > previous) ?? CORRECT_INTERVALS.at(-1)!;
}

function addCalendarDays(day: string, days: number): string {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function compareDue(
  left: QuizQuestion,
  right: QuizQuestion,
  stateById: ReadonlyMap<string, QuestionReviewState>,
  sourceOrder: ReadonlyMap<string, number>,
): number {
  const leftState = stateById.get(left.id)!;
  const rightState = stateById.get(right.id)!;
  const byFailure = Number(rightState.lastResult === 'incorrect') - Number(leftState.lastResult === 'incorrect');
  return byFailure || leftState.dueDay.localeCompare(rightState.dueDay)
    || sourceOrder.get(left.id)! - sourceOrder.get(right.id)!;
}
