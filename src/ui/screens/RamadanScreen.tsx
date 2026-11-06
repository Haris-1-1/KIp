import { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { UmmahApp } from '../../application/useUmmahApp';
import type { RamadanGoalsApp } from '../../application/useRamadanGoals';
import { swissDay } from '../../core/swissCalendar';
import { createRamadanDayPlan, shiftRamadanDay } from '../../engines/ramadan/dayPlan';
import { getRamadanDayGoals, RAMADAN_GOAL_CATALOG } from '../../engines/ramadan/goals';
import type { RamadanGoalPresetId } from '../../features/ramadan/goalsTypes';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { DetailsDisclosure } from '../components/DetailsDisclosure';
import { clockTime } from '../format';
import { createThemedStyles, tokens, useTheme } from '../theme';

export function RamadanScreen({ app, goals, openSource }: {
  app: UmmahApp;
  goals: RamadanGoalsApp;
  openSource: (url: string) => Promise<void>;
}) {
  const { colors, styles } = useTheme();
  const local = useLocalStyles();
  const [chosenDay, setChosenDay] = useState<string | null>(null);
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [customGoal, setCustomGoal] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const day = chosenDay ?? swissDay(app.now);
  const plan = createRamadanDayPlan(day, app.settings.city, app.settings.prayerCalculationMethodId);
  const dayGoals = getRamadanDayGoals(goals.state, day) ?? { localDate: day, goals: [] };
  const presetIds = dayGoals.goals
    .filter((goal) => goal.kind === 'preset')
    .map((goal) => goal.presetId);
  const savedCustomGoal = dayGoals.goals.find((goal) => goal.kind === 'custom');

  useEffect(() => {
    setCustomGoal(savedCustomGoal?.kind === 'custom' ? savedCustomGoal.text : '');
    setConfirmClear(false);
  }, [day, savedCustomGoal?.kind === 'custom' ? savedCustomGoal.text : '']);

  function choose(value: string) {
    try {
      createRamadanDayPlan(value, app.settings.city, app.settings.prayerCalculationMethodId);
      setChosenDay(value); setInput(value); setError(null);
    } catch {
      setError('Bitte ein gültiges Datum von 2000 bis 2099 im Format JJJJ-MM-TT eingeben.');
    }
  }

  function togglePreset(presetId: RamadanGoalPresetId) {
    const next = presetIds.includes(presetId)
      ? presetIds.filter((id) => id !== presetId)
      : [...presetIds, presetId];
    goals.setDay(day, next, savedCustomGoal?.kind === 'custom' ? savedCustomGoal.text : undefined);
  }

  return <>
    <Card hero>
      <Text style={local.day}>{day.split('-').reverse().join('.')}</Text>
      <Text style={styles.muted}>{app.settings.city} · Ramadan-Zugehörigkeit bitte lokal bestätigen.</Text>
    </Card>
    <Card>
      <Text style={styles.text}>Anderen Tag ansehen</Text>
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
      <View style={local.timeGrid}>
        <View style={local.timeItem}>
          <Text style={styles.muted}>Fastenbeginn · Fajr</Text>
          <Text style={local.time}>{clockTime(plan.fastingStartAt)}</Text>
        </View>
        <View style={local.timeItem}>
          <Text style={styles.muted}>Iftar · Maghrib</Text>
          <Text style={local.time}>{clockTime(plan.iftarAt)}</Text>
        </View>
      </View>
      <Text style={styles.muted}>{Math.floor(plan.durationMinutes / 60)} Std. {plan.durationMinutes % 60} Min. · Europe/Zurich</Text>
      <Text style={styles.notice}>Berechnet, lokal abgleichen · religiöse Prüfung ausstehend.</Text>
      <DetailsDisclosure title="Berechnung und Quellen">
        <View style={local.details}>
        <Text style={styles.muted}>Suhoor endet vor Fajr; ein zusätzlicher Imsak-Abstand ist nicht hinterlegt.</Text>
        <Text style={styles.muted}>{app.prayerMethod.label} · Fajr {app.prayerMethod.fajrAngle}° · Hochbreitenregel: Angle-Based. Grundlage: app-eigener Rechner nach NOAA und PrayTimes. Der Abgleich mit Schweizer Moscheekalendern steht aus.</Text>
        <Button compact secondary label="Quran 2:187" onPress={() => { void openSource('https://quran.com/2/187'); }} />
        <Button compact secondary label="PrayTimes-Methode" onPress={() => { void openSource('https://praytimes.org/docs/methods'); }} />
        </View>
      </DetailsDisclosure>
    </Card>
    <Card>
      <Text accessibilityRole="header" style={styles.text}>Was hast du dir vorgenommen?</Text>
      <Text style={styles.muted}>Nur für dich, ohne Punkte oder Bewertung.</Text>
      {!goals.ready ? <>
        <Text accessibilityRole={goals.error ? 'alert' : undefined} style={styles.notice}>
          {goals.error ?? 'Lokale Tagesziele werden geladen …'}
        </Text>
        {goals.error && <Button secondary label="Tagesziele erneut laden" disabled={goals.loading}
          onPress={() => { void goals.retryLoad(); }} />}
      </> : <>
        <View style={styles.wrap}>{RAMADAN_GOAL_CATALOG.map((preset) => <Button key={preset.id}
          secondary selected={presetIds.includes(preset.id)} disabled={goals.saving}
          label={preset.label} onPress={() => togglePreset(preset.id)} />)}</View>
        <TextInput accessibilityLabel="Eigenes Tagesziel" placeholder="Eigenes Ziel (optional)"
          placeholderTextColor={colors.muted} value={customGoal} onChangeText={setCustomGoal}
          editable={!goals.saving} autoCorrect maxLength={80} style={styles.input} />
        <Button secondary disabled={goals.saving || customGoal.trim().length === 0}
          label={savedCustomGoal ? 'Eigenes Ziel aktualisieren' : 'Eigenes Ziel hinzufügen'}
          onPress={() => goals.setDay(day, presetIds, customGoal.trim())} />
        {savedCustomGoal && <Button secondary disabled={goals.saving} label="Eigenes Ziel entfernen"
          onPress={() => goals.setDay(day, presetIds)} />}
        {dayGoals.goals.length === 0
          ? <Text style={styles.muted}>Noch keine Ziele ausgewählt.</Text>
          : dayGoals.goals.map((goal) => {
            const label = goal.kind === 'preset'
              ? RAMADAN_GOAL_CATALOG.find((preset) => preset.id === goal.presetId)?.label ?? goal.presetId
              : goal.text;
            return <View key={goal.kind === 'preset' ? goal.presetId : 'custom'} style={styles.row}>
              <Text style={styles.text}>{goal.completed ? '✓ ' : ''}{label}</Text>
              <Button secondary selected={goal.completed} disabled={goals.saving}
                label={goal.completed ? 'Als offen markieren' : 'Als erledigt markieren'}
                onPress={() => goals.toggle(day, goal.kind === 'preset' ? goal.presetId : 'custom')} />
            </View>;
          })}
        {goals.error && <Text accessibilityRole="alert" style={styles.notice}>{goals.error}</Text>}
        {!confirmClear
          ? <Button secondary disabled={goals.saving || goals.state.days.length === 0}
            label="Alle lokalen Tagesziele löschen" onPress={() => setConfirmClear(true)} />
          : <View style={{ gap: 8 }}>
            <Text style={styles.notice}>Wirklich alle lokal gespeicherten Tagesziele löschen?</Text>
            <View style={styles.wrap}>
              <Button secondary disabled={goals.saving} label="Löschen bestätigen" onPress={() => { void goals.clear(); setConfirmClear(false); }} />
              <Button secondary disabled={goals.saving} label="Abbrechen" onPress={() => setConfirmClear(false)} />
            </View>
          </View>}
      </>}
      <DetailsDisclosure title="Was wird gespeichert?">
        <Text style={styles.muted}>Lokal: Zielstatus für höchstens 30 Tage. Keine Uhrzeiten, kein Konto, keine Cloud und keine Analytics. Die Datumsauswahl verfällt beim Verlassen.</Text>
      </DetailsDisclosure>
    </Card>
  </>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  day: { ...tokens.typography.display, color: colors.text, fontSize: 30, lineHeight: 38, letterSpacing: -0.6 },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.sm },
  timeItem: { flex: 1, minWidth: 140, backgroundColor: colors.surfaceSoft, borderRadius: tokens.radii.md,
    padding: tokens.spacing.md, gap: 4 },
  time: { ...tokens.typography.display, color: colors.text, fontSize: 32, lineHeight: 39,
    fontVariant: ['tabular-nums'] },
  details: { gap: tokens.spacing.sm, paddingTop: 2 },
}));
