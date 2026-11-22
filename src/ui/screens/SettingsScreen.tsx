import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { UmmahApp } from '../../application/useUmmahApp';
import { PRAYER_NAMES, PRAYERS, PRAYER_REMINDER_MINUTES } from '../../core/types';
import type { FocusMode, PrayerId, PrayerNotificationPreference } from '../../core/types';
import { parseSettings } from '../../security/validateSettings';
import { SWISS_MARKET } from '../../config/market';
import { PRAYER_CALCULATION_METHODS } from '../../engines/prayer/swissPrayerTimes';
import { Button } from '../components/Button';
import { BottomSheetModal } from '../components/BottomSheetModal';
import { Card } from '../components/Card';
import { DetailsDisclosure } from '../components/DetailsDisclosure';
import { SettingsSection } from '../components/SettingsSection';
import { Toggle } from '../components/Toggle';
import { createThemedStyles, useTheme } from '../theme';
import { useResponsiveLayout } from '../layout';
import { usePersonalPreferences } from '../../application/usePersonalPreferences';

const MODES: { id: FocusMode; label: string; description: string }[] = [
  { id: 'reminder', label: 'Reminder', description: 'Nur erinnern, keinen Fokus-Timer starten.' },
  { id: 'gentle', label: 'Gentle', description: 'Aktuell ein lokaler Fokus-Timer; später mit sanfter Unterbrechung.' },
  { id: 'focus', label: 'Focus', description: 'Aktuell ein lokaler Fokus-Timer; eine native App-Sperre ist noch nicht verifiziert.' },
];

const APPEARANCE_OPTIONS = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Hell' },
  { id: 'dark', label: 'Dunkel' },
] as const;

const METHOD_EXPLANATIONS = {
  mwl: 'Muslim World League (MWL): technisches Winkelmodell mit 18° für Fajr und 17° für Isha.',
  egyptian: 'Egyptian General Authority: technisches Winkelmodell mit 19,5° für Fajr und 17,5° für Isha.',
  karachi: 'University of Islamic Sciences Karachi: technisches Winkelmodell mit je 18° für Fajr und Isha.',
  isna: 'Islamic Society of North America (ISNA): technisches Winkelmodell mit je 15° für Fajr und Isha.',
} as const;

const CAPABILITY_LABELS = {
  authorization: { approved: 'Erteilt', denied: 'Abgelehnt', 'not-determined': 'Noch offen' },
  selection: { selected: 'Ausgewählt', none: 'Keine Auswahl' },
  restrictions: { verified: 'Verifiziert', unverified: 'Nicht verifiziert', unavailable: 'Nicht verfügbar' },
} as const;

