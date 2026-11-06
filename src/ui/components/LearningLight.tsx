import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { LearningLightState } from '../../engines/gamification/learningLight';
import { LEARNING_LIGHT_LEVELS } from '../../features/gamification/learningLight';
import { Button } from './Button';
import { createThemedStyles, tokens, useTheme } from '../theme';

export function LearningLight({ state }: { state: LearningLightState }) {
  const { colors, styles } = useTheme();
  const collectionStyles = useCollectionStyles();
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [previewLevel, setPreviewLevel] = useState<number | null>(null);
  const preview = LEARNING_LIGHT_LEVELS.find((level) => level.level === previewLevel);
  const displayed = preview ?? state.current;
  const palette = displayed.palette;
  const remaining = state.next ? state.next.minimumXp - state.xp : 0;
  return <View style={{ gap: 16 }}>
    <View accessibilityLabel={`Lumi, ${preview ? 'Farbvorschau' : 'Lernlicht'} Level ${displayed.level}: ${displayed.name}`}
    style={styles.companionCard}>
    <View style={styles.lightStage} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.lightHalo, { backgroundColor: palette.glow }]} />
      <View style={[styles.lightHandle, { borderColor: palette.frame }]} />
      <View style={[styles.lightBody, { borderColor: palette.frame, backgroundColor: palette.trail }]}>
        <View style={[styles.lightCore, { backgroundColor: palette.core }]} />
      </View>
      <View style={[styles.lightBase, { backgroundColor: palette.frame }]} />
    </View>
    <View style={styles.companionCopy}>
      <Text style={styles.companionTitle}>{preview ? 'Vorschau' : 'Lumi'} · Level {displayed.level}</Text>
      <Text style={styles.muted}>{displayed.name}</Text>
      <Text style={styles.muted}>{preview ? `${displayed.unlock}. ${displayed.minimumXp <= state.xp ? 'Bereits freigeschaltet.' : `Freischaltung bei ${displayed.minimumXp} XP.`}` : state.next
        ? `Noch ${remaining} XP bis „${state.next.unlock}“.`
        : 'Alle Lichtfarben freigeschaltet.'}</Text>
      <View accessibilityRole="progressbar" accessibilityLabel="Fortschritt zum nächsten Lumi-Level"
        accessibilityValue={{ min: 0, max: 100, now: state.progressPercent }} style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${state.progressPercent}%`, backgroundColor: state.current.palette.glow }]} />
      </View>
      <Text style={styles.progressLabel}>{state.next
        ? `${state.xpIntoLevel} / ${state.xpForNextLevel} XP in diesem Level`
        : `${state.xp} XP · höchste kosmetische Stufe`}</Text>
    </View>
    </View>
    {preview && <Button secondary label="Zurück zu meinem Lumi" onPress={() => setPreviewLevel(null)} />}
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: collectionOpen }}
      onPress={() => { setCollectionOpen(!collectionOpen); setPreviewLevel(null); }}
      style={({ pressed }) => [collectionStyles.toggle, pressed && { opacity: 0.7 }]}>
      <Text style={styles.text}>Lichtfarben</Text>
      <Text style={styles.progressLabel}>{state.current.level} / {LEARNING_LIGHT_LEVELS.length} · {collectionOpen ? 'Schließen' : 'Ansehen'}</Text>
    </Pressable>
    {collectionOpen && <View style={{ gap: 12 }}>
      <Text style={styles.muted}>Tippe auf eine Farbe für die Vorschau.</Text>
      <View style={collectionStyles.grid}>
        {LEARNING_LIGHT_LEVELS.map((level) => {
          const unlocked = level.minimumXp <= state.xp;
          const selected = displayed.level === level.level;
          return <Pressable key={level.level} accessibilityRole="button"
            accessibilityLabel={`Level ${level.level}, ${level.name}, ${unlocked ? 'freigeschaltet' : `ab ${level.minimumXp} XP`}, Vorschau`}
            accessibilityState={{ selected }} onPress={() => setPreviewLevel(level.level)}
            style={({ pressed }) => [collectionStyles.tile, selected && { borderColor: level.palette.glow }, pressed && { opacity: 0.7 }]}>
            <View style={[collectionStyles.swatch, { backgroundColor: level.palette.trail, borderColor: level.palette.glow }]}>
              <View style={[collectionStyles.spark, { backgroundColor: level.palette.core }]} />
            </View>
            <Text style={collectionStyles.name}>Level {level.level}</Text>
            <Text style={collectionStyles.caption}>{level.name}</Text>
            <Text style={[collectionStyles.status, unlocked && { color: colors.accent }]}>
              {unlocked ? 'Freigeschaltet' : `${level.minimumXp} XP`}
            </Text>
          </Pressable>;
        })}
      </View>
      <Text style={styles.progressLabel}>Farben werden durch Lern-XP freigeschaltet. Die Vorschau verändert deinen Fortschritt nicht.</Text>
    </View>}
  </View>;
}

const useCollectionStyles = createThemedStyles((colors) => StyleSheet.create({
  toggle: { minHeight: 48, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8,
    borderTopWidth: 1, borderColor: colors.border, paddingTop: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexGrow: 1, flexBasis: '30%', minWidth: 100, alignItems: 'center', gap: 7, padding: 12,
    borderWidth: 1, borderColor: colors.border, borderRadius: tokens.radii.lg, backgroundColor: colors.background },
  swatch: { width: 38, height: 44, borderRadius: 16, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  spark: { width: 12, height: 24, borderRadius: 8 },
  name: { color: colors.text, fontSize: 14, fontWeight: '700' },
  caption: { color: colors.muted, fontSize: 12, lineHeight: 17, textAlign: 'center' },
  status: { color: colors.muted, fontSize: 11, lineHeight: 16 },
}));
