import {
  parseThemePreference,
  themePreferenceRepository,
  type ThemePreference,
  type ThemePreferenceRepository,
} from '../data/themePreferenceRepository.ts';

const LOAD_ERROR = 'Die Darstellungseinstellung konnte nicht geladen werden. Systemdarstellung ist aktiv.';
const SAVE_ERROR = 'Die Darstellung konnte nicht dauerhaft gespeichert werden. Bitte versuche es erneut.';

export interface ThemePreferenceSnapshot {
  readonly preference: ThemePreference | null;
  readonly error: string | null;
}

export class ThemePreferenceStore {
  private readonly repository: ThemePreferenceRepository;
  private snapshot: ThemePreferenceSnapshot = { preference: null, error: null };
  private committedPreference: ThemePreference = 'system';
  private readonly listeners = new Set<() => void>();
  private loadPromise: Promise<boolean> | null = null;
  private initialized = false;
  private loadSucceeded = false;
  private latestRequest = 0;
  private writeQueue: Promise<void> = Promise.resolve();
  private latestPending: { preference: ThemePreference; promise: Promise<void> } | null = null;

  constructor(repository: ThemePreferenceRepository) {
    this.repository = repository;
  }

  getSnapshot = (): ThemePreferenceSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  load(): Promise<boolean> {
    if (this.initialized) return Promise.resolve(this.loadSucceeded);
    if (this.loadPromise) return this.loadPromise;

    const requestAtStart = this.latestRequest;
    this.loadPromise = this.repository.load().then((stored) => {
      this.committedPreference = stored;
      this.initialized = true;
      this.loadSucceeded = true;
      this.update({
        preference: this.latestRequest === requestAtStart ? stored : this.snapshot.preference,
        error: null,
      });
      return true;
    }).catch(() => {
      this.committedPreference = 'system';
      this.initialized = true;
      this.loadSucceeded = false;
      const hasExplicitSelection = this.latestRequest !== requestAtStart;
      this.update({
        preference: hasExplicitSelection ? this.snapshot.preference : 'system',
        error: hasExplicitSelection ? null : LOAD_ERROR,
      });
      return false;
    });
    return this.loadPromise;
  }

  setPreference(nextValue: unknown): Promise<void> {
    const next = parseThemePreference(nextValue);
    if (this.snapshot.preference === next && this.snapshot.error === null) {
      if (this.latestPending?.preference === next) return this.latestPending.promise;
      if (this.initialized && this.committedPreference === next) return Promise.resolve();
    }

    const initialization = this.load();
    const request = ++this.latestRequest;
    this.update({ preference: next, error: null });

    const promise = initialization.then(() => this.enqueueSave(request, next));
    this.latestPending = { preference: next, promise };
    return promise;
  }

  async drainWrites(): Promise<void> {
    if (this.loadPromise) await this.loadPromise;
    while (this.latestPending) await this.latestPending.promise;
    await this.writeQueue;
  }

  resetMemory(): void {
    this.committedPreference = 'system';
    this.initialized = true;
    this.loadSucceeded = true;
    this.latestPending = null;
    this.update({ preference: 'system', error: null });
  }

  private enqueueSave(request: number, next: ThemePreference): Promise<void> {
    const write = this.writeQueue.then(() => this.repository.save(next));
    const result = write.then(() => {
      this.committedPreference = next;
      if (request !== this.latestRequest) return;
      this.latestPending = null;
      this.update({ preference: next, error: null });
    }).catch(() => {
      if (request !== this.latestRequest) return;
      this.latestPending = null;
      this.update({ preference: this.committedPreference, error: SAVE_ERROR });
    });
    this.writeQueue = result;
    return result;
  }

  private update(snapshot: ThemePreferenceSnapshot): void {
    if (this.snapshot.preference === snapshot.preference && this.snapshot.error === snapshot.error) return;
    this.snapshot = snapshot;
    for (const listener of this.listeners) listener();
  }
}

// A shared instance keeps initialization and pending writes intact when React
// remounts the provider, for example during development Strict Mode checks.
export const themePreferenceStore = new ThemePreferenceStore(themePreferenceRepository);
