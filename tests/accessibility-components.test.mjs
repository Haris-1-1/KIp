import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

test('AppShell uses the local chevron and permits larger navigation text', async () => {
  const source = await readFile(new URL('../src/ui/AppShell.tsx', import.meta.url), 'utf8');
  const dashboard = await readFile(new URL('../src/ui/screens/DashboardScreen.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /@expo\/vector-icons/);
  assert.match(source, /<DisclosureChevron expanded=\{cityPickerOpen\}/);
  assert.match(source, /maxFontSizeMultiplier=\{1\.6\} numberOfLines=\{2\}/);
  assert.doesNotMatch(source, /maxFontSizeMultiplier=\{1\.05\}/);
  assert.doesNotMatch(dashboard, /maxFontSizeMultiplier=\{1\.05\}/);
  assert.equal((dashboard.match(/maxFontSizeMultiplier=\{1\.6\}/g) ?? []).length, 2);
});

test('Bottom sheet exposes a labelled dialog with scroll and focus handling', async () => {
  const source = await readFile(new URL('../src/ui/components/BottomSheetModal.tsx', import.meta.url), 'utf8');
  assert.match(source, /accessibilityRole="dialog" accessibilityLabel=\{title\}/);
  assert.match(source, /<ScrollView[\s\S]*keyboardShouldPersistTaps="handled"/);
  assert.match(source, /event\.nativeEvent\.key === 'Escape'/);
  assert.match(source, /AccessibilityInfo\.setAccessibilityFocus/);
  assert.match(source, /returnFocus\.current/);
  assert.match(source, /width: 44, height: 44/);
});
