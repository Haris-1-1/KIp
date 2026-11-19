import { useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { LearningApp } from '../../application/useLearning';
import type { CompanionApp } from '../../application/useCompanion';
import { MODULES } from '../../features/registry';
import type { ModuleId } from '../../features/registry';
import { Button } from '../components/Button';
import { BottomSheetModal } from '../components/BottomSheetModal';
import { CompanionAvatar } from '../components/CompanionAvatar';
import { usePressFeedback } from '../components/Motion';
import { useResponsiveLayout } from '../layout';
import { createThemedStyles, tokens, useTheme } from '../theme';

type Module = (typeof MODULES)[number];

const OVERVIEW_SUMMARIES: Partial<Record<ModuleId, string>> = {
  mosques: 'Adressen & Freitagsgebet',
  ramadan: 'Suhoor, Iftar & Ziele',
  knowledge: 'Quellen finden & merken',
};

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
  const summary = OVERVIEW_SUMMARIES[item.id] ?? item.summary;
  return <Animated.View style={{ transform: [{ scale: press.scale }] }}>
    <Pressable accessibilityRole="button"
      accessibilityLabel={`${item.title}. ${summary}${planned ? ' Noch nicht verfügbar. Vorschau öffnen.' : ''}`}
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
        <Text style={overview.summary}>{summary}</Text>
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
  const { compact, fontScale } = useResponsiveLayout();
  const [planningOpen, setPlanningOpen] = useState(false);
  const [selectedPlannedId, setSelectedPlannedId] = useState<ModuleId>('student');
  const avatarSize = fontScale >= 1.5 ? 54 : compact ? 52 : 74;
  const stackedLearning = fontScale >= 1.5;
  const everyday = ['mosques', 'ramadan', 'knowledge'].map((id) =>
    MODULES.find((item) => item.id === id)!).filter(Boolean);
  const planned = MODULES.filter((item) => item.status === 'Modul vorbereitet');
  const selectedPlanned = planned.find((item) => item.id === selectedPlannedId) ?? planned[0];
  const progress = learning.loadState === 'loading'
    ? 'Dein Lernfortschritt wird geladen …'
    : learning.loadState === 'error'
      ? 'Dein Lernfortschritt ist momentan nicht verfügbar.'
      : learning.progress.totalAnswers > 0
        ? `${learning.progress.correctAnswers} von ${learning.progress.totalAnswers} richtig · ${learning.progress.xp} XP`
        : 'Noch keine Antworten gespeichert. Beginne mit der Frage des Tages.';

  return <>
    <View style={overview.intro}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={1.1} style={styles.title}>Entdecken</Text>
    </View>

    <View style={[overview.learningSurface, compact && overview.learningSurfaceCompact]}>
      <View style={[overview.learningTop, stackedLearning && overview.learningTopStacked]}>
        <View style={overview.learningCopy}>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.1}
            style={[overview.learningTitle, compact && overview.learningTitleCompact]}>Dein Lernweg</Text>
          <Text style={overview.progress}>{progress}</Text>
          <View style={overview.learningActions}>
            <Button compact label={learning.progress.totalAnswers > 0 ? 'Weiterlernen' : 'Lernen starten'}
              onPress={() => onOpen('learning')} />
            <Pressable accessibilityRole="button" accessibilityLabel={companion.ready
              ? `${companion.appearance.name} ansehen` : 'Lumi ansehen'}
              onPress={() => onOpen('gamification')} style={({ pressed }) => [
                overview.companionLink, pressed && overview.pressed,
              ]}>
              <Text style={overview.companionLinkText}>{companion.ready
                ? `${companion.appearance.name} ansehen` : 'Lumi ansehen'}</Text>
            </Pressable>
          </View>
          <Text style={overview.learningNote}>XP zeigt deinen Lernfortschritt.</Text>
        </View>
        {companion.ready && <View style={[overview.avatarStage, compact && overview.avatarStageCompact,
          stackedLearning && overview.avatarStageStacked]}>
          <Text accessible={false} style={overview.avatarOrnament}>✦</Text>
          <CompanionAvatar appearance={companion.appearance} size={avatarSize} />
        </View>}
      </View>
    </View>

    <View style={overview.section}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={1.1}
        style={[overview.sectionTitle, compact && overview.sectionTitleCompact]}>Für deinen Alltag</Text>
      <View style={overview.moduleList}>{everyday.map((item, index) => <ModuleRow key={item.id}
        item={item} last={index === everyday.length - 1} onOpen={onOpen} />)}</View>
    </View>

    {planned.length > 0 && <Pressable accessibilityRole="button" accessibilityState={{ expanded: planningOpen }}
      onPress={() => setPlanningOpen(true)} style={({ pressed }) => [overview.planningLink, pressed && overview.pressed]}>
      <Text style={overview.planningLinkText}>Was ist geplant?</Text>
    </Pressable>}
    <BottomSheetModal visible={planningOpen} title="Was ist geplant?"
      subtitle="Diese Bereiche sind noch nicht verfügbar." onClose={() => setPlanningOpen(false)}>
      <View accessibilityRole="tablist" style={overview.planningTabs}>{planned.map((item) => {
        const selected = item.id === selectedPlanned?.id;
        return <Pressable key={item.id} accessibilityRole="tab" accessibilityState={{ selected }}
          onPress={() => setSelectedPlannedId(item.id)} style={({ pressed }) => [
            overview.planningTab, selected && overview.planningTabSelected, pressed && overview.pressed,
          ]}>
          <Text style={[overview.planningTabText, selected && overview.planningTabTextSelected]}>{item.title}</Text>
        </Pressable>;
      })}</View>
      {selectedPlanned ? <View style={overview.planningPreview}>
        <View style={overview.planningPreviewCopy}>
          <Text style={overview.planningPreviewTitle}>{selectedPlanned.title}</Text>
          <Text style={overview.planningPreviewText}>{selectedPlanned.summary}</Text>
          <Text style={overview.planningPreviewStatus}>Noch nicht verfügbar · Vorschau</Text>
        </View>
        <View accessible={false} style={overview.planningOrnament}>
          <View style={overview.planningOrnamentInner} />
        </View>
      </View> : null}
      {selectedPlanned ? <Button secondary label={`${selectedPlanned.title} als Vorschau ansehen`}
        onPress={() => { setPlanningOpen(false); onOpen(selectedPlanned.id); }} /> : null}
    </BottomSheetModal>
  </>;
}

