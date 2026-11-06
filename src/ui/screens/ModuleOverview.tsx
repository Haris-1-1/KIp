import { useState } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { MODULES } from '../../features/registry';
import type { ModuleId } from '../../features/registry';
import { Button } from '../components/Button';
import { usePressFeedback } from '../components/Motion';
import { DetailsDisclosure } from '../components/DetailsDisclosure';
import { createThemedStyles, tokens, useTheme } from '../theme';

const categories = ['ALLE', 'WISSEN', 'SCHWEIZ', 'ALLTAG', 'VERBINDUNG'] as const;

function ModuleTile({ item, compact, showSymbol, palette, onOpen }: {
  item: (typeof MODULES)[number];
  compact: boolean;
  showSymbol: boolean;
  palette: { accent: string; wash: string; border: string };
  onOpen: (id: ModuleId) => void;
}) {
  const { styles } = useTheme();
  const overview = useOverviewStyles();
  const [focused, setFocused] = useState(false);
  const { scale, onPressIn, onPressOut, resetPress } = usePressFeedback();
  const planned = item.status === 'Modul vorbereitet';
  return <Animated.View style={[overview.tile, compact && overview.mobileTile, { transform: [{ scale }] }]}>
    <Pressable accessibilityRole="button"
      accessibilityLabel={`${item.title}. ${item.summary}${planned ? ' Noch nicht verfügbar. Vorschau öffnen.' : ''}`}
      onPress={() => onOpen(item.id)} onPressIn={onPressIn} onPressOut={onPressOut}
      onFocus={() => setFocused(true)} onBlur={() => { setFocused(false); resetPress(); }}
      style={({ pressed }) => [overview.tileSurface, pressed && overview.pressed, focused && styles.focusRing]}>
      {showSymbol && <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={[overview.symbol, { backgroundColor: palette.wash }]}>
        <ModuleSymbol id={item.id} category={item.category} accent={palette.accent} />
      </View>}
      <View style={overview.copy}>
        <Text style={overview.name}>{item.title}</Text>
        <Text style={overview.summary}>{item.summary}</Text>
        {planned && <Text style={overview.statusPlanned}>Noch nicht verfügbar · Vorschau</Text>}
      </View>
      <View accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={overview.chevron} />
    </Pressable>
  </Animated.View>;
}

function ModuleSymbol({ id, category, accent }: { id: ModuleId; category: string; accent: string }) {
  const overview = useOverviewStyles();
  if (id === 'mosques') return <View style={overview.glyphFrame}>
    <View style={[overview.mosqueDome, { borderColor: accent }]} />
    <View style={[overview.mosqueBase, { backgroundColor: accent }]} />
    <View style={[overview.mosqueMinaret, { backgroundColor: accent }]} />
  </View>;
  if (id === 'ramadan') return <View style={overview.glyphFrame}>
    <View style={[overview.crescentOuter, { backgroundColor: accent }]} />
    <View style={overview.crescentCutout} />
  </View>;
  if (id === 'knowledge') return <View style={overview.glyphFrame}>
    <View style={[overview.bookmark, { borderColor: accent }]} />
  </View>;
  if (id === 'gamification') return <View style={overview.glyphFrame}>
    <View style={[overview.characterHead, { borderColor: accent }]} />
    <View style={[overview.characterBody, { borderColor: accent }]} />
  </View>;
  if (category === 'ALLTAG') return <View style={overview.glyphFrame}>
    <View style={[overview.glyphRing, { borderColor: accent }]}>
      <View style={[overview.glyphCore, { backgroundColor: accent }]} />
    </View>
  </View>;
  if (category === 'VERBINDUNG') return <View style={overview.glyphFrame}>
    <View style={[overview.glyphPerson, overview.glyphPersonLeft, { backgroundColor: accent }]} />
    <View style={[overview.glyphPerson, overview.glyphPersonRight, { backgroundColor: accent }]} />
    <View style={[overview.glyphBridge, { borderColor: accent }]} />
  </View>;
  return <View style={overview.glyphFrame}>
    <View style={[overview.glyphBookPage, overview.glyphBookLeft, { borderColor: accent }]} />
    <View style={[overview.glyphBookPage, overview.glyphBookRight, { borderColor: accent }]} />
    <View style={[overview.glyphBookSpine, { backgroundColor: accent }]} />
  </View>;
}

