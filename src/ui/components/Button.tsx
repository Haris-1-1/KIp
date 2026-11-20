import { useState } from 'react';
import { Animated, Pressable, Text } from 'react-native';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import { useTheme } from '../theme';
import { usePressFeedback } from './Motion';

interface Props {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  selected?: boolean;
  disabled?: boolean;
  compact?: boolean;
  preserveSelectedAppearance?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function Button({ label, onPress, secondary, selected, disabled, compact, preserveSelectedAppearance = false, style, textStyle }: Props) {
  const { styles } = useTheme();
  const press = usePressFeedback(disabled);
  const [focused, setFocused] = useState(false);
  return (
    <Animated.View style={{ maxWidth: '100%', flexShrink: 1, transform: [{ scale: press.scale }] }}>
      <Pressable accessibilityRole="button" accessibilityLabel={label}
        accessibilityState={{ disabled: Boolean(disabled), selected: Boolean(selected) }}
        aria-pressed={selected}
        disabled={disabled} onPress={onPress}
        onPressIn={press.onPressIn} onPressOut={press.onPressOut}
        onFocus={() => setFocused(true)} onBlur={() => { setFocused(false); press.resetPress(); }}
        style={({ pressed }) => [styles.button, compact && styles.compactButton, secondary && styles.secondaryButton,
          selected && styles.selected, pressed && (secondary ? styles.secondaryButtonPressed : styles.buttonPressed),
          disabled && !(selected && preserveSelectedAppearance) && styles.disabled, focused && styles.focusRing, style]}>
        <Text style={[styles.buttonText, compact && styles.compactButtonText, secondary && styles.secondaryText,
          secondary && selected && styles.selectedText, textStyle]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
