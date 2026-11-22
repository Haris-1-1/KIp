import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUmmahApp } from '../application/useUmmahApp';
import { PRAYER_NAMES } from '../core/types';
import { useLearning } from '../application/useLearning';
import { useCompanion } from '../application/useCompanion';
import type { ModuleId } from '../features/registry';
import { useMosqueFavorites } from '../application/useMosqueFavorites';
import { useRamadanGoals } from '../application/useRamadanGoals';
import { useKnowledgeBookmarks } from '../application/useKnowledgeBookmarks';
import { usePersonalPreferences, type PersonalPreferencesApp } from '../application/usePersonalPreferences';
import { SWISS_CANTONS, SWISS_CITIES } from '../config/swissCities';
import type { PreferredArea } from '../data/personalPreferencesRepository';
import { DashboardScreen } from './screens/DashboardScreen';
import { FocusScreen } from './screens/FocusScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { ModulesScreen } from './screens/ModulesScreen';
import { useTheme, createThemedStyles } from './theme';
import { clockTime } from './format';
import { useResponsiveLayout } from './layout';
import { ActiveHighlight, MotionProvider, MotionView } from './components/Motion';
import { LevelUpNotice } from './components/LevelUpNotice';
import { Button } from './components/Button';
import { Card } from './components/Card';
import { DisclosureChevron } from './components/DisclosureChevron';

const TABS = [
  { id: 'dashboard', label: 'Heute', visibleLabel: 'Heute' },
  { id: 'focus', label: 'Fokus', visibleLabel: 'Fokus' },
  { id: 'modules', label: 'Entdecken', visibleLabel: 'Entdecken' },
  { id: 'settings', label: 'Einstellungen', visibleLabel: 'Einstellungen' },
] as const;

type TabId = (typeof TABS)[number]['id'];

function TabIcon({ id, active }: { id: TabId; active: boolean }) {
  const { styles } = useTheme();
  const decorative = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };
  if (id === 'dashboard') {
    return <View style={styles.tabIcon} {...decorative}>
      <View style={styles.iconGrid}>{[0, 1, 2, 3].map((cell) =>
        <View key={cell} style={[styles.iconGridCell, active && styles.iconGridCellActive]} />)}</View>
    </View>;
  }
  if (id === 'focus') {
    return <View style={styles.tabIcon} {...decorative}>
      <View style={[styles.iconRing, active && styles.iconRingActive]}>
        <View style={[styles.iconDot, active && styles.iconDotActive]} />
      </View>
    </View>;
  }
  if (id === 'modules') {
    return <View style={styles.tabIcon} {...decorative}>
      <View style={styles.iconStack}>
        <View style={[styles.iconLine, active && styles.iconLineActive]} />
        <View style={[styles.iconLine, styles.iconLineShort, active && styles.iconLineActive]} />
        <View style={[styles.iconLine, active && styles.iconLineActive]} />
      </View>
    </View>;
  }
  return <View style={styles.tabIcon} {...decorative}>
    <View style={styles.iconSliders}>
      <View style={[styles.iconSliderLine, active && styles.iconSliderLineActive]}>
        <View style={[styles.iconSliderKnobLeft, active && styles.iconSliderKnobActive]} />
      </View>
      <View style={[styles.iconSliderLine, active && styles.iconSliderLineActive]}>
        <View style={[styles.iconSliderKnobRight, active && styles.iconSliderKnobActive]} />
      </View>
    </View>
  </View>;
}

export function AppShell() {
  const [resetGeneration, setResetGeneration] = useState(0);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  return <MotionProvider><AppContent key={resetGeneration} resetNotice={resetNotice}
    onLocalResetComplete={(message) => {
      setResetNotice(message);
      setResetGeneration((current) => current + 1);
    }} /></MotionProvider>;
}

