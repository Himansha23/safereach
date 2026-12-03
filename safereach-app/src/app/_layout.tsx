import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider, useAppContext } from '@/context/AppContext';

function RootStackShell() {
  const { isHighContrast, colors } = useAppContext();

  return (
    <>
      <StatusBar style={isHighContrast ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="alerts" />
        <Stack.Screen name="affected-areas" />
        <Stack.Screen name="shelters" />
        <Stack.Screen name="route" />
        <Stack.Screen name="safety" />
        <Stack.Screen name="sos" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <RootStackShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}
