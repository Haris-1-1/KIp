import { useState, type PropsWithChildren } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { DisclosureChevron } from './DisclosureChevron';
import { Collapsible } from './Collapsible';

/** Secondary context stays available without dominating the main task. */
export function DetailsDisclosure({ title, children, initiallyExpanded = false }:
PropsWithChildren<{ title: string; initiallyExpanded?: boolean }>) {
  const { styles } = useTheme();
  const [expanded, setExpanded] = useState(initiallyExpanded);
  const [focused, setFocused] = useState(false);
  return <View style={{ gap: expanded ? 10 : 0 }}>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} aria-expanded={expanded}
      onPress={() => setExpanded((value) => !value)}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={({ pressed }) => [{ minHeight: 44, flexDirection: 'row', alignItems: 'center',
        justifyContent: 'space-between', gap: 12, borderRadius: 8 },
        pressed && { opacity: 0.65 }, focused && styles.focusRing]}>
      <Text style={[styles.muted, { flex: 1, fontWeight: '600' }]}>{title}</Text>
      <DisclosureChevron expanded={expanded} />
    </Pressable>
    <Collapsible expanded={expanded}>{children}</Collapsible>
  </View>;
}
