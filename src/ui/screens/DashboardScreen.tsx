import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { UmmahApp } from '../../application/useUmmahApp';
import { PRAYER_NAMES } from '../../core/types';
import { remainingSeconds } from '../../engines/focus/focusEngine';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { PrayerLandscape } from '../components/PrayerLandscape';
import { calendarDayLabel, clockTime, duration } from '../format';
import { createThemedStyles, tokens, useTheme } from '../theme';
import { useResponsiveLayout } from '../layout';

export function DashboardScreen({ app, onOpenFocus, onOpenLearning,
  onOpenPrayerMethod, onOpenCity }: {
  app: UmmahApp;
  onOpenFocus: () => void;
  onOpenPrayerMethod: () => void;
  onOpenLearning: () => void;
  onOpenCity: () => void;
}) {
  const { styles } = useTheme();
  const local = useLocalStyles();
  const layout = useResponsiveLayout();
  const { compact, fontScale } = layout;
  const actionTileWidth = Math.min(260, Math.max(168, Math.round(layout.contentWidth * 0.58)));
  const [prayerDetailsExpanded, setPrayerDetailsExpanded] = useState(false);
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
          <View style={local.countdownRow}>
            <Text style={local.countdownLabel}>Beginnt in</Text>
            <Text style={local.countdown}>{duration((app.nextPrayer.at - app.now) / 1000)}</Text>
          </View>
        </View>
      </View>
      <View style={local.heroDivider} />
      </Pressable>
      {/* Deko ausblenden, solange die Details offen sind, damit sie Text und Buttons nicht überlappt. */}
      {fontScale < 1.2 && !prayerDetailsExpanded && <PrayerLandscape compact={compact} />}
      {prayerDetailsExpanded && <View style={local.inlineDetails}>
        <Text style={styles.muted}>{app.prayerMethod.label} · Europe/Zurich. Astronomische Näherung; lokale Moscheezeiten können abweichen.</Text>
        <View style={styles.wrap}>
          <Button compact secondary label="Stadt ändern" onPress={onOpenCity} />
          <Button compact secondary label="Methode ändern" onPress={onOpenPrayerMethod} />
        </View>
      </View>}
    </Card>
    <View style={[local.prayerOverview, compact && local.prayerOverviewCompact]}>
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
  </>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  intro: { gap: 1, paddingTop: 0, paddingBottom: 0 },
  greeting: { ...tokens.typography.display, color: colors.text, fontSize: 43, lineHeight: 48, letterSpacing: -1.2 },
  introCopy: { color: colors.muted, fontSize: 16, lineHeight: 21, fontWeight: '400' },
  heroCard: { marginHorizontal: -20, marginTop: -4, paddingHorizontal: 24, paddingTop: 18, paddingBottom: 0, minHeight: 174 },
  greetingCompact: { fontSize: 27, lineHeight: 31, letterSpacing: -0.8 },
  heroCardCompact: { marginHorizontal: -12, paddingHorizontal: 14, paddingTop: 12, paddingBottom: 0, minHeight: 150 },
  heroTopline: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  heroPressable: { gap: 6, borderRadius: tokens.radii.lg, minHeight: 156 },
  heroPressableCompact: { minHeight: 138 },
  heroPressed: { opacity: 0.72 },
  inlineDetails: { gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.heroBorder, paddingTop: 12 },
  eyebrow: { color: colors.muted, fontSize: 11, lineHeight: 16, fontWeight: '700', letterSpacing: 0.9,
    textTransform: 'uppercase', flexShrink: 1 },
  dayBadge: { display: 'none' },
  heroRow: { position: 'relative', flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 112 },
  heroRowCompact: { minHeight: 88 },
  heroCopy: { flex: 1, minWidth: 0, gap: 6 },
  prayerName: { ...tokens.typography.display, color: colors.accentStrong, fontSize: 25, lineHeight: 30 },
  prayerTime: { ...tokens.typography.display, color: colors.accentStrong, fontSize: 46, lineHeight: 52, letterSpacing: -1.5, fontVariant: ['tabular-nums'] },
  prayerTimeCompact: { fontSize: 42, lineHeight: 47 },
  heroDivider: { display: 'none' },
  countdownRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'flex-start', gap: 4 },
  countdownLabel: { color: colors.muted, fontSize: 15, lineHeight: 20 },
  countdown: { color: colors.muted, fontSize: 15, lineHeight: 20, fontWeight: '500', fontVariant: ['tabular-nums'] },
  caption: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  prayerOverview: { minHeight: 116, backgroundColor: colors.surface, borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, padding: 12, gap: 6 },
  prayerOverviewCompact: { minHeight: 96, padding: 8, gap: 5 },
  overviewHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 4, paddingHorizontal: 4, paddingTop: 0 },
  overviewTitle: { color: colors.text, fontSize: 16, lineHeight: 21, fontWeight: '700' },
  overviewLabel: { color: colors.muted, fontSize: 14, lineHeight: 19 },
  prayerStrip: { flexDirection: 'row', alignItems: 'stretch' },
  prayerCell: { flex: 1, minWidth: 0, alignItems: 'center', paddingHorizontal: 1, paddingTop: 6, paddingBottom: 6, gap: 3, borderRadius: 18 },
  prayerCellActive: { backgroundColor: colors.surfaceSoft },
  prayerLabel: { color: colors.muted, fontSize: 11, lineHeight: 15 },
  listTime: { color: colors.text, fontSize: 15, lineHeight: 19, fontWeight: '600', fontVariant: ['tabular-nums'] },
  activeText: { color: colors.accent, fontWeight: '700' },
  activeMarker: { width: 4, height: 4, borderRadius: 2, marginTop: 2, backgroundColor: 'transparent' },
  activeMarkerVisible: { backgroundColor: colors.accent },
  actionCarouselScroll: { flexGrow: 0, marginTop: -6 },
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
  lumiLabel: { color: colors.accent, fontSize: 10, lineHeight: 15, fontWeight: '700', letterSpacing: 0.8 },
  sectionTitle: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: '700', flexShrink: 1,
    letterSpacing: -0.25 },
}));
