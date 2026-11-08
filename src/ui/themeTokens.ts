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
    md: 12,
    lg: 18,
    xl: 24,
    pill: 999,
  },
  sizing: {
    minTouchTarget: 44,
  },
  layout: {
    maxWidth: 800,
    gutter: 16,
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
      body: { fontSize: 16, lineHeight: 23 },
      subtitle: { fontSize: 20, lineHeight: 26 },
      title: { fontSize: 28, lineHeight: 34 },
      display: { fontSize: 40, lineHeight: 46 },
      hero: { fontSize: 56, lineHeight: 62 },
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
      offset: { width: 0, height: 5 },
      opacity: 0.04,
      radius: 12,
      elevation: 1,
    },
    hero: {
      offset: { width: 0, height: 6 },
      opacity: 0.07,
      radius: 18,
      elevation: 2,
    },
  },
} as const;

export const lightColors = {
  background: '#F7F6F2',
  backgroundElevated: '#EFEEEA',
  surface: '#FFFDFA',
  surfaceSoft: '#EEEFEA',
  raised: '#E0E8E2',
  text: '#242925',
  muted: '#5B625D',
  accent: '#174B38',
  accentStrong: '#123E2F',
  accentInk: '#FFFFFF',
  gold: '#B39960',
  border: '#CBCFCA',
  borderSoft: '#E3E5DF',
  warning: '#76500B',
  pressed: '#103A2B',
  hero: '#EEEFEA',
  heroBorder: '#C3D1C1',
  successSurface: '#E0ECE3',
  warningSurface: '#F7EACF',
  danger: '#9B3036',
  dangerSurface: '#F7E0E0',
  focusRing: '#2F7057',
  shadow: '#242925',
  decoration: '#B39960',
  illustrationBack: '#D4DFD1',
  illustrationFront: '#174B38',
} as const;

export const darkColors = {
  background: '#101312',
  backgroundElevated: '#171B19',
  surface: '#1D211F',
  surfaceSoft: '#262C29',
  raised: '#303C35',
  text: '#F4F5ED',
  muted: '#B8C0BA',
  accent: '#8FF0C2',
  accentStrong: '#B7F5D8',
  accentInk: '#101312',
  gold: '#C8B477',
  border: '#46504A',
  borderSoft: '#343B36',
  warning: '#F1C47A',
  pressed: '#74D5AA',
  hero: '#222D27',
  heroBorder: '#42584A',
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
