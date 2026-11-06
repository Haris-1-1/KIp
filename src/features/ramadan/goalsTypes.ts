export type RamadanGoalPresetId =
  | 'plan-day'
  | 'rest-break'
  | 'hydrate'
  | 'screen-free'
  | 'connect';

export type RamadanGoalKey = RamadanGoalPresetId | 'custom';

export type RamadanGoalItem =
  | {
    readonly kind: 'preset';
    readonly presetId: RamadanGoalPresetId;
    readonly completed: boolean;
  }
  | {
    readonly kind: 'custom';
    readonly text: string;
    readonly completed: boolean;
  };

export interface RamadanDayGoals {
  readonly localDate: string;
  readonly goals: readonly RamadanGoalItem[];
}

export interface RamadanGoalsState {
  readonly days: readonly RamadanDayGoals[];
}
