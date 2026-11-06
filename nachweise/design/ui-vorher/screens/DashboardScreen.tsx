import { Text, View } from 'react-native';
import type { UmmahApp } from '../../application/useUmmahApp';
import { PRAYER_NAMES } from '../../core/types';
import { remainingSeconds } from '../../engines/focus/focusEngine';
import { Card } from '../components/Card';
import { clockTime, duration } from '../format';
import { styles } from '../theme';

export function DashboardScreen({ app }: { app: UmmahApp }) {
  const notificationBadge = !app.notificationDeliveryAvailable ? 'VORSCHAU'
    : app.notificationSchedule.status === 'scheduled' ? 'BESTÄTIGT'
      : app.notificationSchedule.status === 'syncing' ? 'SYNC'
        : app.notificationSchedule.status === 'failed' ? 'FEHLER' : 'AUS';
  const notificationText = !app.notificationDeliveryAvailable
    ? `${app.notificationPlan.length} Meldungen für ${app.notificationPlanHorizonDays} Kalendertage berechnet; Web stellt sie nicht zu.`
    : app.notificationSchedule.status === 'scheduled'
      ? `${app.notificationSchedule.count} lokale Meldungen wurden vom Scheduler bestätigt.`
      : app.notificationSchedule.status === 'syncing'
        ? 'Die Übergabe an das Betriebssystem läuft; noch nicht als geplant bestätigt.'
        : app.notificationSchedule.status === 'failed'
          ? 'Die Übergabe an das Betriebssystem ist fehlgeschlagen.'
          : 'Lokale Zustellung beginnt erst nach Erlaubnis und bestätigter Planung.';
  return <>
    <View style={{ gap: 8 }}>
      <Text style={styles.title}>Raum für das Wesentliche.</Text>
      <Text style={styles.muted}>Pause the scroll. Remember your Salah.</Text>
    </View>
    <Card hero>
      <Text style={styles.eyebrow}>NÄCHSTES GEBET · {app.settings.city.toLocaleUpperCase('de-CH')}</Text>
      <View style={styles.row}>
        <Text style={styles.heroTitle}>{PRAYER_NAMES[app.nextPrayer.id]}</Text>
        <Text style={styles.text}>{clockTime(app.nextPrayer.at)}</Text>
      </View>
      <Text style={styles.timer}>{duration((app.nextPrayer.at - app.now) / 1000)}</Text>
      <Text style={styles.muted}>Lokal berechnet in Europe/Zurich · {app.prayerMethod.label}, Fajr {app.prayerMethod.fajrAngle}°, Isha {app.prayerMethod.ishaAngle}°, Asr Standard.</Text>
    </Card>
    <Card>
      <View style={styles.row}>
        <Text style={styles.text}>SalahLock</Text>
        <Text style={styles.eyebrow}>{app.salahLockState.status === 'active' ? 'NATIV AKTIV'
          : app.salahLockState.status === 'scheduled' ? 'NATIV GEPLANT'
            : app.paused ? 'PAUSIERT' : app.session ? 'DEMO AKTIV' : 'BEREIT'}</Text>
      </View>
      <Text style={styles.muted}>{app.session
        ? `Fokus-Demo: noch ${duration(remainingSeconds(app.session, app.now))}.`
        : 'Eine bewusste Pause, die du selbst bestimmst.'} {app.blockingCapability.restrictions === 'verified'
          ? 'Native Fähigkeit bestätigt; der Laufzeitstatus steht oben.'
          : 'Expo Go/Web sperren keine anderen Apps.'}</Text>
    </Card>
    <Card>
      <Text style={styles.eyebrow}>HEUTE · BERECHNETE ZEITEN</Text>
      {app.times.map((prayer) => <View key={prayer.id} style={styles.row}>
        <Text style={prayer.id === app.nextPrayer.id ? styles.text : styles.muted}>{PRAYER_NAMES[prayer.id]}</Text>
        <Text style={styles.text}>{clockTime(prayer.at)}</Text>
      </View>)}
      <Text style={styles.muted}>Astronomische Näherung; lokale Moscheezeiten können abweichen. Technisch dokumentierte Auswahl, keine religiöse oder fachliche Freigabe.</Text>
    </Card>
    <Card>
      <View style={styles.row}>
        <Text style={styles.text}>Gebets-Benachrichtigungen</Text>
        <Text style={styles.eyebrow}>{notificationBadge}</Text>
      </View>
      <Text style={styles.muted}>{notificationText}</Text>
    </Card>
  </>;
}
