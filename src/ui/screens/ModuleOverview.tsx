import { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { LearningApp } from '../../application/useLearning';
import type { CompanionApp } from '../../application/useCompanion';
import { MODULES } from '../../features/registry';
import type { ModuleId } from '../../features/registry';
import { Button } from '../components/Button';
import { CompanionAvatar } from '../components/CompanionAvatar';
import { DetailsDisclosure } from '../components/DetailsDisclosure';
import { usePressFeedback } from '../components/Motion';
import { createThemedStyles, tokens, useTheme } from '../theme';

type Module = (typeof MODULES)[number];

function ModuleRow({ item, last = false, onOpen }: {
  item: Module;
  last?: boolean;
  onOpen: (id: ModuleId) => void;
}) {
  const { colors, styles } = useTheme();
  const overview = useOverviewStyles();
  const [focused, setFocused] = useState(false);
  const press = usePressFeedback();
  const planned = item.status === 'Modul vorbereitet';
  return <Animated.View style={{ transform: [{ scale: press.scale }] }}>
    <Pressable accessibilityRole="button"
      accessibilityLabel={`${item.title}. ${item.summary}${planned ? ' Noch nicht verfügbar. Vorschau öffnen.' : ''}`}
      onPress={() => onOpen(item.id)} onPressIn={press.onPressIn} onPressOut={press.onPressOut}
      onFocus={() => setFocused(true)} onBlur={() => { setFocused(false); press.resetPress(); }}
      style={({ pressed }) => [overview.moduleRow, !last && overview.moduleDivider,
        pressed && overview.pressed, focused && styles.focusRing]}>
      <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={overview.symbol}>
        <ModuleSymbol id={item.id} category={item.category} accent={colors.accent} />
      </View>
      <View style={overview.copy}>
        <Text style={overview.name}>{item.title}</Text>
        <Text style={overview.summary}>{item.summary}</Text>
        {planned && <Text style={overview.statusPlanned}>Noch nicht verfügbar · Vorschau</Text>}
      </View>
      <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={overview.chevron} />
    </Pressable>
  </Animated.View>;
}

function ModuleSymbol({ id, category, accent }: { id: ModuleId; category: string; accent: string }) {
  const overview = useOverviewStyles();
  if (id === 'mosques') return <View style={overview.glyphFrame}>
    <View style={[overview.mosqueDome, { borderColor: accent }]} />
    <View style={[overview.mosqueBase, { backgroundColor: accent }]} />
    <View style={[overview.mosqueMinaret, { backgroundColor: accent }]} />
  </View>;
  if (id === 'ramadan') return <View style={overview.glyphFrame}>
    <View style={[overview.crescentOuter, { backgroundColor: accent }]} />
    <View style={overview.crescentCutout} />
  </View>;
  if (id === 'knowledge') return <View style={overview.glyphFrame}>
    <View style={[overview.bookmark, { borderColor: accent }]} />
  </View>;
  if (category === 'ALLTAG') return <View style={overview.glyphFrame}>
    <View style={[overview.glyphRing, { borderColor: accent }]}>
      <View style={[overview.glyphCore, { backgroundColor: accent }]} />
    </View>
  </View>;
  if (category === 'VERBINDUNG') return <View style={overview.glyphFrame}>
    <View style={[overview.glyphPerson, overview.glyphPersonLeft, { backgroundColor: accent }]} />
    <View style={[overview.glyphPerson, overview.glyphPersonRight, { backgroundColor: accent }]} />
    <View style={[overview.glyphBridge, { borderColor: accent }]} />
  </View>;
  return <View style={overview.glyphFrame}>
    <View style={[overview.glyphBookPage, overview.glyphBookLeft, { borderColor: accent }]} />
    <View style={[overview.glyphBookPage, overview.glyphBookRight, { borderColor: accent }]} />
    <View style={[overview.glyphBookSpine, { backgroundColor: accent }]} />
  </View>;
}

export function ModuleOverview({ learning, companion, onOpen }: {
  learning: LearningApp;
  companion: CompanionApp;
  onOpen: (id: ModuleId) => void;
}) {
  const { styles } = useTheme();
  const overview = useOverviewStyles();
  const { width, fontScale } = useWindowDimensions();
  const avatarSize = fontScale >= 1.5 ? 72 : width <= 350 ? 82 : 98;
  const everyday = ['mosques', 'ramadan', 'knowledge'].map((id) =>
    MODULES.find((item) => item.id === id)!).filter(Boolean);
  const planned = MODULES.filter((item) => item.status === 'Modul vorbereitet');
  const progress = learning.loadState === 'loading'
    ? 'Dein Lernfortschritt wird geladen …'
    : learning.loadState === 'error'
      ? 'Dein Lernfortschritt ist momentan nicht verfügbar.'
      : learning.progress.totalAnswers > 0
        ? `${learning.progress.correctAnswers} von ${learning.progress.totalAnswers} richtig · ${learning.progress.xp} XP`
        : 'Noch keine Antworten gespeichert. Beginne mit der Frage des Tages.';

  return <>
    <View style={overview.intro}>
      <Text accessibilityRole="header" style={styles.title}>Entdecken</Text>
      <Text style={styles.muted}>Lerne in kurzen Einheiten oder öffne einen Bereich für deinen Alltag.</Text>
    </View>

    <View style={overview.learningSurface}>
      <View style={overview.learningTop}>
        <View style={overview.learningCopy}>
          <Text style={styles.eyebrow}>DEIN LERNWEG</Text>
          <Text accessibilityRole="header" style={overview.learningTitle}>Wissen, das bleibt</Text>
          <Text style={overview.progress}>{progress}</Text>
        </View>
        {companion.ready && <CompanionAvatar appearance={companion.appearance} size={avatarSize} />}
      </View>
      <View style={overview.learningActions}>
        <Button label={learning.progress.totalAnswers > 0 ? 'Weiterlernen' : 'Lernen starten'}
          onPress={() => onOpen('learning')} />
        <Button secondary label={companion.ready ? `${companion.appearance.name} ansehen` : 'Charakter ansehen'}
          onPress={() => onOpen('gamification')} />
      </View>
      <Text style={overview.learningNote}>Dein Charakter begleitet deinen Lernfortschritt. XP misst Wissen, nicht Frömmigkeit.</Text>
    </View>

    <View style={overview.section}>
      <Text accessibilityRole="header" style={overview.sectionTitle}>Für deinen Alltag</Text>
      <View style={overview.moduleList}>{everyday.map((item, index) => <ModuleRow key={item.id}
        item={item} last={index === everyday.length - 1} onOpen={onOpen} />)}</View>
    </View>

    {planned.length > 0 && <View style={overview.plannedSection}>
      <DetailsDisclosure title="Weitere Bereiche in Planung">
        <View style={overview.moduleList}>{planned.map((item, index) => <ModuleRow key={item.id}
          item={item} last={index === planned.length - 1} onOpen={onOpen} />)}</View>
      </DetailsDisclosure>
    </View>}
  </>;
}

const useOverviewStyles = createThemedStyles((colors) => StyleSheet.create({
  intro: { gap: 7, paddingTop: 10, paddingBottom: 6 },
  learningSurface: {
    backgroundColor: colors.hero, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.heroBorder,
    borderRadius: tokens.radii.xl, padding: 20, gap: 18,
    shadowColor: colors.shadow, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.06,
    shadowRadius: 20, elevation: 2,
  },
  learningTop: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 16 },
  learningCopy: { flex: 1, minWidth: 150, gap: 8 },
  learningTitle: { color: colors.text, fontSize: 31, lineHeight: 37, letterSpacing: -0.8, ...tokens.typography.display },
  progress: { color: colors.text, fontSize: 16, lineHeight: 23 },
  learningActions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 9 },
  learningNote: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  section: { gap: 12, paddingTop: 8 },
  sectionTitle: { color: colors.text, fontSize: 21, lineHeight: 28, fontWeight: '700', letterSpacing: -0.25 },
  moduleList: {
    backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSoft,
    borderRadius: tokens.radii.xl, overflow: 'hidden',
    shadowColor: colors.shadow, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.035,
    shadowRadius: 12, elevation: 1,
  },
  moduleRow: { minHeight: 94, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15, gap: 14 },
  moduleDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderSoft },
  pressed: { backgroundColor: colors.surfaceSoft },
  symbol: { width: 46, height: 46, flexShrink: 0, borderRadius: 15, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.surfaceSoft, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSoft },
  glyphFrame: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center' },
  mosqueDome: { position: 'absolute', top: 4, width: 18, height: 12, borderWidth: 2, borderBottomWidth: 0, borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  mosqueBase: { position: 'absolute', bottom: 4, width: 21, height: 9, borderTopLeftRadius: 2, borderTopRightRadius: 2 },
  mosqueMinaret: { position: 'absolute', right: 1, top: 4, width: 3, height: 19, borderRadius: 2 },
  crescentOuter: { width: 22, height: 22, borderRadius: 11 },
  crescentCutout: { position: 'absolute', width: 18, height: 18, top: 1, right: 0, borderRadius: 9, backgroundColor: colors.surfaceSoft },
  bookmark: { width: 16, height: 22, borderWidth: 2, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 },
  glyphRing: { width: 21, height: 21, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  glyphCore: { width: 6, height: 6, borderRadius: 3 },
  glyphPerson: { position: 'absolute', top: 4, width: 8, height: 8, borderRadius: 4 },
  glyphPersonLeft: { left: 5 }, glyphPersonRight: { right: 5 },
  glyphBridge: { position: 'absolute', bottom: 3, width: 24, height: 11, borderWidth: 2, borderBottomWidth: 0, borderTopLeftRadius: 13, borderTopRightRadius: 13 },
  glyphBookPage: { position: 'absolute', top: 4, width: 12, height: 19, borderWidth: 1.8, borderRadius: 3 },
  glyphBookLeft: { left: 2, borderTopRightRadius: 0, borderBottomRightRadius: 0 },
  glyphBookRight: { right: 2, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
  glyphBookSpine: { position: 'absolute', top: 5, bottom: 5, width: 1.5 },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  name: { color: colors.text, fontSize: 18, lineHeight: 25, fontWeight: '700', letterSpacing: -0.25 },
  summary: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  chevron: { width: 8, height: 8, flexShrink: 0, borderTopWidth: 1.5, borderRightWidth: 1.5, borderColor: colors.muted, transform: [{ rotate: '45deg' }], marginRight: 3 },
  statusPlanned: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  plannedSection: { paddingTop: 2 },
}));
