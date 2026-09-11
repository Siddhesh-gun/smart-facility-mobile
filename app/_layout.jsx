import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import React, { useEffect } from 'react';
import { View } from 'react-native';
// Universal localStorage polyfill for React Native Android / iOS
if (typeof globalThis.localStorage === 'undefined' || !globalThis.localStorage) {
  const _memoryStore = new Map();
  globalThis.localStorage = {
    getItem: (key) => _memoryStore.get(String(key)) ?? null,
    setItem: (key, value) => _memoryStore.set(String(key), String(value)),
    removeItem: (key) => _memoryStore.delete(String(key)),
    clear: () => _memoryStore.clear(),
  };
}
if (typeof window !== 'undefined') {
  if (!window.localStorage) {
    window.localStorage = globalThis.localStorage;
  }
} else {
  global.window = globalThis;
  global.window.localStorage = globalThis.localStorage;
}

SplashScreen.hideAsync().catch(() => {});

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: '#09090b' }}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#09090b' } }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(solutions)" />
      </Stack>
    </View>
  );
}
