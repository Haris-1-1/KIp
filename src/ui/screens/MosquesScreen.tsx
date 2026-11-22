import { useEffect, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { useMosqueFavorites } from '../../application/useMosqueFavorites';
import { filterMosques, jumuahStatus, mapUrl, nextFridayDay } from '../../engines/mosques/directory';
import { MOSQUES } from '../../features/mosques/directory';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { Collapsible } from '../components/Collapsible';
import { DetailsDisclosure } from '../components/DetailsDisclosure';
import { DisclosureChevron } from '../components/DisclosureChevron';
import { createThemedStyles, useTheme } from '../theme';
import { openExternalLink } from '../../platform/externalLinks';

const cantons = [...new Set(MOSQUES.map((mosque) => mosque.canton))].sort();
const cities = [...new Set(MOSQUES.map((mosque) => mosque.city))].sort((left, right) =>
  left.localeCompare(right, 'de-CH', { sensitivity: 'base' }));
const statusLabels = {
  unknown: 'Keine bestätigte Freitagszeit hinterlegt.',
  expired: 'Die bisherige Zeit ist für diesen Freitag nicht mehr gültig.',
  upcoming: 'Für diesen Freitag liegt noch keine gültige Zeit vor.',
  unreviewed: 'Die Freitagszeiten sind noch nicht bestätigt.',
  current: 'Bestätigte Zeiten für diesen Freitag',
};
function dateLabel(day: string) { return day.split('-').reverse().join('.'); }

function MosqueCard({ mosque, friday, favorites, open }: {
  mosque: (typeof MOSQUES)[number];
  friday: string;
  favorites: ReturnType<typeof useMosqueFavorites>;
  open: (url: string) => void;
}) {
  const { styles } = useTheme();
  const local = useLocalStyles();
  const [expanded, setExpanded] = useState(false);
  const [focused, setFocused] = useState(false);
  const jumuah = jumuahStatus(mosque, Date.now());
  const saved = favorites.ids.includes(mosque.id);
  return <Card style={local.compactCard}>
    <View style={local.cardHeading}>
      <View style={local.titleGroup}>
        <Text style={styles.muted}>{mosque.city} · {mosque.canton}</Text>
        <Text style={local.mosqueName}>{mosque.name}</Text>
      </View>
      {saved && <Text style={styles.badge}>FAVORIT</Text>}
    </View>
    <Text selectable style={styles.muted}>{mosque.address}</Text>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} aria-expanded={expanded}
      onPress={() => setExpanded((value) => !value)}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={({ pressed }) => [local.detailsToggle, pressed && { opacity: 0.65 }, focused && styles.focusRing]}>
      <Text style={local.detailsToggleLabel}>{expanded ? 'Details ausblenden' : 'Details'}</Text>
      <DisclosureChevron expanded={expanded} />
    </Pressable>
    <Collapsible expanded={expanded}>
      <View style={styles.divider} />
      <View style={local.detailRow}>
        <Text style={local.detailLabel}>Jumuah · {friday}</Text>
        <Text style={local.detailValue}>{statusLabels[jumuah.status]}{jumuah.status === 'current' ? `: ${jumuah.times.join(' / ')}` : ''}</Text>
      </View>
      <View style={local.detailRow}>
        <Text style={local.detailLabel}>Sprachen</Text>
        <Text style={local.detailValue}>{mosque.languages.length ? mosque.languages.join(', ') : 'Noch nicht bestätigt'}</Text>
      </View>
      <Button secondary label={favorites.loadState === 'loading'
        ? 'Favoriten werden geladen …'
        : favorites.loadState === 'error'
          ? 'Favoriten derzeit gesperrt'
          : saved ? 'Favorit entfernen' : 'Als Favorit speichern'} selected={favorites.ready && saved}
        disabled={!favorites.ready || favorites.saving} onPress={() => { void favorites.toggle(mosque.id); }} />
      <Button secondary label="In Apple Karten öffnen" onPress={() => { void open(mapUrl(mosque)); }} />
      <Button secondary label="Quelle öffnen" onPress={() => { void open(mosque.source.url); }} />
      <DetailsDisclosure title="Quelle und Prüfstatus">
        <Text style={local.source}>{mosque.source.publisher} · Abgleich {dateLabel(mosque.source.checkedAt)}.
          {' '}{mosque.source.status === 'reviewed' ? 'Redaktionell geprüft.' : mosque.source.status === 'expired' ? 'Quelle veraltet; erneute Prüfung offen.' : 'Redaktionelle Bestätigung ausstehend.'}</Text>
      </DetailsDisclosure>
    </Collapsible>
  </Card>;
}

