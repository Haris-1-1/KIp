import { Text, View } from 'react-native';
import type { UmmahApp } from '../../application/useUmmahApp';
import { DEMO_APPS, PRAYERS, PRAYER_NAMES } from '../../core/types';
import { remainingSeconds } from '../../engines/focus/focusEngine';
import { summarizeFocusActivity } from '../../engines/focus/focusStatistics';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { clockTime, duration } from '../format';
import { styles } from '../theme';

function toggle<T>(items: T[], item: T): T[] {
  return items.includes(item) ? items.filter((value) => value !== item) : [...items, item];
}

export function FocusScreen({ app }: { app: UmmahApp }) {
  const today = summarizeFocusActivity(app.focusStatistics, app.now, 1);
  const recent = summarizeFocusActivity(app.focusStatistics, app.now, 7);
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
  return <>
    <Text style={styles.title}>Deine bewusste Pause.</Text>
    <Card hero>
      <Text style={styles.eyebrow}>SALAHLOCK · DEMO</Text>
      <Text style={styles.timer}>{app.session ? duration(remainingSeconds(app.session, app.now)) : `${app.settings.focusMinutes} min`}</Text>
      <Text style={styles.muted}>{app.blockingCapability.explanation} Du kannst hier Fokusdauer und Pause ausprobieren.</Text>
      {app.paused && <Text style={styles.notice}>Pause bis {clockTime(app.pauseUntil!)}. Die Fokus-Demo ist angehalten.</Text>}
      <Button label={app.session ? 'Fokus-Demo beenden' : 'Fokus-Demo starten'}
        onPress={app.session ? app.endDemo : app.startDemo}
        disabled={!app.session && (app.paused || app.settings.mode === 'reminder' || app.settings.selectedApps.length === 0)} />
      <Button secondary label={app.paused ? 'Pause aufheben' : 'Eine Stunde pausieren'} onPress={app.paused ? app.resume : app.pauseForHour} />
      <Text style={styles.muted}>Die Demo-Session und Pause gelten bis zum Schließen der App. Deine Einstellungen bleiben gespeichert.</Text>
    </Card>
    <Card>
      <Text style={styles.text}>Deine Fokus-Aktivität</Text>
      <Text style={styles.muted}>Heute: {today.completedSessions} abgeschlossen · {duration(today.focusedSeconds)} Fokuszeit</Text>
      <Text style={styles.muted}>Letzte 7 Tage: {recent.completedSessions} abgeschlossen · {recent.endedEarlySessions} vorzeitig beendet · {recent.pausedSessions} pausiert</Text>
      <Text style={styles.timer}>{duration(recent.focusedSeconds)}</Text>
      <Text style={styles.muted}>Die Statistik bewertet nur Sitzungsaktivität, nicht Frömmigkeit. Sie speichert lokal höchstens 30 Tagessummen – ohne App-Namen, Gebetszuordnung oder einzelne Zeitpunkte.</Text>
      <Button secondary label="Lokale Fokus-Statistik löschen" onPress={app.clearFocusStatistics} />
    </Card>
    <Card>
      <View style={styles.row}>
        <Text style={styles.text}>Native SalahLock-Automatik</Text>
        <Text style={styles.eyebrow}>{app.blockingCapability.restrictions.toLocaleUpperCase('de-CH')}</Text>
      </View>
      <Text style={styles.muted}>{nativeState}</Text>
      <Text style={styles.muted}>Expo Go und Web können keine iPhone-Apps sperren. Eine echte Sperre wird erst nach bestätigtem Custom-Build, Screen-Time-Recht und nativer App-Auswahl als aktiv angezeigt.</Text>
      {(app.salahLockState.status === 'scheduled' || app.salahLockState.status === 'active')
        && <Button secondary label="Native Sperre jetzt freigeben" onPress={app.releaseNativeLock} />}
    </Card>
    <Card>
      <Text style={styles.text}>Welche Apps lenken dich ab?</Text>
      <Text style={styles.muted}>Demo-Auswahl. Eine echte Geräteliste folgt mit der nativen Anbindung.</Text>
      <View style={styles.wrap}>{DEMO_APPS.map((item) => <Button key={item.id} secondary
        label={item.name} selected={app.settings.selectedApps.includes(item.id)}
        onPress={() => app.updateSettings({ ...app.settings, selectedApps: toggle(app.settings.selectedApps, item.id) })} />)}</View>
    </Card>
    <Card>
      <Text style={styles.text}>Für welche Gebete?</Text>
      <Text style={styles.muted}>Die Gebetsauswahl gilt für Demo und spätere native Planung. Berechnete Zeiten allein starten in Expo Go keine Sperre.</Text>
      <View style={styles.wrap}>{PRAYERS.map((prayer) => <Button key={prayer} secondary
        label={PRAYER_NAMES[prayer]} selected={app.settings.enabledPrayers.includes(prayer)}
        onPress={() => app.updateSettings({ ...app.settings, enabledPrayers: toggle(app.settings.enabledPrayers, prayer) })} />)}</View>
    </Card>
  </>;
}
