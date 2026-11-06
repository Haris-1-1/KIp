import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultSettings } from '../src/core/defaults.ts';
import { parseSettings } from '../src/security/validateSettings.ts';
import { decodeSettings, encodeSettings } from '../src/data/settingsCodec.ts';

test('Standardeinstellungen bestehen die Validierung', () => {
  assert.deepEqual(parseSettings(createDefaultSettings()), createDefaultSettings());
});

test('Lokale Einstellungen lassen sich versioniert speichern und lesen', () => {
  const settings = { ...createDefaultSettings(), city: 'Bern', focusMinutes: 5 };
  assert.deepEqual(decodeSettings(encodeSettings(settings)), settings);
});

test('Version-1-Einstellungen werden mit sicheren Benachrichtigungsdefaults migriert', () => {
  const defaults = createDefaultSettings();
  const { prayerNotifications: _removed, prayerCalculationMethodId: _method, ...oldSettings } = defaults;
  assert.deepEqual(
    decodeSettings(JSON.stringify({ version: 1, settings: oldSettings })),
    defaults,
  );
});

test('Version-2-Einstellungen migrieren mit ausgeschalteter nativer Automatik und MWL', () => {
  const defaults = createDefaultSettings();
  const { salahLock: _removed, prayerCalculationMethodId: _method, ...version2Settings } = defaults;
  assert.deepEqual(
    decodeSettings(JSON.stringify({ version: 2, settings: version2Settings })),
    defaults,
  );
  assert.equal(JSON.parse(encodeSettings(defaults)).version, 4);
});

test('Version-3-Einstellungen migrieren sicher mit MWL auf v4', () => {
  const defaults = createDefaultSettings();
  const { prayerCalculationMethodId: _removed, ...version3Settings } = defaults;
  assert.deepEqual(
    decodeSettings(JSON.stringify({ version: 3, settings: version3Settings })),
    defaults,
  );
});

test('nur dokumentierte Gebetsberechnungsmethoden werden gespeichert', () => {
  for (const prayerCalculationMethodId of ['mwl', 'egyptian', 'karachi', 'isna']) {
    const settings = { ...createDefaultSettings(), prayerCalculationMethodId };
    assert.equal(parseSettings(settings).prayerCalculationMethodId, prayerCalculationMethodId);
    assert.equal(decodeSettings(encodeSettings(settings)).prayerCalculationMethodId, prayerCalculationMethodId);
  }
  for (const prayerCalculationMethodId of ['umm-al-qura', '', null, 3]) {
    assert.equal(parseSettings({ ...createDefaultSettings(), prayerCalculationMethodId }), null);
  }
});

test('native Auswahl ist opaque; Demo-IDs und kaputte Referenzen werden abgelehnt', () => {
  const defaults = createDefaultSettings();
  assert.equal(parseSettings({
    ...defaults, salahLock: { nativeAutomationEnabled: true, nativeSelectionReference: 'instagram' },
  }), null);
  for (const nativeSelectionReference of ['', 'token\n', 'x'.repeat(513)]) {
    assert.equal(parseSettings({
      ...defaults, salahLock: { nativeAutomationEnabled: true, nativeSelectionReference },
    }), null);
  }
  assert.equal(parseSettings({
    ...defaults,
    salahLock: { nativeAutomationEnabled: true, nativeSelectionReference: 'native-selection:opaque' },
  }).salahLock.nativeAutomationEnabled, true);
});

test('Benachrichtigungswerte werden pro Gebet validiert', () => {
  const disabled = createDefaultSettings();
  disabled.prayerNotifications.fajr = { reminderMinutesBefore: null, atPrayerTime: false };
  assert.deepEqual(parseSettings(disabled), disabled);
  const invalid = createDefaultSettings();
  invalid.prayerNotifications.fajr.reminderMinutesBefore = 7;
  assert.equal(parseSettings(invalid), null);
});

test('Kaputte, uebergrosse und unbekannt versionierte Daten werden abgelehnt', () => {
  for (const raw of [null, 'broken json', 'null', '[]', 'x'.repeat(4097), '{"version":2}', '{"version":1}']) {
    assert.equal(decodeSettings(raw), null);
  }
});

test('Dauer akzeptiert nur ganze Minuten zwischen 1 und 120', () => {
  for (const focusMinutes of [0, -1, 121, 1.5, NaN, Infinity, '15']) {
    assert.equal(parseSettings({ ...createDefaultSettings(), focusMinutes }), null);
  }
  for (const focusMinutes of [1, 120]) {
    assert.equal(parseSettings({ ...createDefaultSettings(), focusMinutes }).focusMinutes, focusMinutes);
  }
});

test('Listen akzeptieren nur bekannte, eindeutige Eintraege', () => {
  assert.equal(parseSettings({ ...createDefaultSettings(), selectedApps: ['unknown'] }), null);
  assert.equal(parseSettings({ ...createDefaultSettings(), selectedApps: ['tiktok', 'tiktok'] }), null);
  assert.equal(parseSettings({ ...createDefaultSettings(), enabledPrayers: ['sunrise'] }), null);
});

test('Modus muss ein erlaubter String sein', () => {
  assert.equal(parseSettings({ ...createDefaultSettings(), mode: 'anything' }), null);
  assert.equal(parseSettings({ ...createDefaultSettings(), mode: { toString: () => 'focus' } }), null);
});

test('Stadt wird bereinigt, Kontrollzeichen und leere Werte werden abgelehnt', () => {
  assert.equal(parseSettings({ ...createDefaultSettings(), city: '  Zürich  ' }).city, 'Zürich');
  for (const city of ['', '   ', 'a'.repeat(81), 'Bern\n', 'Nicht im Katalog']) {
    assert.equal(parseSettings({ ...createDefaultSettings(), city }), null);
  }
});

test('Unbekannte Felder werden nicht in den Speicher uebernommen', () => {
  const result = parseSettings({ ...createDefaultSettings(), apiKey: 'do-not-store' });
  assert.equal('apiKey' in result, false);
});
