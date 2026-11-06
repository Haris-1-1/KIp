import { useState } from 'react';
import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from './Card';
import { MotionView } from './Motion';
import { DisclosureChevron } from './DisclosureChevron';
import { createThemedStyles, tokens, useTheme } from '../theme';

interface Props extends PropsWithChildren {
  title: string;
  summary: string;
  expanded: boolean;
  onToggle: () => void;
}

export function SettingsSection({ title, summary, expanded, onToggle, children }: Props) {
  const { styles } = useTheme();
  const localStyles = useLocalStyles();
  const [focused, setFocused] = useState(false);
  return <Card>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title} ${expanded ? 'schliessen' : 'öffnen'}. ${summary}`}
      accessibilityHint={expanded ? 'Schliesst diesen Einstellungsbereich.' : 'Öffnet diesen Einstellungsbereich.'}
      accessibilityState={{ expanded }}
      aria-expanded={expanded}
      onPress={onToggle}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [localStyles.header, pressed && localStyles.pressed, focused && styles.focusRing]}
    >
      <View style={localStyles.copy}>
        <Text style={styles.text}>{title}</Text>
        <Text style={styles.muted}>{summary}</Text>
      </View>
      <DisclosureChevron expanded={expanded} />
    </Pressable>
    {expanded ? <MotionView animateNested style={localStyles.content}>{children}</MotionView> : null}
  </Card>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  header: {
    minHeight: 50,
    margin: -7,
    padding: 7,
    borderRadius: tokens.radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pressed: { backgroundColor: colors.surfaceSoft, opacity: 0.82 },
  copy: { flex: 1, gap: 3 },
  content: { gap: 12, paddingTop: 5 },
}));
