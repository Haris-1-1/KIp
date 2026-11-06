import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useUmmahApp } from '../application/useUmmahApp';
import { useLearning } from '../application/useLearning';
import { useMosqueFavorites } from '../application/useMosqueFavorites';
import { DashboardScreen } from './screens/DashboardScreen';
import { FocusScreen } from './screens/FocusScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { ModulesScreen } from './screens/ModulesScreen';
import { styles } from './theme';

const TABS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'focus', label: 'SalahLock' },
  { id: 'modules', label: 'Module' },
  { id: 'settings', label: 'Einstellungen' },
] as const;

export function AppShell() {
  const app = useUmmahApp();
  const learning = useLearning();
  const mosqueFavorites = useMosqueFavorites();
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('dashboard');
  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View><Text style={styles.brand}>UmmahOS</Text><Text style={styles.eyebrow}>BEWUSST. IM ALLTAG.</Text></View>
          <Text style={styles.badge}>PROTOTYP 0.1</Text>
        </View>
        {app.notice && <Text accessibilityRole="alert" style={styles.notice}>{app.notice}</Text>}
        {!app.ready ? <Text style={styles.muted}>Einstellungen werden geladen …</Text>
          : tab === 'dashboard' ? <DashboardScreen app={app} />
          : tab === 'focus' ? <FocusScreen app={app} />
          : tab === 'modules' ? <ModulesScreen learning={learning} mosqueFavorites={mosqueFavorites} app={app} /> : <SettingsScreen app={app} />}
        <Text style={styles.muted}>Du entscheidest über deine Pause. Jederzeit.</Text>
      </ScrollView>
      <View accessibilityRole="tablist" style={styles.tabs}>{TABS.map((item) => (
        <Pressable key={item.id} accessibilityRole="tab" accessibilityState={{ selected: item.id === tab }}
          onPress={() => setTab(item.id)} style={[styles.tab, item.id === tab && styles.tabActive]}>
          <Text style={[styles.tabText, item.id === tab && styles.tabActiveText]}>{item.label}</Text>
        </Pressable>
      ))}</View>
    </SafeAreaView>
  );
}