function AppContent({ resetNotice, onLocalResetComplete }: {
  resetNotice: string | null;
  onLocalResetComplete: (message: string) => void;
}) {
  const { styles } = useTheme();
  const layout = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const app = useUmmahApp(onLocalResetComplete);
  const learning = useLearning();
  const companion = useCompanion(learning.progress.xp, learning.ready);
  const mosqueFavorites = useMosqueFavorites();
  const ramadanGoals = useRamadanGoals();
  const knowledgeBookmarks = useKnowledgeBookmarks();
  const personal = usePersonalPreferences();
  const [tab, setTab] = useState<TabId>('dashboard');
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [focusedControl, setFocusedControl] = useState<'location' | TabId | null>(null);
  const [moduleEntry, setModuleEntry] = useState<{ id: ModuleId | null; sequence: number }>({ id: null, sequence: 0 });
  const [settingsEntry, setSettingsEntry] = useState<{ section: 'calculation' | null; sequence: number }>({
    section: null, sequence: 0,
  });
  const scroll = useRef<ScrollViewInstance>(null);
  const scrollToTop = useCallback(() => scroll.current?.scrollTo({ y: 0, animated: false }), []);
  function openModule(id: ModuleId | null) {
    setModuleEntry((previous) => ({ id, sequence: previous.sequence + 1 }));
    setTab('modules');
    scrollToTop();
  }
  function openSettings(section: 'calculation' | null = null) {
    setSettingsEntry((previous) => ({ section, sequence: previous.sequence + 1 }));
    setTab('settings');
    scrollToTop();
  }
  function selectTab(id: TabId) {
    if (id === 'modules') openModule(null);
    else if (id === 'settings') openSettings();
    else { setTab(id); scrollToTop(); }
  }
  const ready = app.ready && personal.ready;
  useEffect(() => {
    if (ready && app.hadStoredSettings && !personal.preferences.onboardingCompleted
      && !personal.saving && !personal.error) {
      void personal.completeOnboarding(personal.preferences.preferredArea);
    }
  }, [ready, app.hadStoredSettings, personal.preferences.onboardingCompleted,
    personal.preferences.preferredArea, personal.saving, personal.error]);
  if (!ready) return <SafeAreaView style={styles.root}>
    <View style={styles.content}><Text style={styles.muted}>Deine App wird vorbereitet …</Text></View>
  </SafeAreaView>;
  if (!personal.preferences.onboardingCompleted && !app.hadStoredSettings) return <OnboardingScreen app={app} personal={personal}
    resetNotice={resetNotice}
    onComplete={(preferredArea) => {
      if (preferredArea === 'learning') openModule('learning');
      else { setTab('focus'); scrollToTop(); }
    }} />;
  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
      <ScrollView style={styles.shell} ref={scroll} contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={[styles.brandGroup, tab !== 'dashboard' && { flexGrow: 1, flexShrink: 1, minWidth: 0, gap: 8 }]}>
            {tab === 'dashboard' ? (<>
              <View style={styles.brandMark} accessible={false}>
                <Text maxFontSizeMultiplier={1.1} style={styles.brandMonogram}>U</Text>
              </View>
              <View style={styles.brandCopy}>
                <Text accessibilityRole="header" maxFontSizeMultiplier={1.1} style={styles.brand}>Ummah<Text style={{ fontWeight: '400' }}>OS</Text></Text>
              </View>
            </>) : <MiniPrayerStrip app={app} />}
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Standort ${app.settings.city}. Stadt ändern`}
            accessibilityHint="Öffnet direkt die Stadtauswahl."
            accessibilityState={{ expanded: cityPickerOpen }}
            hitSlop={6}
            onPress={() => setCityPickerOpen((open) => !open)}
            onFocus={() => setFocusedControl('location')}
            onBlur={() => setFocusedControl(null)}
            style={({ pressed }) => [styles.compactButton, styles.secondaryButton,
              { minHeight: 44, paddingVertical: 7, paddingHorizontal: layout.compact ? 10 : 14,
                maxWidth: '55%', flexShrink: 0, justifyContent: 'center', flexDirection: 'row',
                alignItems: 'center', gap: layout.compact ? 4 : 6 },
              pressed && styles.secondaryButtonPressed,
              focusedControl === 'location' && styles.focusRing]}>
            <Text numberOfLines={1} maxFontSizeMultiplier={1.6} style={styles.text}>{app.settings.city}</Text>
            <DisclosureChevron expanded={cityPickerOpen} />
          </Pressable>
        </View>
        {cityPickerOpen && <CityPicker selectedCity={app.settings.city} onSelect={(city) => {
          app.updateSettings({ ...app.settings, city });
          setCityPickerOpen(false);
        }} />}
        {cityPickerOpen && false && <Card>
          <Text accessibilityRole="header" style={styles.text}>Stadt auswählen</Text>
          <Text style={styles.muted}>Die Gebetszeiten werden offline für diese Schweizer Stadt berechnet.</Text>
          <View style={styles.wrap}>{SWISS_CITIES.map((city) => <Button key={city.name} compact secondary
            selected={app.settings.city === city.name} label={city.name} onPress={() => {
              app.updateSettings({ ...app.settings, city: city.name });
              setCityPickerOpen(false);
            }} />)}</View>
        </Card>}
        {app.notice && <Text accessibilityRole="alert" style={styles.notice}>{app.notice}</Text>}
        <LevelUpNotice xp={learning.progress.xp} ready={learning.ready} defer={tab === 'modules'}
          onOpenCharacter={() => openModule('gamification')} />
        <MotionView resetKey={`${tab}:${app.ready}`} style={{ gap: layout.compact ? 12 : 14 }}>
        {!app.ready ? <Text style={styles.muted}>Einstellungen werden geladen …</Text>
          : tab === 'dashboard' ? <DashboardScreen app={app}
            onOpenLearning={() => openModule('learning')}
            onOpenFocus={() => { setTab('focus'); scrollToTop(); }}
            onOpenCity={() => setCityPickerOpen(true)}
            onOpenPrayerMethod={() => openSettings('calculation')} />
          : tab === 'focus' ? <FocusScreen app={app} />
          : tab === 'modules' ? <ModulesScreen key={moduleEntry.sequence} initialModule={moduleEntry.id}
            learning={learning} companion={companion} mosqueFavorites={mosqueFavorites}
            ramadanGoals={ramadanGoals} knowledgeBookmarks={knowledgeBookmarks}
            app={app} onNavigate={scrollToTop}
            lumiFeedbackEnabled={personal.preferences.lumiFeedbackEnabled} />
            : <SettingsScreen key={settingsEntry.sequence} app={app} initialSection={settingsEntry.section}
              localDataBusy={learning.saving || companion.saving || mosqueFavorites.saving
                || ramadanGoals.saving || knowledgeBookmarks.saving || personal.saving} />}
        </MotionView>
      </ScrollView>
      <View style={[styles.tabsFrame, {
        paddingBottom: Math.max(insets.bottom, layout.compact ? 7 : 9),
      }]}>
        <View accessibilityRole="tablist" style={styles.tabs}>{TABS.map((item) => {
          const active = item.id === tab;
          return <Pressable key={item.id} accessibilityRole="tab" accessibilityLabel={item.label}
            accessibilityState={{ selected: active }} aria-selected={active}
            onPress={() => selectTab(item.id)}
            onKeyDown={(event) => {
              if (Platform.OS === 'web' && (event.nativeEvent.key === ' ' || event.nativeEvent.key === 'Spacebar')) {
                event.preventDefault();
              }
            }}
            onKeyUp={(event) => {
              if (Platform.OS === 'web' && (event.nativeEvent.key === ' ' || event.nativeEvent.key === 'Spacebar')) {
                event.preventDefault();
                selectTab(item.id);
              }
            }}
            onFocus={() => setFocusedControl(item.id)}
            onBlur={() => setFocusedControl(null)}
            style={({ pressed }) => [styles.tab, pressed && styles.tabPressed,
              focusedControl === item.id && styles.focusRing]}>
            <ActiveHighlight active={active} style={styles.tabActive} />
            <TabIcon id={item.id} active={active} />
            <Text maxFontSizeMultiplier={1.6} numberOfLines={2}
              style={[styles.tabText, active && styles.tabActiveText]}>{item.visibleLabel}</Text>
          </Pressable>;
        })}</View>
      </View>
    </SafeAreaView>
  );
}

function OnboardingScreen({ app, personal, onComplete, resetNotice }: {
  app: ReturnType<typeof useUmmahApp>;
  personal: PersonalPreferencesApp;
  onComplete: (area: PreferredArea) => void;
  resetNotice: string | null;
}) {
  const { styles } = useTheme();
  const [city, setCity] = useState(app.settings.city);
  const [preferredArea, setPreferredArea] = useState<PreferredArea>('learning');
  const [submitting, setSubmitting] = useState(false);
  return <SafeAreaView style={styles.root}>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <View style={styles.brandGroup}><View style={styles.brandMark}>
          <Text maxFontSizeMultiplier={1.1} style={styles.brandMonogram}>U</Text></View>
          <Text accessibilityRole="header" maxFontSizeMultiplier={1.1} style={styles.brand}>Ummah<Text style={{ fontWeight: '400' }}>OS</Text></Text></View>
      </View>
      <Card hero>
        <Text style={styles.eyebrow}>KURZER EINSTIEG</Text>
        <Text accessibilityRole="header" maxFontSizeMultiplier={1.1} style={styles.title}>Was passt heute zu dir?</Text>
        <Text style={styles.muted}>Wähle deine Stadt und einen ersten Bereich. Erinnerungen kannst du später einrichten.</Text>
      </Card>
      {resetNotice ? <Text accessibilityRole="alert" style={styles.notice}>{resetNotice}</Text> : null}
      <Card>
        <Text accessibilityRole="header" style={styles.text}>1. Deine Stadt</Text>
        <View style={styles.wrap}>{SWISS_CITIES.map((item) => <Button key={item.name} compact secondary
          label={item.name} selected={city === item.name} onPress={() => setCity(item.name)} />)}</View>
      </Card>
      <Card>
        <Text accessibilityRole="header" style={styles.text}>2. Dein erster Bereich</Text>
        <View style={styles.wrap}>
          <Button secondary label="Lernen · Runde wählen" selected={preferredArea === 'learning'}
            onPress={() => setPreferredArea('learning')} />
          <Button secondary label="Fokus · Dauer wählen" selected={preferredArea === 'focus'}
            onPress={() => setPreferredArea('focus')} />
        </View>
      </Card>
      {personal.error && <Text accessibilityRole="alert" style={styles.notice}>{personal.error}</Text>}
      <Button label={preferredArea === 'learning' ? 'Mit Lernen starten' : 'Mit Fokus starten'} disabled={submitting}
        onPress={() => {
          if (submitting) return;
          setSubmitting(true);
          void app.updateSettings({ ...app.settings, city }).then(async (settingsSaved) => {
            if (!settingsSaved) { setSubmitting(false); return; }
            const preferencesSaved = await personal.completeOnboarding(preferredArea);
            setSubmitting(false);
            if (preferencesSaved) onComplete(preferredArea);
          });
        }} />
      <Text style={styles.footerNote}>Keine Standortfreigabe nötig.</Text>
    </ScrollView>
  </SafeAreaView>;
}

function MiniPrayerStrip({ app }: { app: ReturnType<typeof useUmmahApp> }) {
  const mini = useMiniStyles();
  return <View
    accessibilityRole="header"
    accessibilityLabel={`Gebetszeiten für ${app.settings.city}`}
    style={mini.strip}>
    {app.times.map((prayer) => {
      const active = prayer.at === app.nextPrayer.at;
      return <View key={prayer.id} accessible={false}
        style={[mini.cell, active && mini.cellActive]}>
        <Text maxFontSizeMultiplier={1.6} adjustsFontSizeToFit minimumFontScale={0.8}
          numberOfLines={1} style={[mini.label, active && mini.activeText]}>
          {PRAYER_NAMES[prayer.id]}
        </Text>
        <Text maxFontSizeMultiplier={1.6} adjustsFontSizeToFit minimumFontScale={0.8}
          numberOfLines={1} style={[mini.time, active && mini.activeText]}>
          {clockTime(prayer.at)}
        </Text>
        <View style={[mini.marker, active && mini.markerVisible]} />
      </View>;
    })}
  </View>;
}

const useMiniStyles = createThemedStyles((colors) => StyleSheet.create({
  strip: {
    flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'stretch', gap: 1,
    backgroundColor: colors.surface, borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSoft,
    paddingVertical: 3, paddingHorizontal: 3,
  },
  cell: { flex: 1, minWidth: 0, alignItems: 'center', gap: 1, borderRadius: 8, paddingVertical: 2 },
  cellActive: { backgroundColor: colors.surfaceSoft },
  label: { fontSize: 7.5, lineHeight: 10, color: colors.muted, fontWeight: '600' },
  time: { fontSize: 10.5, lineHeight: 13, color: colors.text, fontWeight: '700', fontVariant: ['tabular-nums'] },
  activeText: { color: colors.accent },
  marker: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: 'transparent' },
  markerVisible: { backgroundColor: colors.accent },
}));

function CityPicker({ selectedCity, onSelect }: {
  selectedCity: string;
  onSelect: (city: string) => void;
}) {
  const { styles } = useTheme();
  return <Card>
    <Text accessibilityRole='header' style={styles.text}>Stadt auswählen</Text>
    <Text style={styles.muted}>Wähle deinen Kanton.</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ flexDirection: 'row', gap: 6, paddingVertical: 2 }}>
      {SWISS_CANTONS.map((page) => <Button key={page.canton} compact secondary
        selected={selectedCity === page.cities[0]?.name} label={page.canton}
        onPress={() => page.cities[0] && onSelect(page.cities[0].name)} />)}
    </ScrollView>
  </Card>;
}
