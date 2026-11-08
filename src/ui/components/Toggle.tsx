import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { createThemedStyles, useTheme } from '../theme';

interface Props {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

/** Compact visual switch with a full, reliable touch target on native and web. */
export function Toggle({ label, value, onValueChange, disabled = false }: Props) {
  const { styles } = useTheme();
  const localStyles = useLocalStyles();
  const [focused, setFocused] = useState(false);
  return <Pressable
    accessibilityRole="switch"
    accessibilityLabel={label}
    accessibilityState={{ checked: value, disabled }}
    aria-checked={value}
    disabled={disabled}
    onPress={() => onValueChange(!value)}
    onFocus={() => setFocused(true)}
    onBlur={() => setFocused(false)}
    style={({ pressed }) => [localStyles.touchTarget, pressed && localStyles.pressed,
      disabled && localStyles.disabled, focused && styles.focusRing]}
  >
    <View style={[localStyles.track, value && localStyles.trackActive]}>
      <View style={[localStyles.thumb, value && localStyles.thumbActive]} />
    </View>
  </Pressable>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  touchTarget: { width: 52, minWidth: 52, height: 44, alignItems: 'center', justifyContent: 'center',
    borderRadius: 12 },
  pressed: { backgroundColor: colors.surfaceSoft, opacity: 0.82 },
  disabled: { opacity: 0.42 },
  track: { width: 46, height: 28, borderRadius: 14, padding: 3, justifyContent: 'center',
    alignItems: 'flex-start', backgroundColor: colors.backgroundElevated,
    borderWidth: 1, borderColor: colors.border },
  trackActive: { alignItems: 'flex-end', backgroundColor: colors.accent, borderColor: colors.accent },
  thumb: { width: 20, height: 20, borderRadius: 10, backgroundColor: colors.surface,
    borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderSoft },
  thumbActive: { backgroundColor: colors.accentInk, borderColor: colors.accentInk },
}));
