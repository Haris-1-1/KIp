import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { companionForXp, newlyUnlockedItems } from '../../engines/gamification/companion';
import { Button } from './Button';
import { MotionView } from './Motion';
import { createThemedStyles, tokens, useTheme } from '../theme';

interface Celebration { level: number; previousXp: number; xp: number }

/** Ein geladener Altstand ist kein neuer Aufstieg. Nur bestätigte XP-Änderungen feiern. */
export function LevelUpNotice({ xp, ready, defer = false, onOpenCharacter }: {
  xp: number; ready: boolean; defer?: boolean; onOpenCharacter: () => void;
}) {
  const { styles } = useTheme();
  const local = useLocalStyles();
  const previous = useRef<number | null>(null);
  const [celebration, setCelebration] = useState<Celebration | null>(null);
  useEffect(() => {
    if (!ready) { previous.current = null; setCelebration(null); return; }
    const before = previous.current;
    previous.current = xp;
    if (before === null || xp === before) return;
    if (xp < before) { setCelebration(null); return; }
    const current = companionForXp(xp).current;
    if (current.level <= companionForXp(before).current.level) return;
    setCelebration((prior) => ({
      level: current.level, previousXp: prior ? Math.min(prior.previousXp, before) : before, xp,
    }));
  }, [xp, ready]);

  if (!celebration || !ready || defer) return null;
  const unlocked = newlyUnlockedItems(celebration.previousXp, celebration.xp);
  return <MotionView resetKey={String(celebration.level)} style={local.surface}>
    <View style={local.heading}>
      <View style={local.levelBadge} accessible={false}><Text style={local.level}>{celebration.level}</Text></View>
      <View style={local.copy} accessibilityLiveRegion="polite">
        <Text style={local.title}>Level {celebration.level} erreicht</Text>
        {unlocked.length > 0 && <Text style={styles.text}>Neu: {unlocked.map((item) => item.name).join(', ')}.</Text>}
      </View>
    </View>
    <View style={styles.wrap}>
      <Button compact label="Neue Looks ansehen" onPress={() => { onOpenCharacter(); setCelebration(null); }} />
      <Button compact secondary label="Schliessen" onPress={() => setCelebration(null)} />
    </View>
  </MotionView>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  surface: { borderRadius: tokens.radii.xl, borderWidth: 1, borderColor: colors.heroBorder, backgroundColor: colors.hero, padding: 18, gap: 15 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  levelBadge: { width: 54, height: 60, borderRadius: 19, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-6deg' }] },
  level: { color: colors.accentInk, fontSize: 26, fontWeight: '800', fontVariant: ['tabular-nums'] },
  title: { ...tokens.typography.display, color: colors.text, fontSize: 25, lineHeight: 31, letterSpacing: -0.6 },
}));
