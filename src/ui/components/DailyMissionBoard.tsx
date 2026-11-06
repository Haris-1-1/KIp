import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { dailyMissions } from '../../engines/gamification/dailyMissions';
import { createThemedStyles, tokens, useTheme } from '../theme';
import { Button } from './Button';
import { Card } from './Card';
import { ProgressMeter } from './QuizShared';

interface Props {
  state: ReturnType<typeof dailyMissions>;
  onLearn?: () => void;
  disabled?: boolean;
  collapsible?: boolean;
}

export function DailyMissionBoard({ state, onLearn, disabled = false, collapsible = false }: Props) {
  const { styles } = useTheme();
  const local = useLocalStyles();
  const [expanded, setExpanded] = useState(false);
  const [focused, setFocused] = useState(false);
  const showDetails = !collapsible || expanded;
  if (state.totalCount === 0) return null;
  const dateLabel = state.day.split('-').reverse().join('.');
  return <Card>
    <View style={local.heading}>
      <View style={local.copy}>
        <Text style={local.title}>Tagesziele</Text>
        <Text style={styles.progressLabel}>{dateLabel}</Text>
      </View>
      <View style={[local.counter, state.allComplete && local.counterDone]}>
        <Text style={local.counterText}>{state.completedCount} / {state.totalCount}</Text>
        <Text style={local.counterLabel}>geschafft</Text>
      </View>
    </View>
    {collapsible && <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
      onPress={() => setExpanded((value) => !value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={({ pressed }) => [local.toggle, focused && local.focused, pressed && { opacity: 0.7 }]}>
      <Text style={local.toggleText}>{expanded ? 'Tagesziele ausblenden' : 'Tagesziele anzeigen'}</Text>
    </Pressable>}
    {showDetails && <View style={local.missions}>
      {state.missions.map((mission, index) => <View key={mission.id}
        style={[local.mission, mission.complete && local.missionDone]}>
        <View style={local.missionHeading}>
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
            style={[local.marker, mission.complete && local.markerDone]}>
            <Text style={local.markerText}>{mission.complete ? '✓' : index + 1}</Text>
          </View>
          <View style={local.copy}>
            <Text style={local.missionTitle}>{mission.title}</Text>
            <Text style={styles.progressLabel}>{mission.complete ? 'Geschafft' : `${mission.current} / ${mission.target}`} · {mission.description}</Text>
          </View>
        </View>
        <ProgressMeter current={mission.current} total={mission.target} label={mission.title} />
      </View>)}
    </View>}
    {(showDetails || state.allComplete) && <Text style={styles.muted}>{state.allComplete
      ? 'Alle Tagesziele geschafft.'
      : 'Die erste Antwort auf eine Frage zählt für heute.'}</Text>}
    {showDetails && <Text style={styles.progressLabel}>Richtige Erstantworten bringen XP. Tagesziele geben keine Bonus-XP und wechseln um Mitternacht.</Text>}
    {!state.allComplete && (onLearn
      ? <Button label={state.answeredCount ? 'Weiterlernen' : 'Lernen starten'} disabled={disabled} onPress={onLearn} />
      : <Text style={styles.progressLabel}>Weiter geht es mit der Challenge oder einem Lernpfad.</Text>)}
  </Card>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  heading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 12 },
  copy: { flex: 1, minWidth: 120, gap: 4 },
  title: { fontSize: 21, lineHeight: 28, fontWeight: '700', color: colors.text },
  counter: { minWidth: 74, padding: 10, alignItems: 'center', borderRadius: tokens.radii.lg, backgroundColor: colors.backgroundElevated },
  counterDone: { backgroundColor: colors.successSurface },
  counterText: { fontSize: 21, fontWeight: '800', color: colors.accentStrong },
  counterLabel: { fontSize: 11, lineHeight: 16, color: colors.muted },
  missions: { gap: 10 },
  mission: { gap: 10, padding: 13, borderRadius: 17, backgroundColor: colors.backgroundElevated, borderWidth: 1, borderColor: colors.borderSoft },
  missionDone: { borderColor: colors.heroBorder, backgroundColor: colors.successSurface },
  missionHeading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  marker: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.raised },
  markerDone: { backgroundColor: colors.illustrationBack },
  markerText: { fontSize: 15, fontWeight: '700', color: colors.accentStrong },
  missionTitle: { fontSize: 15, lineHeight: 21, fontWeight: '700', color: colors.text },
  toggle: { minHeight: 44, padding: 11, justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.backgroundElevated },
  toggleText: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: colors.accentStrong },
  focused: { borderColor: colors.focusRing, borderWidth: 2 },
}));
