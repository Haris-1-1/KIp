import { COMPANION_KEY } from '../data/companionRepository.ts';
import { FOCUS_STATISTICS_KEY } from '../data/focusStatisticsRepository.ts';
import { KNOWLEDGE_BOOKMARKS_KEY } from '../data/knowledgeBookmarksRepository.ts';
import { LEARNING_PROGRESS_KEY } from '../data/learningProgressRepository.ts';
import { MOSQUE_FAVORITES_KEY } from '../data/mosqueFavoritesRepository.ts';
import { PERSONAL_PREFERENCES_KEY } from '../data/personalPreferencesRepository.ts';
import { RAMADAN_GOALS_KEY } from '../data/ramadanGoalsRepository.ts';
import { SETTINGS_KEY } from '../data/settingsRepository.ts';
import { THEME_PREFERENCE_KEY } from '../data/themePreferenceRepository.ts';

export const UMMAH_OS_STORAGE_KEYS = [
  SETTINGS_KEY,
  THEME_PREFERENCE_KEY,
  PERSONAL_PREFERENCES_KEY,
  LEARNING_PROGRESS_KEY,
  COMPANION_KEY,
  FOCUS_STATISTICS_KEY,
  MOSQUE_FAVORITES_KEY,
  KNOWLEDGE_BOOKMARKS_KEY,
  RAMADAN_GOALS_KEY,
] as const;

interface ResetStorage {
  multiRemove(keys: readonly string[]): Promise<void>;
  multiGet(keys: readonly string[]): Promise<readonly (readonly [string, string | null])[]>;
}

interface ResetPorts {
  storage: ResetStorage;
  canReset(): { allowed: true } | { allowed: false; message: string };
  drainWrites(): Promise<void>;
  cancelOwnedPrayerNotifications(): Promise<void>;
  clearNativeLocalData(): Promise<void>;
  onResetLock(): void;
  onAbortBeforeDestructive(): void;
  onDestructivePhase(): void;
  resetMemory(): Promise<void> | void;
}

export type LocalDataResetResult =
  | { status: 'success'; message: string }
  | { status: 'blocked'; message: string }
  | { status: 'failed'; message: string; destructivePhaseStarted: boolean };

export function createLocalDataResetCoordinator(ports: ResetPorts) {
  let inFlight: Promise<LocalDataResetResult> | null = null;

  function reset(): Promise<LocalDataResetResult> {
    if (inFlight) return inFlight;
    inFlight = run().finally(() => { inFlight = null; });
    return inFlight;
  }

  async function run(): Promise<LocalDataResetResult> {
    let destructivePhaseStarted = false;
    let resetLocked = false;
    try {
      const initial = ports.canReset();
      if (!initial.allowed) return { status: 'blocked', message: initial.message };
      resetLocked = true;
      ports.onResetLock();
      await ports.drainWrites();
      const afterDrain = ports.canReset();
      if (!afterDrain.allowed) {
        ports.onAbortBeforeDestructive();
        resetLocked = false;
        return { status: 'blocked', message: afterDrain.message };
      }
      ports.onDestructivePhase();
      destructivePhaseStarted = true;
      await ports.cancelOwnedPrayerNotifications();
      await ports.clearNativeLocalData();
      await ports.storage.multiRemove(UMMAH_OS_STORAGE_KEYS);
      const remaining = await ports.storage.multiGet(UMMAH_OS_STORAGE_KEYS);
      const expected = new Set<string>(UMMAH_OS_STORAGE_KEYS);
      const returned = new Set<string>();
      const complete = remaining.length === UMMAH_OS_STORAGE_KEYS.length
        && remaining.every((entry) => {
          if (!Array.isArray(entry) || entry.length !== 2) return false;
          const [key, value] = entry;
          if (!expected.has(key) || returned.has(key) || value !== null) return false;
          returned.add(key);
          return true;
        })
        && returned.size === expected.size;
      if (!complete) {
        throw new Error('Mindestens ein lokaler UmmahOS-Wert ist noch vorhanden.');
      }
      await ports.resetMemory();
      return {
        status: 'success',
        message: 'Alle lokalen UmmahOS-Daten wurden vollständig gelöscht.',
      };
    } catch {
      if (resetLocked) {
        try { ports.onAbortBeforeDestructive(); } catch { /* Ergebnis bleibt fehlgeschlagen. */ }
      }
      return {
        status: 'failed',
        destructivePhaseStarted,
        message: 'Die lokalen UmmahOS-Daten konnten nicht vollständig gelöscht werden. Bitte erneut versuchen.',
      };
    }
  }

  return { reset };
}
