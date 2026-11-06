import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import type { UmmahApp } from '../../application/useUmmahApp';
import { swissDay } from '../../core/swissCalendar';
import { createRamadanDayPlan, shiftRamadanDay } from '../../engines/ramadan/dayPlan';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { clockTime } from '../format';
import { colors, styles } from '../theme';

export function RamadanScreen({ app, openSource }: { app: UmmahApp; openSource: (url: string) => Promise<void> }) {
  const [chosenDay, setChosenDay] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const day = chosenDay ?? swissDay(app.now);
  const plan = createRamadanDayPlan(day, app.settings.city, app.settings.prayerCalculationMethodId);

  function choose(value: string) {
    try {
      createRamadanDayPlan(value, app.settings.city, app.settings.prayerCalculationMethodId);
      setChosenDay(value); setInput(value); setError(null);
    } catch {
      setError('Bitte ein gültiges Datum von 2000 bis 2099 im Format JJJJ-MM-TT eingeben.');
    }
  }

  return <>
    <Card hero>
      <Text style={styles.eyebrow}>DEIN TAG IM RAMADAN</Text>
      <Text style={styles.text}>{day.split('-').reverse().join('.')} · {app.settings.city}</Text>
      <Text style={styles.muted}>Tagesplanung für ein frei gewähltes Datum. Ob dieser Tag zum Ramadan gehört, bestätige bitte bei deiner lokalen Gemeinschaft. Monatsbeginn und Monatsende sind hier nicht bestätigt.</Text>
    </Card>
    <Card>
      <Text style={styles.eyebrow}>DATUM AUSWÄHLEN</Text>
      <TextInput accessibilityLabel="Datum für Ramadan-Tagesplanung" placeholder="JJJJ-MM-TT"
        placeholderTextColor={colors.muted} value={input} onChangeText={setInput}
        autoCorrect={false} maxLength={10} style={styles.input} />
      <Button secondary label="Datum anzeigen" onPress={() => choose(input.trim())} />
      {error && <Text accessibilityRole="alert" style={styles.notice}>{error}</Text>}
      <View style={styles.wrap}>
        <Button secondary label="Vorheriger Tag" disabled={day === '2000-01-01'}
          onPress={() => choose(shiftRamadanDay(day, -1))} />
        <Button secondary label="Nächster Tag" disabled={day === '2099-12-31'}
          onPress={() => choose(shiftRamadanDay(day, 1))} />
        <Button secondary label="Heute" onPress={() => { setChosenDay(null); setInput(''); setError(null); }} />
      </View>
    </Card>
    <Card>
      <Text style={styles.eyebrow}>BERECHNETE ORIENTIERUNGSZEITEN</Text>
      <View style={[styles.row, { flexWrap: 'wrap' }]}><Text style={styles.text}>Fajr · Fastenbeginn</Text><Text style={styles.text}>{clockTime(plan.fastingStartAt)}</Text></View>
      <Text style={styles.muted}>Suhoor vor Fajr einplanen. Ein zusätzlicher Imsak-Abstand ist nicht hinterlegt.</Text>
      <View style={[styles.row, { flexWrap: 'wrap' }]}><Text style={styles.text}>Maghrib · Iftar</Text><Text style={styles.text}>{clockTime(plan.iftarAt)}</Text></View>
      <Text style={styles.muted}>Zeit zwischen Fajr und Maghrib: {Math.floor(plan.durationMinutes / 60)} Std. {plan.durationMinutes % 60} Min.</Text>
      <Text style={styles.muted}>Alle Zeiten in Europe/Zurich. {app.prayerMethod.label} · Fajr {app.prayerMethod.fajrAngle}° · Hochbreitenregel: Angle-Based.</Text>
      <Text style={styles.muted}>Ort und Methode folgen deinen Einstellungen. Technische Grundlage: der Gebetszeiten-Rechner dieser App nach NOAA und PrayTimes. Fachlicher Abgleich mit Schweizer Moscheekalendern und religiöse Freigabe stehen aus. Bitte gleiche die Zeiten lokal ab.</Text>
      <Button secondary label="Inhaltliche Quelle · Quran 2:187" onPress={() => { void openSource('https://quran.com/2/187'); }} />
      <Button secondary label="Berechnungsmethoden · PrayTimes" onPress={() => { void openSource('https://praytimes.org/docs/methods'); }} />
    </Card>
    <Card>
      <Text style={styles.muted}>Persönliche Ziele, Erinnerungen und ein bestätigter Monatskalender sind noch nicht umgesetzt. Die Datumsauswahl bleibt nur bis zum Verlassen dieses Moduls erhalten.</Text>
    </Card>
  </>;
}
