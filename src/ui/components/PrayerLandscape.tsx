import { StyleSheet, View } from 'react-native';
import { createThemedStyles } from '../theme';

// Decorative native shapes; contains no prayer data or text.
export function PrayerLandscape({ compact = false }: { compact?: boolean }) {
  const local = useLocalStyles();
  return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
    style={[local.scene, compact && local.sceneCompact]}>
    <View style={[local.canvas, compact && local.canvasCompact]}>
      <View style={local.arch} />
      <View style={local.moon}><View style={local.moonCutout} /></View>
      <View style={local.farHill} />
      <View style={local.dome} />
      <View style={local.building}><View style={local.door} /></View>
      <View style={local.minaret}><View style={local.cap} /><View style={local.balcony} /></View>
      <View style={local.nearHill} />
    </View>
  </View>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  scene: { position: 'absolute', right: 34, bottom: 0, width: 136, height: 174, overflow: 'hidden' },
  sceneCompact: { position: 'absolute', right: 34, bottom: 0, width: 112, height: 148 },
  // Massstab > 1, leicht nach unten verankert, damit Bogen und Mond unter der Oberkante bleiben.
  canvas: { width: 116, height: 174, transform: [{ translateY: 8 }, { scale: 1.25 }] },
  canvasCompact: { transform: [{ translateY: -8 }, { scale: 0.9 }] },
  arch: { position: 'absolute', top: 8, bottom: 0, left: 0, right: 0, backgroundColor: colors.illustrationBack, opacity: 0.3, borderTopLeftRadius: 65, borderTopRightRadius: 65 },
  moon: { position: 'absolute', top: 25, left: 16, width: 28, height: 28, borderRadius: 20, backgroundColor: colors.decoration, overflow: 'hidden' },
  moonCutout: { position: 'absolute', top: -5, left: 9, width: 25, height: 25, borderRadius: 18, backgroundColor: colors.hero },
  farHill: { position: 'absolute', bottom: -28, left: -32, width: 160, height: 90, borderRadius: 80, backgroundColor: colors.illustrationBack, transform: [{ rotate: '-18deg' }] },
  dome: { position: 'absolute', bottom: 49, right: 18, width: 51, height: 43, borderTopLeftRadius: 40, borderTopRightRadius: 40, backgroundColor: colors.illustrationFront },
  building: { position: 'absolute', bottom: 12, right: 18, width: 51, height: 44, backgroundColor: colors.illustrationFront, alignItems: 'center', justifyContent: 'flex-end' },
  door: { width: 12, height: 27, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: colors.decoration, opacity: 0.7 },
  minaret: { position: 'absolute', bottom: 27, right: 6, width: 9, height: 86, backgroundColor: colors.illustrationFront },
  cap: { position: 'absolute', top: -9, left: 0, width: 9, height: 14, borderTopLeftRadius: 8, borderTopRightRadius: 8, backgroundColor: colors.illustrationFront },
  balcony: { position: 'absolute', top: 16, left: -3, width: 15, height: 4, backgroundColor: colors.illustrationFront },
  nearHill: { position: 'absolute', bottom: -35, right: -60, width: 190, height: 64, borderRadius: 100, backgroundColor: colors.illustrationFront, transform: [{ rotate: '-13deg' }] },
}));
