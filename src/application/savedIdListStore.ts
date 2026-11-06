export type SavedIdListLoadState = 'loading' | 'ready' | 'error';

export interface SavedIdListRepository {
  load(): Promise<string[]>;
  save(ids: readonly string[]): Promise<void>;
}

export interface SavedIdListMessages {
  readonly loadError: string;
  readonly saveError: string;
}

export interface SavedIdListSnapshot {
  readonly ids: readonly string[];
  readonly loadState: SavedIdListLoadState;
  readonly saving: boolean;
  readonly error: string | null;
}

export class SavedIdListStore {
  private readonly repository: SavedIdListRepository;
  private readonly knownIds: ReadonlySet<string>;
  private readonly messages: SavedIdListMessages;
  private snapshot: SavedIdListSnapshot = {
    ids: [], loadState: 'loading', saving: false, error: null,
  };
  private readonly listeners = new Set<() => void>();
  private loadPromise: Promise<boolean> | null = null;
  private writePromise: Promise<boolean> | null = null;

  constructor(
    repository: SavedIdListRepository,
    knownIds: ReadonlySet<string>,
    messages: SavedIdListMessages,
  ) {
    this.repository = repository;
    this.knownIds = knownIds;
    this.messages = messages;
  }

  getSnapshot = (): SavedIdListSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  load(): Promise<boolean> {
    if (this.snapshot.loadState === 'ready') return Promise.resolve(true);
    if (this.loadPromise) return this.loadPromise;
    if (this.writePromise) return this.writePromise.then(() => this.load());

    this.update({ ...this.snapshot, loadState: 'loading', saving: false, error: null });
    this.loadPromise = this.repository.load().then((ids) => {
      if (!this.isValidList(ids)) throw new Error('invalid saved IDs');
      this.update({ ids: [...ids], loadState: 'ready', saving: false, error: null });
      return true;
    }).catch(() => {
      this.update({ ...this.snapshot, loadState: 'error', saving: false, error: this.messages.loadError });
      return false;
    }).finally(() => { this.loadPromise = null; });
    return this.loadPromise;
  }

  toggle(id: string): Promise<boolean> {
    if (this.snapshot.loadState !== 'ready' || this.snapshot.saving
      || this.writePromise || !this.knownIds.has(id)) return Promise.resolve(false);

    const next = this.snapshot.ids.includes(id)
      ? this.snapshot.ids.filter((item) => item !== id)
      : [...this.snapshot.ids, id];
    this.update({ ...this.snapshot, saving: true, error: null });
    this.writePromise = this.repository.save(next).then(() => {
      this.update({ ids: next, loadState: 'ready', saving: false, error: null });
      return true;
    }).catch(() => {
      this.update({ ...this.snapshot, loadState: 'ready', saving: false, error: this.messages.saveError });
      return false;
    }).finally(() => { this.writePromise = null; });
    return this.writePromise;
  }

  private isValidList(ids: readonly string[]): boolean {
    return Array.isArray(ids)
      && ids.every((id) => typeof id === 'string' && this.knownIds.has(id))
      && new Set(ids).size === ids.length;
  }

  private update(snapshot: SavedIdListSnapshot): void {
    if (this.snapshot.ids === snapshot.ids
      && this.snapshot.loadState === snapshot.loadState
      && this.snapshot.saving === snapshot.saving
      && this.snapshot.error === snapshot.error) return;
    this.snapshot = snapshot;
    for (const listener of this.listeners) listener();
  }
}
