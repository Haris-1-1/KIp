import { StyleSheet, Text, View } from 'react-native';
import type { useCompanion } from '../../application/useCompanion';
import { companionForXp } from '../../engines/gamification/companion';
import { COMPANION_ITEMS } from '../../features/gamification/companion';
import { CompanionAvatar } from './CompanionAvatar';
import { Button } from './Button';
import { Card } from './Card';
import { ProgressMeter } from './QuizShared';
import { createThemedStyles, useTheme } from '../theme';

export function CompanionSummary({ companion, xp, onOpen }: {
  companion: ReturnType<typeof useCompanion>; xp: number; onOpen: () => void;
}) {
  const { styles } = useTheme();
  const local = useLocalStyles();
  const state = companionForXp(xp);
  const nextItem = COMPANION_ITEMS.find((item) => item.level > state.current.level);
  return <Card hero>
    <View style={local.row}>
      <CompanionAvatar appearance={companion.appearance} size={112} preview={!companion.ready} />
      <View style={local.copy}>
        <Text style={local.name}>{companion.ready ? companion.appearance.name : 'Dein Charakter'} <Text style={local.level}>· LVL {state.current.level}</Text></Text>
        <Text style={styles.muted}>{state.next
          ? `Noch ${state.next.minimumXp - xp} XP bis Level ${state.next.level}.`
          : 'Alle Level erreicht.'}</Text>
      </View>
    </View>
    {companion.error && <Text style={styles.notice}>Dein Look konnte nicht geladen oder gespeichert werden. Öffne deinen Charakter für einen erneuten Versuch.</Text>}
    <ProgressMeter current={state.next ? state.xpIntoLevel : 1} total={state.next ? state.xpForNextLevel : 1}
      label="Fortschritt zum nächsten Charakterlevel" />
    <View style={styles.row}>
      <Text style={styles.progressLabel}>{xp} XP gesammelt</Text>
      {nextItem && <Text style={styles.progressLabel}>Als Nächstes: {nextItem.name}</Text>}
    </View>
    <Button secondary compact label="Meinen Charakter gestalten" onPress={onOpen} />
  </Card>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, alignItems: 'center' },
  copy: { flex: 1, minWidth: 132, gap: 5 },
  name: { color: colors.text, fontSize: 23, lineHeight: 30, fontWeight: '700', letterSpacing: -0.5 },
  level: { color: colors.accent, fontSize: 13, fontWeight: '700', letterSpacing: 0.1 },
}));
