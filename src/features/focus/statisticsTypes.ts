export type FocusSessionOutcome = 'completed' | 'ended-early' | 'paused';

export interface FocusDayActivity {
  /** Schweizer Kalendertag, an dem die Sitzung beendet wurde. */
  day: string;
  completedSessions: number;
  endedEarlySessions: number;
  pausedSessions: number;
  /** Tatsächlich verstrichene Fokuszeit, auf volle Sekunden abgerundet. */
  focusedSeconds: number;
}

export interface FocusStatistics {
  /** Ausschliesslich lokale, tagesweise Summen; keine App-IDs oder Einzelzeitpunkte. */
  days: FocusDayActivity[];
}
