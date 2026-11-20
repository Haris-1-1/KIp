export interface SwissCity {
  readonly name: string;
  readonly canton: string;
  readonly latitude: number;
  readonly longitude: number;
}

// Gerundete WGS84-Zentrumskoordinaten fuer die Offline-Berechnung.
// Quelle und Abrufweg: swisstopo GeoAdmin SearchServer, sr=4326, origin=gg25.
// https://api3.geo.admin.ch/services/sdiservices.html#search
export const SWISS_CITIES = [
  { name: 'Zürich', canton: 'ZH', latitude: 47.3772, longitude: 8.5273 },
  { name: 'Winterthur', canton: 'ZH', latitude: 47.4991, longitude: 8.7202 },
  { name: 'Basel', canton: 'BS', latitude: 47.5546, longitude: 7.5903 },
  { name: 'Bern', canton: 'BE', latitude: 46.9546, longitude: 7.4207 },
  { name: 'Genève', canton: 'GE', latitude: 46.2046, longitude: 6.1425 },
  { name: 'Lausanne', canton: 'VD', latitude: 46.5287, longitude: 6.6385 },
  { name: 'Lugano', canton: 'TI', latitude: 46.0294, longitude: 8.9889 },
  { name: 'Luzern', canton: 'LU', latitude: 47.0547, longitude: 8.3009 },
  { name: 'St. Gallen', canton: 'SG', latitude: 47.4236, longitude: 9.3885 },
] as const satisfies readonly SwissCity[];

export type SwissCityName = (typeof SWISS_CITIES)[number]['name'];

export function findSwissCity(name: string): SwissCity | null {
  return SWISS_CITIES.find((city) => city.name === name) ?? null;
}

export const SWISS_CANTONS = [...new Set(SWISS_CITIES.map((city) => city.canton))]
  .map((canton) => ({ canton, cities: SWISS_CITIES.filter((city) => city.canton === canton) }));
