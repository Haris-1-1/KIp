import type { PropsWithChildren } from 'react';
import { MotionView } from './Motion';
import { useTheme } from '../theme';

export function Card({ children, hero = false }: PropsWithChildren<{ hero?: boolean }>) {
  const { styles } = useTheme();
  return <MotionView style={[styles.card, hero && styles.hero, hero && styles.heroShadow]}>{children}</MotionView>;
}
