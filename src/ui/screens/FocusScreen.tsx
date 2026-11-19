import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { UmmahApp } from '../../application/useUmmahApp';
import { DEMO_APPS, PRAYERS, PRAYER_NAMES } from '../../core/types';
import { remainingSeconds } from '../../engines/focus/focusEngine';
import { summarizeFocusActivity } from '../../engines/focus/focusStatistics';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { DetailsDisclosure } from '../components/DetailsDisclosure';
import { MotionView } from '../components/Motion';
import { SettingsSection } from '../components/SettingsSection';
import { clockTime, duration } from '../format';
import { useResponsiveLayout } from '../layout';
import { createThemedStyles, tokens, useTheme } from '../theme';

const FOCUS_DURATIONS = [15, 25] as const;

function toggle<T>(items: T[], item: T): T[] {
  return items.includes(item) ? items.filter((value) => value !== item) : [...items, item];
}

function resultMessage(result: UmmahApp['lastFocusResult']): string | null {
  if (!result) return null;
  const focused = duration(result.focusedSeconds);
  if (result.outcome === 'completed') return `Fokus-Timer abgeschlossen: ${focused} Fokuszeit.`;
  if (result.outcome === 'paused') return `Fokus-Timer durch die Startpause beendet: ${focused} Fokuszeit.`;
  return `Fokus-Timer vorzeitig beendet: ${focused} Fokuszeit.`;
}

