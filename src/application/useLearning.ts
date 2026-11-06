import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { QuizQuestion } from '../features/learning/types';
import { LearningProgressStore } from './learningProgressStore';
import { learningProgressRepository } from '../data/learningProgressRepository';

export function useLearning() {
  const store = useRef<LearningProgressStore | null>(null);
  if (!store.current) store.current = new LearningProgressStore(learningProgressRepository);
  const learningStore = store.current;
  const state = useSyncExternalStore(learningStore.subscribe, learningStore.getSnapshot, learningStore.getSnapshot);
  useEffect(() => { void learningStore.load(); }, [learningStore]);

  return {
    ...state,
    ready: state.loadState === 'ready',
    retryLoad: () => learningStore.load(),
    answer: (question: QuizQuestion, choice: number) => learningStore.answer(question, choice),
    answerRound: (question: QuizQuestion, choice: number) => learningStore.answer(question, choice, true),
    beginRound: (stepId: string, questions: readonly QuizQuestion[]) => learningStore.beginRound(stepId, questions),
  };
}

export type LearningApp = ReturnType<typeof useLearning>;
