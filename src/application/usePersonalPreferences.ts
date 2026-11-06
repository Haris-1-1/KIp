import { useEffect, useSyncExternalStore } from 'react';
import type { PreferredArea, QuickActionId } from '../data/personalPreferencesRepository.ts';
import { personalPreferencesStore } from './personalPreferencesStore.ts';

export function usePersonalPreferences() {
  const snapshot = useSyncExternalStore(
    personalPreferencesStore.subscribe,
    personalPreferencesStore.getSnapshot,
    personalPreferencesStore.getSnapshot,
  );
  useEffect(() => { void personalPreferencesStore.load(); }, []);

  const setQuickAction = (slot: 0 | 1, id: QuickActionId) => {
    const current = snapshot.preferences.quickActions;
    const otherSlot = slot === 0 ? 1 : 0;
    const next: [QuickActionId, QuickActionId] = [...current];
    if (current[otherSlot] === id) next[otherSlot] = current[slot];
    next[slot] = id;
    return personalPreferencesStore.set({ ...snapshot.preferences, quickActions: next });
  };
  const completeOnboarding = (preferredArea: PreferredArea) => personalPreferencesStore.set({
    ...snapshot.preferences,
    onboardingCompleted: true,
    preferredArea,
    quickActions: preferredArea === 'learning' ? ['learning', 'focus'] : ['focus', 'learning'],
  });

  return {
    ...snapshot,
    completeOnboarding,
    setQuickAction,
    setLumiFeedbackEnabled: (lumiFeedbackEnabled: boolean) => personalPreferencesStore.set({
      ...snapshot.preferences, lumiFeedbackEnabled,
    }),
  };
}

export type PersonalPreferencesApp = ReturnType<typeof usePersonalPreferences>;