export function SettingsScreen({ app, initialSection = null, localDataBusy = false }: {
  app: UmmahApp;
  initialSection?: 'calculation' | null;
  localDataBusy?: boolean;
}) {
  const { colors, styles, preference, setPreference, error: themeError } = useTheme();
  const settingsStyles = useSettingsStyles();
  const { compact } = useResponsiveLayout();
  const personal = usePersonalPreferences();
  const [city, setCity] = useState(app.settings.city);
  const [citySaveStatus, setCitySaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [citySaveSource, setCitySaveSource] = useState<'quick' | 'manual'>('manual');
  const cityRequest = useRef(0);
  const citySavingRef = useRef(false);
  const [cityExpanded, setCityExpanded] = useState(false);
  const [calculationExpanded, setCalculationExpanded] = useState(initialSection === 'calculation');
  const [notificationsExpanded, setNotificationsExpanded] = useState(false);
  const [focusExpanded, setFocusExpanded] = useState(false);
  const [automationExpanded, setAutomationExpanded] = useState(false);
  const [dataDetailsOpen, setDataDetailsOpen] = useState(false);
  const [resetStep, setResetStep] = useState<0 | 1 | 2>(0);
  const [resetting, setResetting] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  useEffect(() => setCity(app.settings.city), [app.settings.city]);
  const validCity = Boolean(parseSettings({ ...app.settings, city }));
  const cityChanged = city !== app.settings.city;
  const citySaving = citySaveStatus === 'saving';
  const canSaveCity = validCity && (cityChanged || citySaveStatus === 'error');
  async function saveCity(nextCity: string, source: 'quick' | 'manual') {
    if (citySavingRef.current) return;
    citySavingRef.current = true;
    const request = ++cityRequest.current;
    setCity(nextCity);
    setCitySaveSource(source);
    setCitySaveStatus('saving');
    const saved = await app.updateSettings({ ...app.settings, city: nextCity });
    citySavingRef.current = false;
    if (request !== cityRequest.current) return;
    setCitySaveStatus(saved ? 'saved' : 'error');
  }
  function updatePrayerNotification(prayer: PrayerId, next: PrayerNotificationPreference) {
    app.updateSettings({
      ...app.settings,
      prayerNotifications: { ...app.settings.prayerNotifications, [prayer]: next },
    });
  }
  const scheduledThrough = app.notificationSchedule.through === null ? null
    : new Date(app.notificationSchedule.through).toLocaleString('de-CH', {
      timeZone: 'Europe/Zurich', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
    });
  const notificationStatus = !app.notificationDeliveryAvailable
    ? `${app.notificationPlan.length} Meldungen für ${app.notificationPlanHorizonDays} Kalendertage sind berechnet. Web stellt sie nicht zu.`
    : app.notificationPermission === 'denied'
      ? 'Die Systemberechtigung ist abgelehnt. Aktiviere Benachrichtigungen in den Geräte-Einstellungen.'
      : app.notificationPermission !== 'granted'
        ? 'Erst nach deiner ausdrücklichen Erlaubnis werden lokale System-Benachrichtigungen geplant.'
        : app.notificationSchedule.status === 'syncing'
          ? 'Die lokale Planung wird gerade mit dem Betriebssystem synchronisiert.'
          : app.notificationSchedule.status === 'failed'
            ? 'Die Übergabe an das Betriebssystem ist fehlgeschlagen. Es wird keine erfolgreiche Planung behauptet.'
            : app.notificationSchedule.status === 'scheduled'
              ? app.notificationSchedule.count === 0
                ? `Planung für ${app.notificationPlanHorizonDays} Kalendertage bestätigt; aktuell ist keine Meldung aktiviert.`
                : `${app.notificationSchedule.count} Meldungen bestätigt${scheduledThrough ? `; letzter Termin ${scheduledThrough}.` : '.'}`
              : 'Die Systemberechtigung ist erteilt; die lokale Planung wurde noch nicht bestätigt.';
  const canSelectNativeApps = app.blockingCapability.authorization === 'approved';
  const canEnableNativeAutomation = app.blockingCapability.restrictions === 'verified'
    && app.settings.salahLock.nativeSelectionReference !== null
    && app.settings.focusMinutes >= 15
    && app.settings.mode !== 'reminder';
  const selectedMode = MODES.find((mode) => mode.id === app.settings.mode);
  const prayerMethodShortLabel = app.settings.prayerCalculationMethodId === 'mwl' ? 'MWL'
    : app.settings.prayerCalculationMethodId === 'egyptian' ? 'Egyptian'
      : app.settings.prayerCalculationMethodId === 'karachi' ? 'Karachi' : 'ISNA';
  const activePrayerReminders = PRAYERS.filter((prayer) => {
    const notification = app.settings.prayerNotifications[prayer];
    return notification.atPrayerTime || notification.reminderMinutesBefore !== null;
  }).length;
  return <>
    <Text maxFontSizeMultiplier={1.1} style={[styles.title, settingsStyles.screenTitle]}>Einstellungen</Text>
    <Card style={[settingsStyles.prayerGroup, compact && settingsStyles.prayerGroupCompact]}>
      <Text maxFontSizeMultiplier={1.1}
        style={[settingsStyles.groupTitle, compact && settingsStyles.groupTitleCompact,
          settingsStyles.prayerGroupTitle]}>Gebetszeiten und Erinnerungen</Text>
      <View style={settingsStyles.compactGroup}>
        <SettingsSection embedded showDivider title="Stadt" summary={app.settings.city}
          expanded={cityExpanded} onToggle={() => setCityExpanded((expanded) => !expanded)}>
          <Text style={styles.text}>Schweizer Schnellauswahl</Text>
          <Text style={styles.muted}>Die Schnellauswahl wird sofort lokal gespeichert. Ein zweiter Klick ist nicht nötig.</Text>
          <HorizontalChoices accessibilityLabel="Schweizer Stadt auswählen">
            {SWISS_MARKET.cities.map((item) => <Button key={item} compact secondary label={item}
              selected={app.settings.city === item}
              disabled={citySaving || (app.settings.city === item && citySaveStatus !== 'error')}
              preserveSelectedAppearance={!citySaving && citySaveStatus !== 'error'}
              onPress={() => { void saveCity(item, 'quick'); }} />)}
          </HorizontalChoices>
          <View style={styles.divider} />
          <Text style={styles.text}>Andere Stadt manuell eingeben</Text>
          <TextInput accessibilityLabel="Stadt manuell eingeben" value={city} onChangeText={(value) => {
            setCity(value);
            setCitySaveStatus('idle');
          }} maxLength={80}
            placeholder="Stadt eingeben" placeholderTextColor={colors.muted} style={styles.input} />
          <Button secondary
            label={citySaving ? 'Stadt wird gespeichert …'
              : citySaveStatus === 'error' ? 'Speichern erneut versuchen'
                : cityChanged ? 'Stadt speichern' : 'Gespeichert'}
            disabled={citySaving || !canSaveCity}
            onPress={() => { void saveCity(city, 'manual'); }} />
          {citySaveStatus === 'saving'
            && <Text accessibilityLiveRegion="polite" style={styles.muted}>Stadt wird lokal gespeichert …</Text>}
          {citySaveStatus === 'saved' && <Text accessibilityLiveRegion="polite" style={styles.muted}>
            {citySaveSource === 'quick' ? `Schnellauswahl gespeichert: ${app.settings.city}.` : `Stadt gespeichert: ${app.settings.city}.`}
          </Text>}
          {citySaveStatus === 'error' && <Text accessibilityRole="alert" style={styles.notice}>
            Die Stadt gilt in dieser Ansicht, konnte aber nicht lokal gespeichert werden. Versuche es erneut.
          </Text>}
          <Text style={styles.muted}>Gebetszeiten werden offline berechnet · Zeitzone Europe/Zurich</Text>
        </SettingsSection>
        <SettingsSection embedded showDivider title="Berechnungsmethode" summary={prayerMethodShortLabel}
          expanded={calculationExpanded} onToggle={() => setCalculationExpanded((expanded) => !expanded)}>
          <Text style={styles.muted}>{app.prayerMethod.label}</Text>
          <HorizontalChoices accessibilityLabel="Berechnungsmethode auswählen">
            {PRAYER_CALCULATION_METHODS.map((method) => <Button key={method.id} compact secondary
            label={method.id === 'mwl' ? 'MWL' : method.id === 'egyptian' ? 'Egyptian' : method.id === 'karachi' ? 'Karachi' : 'ISNA'}
            selected={app.settings.prayerCalculationMethodId === method.id}
            onPress={() => app.updateSettings({ ...app.settings, prayerCalculationMethodId: method.id })} />)}
          </HorizontalChoices>
          <Text style={styles.text}>{METHOD_EXPLANATIONS[app.settings.prayerCalculationMethodId]}</Text>
          <Text style={styles.muted}>Fajr {app.prayerMethod.fajrAngle}° · Isha {app.prayerMethod.ishaAngle}° · Asr Standard · Angle-Based für kurze Sommernächte</Text>
          <Text style={styles.muted}>Die App braucht einen technischen Standardwert, damit sie Zeiten berechnen kann. Der aktuelle Standard ist MWL; das ist keine Empfehlung für die Schweiz.</Text>
          <Text style={styles.notice}>Quelle: PrayTimes-Methodentabelle. Keine Methode ist religiös oder fachlich freigegeben; gleiche sie mit lokalen Moscheezeiten ab.</Text>
        </SettingsSection>
        <SettingsSection embedded title="Gebetserinnerungen"
          summary={`${activePrayerReminders}/${PRAYERS.length} aktiv`}
          expanded={notificationsExpanded} onToggle={() => setNotificationsExpanded((expanded) => !expanded)}>
          <Text style={styles.muted}>{notificationStatus}</Text>
          <Text style={styles.muted}>Wähle Vorwarnung und Meldung zum Gebetsbeginn.</Text>
          {app.notificationDeliveryAvailable && app.notificationPermission === 'undetermined'
            ? <Button label="Benachrichtigungen erlauben" onPress={app.requestNotificationPermission} />
            : null}
          {PRAYERS.map((prayer) => {
            const notification = app.settings.prayerNotifications[prayer];
            return <View key={prayer} style={settingsStyles.prayerRow}>
              <View style={settingsStyles.switchRow}>
                <Text style={[styles.text, settingsStyles.flexText]}>{PRAYER_NAMES[prayer]}</Text>
                <Toggle label={`${PRAYER_NAMES[prayer]} zum Gebetsbeginn`}
                  value={notification.atPrayerTime}
                  onValueChange={(enabled) => updatePrayerNotification(prayer, {
                    ...notification, atPrayerTime: enabled,
                  })} />
              </View>
              <HorizontalChoices accessibilityLabel={`Vorwarnung für ${PRAYER_NAMES[prayer]} auswählen`}>
                <Button compact secondary label="Keine Vorwarnung" selected={notification.reminderMinutesBefore === null}
                  onPress={() => updatePrayerNotification(prayer, { ...notification, reminderMinutesBefore: null })} />
                {PRAYER_REMINDER_MINUTES.map((minutes) => <Button key={minutes} compact secondary label={`${minutes} min vorher`}
                  selected={notification.reminderMinutesBefore === minutes}
                  onPress={() => updatePrayerNotification(prayer, { ...notification, reminderMinutesBefore: minutes })} />)}
              </HorizontalChoices>
            </View>;
          })}
          <View style={settingsStyles.technicalNote}>
            <Text style={settingsStyles.technicalLabel}>TECHNISCHER HINWEIS</Text>
            <Text style={settingsStyles.technicalText}>Änderungen werden lokal gespeichert und bei verfügbarer Berechtigung neu geplant.</Text>
          </View>
        </SettingsSection>
      </View>
    </Card>
    <Text maxFontSizeMultiplier={1.1} style={[settingsStyles.groupTitle, compact && settingsStyles.groupTitleCompact]}>Darstellung</Text>
    <Card style={settingsStyles.flatCard}>
      <View style={settingsStyles.displayGroup}>
        <View style={settingsStyles.displaySection}>
          <Text style={styles.text}>Erscheinungsbild</Text>
          <View accessibilityLabel="Erscheinungsbild auswählen" style={settingsStyles.appearanceControl}>
            {APPEARANCE_OPTIONS.map((option, index) => <Pressable key={option.id}
              accessibilityRole="button" accessibilityState={{ selected: preference === option.id }}
              onPress={() => void setPreference(option.id)} style={({ pressed }) => [
                settingsStyles.appearanceOption,
                index > 0 && settingsStyles.appearanceDivider,
                preference === option.id && settingsStyles.appearanceSelected,
                pressed && settingsStyles.appearancePressed,
              ]}>
              <Text style={[settingsStyles.appearanceText,
                preference === option.id && settingsStyles.appearanceSelectedText]}>{option.label}</Text>
            </Pressable>)}
          </View>
          {themeError && <Text accessibilityRole="alert" style={styles.notice}>{themeError}</Text>}
        </View>
        <View style={settingsStyles.switchRow}>
          <View style={settingsStyles.switchCopy}>
            <Text style={styles.text}>Lumi-Rückmeldungen</Text>
            <Text style={styles.muted}>Kurze, sachliche Reaktionen nach abgeschlossenen Lernrunden anzeigen.</Text>
          </View>
          <Toggle label="Lumi-Rückmeldungen" value={personal.preferences.lumiFeedbackEnabled}
            disabled={!personal.ready || personal.saving}
            onValueChange={(enabled) => { void personal.setLumiFeedbackEnabled(enabled); }} />
        </View>
        {personal.error && <Text accessibilityRole="alert" style={styles.notice}>{personal.error}</Text>}
      </View>
    </Card>
    <Text maxFontSizeMultiplier={1.1} style={[settingsStyles.groupTitle, compact && settingsStyles.groupTitleCompact]}>Fokus</Text>
    <SettingsSection title="Fokusdauer und Modus"
      summary={`${app.settings.focusMinutes} Min · ${selectedMode?.label ?? app.settings.mode}`}
      expanded={focusExpanded} onToggle={() => setFocusExpanded((expanded) => !expanded)}>
      <Text style={styles.text}>Fokusdauer</Text>
      <HorizontalChoices accessibilityLabel="Fokusdauer auswählen">
        {[1, 5, 15, 25, 30, 45].map((minutes) => <Button key={minutes} compact secondary
        label={`${minutes} min`} selected={app.settings.focusMinutes === minutes}
        onPress={() => app.updateSettings({ ...app.settings, focusMinutes: minutes })} />)}
      </HorizontalChoices>
      <Text style={styles.muted}>1 Minute eignet sich zum Testen.</Text>
      <Text style={styles.notice}>Native iPhone-Planung: mindestens 15 Minuten. 1 und 5 Minuten gelten nur für den lokalen Fokus-Timer.</Text>
      <View style={styles.divider} />
      <Text style={styles.text}>Dein Modus</Text>
      <HorizontalChoices accessibilityLabel="Fokusmodus auswählen">
        {MODES.map((mode) => <Button key={mode.id} compact secondary label={mode.label}
        selected={app.settings.mode === mode.id}
        onPress={() => app.updateSettings({ ...app.settings, mode: mode.id })} />)}
      </HorizontalChoices>
      <Text style={styles.muted}>{selectedMode?.description}</Text>
    </SettingsSection>
    <SettingsSection title="App-Sperre auf dem iPhone"
      summary={app.blockingCapability.restrictions !== 'verified'
        ? 'Keine verifizierte App-Sperre'
        : app.settings.salahLock.nativeAutomationEnabled ? 'Eingeschaltet' : 'Ausgeschaltet'}
      expanded={automationExpanded} onToggle={() => setAutomationExpanded((expanded) => !expanded)}>
      <Text style={styles.muted}>{app.blockingCapability.explanation}</Text>
      <View accessibilityLabel="Technischer Status der nativen Automatik" style={settingsStyles.statusGrid}>
        <StatusFact label="Berechtigung" value={CAPABILITY_LABELS.authorization[app.blockingCapability.authorization]} />
        <StatusFact label="App-Auswahl" value={CAPABILITY_LABELS.selection[app.blockingCapability.selection]} />
        <StatusFact label="Sperrfähigkeit" value={CAPABILITY_LABELS.restrictions[app.blockingCapability.restrictions]} />
      </View>
      {app.blockingCapability.selectionCounts && <Text style={styles.muted}>Auswahl: {app.blockingCapability.selectionCounts.applications} Apps · {app.blockingCapability.selectionCounts.categories} Kategorien · {app.blockingCapability.selectionCounts.webDomains} Webdomains. Namen und Tokens bleiben auf iOS.</Text>}
      {app.blockingCapability.authorization !== 'approved'
        && <Button secondary label="Screen-Time-Berechtigung anfragen" onPress={app.requestBlockingPermission} />}
      {canSelectNativeApps
        && <Button secondary label={app.settings.salahLock.nativeSelectionReference ? 'Native App-Auswahl ändern' : 'Native Apps auswählen'}
          onPress={app.selectNativeApps} />}
      <Button secondary selected={app.settings.salahLock.nativeAutomationEnabled}
        label={app.settings.salahLock.nativeAutomationEnabled ? 'Automatik ausschalten' : 'Automatik einschalten'}
        disabled={!app.settings.salahLock.nativeAutomationEnabled && !canEnableNativeAutomation}
        onPress={() => app.updateSettings({
          ...app.settings,
          salahLock: {
            ...app.settings.salahLock,
            nativeAutomationEnabled: !app.settings.salahLock.nativeAutomationEnabled,
          },
        })} />
      <View style={settingsStyles.technicalNote}>
        <Text style={settingsStyles.technicalLabel}>PLANUNGSSTATUS</Text>
        <Text style={styles.notice}>{app.blockingCapability.restrictions !== 'verified'
        ? `Keine native Planung: Sperrfähigkeit ${CAPABILITY_LABELS.restrictions[app.blockingCapability.restrictions].toLocaleLowerCase('de-CH')}.`
        : app.salahLockPlan.ok
          ? `Nächste native Planung: ${PRAYER_NAMES[app.salahLockPlan.plan.prayerId]} um ${new Date(app.salahLockPlan.plan.startsAt).toLocaleTimeString('de-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' })}.`
          : `Keine native Planung: ${app.salahLockPlan.reason}.`}</Text>
      </View>
      <Text style={styles.muted}>Berechtigung und Auswahl belegen noch keine Sperre. Sichtbare Beispiel-App-IDs werden nie nativ verwendet. Nur ein auf dem iPhone geprüfter Build darf Sperren aktivieren; Expo Go und Web können das nicht.</Text>
    </SettingsSection>
    <Text maxFontSizeMultiplier={1.1} style={[settingsStyles.groupTitle, compact && settingsStyles.groupTitleCompact]}>Daten und Hilfe</Text>
    <View style={[settingsStyles.dataSurface, compact && settingsStyles.dataSurfaceCompact]}>
      <View style={[settingsStyles.dataHeading, compact && settingsStyles.dataHeadingCompact]}>
        <View>
          <Text maxFontSizeMultiplier={1.1} style={settingsStyles.dataTitle}>Deine Daten</Text>
          <Text style={styles.muted}>Bleibt auf deinem Gerät.</Text>
        </View>
        <View accessible={false} style={settingsStyles.dataDecoration} />
      </View>
      <View style={[settingsStyles.dataFacts, compact && settingsStyles.dataFactsCompact]}>
        <DataFact icon="phone" title="Lokal gespeichert" detail="Einstellungen, Lernstand und Aktivitäten" />
        <DataFact icon="sliders" title="Einzeln verwalten" detail="Fokuszeit, Ziele, Favoriten und Lesezeichen" />
        <DataFact icon="person" title="Ohne Konto" detail="Keine Cloud und keine Analyse-Tracker" last />
      </View>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: dataDetailsOpen }}
        accessibilityLabel="Details zu deinen Daten öffnen"
        onPress={() => setDataDetailsOpen(true)} style={({ pressed }) => [
          settingsStyles.dataDetailsButton, pressed && settingsStyles.appearancePressed,
        ]}>
        <Text style={settingsStyles.dataDetailsText}>Details zu deinen Daten</Text>
        <Text accessible={false} style={settingsStyles.dataChevron}>›</Text>
      </Pressable>
      <View style={settingsStyles.resetArea}>
        <Button secondary label="Alle lokalen UmmahOS-Daten löschen"
          disabled={resetting} onPress={() => { setResetMessage(null); setResetStep(1); }} />
        {resetMessage ? <Text accessibilityRole="alert" style={styles.notice}>{resetMessage}</Text> : null}
      </View>
    </View>
    <BottomSheetModal visible={dataDetailsOpen} title="Details zu deinen Daten"
      subtitle="Speicherung auf deinem Gerät" onClose={() => setDataDetailsOpen(false)}>
      <View style={settingsStyles.dataDisclosures}>
        <DetailsDisclosure title="Was gespeichert wird" initiallyExpanded>
          <View style={settingsStyles.bulletList}>
            <Text style={styles.muted}>• Stadt, Theme, Einstellungen und persönliche Präferenzen</Text>
            <Text style={styles.muted}>• Onboarding, Lernfortschritt, Fokuszeit und Charakter</Text>
            <Text style={styles.muted}>• Moschee-Favoriten, Lesezeichen und Ramadan-Ziele</Text>
          </View>
        </DetailsDisclosure>
        <View style={styles.divider} />
        <DetailsDisclosure title="Was du löschen kannst">
          <Text style={styles.muted}>Einzelne Listen lassen sich in ihren Bereichen verwalten. Die Aktion „Alle lokalen UmmahOS-Daten löschen“ entfernt sämtliche oben genannten lokalen App-Daten und nur von UmmahOS geplante Gebetsbenachrichtigungen.</Text>
        </DetailsDisclosure>
        <View style={styles.divider} />
        <DetailsDisclosure title="Konto, Cloud und Export">
          <Text style={styles.muted}>Kein Konto, keine Cloud-Synchronisierung, keine Analytics und keine Werbung. Die App verlangt keine GPS-Berechtigung. Externe Quran-, Wissens-, Moschee- und Apple-Maps-Ziele werden erst nach deiner Aktion geöffnet.</Text>
        </DetailsDisclosure>
        <View style={styles.divider} />
        <DetailsDisclosure title="Benachrichtigungen und Webbetrieb">
          <Text style={styles.muted}>Lokale Gebetsbenachrichtigungen werden nur nach Systemfreigabe geplant und können den Gebetsnamen auf dem Sperrbildschirm anzeigen. Bei einer später öffentlich gehosteten Webversion kann der Webhoster technisch notwendige Abrufdaten wie IP-Adresse, Abrufzeit, aufgerufene URL sowie Browser- und Verbindungsdaten verarbeiten. Ein konkreter Hoster ist noch nicht festgelegt.</Text>
        </DetailsDisclosure>
      </View>
    </BottomSheetModal>
    <BottomSheetModal visible={resetStep !== 0}
      title={resetStep === 1 ? 'Lokale Daten löschen?' : 'Löschung endgültig bestätigen'}
      subtitle={resetStep === 1 ? 'Erste Bestätigung' : 'Zweite und letzte Bestätigung'}
      onClose={() => { if (!resetting) setResetStep(0); }}>
      <View style={settingsStyles.resetDialog}>
        {resetStep === 1 ? <>
          <Text style={styles.text}>Dabei werden Einstellungen, Theme, persönliche Präferenzen, Onboarding, Lernfortschritt, Charakter, Fokusstatistik, Favoriten, Lesezeichen und Ramadan-Ziele von diesem Gerät entfernt.</Text>
          <Text style={styles.muted}>Nur UmmahOS-Daten und von UmmahOS geplante Gebetsbenachrichtigungen sind betroffen. Eine aktive Fokus- oder Sperrsitzung blockiert die Löschung.</Text>
          <Button label="Weiter zur endgültigen Bestätigung" onPress={() => setResetStep(2)} />
          <Button secondary label="Abbrechen" onPress={() => setResetStep(0)} />
        </> : <>
          <Text style={styles.notice}>Diese Aktion kann nicht rückgängig gemacht werden. Danach startet UmmahOS mit dem frischen Einstieg.</Text>
          <Button label={resetting ? 'Löschung wird geprüft …' : 'Jetzt alle lokalen UmmahOS-Daten unwiderruflich löschen'}
            disabled={resetting} onPress={() => {
              if (resetting) return;
              setResetting(true);
              void app.resetAllLocalData(localDataBusy || personal.saving || citySaving).then((result) => {
                setResetting(false);
                if (result.status === 'success') return;
                setResetMessage(result.message);
                setResetStep(0);
              });
            }} />
          <Button secondary label="Abbrechen" disabled={resetting} onPress={() => setResetStep(0)} />
        </>}
      </View>
    </BottomSheetModal>
  </>;
}

