import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultSettings } from '../src/core/defaults.ts';
import {
  createFocusSessionId, finishFocus, isPaused, pauseFocus, startFocus,
  remainingSeconds, reconcileFocus, resumeFocus, shouldStartForPrayer,
} from '../src/engines/focus/focusEngine.ts';

const now = new Date('2026-10-09T12:00:00Z').getTime();

test('Session endet nach konfigurierter Dauer und kopiert die App-Auswahl', () => {
  const settings = createDefaultSettings();
  const session = startFocus(settings, now);
  settings.selectedApps.length = 0;
  assert.equal(session.endsAt, now + 15 * 60_000);
  assert.equal(session.apps.length, 2);
});

test('Ablauf funktioniert auch nach einer langen Hintergrundpause', () => {
  const session = startFocus(createDefaultSettings(), now);
  assert.equal(reconcileFocus(session, session.endsAt - 1), session);
  assert.equal(reconcileFocus(session, session.endsAt), null);
  assert.equal(reconcileFocus(session, now + 24 * 60 * 60_000), null);
  assert.equal(remainingSeconds(session, session.endsAt + 10_000), 0);
});

test('Restzeit rundet angebrochene Sekunden nach oben', () => {
  const session = startFocus(createDefaultSettings(), now);
  assert.equal(remainingSeconds(session, session.endsAt - 100), 1);
  assert.equal(remainingSeconds(null, now), 0);
});

test('Reminder und leere Auswahl starten keine Sperr-Demo', () => {
  const settings = createDefaultSettings();
  assert.throws(() => startFocus({ ...settings, mode: 'reminder' }, now));
  assert.throws(() => startFocus({ ...settings, selectedApps: [] }, now));
});

test('Ungueltige Dauer und Uhrzeit werden abgelehnt', () => {
  assert.throws(() => startFocus({ ...createDefaultSettings(), focusMinutes: -1 }, now));
  assert.throws(() => startFocus(createDefaultSettings(), NaN));
  assert.throws(() => startFocus(createDefaultSettings(), Infinity));
  assert.throws(() => startFocus(createDefaultSettings(), Number.MAX_SAFE_INTEGER));
});

test('Pause endet genau an ihrer Deadline', () => {
  assert.equal(isPaused(null, now), false);
  assert.equal(isPaused(now + 1, now), true);
  assert.equal(isPaused(now, now), false);
});

test('Pausieren friert die Restzeit ein und Fortsetzen verschiebt nur die Deadline', () => {
  const session = startFocus(createDefaultSettings(), now);
  const paused = pauseFocus(session, now + 60_000);
  assert.equal(remainingSeconds(paused, now + 10 * 60_000), 14 * 60);
  assert.equal(reconcileFocus(paused, now + 24 * 60 * 60_000), paused);
  const resumed = resumeFocus(paused, now + 6 * 60_000);
  assert.equal(resumed.endsAt, session.endsAt + 5 * 60_000);
  assert.equal(resumed.pausedDurationMs, 5 * 60_000);
  assert.equal(remainingSeconds(resumed, now + 6 * 60_000), 14 * 60);
  assert.deepEqual(finishFocus(resumed, resumed.endsAt, 'ended-early'), {
    outcome: 'completed', focusedSeconds: 15 * 60, endedAt: resumed.endsAt,
  });
});

test('Rueckwaerts verstellte Uhr verlaengert eine Pause und Fokuszeit nicht kuenstlich', () => {
  const session = startFocus(createDefaultSettings(), now);
  const paused = pauseFocus(session, now + 60_000);
  assert.throws(() => resumeFocus(paused, now - 60_000));
  assert.equal(finishFocus(paused, now + 10 * 60_000, 'ended-early').focusedSeconds, 60);
});

test('Sitzungskennungen sind begrenzt und enthalten Zeitpunkt plus Entropie', () => {
  const id = createFocusSessionId(now, 0.5);
  assert.match(id, /^focus-[a-z0-9-]+$/u);
  assert.equal(startFocus(createDefaultSettings(), now, id).id, id);
  assert.throws(() => createFocusSessionId(now, 1));
  assert.throws(() => startFocus(createDefaultSettings(), now, 'ungueltig'));
});

test('Abschlussfeedback unterscheidet Abbruch, Pause und Deadline mit tatsächlicher Dauer', () => {
  const session = startFocus(createDefaultSettings(), now);
  assert.deepEqual(finishFocus(session, now + 12_999, 'ended-early'), {
    outcome: 'ended-early', focusedSeconds: 12, endedAt: now + 12_999,
  });
  assert.equal(finishFocus(session, now + 30_000, 'paused').outcome, 'paused');
  for (const reason of ['paused', 'ended-early']) {
    for (const end of [session.endsAt, session.endsAt + 86_400_000]) {
      assert.deepEqual(finishFocus(session, end, reason), {
        outcome: 'completed', focusedSeconds: 900, endedAt: session.endsAt,
      });
    }
  }
});

test('Abschlussfeedback begrenzt rückwärts verstellte Uhr und lehnt ungültige Grenzen ab', () => {
  const session = startFocus(createDefaultSettings(), now);
  assert.deepEqual(finishFocus(session, now - 5000, 'paused'), {
    outcome: 'paused', focusedSeconds: 0, endedAt: now,
  });
  assert.throws(() => finishFocus(session, NaN, 'paused'));
  assert.throws(() => finishFocus({ ...session, endsAt: now }, now, 'paused'));
  assert.throws(() => finishFocus(session, now, 'completed'));
});

test('Scheduler-Regel respektiert Gebetsauswahl, Pause und Modus', () => {
  const settings = createDefaultSettings();
  assert.equal(shouldStartForPrayer(settings, 'fajr', null, now), true);
  assert.equal(shouldStartForPrayer(settings, 'fajr', now + 1, now), false);
  assert.equal(shouldStartForPrayer({ ...settings, enabledPrayers: [] }, 'fajr', null, now), false);
  assert.equal(shouldStartForPrayer({ ...settings, mode: 'reminder' }, 'fajr', null, now), false);
  assert.equal(shouldStartForPrayer({ ...settings, selectedApps: [] }, 'fajr', null, now), false);
});
