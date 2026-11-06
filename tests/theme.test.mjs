import assert from 'node:assert/strict';
import test from 'node:test';
import {
  THEME_PREFERENCE_KEY,
  createThemePreferenceRepository,
  parseThemePreference,
  resolveThemeMode,
} from '../src/data/themePreferenceRepository.ts';
import { darkColors, lightColors } from '../src/ui/themeTokens.ts';

test('theme preference parser accepts only supported persisted values', () => {
  assert.equal(parseThemePreference('system'), 'system');
  assert.equal(parseThemePreference('light'), 'light');
  assert.equal(parseThemePreference('dark'), 'dark');
  for (const invalid of [null, '', 'auto', 'Dark', 1, {}, ['dark']]) {
    assert.equal(parseThemePreference(invalid), 'system');
  }
});

test('system preference follows system changes while explicit choices stay fixed', () => {
  assert.equal(resolveThemeMode('system', 'light'), 'light');
  assert.equal(resolveThemeMode('system', 'dark'), 'dark');
  assert.equal(resolveThemeMode('system', null), 'light');
  assert.equal(resolveThemeMode('light', 'dark'), 'light');
  assert.equal(resolveThemeMode('dark', 'light'), 'dark');
});

test('theme preference repository uses its dedicated key and validates reads', async () => {
  const writes = [];
  const repository = createThemePreferenceRepository({
    async getItem(key) {
      assert.equal(key, THEME_PREFERENCE_KEY);
      return 'unsupported';
    },
    async setItem(key, value) {
      writes.push([key, value]);
    },
  });

  assert.equal(await repository.load(), 'system');
  await repository.save('dark');
  assert.deepEqual(writes, [[THEME_PREFERENCE_KEY, 'dark']]);
});

test('primary theme text combinations meet WCAG AA contrast', () => {
  const combinations = [
    ['light text', lightColors.text, lightColors.background, 7],
    ['light muted', lightColors.muted, lightColors.background, 4.5],
    ['light button', lightColors.accentInk, lightColors.accent, 4.5],
    ['light warning', lightColors.warning, lightColors.background, 4.5],
    ['dark text', darkColors.text, darkColors.background, 7],
    ['dark muted', darkColors.muted, darkColors.background, 4.5],
    ['dark button', darkColors.accentInk, darkColors.accent, 4.5],
    ['dark warning', darkColors.warning, darkColors.background, 4.5],
  ];

  for (const [label, foreground, background, minimum] of combinations) {
    assert.ok(contrastRatio(foreground, background) >= minimum, `${label} contrast is too low`);
  }
});

function contrastRatio(foreground, background) {
  const first = luminance(foreground);
  const second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

function luminance(hex) {
  const channels = [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255);
  const linear = channels.map((value) => value <= 0.04045
    ? value / 12.92
    : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
