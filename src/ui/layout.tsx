import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tokens } from './themeTokens';

export type Density = 'compact' | 'normal';

export type ResponsiveLayout = {
  density: Density;
  compact: boolean;
  fontScale: number;
  safeWidth: number;
  contentWidth: number;
  gutter: number;
};

export function responsiveTypography(compact: boolean) {
  return compact ? tokens.typography.compactScale : tokens.typography.scale;
}

const ResponsiveLayoutContext = createContext<ResponsiveLayout | null>(null);

export function ResponsiveLayoutProvider({ children }: { children: ReactNode }) {
  const { width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const value = useMemo<ResponsiveLayout>(() => {
    const density: Density = width >= 360 ? 'normal' : 'compact';
    const gutter = density === 'compact' ? tokens.layout.compactGutter : tokens.layout.gutter;
    const safeWidth = Math.max(0, width - insets.left - insets.right);
    const contentWidth = Math.max(0, Math.min(safeWidth, tokens.layout.maxWidth) - gutter * 2);
    return { density, compact: density === 'compact', fontScale, safeWidth, contentWidth, gutter };
  }, [fontScale, insets.left, insets.right, width]);

  return <ResponsiveLayoutContext.Provider value={value}>{children}</ResponsiveLayoutContext.Provider>;
}

export function useResponsiveLayout(): ResponsiveLayout {
  const layout = useContext(ResponsiveLayoutContext);
  if (!layout) {
    throw new Error('useResponsiveLayout muss innerhalb von ResponsiveLayoutProvider verwendet werden.');
  }
  return layout;
}
