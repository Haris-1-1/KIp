import { StatusBar } from 'expo-status-bar';
import { NavigationBar } from 'expo-navigation-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ResponsiveLayoutProvider } from './src/ui/layout';
import { AppShell } from './src/ui/AppShell';
import { ThemeProvider } from './src/ui/ThemeProvider';
import { useTheme } from './src/ui/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <ResponsiveLayoutProvider>
        <ThemeProvider>
          <ThemedApp />
        </ThemeProvider>
      </ResponsiveLayoutProvider>
    </SafeAreaProvider>
  );
}

function ThemedApp() {
  const { mode } = useTheme();
  return <>
    <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
    <NavigationBar style={mode === 'dark' ? 'light' : 'dark'} />
    <AppShell />
  </>;
}
