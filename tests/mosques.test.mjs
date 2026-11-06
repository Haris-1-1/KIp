import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterMosques, jumuahStatus, mapUrl, nextFridayDay, validateMosque,
} from '../src/engines/mosques/directory.ts';
import {
  decodeMosqueFavorites, encodeMosqueFavorites, loadMosqueFavorites, saveMosqueFavorites,
} from '../src/data/mosqueFavoritesRepository.ts';
import AsyncStorageModule from '@react-native-async-storage/async-storage';
import { MOSQUES } from '../src/features/mosques/directory.ts';

const mosque = (overrides = {}) => ({
  id: 'zentrum-zuerich',
  name: 'Islamisches Zentrum',
  city: 'Zürich',
  canton: 'ZH',
  address: 'Musterstrasse 1',
  country: 'CH',
  languages: ['Deutsch', 'Türkçe'],
  jumuahTimes: [{ time: '13:30', validFrom: '2024-02-29', validUntil: '2026-12-31' }],
  source: { url: 'https://example.ch/freitagsgebet', publisher: 'Zentrum', checkedAt: '2026-10-19', status: 'reviewed' },
  ...overrides,
});

test('validiert begrenzte Schweizer Moschee-Daten und echte Kalendertage', () => {
  assert.equal(validateMosque(mosque()), true);
  assert.equal(validateMosque(mosque({ canton: 'XX' })), false);
  assert.equal(validateMosque(mosque({ country: 'DE' })), false);
  assert.equal(validateMosque(mosque({ name: 'x'.repeat(161) })), false);
  assert.equal(validateMosque(mosque({ languages: Array.from({ length: 17 }, (_, index) => `Sprache ${index}`) })), false);
  assert.equal(validateMosque(mosque({ jumuahTimes: [{ time: '24:00', validFrom: '2024-02-29', validUntil: '2026-12-31' }] })), false);
  assert.equal(validateMosque(mosque({ jumuahTimes: [{ time: '13:30', validFrom: '2025-02-29', validUntil: '2026-12-31' }] })), false);
  assert.equal(validateMosque(mosque({ jumuahTimes: [{ time: '13:30', validFrom: '2026-12-31', validUntil: '2026-01-01' }] })), false);
});

test('lehnt lokale, private, unsichere und credential-behaftete Quellen ab', () => {
  for (const url of [
    'http://example.ch', 'https://localhost/info', 'https://moschee.local/info',
    'https://moschee.internal/info', 'https://moschee.lan/info', 'https://moschee.home/info',
    'https://127.0.0.1/info', 'https://8.8.8.8/info', 'https://2130706433/info',
    'https://0x7f000001/info', 'https://[2001:4860:4860::8888]/info',
    'https://user:secret@example.ch/info', 'https://example.ch:8443/info', 'not a url',
    ' https://example.ch/info', 'https://example.ch/info\n',
  ]) {
    assert.equal(validateMosque(mosque({ source: { ...mosque().source, url } })), false, url);
  }
  assert.equal(validateMosque(mosque({ source: { ...mosque().source, url: 'https://www.moschee.ch/info' } })), true);
});

test('ermittelt den nächsten Freitag nach Schweizer Kalender über DST-Grenzen', () => {
  assert.equal(nextFridayDay(Date.parse('2026-03-27T22:30:00Z')), '2026-03-27');
  assert.equal(nextFridayDay(Date.parse('2026-03-27T23:30:00Z')), '2026-04-03');
  assert.equal(nextFridayDay(Date.parse('2026-10-25T00:30:00Z')), '2026-10-30');
  assert.equal(nextFridayDay(Date.parse('2024-02-28T12:00:00Z')), '2024-03-01');
  assert.throws(() => nextFridayDay(Number.NaN));
});

test('zeigt nur aktuell geprüfte Zeiten und klassifiziert Grenzen inklusiv', () => {
  const friday = Date.parse('2026-10-23T10:00:00Z');
  assert.deepEqual(jumuahStatus(mosque({
    jumuahTimes: [
      { time: '13:45', validFrom: '2026-10-23', validUntil: '2026-10-23' },
      { time: '12:30', validFrom: '2026-10-01', validUntil: '2026-10-31' },
    ],
  }), friday), { status: 'current', times: ['12:30', '13:45'] });
  assert.deepEqual(jumuahStatus(mosque({ jumuahTimes: [] }), friday), { status: 'unknown', times: [] });
  assert.deepEqual(jumuahStatus(mosque({ source: { ...mosque().source, status: 'draft' } }), friday), { status: 'unreviewed', times: [] });
  assert.deepEqual(jumuahStatus(mosque({ source: { ...mosque().source, status: 'expired' } }), friday), { status: 'expired', times: [] });
  assert.deepEqual(jumuahStatus(mosque({ jumuahTimes: [{ time: '13:30', validFrom: '2026-01-01', validUntil: '2026-10-22' }] }), friday), { status: 'expired', times: [] });
  assert.deepEqual(jumuahStatus(mosque({ jumuahTimes: [{ time: '13:30', validFrom: '2026-10-24', validUntil: '2026-12-31' }] }), friday), { status: 'upcoming', times: [] });
});

