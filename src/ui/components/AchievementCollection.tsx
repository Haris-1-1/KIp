import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { AchievementState } from '../../engines/gamification/achievements';
import { Card } from './Card';
import { ProgressMeter } from './QuizShared';
import { createThemedStyles, tokens, useTheme } from '../theme';

export function AchievementCollection({ states }: { states: readonly AchievementState[] }) {
  const { styles } = useTheme();
  const local = useLocalStyles();
  const completed = states.filter((state) => state.unlocked).length;
  const [expanded, setExpanded] = useState(false);
  const [focused, setFocused] = useState(false);
  const next = states.find((state) => !state.unlocked);
  return <Card>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
      accessibilityLabel={`Meilensteine, ${completed} von ${states.length} geschafft. ${expanded ? 'Sammlung schließen' : 'Sammlung öffnen'}`}
      onPress={() => setExpanded((current) => !current)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={({ pressed }) => [local.summaryButton, focused && local.focused, pressed && local.pressed]}>
      <View style={styles.row}>
        <View style={local.summaryCopy}>
          <Text style={local.title}>Deine Meilensteine</Text>
          <Text accessibilityLiveRegion="polite" style={styles.progressLabel}>{next
            ? `Als Nächstes: ${next.achievement.title} · ${next.current} von ${next.target}`
            : 'Alle Meilensteine geschafft'}</Text>
        </View>
        <View style={local.summaryMeta}>
          <Text style={styles.badge}>{completed} / {states.length}</Text>
          <Text style={local.toggleText}>{expanded ? 'Schließen' : 'Öffnen'}</Text>
        </View>
      </View>
    </Pressable>
    {expanded && states.map((state, index) => <View key={state.achievement.id} style={[local.item, state.unlocked && local.itemUnlocked]}>
      <View style={local.heading}>
        <View style={[local.medal, state.unlocked && local.medalUnlocked]} accessible={false}>
          <Text style={[local.number, state.unlocked && local.numberUnlocked]}>{state.unlocked ? '✦' : String(index + 1).padStart(2, '0')}</Text>
        </View>
        <View style={local.copy}>
          <Text style={local.name}>{state.achievement.title}</Text>
          <Text style={styles.progressLabel}>{state.unlocked ? 'Geschafft!' : `${state.current} von ${state.target} · In Arbeit`}</Text>
        </View>
      </View>
      <Text style={styles.muted}>{state.achievement.description}</Text>
      <ProgressMeter current={state.current} total={state.target} label={state.achievement.title} />
    </View>)}
    <Text style={styles.progressLabel}>Dein Fortschritt zeigt Wissen und Lernaktivität in dieser App, keine Frömmigkeit.</Text>
  </Card>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  title: { ...tokens.typography.display, color: colors.text, fontSize: 24, lineHeight: 30, letterSpacing: -0.5 },
  summaryButton: { minHeight: 52, justifyContent: 'center', borderRadius: tokens.radii.md, padding: 2 },
  summaryCopy: { flex: 1, minWidth: 170, gap: 3 },
  summaryMeta: { alignItems: 'flex-end', gap: 4 },
  toggleText: { color: colors.accentStrong, fontSize: 12, lineHeight: 17, fontWeight: '700' },
  focused: { outlineWidth: 2, outlineColor: colors.focusRing, outlineOffset: 3 },
  pressed: { opacity: 0.7 },
  item: { gap: 11, padding: 14, borderRadius: tokens.radii.lg, backgroundColor: colors.backgroundElevated, borderWidth: 1, borderColor: colors.borderSoft },
  itemUnlocked: { backgroundColor: colors.successSurface, borderColor: colors.heroBorder },
  heading: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  medal: { width: 42, height: 46, borderRadius: 14, backgroundColor: colors.surfaceSoft, alignItems: 'center', justifyContent: 'center' },
  medalUnlocked: { backgroundColor: colors.accent },
  number: { color: colors.muted, fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  numberUnlocked: { color: colors.accentInk, fontSize: 23 },
  copy: { gap: 2, flex: 1, minWidth: 0 },
  name: { color: colors.text, fontSize: 16, lineHeight: 22, fontWeight: '600' },
}));
