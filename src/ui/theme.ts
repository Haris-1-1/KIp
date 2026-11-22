import { createContext, useContext, useMemo } from 'react';
import { StyleSheet } from 'react-native';
import type { ThemePreference } from '../data/themePreferenceRepository';
import { responsiveTypography, type ResponsiveLayout } from './layout';
import { colorsForMode, tokens, type ThemeColors, type ThemeMode } from './themeTokens';

export { tokens } from './themeTokens';
export type { ThemeColors, ThemeMode } from './themeTokens';
export type { ThemePreference } from '../data/themePreferenceRepository';

export type ThemeStyles = ReturnType<typeof createSharedStyles>;

export interface ThemeContextValue {
  colors: ThemeColors;
  styles: ThemeStyles;
  mode: ThemeMode;
  preference: ThemePreference;
  setPreference(preference: ThemePreference): Promise<void>;
  error: string | null;
  layout: ResponsiveLayout;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function makeTheme(
  mode: ThemeMode,
  preference: ThemePreference,
  setPreference: ThemeContextValue['setPreference'],
  error: string | null,
  layout: ResponsiveLayout,
): ThemeContextValue {
  const themeColors = colorsForMode(mode);
  return {
    colors: themeColors,
    styles: createSharedStyles(themeColors, layout),
    mode,
    preference,
    setPreference,
    error,
    layout,
  };
}

export function useTheme(): ThemeContextValue {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme muss innerhalb von ThemeProvider verwendet werden.');
  return theme;
}

export function createThemedStyles<Styles>(factory: (colors: ThemeColors) => Styles): () => Styles {
  return function useThemedStyles() {
    const { colors: themeColors } = useTheme();
    return useMemo(() => factory(themeColors), [themeColors]);
  };
}

function createSharedStyles(themeColors: ThemeColors, layout: ResponsiveLayout) {
  const typography = responsiveTypography(layout.compact);
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: themeColors.background },
    shell: { flex: 1 },
    content: {
      width: '100%', maxWidth: tokens.layout.maxWidth, alignSelf: 'center',
      paddingHorizontal: layout.gutter, paddingTop: layout.compact ? 8 : 20,
      paddingBottom: layout.compact ? 28 : 40, gap: layout.compact ? 10 : 14,
    },
    header: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      flexWrap: 'nowrap', gap: layout.compact ? 8 : 12, paddingTop: 0,
      paddingBottom: layout.compact ? 4 : 18,
    },
    brandGroup: { flexDirection: 'row', alignItems: 'center', gap: 12, flexShrink: 0 },
    brandMark: {
      width: 44, height: 44, flexShrink: 0, borderRadius: 14, alignItems: 'center',
      justifyContent: 'center', backgroundColor: themeColors.accent,
      borderWidth: StyleSheet.hairlineWidth, borderColor: themeColors.accentStrong,
    },
    brandMonogram: { color: themeColors.accentInk, fontSize: layout.compact ? 21 : 23,
      lineHeight: layout.compact ? 26 : 28, fontWeight: '700', letterSpacing: -0.5 },
    brandCopy: { gap: 1, flexShrink: 1 },
    brand: { color: themeColors.text, fontSize: layout.compact ? 23 : 27,
      lineHeight: layout.compact ? 28 : 32, fontWeight: '700', letterSpacing: -1 },
    eyebrow: { color: themeColors.muted, fontSize: 12, lineHeight: 18, fontWeight: '700', letterSpacing: 0.35 },
    title: { color: themeColors.text, ...typography.display, letterSpacing: -1.2 },
    text: { color: themeColors.text, ...typography.body },
    muted: { color: themeColors.muted, ...typography.bodySmall },
    badge: {
      color: themeColors.accent, backgroundColor: themeColors.surfaceSoft,
      borderRadius: tokens.radii.pill, paddingHorizontal: 12, paddingVertical: 6,
      fontSize: 11, lineHeight: 15, fontWeight: '700', letterSpacing: 0.55, overflow: 'hidden',
    },
    prototypeBadge: {
      color: themeColors.muted, backgroundColor: themeColors.backgroundElevated,
      borderWidth: StyleSheet.hairlineWidth, borderColor: themeColors.borderSoft, fontSize: 9,
    },
    card: {
      backgroundColor: themeColors.surface, borderWidth: StyleSheet.hairlineWidth,
      borderColor: themeColors.borderSoft, borderRadius: 18,
      padding: layout.compact ? 15 : 18, gap: layout.compact ? 11 : 13, overflow: 'hidden',
      shadowColor: themeColors.shadow, shadowOffset: tokens.shadow.card.offset,
      shadowOpacity: tokens.shadow.card.opacity, shadowRadius: tokens.shadow.card.radius,
      elevation: tokens.shadow.card.elevation,
    },
    hero: { backgroundColor: themeColors.hero, borderWidth: 0,
      borderRadius: 0, padding: layout.compact ? tokens.spacing.md : tokens.spacing.lg },
    heroShadow: {
      shadowColor: themeColors.shadow, shadowOffset: tokens.shadow.hero.offset,
      shadowOpacity: tokens.shadow.hero.opacity, shadowRadius: tokens.shadow.hero.radius,
      elevation: tokens.shadow.hero.elevation,
    },
    heroTitle: { color: themeColors.text, ...tokens.typography.scale.display, letterSpacing: -1, ...tokens.typography.display },
    timer: { color: themeColors.accent, fontSize: 34, lineHeight: 40, fontVariant: ['tabular-nums'], ...tokens.typography.display },
    row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: tokens.spacing.sm },
    wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.spacing.xs },
    divider: { height: StyleSheet.hairlineWidth, backgroundColor: themeColors.border },
    button: {
      minHeight: 54, maxWidth: '100%', backgroundColor: themeColors.accent,
      paddingVertical: 13, paddingHorizontal: 20, borderRadius: 14,
      borderWidth: 1, borderColor: themeColors.accentStrong,
      alignItems: 'center', justifyContent: 'center',
    },
    buttonPressed: { backgroundColor: themeColors.pressed, opacity: 0.92 },
    buttonText: { color: themeColors.accentInk, fontSize: 17, lineHeight: 23, fontWeight: '700', textAlign: 'center', flexShrink: 1, letterSpacing: -0.15 },
    compactButton: { minHeight: 44, paddingVertical: 8, paddingHorizontal: 15, borderRadius: tokens.radii.pill },
    compactButtonText: { fontSize: 15, lineHeight: 20 },
    secondaryButton: { backgroundColor: themeColors.surface, borderWidth: 1, borderColor: themeColors.border },
    secondaryButtonPressed: { backgroundColor: themeColors.raised, opacity: 0.9 },
    secondaryText: { color: themeColors.text },
    selected: { borderColor: themeColors.accent, backgroundColor: themeColors.raised },
    selectedText: { color: themeColors.accentStrong, fontWeight: '700' },
    disabled: { opacity: 0.42 },
    focusRing: { outlineWidth: 2, outlineColor: themeColors.focusRing, outlineOffset: 3 },
    input: {
      minHeight: 52, backgroundColor: themeColors.surface, borderWidth: 1,
      borderColor: themeColors.border, borderRadius: tokens.radii.md,
      paddingHorizontal: 14, paddingVertical: 12, color: themeColors.text, fontSize: 16,
    },
    tabsFrame: {
      width: '100%', backgroundColor: themeColors.background,
      borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: themeColors.border,
      paddingHorizontal: 8, paddingTop: layout.compact ? 7 : 9,
      shadowColor: themeColors.shadow, shadowOffset: { width: 0, height: -5 },
      shadowOpacity: 0.075, shadowRadius: 18, elevation: 8,
    },
    tabs: { flexDirection: 'row', gap: 3, width: '100%', maxWidth: 680, alignSelf: 'center' },
    tab: { flex: 1, minWidth: 0, minHeight: 68, paddingHorizontal: 2,
      paddingTop: layout.compact ? 4 : 5, paddingBottom: layout.compact ? 3 : 4,
      borderRadius: 14, alignItems: 'center', justifyContent: 'center',
      gap: layout.compact ? 3 : 5 },
    tabPressed: { opacity: 0.66 },
    tabActive: { backgroundColor: 'transparent' },
    tabIndicator: { position: 'absolute', top: 0, width: 22, height: 3, borderRadius: 3, backgroundColor: themeColors.accent },
    tabText: { width: '100%', flexShrink: 1, color: themeColors.muted,
      fontSize: layout.compact ? 11 : 14, lineHeight: layout.compact ? 14 : 18,
      fontWeight: '500', textAlign: 'center' },
    tabActiveText: { color: themeColors.accent, fontWeight: '700' },
    tabIcon: { width: 25, height: 25, alignItems: 'center', justifyContent: 'center' },
    iconGrid: { width: 22, height: 22, flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
    iconGridCell: { width: 9, height: 9, borderWidth: 1.5, borderColor: themeColors.muted, borderRadius: 2.5 },
    iconGridCellActive: { borderColor: themeColors.accent, backgroundColor: themeColors.illustrationBack },
    iconRing: { width: 23, height: 23, borderRadius: 12, borderWidth: 1.7, borderColor: themeColors.muted, alignItems: 'center', justifyContent: 'center' },
    iconRingActive: { borderColor: themeColors.accent },
    iconDot: { width: 5, height: 5, borderRadius: 3, backgroundColor: themeColors.muted },
    iconDotActive: { backgroundColor: themeColors.accent },
    iconStack: { width: 23, height: 20, justifyContent: 'space-between', paddingVertical: 1 },
    iconLine: { height: 2, borderRadius: 2, backgroundColor: themeColors.muted },
    iconLineShort: { width: 12 },
    iconLineActive: { backgroundColor: themeColors.accent },
    iconSliders: { width: 24, height: 20, justifyContent: 'space-around' },
    iconSliderLine: { height: 1.5, borderRadius: 2, backgroundColor: themeColors.muted },
    iconSliderLineActive: { backgroundColor: themeColors.accent },
    iconSliderKnobLeft: { position: 'absolute', left: 3, top: -2, width: 5, height: 5, borderRadius: 3, backgroundColor: themeColors.backgroundElevated, borderWidth: 1, borderColor: themeColors.muted },
    iconSliderKnobRight: { position: 'absolute', right: 3, top: -2, width: 5, height: 5, borderRadius: 3, backgroundColor: themeColors.backgroundElevated, borderWidth: 1, borderColor: themeColors.muted },
    iconSliderKnobActive: { borderColor: themeColors.accent },
    notice: { color: themeColors.warning, fontSize: 14, lineHeight: 21 },
    footerNote: { color: themeColors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', paddingVertical: 4 },
    companionCard: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 18, paddingVertical: 4 },
    companionCopy: { flex: 1, minWidth: 150, gap: 8 },
    companionTitle: { color: themeColors.text, fontSize: 21, lineHeight: 27, fontWeight: '700', letterSpacing: -0.4 },
    lightStage: { width: 104, height: 122, alignItems: 'center', justifyContent: 'center' },
    lightHalo: { position: 'absolute', width: 92, height: 92, borderRadius: 46, opacity: 0.16 },
    lightHandle: { width: 46, height: 38, borderWidth: 4, borderBottomWidth: 0, borderTopLeftRadius: 24, borderTopRightRadius: 24, marginBottom: -12 },
    lightBody: { width: 64, height: 72, borderWidth: 4, borderRadius: 24, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '2deg' }] },
    lightCore: { width: 30, height: 42, borderRadius: 18, opacity: 0.95 },
    lightBase: { width: 48, height: 7, borderRadius: 4, marginTop: -2 },
    progressTrack: { width: '100%', height: 9, borderRadius: 6, overflow: 'hidden', backgroundColor: themeColors.backgroundElevated },
    progressFill: { height: '100%', borderRadius: 6, backgroundColor: themeColors.accent },
    progressLabel: { color: themeColors.muted, fontSize: 12, fontVariant: ['tabular-nums'] },
    quizHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
    quizCount: { color: themeColors.accent, fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
    feedbackGood: { borderLeftWidth: 3, borderLeftColor: themeColors.accent, backgroundColor: themeColors.successSurface, padding: 14, borderRadius: tokens.radii.md },
    feedbackTry: { borderLeftWidth: 3, borderLeftColor: themeColors.warning, backgroundColor: themeColors.warningSurface, padding: 14, borderRadius: tokens.radii.md },
    sectionHeading: { color: themeColors.text, fontSize: 17, lineHeight: 23, fontWeight: '700', letterSpacing: -0.3 },
  });
}
