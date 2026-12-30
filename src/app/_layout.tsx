import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  Manrope_600SemiBold,
  Manrope_700Bold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ToastBanner } from '@/components/ui';
import { AppProvider } from '@/context/AppContext';
import { Colors } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => {});

function AppShell({ children }: { children: React.ReactNode }) {
  if (Platform.OS === 'web') {
    return (
      <View style={styles.webBackdrop}>
        <View style={styles.webPhoneFrame}>
          {children}
          <ToastBanner />
        </View>
      </View>
    );
  }
  return (
    <View style={styles.nativeRoot}>
      {children}
      <ToastBanner />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Manrope_600SemiBold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return <View style={styles.loadingFill} />;
  }

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <AppShell>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: Colors.background },
              animation: 'slide_from_right',
            }}>
            <Stack.Screen name="index" options={{ animation: 'fade' }} />
            <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
            <Stack.Screen name="role-select" options={{ animation: 'fade' }} />
            <Stack.Screen name="auth" />
            <Stack.Screen name="(tenant)" options={{ animation: 'fade' }} />
            <Stack.Screen name="(owner)" options={{ animation: 'fade' }} />
            <Stack.Screen name="modals/location-picker" options={{ presentation: 'modal' }} />
            <Stack.Screen name="property/gallery" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
          </Stack>
        </AppShell>
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingFill: {
    flex: 1,
    backgroundColor: Colors.primary,
  },
  nativeRoot: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  webBackdrop: {
    flex: 1,
    backgroundColor: '#E5EAE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webPhoneFrame: {
    flex: 1,
    width: '100%',
    maxWidth: 440,
    maxHeight: '100%',
    backgroundColor: Colors.background,
    overflow: 'hidden',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(23, 76, 69, 0.1)',
    boxShadow: '0px 18px 48px rgba(16, 58, 53, 0.18)',
  } as any,
});
