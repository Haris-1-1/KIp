import { requireOptionalNativeModule } from 'expo-modules-core';
import type { IosScreenTimeBridge } from '../ios/screenTimeContract';
import { createIosSelectionAppBlocker, unavailableAppBlocker } from './appBlocker';

const nativeBridge = requireOptionalNativeModule<IosScreenTimeBridge>('UmmahOSSalahLock');

// Expo Go has no local module and therefore uses the honest unavailable fallback.
export const appBlocker = nativeBridge ? createIosSelectionAppBlocker(nativeBridge) : unavailableAppBlocker;
