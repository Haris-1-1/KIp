import type { SalahLockPlan, SalahLockReleaseReason } from '../../engines/focus/salahLockEngine.ts';

export type ScreenTimeAuthorization = 'not-determined' | 'denied' | 'approved';
export type RestrictionCapability = 'unavailable' | 'unverified' | 'verified';

export interface NativeSelectionCounts {
  readonly applications: number;
  readonly categories: number;
  readonly webDomains: number;
}

export type NativeAppPickerResult =
  | { readonly outcome: 'cancelled' }
  | {
    readonly outcome: 'confirmed';
    /** Null means that the user explicitly confirmed an empty selection. */
    readonly reference: string | null;
    readonly counts: NativeSelectionCounts;
  };

export interface ScreenTimeCapability {
  readonly authorization: ScreenTimeAuthorization;
  readonly selection: 'none' | 'selected';
  readonly selectionCounts: NativeSelectionCounts | null;
  /** Authorization and a selection alone never make restrictions verified. */
  readonly restrictions: RestrictionCapability;
  readonly explanation: string;
}

export interface NativeRestrictionReleaseResult {
  readonly released: true;
  /** Confirmation applies only to UmmahOS's fixed named ManagedSettings store. */
  readonly scope: 'ummah-os-salah-lock-only';
  readonly restrictions: 'unverified';
}

export interface NativeLocalDataResetResult {
  readonly cleared: true;
  /** Confirmation covers only UmmahOS's fixed native Salah-lock data. */
  readonly scope: 'ummah-os-salah-lock-local-data-only';
  readonly restrictions: 'unverified';
}

/** FamilyActivitySelection and every token stay in Swift. */
export interface IosScreenTimeBridge {
  getCapability(): Promise<ScreenTimeCapability>;
  requestAuthorization(): Promise<ScreenTimeCapability>;
  presentAppPicker(): Promise<NativeAppPickerResult>;
  scheduleRestriction(plan: SalahLockPlan): Promise<void>;
  cancelRestriction(
    sessionId: string,
    reason: SalahLockReleaseReason,
  ): Promise<NativeRestrictionReleaseResult>;
  clearLocalData(): Promise<NativeLocalDataResetResult>;
}
