import { useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { usePressFeedback } from './Motion';
import { createThemedStyles } from '../theme';

type Styles = {
  row: ViewStyle;
  rowPressed: ViewStyle;
  rowDisabled: ViewStyle;
  symbol: ViewStyle;
  symbolText: TextStyle;
  symbolDivider: ViewStyle;
  copy: ViewStyle;
  rowTitle: TextStyle;
  rowSubtitle: TextStyle;
  chevron: ViewStyle;
  divider: ViewStyle;
  focusRing: ViewStyle;
};

const useRowStyles = createThemedStyles<Styles>((colors) => ({
  row: {
    minHeight: 82,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 14,
    alignItems: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    backgroundColor: colors.surface,
  },
  rowPressed: { backgroundColor: colors.surfaceSoft },
  rowDisabled: { opacity: 0.5 },
  symbol: {
    width: 50,
    height: 50,
    borderRadius: 15,
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symbolText: { color: colors.accentStrong, fontSize: 17, fontWeight: '700' },
  symbolDivider: { width: StyleSheet.hairlineWidth, height: 48, backgroundColor: colors.border },
  copy: { flex: 1, gap: 2 },
  rowTitle: { color: colors.text, fontSize: 18, lineHeight: 24, fontWeight: '700', letterSpacing: -0.3 },
  rowSubtitle: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  chevron: {
    width: 9,
    height: 9,
    borderTopWidth: 1.5,
    borderRightWidth: 1.5,
    borderColor: colors.muted,
    transform: [{ rotate: '45deg' }],
  },
  divider: { height: 10 },
  focusRing: { outlineWidth: 2, outlineColor: colors.focusRing, outlineOffset: 3 },
}));

export function LearningPathRow({ title, subtitle, symbol, onPress, disabled = false, last = false }: {
  title: string;
  subtitle: string;
  symbol: string;
  onPress: () => void;
  disabled?: boolean;
  last?: boolean;
}) {
  const local = useRowStyles();
  const { scale, onPressIn, onPressOut } = usePressFeedback(disabled);
  const [focused, setFocused] = useState(false);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        disabled={disabled}
        style={({ pressed }) => [
          local.row,
          pressed && local.rowPressed,
          disabled && local.rowDisabled,
          focused && local.focusRing,
        ]}
      >
        <View style={local.symbol}>
          <Text style={local.symbolText}>{symbol}</Text>
        </View>
        <View accessibilityElementsHidden importantForAccessibility="no" style={local.symbolDivider} />
        <View style={local.copy}>
          <Text style={local.rowTitle}>{title}</Text>
          <Text style={local.rowSubtitle}>{subtitle}</Text>
        </View>
        <View style={local.chevron} />
      </Pressable>
      {!last && <View style={local.divider} />}
    </Animated.View>
  );
}
