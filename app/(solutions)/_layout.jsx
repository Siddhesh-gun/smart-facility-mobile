import { Stack } from 'expo-router';
import React from 'react';

export default function SolutionsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#040b16' } }}>
      <Stack.Screen name="attendance" />
      <Stack.Screen name="cctv" />
      <Stack.Screen name="assembly" />
      <Stack.Screen name="safety" />
      <Stack.Screen name="transport" />
      <Stack.Screen name="timesheet" />
      <Stack.Screen name="visitor" />
      <Stack.Screen name="person" />
    </Stack>
  );
}