export function ModuleOverview({ onOpen }: { onOpen: (id: ModuleId) => void }) {
  const { colors, styles } = useTheme();
  const overview = useOverviewStyles();
  const categoryPalette: Record<string, { accent: string; wash: string; border: string }> = {
    WISSEN: { accent: colors.accent, wash: colors.successSurface, border: colors.heroBorder },
    SCHWEIZ: { accent: colors.gold, wash: colors.warningSurface, border: colors.warning },
    ALLTAG: { accent: colors.illustrationFront, wash: colors.surfaceSoft, border: colors.border },
    VERBINDUNG: { accent: colors.decoration, wash: colors.surfaceSoft, border: colors.border },
  };
  const defaultPalette = { accent: colors.accent, wash: colors.surface, border: colors.borderSoft };
  const [category, setCategory] = useState<(typeof categories)[number]>('ALLE');
  const { width, fontScale } = useWindowDimensions();
  const compact = width <= 720;
  const visible = MODULES.filter((item) => category === 'ALLE' || item.category === category);
  const available = visible.filter((item) => item.status !== 'Modul vorbereitet');
  const planned = visible.filter((item) => item.status === 'Modul vorbereitet');

  function tiles(items: typeof visible) {
    return <View style={overview.grid}>{items.map((item) => <ModuleTile key={item.id}
      item={item} compact={compact} showSymbol={fontScale < 1.5}
      palette={categoryPalette[item.category] ?? defaultPalette} onOpen={onOpen} />)}</View>;
  }

  const categoryButtons = categories.map((value) => <Button key={value} compact secondary selected={category === value}
    label={value === 'ALLE' ? 'Alle' : value === 'VERBINDUNG' ? 'Gemeinschaft' : value.charAt(0) + value.slice(1).toLocaleLowerCase('de-CH')}
    onPress={() => setCategory(value)} />);

  return <>
    <View style={overview.intro}>
      <Text accessibilityRole="header" style={styles.title}>Entdecken</Text>
    </View>
    {compact
      ? <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled
        accessibilityLabel="Modulkategorie auswählen" contentContainerStyle={overview.categoryRail}>
        {categoryButtons}
      </ScrollView>
      : <View style={styles.wrap}>{categoryButtons}</View>}
    {available.length > 0 && <>
      {tiles(available)}
    </>}
    {planned.length > 0 && <DetailsDisclosure title="Noch in Planung">
      {tiles(planned)}
    </DetailsDisclosure>}
  </>;
}

const useOverviewStyles = createThemedStyles((colors) => StyleSheet.create({
  intro: { gap: 9, paddingTop: 8, paddingBottom: 5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { flexBasis: 280, flexGrow: 1, maxWidth: '100%', minWidth: 0 },
  mobileTile: { flexBasis: '100%', flexGrow: 0, width: '100%' },
  categoryRail: { gap: 8, paddingRight: 24 },
  tileSurface: { flex: 1, minHeight: 104, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSoft, borderRadius: tokens.radii.lg, padding: 16, gap: 14 },
  pressed: { backgroundColor: colors.surfaceSoft },
  symbol: { width: 44, height: 44, flexShrink: 0, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  glyphFrame: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center' },
  mosqueDome: { position: 'absolute', top: 4, width: 18, height: 12, borderWidth: 2, borderBottomWidth: 0,
    borderTopLeftRadius: 10, borderTopRightRadius: 10 },
  mosqueBase: { position: 'absolute', bottom: 4, width: 21, height: 9, borderTopLeftRadius: 2, borderTopRightRadius: 2 },
  mosqueMinaret: { position: 'absolute', right: 1, top: 4, width: 3, height: 19, borderRadius: 2 },
  crescentOuter: { width: 22, height: 22, borderRadius: 11 },
  crescentCutout: { position: 'absolute', width: 18, height: 18, top: 1, right: 0, borderRadius: 9,
    backgroundColor: colors.surfaceSoft },
  bookmark: { width: 16, height: 22, borderWidth: 2, borderBottomLeftRadius: 5, borderBottomRightRadius: 5,
    transform: [{ rotate: '0deg' }] },
  characterHead: { position: 'absolute', top: 2, width: 11, height: 11, borderRadius: 6, borderWidth: 2 },
  characterBody: { position: 'absolute', bottom: 1, width: 21, height: 12, borderWidth: 2, borderBottomWidth: 0,
    borderTopLeftRadius: 11, borderTopRightRadius: 11 },
  glyphRing: { width: 21, height: 21, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  glyphCore: { width: 6, height: 6, borderRadius: 3 },
  glyphPerson: { position: 'absolute', top: 4, width: 8, height: 8, borderRadius: 4 },
  glyphPersonLeft: { left: 5 },
  glyphPersonRight: { right: 5 },
  glyphBridge: { position: 'absolute', bottom: 3, width: 24, height: 11, borderWidth: 2, borderBottomWidth: 0, borderTopLeftRadius: 13, borderTopRightRadius: 13 },
  glyphBookPage: { position: 'absolute', top: 4, width: 12, height: 19, borderWidth: 1.8, borderRadius: 3 },
  glyphBookLeft: { left: 2, borderTopRightRadius: 0, borderBottomRightRadius: 0 },
  glyphBookRight: { right: 2, borderTopLeftRadius: 0, borderBottomLeftRadius: 0 },
  glyphBookSpine: { position: 'absolute', top: 5, bottom: 5, width: 1.5 },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  name: { color: colors.text, fontSize: 18, lineHeight: 25, fontWeight: '600', letterSpacing: -0.3 },
  summary: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  chevron: { width: 7, height: 7, flexShrink: 0, borderTopWidth: 1.5, borderRightWidth: 1.5, borderColor: colors.muted, transform: [{ rotate: '45deg' }], marginRight: 3 },
  statusPlanned: { color: colors.muted, fontSize: 12, lineHeight: 18 },
}));