export function FocusScreen({ app }: { app: UmmahApp }) {
  const { styles } = useTheme();
  const localStyles = useLocalStyles();
  const layout = useResponsiveLayout();
  const { compact } = layout;
  const timerSize = Math.min(252, Math.round(layout.contentWidth * 0.74));
  const timerInnerSize = Math.max(0, timerSize - 22);
  const [selectionExpanded, setSelectionExpanded] = useState(false);
  const [nativeExpanded, setNativeExpanded] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState(false);
  const [deleteSucceeded, setDeleteSucceeded] = useState(false);
  const today = summarizeFocusActivity(app.focusStatistics, app.now, 1);
  const recent = summarizeFocusActivity(app.focusStatistics, app.now, 7);
  const recentDays = Array.from({ length: 7 }, (_, index) => {
    const at = app.now - (6 - index) * 86_400_000;
    const day = new Date(at).toLocaleDateString('sv-SE', { timeZone: 'Europe/Zurich' });
    const activity = app.focusStatistics.days.find((item) => item.day === day);
    return {
      day,
      weekday: new Date(at).toLocaleDateString('de-CH', { timeZone: 'Europe/Zurich', weekday: 'short' }),
      seconds: activity?.focusedSeconds ?? 0,
    };
  });
  const recentDayMaximum = Math.max(1, ...recentDays.map((item) => item.seconds));
  const hasRecentActivity = recent.focusedSeconds > 0
    || recent.completedSessions > 0
    || recent.endedEarlySessions > 0
    || recent.pausedSessions > 0;
  const nativeState = app.salahLockState.status === 'scheduled'
    ? `Für ${PRAYER_NAMES[app.salahLockState.plan.prayerId]} geplant.`
    : app.salahLockState.status === 'active'
      ? `Für ${PRAYER_NAMES[app.salahLockState.plan.prayerId]} aktiv.`
      : app.salahLockState.status === 'paused'
        ? `Bis ${clockTime(app.salahLockState.pauseUntil)} pausiert.`
        : app.salahLockState.status === 'released'
          ? `Freigegeben (${app.salahLockState.reason}).`
          : app.salahLockState.status === 'error'
            ? app.salahLockState.message
            : 'Keine native Sperre geplant.';
  const nativeSummary = app.blockingCapability.restrictions === 'verified'
    ? nativeState
    : `Keine verifizierte App-Sperre verfügbar. ${nativeState}`;
  const startDisabledReason = app.paused
    ? `Start nicht möglich: Pause bis ${clockTime(app.pauseUntil!)}.`
    : app.settings.mode === 'reminder'
      ? 'Start nicht möglich: Der Modus „Reminder“ startet keinen Fokus-Timer.'
      : app.settings.selectedApps.length === 0
        ? 'Start nicht möglich: Wähle mindestens eine Beispiel-App.'
        : !app.ready || app.focusStatisticsBusy
          ? 'Lokale Fokusdaten werden aktualisiert. Einen Moment bitte.'
          : !app.focusStatisticsAvailable
            ? 'Lade zuerst deine Fokus-Statistik erneut, damit bestehende Daten erhalten bleiben.'
            : app.focusStatisticsPendingCount > 0
              ? 'Speichere zuerst den letzten Abschluss über „Speichern erneut versuchen“.'
              : null;
  const progress = app.session
    ? Math.max(0, Math.min(100, ((Math.min(app.now, app.session.pausedAt ?? app.now)
      - app.session.startedAt - app.session.pausedDurationMs)
      / (app.session.endsAt - app.session.startedAt - app.session.pausedDurationMs)) * 100))
    : 0;
  const progressAngle = (progress / 100) * 360 - 90;
  const progressRadians = (progressAngle * Math.PI) / 180;
  const progressDotOffset = timerSize / 2 - 42;
  const progressDotX = Math.cos(progressRadians) * progressDotOffset;
  const progressDotY = Math.sin(progressRadians) * progressDotOffset;
  const outcomeMessage = resultMessage(app.lastFocusResult);
  const sessionStatus = app.session?.pausedAt !== null && app.session ? 'Sitzung pausiert'
    : app.session ? 'Läuft' : app.paused ? 'Neue Starts pausiert'
    : outcomeMessage ? 'Beendet' : startDisabledReason ? 'Noch nicht bereit' : 'Bereit';

  return <>
    <Text maxFontSizeMultiplier={1.1} style={[styles.title, localStyles.screenTitle]}>Fokus-Timer</Text>
    <Card hero style={[localStyles.timerCard, compact && localStyles.timerCardCompact]}>
      {sessionStatus !== 'Bereit' && <Text style={localStyles.statusLabel}>{sessionStatus}</Text>}
      <MotionView resetKey={sessionStatus} animateNested accessibilityRole="progressbar" accessibilityLabel={app.session
        ? `${duration(remainingSeconds(app.session, app.now))} verbleibend`
        : `Fokusdauer ${app.settings.focusMinutes} Minuten`}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(progress) }}
        style={[localStyles.timerRing, {
          width: timerSize,
          height: timerSize * 0.88,
          minHeight: timerSize * 0.88,
          borderTopLeftRadius: timerSize / 2,
          borderTopRightRadius: timerSize / 2,
        }]}>
        <View style={[localStyles.timerRingInner, {
          width: timerInnerSize,
          height: timerInnerSize * 0.957,
          minHeight: timerInnerSize * 0.957,
          borderTopLeftRadius: timerInnerSize / 2,
          borderTopRightRadius: timerInnerSize / 2,
        }]}>
          <Text adjustsFontSizeToFit minimumFontScale={0.72} maxFontSizeMultiplier={1.1} numberOfLines={1}
            style={[localStyles.timerValue, compact && localStyles.timerValueCompact]}>{app.session
            ? duration(remainingSeconds(app.session, app.now)) : `${app.settings.focusMinutes}:00`}</Text>
          <Text maxFontSizeMultiplier={1.1} style={localStyles.timerCaption}>{app.session?.pausedAt !== null && app.session
            ? 'pausiert' : app.session ? 'verbleibend' : 'min : sek'}</Text>
        </View>
        <View accessible={false} style={localStyles.timerPeakOuter} />
        <View accessible={false} style={localStyles.timerPeakInner} />
        <Text accessible={false} style={localStyles.timerOrnament}>✦</Text>
        <View accessible={false} style={[localStyles.timerCorner, localStyles.timerCornerLeft]} />
        <View accessible={false} style={[localStyles.timerCorner, localStyles.timerCornerRight]} />
        {app.session && <View style={[localStyles.progressDot, {
          left: timerSize / 2 - 6,
          top: timerSize / 2 - 6,
          transform: [{ translateX: progressDotX }, { translateY: progressDotY }],
        }]} />}
      </MotionView>
      {app.session ? <>
        <View style={styles.row}>
          <Text style={styles.progressLabel}>Start {clockTime(app.session.startedAt)}</Text>
          <Text style={styles.progressLabel}>{app.session.pausedAt === null
            ? `Ende ${clockTime(app.session.endsAt)}` : `Pausiert seit ${clockTime(app.session.pausedAt)}`}</Text>
        </View>
        <Text style={styles.muted}>Die Dauer lässt sich nach dem Beenden ändern.</Text>
      </> : <View accessibilityLabel="Fokusdauer auswählen" style={localStyles.presets}>{FOCUS_DURATIONS.map((minutes) => <View key={minutes} style={localStyles.presetItem}>
        <Button compact secondary label={`${minutes} min`} selected={app.settings.focusMinutes === minutes}
          onPress={() => app.updateSettings({ ...app.settings, focusMinutes: minutes })} />
      </View>)}</View>}
      {app.paused ? <Text style={styles.notice}>Neue Fokus-Timer- und native Planungsstarts sind bis {clockTime(app.pauseUntil!)} pausiert.</Text> : null}
      {startDisabledReason && !app.session ? <Text style={styles.notice}>{startDisabledReason}</Text> : null}
      <View style={localStyles.actions}>
        {app.session ? <>
          <Button label={app.session.pausedAt === null ? 'Timer pausieren' : 'Timer fortsetzen'}
            onPress={() => { void (app.session?.pausedAt === null ? app.pauseDemo() : app.resumeDemo()); }} />
          <Button secondary label="Timer vorzeitig beenden" onPress={app.endDemo} />
        </> : <>
          <Button label="Fokus starten" onPress={app.startDemo} disabled={Boolean(startDisabledReason)} />
        </>}
      </View>
      <Text style={localStyles.demoBoundary}>Andere Apps bleiben verfügbar. Der lokale Timer sperrt keine Apps.</Text>
      {outcomeMessage ? <Text accessibilityLiveRegion="polite" style={localStyles.outcome}>{outcomeMessage}</Text> : null}
    </Card>

    {!app.session && <Pressable accessibilityRole="button"
      accessibilityLabel={app.paused ? 'Neue Fokusstarts wieder erlauben' : 'Neue Fokusstarts eine Stunde pausieren'}
      onPress={app.paused ? app.resume : app.pauseForHour}
      style={({ pressed }) => [localStyles.pauseRow, pressed && localStyles.pauseRowPressed]}>
      <Text style={localStyles.pauseRowText}>{app.paused
        ? 'Neue Fokusstarts wieder erlauben' : 'Neue Fokusstarts 1 Std. pausieren'}</Text>
      <Text accessible={false} style={localStyles.pauseChevron}>›</Text>
    </Pressable>}

    <Card style={[localStyles.statisticsCard, compact && localStyles.statisticsCardCompact]}>
      <Text maxFontSizeMultiplier={1.1}
        style={[localStyles.sectionTitle, compact && localStyles.sectionTitleCompact]}>Deine Fokuszeit</Text>
      {app.focusStatisticsAvailable && hasRecentActivity && <View style={localStyles.metricRow}>
        <View style={localStyles.metric}>
          <Text style={localStyles.stat}>{duration(today.focusedSeconds)}</Text>
          <Text style={localStyles.metricLabel}>Heute · {today.completedSessions} abgeschlossen</Text>
        </View>
        <View style={localStyles.metric}>
          <Text style={localStyles.stat}>{duration(recent.focusedSeconds)}</Text>
          <Text style={localStyles.metricLabel}>7 Tage · {recent.completedSessions} abgeschlossen</Text>
        </View>
      </View>}
      {app.focusStatisticsAvailable && hasRecentActivity && (recent.endedEarlySessions > 0 || recent.pausedSessions > 0)
        ? <Text style={styles.muted}>{recent.endedEarlySessions} vorzeitig beendet · {recent.pausedSessions} pausiert</Text> : null}
      {app.focusStatisticsAvailable && hasRecentActivity && <View accessibilityLabel="Fokuszeit der letzten sieben Tage" style={localStyles.weekChart}>
        {recentDays.map((item) => <View key={item.day} accessible
          accessibilityLabel={`${item.weekday}, ${duration(item.seconds)} Fokuszeit`}
          style={localStyles.weekDay}>
          <View style={localStyles.weekBarTrack}>
            <View style={[localStyles.weekBar, { height: Math.max(3, (item.seconds / recentDayMaximum) * 58) }]} />
          </View>
          <Text style={localStyles.weekday}>{item.weekday.replace('.', '')}</Text>
          <Text style={localStyles.weekValue}>{item.seconds > 0 ? Math.round(item.seconds / 60) : '–'}</Text>
        </View>)}
      </View>}
      {app.focusStatisticsAvailable && hasRecentActivity && <Text style={localStyles.smallPrint}>Minuten pro Tag · abgelaufene Timerzeit belegt keine ununterbrochene Konzentration.</Text>}
      {app.focusStatisticsAvailable && !hasRecentActivity && <View style={[localStyles.emptyState, compact && localStyles.emptyStateCompact]}>
        <Text style={localStyles.emptyTitle}>Noch keine Fokusaktivität</Text>
        <Text style={styles.muted}>Deine abgeschlossenen und vorzeitig beendeten Sitzungen erscheinen nach der ersten Fokuszeit hier.</Text>
      </View>}
      {app.focusStatisticsBusy && <Text accessibilityLiveRegion="polite" style={styles.muted}>Lokale Fokusdaten werden aktualisiert …</Text>}
      {app.focusStatisticsError && <Text accessibilityRole="alert" style={styles.notice}>{app.focusStatisticsError}</Text>}
      {deleteSucceeded && <Text accessibilityLiveRegion="polite" style={styles.muted}>Die lokale Fokus-Statistik wurde gelöscht.</Text>}
      {(!app.focusStatisticsAvailable || app.focusStatisticsPendingCount > 0) && <Button secondary
        label={app.focusStatisticsAvailable ? 'Speichern erneut versuchen' : 'Fokus-Statistik erneut laden'}
        disabled={app.focusStatisticsBusy} onPress={() => { void app.retryFocusStatistics(); }} />}
      <DetailsDisclosure title="Speicherung und lokale Daten">
        <Text style={localStyles.smallPrint}>Eine laufende Fokuszeit wird lokal gespeichert und nach erneutem Öffnen aus ihren Zeitpunkten wiederhergestellt.</Text>
        <Text style={localStyles.smallPrint}>Während einer aktiven oder pausierten Fokuszeit werden Sitzungs-ID, Start, Deadline und Pausenstand lokal gespeichert. Nach der einmaligen Verbuchung werden diese Zeitpunkte entfernt. Die Historie enthält höchstens 30 Tagessummen ohne App-Namen oder Gebetsbezug.</Text>
        {deleteConfirmation ? <View style={localStyles.confirmation}>
          <Text style={styles.notice}>Alle lokalen Fokus-Tagessummen wirklich löschen?</Text>
          <View style={styles.wrap}>
            <Button compact secondary label="Abbrechen" disabled={app.focusStatisticsBusy} onPress={() => setDeleteConfirmation(false)} />
            <Button compact label="Statistik endgültig löschen"
              disabled={app.focusStatisticsBusy || Boolean(app.session) || app.focusStatisticsPendingCount > 0}
              onPress={async () => {
                if (await app.clearFocusStatistics()) {
                  setDeleteConfirmation(false);
                  setDeleteSucceeded(true);
                }
              }} />
          </View>
        </View> : <Button compact secondary label="Lokale Fokus-Statistik löschen"
          disabled={!app.focusStatisticsAvailable || app.focusStatisticsBusy || Boolean(app.session) || app.focusStatisticsPendingCount > 0}
          onPress={() => { setDeleteSucceeded(false); setDeleteConfirmation(true); }} />}
        {app.session && <Text style={localStyles.smallPrint}>Die Statistik kannst du nach dem Ende der laufenden Session löschen.</Text>}
      </DetailsDisclosure>
    </Card>

    <SettingsSection title="Beispiel-App-Auswahl und Gebete"
      summary={`${app.settings.selectedApps.length} Beispiel-Apps · ${app.settings.enabledPrayers.length} Gebete`}
      expanded={selectionExpanded} onToggle={() => setSelectionExpanded((expanded) => !expanded)}>
      <View style={localStyles.sectionHeading}>
        <Text style={styles.text}>Beispiel-Apps für den Fokus-Timer</Text>
        <Text style={styles.muted}>Diese lokale Auswahl sperrt keine Apps. Eine echte Geräteliste ist nur über die geschützte iOS-Auswahl möglich.</Text>
      </View>
      <View style={styles.wrap}>{DEMO_APPS.map((item) => <Button key={item.id} compact secondary
        label={item.name} selected={app.settings.selectedApps.includes(item.id)}
        onPress={() => app.updateSettings({ ...app.settings, selectedApps: toggle(app.settings.selectedApps, item.id) })} />)}</View>
      <View style={styles.divider} />
      <View style={localStyles.sectionHeading}>
        <Text style={styles.text}>Gebete</Text>
        <Text style={styles.muted}>Berechnete Zeiten allein starten keine Sperre.</Text>
      </View>
      <View style={styles.wrap}>{PRAYERS.map((prayer) => <Button key={prayer} compact secondary
        label={PRAYER_NAMES[prayer]} selected={app.settings.enabledPrayers.includes(prayer)}
        onPress={() => app.updateSettings({ ...app.settings, enabledPrayers: toggle(app.settings.enabledPrayers, prayer) })} />)}</View>
    </SettingsSection>

    <SettingsSection title="App-Sperre auf dem iPhone"
      summary={nativeSummary}
      expanded={nativeExpanded} onToggle={() => setNativeExpanded((expanded) => !expanded)}>
      <Text style={styles.muted}>{app.blockingCapability.explanation}</Text>
      <Text style={styles.muted}>Status: {nativeState}</Text>
      <Text style={styles.notice}>Expo Go und Web sperren keine iPhone-Apps. Verfügbar ist die Sperre erst mit geprüftem Custom-Build, Screen-Time-Recht und nativer App-Auswahl.</Text>
      {(app.salahLockState.status === 'scheduled' || app.salahLockState.status === 'active')
        ? <Button secondary label="Native Sperre jetzt freigeben" onPress={app.releaseNativeLock} /> : null}
    </SettingsSection>
  </>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  screenTitle: { marginTop: 2, marginBottom: 4 },
  timerCard: { marginHorizontal: -20, paddingHorizontal: 8, paddingVertical: 8,
    backgroundColor: colors.background, shadowOpacity: 0, elevation: 0 },
  timerCardCompact: { marginHorizontal: -12, paddingHorizontal: 4, paddingVertical: 6 },
  sectionHeading: { gap: 4 },
  heroHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start',
    justifyContent: 'space-between', gap: 10 },
  eyebrow: { color: colors.text, fontSize: 16, lineHeight: 23, fontWeight: '700' },
  demoBoundary: { color: colors.muted, fontSize: 16, lineHeight: 22, textAlign: 'center' },
  statusLabel: { color: colors.accentStrong, backgroundColor: colors.surfaceSoft, borderRadius: tokens.radii.pill,
    paddingHorizontal: 10, paddingVertical: 4, fontSize: 12, lineHeight: 18, fontWeight: '700', overflow: 'hidden' },
  timerRing: { width: 304, height: 292, minHeight: 292, flexShrink: 0,
    alignSelf: 'center', alignItems: 'center', justifyContent: 'center',
    borderTopLeftRadius: 152, borderTopRightRadius: 152, borderBottomLeftRadius: 3, borderBottomRightRadius: 3,
    borderWidth: 1.5, borderColor: colors.heroBorder, backgroundColor: colors.surfaceSoft },
  timerRingInner: { width: 282, height: 270, minHeight: 270, flexShrink: 0,
    alignItems: 'center', justifyContent: 'center', gap: 3,
    borderTopLeftRadius: 141, borderTopRightRadius: 141, borderBottomLeftRadius: 2, borderBottomRightRadius: 2,
    backgroundColor: colors.hero },
  timerPeakOuter: { position: 'absolute', zIndex: 1, top: -6, width: 58, height: 58,
    backgroundColor: colors.surfaceSoft, borderTopWidth: 1.5, borderLeftWidth: 1.5,
    borderColor: colors.heroBorder, transform: [{ rotate: '45deg' }] },
  timerPeakInner: { position: 'absolute', zIndex: 2, top: 3, width: 47, height: 47,
    backgroundColor: colors.hero, borderTopWidth: 1, borderLeftWidth: 1,
    borderColor: colors.heroBorder, transform: [{ rotate: '45deg' }] },
  timerOrnament: { position: 'absolute', zIndex: 2, top: 39, color: colors.decoration,
    fontSize: 29, lineHeight: 33 },
  timerCorner: { position: 'absolute', zIndex: 2, bottom: 7, width: 21, height: 21,
    borderTopWidth: 1.5, borderColor: colors.decoration, transform: [{ rotate: '45deg' }] },
  timerCornerLeft: { left: 10, borderLeftWidth: 1.5 },
  timerCornerRight: { right: 10, borderRightWidth: 1.5 },
  timerValue: { ...tokens.typography.display, color: colors.accentStrong, fontSize: 58, lineHeight: 66,
    fontVariant: ['tabular-nums'], letterSpacing: -2 },
  timerValueCompact: { fontSize: 44, lineHeight: 51, letterSpacing: -1.4 },
  timerCaption: { color: colors.muted, fontSize: 19, lineHeight: 25 },
  progressDot: { position: 'absolute', left: 146, top: 146, width: 12, height: 12, borderRadius: 6,
    backgroundColor: colors.accent, borderWidth: 2, borderColor: colors.hero },
  presets: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 16 },
  presetItem: { flex: 1, minWidth: 120 },
  sectionTitle: { ...tokens.typography.display, color: colors.text, fontSize: 37, lineHeight: 43, letterSpacing: -0.9 },
  sectionTitleCompact: { fontSize: 22, lineHeight: 27, letterSpacing: -0.4 },
  actions: { gap: 10, marginTop: 16 },
  pauseRow: { minHeight: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 6, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderSoft },
  pauseRowPressed: { opacity: 0.68 },
  pauseRowText: { color: colors.text, fontSize: 17, lineHeight: 23, fontWeight: '600' },
  pauseChevron: { color: colors.muted, fontSize: 24, lineHeight: 28 },
  outcome: {
    color: colors.accentStrong,
    backgroundColor: colors.surfaceSoft,
    borderRadius: tokens.radii.md,
    paddingHorizontal: 13,
    paddingVertical: 10,
    fontSize: 14,
    lineHeight: 20,
  },
  metricRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metric: { flexGrow: 1, flexBasis: 140, minWidth: 0, gap: 4, backgroundColor: colors.surfaceSoft,
    borderRadius: tokens.radii.lg, paddingHorizontal: 14, paddingVertical: 13,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSoft },
  stat: { color: colors.accentStrong, fontSize: 26, lineHeight: 32, fontVariant: ['tabular-nums'], fontWeight: '600' },
  metricLabel: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  statisticsCard: { marginHorizontal: -20, borderWidth: 0, borderRadius: 0, backgroundColor: 'transparent',
    paddingHorizontal: 20, paddingVertical: 20, shadowOpacity: 0, elevation: 0 },
  statisticsCardCompact: { marginHorizontal: -12, paddingHorizontal: 12, paddingVertical: 16 },
  emptyState: { gap: 10, marginHorizontal: -20, paddingHorizontal: 24, paddingVertical: 54,
    backgroundColor: colors.backgroundElevated, borderRadius: 0, borderWidth: 0 },
  emptyStateCompact: { marginHorizontal: -12, paddingHorizontal: 16, paddingVertical: 38 },
  emptyTitle: { color: colors.text, fontSize: 25, lineHeight: 31, fontWeight: '700' },
  weekChart: { minHeight: 112, flexDirection: 'row', alignItems: 'flex-end', gap: 6,
    borderRadius: tokens.radii.lg, backgroundColor: colors.backgroundElevated, paddingHorizontal: 10, paddingVertical: 12,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSoft },
  weekDay: { flex: 1, minWidth: 0, alignItems: 'center', gap: 2 },
  weekBarTrack: { height: 60, width: 12, justifyContent: 'flex-end', borderRadius: 6, overflow: 'hidden',
    backgroundColor: colors.surfaceSoft },
  weekBar: { width: '100%', borderRadius: 6, backgroundColor: colors.accent },
  weekday: { maxWidth: '100%', color: colors.muted, fontSize: 12, lineHeight: 17, fontWeight: '700', textAlign: 'center' },
  weekValue: { maxWidth: '100%', color: colors.text, fontSize: 12, lineHeight: 17, fontVariant: ['tabular-nums'], textAlign: 'center' },
  smallPrint: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  confirmation: { gap: 10, paddingTop: 2 },
}));
