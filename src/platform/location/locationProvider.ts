export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface LocationProvider {
  requestOneTimeLocation(): Promise<Coordinates | null>;
}

// Stadtwahl muss ohne GPS funktionieren. Keine Hintergrund-Standortverfolgung.
