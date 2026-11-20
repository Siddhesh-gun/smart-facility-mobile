import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import GlobalAlertWatcher from '../components/GlobalAlertWatcher';
import { initNotificationsAsync } from '../utils/notifications';
import '../global.css';

SplashScreen.hideAsync().catch(() => { });

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => { });
    initNotificationsAsync().catch(() => { });
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#09090b' }}>
      <StatusBar style="light" />
      <GlobalAlertWatcher />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#09090b' } }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(solutions)" />
      </Stack>
    </View>
  );
}
