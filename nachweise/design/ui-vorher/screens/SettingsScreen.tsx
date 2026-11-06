import { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import type { UmmahApp } from '../../application/useUmmahApp';
import { PRAYER_NAMES, PRAYERS, PRAYER_REMINDER_MINUTES } from '../../core/types';
import type { FocusMode, PrayerId, PrayerNotificationPreference } from '../../core/types';
import { parseSettings } from '../../security/validateSettings';
import { SWISS_MARKET } from '../../config/market';
import { PRAYER_CALCULATION_METHODS } from '../../engines/prayer/swissPrayerTimes';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { colors, styles } from '../theme';

const MODES: { id: FocusMode; label: string; description: string }[] = [
  { id: 'reminder', label: 'Reminder', description: 'Geplant: nur eine lokale Erinnerung. Benachrichtigungen folgen später.' },
  { id: 'gentle', label: 'Gentle', description: 'Geplant: kurze Unterbrechung, später optional mit Lernfrage. Aktuell Fokus-Demo.' },
  { id: 'focus', label: 'Focus', description: 'Geplant: ausgewählte Apps für deine Fokuszeit sperren. Aktuell Fokus-Demo.' },
];

export function SettingsScreen({ app }: { app: UmmahApp }) {
  const [city, setCity] = useState(app.settings.city);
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
  return <>
    <Text style={styles.title}>So passt es zu dir.</Text>
    <Card>
      <Text style={styles.text}>Deine Stadt</Text>
      <TextInput accessibilityLabel="Stadt" value={city} onChangeText={setCity} maxLength={80}
        placeholder="Stadt eingeben" placeholderTextColor={colors.muted} style={styles.input} />
      <Button secondary label="Stadt speichern" disabled={!validCity}
        onPress={() => app.updateSettings({ ...app.settings, city })} />
      <Text style={styles.muted}>Unterstützte Schweizer Stadt. Die Zeiten werden offline mit Europe/Zurich berechnet.</Text>
      <View style={styles.wrap}>{SWISS_MARKET.cities.map((item) => <Button key={item} secondary label={item}
        selected={app.settings.city === item} onPress={() => app.updateSettings({ ...app.settings, city: item })} />)}</View>
    </Card>
    <Card>
      <Text style={styles.text}>Berechnungsmethode</Text>
      <View style={styles.wrap}>{PRAYER_CALCULATION_METHODS.map((method) => <Button key={method.id} secondary
        label={method.id === 'mwl' ? 'MWL' : method.id === 'egyptian' ? 'Egyptian' : method.id === 'karachi' ? 'Karachi' : 'ISNA'}
        selected={app.settings.prayerCalculationMethodId === method.id}
        onPress={() => app.updateSettings({ ...app.settings, prayerCalculationMethodId: method.id })} />)}</View>
      <Text style={styles.muted}>{app.prayerMethod.label}: Fajr {app.prayerMethod.fajrAngle}°, Isha {app.prayerMethod.ishaAngle}°, Asr Standard (Schattenfaktor 1), Angle-Based-Regel für kurze Sommernächte.</Text>
      <Text style={styles.notice}>Technische Quelle: PrayTimes-Methodentabelle. Die Auswahl ist dokumentiert, aber nicht religiös oder fachlich freigegeben; lokale Moscheezeiten können abweichen.</Text>
    </Card>
    <Card>
      <Text style={styles.text}>Gebets-Benachrichtigungen</Text>
      <Text style={styles.muted}>Lege pro Gebet eine Erinnerung vorab und die Meldung zum exakten Gebetsbeginn fest.</Text>
      {app.notificationDeliveryAvailable && app.notificationPermission === 'undetermined'
        ? <Button label="Benachrichtigungen erlauben" onPress={app.requestNotificationPermission} />
        : null}
      {PRAYERS.map((prayer) => {
        const preference = app.settings.prayerNotifications[prayer];
        return <View key={prayer} style={{ gap: 8 }}>
          <View style={styles.row}>
            <Text style={styles.text}>{PRAYER_NAMES[prayer]}</Text>
            <Button secondary label={preference.atPrayerTime ? 'Beginn an' : 'Beginn aus'}
              selected={preference.atPrayerTime}
              onPress={() => updatePrayerNotification(prayer, {
                ...preference, atPrayerTime: !preference.atPrayerTime,
              })} />
          </View>
          <View style={styles.wrap}>
            <Button secondary label="Keine Vorwarnung" selected={preference.reminderMinutesBefore === null}
              onPress={() => updatePrayerNotification(prayer, { ...preference, reminderMinutesBefore: null })} />
            {PRAYER_REMINDER_MINUTES.map((minutes) => <Button key={minutes} secondary label={`${minutes} min vorher`}
              selected={preference.reminderMinutesBefore === minutes}
              onPress={() => updatePrayerNotification(prayer, { ...preference, reminderMinutesBefore: minutes })} />)}
          </View>
        </View>;
      })}
      <Text style={styles.notice}>{notificationStatus}</Text>
    </Card>
    <Card>
      <Text style={styles.text}>Fokusdauer</Text>
      <View style={styles.wrap}>{[1, 5, 15, 30].map((minutes) => <Button key={minutes} secondary
        label={`${minutes} min`} selected={app.settings.focusMinutes === minutes}
        onPress={() => app.updateSettings({ ...app.settings, focusMinutes: minutes })} />)}</View>
      <Text style={styles.muted}>Eine Minute eignet sich zum Ausprobieren der automatischen Beendigung.</Text>
      <Text style={styles.notice}>Native iPhone-Planung erlaubt mindestens 15 Minuten. 1 und 5 Minuten gelten nur für die Fokus-Demo.</Text>
    </Card>
    <Card>
      <Text style={styles.text}>Native SalahLock-Automatik</Text>
      <Text style={styles.muted}>{app.blockingCapability.explanation}</Text>
      <Text style={styles.muted}>Berechtigung: {app.blockingCapability.authorization} · Auswahl: {app.blockingCapability.selection} · Sperrfähigkeit: {app.blockingCapability.restrictions}.</Text>
      <Text style={styles.muted}>Berechtigung und App-Auswahl allein bedeuten noch keine verifizierte Sperre. Demo-App-IDs werden nie als native Auswahl verwendet.</Text>
      {app.blockingCapability.selectionCounts && <Text style={styles.muted}>Native Auswahl: {app.blockingCapability.selectionCounts.applications} Apps · {app.blockingCapability.selectionCounts.categories} Kategorien · {app.blockingCapability.selectionCounts.webDomains} Webdomains. Namen und Tokens verlassen iOS nicht.</Text>}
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
      <Text style={styles.notice}>{app.blockingCapability.restrictions !== 'verified'
        ? `Keine native Planung: Sperrfähigkeit ${app.blockingCapability.restrictions}.`
        : app.salahLockPlan.ok
          ? `Nächste native Planung: ${PRAYER_NAMES[app.salahLockPlan.plan.prayerId]} um ${new Date(app.salahLockPlan.plan.startsAt).toLocaleTimeString('de-CH', { timeZone: 'Europe/Zurich', hour: '2-digit', minute: '2-digit' })}.`
          : `Keine native Planung: ${app.salahLockPlan.reason}.`}</Text>
      <Text style={styles.muted}>Expo Go und Web bleiben „unavailable“. Dieser Schritt erlaubt nur Berechtigung und Auswahl. Erst ein späterer, auf dem iPhone verifizierter Build darf Sperren aktivieren.</Text>
    </Card>
    <Card>
      <Text style={styles.text}>Dein Modus</Text>
      <View style={styles.wrap}>{MODES.map((mode) => <Button key={mode.id} secondary label={mode.label}
        selected={app.settings.mode === mode.id}
        onPress={() => app.updateSettings({ ...app.settings, mode: mode.id })} />)}</View>
      <Text style={styles.muted}>{MODES.find((mode) => mode.id === app.settings.mode)?.description}</Text>
    </Card>
    <Card>
      <Text style={styles.eyebrow}>DEINE DATEN BLEIBEN HIER</Text>
      <Text style={styles.muted}>Stadt und Einstellungen liegen lokal auf diesem Gerät. Kein Konto, keine Cloud-Synchronisierung, keine Analyse-Tracker im App-Code. Lokaler Speicher ist nicht für Passwörter oder geheime Schlüssel vorgesehen.</Text>
    </Card>
  </>;
}
