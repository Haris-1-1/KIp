import type { CompanionRepository } from '../data/companionRepository.ts';
import { DEFAULT_COMPANION, type CompanionAppearance, type CompanionSlot } from '../features/gamification/companion.ts';
import {
  assertCompanionXp,
  canEquipCompanionItem,
  normalizeCompanionName,
  resolveCompanionAppearance,
} from '../engines/gamification/companion.ts';

export type CompanionLoadState = 'loading' | 'ready' | 'error';

export interface CompanionSnapshot {
  readonly appearance: CompanionAppearance;
  readonly loadState: CompanionLoadState;
  readonly saving: boolean;
  readonly error: string | null;
}

export class CompanionStore {
  private readonly repository: CompanionRepository;
  private committedAppearance: CompanionAppearance = { ...DEFAULT_COMPANION };
  private xp = 0;
  private learningReady = false;
  private snapshot: CompanionSnapshot = {
    appearance: { ...DEFAULT_COMPANION }, loadState: 'loading', saving: false, error: null,
  };
  private readonly listeners = new Set<() => void>();
  private loadAttempt = 0;

  constructor(repository: CompanionRepository) { this.repository = repository; }

  getSnapshot = (): CompanionSnapshot => this.snapshot;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  setLearningContext(xp: number, learningReady: boolean): void {
    assertCompanionXp(xp);
    const changed = this.xp !== xp;
    this.xp = xp;
    this.learningReady = learningReady;
    if (changed) this.update({ ...this.snapshot, appearance: resolveCompanionAppearance(this.committedAppearance, xp) });
  }

  async load(): Promise<boolean> {
    if (this.snapshot.saving) return false;
    const attempt = ++this.loadAttempt;
    this.update({ ...this.snapshot, loadState: 'loading', error: null });
    try {
      const appearance = await this.repository.load();
      if (attempt !== this.loadAttempt) return false;
      this.committedAppearance = appearance;
      this.update({
        appearance: resolveCompanionAppearance(appearance, this.xp),
        loadState: 'ready', saving: false, error: null,
      });
      return true;
    } catch {
      if (attempt !== this.loadAttempt) return false;
      this.update({
        ...this.snapshot,
        loadState: 'error',
        saving: false,
        error: 'Companion konnte nicht sicher geladen werden. Gespeicherte Daten wurden nicht veraendert.',
      });
      return false;
    }
  }

  async equip(slot: CompanionSlot, id: string): Promise<boolean> {
    if (!this.canWrite() || !canEquipCompanionItem(slot, id, this.xp)) return false;
    return this.save({ ...this.committedAppearance, [slot]: id });
  }

  async rename(name: string): Promise<boolean> {
    if (!this.canWrite()) return false;
    let normalized: string;
    try { normalized = normalizeCompanionName(name); }
    catch { return false; }
    return this.save({ ...this.committedAppearance, name: normalized });
  }

  private canWrite(): boolean {
    return this.snapshot.loadState === 'ready' && !this.snapshot.saving && this.learningReady;
  }

  private async save(next: CompanionAppearance): Promise<boolean> {
    const committed = this.committedAppearance;
    this.update({ ...this.snapshot, saving: true, error: null });
    try {
      await this.repository.save(next);
      this.committedAppearance = next;
      this.update({
        appearance: resolveCompanionAppearance(next, this.xp),
        loadState: 'ready', saving: false, error: null,
      });
      return true;
    } catch {
      this.committedAppearance = committed;
      this.update({
        ...this.snapshot,
        appearance: resolveCompanionAppearance(committed, this.xp),
        saving: false,
        error: 'Companion-Aenderung konnte nicht gespeichert werden. Bitte erneut versuchen.',
      });
      return false;
    }
  }

  private update(snapshot: CompanionSnapshot): void {
    this.snapshot = snapshot;
    for (const listener of this.listeners) listener();
  }
}
