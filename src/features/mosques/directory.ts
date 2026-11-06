import type { Mosque } from './types';
import { validateMosque } from '../../engines/mosques/directory.ts';

// Online-Abgleich ist keine Bestätigung durch die Einrichtung. Deshalb draft.
// Jumuah-Zeiten und Sprachen brauchen eigene, datierte Nachweise.
const entries: Mosque[] = [
  {
    id: 'ch-be-europaplatz', name: 'Moschee im Haus der Religionen',
    city: 'Bern', canton: 'BE', address: 'Europaplatz 1, 3008 Bern', country: 'CH',
    languages: [], jumuahTimes: [],
    source: { url: 'https://haus-der-religionen.ch/', publisher: 'Haus der Religionen – Dialog der Kulturen',
      checkedAt: '2026-10-19', status: 'draft' },
  },
  {
    id: 'ch-ge-ccisg', name: 'Mosquée Genève-Nations (CCISG)',
    city: 'Genève', canton: 'GE', address: 'Rue de Vermont 18bis, 1202 Genève', country: 'CH',
    languages: [], jumuahTimes: [],
    source: { url: 'https://www.ccisg.ch/contact/', publisher: 'Centre Culturel Islamique Sunnite de Genève',
      checkedAt: '2026-10-19', status: 'draft' },
  },
  {
    id: 'ch-bs-al-ferdaws', name: 'Islamische Kulturstiftung Basel / Al-Ferdaws',
    city: 'Basel', canton: 'BS', address: 'Leimgrubenweg 6, 4053 Basel', country: 'CH',
    languages: [], jumuahTimes: [],
    source: { url: 'https://www.iksb.ch/kontakt/', publisher: 'Islamische Kulturstiftung Basel',
      checkedAt: '2026-10-20', status: 'draft' },
  },
  {
    id: 'ch-zh-islamisches-zentrum', name: 'Islamisches Zentrum Zürich',
    city: 'Glattbrugg', canton: 'ZH', address: 'Müllackerstrasse 36, 8152 Glattbrugg', country: 'CH',
    languages: [], jumuahTimes: [],
    source: { url: 'https://www.islamy.ch/mitgliedschaften', publisher: 'Islamisches Zentrum Zürich',
      checkedAt: '2026-10-20', status: 'draft' },
  },
  {
    id: 'ch-vd-ccml', name: 'Complexe Culturel Musulman de Lausanne (CCML)',
    city: 'Prilly', canton: 'VD', address: 'Avenue de la Confrérie 11, 1008 Prilly', country: 'CH',
    languages: [], jumuahTimes: [],
    source: { url: 'https://ccmgl.ch/fr/content/coordonn%C3%A9es', publisher: 'Complexe Culturel Musulman de Lausanne',
      checkedAt: '2026-10-20', status: 'draft' },
  },
  {
    id: 'ch-lu-meshira', name: 'Moschee Barmherzigkeit – Xhamia Mëshira Luzern',
    city: 'Luzern', canton: 'LU', address: 'Baselstrasse 61a, 6003 Luzern', country: 'CH',
    languages: [], jumuahTimes: [],
    source: { url: 'https://www.meshira-luzern.ch/', publisher: 'Moschee Barmherzigkeit – Xhamia Mëshira Luzern',
      checkedAt: '2026-10-20', status: 'draft' },
  },
];

if (!entries.every(validateMosque) || new Set(entries.map((entry) => entry.id)).size !== entries.length) {
  throw new Error('Moscheeverzeichnis enthält ungültige oder doppelte Einträge.');
}

export const MOSQUES: readonly Mosque[] = entries;
