import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { UmmahApp } from '../../application/useUmmahApp';
import { PRAYER_NAMES, PRAYERS, PRAYER_REMINDER_MINUTES } from '../../core/types';
import type { FocusMode, PrayerId, PrayerNotificationPreference } from '../../core/types';
import { parseSettings } from '../../security/validateSettings';
import { SWISS_MARKET } from '../../config/market';
import { PRAYER_CALCULATION_METHODS } from '../../engines/prayer/swissPrayerTimes';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { SettingsSection } from '../components/SettingsSection';
import { Toggle } from '../components/Toggle';
import { createThemedStyles, useTheme } from '../theme';
import { usePersonalPreferences } from '../../application/usePersonalPreferences';

const MODES: { id: FocusMode; label: string; description: string }[] = [
  { id: 'reminder', label: 'Reminder', description: 'Nur erinnern, keine Fokus-Demo starten.' },
  { id: 'gentle', label: 'Gentle', description: 'Aktuell eine Fokus-Demo; später mit sanfter Unterbrechung.' },
  { id: 'focus', label: 'Focus', description: 'Aktuell eine Fokus-Demo; später mit nativer App-Sperre.' },
];

const CAPABILITY_LABELS = {
  authorization: { approved: 'Erteilt', denied: 'Abgelehnt', 'not-determined': 'Noch offen' },
  selection: { selected: 'Ausgewählt', none: 'Keine Auswahl' },
  restrictions: { verified: 'Verifiziert', unverified: 'Nicht verifiziert', unavailable: 'Nicht verfügbar' },
} as const;

export function SettingsScreen({ app }: { app: UmmahApp }) {
  const { colors, styles, preference, setPreference, error: themeError } = useTheme();
  const settingsStyles = useSettingsStyles();
  const personal = usePersonalPreferences();
  const [city, setCity] = useState(app.settings.city);
  const [cityExpanded, setCityExpanded] = useState(false);
  const [calculationExpanded, setCalculationExpanded] = useState(false);
  const [notificationsExpanded, setNotificationsExpanded] = useState(false);
  const [focusExpanded, setFocusExpanded] = useState(false);
  const [automationExpanded, setAutomationExpanded] = useState(false);
  useEffect(() => setCity(app.settings.city), [app.settings.city]);
  const validCity = Boolean(parseSettings({ ...app.settings, city }));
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
    <Text style={styles.title}>Einstellungen</Text>
    <Text style={settingsStyles.groupTitle}>Gebetszeiten und Erinnerungen</Text>
    <Card>
      <View style={settingsStyles.compactGroup}>
        <SettingsSection embedded showDivider title="Stadt" summary={app.settings.city}
          expanded={cityExpanded} onToggle={() => setCityExpanded((expanded) => !expanded)}>
          <TextInput accessibilityLabel="Stadt" value={city} onChangeText={setCity} maxLength={80}
            placeholder="Stadt eingeben" placeholderTextColor={colors.muted} style={styles.input} />
          <Button secondary label="Stadt speichern" disabled={!validCity}
            onPress={() => app.updateSettings({ ...app.settings, city })} />
          <Text style={styles.muted}>Offline berechnet · Zeitzone Europe/Zurich</Text>
          <HorizontalChoices accessibilityLabel="Schweizer Stadt auswählen">
            {SWISS_MARKET.cities.map((item) => <Button key={item} compact secondary label={item}
              selected={app.settings.city === item} onPress={() => {
                setCity(item);
                app.updateSettings({ ...app.settings, city: item });
              }} />)}
          </HorizontalChoices>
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
          <Text style={styles.muted}>Fajr {app.prayerMethod.fajrAngle}° · Isha {app.prayerMethod.ishaAngle}° · Asr Standard · Angle-Based für kurze Sommernächte</Text>
          <Text style={styles.notice}>Quelle: PrayTimes-Methodentabelle. Nicht religiös oder fachlich freigegeben; lokale Moscheezeiten können abweichen.</Text>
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
    <Text style={settingsStyles.groupTitle}>Darstellung</Text>
    <Card>
      <View style={settingsStyles.displayGroup}>
        <View style={settingsStyles.displaySection}>
          <Text style={styles.text}>Erscheinungsbild</Text>
          <Text style={styles.muted}>Systemdesign übernehmen oder fest auswählen.</Text>
          <HorizontalChoices accessibilityLabel="Erscheinungsbild auswählen">
            <Button compact secondary label="System" selected={preference === 'system'}
              onPress={() => void setPreference('system')} />
            <Button compact secondary label="Hell" selected={preference === 'light'}
              onPress={() => void setPreference('light')} />
            <Button compact secondary label="Dunkel" selected={preference === 'dark'}
              onPress={() => void setPreference('dark')} />
          </HorizontalChoices>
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
    <Text style={settingsStyles.groupTitle}>Fokus</Text>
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
      <Text style={styles.notice}>Native iPhone-Planung: mindestens 15 Minuten. 1 und 5 Minuten gelten nur für die Demo.</Text>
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
      <Text style={styles.muted}>Berechtigung und Auswahl belegen noch keine Sperre. Demo-App-IDs werden nie nativ verwendet. Nur ein auf dem iPhone geprüfter Build darf Sperren aktivieren; Expo Go und Web können das nicht.</Text>
    </SettingsSection>
    <Text style={settingsStyles.groupTitle}>Daten und Hilfe</Text>
    <Card>
      <Text style={styles.text}>Deine Daten</Text>
      <Text style={styles.muted}>Stadt und Einstellungen bleiben lokal. Kein Konto, keine Cloud-Synchronisierung und keine Analyse-Tracker. Der Speicher ist nicht für Passwörter oder geheime Schlüssel gedacht.</Text>
    </Card>
  </>;
}

function HorizontalChoices({ accessibilityLabel, children }: { accessibilityLabel: string; children: ReactNode }) {
  const settingsStyles = useSettingsStyles();
  return <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled
    keyboardShouldPersistTaps="handled" accessibilityLabel={accessibilityLabel}
    contentContainerStyle={settingsStyles.choiceRow}>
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

const useSettingsStyles = createThemedStyles((colors) => StyleSheet.create({
  groupTitle: { color: colors.muted, fontSize: 12, lineHeight: 18, fontWeight: '700', letterSpacing: 0.7,
    textTransform: 'uppercase', marginTop: 4 },
  compactGroup: { gap: 0 },
  displayGroup: { gap: 14 },
  displaySection: { gap: 10, paddingBottom: 14, borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderSoft },
  choiceRow: { gap: 8, paddingRight: 24 },
  switchRow: { minHeight: 48, flexDirection: 'row', alignItems: 'center',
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
}));
