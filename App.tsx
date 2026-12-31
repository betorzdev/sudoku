import { YsabeauOffice_500Medium } from '@expo-google-fonts/ysabeau-office/500Medium';
import { YsabeauOffice_700Bold } from '@expo-google-fonts/ysabeau-office/700Bold';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { Platform, StyleSheet, View } from 'react-native';
import { initialWindowMetrics, SafeAreaProvider } from 'react-native-safe-area-context';

import { GameScreen } from './src/components/GameScreen.tsx';
import { theme } from './src/theme.ts';

export default function App() {
  const [loaded, error] = useFonts({
    [theme.font.bold]: YsabeauOffice_700Bold,
    [theme.font.medium]: YsabeauOffice_500Medium,
  });

  return (
    <SafeAreaProvider
      initialMetrics={initialWindowMetrics}
      style={Platform.OS === 'web' && styles.phone}
    >
      <StatusBar style="dark" />
      {/* Nothing is written before the font is there; if it fails, the system's one will do. */}
      <View style={styles.app}>{(loaded || error) && <GameScreen />}</View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  /** On a computer's screen, a phone in the middle. */
  phone: { width: '100%', alignSelf: 'center', marginVertical: 'auto', ...theme.size.browser },
  app: { flex: 1, backgroundColor: theme.color.background },
});
