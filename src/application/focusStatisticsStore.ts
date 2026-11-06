import type { FocusSession } from '../core/types.ts';
import { finishFocus, pauseFocus, resumeFocus } from '../engines/focus/focusEngine.ts';
import type { FocusResult } from '../engines/focus/focusEngine.ts';
import { emptyFocusStatistics, recordFocusOutcome } from '../engines/focus/focusStatistics.ts';
import type { FocusPersistence } from '../data/focusStatisticsRepository.ts';
import type { FocusStatistics } from '../features/focus/statisticsTypes.ts';

interface Repository {
  load: () => Promise<FocusPersistence | null>;
  save: (value: FocusPersistence) => Promise<void>;
  clear: () => Promise<void>;
}

interface PendingFinish {
  sessionId: string;
  interruption: 'ended-early' | 'paused';
  endedAt: number;
}

export interface FocusStatisticsSnapshot {
  statistics: FocusStatistics;
  session: FocusSession | null;
  hydrated: boolean;
  available: boolean;
  busy: boolean;
  pendingCount: number;
  error: string | null;
}

/**
 * Coordinates statistics and the one active session in a single persisted value.
 * Completion aggregation and removal of exact timestamps therefore share one write.
 */
export function createFocusStatisticsStore(repository: Repository) {
  let state: FocusStatisticsSnapshot = {
    statistics: emptyFocusStatistics(), session: null, hydrated: false, available: false,
    busy: false, pendingCount: 0, error: null,
  };
  let pendingFinish: PendingFinish | null = null;
  const listeners = new Set<() => void>();
  const update = (patch: Partial<FocusStatisticsSnapshot>) => {
    state = { ...state, ...patch };
    listeners.forEach((listener) => listener());
  };

  async function load() {
    if (state.busy || state.available) return;
    update({ busy: true, error: null });
    try {
      const saved = await repository.load();
      update({
        statistics: saved?.statistics ?? emptyFocusStatistics(),
        session: saved?.session ?? null,
        available: true,
      });
    } catch {
      update({ error: 'Fokusdaten konnten nicht geladen werden. Gespeicherte Daten bleiben erhalten.' });
    } finally {
      update({ hydrated: true, busy: false });
    }
  }

  async function start(session: FocusSession): Promise<FocusSession | null> {
    if (!canStart()) return null;
    update({ busy: true, error: null });
    try {
      await repository.save({ statistics: state.statistics, session });
      update({ session, error: null });
      return session;
    } catch {
      update({ error: 'Fokuszeit konnte nicht lokal gestartet werden.' });
      return null;
    } finally {
      update({ busy: false });
    }
  }

  async function pause(sessionId: string, now: number): Promise<FocusSession | null> {
    return mutateSession(sessionId, (session) => pauseFocus(session, now),
      'Fokuszeit konnte nicht pausiert werden.');
  }

  async function resume(sessionId: string, now: number): Promise<FocusSession | null> {
    return mutateSession(sessionId, (session) => resumeFocus(session, now),
      'Fokuszeit konnte nicht fortgesetzt werden.');
  }

  async function mutateSession(
    sessionId: string,
    mutation: (session: FocusSession) => FocusSession,
    errorMessage: string,
  ): Promise<FocusSession | null> {
    if (!state.available || state.busy || !state.session || state.session.id !== sessionId) return null;
    let next: FocusSession;
    try { next = mutation(state.session); }
    catch { update({ error: errorMessage }); return null; }
    update({ busy: true, error: null });
    try {
      await repository.save({ statistics: state.statistics, session: next });
      update({ session: next });
      return next;
    } catch {
      update({ error: errorMessage });
      return null;
    } finally {
      update({ busy: false });
    }
  }

  async function finish(
    sessionId: string,
    interruption: 'ended-early' | 'paused',
    endedAt: number,
  ): Promise<FocusResult | null> {
    if (!state.available || state.busy || !state.session || state.session.id !== sessionId) return null;
    let result: FocusResult;
    let nextStatistics: FocusStatistics;
    try {
      result = finishFocus(state.session, endedAt, interruption);
      nextStatistics = recordFocusOutcome(state.statistics, state.session, result.outcome, result.endedAt);
    } catch {
      update({ error: 'Fokusabschluss ist ungültig und wurde nicht gespeichert.' });
      return null;
    }
    pendingFinish = { sessionId, interruption, endedAt };
    update({ busy: true, pendingCount: 1, error: null });
    try {
      // One atomic value: a confirmed write both books the result and removes exact timestamps.
      await repository.save({ statistics: nextStatistics, session: null });
      pendingFinish = null;
      update({ statistics: nextStatistics, session: null, pendingCount: 0, error: null });
      return result;
    } catch {
      update({
        pendingCount: 1,
        error: 'Fokusabschluss konnte nicht gespeichert werden. Du kannst das Speichern erneut versuchen.',
      });
      return null;
    } finally {
      update({ busy: false });
    }
  }

  async function retry(): Promise<FocusResult | null> {
    if (!state.available) { await load(); return null; }
    if (pendingFinish) {
      const pending = pendingFinish;
      return finish(pending.sessionId, pending.interruption, pending.endedAt);
    }
    return null;
  }

  async function clear(): Promise<boolean> {
    if (!state.available || state.busy || state.session || pendingFinish) return false;
    update({ busy: true, error: null });
    try {
      await repository.clear();
      update({ statistics: emptyFocusStatistics() });
      return true;
    } catch {
      update({ error: 'Lokale Fokus-Statistik konnte nicht gelöscht werden. Die Anzeige bleibt erhalten.' });
      return false;
    } finally {
      update({ busy: false });
    }
  }

  function canStart() {
    return state.available && !state.busy && !state.session && pendingFinish === null;
  }

  return {
    getSnapshot: () => state,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    load, start, pause, resume, finish, clear, retry, canStart,
  };
}
