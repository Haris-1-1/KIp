import { useState } from 'react';
import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Card } from './Card';
import { Collapsible } from './Collapsible';
import { DisclosureChevron } from './DisclosureChevron';
import { createThemedStyles, tokens, useTheme } from '../theme';
import { useResponsiveLayout } from '../layout';

interface Props extends PropsWithChildren {
  title: string;
  summary?: string;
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
  const { compact } = useResponsiveLayout();
  const [focused, setFocused] = useState(false);
  const section = <View style={[localStyles.section, !expanded && localStyles.collapsed,
    embedded && localStyles.embedded,
    showDivider && localStyles.divider]}>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title} ${expanded ? 'schliessen' : 'öffnen'}.${summary ? ` ${summary}` : ''}`}
      accessibilityHint={expanded ? 'Schliesst diesen Einstellungsbereich.' : 'Öffnet diesen Einstellungsbereich.'}
      accessibilityState={{ expanded }}
      aria-expanded={expanded}
      onPress={onToggle}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      hitSlop={embedded ? 2 : undefined}
      style={({ pressed }) => [localStyles.header, expanded && localStyles.headerExpanded,
        embedded && localStyles.headerEmbedded,
        pressed && localStyles.pressed, focused && styles.focusRing]}
    >
      <View style={[localStyles.copy, compact && localStyles.copyCompact]}>
        <Text style={[styles.text, localStyles.title]}>{title.replace('Berechnungsmethode', 'Berechnungs\u00admethode').replace('Gebetserinnerungen', 'Gebets\u00aderinnerungen')}</Text>
        {summary ? <Text style={[styles.muted, localStyles.summary, compact && localStyles.summaryCompact]}>{summary}</Text> : null}
      </View>
      <DisclosureChevron expanded={expanded} />
    </Pressable>
    <Collapsible expanded={expanded}>
      <View style={localStyles.content}>{children}</View>
    </Collapsible>
  </View>;
  return embedded ? section : <Card style={localStyles.card}>{section}</Card>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  card: { paddingVertical: 4, paddingHorizontal: 0, borderWidth: 0, borderRadius: 0,
    backgroundColor: 'transparent', shadowOpacity: 0, elevation: 0 },
  section: { gap: 6 },
  collapsed: { gap: 0 },
  embedded: { paddingVertical: 2 },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderSoft,
    paddingBottom: 2, marginBottom: 0 },
  header: {
    minHeight: 56,
    marginHorizontal: 0,
    paddingHorizontal: 4,
    paddingVertical: 7,
    borderRadius: tokens.radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerEmbedded: { minHeight: 50, paddingVertical: 6 },
  headerExpanded: { backgroundColor: colors.surfaceSoft },
  pressed: { backgroundColor: colors.surfaceSoft, opacity: 0.82 },
  copy: { flex: 1, minWidth: 0, flexDirection: 'row', flexWrap: 'wrap',
    justifyContent: 'space-between', alignItems: 'baseline', columnGap: 14, rowGap: 3 },
  copyCompact: { flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' },
  title: { flexGrow: 1, flexShrink: 1, minWidth: 124, fontSize: 18, lineHeight: 24, fontWeight: '700' },
  summary: { flexShrink: 1, minWidth: 0, maxWidth: '100%', fontSize: 15, lineHeight: 21, textAlign: 'right' },
  summaryCompact: { textAlign: 'left' },
  content: { gap: 10, paddingTop: 8, paddingBottom: 6 },
}));
