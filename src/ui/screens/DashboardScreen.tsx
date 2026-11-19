import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { UmmahApp } from '../../application/useUmmahApp';
import type { LearningApp } from '../../application/useLearning';
import type { PersonalPreferencesApp } from '../../application/usePersonalPreferences';
import { QUICK_ACTION_IDS, type QuickActionId } from '../../data/personalPreferencesRepository';
import { PRAYER_NAMES } from '../../core/types';
import { remainingSeconds } from '../../engines/focus/focusEngine';
import { pathProgress } from '../../engines/learning/learningPaths';
import { LEARNING_PATHS } from '../../features/learning/paths';
import { QUESTIONS } from '../../features/learning/questions';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { PrayerLandscape } from '../components/PrayerLandscape';
import { DetailsDisclosure } from '../components/DetailsDisclosure';
import { calendarDayLabel, clockTime, duration } from '../format';
import { createThemedStyles, tokens, useTheme } from '../theme';
import { useResponsiveLayout } from '../layout';

const QUICK_ACTION_LABELS: Record<QuickActionId, string> = {
  learning: 'Lernen', focus: 'Fokus', mosques: 'Moscheen', knowledge: 'Nachlesen',
};

export function DashboardScreen({ app, learning, personal, onOpenFocus, onOpenSettings, onOpenLearning,
  onOpenPrayerMethod, onOpenQuickAction, onOpenCity }: {
  app: UmmahApp;
  learning: LearningApp;
  personal: PersonalPreferencesApp;
  onOpenFocus: () => void;
  onOpenSettings: () => void;
  onOpenPrayerMethod: () => void;
  onOpenLearning: () => void;
  onOpenCity: () => void;
  onOpenQuickAction: (id: QuickActionId) => void;
}) {
  const { styles } = useTheme();
  const local = useLocalStyles();
  const layout = useResponsiveLayout();
  const { compact, fontScale } = layout;
  const actionTileWidth = Math.min(260, Math.max(168, Math.round(layout.contentWidth * 0.58)));
  const [prayerDetailsExpanded, setPrayerDetailsExpanded] = useState(false);
  const [quickActionsExpanded, setQuickActionsExpanded] = useState(false);
  const progressByPath = useMemo(
    () => LEARNING_PATHS.map((path) => ({ path, progress: pathProgress(path, QUESTIONS, learning.progress) })),
    [learning.progress],
  );
  const currentPath = progressByPath.find((entry) => !entry.progress.complete) ?? progressByPath[0]!;
  const notificationBadge = !app.notificationDeliveryAvailable ? 'Vorschau'
    : app.notificationSchedule.status === 'scheduled' ? 'Bestätigt'
      : app.notificationSchedule.status === 'syncing' ? 'Wird geplant'
        : app.notificationSchedule.status === 'failed' ? 'Fehler' : 'Aus';
  const notificationText = !app.notificationDeliveryAvailable
    ? 'Im Browser nur Vorschau – keine Zustellung.'
    : app.notificationSchedule.status === 'scheduled'
      ? `${app.notificationSchedule.count} Erinnerungen auf deinem Gerät geplant.`
      : app.notificationSchedule.status === 'syncing'
        ? 'Erinnerungen werden geplant … noch nicht bestätigt.'
        : app.notificationSchedule.status === 'failed'
          ? 'Planung fehlgeschlagen. Bitte Einstellungen prüfen.'
          : 'Erst erlauben, dann Erinnerungen planen.';

  return <>
    <View style={local.intro}>
      <Text accessibilityRole="header" maxFontSizeMultiplier={1.1}
        style={[local.greeting, compact && local.greetingCompact]}>Salam.</Text>
      <Text style={local.introCopy}>{new Date(app.now).toLocaleDateString('de-CH', {
        timeZone: 'Europe/Zurich', weekday: 'long', day: 'numeric', month: 'long',
      })}</Text>
    </View>
    <Card hero style={[local.heroCard, compact && local.heroCardCompact]}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: prayerDetailsExpanded }}
        accessibilityLabel={`Nächstes Gebet ${PRAYER_NAMES[app.nextPrayer.id]} um ${clockTime(app.nextPrayer.at)}. Berechnungsdetails anzeigen`}
        onPress={() => setPrayerDetailsExpanded((expanded) => !expanded)} style={({ pressed }) => [
          local.heroPressable, pressed && local.heroPressed,
        ]}>
      <View style={local.heroTopline}>
        <Text style={local.eyebrow}>Nächstes Gebet</Text>
        <Text style={local.dayBadge}>{calendarDayLabel(app.nextPrayer.at, app.now)}</Text>
      </View>
      <View style={local.heroRow}>
        <View style={local.heroCopy}>
          <Text style={local.prayerName}>{PRAYER_NAMES[app.nextPrayer.id]}</Text>
          <Text adjustsFontSizeToFit minimumFontScale={0.78} maxFontSizeMultiplier={1.1} numberOfLines={1}
            style={[local.prayerTime, compact && local.prayerTimeCompact]}>{clockTime(app.nextPrayer.at)}</Text>
        </View>
        {fontScale < 1.2 && <PrayerLandscape compact={compact} />}
      </View>
      <View style={local.heroDivider} />
      <View style={local.countdownRow}>
        <Text style={local.countdownLabel}>Beginnt in</Text>
        <Text style={local.countdown}>{duration((app.nextPrayer.at - app.now) / 1000)}</Text>
      </View>
      </Pressable>
      {prayerDetailsExpanded && <View style={local.inlineDetails}>
        <Text style={styles.muted}>{app.prayerMethod.label} · Europe/Zurich. Astronomische Näherung; lokale Moscheezeiten können abweichen.</Text>
        <View style={styles.wrap}>
          <Button compact secondary label="Stadt ändern" onPress={onOpenCity} />
          <Button compact secondary label="Methode ändern" onPress={onOpenPrayerMethod} />
        </View>
      </View>}
    </Card>
    <View style={local.prayerOverview}>
      <View style={local.overviewHeading}>
        <Text style={local.overviewTitle}>Gebetszeiten</Text>
        <Text style={local.overviewLabel}>{new Date(app.now).toLocaleDateString('de-CH', {
          timeZone: 'Europe/Zurich', day: 'numeric', month: 'long',
        })}</Text>
      </View>
      <View style={local.prayerStrip}>
        {app.times.map((prayer) => {
          const active = prayer.at === app.nextPrayer.at;
          return <View key={prayer.id} accessible
            accessibilityLabel={`${PRAYER_NAMES[prayer.id]}, ${clockTime(prayer.at)}${active ? ', als Nächstes' : prayer.at <= app.now ? ', Zeitpunkt vergangen' : ''}`}
            style={[local.prayerCell, active && local.prayerCellActive]}>
            <Text maxFontSizeMultiplier={1.05} adjustsFontSizeToFit minimumFontScale={0.72}
              numberOfLines={1} style={[local.prayerLabel, active && local.activeText]}>
              {PRAYER_NAMES[prayer.id]}
            </Text>
            <Text maxFontSizeMultiplier={1.05} adjustsFontSizeToFit minimumFontScale={0.72}
              numberOfLines={1} style={[local.listTime, active && local.activeText]}>
              {clockTime(prayer.at)}
            </Text>
            <View style={[local.activeMarker, active && local.activeMarkerVisible]} accessible={false} />
          </View>;
        })}
      </View>
    </View>
    <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false}
      snapToInterval={actionTileWidth + 10} decelerationRate="fast"
      style={local.actionCarouselScroll} contentContainerStyle={local.actionCarousel}>
      <Pressable accessibilityRole="button" accessibilityLabel={app.session ? 'Zum laufenden Fokus' : 'Fokus starten'}
        onPress={onOpenFocus} style={({ pressed }) => [local.actionTile,
          { width: actionTileWidth }, compact && local.actionTileCompact, local.focusTile,
          pressed && local.heroPressed]}>
        <Text maxFontSizeMultiplier={1.1} style={local.actionTitle}>Fokus</Text>
        <Text maxFontSizeMultiplier={1.2} style={local.actionSubtitle}>{app.session ? 'Timer öffnen' : 'Timer starten'} <Text accessible={false}>→</Text></Text>
        <View accessible={false} style={local.actionOrnament} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Weiterlernen" onPress={onOpenLearning}
        style={({ pressed }) => [local.actionTile,
          { width: actionTileWidth }, compact && local.actionTileCompact, local.learningTile,
          pressed && local.heroPressed]}>
        <Text maxFontSizeMultiplier={1.1} style={local.actionTitle}>Lernen</Text>
        <Text maxFontSizeMultiplier={1.2} style={local.actionSubtitle}>Weiterlernen <Text accessible={false}>→</Text></Text>
      </Pressable>
      {(app.session || app.paused || app.salahLockState.status === 'active' || app.salahLockState.status === 'scheduled')
        && <Text style={local.caption}>{app.salahLockState.status === 'active' ? 'Native Sperre aktiv.'
          : app.salahLockState.status === 'scheduled' ? 'Native Sperre geplant.'
            : app.paused ? 'Fokus pausiert.'
              : app.session ? `Fokus-Timer · noch ${duration(remainingSeconds(app.session, app.now))}.` : 'Fokus-Timer.'}</Text>}
      {app.focusStatisticsError && <Text accessibilityRole="alert" style={styles.notice}>Statistik nicht verfügbar. Im Fokus erneut versuchen.</Text>}
    </ScrollView>
    <Pressable accessibilityRole="button" accessibilityLabel="Weiterlernen" onPress={onOpenLearning}
      style={({ pressed }) => [local.learningRow, pressed && local.heroPressed]}>
      <View style={local.learningTitleGroup}>
        <Text accessibilityRole="header" style={local.sectionTitle}>Weiterlernen</Text>
        <Text numberOfLines={1} style={styles.muted}>{learning.ready
          ? `${currentPath.path.title} · ${currentPath.progress.answered}/${currentPath.progress.total} richtig`
          : 'Lernfortschritt wird geladen …'}</Text>
      </View>
      <Text accessible={false} style={local.rowChevron}>›</Text>
    </Pressable>
    <Card>
      <View style={local.learningHeading}>
        <Text accessibilityRole="header" style={local.sectionTitle}>Deine Schnellzugriffe</Text>
        <Button compact secondary label={quickActionsExpanded ? 'Fertig' : 'Anpassen'}
          onPress={() => setQuickActionsExpanded((expanded) => !expanded)} />
      </View>
      <View style={styles.wrap}>{personal.preferences.quickActions.map((id) => <Button key={id}
        label={QUICK_ACTION_LABELS[id]} onPress={() => onOpenQuickAction(id)} />)}</View>
      {quickActionsExpanded && <View style={local.quickEditor}>
        {([0, 1] as const).map((slot) => <View key={slot} style={local.quickSlot}>
          <Text style={styles.muted}>Platz {slot + 1}</Text>
          <View style={styles.wrap}>{QUICK_ACTION_IDS.map((id) => <Button key={id} compact secondary
            label={QUICK_ACTION_LABELS[id]} selected={personal.preferences.quickActions[slot] === id}
            disabled={personal.saving} onPress={() => { void personal.setQuickAction(slot, id); }} />)}</View>
        </View>)}
        {personal.error && <Text accessibilityRole="alert" style={styles.notice}>{personal.error}</Text>}
      </View>}
    </Card>
    <Card>
      <View style={local.learningHeading}>
        <Text style={local.sectionTitle}>Erinnerungen</Text>
        <Text style={styles.badge}>{notificationBadge}</Text>
      </View>
      <Text style={styles.muted}>{notificationText}</Text>
      {app.notificationDeliveryAvailable && app.notificationPermission === 'undetermined'
        ? <Button compact label="Benachrichtigungen erlauben" onPress={app.requestNotificationPermission} />
        : <Button compact secondary label="Erinnerungen einstellen" onPress={onOpenSettings} />}
    </Card>
    <View style={local.details}>
      <Text style={local.caption}>Gebetszeiten berechnet · lokal abgleichen.</Text>
      <DetailsDisclosure title="Zur Berechnung">
        <Text style={styles.muted}>{app.prayerMethod.label} · Europe/Zurich. Astronomische Näherung; lokale Moscheezeiten können abweichen. Keine religiöse oder fachliche Freigabe.</Text>
        <Button compact secondary label="Ort & Methode" onPress={onOpenSettings} />
      </DetailsDisclosure>
    </View>
  </>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  intro: { gap: 2, paddingTop: 0, paddingBottom: 8 },
  greeting: { ...tokens.typography.display, color: colors.text, fontSize: 48, lineHeight: 53, letterSpacing: -1.35 },
  introCopy: { color: colors.muted, fontSize: 18, lineHeight: 24, fontWeight: '400' },
  heroCard: { marginHorizontal: -20, paddingHorizontal: 24, paddingVertical: 18, minHeight: 214 },
  greetingCompact: { fontSize: 30, lineHeight: 35, letterSpacing: -0.9 },
  heroCardCompact: { marginHorizontal: -12, paddingHorizontal: 14, paddingVertical: 12, minHeight: 156 },
  heroTopline: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  heroPressable: { gap: 6, borderRadius: tokens.radii.lg, minHeight: 176 },
  heroPressed: { opacity: 0.72 },
  inlineDetails: { gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.heroBorder, paddingTop: 12 },
  eyebrow: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: '500', flexShrink: 1 },
  dayBadge: { display: 'none' },
  heroRow: { position: 'relative', flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 112 },
  heroRowCompact: { minHeight: 88 },
  heroCopy: { flex: 1, minWidth: 0, gap: 4 },
  prayerName: { ...tokens.typography.display, color: colors.accentStrong, fontSize: 31, lineHeight: 36 },
  prayerTime: { ...tokens.typography.display, color: colors.accentStrong, fontSize: 58, lineHeight: 63, letterSpacing: -1.8, fontVariant: ['tabular-nums'] },
  prayerTimeCompact: { fontSize: 50, lineHeight: 56 },
  heroDivider: { display: 'none' },
  countdownRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'flex-start', gap: 4 },
  countdownLabel: { color: colors.muted, fontSize: 17, lineHeight: 23 },
  countdown: { color: colors.muted, fontSize: 17, lineHeight: 23, fontWeight: '500', fontVariant: ['tabular-nums'] },
  caption: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  prayerOverview: { minHeight: 146, backgroundColor: colors.surface, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, padding: 14, gap: 9 },
  prayerOverviewCompact: { minHeight: 118, padding: 10, gap: 7 },
  overviewHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 6, paddingHorizontal: 6, paddingTop: 2 },
  overviewTitle: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: '700' },
  overviewLabel: { color: colors.muted, fontSize: 16, lineHeight: 22 },
  prayerStrip: { flexDirection: 'row', alignItems: 'stretch' },
  prayerCell: { flex: 1, minWidth: 0, alignItems: 'center', paddingHorizontal: 1, paddingTop: 10, paddingBottom: 8, gap: 5, borderRadius: 18 },
  prayerCellActive: { backgroundColor: colors.surfaceSoft },
  prayerLabel: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  listTime: { color: colors.text, fontSize: 17, lineHeight: 22, fontWeight: '600', fontVariant: ['tabular-nums'] },
  activeText: { color: colors.accent, fontWeight: '700' },
  activeMarker: { width: 4, height: 4, borderRadius: 2, marginTop: 2, backgroundColor: 'transparent' },
  activeMarkerVisible: { backgroundColor: colors.accent },
  actionCarouselScroll: { flexGrow: 0 },
  actionCarousel: { gap: 10, paddingVertical: 3 },
  actionTile: { position: 'relative', flexShrink: 0, minHeight: 126, justifyContent: 'center',
    gap: 8, overflow: 'hidden', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 18 },
  actionTileCompact: { minHeight: 92, gap: 4, paddingHorizontal: 14, paddingVertical: 12 },
  focusTile: { backgroundColor: colors.backgroundElevated },
  learningTile: { backgroundColor: colors.surfaceSoft },
  actionTitle: { color: colors.text, fontSize: 25, lineHeight: 31, fontWeight: '700' },
  actionTitleCompact: { fontSize: 20, lineHeight: 25 },
  actionSubtitle: { color: colors.text, fontSize: 17, lineHeight: 23 },
  actionSubtitleCompact: { fontSize: 15, lineHeight: 20 },
  actionOrnament: { position: 'absolute', right: -22, bottom: -28, width: 100, height: 100,
    borderWidth: 2, borderColor: colors.decoration, transform: [{ rotate: '45deg' }], opacity: 0.65 },
  learningRow: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 12, paddingHorizontal: 8, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border },
  rowChevron: { color: colors.text, fontSize: 28, lineHeight: 32 },
  learningHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  learningTitleGroup: { flex: 1, minWidth: 160, gap: 2 },
  lumiLabel: { color: colors.accent, fontSize: 10, lineHeight: 15, fontWeight: '700', letterSpacing: 0.8 },
  sectionTitle: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: '700', flexShrink: 1,
    letterSpacing: -0.25 },
  details: { gap: 10, paddingHorizontal: 2 },
  quickEditor: { gap: 12, paddingTop: 4 },
  quickSlot: { gap: 6 },
}));