test('sucht akzentfrei, kennt Schweizer Städtenamen und sortiert deterministisch', () => {
  const entries = [
    mosque({ id: 'geneve', name: 'Centre B', city: 'Genève', canton: 'GE', languages: ['Français'] }),
    mosque({ id: 'bern', name: 'Zentrum A', city: 'Bern', canton: 'BE', languages: ['Deutsch'] }),
    mosque({ id: 'zurich-b', name: 'Zentrum B', city: 'Zürich' }),
  ];
  assert.deepEqual(filterMosques(entries, 'Zurich', '', false, []).map((item) => item.id), ['zurich-b']);
  assert.deepEqual(filterMosques(entries, 'Geneve', '', false, []).map((item) => item.id), ['geneve']);
  assert.deepEqual(filterMosques(entries, 'Genf', '', false, []).map((item) => item.id), ['geneve']);
  assert.deepEqual(filterMosques(entries, 'Berne', '', false, []).map((item) => item.id), ['bern']);
  assert.deepEqual(filterMosques(entries, '', 'GE', false, []).map((item) => item.id), ['geneve']);
  assert.deepEqual(filterMosques(entries, '', '', true, ['bern']).map((item) => item.id), ['bern']);
  assert.deepEqual(filterMosques(entries, '', '', false, []).map((item) => item.id), ['bern', 'geneve', 'zurich-b']);
});

test('erzeugt ausschließlich eine kodierte Apple-Maps-Suchadresse', () => {
  const url = mapUrl(mosque({ address: 'Rue de l’École 3', city: 'Genève' }));
  assert.equal(url.startsWith('https://maps.apple.com/?q='), true);
  assert.equal(decodeURIComponent(new URL(url).searchParams.get('q')), 'Rue de l’École 3, Genève, CH');
});

test('Favoriten-Codec persistiert schema-versioniert und lehnt Korruption sichtbar ab', () => {
  assert.deepEqual(decodeMosqueFavorites(null), []);
  assert.deepEqual(decodeMosqueFavorites(encodeMosqueFavorites(['bern', 'geneve'])), ['bern', 'geneve']);
  const boundedIds = Array.from({ length: 190 }, (_, index) => `${String(index).padStart(3, '0')}-${'x'.repeat(66)}`);
  assert.deepEqual(decodeMosqueFavorites(encodeMosqueFavorites(boundedIds)), boundedIds);
  for (const raw of [
    '', 'broken', '[]', '{"version":2,"ids":[]}', '{"version":1,"ids":["bern","bern"]}',
    JSON.stringify({ version: 1, ids: Array.from({ length: 251 }, (_, index) => `id-${index}`) }),
  ]) assert.throws(() => decodeMosqueFavorites(raw), /ungueltig/u);
  assert.throws(() => encodeMosqueFavorites([' bern']));
  assert.throws(() => encodeMosqueFavorites(['x'.repeat(81)]));
  const oversizedIds = Array.from({ length: 250 }, (_, index) => `${String(index).padStart(3, '0')}-${'x'.repeat(76)}`);
  assert.throws(() => encodeMosqueFavorites(oversizedIds), /ungueltig/u);
});

test('Pilotverzeichnis enthält eindeutige, valide Entwürfe ohne unbelegte Zeiten', () => {
  assert.equal(MOSQUES.length, 6);
  assert.equal(new Set(MOSQUES.map((entry) => entry.id)).size, MOSQUES.length);
  assert.equal(new Set(MOSQUES.map((entry) => entry.canton)).size >= 4, true);
  assert.deepEqual(
    [...new Set(MOSQUES.map((entry) => entry.canton))].sort(),
    ['BE', 'BS', 'GE', 'LU', 'VD', 'ZH'],
  );
  for (const entry of MOSQUES) {
    assert.equal(validateMosque(entry), true, entry.id);
    assert.equal(entry.source.status, 'draft', entry.id);
    assert.deepEqual(entry.languages, [], entry.id);
    assert.deepEqual(entry.jumuahTimes, [], entry.id);
  }
});

test('Pilotverzeichnis ist über Einrichtungs- und politische Ortsnamen auffindbar', () => {
  assert.deepEqual(filterMosques(MOSQUES, 'Lausanne', '', false, []).map((entry) => entry.id), ['ch-vd-ccml']);
  assert.deepEqual(filterMosques(MOSQUES, 'Prilly', '', false, []).map((entry) => entry.id), ['ch-vd-ccml']);
  assert.deepEqual(filterMosques(MOSQUES, 'Zürich', '', false, []).map((entry) => entry.id), ['ch-zh-islamisches-zentrum']);
  assert.deepEqual(filterMosques(MOSQUES, 'Glattbrugg', '', false, []).map((entry) => entry.id), ['ch-zh-islamisches-zentrum']);
});

test('Favoriten-Repository speichert und lädt über die bestehende Async-Storage-Grenze', async () => {
  // React Native stellt hier direkt AsyncStorage bereit; Node lädt den CommonJS-
  // Wrapper. Die ergänzten Methoden bilden nur für diesen Repositorytest den Port ab.
  const storagePort = AsyncStorageModule;
  const previousGetItem = storagePort.getItem;
  const previousSetItem = storagePort.setItem;
  const values = new Map();
  storagePort.getItem = async (key) => values.get(key) ?? null;
  storagePort.setItem = async (key, value) => { values.set(key, value); };
  try {
    assert.deepEqual(await loadMosqueFavorites(), []);
    await saveMosqueFavorites(['bern', 'geneve']);
    assert.deepEqual(await loadMosqueFavorites(), ['bern', 'geneve']);
    values.set('ummah-os.mosque-favorites.v1', '{"version":1,"ids":["bern","bern"]}');
    await assert.rejects(loadMosqueFavorites(), /ungueltig/u);
  } finally {
    if (previousGetItem === undefined) delete storagePort.getItem;
    else storagePort.getItem = previousGetItem;
    if (previousSetItem === undefined) delete storagePort.setItem;
    else storagePort.setItem = previousSetItem;
  }
});
