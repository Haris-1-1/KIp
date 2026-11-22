import {
  createDefaultPersonalPreferences,
  parsePersonalPreferences,
  personalPreferencesRepository,
  type PersonalPreferences,
  type PersonalPreferencesRepository,
} from '../data/personalPreferencesRepository.ts';

export interface PersonalPreferencesSnapshot {
  readonly preferences: PersonalPreferences;
  readonly ready: boolean;
  readonly saving: boolean;
  readonly error: string | null;
}

export class PersonalPreferencesStore {
  private readonly repository: PersonalPreferencesRepository;
  private snapshot: PersonalPreferencesSnapshot = {
    preferences: createDefaultPersonalPreferences(), ready: false, saving: false, error: null,
  };
  private committed = this.snapshot.preferences;
  private readonly listeners = new Set<() => void>();
  private loadPromise: Promise<boolean> | null = null;
  private queue: Promise<void> = Promise.resolve();
  private latestRequest = 0;

  constructor(repository: PersonalPreferencesRepository) { this.repository = repository; }

  getSnapshot = (): PersonalPreferencesSnapshot => this.snapshot;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  load(): Promise<boolean> {
    if (this.snapshot.ready) return Promise.resolve(true);
    if (this.loadPromise) return this.loadPromise;
    this.loadPromise = this.repository.load().then((preferences) => {
      this.committed = preferences;
      this.update({ preferences, ready: true, saving: false, error: null });
      return true;
    }).catch(() => {
      this.update({ ...this.snapshot, ready: true, saving: false,
        error: 'Persönliche Einstellungen konnten nicht geladen werden. Der Einstieg bleibt verfügbar.' });
      return false;
    }).finally(() => { this.loadPromise = null; });
    return this.loadPromise;
  }

  async set(nextValue: PersonalPreferences): Promise<boolean> {
    const parsed = parsePersonalPreferences(nextValue);
    if (!parsed) return false;
    if (!this.snapshot.ready) await this.load();
    const request = ++this.latestRequest;
    this.update({ preferences: parsed, ready: true, saving: true, error: null });
    const write = this.queue.then(() => this.repository.save(parsed));
    const result = write.then(() => {
      this.committed = parsed;
      if (request === this.latestRequest) this.update({ preferences: parsed, ready: true, saving: false, error: null });
      return true;
    }).catch(() => {
      if (request === this.latestRequest) this.update({ preferences: this.committed, ready: true, saving: false,
        error: 'Persönliche Einstellungen konnten nicht gespeichert werden.' });
      return false;
    });
    this.queue = result.then(() => undefined);
    return result;
  }

  async drainWrites(): Promise<void> { await this.queue; }

  resetMemory(): void {
    const preferences = createDefaultPersonalPreferences();
    this.committed = preferences;
    this.latestRequest += 1;
    this.loadPromise = null;
    this.update({ preferences, ready: true, saving: false, error: null });
  }

  private update(snapshot: PersonalPreferencesSnapshot) {
    this.snapshot = snapshot;
    for (const listener of this.listeners) listener();
  }
}

export const personalPreferencesStore = new PersonalPreferencesStore(personalPreferencesRepository);
