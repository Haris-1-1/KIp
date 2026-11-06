import {
  emptyRamadanGoals,
  setRamadanDayGoals,
  toggleRamadanGoal,
} from '../engines/ramadan/goals.ts';
import type { RamadanGoalPresetId, RamadanGoalsState } from '../features/ramadan/goalsTypes.ts';

export type RamadanGoalsLoadState = 'loading' | 'ready' | 'error';

export interface RamadanGoalsRepository {
  load(): Promise<RamadanGoalsState>;
  save(state: RamadanGoalsState): Promise<void>;
  clear(): Promise<void>;
}

export interface RamadanGoalsSnapshot {
  readonly state: RamadanGoalsState;
  readonly loadState: RamadanGoalsLoadState;
  readonly saving: boolean;
  readonly error: string | null;
}

const LOAD_ERROR = 'Tagesziele konnten nicht geladen werden. Gespeicherte Daten wurden nicht überschrieben.';
const SAVE_ERROR = 'Die Änderung konnte nicht lokal gespeichert werden.';
const CLEAR_ERROR = 'Lokale Tagesziele konnten nicht gelöscht werden.';
const SET_DAY_ERROR = 'Bitte verwende für das eigene Ziel höchstens 80 normale Schriftzeichen.';
const TOGGLE_ERROR = 'Das Tagesziel konnte nicht geändert werden.';

export class RamadanGoalsStore {
  private readonly repository: RamadanGoalsRepository;
  private snapshot: RamadanGoalsSnapshot = {
    state: emptyRamadanGoals(), loadState: 'loading', saving: false, error: null,
  };
  private readonly listeners = new Set<() => void>();
  private loadPromise: Promise<boolean> | null = null;
  private writePromise: Promise<boolean> | null = null;

  constructor(repository: RamadanGoalsRepository) { this.repository = repository; }

  getSnapshot = (): RamadanGoalsSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  load(): Promise<boolean> {
    if (this.snapshot.loadState === 'ready') return Promise.resolve(true);
    if (this.loadPromise) return this.loadPromise;
    if (this.writePromise) return Promise.resolve(false);

    this.update({ ...this.snapshot, loadState: 'loading', saving: false, error: null });
    this.loadPromise = this.repository.load().then((state) => {
      this.update({ state, loadState: 'ready', saving: false, error: null });
      return true;
    }).catch(() => {
      this.update({ ...this.snapshot, loadState: 'error', saving: false, error: LOAD_ERROR });
      return false;
    }).finally(() => { this.loadPromise = null; });
    return this.loadPromise;
  }

  setDay(
    localDate: string,
    presetIds: readonly RamadanGoalPresetId[],
    customText?: string,
  ): Promise<boolean> {
    if (!this.canWrite()) return Promise.resolve(false);
    let next: RamadanGoalsState;
    try {
      next = setRamadanDayGoals(this.snapshot.state, localDate, presetIds, customText);
    } catch {
      this.update({ ...this.snapshot, error: SET_DAY_ERROR });
      return Promise.resolve(false);
    }
    return this.persist(next, SAVE_ERROR);
  }

  toggle(localDate: string, goalId: string): Promise<boolean> {
    if (!this.canWrite()) return Promise.resolve(false);
    let next: RamadanGoalsState;
    try {
      next = toggleRamadanGoal(this.snapshot.state, localDate, goalId);
    } catch {
      this.update({ ...this.snapshot, error: TOGGLE_ERROR });
      return Promise.resolve(false);
    }
    return this.persist(next, SAVE_ERROR);
  }

  clear(): Promise<boolean> {
    if (!this.canWrite()) return Promise.resolve(false);
    this.update({ ...this.snapshot, saving: true, error: null });
    this.writePromise = this.repository.clear().then(() => {
      this.update({ state: emptyRamadanGoals(), loadState: 'ready', saving: false, error: null });
      return true;
    }).catch(() => {
      this.update({ ...this.snapshot, saving: false, error: CLEAR_ERROR });
      return false;
    }).finally(() => { this.writePromise = null; });
    return this.writePromise;
  }

  private canWrite(): boolean {
    return this.snapshot.loadState === 'ready'
      && !this.snapshot.saving
      && this.loadPromise === null
      && this.writePromise === null;
  }

  private persist(next: RamadanGoalsState, errorMessage: string): Promise<boolean> {
    this.update({ ...this.snapshot, saving: true, error: null });
    this.writePromise = this.repository.save(next).then(() => {
      this.update({ state: next, loadState: 'ready', saving: false, error: null });
      return true;
    }).catch(() => {
      this.update({ ...this.snapshot, saving: false, error: errorMessage });
      return false;
    }).finally(() => { this.writePromise = null; });
    return this.writePromise;
  }

  private update(snapshot: RamadanGoalsSnapshot): void {
    if (this.snapshot.state === snapshot.state
      && this.snapshot.loadState === snapshot.loadState
      && this.snapshot.saving === snapshot.saving
      && this.snapshot.error === snapshot.error) return;
    this.snapshot = snapshot;
    for (const listener of this.listeners) listener();
  }
}