function HorizontalChoices({ accessibilityLabel, children }: { accessibilityLabel: string; children: ReactNode }) {
  const settingsStyles = useSettingsStyles();
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled
    keyboardShouldPersistTaps="handled" accessibilityLabel={accessibilityLabel}
    style={settingsStyles.choiceGroup} contentContainerStyle={settingsStyles.choiceRow}>
    {children}
  </ScrollView>;
}

function StatusFact({ label, value }: { label: string; value: string }) {
  const settingsStyles = useSettingsStyles();
  return <View style={settingsStyles.statusFact}>
    <Text style={settingsStyles.statusLabel}>{label}</Text>
    <Text style={settingsStyles.statusValue}>{value}</Text>
  </View>;
}

function DataFact({ icon, title, detail, last = false }: {
  icon: 'phone' | 'sliders' | 'person'; title: string; detail: string; last?: boolean;
}) {
  const settingsStyles = useSettingsStyles();
  return <View style={[settingsStyles.dataFact, last && settingsStyles.dataFactLast]}>
    <View accessible={false} style={settingsStyles.dataIcon}>
      {icon === 'phone' ? <View style={settingsStyles.phoneIcon}><View style={settingsStyles.phoneLine} /></View> : null}
      {icon === 'sliders' ? <View style={settingsStyles.slidersIcon}>
        <View style={settingsStyles.sliderLine}><View style={settingsStyles.sliderKnobLeft} /></View>
        <View style={settingsStyles.sliderLine}><View style={settingsStyles.sliderKnobRight} /></View>
      </View> : null}
      {icon === 'person' ? <View style={settingsStyles.personIcon}>
        <View style={settingsStyles.personHead} /><View style={settingsStyles.personBody} />
      </View> : null}
    </View>
    <View style={settingsStyles.dataFactCopy}>
      <Text style={settingsStyles.dataFactTitle}>{title}</Text>
      <Text style={settingsStyles.dataFactDetail}>{detail}</Text>
    </View>
  </View>;
}

