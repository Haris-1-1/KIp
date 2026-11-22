import type { SalahLockPlan, SalahLockReleaseReason } from '../../engines/focus/salahLockEngine.ts';
import type { IosScreenTimeBridge, NativeAppPickerResult, ScreenTimeCapability } from '../ios/screenTimeContract.ts';

export type BlockingCapability = ScreenTimeCapability;
export type NativeAppSelection = NativeAppPickerResult;

export interface AppBlocker {
  getCapability(): Promise<BlockingCapability>;
  requestPermission(): Promise<BlockingCapability>;
  selectApps(): Promise<NativeAppSelection>;
  schedule(plan: SalahLockPlan): Promise<void>;
  release(sessionId: string, reason: SalahLockReleaseReason): Promise<void>;
  clearLocalData(): Promise<void>;
}

const unavailable: BlockingCapability = {
  authorization: 'not-determined',
  selection: 'none',
  selectionCounts: null,
  restrictions: 'unavailable',
  explanation: 'Native iPhone-Auswahl ist in diesem Build nicht verfügbar.',
};

export const unavailableBlockingCapability = unavailable;

function isCounts(value: unknown): value is { applications: number; categories: number; webDomains: number } {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const counts = value as Record<string, unknown>;
  return ['applications', 'categories', 'webDomains'].every((key) =>
    Number.isSafeInteger(counts[key]) && (counts[key] as number) >= 0 && (counts[key] as number) <= 10_000);
}

function validateCapability(value: ScreenTimeCapability): BlockingCapability {
  if (!value || !['not-determined', 'denied', 'approved'].includes(value.authorization)
    || !['none', 'selected'].includes(value.selection)
    || !['unavailable', 'unverified', 'verified'].includes(value.restrictions)
    || (value.selectionCounts !== null && !isCounts(value.selectionCounts))
    || typeof value.explanation !== 'string' || value.explanation.length < 1 || value.explanation.length > 240) {
    throw new Error('Ungültige Antwort des nativen Screen-Time-Moduls.');
  }
  return {
    ...value,
    // This adapter represents selection preparation only, never verified restrictions.
    restrictions: value.restrictions === 'unavailable' ? 'unavailable' : 'unverified',
  };
}

function validatePickerResult(value: NativeAppPickerResult): NativeAppPickerResult {
  if (value?.outcome === 'cancelled') return { outcome: 'cancelled' };
  if (value?.outcome !== 'confirmed' || !isCounts(value.counts)
    || (value.reference !== null && (typeof value.reference !== 'string'
      || value.reference.length < 1 || value.reference.length > 512
      || /[\u0000-\u001f\u007f]/u.test(value.reference)))) {
    throw new Error('Ungültiges Ergebnis der nativen App-Auswahl.');
  }
  const total = value.counts.applications + value.counts.categories + value.counts.webDomains;
  if ((total === 0) !== (value.reference === null)) {
    throw new Error('Widersprüchliches Ergebnis der nativen App-Auswahl.');
  }
  return { outcome: 'confirmed', reference: value.reference, counts: { ...value.counts } };
}

function validateReleaseResult(value: unknown): void {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Ungültige native Freigabebestätigung.');
  }
  const result = value as Record<string, unknown>;
  if (result.released !== true || result.scope !== 'ummah-os-salah-lock-only'
    || result.restrictions !== 'unverified') {
    throw new Error('Ungültige native Freigabebestätigung.');
  }
}

function validateLocalDataResetResult(value: unknown): void {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Ungültige native Löschbestätigung.');
  }
  const result = value as Record<string, unknown>;
  if (Object.keys(result).length !== 3 || result.cleared !== true
    || result.scope !== 'ummah-os-salah-lock-local-data-only'
    || result.restrictions !== 'unverified') {
    throw new Error('Ungültige native Löschbestätigung.');
  }
}

export function createIosSelectionAppBlocker(bridge: IosScreenTimeBridge): AppBlocker {
  return {
    async getCapability() { return validateCapability(await bridge.getCapability()); },
    async requestPermission() { return validateCapability(await bridge.requestAuthorization()); },
    async selectApps() { return validatePickerResult(await bridge.presentAppPicker()); },
    // Defense in depth: this preparatory adapter cannot activate restrictions.
    async schedule() { throw new Error('Native Sperren sind noch nicht verifiziert und bleiben deaktiviert.'); },
    // Release-only is safe, but cannot upgrade the unverified capability.
    async release(sessionId, reason) {
      validateReleaseResult(await bridge.cancelRestriction(sessionId, reason));
    },
    async clearLocalData() {
      validateLocalDataResetResult(await bridge.clearLocalData());
    },
  };
}

export const unavailableAppBlocker: AppBlocker = {
  async getCapability() { return unavailable; },
  async requestPermission() { return unavailable; },
  async selectApps() { throw new Error(unavailable.explanation); },
  async schedule() { throw new Error(unavailable.explanation); },
  async release() { throw new Error(unavailable.explanation); },
  async clearLocalData() { /* Dieser Build besitzt keine nativen UmmahOS-Sperrdaten. */ },
};