export function MosquesScreen({ favorites }: { favorites: ReturnType<typeof useMosqueFavorites> }) {
  const { colors, styles } = useTheme();
  const local = useLocalStyles();
  const [query, setQuery] = useState('');
  const [canton, setCanton] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);
  const results = filterMosques(MOSQUES, query, canton, favoritesOnly, favorites.ids);
  const friday = dateLabel(nextFridayDay(now));
  async function open(url: string) {
    const result = await openExternalLink(url, Linking.openURL);
    setLinkError(result.ok
      ? null
      : result.reason === 'not-allowed'
        ? 'Dieser externe Link ist nicht als erwartetes öffentliches HTTPS-Ziel freigegeben.'
        : 'Der externe Link konnte nicht geöffnet werden. Bitte versuche es erneut.');
  }
  return <>
    <Card hero>
      <Text style={local.heroTitle}>Deine Moschee vor Ort</Text>
      <Text style={styles.muted}>{MOSQUES.length} Einträge · {cities.length} Orte · Adressen online abgeglichen</Text>
    </Card>
    <Card>
      <TextInput accessibilityLabel="Moscheen suchen" placeholder="Name, Stadt oder Adresse …"
        placeholderTextColor={colors.muted} value={query} onChangeText={setQuery}
        maxLength={120} autoCorrect={false} style={styles.input} />
      <Text style={styles.muted}>Kanton</Text>
      <View style={styles.wrap}>
        <Button secondary label="Alle Kantone" selected={canton === ''} onPress={() => setCanton('')} />
        {cantons.map((value) => <Button key={value} secondary label={value} selected={canton === value}
          onPress={() => setCanton(value)} />)}
      </View>
      <Button secondary label={favoritesOnly ? 'Nur Favoriten · an' : 'Nur Favoriten'} selected={favoritesOnly}
        disabled={!favorites.ready} onPress={() => setFavoritesOnly((value) => !value)} />
      {favorites.loadState === 'loading'
        && <Text accessibilityLiveRegion="polite" style={styles.muted}>Favoriten werden geladen …</Text>}
      {favorites.loadState === 'error' && <>
        <Text accessibilityRole="alert" style={styles.notice}>{favorites.error}</Text>
        <Button secondary label="Favoriten erneut laden"
          onPress={() => { void favorites.retryLoad(); }} />
      </>}
      {favorites.loadState === 'ready' && favorites.error
        && <Text accessibilityRole="alert" style={styles.notice}>{favorites.error}</Text>}
    </Card>
    <Text accessibilityLiveRegion="polite" style={styles.muted}>{results.length} {results.length === 1 ? 'Eintrag' : 'Einträge'}</Text>
    {results.length === 0 && <Card>
      <Text style={styles.text}>{favoritesOnly && favorites.ids.length === 0 ? 'Noch keine Favoriten gespeichert.' : 'Keine Moschee für diese Auswahl.'}</Text>
      <Text style={styles.muted}>Die Startauswahl ist noch klein. Versuche einen anderen Suchbegriff oder zeige alle Einträge.</Text>
      <Button secondary label="Alle Einträge zeigen" onPress={() => { setQuery(''); setCanton(''); setFavoritesOnly(false); }} />
    </Card>}
    {results.map((mosque) => <MosqueCard key={mosque.id} mosque={mosque} friday={friday}
      favorites={favorites} open={open} />)}
    {linkError && <Text accessibilityRole="alert" style={styles.notice}>{linkError}</Text>}
    <Card>
      <Text style={local.infoTitle}>Hinweise</Text>
      <Text style={local.infoText}>Jumuah · {friday}. Zeiten vor dem Besuch direkt bei der Moschee prüfen.</Text>
      <Text style={local.infoText}>Favoriten bleiben lokal. Karten und Quellen öffnen externe Dienste erst beim Antippen.</Text>
    </Card>
  </>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  heroTitle: { color: colors.text, fontSize: 24, lineHeight: 31, fontWeight: '700', letterSpacing: -0.5 },
  infoTitle: { color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: '700' },
  infoText: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  cardHeading: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  compactCard: { padding: 11, gap: 7 },
  titleGroup: { flex: 1, minWidth: 0, gap: 2 },
  mosqueName: { color: colors.text, fontSize: 16, lineHeight: 21, fontWeight: '700', letterSpacing: -0.2 },
  detailsToggle: { minHeight: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    gap: 12, borderRadius: 8, marginHorizontal: -4, paddingHorizontal: 4 },
  detailsToggleLabel: { color: colors.muted, fontSize: 13, lineHeight: 18, fontWeight: '600', flex: 1 },
  detailRow: { gap: 3 },
  detailLabel: { color: colors.text, fontSize: 13, lineHeight: 18, fontWeight: '700' },
  detailValue: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  source: { color: colors.muted, backgroundColor: colors.backgroundElevated, borderRadius: 10,
    paddingHorizontal: 11, paddingVertical: 9, fontSize: 11, lineHeight: 17 },
}));
