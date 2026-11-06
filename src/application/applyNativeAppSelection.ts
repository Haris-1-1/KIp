import type { Settings } from '../core/types.ts';
import type { NativeAppPickerResult } from '../platform/ios/screenTimeContract.ts';

/** Applies a completed picker result to the latest settings snapshot. */
export function applyNativeAppSelection(
  current: Settings,
  result: NativeAppPickerResult,
): Settings {
  if (result.outcome === 'cancelled') return current;
  return {
    ...current,
    salahLock: { ...current.salahLock, nativeSelectionReference: result.reference },
  };
}