const useSettingsStyles = createThemedStyles((colors) => StyleSheet.create({
  screenTitle: { marginTop: 2, marginBottom: 4 },
  groupTitle: { color: colors.text, fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.35,
    marginTop: 8 },
  groupTitleCompact: { fontSize: 18, lineHeight: 23, letterSpacing: -0.2 },
  prayerGroup: { marginHorizontal: -20, borderWidth: 0, borderRadius: 0, backgroundColor: colors.hero,
    paddingHorizontal: 24, paddingVertical: 16, gap: 8, shadowOpacity: 0, elevation: 0 },
  prayerGroupCompact: { marginHorizontal: -12, paddingHorizontal: 16, paddingVertical: 14 },
  prayerGroupTitle: { marginTop: 0 },
  flatCard: { borderWidth: 0, borderRadius: 0, backgroundColor: 'transparent', paddingHorizontal: 0,
    paddingVertical: 2, shadowOpacity: 0, elevation: 0 },
  compactGroup: { gap: 0 },
  displayGroup: { gap: 14 },
  displaySection: { gap: 10, paddingBottom: 16, borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSoft },
  appearanceControl: { minHeight: 48, flexDirection: 'row', overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, borderRadius: 14,
    backgroundColor: colors.background },
  appearanceOption: { flex: 1, minWidth: 0, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  appearanceDivider: { borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: colors.borderSoft },
  appearanceSelected: { backgroundColor: colors.raised },
  appearancePressed: { opacity: 0.7 },
  appearanceText: { color: colors.text, fontSize: 16, lineHeight: 22, fontWeight: '500' },
  appearanceSelectedText: { color: colors.accentStrong, fontWeight: '700' },
  choiceGroup: { borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border,
    borderRadius: 16, backgroundColor: colors.background },
  choiceRow: { gap: 6, paddingHorizontal: 6, paddingVertical: 3, paddingRight: 16 },
  switchRow: { minHeight: 60, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', gap: 14 },
  switchCopy: { flex: 1, minWidth: 0, gap: 3 },
  flexText: { flex: 1, minWidth: 0 },
  prayerRow: { gap: 8, paddingVertical: 5, borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSoft },
  statusGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statusFact: { flexGrow: 1, flexBasis: 130, minWidth: 0, gap: 3, backgroundColor: colors.backgroundElevated,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSoft, borderRadius: 13, padding: 11 },
  statusLabel: { color: colors.muted, fontSize: 10, lineHeight: 14, fontWeight: '700', letterSpacing: 0.6,
    textTransform: 'uppercase' },
  statusValue: { color: colors.text, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  technicalNote: { gap: 4, borderLeftWidth: 2, borderLeftColor: colors.border, paddingLeft: 11 },
  technicalLabel: { color: colors.muted, fontSize: 9, lineHeight: 13, fontWeight: '700', letterSpacing: 1.1 },
  technicalText: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  dataSurface: { marginHorizontal: -20, gap: 0 },
  dataSurfaceCompact: { marginHorizontal: -12 },
  dataHeading: { minHeight: 94, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 14, backgroundColor: colors.hero, paddingHorizontal: 24, paddingVertical: 16 },
  dataHeadingCompact: { minHeight: 82, paddingHorizontal: 16, gap: 10 },
  dataTitle: { color: colors.text, fontSize: 25, lineHeight: 31, fontWeight: '700' },
  dataDecoration: { width: 34, height: 34, borderWidth: 5, borderColor: colors.decoration,
    transform: [{ rotate: '45deg' }] },
  dataFacts: { paddingHorizontal: 24 },
  dataFactsCompact: { paddingHorizontal: 16 },
  dataFact: { minHeight: 82, flexDirection: 'row', alignItems: 'center', gap: 16,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderSoft, paddingVertical: 12 },
  dataFactLast: { borderBottomWidth: 0 },
  dataIcon: { width: 34, height: 34, flexShrink: 0, alignItems: 'center', justifyContent: 'center' },
  phoneIcon: { width: 16, height: 27, borderWidth: 1.7, borderColor: colors.accentStrong,
    borderRadius: 4, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 3 },
  phoneLine: { width: 5, height: 1.5, borderRadius: 1, backgroundColor: colors.accentStrong },
  slidersIcon: { width: 28, gap: 8 },
  sliderLine: { height: 1.7, backgroundColor: colors.accentStrong, justifyContent: 'center' },
  sliderKnobLeft: { position: 'absolute', left: 7, width: 7, height: 7, borderRadius: 4,
    borderWidth: 1.7, borderColor: colors.accentStrong, backgroundColor: colors.background },
  sliderKnobRight: { position: 'absolute', right: 6, width: 7, height: 7, borderRadius: 4,
    borderWidth: 1.7, borderColor: colors.accentStrong, backgroundColor: colors.background },
  personIcon: { width: 28, height: 30, alignItems: 'center' },
  personHead: { width: 12, height: 12, borderRadius: 6, borderWidth: 1.7, borderColor: colors.accentStrong },
  personBody: { position: 'absolute', bottom: 0, width: 26, height: 13, borderWidth: 1.7,
    borderBottomWidth: 0, borderColor: colors.accentStrong, borderTopLeftRadius: 14, borderTopRightRadius: 14 },
  dataFactCopy: { flex: 1, minWidth: 0, gap: 2 },
  dataFactTitle: { color: colors.text, fontSize: 17, lineHeight: 23, fontWeight: '700' },
  dataFactDetail: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  dataDetailsButton: { minHeight: 58, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 10, marginHorizontal: 10, marginTop: 6, backgroundColor: colors.backgroundElevated,
    paddingHorizontal: 18, paddingVertical: 11 },
  dataDetailsText: { flex: 1, color: colors.accentStrong, fontSize: 17, lineHeight: 23, fontWeight: '700' },
  dataChevron: { color: colors.text, fontSize: 25, lineHeight: 27 },
  dataDisclosures: { gap: 2 },
  bulletList: { gap: 6, paddingLeft: 4 },
  resetArea: { gap: 8, paddingHorizontal: 16, paddingVertical: 14 },
  resetDialog: { gap: 14, paddingBottom: 4 },
}));
