import { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, TextInput, View } from 'react-native';
import type { useMosqueFavorites } from '../../application/useMosqueFavorites';
import { filterMosques, jumuahStatus, mapUrl, nextFridayDay } from '../../engines/mosques/directory';
import { MOSQUES } from '../../features/mosques/directory';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { DetailsDisclosure } from '../components/DetailsDisclosure';
import { createThemedStyles, tokens, useTheme } from '../theme';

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
    try { await Linking.openURL(url); setLinkError(null); }
    catch { setLinkError('Der Link konnte nicht geöffnet werden. Bitte versuche es erneut.'); }
  }
  return <>
    <Card hero>
      <Text style={local.heroTitle}>Deine Moschee vor Ort</Text>
      <Text style={styles.muted}>{MOSQUES.length} Einträge · {cities.length} Orte · Adressen online abgeglichen</Text>
      <View style={local.noticeBox}>
        <Text style={local.noticeText}>Jumuah · {friday}. Zeiten vor dem Besuch direkt bei der Moschee prüfen; die Bestätigung der Einrichtungen steht aus.</Text>
      </View>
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
      <Text style={local.smallPrint}>Favoriten bleiben lokal. Karten und Quellen öffnen externe Dienste erst beim Antippen.</Text>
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
    {linkError && <Text accessibilityRole="alert" style={styles.notice}>{linkError}</Text>}
    <Text accessibilityLiveRegion="polite" style={styles.muted}>{results.length} {results.length === 1 ? 'Eintrag' : 'Einträge'}</Text>
    {results.length === 0 && <Card>
      <Text style={styles.text}>{favoritesOnly && favorites.ids.length === 0 ? 'Noch keine Favoriten gespeichert.' : 'Keine Moschee für diese Auswahl.'}</Text>
      <Text style={styles.muted}>Die Startauswahl ist noch klein. Versuche einen anderen Suchbegriff oder zeige alle Einträge.</Text>
      <Button secondary label="Alle Einträge zeigen" onPress={() => { setQuery(''); setCanton(''); setFavoritesOnly(false); }} />
    </Card>}
    {results.map((mosque) => {
      const jumuah = jumuahStatus(mosque, now);
      const saved = favorites.ids.includes(mosque.id);
      return <Card key={mosque.id}>
        <View style={local.cardHeading}>
          <View style={local.titleGroup}>
            <Text style={styles.muted}>{mosque.city} · {mosque.canton}</Text>
            <Text style={local.mosqueName}>{mosque.name}</Text>
          </View>
          {saved && <Text style={styles.badge}>FAVORIT</Text>}
        </View>
        <Text selectable style={styles.muted}>{mosque.address}</Text>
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
      </Card>;
    })}
  </>;
}

const useLocalStyles = createThemedStyles((colors) => StyleSheet.create({
  heroTitle: { color: colors.text, fontSize: 24, lineHeight: 31, fontWeight: '700', letterSpacing: -0.5 },
  noticeBox: { backgroundColor: colors.surfaceSoft, borderRadius: tokens.radii.md, paddingHorizontal: 12, paddingVertical: 10 },
  noticeText: { color: colors.text, fontSize: 13, lineHeight: 19 },
  smallPrint: { color: colors.muted, fontSize: 12, lineHeight: 18 },
  cardHeading: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  titleGroup: { flex: 1, minWidth: 0, gap: 3 },
  mosqueName: { color: colors.text, fontSize: 20, lineHeight: 27, fontWeight: '700', letterSpacing: -0.3 },
  detailRow: { gap: 3 },
  detailLabel: { color: colors.text, fontSize: 13, lineHeight: 18, fontWeight: '700' },
  detailValue: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  source: { color: colors.muted, backgroundColor: colors.backgroundElevated, borderRadius: tokens.radii.md,
    paddingHorizontal: 11, paddingVertical: 9, fontSize: 11, lineHeight: 17 },
}));
