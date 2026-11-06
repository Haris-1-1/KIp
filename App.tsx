import { StatusBar } from 'expo-status-bar';
import { NavigationBar } from 'expo-navigation-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppShell } from './src/ui/AppShell';
import { ThemeProvider } from './src/ui/ThemeProvider';
import { useTheme } from './src/ui/theme';

export default function App() {
  return (
    <ThemeProvider>
      <ThemedApp />
    </ThemeProvider>
  );
}

function ThemedApp() {
  const { mode, styles } = useTheme();
  return <SafeAreaProvider style={styles.root}>
    <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
    <NavigationBar style={mode === 'dark' ? 'light' : 'dark'} />
    <AppShell />
  </SafeAreaProvider>;
}
