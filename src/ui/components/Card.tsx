import type { PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { MotionView } from './Motion';
import { useTheme } from '../theme';

export function Card({ children, hero = false, style }: PropsWithChildren<{
  hero?: boolean;
  style?: StyleProp<ViewStyle>;
}>) {
  const { styles } = useTheme();
  return <MotionView style={[styles.card, hero && styles.hero, hero && styles.heroShadow, style]}>{children}</MotionView>;
}
