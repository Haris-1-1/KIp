import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultSettings } from '../src/core/defaults.ts';
import {
  buildSalahLockPlan,
  failSalahLock,
  pauseSalahLock,
  reconcileSalahLock,
  releaseSalahLock,
  scheduleSalahLock,
} from '../src/engines/focus/salahLockEngine.ts';
import { createIosSelectionAppBlocker, unavailableAppBlocker } from '../src/platform/blocking/appBlocker.ts';
import { applyNativeAppSelection } from '../src/application/applyNativeAppSelection.ts';

const now = Date.UTC(2026, 9, 16, 10);
const prayerAt = now + 60 * 60_000;

function enabledSettings(overrides = {}) {
  const settings = createDefaultSettings();
  return {
    ...settings,
    ...overrides,
    salahLock: {
      nativeAutomationEnabled: true,
      nativeSelectionReference: 'native-selection:opaque-1',
      ...overrides.salahLock,
    },
  };
}

test('native Automatik ist standardmaessig aus und plant erst nach Opt-in', () => {
  assert.equal(createDefaultSettings().salahLock.nativeAutomationEnabled, false);
  assert.deepEqual(
    buildSalahLockPlan(createDefaultSettings(), 'fajr', prayerAt, now),
    { ok: false, reason: 'automation-disabled' },
  );
  const result = buildSalahLockPlan(enabledSettings(), 'fajr', prayerAt, now);
  assert.equal(result.ok, true);
  assert.equal(result.plan.selectionReference, 'native-selection:opaque-1');
  assert.equal(result.plan.endsAt, prayerAt + 15 * 60_000);
});

test('native Planung lehnt kurze Dauer, Pause, fehlende Auswahl und ungueltige Zeiten ab', () => {
  assert.equal(buildSalahLockPlan(enabledSettings({ focusMinutes: 5 }), 'fajr', prayerAt, now).reason,
    'duration-below-ios-minimum');
  assert.equal(buildSalahLockPlan(enabledSettings(), 'fajr', prayerAt, now, now + 1).reason, 'paused');
  assert.equal(buildSalahLockPlan(enabledSettings({ salahLock: { nativeSelectionReference: null } }),
    'fajr', prayerAt, now).reason, 'selection-missing');
  assert.equal(buildSalahLockPlan(enabledSettings(), 'fajr', now, now).reason, 'invalid-input');
  assert.equal(buildSalahLockPlan(enabledSettings(), 'fajr', prayerAt, Number.NaN).reason, 'invalid-input');
});

test('Laufzeit wechselt geplant, aktiv und an der Deadline sicher freigegeben', () => {
  const result = buildSalahLockPlan(enabledSettings(), 'fajr', prayerAt, now);
  const scheduled = scheduleSalahLock(result.plan);
  assert.equal(scheduled.status, 'scheduled');
  const active = reconcileSalahLock(scheduled, prayerAt, 'ready');
  assert.equal(active.status, 'active');
  assert.deepEqual(reconcileSalahLock(active, result.plan.endsAt, 'ready'), {
    status: 'released', reason: 'deadline', releasedAt: result.plan.endsAt, sessionId: result.plan.sessionId,
  });
});

test('Rechteentzug und Adapterfehler fuehren zu einer nachvollziehbaren Freigabe', () => {
  const result = buildSalahLockPlan(enabledSettings(), 'fajr', prayerAt, now);
  const scheduled = scheduleSalahLock(result.plan);
  assert.equal(reconcileSalahLock(scheduled, now, 'denied').reason, 'permission-revoked');
  assert.equal(reconcileSalahLock(scheduled, now, 'unavailable').reason, 'permission-revoked');
  assert.equal(reconcileSalahLock(scheduled, now, 'error').reason, 'adapter-error');
  assert.deepEqual(failSalahLock(now, '  OS failure  '), {
    status: 'error', message: 'OS failure', releasedAt: now,
  });
});

test('Pause, manuelle Freigabe und ungueltige Plaene sind deterministisch', () => {
  const paused = pauseSalahLock(now, now + 60_000);
  assert.equal(reconcileSalahLock(paused, now + 59_999, 'ready'), paused);
  assert.deepEqual(reconcileSalahLock(paused, now + 60_000, 'ready'), { status: 'inactive' });
  assert.deepEqual(releaseSalahLock(now, 'manual', 'session-1'), {
    status: 'released', reason: 'manual', releasedAt: now, sessionId: 'session-1',
  });
  assert.equal(scheduleSalahLock({
    sessionId: '', prayerId: 'fajr', selectionReference: '', startsAt: now, endsAt: now,
  }).status, 'error');
  assert.equal(pauseSalahLock(now, now).status, 'error');
});

test('unverbundener Adapter behauptet keine Sperre und lehnt Mutationen ab', async () => {
  assert.equal((await unavailableAppBlocker.getCapability()).restrictions, 'unavailable');
  assert.equal((await unavailableAppBlocker.requestPermission()).restrictions, 'unavailable');
  await assert.rejects(unavailableAppBlocker.selectApps(), /nicht verfügbar/);
  await assert.rejects(unavailableAppBlocker.schedule({}), /nicht verfügbar/);
  await assert.rejects(unavailableAppBlocker.release('session', 'manual'), /nicht verfügbar/);
});

