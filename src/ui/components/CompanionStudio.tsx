import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { useCompanion } from '../../application/useCompanion';
import { canEquipCompanionItem, companionForXp } from '../../engines/gamification/companion';
import { COMPANION_ITEMS } from '../../features/gamification/companion';
import type { CompanionAppearance, CompanionItem, CompanionSlot } from '../../features/gamification/companion';
import { createThemedStyles, tokens, useTheme } from '../theme';
import { useResponsiveLayout } from '../layout';
import { Button } from './Button';
import { Card } from './Card';
import { CompanionAvatar } from './CompanionAvatar';
import { CompanionJourney } from './CompanionJourney';
import { DetailsDisclosure } from './DetailsDisclosure';
import { MotionView } from './Motion';

interface Props {
  companion: ReturnType<typeof useCompanion>;
  xp: number;
  onLearn: () => void;
  activity?: ReactNode;
}

const TABS: readonly { slot: CompanionSlot; label: string }[] = [
  { slot: 'body', label: 'Form' },
  { slot: 'color', label: 'Farbe' },
  { slot: 'accessory', label: 'Extras' },
  { slot: 'scene', label: 'Welt' },
];

export function CompanionStudio({ companion, xp, onLearn, activity }: Props) {
  const { styles } = useTheme();
  const studioStyles = useStudioStyles();
  const { safeWidth, fontScale } = useResponsiveLayout();
  const compact = safeWidth <= 600;
  const roomyText = fontScale >= 1.25;
  const avatarSize = compact ? (roomyText ? 104 : 116) : 196;
  const level = companionForXp(xp);
  const [slot, setSlot] = useState<CompanionSlot>('body');
  const [previewItem, setPreviewItem] = useState<CompanionItem | null>(null);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(companion.appearance.name);
  const [nameMessage, setNameMessage] = useState<string | null>(null);
  const [focusedControl, setFocusedControl] = useState<string | null>(null);

  useEffect(() => {
    if (!editingName) setDraftName(companion.appearance.name);
  }, [companion.appearance.name, editingName]);

  const visibleItems = useMemo(() => COMPANION_ITEMS.filter((item) => item.slot === slot), [slot]);
  const previewAppearance: CompanionAppearance = previewItem
    ? { ...companion.appearance, [previewItem.slot]: previewItem.id }
    : companion.appearance;
  const previewUnlocked = previewItem ? canEquipCompanionItem(previewItem.slot, previewItem.id, xp) : true;
  const previewEquipped = previewItem ? companion.appearance[previewItem.slot] === previewItem.id : true;
  const unlockedCount = COMPANION_ITEMS.filter((item) => canEquipCompanionItem(item.slot, item.id, xp)).length;
  const nextItem = [...COMPANION_ITEMS].filter((item) => item.level > level.current.level).sort((a, b) => a.level - b.level)[0];
  const activeTab = TABS.find((tab) => tab.slot === slot)!;
  const visibleUnlockedCount = visibleItems.filter((item) => canEquipCompanionItem(item.slot, item.id, xp)).length;
  const progressWidth = `${Math.max(0, Math.min(100, level.progressPercent))}%` as `${number}%`;
  const itemCards = visibleItems.map((item) => {
    const unlocked = canEquipCompanionItem(item.slot, item.id, xp);
    const equipped = companion.appearance[item.slot] === item.id;
    const selected = previewItem?.id === item.id || (!previewItem && equipped);
    return <Pressable key={item.id} accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${equipped ? 'angelegt' : unlocked ? 'freigeschaltet' : `ab Level ${item.level}`}, Vorschau`}
      accessibilityState={{ selected }} onPress={() => setPreviewItem(equipped ? null : item)}
      onFocus={() => setFocusedControl(`item-${item.slot}-${item.id}`)} onBlur={() => setFocusedControl(null)}
      style={({ pressed }) => [studioStyles.item, compact && studioStyles.itemCompact,
        selected && studioStyles.itemSelected,
        focusedControl === `item-${item.slot}-${item.id}` && studioStyles.focused, pressed && studioStyles.pressed]}>
      <ItemSwatch item={item} />
      <Text style={studioStyles.itemName}>{item.name}</Text>
      <Text style={studioStyles.itemDescription}>{item.description}</Text>
      <Text style={[studioStyles.itemStatus, unlocked && studioStyles.itemStatusUnlocked]}>
        {equipped ? 'Angelegt' : unlocked ? 'Freigeschaltet' : `Ab Level ${item.level}`}
      </Text>
    </Pressable>;
  });
  const tabButtons = TABS.map((tab) => <Pressable key={tab.slot} accessibilityRole="tab"
    accessibilityState={{ selected: slot === tab.slot }} onPress={() => { setSlot(tab.slot); setPreviewItem(null); }}
    onFocus={() => setFocusedControl(`tab-${tab.slot}`)} onBlur={() => setFocusedControl(null)}
    style={({ pressed }) => [studioStyles.tab, compact && studioStyles.tabCompact,
      slot === tab.slot && studioStyles.tabActive,
      focusedControl === `tab-${tab.slot}` && studioStyles.focused, pressed && studioStyles.pressed]}>
    <Text style={[studioStyles.tabText, slot === tab.slot && studioStyles.tabTextActive]}>{tab.label}</Text>
  </Pressable>);

  async function equipPreview() {
    if (!previewItem || !previewUnlocked || previewEquipped) return;
    const equipped = await companion.equip(previewItem.slot, previewItem.id);
    if (equipped) setPreviewItem(null);
  }

  function previewJourneyItem(item: CompanionItem) {
    setSlot(item.slot);
    setPreviewItem(item);
  }

  async function saveName() {
    const trimmed = draftName.trim();
    setNameMessage(null);
    if (!trimmed) { setNameMessage('Bitte gib deinem Charakter einen Namen.'); return; }
    const saved = await companion.rename(trimmed);
    if (saved) { setEditingName(false); setDraftName(trimmed); }
    else setNameMessage('Der Name konnte nicht gespeichert werden.');
  }

  return <View style={studioStyles.stack}>
    <Card hero style={compact ? studioStyles.heroCardCompact : undefined}>
      <View style={[studioStyles.heroLayout, compact && studioStyles.heroLayoutCompact]}>
        <MotionView style={studioStyles.avatarStage} resetKey={`${previewAppearance.body}-${previewAppearance.color}-${previewAppearance.accessory}-${previewAppearance.scene}`}>
          <CompanionAvatar appearance={previewAppearance} size={avatarSize} preview={!companion.ready || Boolean(previewItem && !previewEquipped)} />
        </MotionView>
        <View style={[studioStyles.heroCopy, compact && studioStyles.heroCopyCompact]}>
          <View style={studioStyles.nameRow}>
            <Text style={[studioStyles.name, compact && studioStyles.nameCompact]}>{previewAppearance.name}</Text>
            {!editingName && <Pressable accessibilityRole="button" accessibilityLabel="Companion umbenennen"
              disabled={!companion.ready || companion.saving} accessibilityState={{ disabled: !companion.ready || companion.saving }}
              onPress={() => { setEditingName(true); setNameMessage(null); }}
              onFocus={() => setFocusedControl('rename')} onBlur={() => setFocusedControl(null)}
              style={({ pressed }) => [studioStyles.editButton, focusedControl === 'rename' && studioStyles.focused, pressed && studioStyles.pressed]}>
              <Text style={studioStyles.editText}>Umbenennen</Text>
            </Pressable>}
          </View>
          <Text style={[studioStyles.levelTitle, compact && studioStyles.centerText]}>Level {level.current.level} · {level.current.name}</Text>
          <View accessibilityRole="progressbar" accessibilityLabel="Fortschritt zum nächsten Companion-Level"
            accessibilityValue={{ min: 0, max: 100, now: level.progressPercent }} style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: progressWidth }]} />
          </View>
          <Text style={[styles.progressLabel, compact && studioStyles.centerText]}>{level.next
            ? `${level.xpIntoLevel} / ${level.xpForNextLevel} XP · nächstes Level: ${level.next.name}`
            : `${xp} XP · alle Level erreicht`}</Text>
          <Text style={[styles.muted, compact && studioStyles.centerText]}>{nextItem
            ? `Nächster Look: ${nextItem.name} ab Level ${nextItem.level}`
            : 'Alle Looks sind freigeschaltet.'}</Text>
          <Button label="Weiterlernen" onPress={onLearn} />
        </View>
      </View>
      {editingName && <View style={studioStyles.nameEditor}>
        <Text style={studioStyles.inputLabel}>Name deines Charakters</Text>
        <TextInput accessibilityLabel="Name deines Charakters" value={draftName} maxLength={24}
          onChangeText={(value) => { setDraftName(value); setNameMessage(null); }}
          autoCapitalize="words" selectTextOnFocus style={styles.input} />
        <Text style={styles.progressLabel}>{draftName.length} / 24 Zeichen</Text>
        {nameMessage && <Text accessibilityRole="alert" style={styles.notice}>{nameMessage}</Text>}
        <View style={studioStyles.actions}>
          <Button label="Name speichern" compact disabled={companion.saving || !companion.ready} onPress={() => { void saveName(); }} />
          <Button label="Abbrechen" compact secondary onPress={() => { setEditingName(false); setDraftName(companion.appearance.name); setNameMessage(null); }} />
        </View>
      </View>}
    </Card>

    {activity}

    <CompanionJourney xp={xp} previewItem={previewItem} previewAppearance={previewAppearance}
      onPreviewItem={previewJourneyItem} />

    <Card>
      <View style={studioStyles.collectionHeading}>
        <View style={studioStyles.headingCopy}>
          <Text style={studioStyles.sectionTitle}>Looks</Text>
          <Text style={styles.progressLabel}>{unlockedCount} von {COMPANION_ITEMS.length} freigeschaltet</Text>
        </View>
        <View style={studioStyles.rewardPill}>
          <Text style={studioStyles.rewardText}>{nextItem ? `Nächster Look · Level ${nextItem.level}` : 'Alles freigeschaltet'}</Text>
        </View>
      </View>

      <DetailsDisclosure title="Garderobe öffnen">

      {compact ? <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false} accessibilityRole="tablist"
        accessibilityLabel="Look-Kategorien" contentContainerStyle={studioStyles.tabRail}>
        <View style={studioStyles.tabs}>{tabButtons}</View>
      </ScrollView> : <View accessibilityRole="tablist" style={studioStyles.tabs}>{tabButtons}</View>}

      <View style={studioStyles.collectionIntro}>
        <Text style={studioStyles.collectionTitle}>{activeTab.label}</Text>
        <Text style={styles.progressLabel}>{visibleUnlockedCount} von {visibleItems.length} freigeschaltet</Text>
      </View>
      <Text style={styles.muted}>Tippe auf einen Look, um ihn oben anzusehen.</Text>
      {compact ? <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false}
        accessibilityLabel={`${activeTab.label}-Looks, horizontal wischbar`}
        contentContainerStyle={studioStyles.itemRail}>
        {itemCards}
      </ScrollView> : <View style={studioStyles.grid}>
        {itemCards}
      </View>}

      {previewItem && <View style={[studioStyles.previewBar, compact && studioStyles.previewBarCompact]}>
        <CompanionAvatar appearance={previewAppearance} size={compact ? 76 : 96} preview={!previewEquipped} />
        <View style={studioStyles.previewDetails}>
          <View style={studioStyles.previewCopy}>
            <Text style={studioStyles.previewName}>Vorschau: {previewItem.name}</Text>
            <Text style={styles.progressLabel}>{previewEquipped ? 'Das ist dein aktiver Look.' : previewUnlocked
              ? 'Freigeschaltet und bereit zum Anlegen.'
              : `Wird mit Level ${previewItem.level} freigeschaltet.`}</Text>
          </View>
          <Button label={previewEquipped ? 'Bereits angelegt' : 'Look anlegen'} compact
            disabled={previewEquipped || !previewUnlocked || companion.saving || !companion.ready}
            onPress={() => { void equipPreview(); }} />
          <Button label="Vorschau beenden" compact secondary onPress={() => setPreviewItem(null)} />
        </View>
      </View>}
      </DetailsDisclosure>

      {(companion.loading || !companion.ready) && !companion.error && <Text style={styles.muted}>Dein Charakter wird geladen …</Text>}
      {companion.error && <View accessibilityRole="alert" style={studioStyles.errorBox}>
        <Text style={styles.notice}>{companion.error}</Text>
        <Button label="Erneut laden" compact secondary onPress={() => { void companion.retryLoad(); }} />
      </View>}
      {companion.saving && <Text accessibilityLiveRegion="polite" style={styles.muted}>Dein Look wird gespeichert …</Text>}
    </Card>
  </View>;
}

function ItemSwatch({ item }: { item: CompanionItem }) {
  const studioStyles = useStudioStyles();
  if (item.slot === 'color') return <View style={studioStyles.swatchRow}>
    {(item.colors?.length ? item.colors : ['#B7DA9C']).slice(0, 3).map((color, index) =>
      <View key={`${color}-${index}`} style={[studioStyles.colorDot, { backgroundColor: color, marginLeft: index ? -8 : 0 }]} />)}
  </View>;
  const glyph = item.slot === 'body' ? (item.id === 'cloud' ? '☁' : item.id === 'pebble' ? '●' : '♧')
    : item.slot === 'scene' ? (item.id === 'cosmos' ? '✦' : item.id === 'mountains' ? '▲' : item.id === 'dusk' ? '☾' : '✿')
      : item.id === 'none' ? '—' : item.id === 'headphones' ? '◉' : item.id === 'star-pin' ? '✦' : item.id === 'cap' ? '⌒' : item.id === 'satchel' ? '▣' : '≋';
  return <View style={studioStyles.glyphCircle}><Text style={studioStyles.glyph}>{glyph}</Text></View>;
}

const useStudioStyles = createThemedStyles((colors) => StyleSheet.create({
  stack: { gap: 18 },
  heroLayout: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 20 },
  heroLayoutCompact: { flexDirection: 'column', alignItems: 'center', gap: 6 },
  avatarStage: { alignSelf: 'center' },
  heroCopy: { flex: 1, minWidth: 190, gap: 8 },
  heroCardCompact: { padding: 12, gap: 8 },
  heroCopyCompact: { alignItems: 'center', gap: 6 },
  nameCompact: { fontSize: 28, lineHeight: 34 },
  centerText: { textAlign: 'center' },
  nameRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 9 },
  name: { ...tokens.typography.display, maxWidth: '100%', flexShrink: 1, color: colors.text, fontSize: 34, lineHeight: 40, letterSpacing: -1 },
  editButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  editText: { color: colors.accentStrong, fontSize: 12, fontWeight: '700' },
  levelTitle: { color: colors.accent, fontSize: 15, lineHeight: 21, fontWeight: '700' },
  nameEditor: { gap: 8, paddingTop: 4 },
  inputLabel: { color: colors.text, fontSize: 13, lineHeight: 18, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 9 },
  collectionHeading: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  headingCopy: { flex: 1, minWidth: 190, gap: 4 },
  sectionTitle: { color: colors.text, fontSize: 20, lineHeight: 27, fontWeight: '700' },
  rewardPill: { backgroundColor: colors.warningSurface, borderRadius: tokens.radii.pill, borderWidth: 1, borderColor: colors.warning, paddingHorizontal: 11, paddingVertical: 7 },
  rewardText: { color: colors.accent, fontSize: 11, lineHeight: 15, fontWeight: '700' },
  tabs: { flexDirection: 'row', backgroundColor: colors.backgroundElevated, borderRadius: 15, padding: 4, gap: 3 },
  tabRail: { paddingRight: 22 },
  tab: { flex: 1, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 11, paddingHorizontal: 3 },
  tabCompact: { width: 82, minWidth: 82, maxWidth: 82, flexBasis: 82, flexGrow: 0, flexShrink: 0 },
  tabActive: { backgroundColor: colors.raised },
  tabText: { color: colors.muted, fontSize: 12, lineHeight: 16, fontWeight: '700' },
  tabTextActive: { color: colors.accentStrong },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  itemRail: { gap: 10, paddingRight: 34 },
  item: { flexGrow: 1, flexBasis: '30%', minWidth: 96, minHeight: 148, backgroundColor: colors.backgroundElevated,
    borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 17, padding: 11, alignItems: 'center', gap: 6 },
  itemCompact: { width: 148, flexBasis: 'auto', flexGrow: 0, minWidth: 148 },
  itemSelected: { borderColor: colors.accent, backgroundColor: colors.successSurface },
  pressed: { opacity: 0.7 },
  focused: { borderWidth: 2, borderColor: colors.focusRing },
  glyphCircle: { width: 43, height: 43, borderRadius: 22, backgroundColor: colors.illustrationBack, alignItems: 'center', justifyContent: 'center' },
  glyph: { color: colors.accentStrong, fontSize: 22, lineHeight: 27, fontWeight: '700' },
  swatchRow: { height: 43, minWidth: 55, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  colorDot: { width: 34, height: 34, borderRadius: 18, borderWidth: 2, borderColor: colors.heroBorder },
  itemName: { color: colors.text, fontSize: 13, lineHeight: 17, fontWeight: '700', textAlign: 'center' },
  itemDescription: { color: colors.muted, fontSize: 10, lineHeight: 14, textAlign: 'center', flexGrow: 1 },
  itemStatus: { color: colors.muted, fontSize: 10, lineHeight: 14, fontWeight: '700', textAlign: 'center' },
  itemStatusUnlocked: { color: colors.accent },
  previewBar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    backgroundColor: colors.surfaceSoft, borderRadius: tokens.radii.md, borderWidth: 1, borderColor: colors.border, padding: 12 },
  previewBarCompact: { alignItems: 'flex-start' },
  previewDetails: { flex: 1, minWidth: 100, alignItems: 'flex-start', gap: 10 },
  previewCopy: { width: '100%', minWidth: 0, gap: 3 },
  previewName: { color: colors.text, fontSize: 14, lineHeight: 19, fontWeight: '700' },
  collectionIntro: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 6,
    paddingTop: 2 },
  collectionTitle: { color: colors.text, fontSize: 17, lineHeight: 23, fontWeight: '700' },
  errorBox: { gap: 9, backgroundColor: colors.dangerSurface, borderRadius: tokens.radii.md, borderWidth: 1, borderColor: colors.danger, padding: 12 },
}));
