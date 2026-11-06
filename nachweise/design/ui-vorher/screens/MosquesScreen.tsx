import { useEffect, useState } from 'react';
import { Linking, Text, TextInput, View } from 'react-native';
import type { useMosqueFavorites } from '../../application/useMosqueFavorites';
import { filterMosques, jumuahStatus, mapUrl, nextFridayDay } from '../../engines/mosques/directory';
import { MOSQUES } from '../../features/mosques/directory';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { colors, styles } from '../theme';

const cantons = [...new Set(MOSQUES.map((mosque) => mosque.canton))].sort();
const statusLabels = {
  unknown: 'Keine bestätigte Freitagszeit hinterlegt.',
  expired: 'Die bisherige Zeit ist für diesen Freitag nicht mehr gültig.',
  upcoming: 'Für diesen Freitag liegt noch keine gültige Zeit vor.',
  unreviewed: 'Die Freitagszeiten sind noch nicht bestätigt.',
  current: 'Bestätigte Zeiten für diesen Freitag',
};
function dateLabel(day: string) { return day.split('-').reverse().join('.'); }

export function MosquesScreen({ favorites }: { favorites: ReturnType<typeof useMosqueFavorites> }) {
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
      <Text style={styles.eyebrow}>DEINE GEMEINSCHAFT VOR ORT</Text>
      <Text style={styles.text}>Eine Moschee für deinen Alltag.</Text>
      <Text style={styles.muted}>Kleine Startauswahl mit {MOSQUES.length} Einträgen in Bern und Genf. Adressen online abgeglichen; Bestätigung durch die Einrichtungen steht aus.</Text>
      <Text style={styles.muted}>Jumuah · Freitag, {friday} · Schweizer Ortszeit. Bitte prüfe aktuelle Zeiten vor deinem Besuch direkt bei der Moschee.</Text>
    </Card>
    <Card>
      <TextInput accessibilityLabel="Moscheen suchen" placeholder="Name, Stadt oder Adresse …"
        placeholderTextColor={colors.muted} value={query} onChangeText={setQuery}
        maxLength={120} autoCorrect={false} style={styles.input} />
      <Text style={styles.eyebrow}>KANTONE IN DER STARTAUSWAHL</Text>
      <View style={styles.wrap}>
        <Button secondary label="Alle Kantone" selected={canton === ''} onPress={() => setCanton('')} />
        {cantons.map((value) => <Button key={value} secondary label={value} selected={canton === value}
          onPress={() => setCanton(value)} />)}
      </View>
      <Button secondary label={favoritesOnly ? 'Nur Favoriten · an' : 'Nur Favoriten'} selected={favoritesOnly}
        disabled={!favorites.ready} onPress={() => setFavoritesOnly((value) => !value)} />
      <Text style={styles.muted}>Favoriten bleiben auf diesem Gerät. Karten und Quellen öffnen einen externen Dienst erst beim Antippen.</Text>
    </Card>
    {favorites.error && <Text accessibilityRole="alert" style={styles.notice}>{favorites.error}</Text>}
    {linkError && <Text accessibilityRole="alert" style={styles.notice}>{linkError}</Text>}
    <Text accessibilityLiveRegion="polite" style={styles.eyebrow}>{results.length} {results.length === 1 ? 'EINTRAG' : 'EINTRÄGE'}</Text>
    {results.length === 0 && <Card>
      <Text style={styles.text}>{favoritesOnly && favorites.ids.length === 0 ? 'Noch keine Favoriten gespeichert.' : 'Keine Moschee für diese Auswahl.'}</Text>
      <Text style={styles.muted}>Die Startauswahl ist noch klein. Versuche einen anderen Suchbegriff oder zeige alle Einträge.</Text>
      <Button secondary label="Alle Einträge zeigen" onPress={() => { setQuery(''); setCanton(''); setFavoritesOnly(false); }} />
    </Card>}
    {results.map((mosque) => {
      const jumuah = jumuahStatus(mosque, now);
      const saved = favorites.ids.includes(mosque.id);
      return <Card key={mosque.id}>
        <Text style={styles.eyebrow}>{mosque.city.toLocaleUpperCase('de-CH')} · {mosque.canton}</Text>
        <Text style={styles.text}>{mosque.name}</Text>
        <Text selectable style={styles.muted}>{mosque.address}</Text>
        <View style={styles.divider} />
        <Text style={styles.text}>Jumuah · {friday}</Text>
        <Text style={styles.muted}>{statusLabels[jumuah.status]}{jumuah.status === 'current' ? `: ${jumuah.times.join(' / ')}` : ''}</Text>
        <Text style={styles.muted}>Sprachen: {mosque.languages.length ? mosque.languages.join(', ') : 'noch nicht bestätigt'}</Text>
        <Button secondary label={saved ? 'Favorit entfernen' : 'Als Favorit speichern'} selected={saved}
          disabled={!favorites.ready || favorites.saving} onPress={() => { void favorites.toggle(mosque.id); }} />
        <Button secondary label="In Apple Karten öffnen" onPress={() => { void open(mapUrl(mosque)); }} />
        <Button secondary label="Quelle öffnen" onPress={() => { void open(mosque.source.url); }} />
        <Text style={styles.muted}>{mosque.source.publisher} · Online-Abgleich {dateLabel(mosque.source.checkedAt)}.
          {' '}{mosque.source.status === 'reviewed' ? 'Redaktionell geprüft.' : mosque.source.status === 'expired' ? 'Quelle veraltet; erneute Prüfung offen.' : 'Redaktionelle Bestätigung ausstehend.'}</Text>
      </Card>;
    })}
  </>;
}