const useOverviewStyles = createThemedStyles((colors) => StyleSheet.create({
  intro: { marginTop: 0, marginBottom: 2, paddingTop: 0, paddingBottom: 4 },
  learningSurface: {
    minHeight: 230, marginHorizontal: -20, backgroundColor: colors.hero,
    paddingHorizontal: 24, paddingVertical: 24, gap: 12, justifyContent: 'center',
  },
  learningSurfaceCompact: {
    minHeight: 172, marginHorizontal: -12, paddingHorizontal: 16, paddingVertical: 16, gap: 10,
  },
  learningTop: { flexDirection: 'row', alignItems: 'stretch', gap: 12 },
  learningCopy: { flex: 1, minWidth: 145, gap: 5, justifyContent: 'center' },
  learningTitle: { color: colors.text, fontSize: 34, lineHeight: 40, letterSpacing: -0.9, fontWeight: '700' },
  learningTitleCompact: { fontSize: 24, lineHeight: 29, letterSpacing: -0.5 },
  progress: { color: colors.muted, fontSize: 16, lineHeight: 21 },
  learningActions: { alignItems: 'flex-start', gap: 5, paddingTop: 8 },
  companionLink: { minHeight: 44, justifyContent: 'center', borderRadius: 6, paddingHorizontal: 3 },
  companionLinkText: { color: colors.text, fontSize: 16, lineHeight: 22, fontWeight: '700' },
  learningNote: { color: colors.muted, fontSize: 13, lineHeight: 18, marginTop: 4 },
  avatarStage: { width: 132, minHeight: 178, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'flex-end',
    overflow: 'hidden', backgroundColor: colors.illustrationBack, borderTopLeftRadius: 66, borderTopRightRadius: 66 },
  avatarStageCompact: { width: 84, minHeight: 126, borderTopLeftRadius: 42, borderTopRightRadius: 42 },
  learningTopStacked: { flexDirection: 'column', alignItems: 'stretch' },
  avatarStageStacked: { alignSelf: 'flex-end', width: 92, minHeight: 132,
    borderTopLeftRadius: 46, borderTopRightRadius: 46 },
  avatarOrnament: { position: 'absolute', zIndex: 2, top: 8, right: 8, color: colors.decoration,
    fontSize: 24, lineHeight: 28 },
  section: { gap: 8, paddingTop: 8 },
  sectionTitle: { color: colors.text, fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.6 },
  sectionTitleCompact: { fontSize: 20, lineHeight: 25, letterSpacing: -0.3 },
  moduleList: { overflow: 'hidden' },
  moduleRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 11, gap: 14 },
  moduleDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderSoft },
  pressed: { backgroundColor: colors.surfaceSoft },
  symbol: { width: 42, height: 42, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  glyphFrame: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', transform: [{ scale: 0.86 }] },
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
  name: { color: colors.text, fontSize: 20, lineHeight: 25, fontWeight: '700', letterSpacing: -0.25 },
  summary: { color: colors.muted, fontSize: 16, lineHeight: 22 },
  chevron: { width: 8, height: 8, flexShrink: 0, borderTopWidth: 1.5, borderRightWidth: 1.5, borderColor: colors.muted, transform: [{ rotate: '45deg' }], marginRight: 3 },
  statusPlanned: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  planningLink: { minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center', borderRadius: 8,
    paddingHorizontal: 2 },
  planningLinkText: { color: colors.accentStrong, fontSize: 17, lineHeight: 23,
    textDecorationLine: 'underline' },
  planningTabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  planningTab: { minHeight: 44, justifyContent: 'center', borderBottomWidth: 2,
    borderBottomColor: 'transparent', paddingHorizontal: 4 },
  planningTabSelected: { borderBottomColor: colors.accent },
  planningTabText: { color: colors.text, fontSize: 14, lineHeight: 20 },
  planningTabTextSelected: { color: colors.accentStrong, fontWeight: '700' },
  planningPreview: { minHeight: 116, flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: colors.hero, padding: 14 },
  planningPreviewCopy: { flex: 1, minWidth: 0, gap: 5 },
  planningPreviewTitle: { color: colors.text, fontSize: 22, lineHeight: 28, fontWeight: '700' },
  planningPreviewText: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  planningPreviewStatus: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  planningOrnament: { width: 48, height: 48, flexShrink: 0, alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.decoration, transform: [{ rotate: '45deg' }] },
  planningOrnamentInner: { width: 25, height: 25, borderWidth: 5, borderColor: colors.border,
    backgroundColor: colors.surfaceSoft },
}));
