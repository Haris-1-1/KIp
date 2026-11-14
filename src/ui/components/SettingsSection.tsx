import { useState } from 'react';
import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from './Card';
import { Collapsible } from './Collapsible';
import { DisclosureChevron } from './DisclosureChevron';
import { createThemedStyles, tokens, useTheme } from '../theme';

interface Props extends PropsWithChildren {
  title: string;
  summary: string;
  expanded: boolean;
  onToggle: () => void;
  embedded?: boolean;
  showDivider?: boolean;
}

export function SettingsSection({
  title, summary, expanded, onToggle, children, embedded = false, showDivider = false,
}: Props) {
  const { styles } = useTheme();
  const localStyles = useLocalStyles();
  const [focused, setFocused] = useState(false);
  const section = <View style={[localStyles.section, !expanded && localStyles.collapsed,
    embedded && localStyles.embedded,
    showDivider && localStyles.divider]}>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title} ${expanded ? 'schliessen' : 'öffnen'}. ${summary}`}
      accessibilityHint={expanded ? 'Schliesst diesen Einstellungsbereich.' : 'Öffnet diesen Einstellungsbereich.'}
      accessibilityState={{ expanded }}
      aria-expanded={expanded}
      onPress={onToggle}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [localStyles.header, expanded && localStyles.headerExpanded,
        pressed && localStyles.pressed, focused && styles.focusRing]}
    >
      <View style={localStyles.copy}>
        <Text style={[styles.text, localStyles.title]}>{title.replace('Berechnungsmethode', 'Berechnungs\u00admethode').replace('Gebetserinnerungen', 'Gebets\u00aderinnerungen')}</Text>
        <Text style={[styles.muted, localStyles.summary]}>{summary}</Text>
      </View>
      <DisclosureChevron expanded={expanded} />
    </Pressable>
    <Collapsible expanded={expanded}>
      <View style={localStyles.content}>{children}</View>
    </Collapsible>
  </View>;
  return embedded ? section : <Card>{section}</Card>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  section: { gap: 10 },
  collapsed: { gap: 0 },
  embedded: { paddingVertical: 4 },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderSoft,
    paddingBottom: 12, marginBottom: 4 },
  header: {
    minHeight: 54,
    marginHorizontal: -8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: tokens.radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerExpanded: { backgroundColor: colors.surfaceSoft },
  pressed: { backgroundColor: colors.surfaceSoft, opacity: 0.82 },
  copy: { flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between', alignItems: 'baseline', columnGap: 14, rowGap: 3 },
  title: { flexGrow: 1, flexShrink: 1, minWidth: 124, fontWeight: '600' },
  summary: { flexShrink: 1, minWidth: 0, maxWidth: '100%', textAlign: 'right' },
  content: { gap: 14, paddingTop: 9, paddingBottom: 5 },
}));
