export const tokens = {
  spacing: {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  radii: {
    sm: 8,
    md: 14,
    lg: 22,
    xl: 28,
    pill: 999,
  },
  sizing: {
    minTouchTarget: 44,
  },
  layout: {
    maxWidth: 680,
    gutter: 20,
    compactGutter: 12,
  },
  typography: {
    display: {
      fontFamily: 'SourceSerif4',
      fontWeight: '400' as const,
    },
    body: {
      // Omitting a family is the cross-platform React Native contract for the
      // platform's native system font.
      fontFamily: undefined as string | undefined,
      fontWeight: '400' as const,
    },
    scale: {
      caption: { fontSize: 12, lineHeight: 17 },
      label: { fontSize: 13, lineHeight: 18 },
      bodySmall: { fontSize: 16, lineHeight: 23 },
      body: { fontSize: 17, lineHeight: 24 },
      subtitle: { fontSize: 20, lineHeight: 26 },
      title: { fontSize: 32, lineHeight: 38 },
      display: { fontSize: 42, lineHeight: 48 },
      hero: { fontSize: 56, lineHeight: 62 },
    },
    compactScale: {
      bodySmall: { fontSize: 15, lineHeight: 21 },
      body: { fontSize: 16, lineHeight: 22 },
      subtitle: { fontSize: 18, lineHeight: 23 },
      title: { fontSize: 28, lineHeight: 34 },
      display: { fontSize: 26, lineHeight: 31 },
      hero: { fontSize: 42, lineHeight: 48 },
    },
    weight: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
    },
  },
  shadow: {
    card: {
      offset: { width: 0, height: 7 },
      opacity: 0.055,
      radius: 18,
      elevation: 1,
    },
    hero: {
      offset: { width: 0, height: 10 },
      opacity: 0.09,
      radius: 24,
      elevation: 3,
    },
  },
} as const;

export const lightColors = {
  background: '#F7F0E6',
  backgroundElevated: '#EFE3CF',
  surface: '#FCF8F1',
  surfaceSoft: '#EBF0E0',
  raised: '#DDE9DB',
  text: '#082F28',
  muted: '#62635F',
  accent: '#087347',
  accentStrong: '#075C3A',
  accentInk: '#FFFFFF',
  gold: '#B39960',
  border: '#B9CCB9',
  borderSoft: '#DDE4DA',
  warning: '#76500B',
  pressed: '#0B3A28',
  hero: '#EAF0DF',
  heroBorder: '#C3CDB4',
  successSurface: '#E0ECE3',
  warningSurface: '#F7EACF',
  danger: '#9B3036',
  dangerSurface: '#F7E0E0',
  focusRing: '#2F7057',
  shadow: '#242925',
  decoration: '#B9934E',
  illustrationBack: '#C9DCC7',
  illustrationFront: '#07633D',
} as const;

export const darkColors = {
  background: '#09130F',
  backgroundElevated: '#101C17',
  surface: '#14231C',
  surfaceSoft: '#1B2D24',
  raised: '#263A30',
  text: '#F4F3EA',
  muted: '#BAC3BC',
  accent: '#8DE9BA',
  accentStrong: '#B3F3D3',
  accentInk: '#09130F',
  gold: '#C8B477',
  border: '#46584E',
  borderSoft: '#2D4036',
  warning: '#F1C47A',
  pressed: '#70D3A3',
  hero: '#123528',
  heroBorder: '#365D49',
  successSurface: '#173A2D',
  warningSurface: '#3D311D',
  danger: '#FFAAA9',
  dangerSurface: '#422425',
  focusRing: '#8FF0C2',
  shadow: '#000000',
  decoration: '#C8B477',
  illustrationBack: '#204537',
  illustrationFront: '#8FF0C2',
} as const;

export type ThemeColors = {
  [Key in keyof typeof lightColors]: string;
};

export type ThemeMode = 'light' | 'dark';

export function colorsForMode(mode: ThemeMode): ThemeColors {
  return mode === 'dark' ? darkColors : lightColors;
}