test('Picker unterscheidet Abbruch, bestaetigte Leerung und opaque Auswahl', () => {
  const original = enabledSettings({ city: 'Bern' });
  assert.equal(applyNativeAppSelection(original, { outcome: 'cancelled' }), original);
  const cleared = applyNativeAppSelection(original, {
    outcome: 'confirmed', reference: null,
    counts: { applications: 0, categories: 0, webDomains: 0 },
  });
  assert.equal(cleared.city, 'Bern');
  assert.equal(cleared.salahLock.nativeSelectionReference, null);
  const selected = applyNativeAppSelection(cleared, {
    outcome: 'confirmed', reference: '7f6dc6bf-919c-4d43-a8d5-4bf66c773263',
    counts: { applications: 2, categories: 1, webDomains: 3 },
  });
  assert.equal(selected.salahLock.nativeSelectionReference, '7f6dc6bf-919c-4d43-a8d5-4bf66c773263');
  assert.equal('tokens' in selected, false);
});

test('Auswahladapter reicht nur Capability und Pickergebnis durch und sperrt nie', async () => {
  const capability = {
    authorization: 'approved', selection: 'selected',
    selectionCounts: { applications: 2, categories: 1, webDomains: 0 },
    restrictions: 'unverified', explanation: 'Auswahl bereit; Sperre nicht verifiziert.',
  };
  const picker = { outcome: 'confirmed', reference: 'opaque-reference', counts: capability.selectionCounts };
  let releaseCalls = 0;
  const adapter = createIosSelectionAppBlocker({
    async getCapability() { return capability; },
    async requestAuthorization() { return capability; },
    async presentAppPicker() { return picker; },
    async scheduleRestriction() { throw new Error('must not be called'); },
    async cancelRestriction(sessionId, reason) {
      releaseCalls += 1;
      assert.equal(sessionId, 'session');
      assert.equal(reason, 'manual');
      return { released: true, scope: 'ummah-os-salah-lock-only', restrictions: 'unverified' };
    },
  });
  assert.deepEqual(await adapter.getCapability(), capability);
  assert.deepEqual(await adapter.selectApps(), picker);
  await assert.rejects(adapter.schedule({}), /nicht verifiziert/);
  await adapter.release('session', 'manual');
  assert.equal(releaseCalls, 1);
});

test('Release-only-Adapter verlangt eine enge native Bestaetigung', async () => {
  const adapter = createIosSelectionAppBlocker({
    async getCapability() { throw new Error('unused'); },
    async requestAuthorization() { throw new Error('unused'); },
    async presentAppPicker() { throw new Error('unused'); },
    async scheduleRestriction() { throw new Error('must not be called'); },
    async cancelRestriction() {
      return { released: true, scope: 'another-store', restrictions: 'unverified' };
    },
  });
  await assert.rejects(adapter.release('session', 'manual'), /native Freigabe/);
  await assert.rejects(adapter.schedule({}), /nicht verifiziert/);
});

test('Lokale native Loeschung verlangt die enge bestaetigte UmmahOS-Grenze', async () => {
  const bridge = {
    async getCapability() { throw new Error('unused'); },
    async requestAuthorization() { throw new Error('unused'); },
    async presentAppPicker() { throw new Error('unused'); },
    async scheduleRestriction() { throw new Error('must not be called'); },
    async cancelRestriction() { throw new Error('unused'); },
    async clearLocalData() {
      return {
        cleared: true,
        scope: 'ummah-os-salah-lock-local-data-only',
        restrictions: 'unverified',
      };
    },
  };
  await createIosSelectionAppBlocker(bridge).clearLocalData();

  const invalid = createIosSelectionAppBlocker({
    ...bridge,
    async clearLocalData() {
      return {
        cleared: true,
        scope: 'ummah-os-salah-lock-local-data-only',
        restrictions: 'unverified',
        unrelatedStore: 'cleared',
      };
    },
  });
  await assert.rejects(invalid.clearLocalData(), /native Loesch|native Lösch/);
});

test('Auswahladapter validiert native Daten und kann verified nicht selbst behaupten', async () => {
  const adapter = createIosSelectionAppBlocker({
    async getCapability() {
      return {
        authorization: 'approved', selection: 'selected',
        selectionCounts: { applications: 1, categories: 0, webDomains: 0 },
        restrictions: 'verified', explanation: 'Untrusted native claim',
      };
    },
    async requestAuthorization() { throw new Error('unused'); },
    async presentAppPicker() {
      return {
        outcome: 'confirmed', reference: null,
        counts: { applications: 1, categories: 0, webDomains: 0 },
      };
    },
    async scheduleRestriction() {},
    async cancelRestriction() {
      return { released: true, scope: 'ummah-os-salah-lock-only', restrictions: 'unverified' };
    },
  });
  assert.equal((await adapter.getCapability()).restrictions, 'unverified');
  await assert.rejects(adapter.selectApps(), /Widersprüchliches/);

  const invalidCapabilityAdapter = createIosSelectionAppBlocker({
    async getCapability() {
      return { ...await adapter.getCapability(), restrictions: 'invented-state' };
    },
    async requestAuthorization() { throw new Error('unused'); },
    async presentAppPicker() { return { outcome: 'cancelled' }; },
    async scheduleRestriction() {},
    async cancelRestriction() {
      return { released: true, scope: 'ummah-os-salah-lock-only', restrictions: 'unverified' };
    },
  });
  await assert.rejects(invalidCapabilityAdapter.getCapability(), /Ungültige Antwort/);
});
