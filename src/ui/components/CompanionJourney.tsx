import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { companionForXp } from '../../engines/gamification/companion';
import { COMPANION_ITEMS, COMPANION_LEVELS } from '../../features/gamification/companion';
import type { CompanionAppearance, CompanionItem } from '../../features/gamification/companion';
import { createThemedStyles, tokens, useTheme } from '../theme';
import { Card } from './Card';
import { CompanionAvatar } from './CompanionAvatar';

interface Props {
  xp: number;
  previewItem: CompanionItem | null;
  previewAppearance: CompanionAppearance;
  onPreviewItem: (item: CompanionItem) => void;
}

export function CompanionJourney({ xp, previewItem, previewAppearance, onPreviewItem }: Props) {
  const { styles } = useTheme();
  const journeyStyles = useJourneyStyles();
  const progress = companionForXp(xp);
  const [expanded, setExpanded] = useState(false);
  const [focusedControl, setFocusedControl] = useState<string | null>(null);

  return <Card>
    <View style={journeyStyles.heading}>
      <View style={journeyStyles.headingCopy}>
        <Text style={journeyStyles.title}>Level {progress.current.level} · {progress.current.name}</Text>
        <Text style={styles.progressLabel}>{progress.next
          ? `Als Nächstes: Level ${progress.next.level} · ${progress.next.name} bei ${progress.next.minimumXp} XP`
          : `${xp} XP · höchstes Level erreicht`}</Text>
      </View>
      <View style={journeyStyles.levelBadge}>
        <Text style={journeyStyles.levelNumber}>{progress.current.level}</Text>
        <Text style={journeyStyles.levelLabel}>VON {COMPANION_LEVELS.length}</Text>
      </View>
    </View>

    <Pressable accessibilityRole="button"
      accessibilityLabel={expanded ? 'Level ausblenden' : 'Alle 12 Level und Looks anzeigen'}
      accessibilityState={{ expanded }}
      onPress={() => setExpanded((value) => !value)}
      onFocus={() => setFocusedControl('toggle')} onBlur={() => setFocusedControl(null)}
      style={({ pressed }) => [journeyStyles.toggle, focusedControl === 'toggle' && journeyStyles.focused, pressed && journeyStyles.pressed]}>
      <Text style={journeyStyles.toggleText}>{expanded ? 'Level ausblenden' : 'Alle Level und Looks'}</Text>
      <Text accessibilityElementsHidden style={journeyStyles.chevron}>{expanded ? '⌃' : '⌄'}</Text>
    </Pressable>

    {expanded && <View style={journeyStyles.levelList}>
      {COMPANION_LEVELS.map((level) => {
        const items = COMPANION_ITEMS.filter((item) => item.level === level.level);
        const isCurrent = level.level === progress.current.level;
        const isReached = level.level <= progress.current.level;
        const isNext = level.level === progress.next?.level;
        const status = isCurrent ? 'Aktuell' : isReached ? 'Erreicht' : isNext ? 'Als Nächstes' : 'Gesperrt';

        return <View key={level.level} style={[journeyStyles.levelRow, isCurrent && journeyStyles.currentRow]}>
          <View style={journeyStyles.levelTopline}>
            <View style={[journeyStyles.dot, isReached && journeyStyles.dotReached, isCurrent && journeyStyles.dotCurrent]}>
              <Text style={[journeyStyles.dotText, isReached && journeyStyles.dotTextReached, isCurrent && journeyStyles.dotTextCurrent]}>{level.level}</Text>
            </View>
            <View style={journeyStyles.levelCopy}>
              <Text style={journeyStyles.levelName}>{level.name}</Text>
              <Text style={styles.progressLabel}>Ab {level.minimumXp} XP · {status}</Text>
            </View>
          </View>

          {items.length > 0 ? <View style={journeyStyles.looks}>
            {items.map((item) => {
              const selected = previewItem?.slot === item.slot && previewItem.id === item.id;
              return <Pressable key={`${item.slot}-${item.id}`} accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${isReached ? 'freigeschaltet' : `ab Level ${level.level}`}, Vorschau anzeigen`}
                accessibilityState={{ selected }}
                onPress={() => onPreviewItem(item)}
                onFocus={() => setFocusedControl(`look-${item.slot}-${item.id}`)} onBlur={() => setFocusedControl(null)}
                style={({ pressed }) => [journeyStyles.look, selected && journeyStyles.lookSelected,
                  focusedControl === `look-${item.slot}-${item.id}` && journeyStyles.focused, pressed && journeyStyles.pressed]}>
                <LookMark item={item} />
                <Text numberOfLines={2} style={[journeyStyles.lookName, selected && journeyStyles.lookNameSelected]}>{item.name}</Text>
              </Pressable>;
            })}
          </View> : <Text style={journeyStyles.noLook}>In diesem Level gibt es keinen neuen Look.</Text>}

          {previewItem?.level === level.level && <View style={journeyStyles.inlinePreview}>
            <CompanionAvatar appearance={previewAppearance} size={96} preview />
            <View style={journeyStyles.previewCopy}>
              <Text style={journeyStyles.previewName}>{previewItem.name}</Text>
              <Text style={styles.progressLabel}>{isReached
                ? 'Freigeschaltet · kann unten angelegt werden'
                : `Gesperrt · wird ab Level ${level.level} freigeschaltet`}</Text>
            </View>
          </View>}
        </View>;
      })}
    </View>}
  </Card>;
}

function LookMark({ item }: { item: CompanionItem }) {
  const journeyStyles = useJourneyStyles();
  if (item.slot === 'color') {
    return <View style={journeyStyles.colors}>
      {(item.colors ?? []).slice(0, 2).map((color) => <View key={color} style={[journeyStyles.color, { backgroundColor: color }]} />)}
    </View>;
  }

  const mark = item.slot === 'body' ? '●' : item.slot === 'scene' ? '◇' : item.id === 'none' ? '—' : '✦';
  return <View style={journeyStyles.mark}><Text style={journeyStyles.markText}>{mark}</Text></View>;
}

const useJourneyStyles = createThemedStyles((colors) => StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  headingCopy: { flex: 1, minWidth: 0, gap: 4 },
  title: { color: colors.text, fontSize: 19, lineHeight: 25, fontWeight: '700' },
  levelBadge: { width: 58, height: 58, flexShrink: 0, borderRadius: tokens.radii.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.successSurface, borderWidth: 1, borderColor: colors.heroBorder },
  levelNumber: { color: colors.accentStrong, fontSize: 22, lineHeight: 25, fontWeight: '800' },
  levelLabel: { color: colors.muted, fontSize: 8, lineHeight: 11, fontWeight: '700', letterSpacing: 0.5 },
  toggle: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 13, backgroundColor: colors.backgroundElevated, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 13, paddingVertical: 9 },
  toggleText: { color: colors.accentStrong, fontSize: 13, lineHeight: 18, fontWeight: '700' },
  chevron: { color: colors.accentStrong, fontSize: 18, lineHeight: 20 },
  levelList: { gap: 8 },
  levelRow: { gap: 9, borderRadius: 15, borderWidth: 1, borderColor: colors.borderSoft, backgroundColor: colors.backgroundElevated, padding: 11 },
  currentRow: { borderColor: colors.heroBorder, backgroundColor: colors.successSurface },
  levelTopline: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 32, height: 32, flexShrink: 0, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  dotReached: { backgroundColor: colors.illustrationBack, borderColor: colors.heroBorder },
  dotCurrent: { backgroundColor: colors.accent, borderColor: colors.accentStrong },
  dotText: { color: colors.muted, fontSize: 12, lineHeight: 16, fontWeight: '800' },
  dotTextReached: { color: colors.accentStrong },
  dotTextCurrent: { color: colors.accentInk },
  levelCopy: { flex: 1, minWidth: 0, gap: 1 },
  levelName: { color: colors.text, fontSize: 14, lineHeight: 19, fontWeight: '700' },
  looks: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, paddingLeft: 42 },
  look: { minWidth: 44, minHeight: 44, maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: tokens.radii.md, borderWidth: 1, borderColor: colors.borderSoft, backgroundColor: colors.surface, paddingHorizontal: 9, paddingVertical: 6 },
  lookSelected: { borderColor: colors.accent, backgroundColor: colors.successSurface },
  lookName: { maxWidth: 128, color: colors.muted, fontSize: 11, lineHeight: 14, fontWeight: '700', flexShrink: 1 },
  lookNameSelected: { color: colors.accentStrong },
  mark: { width: 25, height: 25, flexShrink: 0, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.illustrationBack },
  markText: { color: colors.accentStrong, fontSize: 13, lineHeight: 16, fontWeight: '800' },
  colors: { width: 28, height: 25, flexShrink: 0, flexDirection: 'row', alignItems: 'center' },
  color: { width: 19, height: 19, marginRight: -8, borderRadius: 10, borderWidth: 1, borderColor: colors.heroBorder },
  noLook: { color: colors.muted, fontSize: 11, lineHeight: 16, paddingLeft: 42 },
  inlinePreview: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, borderRadius: tokens.radii.md, borderWidth: 1, borderColor: colors.heroBorder, backgroundColor: colors.surface, padding: 9 },
  previewCopy: { flex: 1, minWidth: 110, gap: 2 },
  previewName: { color: colors.text, fontSize: 14, lineHeight: 19, fontWeight: '700' },
  focused: { borderWidth: 2, borderColor: colors.focusRing },
  pressed: { opacity: 0.68 },
}));
