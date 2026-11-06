import type { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { styles } from '../theme';

export function Card({ children, hero = false }: PropsWithChildren<{ hero?: boolean }>) {
  return <View style={[styles.card, hero && styles.hero]}>{children}</View>;
}
