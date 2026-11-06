import { emptyProgress, type LearningProgress } from '../features/gamification/progress.ts';
import type { QuizQuestion } from '../features/learning/types.ts';
import { QUESTIONS } from '../features/learning/questions.ts';
import { advancePerfectRound, recordPerfectRound, startPerfectRound } from '../engines/gamification/perfectRound.ts';
import type { PerfectRoundState } from '../engines/gamification/perfectRound.ts';
import { answerQuestion } from '../engines/learning/quizEngine.ts';
import { reconcileLearningReviewStates } from '../engines/learning/reviewSchedule.ts';
import type { LearningProgressRepository } from '../data/learningProgressRepository.ts';

export type LearningLoadState = 'loading' | 'ready' | 'error';

export interface LearningSnapshot {
  readonly progress: LearningProgress;
  readonly loadState: LearningLoadState;
  readonly saving: boolean;
  readonly error: string | null;
  readonly round: PerfectRoundState | null;
}

type AnswerResult = ReturnType<typeof answerQuestion> & {
  readonly perfectRoundCompleted: boolean;
  readonly round: PerfectRoundState | null;
};

export class LearningProgressStore {
  private readonly repository: LearningProgressRepository;
  private snapshot: LearningSnapshot = {
    progress: emptyProgress(), loadState: 'loading', saving: false, error: null, round: null,
  };
  private readonly listeners = new Set<() => void>();
  private loadAttempt = 0;

  constructor(repository: LearningProgressRepository) { this.repository = repository; }

  getSnapshot = (): LearningSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  async load(): Promise<boolean> {
    if (this.snapshot.saving) return false;
    const attempt = ++this.loadAttempt;
    this.update({ ...this.snapshot, loadState: 'loading', error: null, round: null });
    try {
      const loaded = await this.repository.load();
      if (attempt !== this.loadAttempt) return false;
      const progress = reconcileLearningReviewStates(loaded.progress, QUESTIONS);
      this.update({ progress, loadState: 'ready', saving: false, error: null, round: null });
      return true;
    } catch {
      if (attempt !== this.loadAttempt) return false;
      this.update({ ...this.snapshot, loadState: 'error', saving: false,
        error: 'Lernfortschritt konnte nicht sicher geladen werden. Die gespeicherten Daten wurden nicht verändert.' });
      return false;
    }
  }

  beginRound(stepId: string, questions: readonly QuizQuestion[], now = Date.now()): boolean {
    if (this.snapshot.loadState !== 'ready' || this.snapshot.saving) return false;
    const round = startPerfectRound(stepId, questions, now, this.snapshot.progress.awardedKeys);
    this.update({ ...this.snapshot, round });
    return true;
  }

  async answer(question: QuizQuestion, choice: number, inRound = false, now = Date.now()): Promise<AnswerResult | null> {
    if (this.snapshot.loadState !== 'ready' || this.snapshot.saving) return null;
    const committed = this.snapshot;
    const answer = answerQuestion(committed.progress, question, choice, now);
    let nextProgress = answer.progress;
    let nextRound = committed.round;
    let perfectRoundCompleted = false;
    if (inRound && nextRound) {
      nextRound = advancePerfectRound(nextRound, question.id, answer.correct, answer.alreadyAnswered, now);
      if (nextRound.complete) {
        const recorded = recordPerfectRound(nextProgress, nextRound);
        perfectRoundCompleted = recorded !== nextProgress;
        nextProgress = recorded;
      }
    }

    this.update({ ...committed, saving: true, error: null });
    try {
      await this.repository.save(nextProgress);
      this.update({ progress: nextProgress, loadState: 'ready', saving: false, error: null, round: nextRound });
      return { ...answer, progress: nextProgress, perfectRoundCompleted, round: nextRound };
    } catch {
      this.update({ ...committed, saving: false,
        error: 'Antwort konnte nicht gespeichert werden. Bitte erneut versuchen.' });
      return null;
    }
  }

  private update(snapshot: LearningSnapshot): void {
    this.snapshot = snapshot;
    for (const listener of this.listeners) listener();
  }
}
