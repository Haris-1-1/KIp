import { useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { createDefaultSettings } from '../core/defaults';
import { swissDay } from '../core/swissCalendar';
import type { FocusSession, Settings } from '../core/types';
import { loadSettings, saveSettings } from '../data/settingsRepository';
import { createFocusSessionId, isPaused, reconcileFocus, startFocus } from '../engines/focus/focusEngine';
import type { FocusResult } from '../engines/focus/focusEngine';
import {
  buildSalahLockPlan,
  failSalahLock,
  pauseSalahLock,
  reconcileSalahLock,
  releaseSalahLock,
  scheduleSalahLock,
} from '../engines/focus/salahLockEngine';
import type { SalahLockRuntimeState } from '../engines/focus/salahLockEngine';
import { createSwissPrayerProvider, getNextPrayer, getPrayerTimesForDays } from '../engines/prayer/swissPrayerProvider';
import { buildPrayerNotificationPlan } from '../engines/prayer/prayerNotificationPlan';
import type { BlockingCapability } from '../platform/blocking/appBlocker';
import { appBlocker } from '../platform/blocking/currentAppBlocker';
import { notificationScheduler } from '../platform/notifications/currentNotificationScheduler';
import type { NotificationPermission } from '../platform/notifications/notificationScheduler';
import { parseSettings } from '../security/validateSettings';
import { useFocusStatistics } from './useFocusStatistics';
import { applyNativeAppSelection } from './applyNativeAppSelection';

export function useUmmahApp() {
  const [settings, setSettings] = useState(createDefaultSettings);
  const [hadStoredSettings, setHadStoredSettings] = useState(false);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [lastFocusResult, setLastFocusResult] = useState<FocusResult | null>(null);
  const [pauseUntil, setPauseUntil] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>(
    notificationScheduler.supported ? 'undetermined' : 'unavailable',
  );
  const [notificationSchedule, setNotificationSchedule] = useState<{
    status: 'idle' | 'syncing' | 'scheduled' | 'failed'; count: number; through: number | null;
  }>({ status: 'idle', count: 0, through: null });
  const [blockingCapability, setBlockingCapability] = useState<BlockingCapability>({
    authorization: 'not-determined', selection: 'none', selectionCounts: null,
    restrictions: 'unavailable', explanation: 'Native iPhone-Auswahl wird geprüft.',
  });
  const [salahLockState, setSalahLockState] = useState<SalahLockRuntimeState>({ status: 'inactive' });
  const saveQueue = useRef(Promise.resolve());
  const notificationQueue = useRef(Promise.resolve());
  const notificationSyncVersion = useRef(0);
  const blockerQueue = useRef(Promise.resolve());
  const blockerSyncVersion = useRef(0);
  const blockerScheduleAttempt = useRef<string | null>(null);
  const blockerReleaseAttempt = useRef<string | null>(null);
  const salahLockStateRef = useRef<SalahLockRuntimeState>(salahLockState);
  const sessionRef = useRef<FocusSession | null>(null);
  const settingsRef = useRef(settings);
  const focusActivity = useFocusStatistics();

  useEffect(() => { salahLockStateRef.current = salahLockState; }, [salahLockState]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { sessionRef.current = focusActivity.session; }, [focusActivity.session]);

  useEffect(() => {
    const restored = focusActivity.session;
    const time = Date.now();
    if (focusActivity.ready && restored && restored.pausedAt === null && time >= restored.endsAt) {
      setNow(time);
      void finishDemo(restored, 'ended-early', time);
    }
  }, [focusActivity.ready, focusActivity.session]);

  useEffect(() => {
    let alive = true;
    loadSettings().then((saved) => {
      if (alive) setHadStoredSettings(Boolean(saved));
      if (alive && saved) {
        settingsRef.current = saved;
        setSettings(saved);
      }
    }).catch(() => {
      if (alive) setNotice('Lokale Einstellungen konnten nicht geladen werden.');
    }).finally(() => { if (alive) setReady(true); });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let alive = true;
    appBlocker.getCapability().then((capability) => {
      if (alive) setBlockingCapability(capability);
    }).catch(() => {
      if (alive) setBlockingCapability((current) => ({ ...current, restrictions: 'unavailable', explanation: 'Screen-Time-Status konnte nicht gelesen werden.' }));
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    let alive = true;
    notificationScheduler.getPermission().then((permission) => {
      if (alive) setNotificationPermission(permission);
    }).catch(() => {
      if (alive) setNotice('Benachrichtigungsstatus konnte nicht gelesen werden.');
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    const tick = () => {
      const time = Date.now();
      setNow(time);
      const current = sessionRef.current;
      if (current && !reconcileFocus(current, time)) void finishDemo(current, 'ended-early', time);
      setPauseUntil((current) => isPaused(current, time) ? current : null);
    };
    const timer = setInterval(tick, 1000);
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        tick();
        notificationScheduler.getPermission().then(setNotificationPermission).catch(() => {
          setNotice('Benachrichtigungsstatus konnte nicht gelesen werden.');
        });
        appBlocker.getCapability().then(setBlockingCapability).catch(() => {
          setBlockingCapability((current) => ({ ...current, restrictions: 'unavailable', explanation: 'Screen-Time-Status konnte nicht gelesen werden.' }));
        });
      }
    });
    return () => { clearInterval(timer); listener.remove(); };
  }, []);

  function updateSettings(next: Settings): Promise<boolean> {
    const validated = parseSettings(next);
    if (!ready || !validated) return Promise.resolve(false);
    setSettings(validated);
    settingsRef.current = validated;
    // Schreibvorgaenge der Reihe nach: schnelle Klicks duerfen alte Werte nicht nachschreiben.
    const result = saveQueue.current.then(() => saveSettings(validated)).then(() => true).catch(() => {
      setNotice('Änderung gilt in der App, konnte aber nicht gespeichert werden.');
      return false;
    });
    saveQueue.current = result.then(() => undefined);
    return result;
  }

  function patchCurrentSettings(patch: (current: Settings) => Settings) {
    updateSettings(patch(settingsRef.current));
  }

  useEffect(() => {
    if (!ready || (blockingCapability.authorization === 'approved'
      && blockingCapability.selection === 'selected')) return;
    if (settingsRef.current.salahLock.nativeSelectionReference === null) return;
    patchCurrentSettings((current) => ({
      ...current,
      salahLock: { ...current.salahLock, nativeSelectionReference: null },
    }));
  }, [ready, blockingCapability.authorization, blockingCapability.selection]);

  async function startDemo() {
    const time = Date.now();
    if (!ready || !focusActivity.canStart() || isPaused(pauseUntil, time) || sessionRef.current) return;
    setNow(time);
    try {
      const next = startFocus(settings, time, createFocusSessionId(time, Math.random()));
      const confirmed = await focusActivity.start(next);
      if (confirmed) {
        sessionRef.current = confirmed;
        setLastFocusResult(null);
        setNotice(null);
      }
    }
    catch (error) { setNotice(error instanceof Error ? error.message : 'Start fehlgeschlagen.'); }
  }

  async function finishDemo(
    current: FocusSession,
    interruption: 'ended-early' | 'paused',
    endedAt: number,
  ) {
    if (sessionRef.current?.id !== current.id) return;
    const result = await focusActivity.finish(current.id, interruption, endedAt);
    if (!result) return;
    sessionRef.current = null;
    setLastFocusResult(result);
  }

  function endDemo() {
    const current = sessionRef.current;
    if (!current) return;
    const time = Date.now();
    setNow(time);
    void finishDemo(current, 'ended-early', time);
  }

  async function pauseDemo() {
    const current = sessionRef.current;
    if (!current || current.pausedAt !== null) return;
    const time = Date.now();
    setNow(time);
    const confirmed = await focusActivity.pause(current.id, time);
    if (confirmed) sessionRef.current = confirmed;
  }

  async function resumeDemo() {
    const current = sessionRef.current;
    if (!current || current.pausedAt === null) return;
    const time = Date.now();
    setNow(time);
    const confirmed = await focusActivity.resume(current.id, time);
    if (confirmed) sessionRef.current = confirmed;
  }

  // Prayer times are minute-granular. Keep the live countdown at one-second
  // precision, but do not repeat the astronomical calculations on every tick.
  const currentMinute = Math.floor(now / 60_000);
  const currentSwissDay = useMemo(() => swissDay(now), [currentMinute]);
  const prayerProvider = useMemo(
    () => createSwissPrayerProvider(settings.city, settings.prayerCalculationMethodId),
    [settings.city, settings.prayerCalculationMethodId],
  );
  const times = useMemo(
    () => prayerProvider.getTimes(new Date(now)),
    [currentSwissDay, prayerProvider],
  );
  const nextPrayer = useMemo(
    () => getNextPrayer(prayerProvider, now),
    [currentMinute, prayerProvider],
  );
  const notificationPlanHorizonDays = 2;
  const notificationPlanningTimes = useMemo(
    () => getPrayerTimesForDays(prayerProvider, new Date(now), notificationPlanHorizonDays),
    [currentSwissDay, prayerProvider],
  );
  const notificationPlan = useMemo(
    () => buildPrayerNotificationPlan(
      notificationPlanningTimes,
      settings.prayerNotifications,
      now,
    ),
    [currentMinute, notificationPlanningTimes, settings.prayerNotifications],
  );
  const notificationPlanKey = notificationPlan.map((item) => item.id).join('|');

  useEffect(() => {
    const version = ++notificationSyncVersion.current;
    if (!ready || notificationPermission !== 'granted') {
      setNotificationSchedule({ status: 'idle', count: 0, through: null });
      return;
    }
    setNotificationSchedule({ status: 'syncing', count: 0, through: null });
    // Schnelle Settings-/Stadtwechsel duerfen sich beim Ersetzen nicht ueberholen.
    notificationQueue.current = notificationQueue.current
      .then(() => notificationScheduler.replacePrayerNotifications(notificationPlan))
      .then(() => {
        if (notificationSyncVersion.current !== version) return;
        setNotificationSchedule({
          status: 'scheduled',
          count: notificationPlan.length,
          through: notificationPlan.length ? Math.max(...notificationPlan.map((item) => item.scheduledAt)) : null,
        });
      })
      .catch((error) => {
        if (notificationSyncVersion.current !== version) return;
        setNotificationSchedule({ status: 'failed', count: 0, through: null });
        setNotice(error instanceof Error ? error.message : 'Gebets-Benachrichtigungen konnten nicht geplant werden.');
      });
  }, [ready, notificationPermission, notificationPlanKey]);

  const salahLockPlan = buildSalahLockPlan(settings, nextPrayer.id, nextPrayer.at, now, pauseUntil);
  const salahLockPlanKey = salahLockPlan.ok
    ? `${salahLockPlan.plan.sessionId}|${salahLockPlan.plan.selectionReference}|${salahLockPlan.plan.endsAt}`
    : `rejected:${salahLockPlan.reason}`;

  useEffect(() => {
    const runtimeCapability = blockingCapability.restrictions === 'verified' ? 'ready'
      : blockingCapability.restrictions === 'unverified' ? 'unverified' : 'unavailable';
    setSalahLockState((current) => reconcileSalahLock(current, now, runtimeCapability));
  }, [now, blockingCapability.restrictions]);

  useEffect(() => {
    const version = ++blockerSyncVersion.current;
    if (!ready) return;
    const current = salahLockStateRef.current;
    if ((current.status === 'scheduled' || current.status === 'active')
      && current.plan.startsAt <= now && now < current.plan.endsAt) {
      if (blockingCapability.restrictions !== 'verified') return;
      const currentPlanStillAllowed = settings.salahLock.nativeAutomationEnabled
        && settings.salahLock.nativeSelectionReference === current.plan.selectionReference
        && settings.enabledPrayers.includes(current.plan.prayerId)
        && settings.mode !== 'reminder'
        && settings.focusMinutes >= 15
        && current.plan.endsAt === current.plan.startsAt + settings.focusMinutes * 60_000
        && !isPaused(pauseUntil, now);
      if (currentPlanStillAllowed) return;
      blockerScheduleAttempt.current = null;
      setSalahLockState(releaseSalahLock(Date.now(), 'configuration-changed', current.plan.sessionId));
      return;
    }
    if (!salahLockPlan.ok) {
      blockerScheduleAttempt.current = null;
      if (current.status === 'scheduled' || current.status === 'active') {
        setSalahLockState(releaseSalahLock(Date.now(), 'configuration-changed', current.plan.sessionId));
      }
      return;
    }
    if (blockingCapability.restrictions !== 'verified') return;
    if ((current.status === 'scheduled' || current.status === 'active')
      && current.plan.sessionId === salahLockPlan.plan.sessionId
      && current.plan.selectionReference === salahLockPlan.plan.selectionReference) return;
    if (blockerScheduleAttempt.current === salahLockPlanKey) return;
    blockerScheduleAttempt.current = salahLockPlanKey;
    const plan = salahLockPlan.plan;
    const previous = current.status === 'scheduled' || current.status === 'active' ? current.plan : null;
    blockerQueue.current = blockerQueue.current.then(async () => {
      if (previous && (previous.sessionId !== plan.sessionId
        || previous.selectionReference !== plan.selectionReference
        || previous.endsAt !== plan.endsAt)) {
        await appBlocker.release(previous.sessionId, 'configuration-changed');
      }
      await appBlocker.schedule(plan);
    }).then(async () => {
      if (blockerSyncVersion.current !== version) {
        await appBlocker.release(plan.sessionId, 'configuration-changed');
        return;
      }
      setSalahLockState(scheduleSalahLock(plan));
    }).catch((error) => {
      if (blockerSyncVersion.current !== version) return;
      blockerScheduleAttempt.current = null;
      setSalahLockState(failSalahLock(Date.now(), error instanceof Error ? error.message : 'Native Planung fehlgeschlagen.'));
    });
  }, [ready, salahLockPlanKey, blockingCapability.restrictions, salahLockState.status]);

  useEffect(() => {
    if (salahLockState.status !== 'released' || !salahLockState.sessionId) return;
    const key = `${salahLockState.sessionId}|${salahLockState.reason}|${salahLockState.releasedAt}`;
    if (blockerReleaseAttempt.current === key) return;
    blockerReleaseAttempt.current = key;
    blockerQueue.current = blockerQueue.current
      .then(() => appBlocker.release(salahLockState.sessionId!, salahLockState.reason))
      .catch((error) => {
        setSalahLockState(failSalahLock(Date.now(), error instanceof Error ? error.message : 'Native Freigabe fehlgeschlagen.'));
      });
  }, [salahLockState]);

  async function requestNotificationPermission() {
    if (!notificationScheduler.supported) return;
    try {
      const permission = await notificationScheduler.requestPermission();
      setNotificationPermission(permission);
      if (permission === 'denied') {
        setNotice('Benachrichtigungen wurden nicht erlaubt. Du kannst sie in den Geräte-Einstellungen freigeben.');
      } else if (permission === 'granted') {
        setNotice(null);
      }
    } catch {
      setNotice('Benachrichtigungsberechtigung konnte nicht angefragt werden.');
    }
  }

  async function requestBlockingPermission() {
    try {
      setBlockingCapability(await appBlocker.requestPermission());
    } catch {
      setBlockingCapability((current) => ({ ...current, restrictions: 'unavailable', explanation: 'Screen-Time-Berechtigung konnte nicht angefragt werden.' }));
    }
  }

  async function selectNativeApps() {
    try {
      const selection = await appBlocker.selectApps();
      if (selection.outcome === 'cancelled') return;
      // Read the latest settings after await; do not restore a stale snapshot.
      patchCurrentSettings((current) => applyNativeAppSelection(current, selection));
      setBlockingCapability(await appBlocker.getCapability());
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Native App-Auswahl ist nicht verfügbar.');
    }
  }

  function releaseNativeLock() {
    const current = salahLockStateRef.current;
    const sessionId = current.status === 'scheduled' || current.status === 'active' ? current.plan.sessionId : null;
    setSalahLockState(releaseSalahLock(Date.now(), 'manual', sessionId));
  }

  async function pauseForHour() {
    const time = Date.now();
    const current = salahLockStateRef.current;
    if (current.status === 'scheduled' || current.status === 'active') {
      const plan = current.plan;
      blockerQueue.current = blockerQueue.current
        .then(() => appBlocker.release(plan.sessionId, 'paused'))
        .catch((error) => {
          setSalahLockState(failSalahLock(Date.now(), error instanceof Error ? error.message : 'Native Freigabe fehlgeschlagen.'));
        });
    }
    const demoSession = sessionRef.current;
    if (demoSession) {
      await finishDemo(demoSession, 'paused', time);
    }
    setPauseUntil(time + 60 * 60_000);
    setSalahLockState(pauseSalahLock(time, time + 60 * 60_000));
  }

  function resume() {
    setPauseUntil(null);
    setSalahLockState({ status: 'inactive' });
  }

  async function retryFocusStatistics() {
    const result = await focusActivity.retry();
    if (result) {
      sessionRef.current = null;
      setLastFocusResult(result);
    }
  }

  return {
    settings, hadStoredSettings, ready: ready && focusActivity.ready, now, session: focusActivity.session, lastFocusResult, pauseUntil,
    notice,
    focusStatistics: focusActivity.statistics,
    focusStatisticsAvailable: focusActivity.available,
    focusStatisticsBusy: focusActivity.busy,
    focusStatisticsPendingCount: focusActivity.pendingCount,
    focusStatisticsError: focusActivity.error,
    retryFocusStatistics,
    times,
    nextPrayer,
    prayerMethod: prayerProvider.method,
    notificationPlan,
    notificationSchedule,
    notificationPlanHorizonDays,
    notificationDeliveryAvailable: notificationScheduler.supported,
    notificationPermission,
    blockingCapability,
    salahLockPlan,
    salahLockState,
    paused: isPaused(pauseUntil, now),
    updateSettings, requestNotificationPermission, requestBlockingPermission, selectNativeApps,
    startDemo, pauseDemo, resumeDemo, pauseForHour, releaseNativeLock,
    endDemo,
    clearFocusStatistics: () => sessionRef.current ? Promise.resolve(false) : focusActivity.clear(),
    resume,
  };
}

export type UmmahApp = ReturnType<typeof useUmmahApp>;
