import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, View } from 'react-native';

import { BrandLogo } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Gradients, Spacing, Typography } from '@/theme/tokens';

export default function SplashScreenRoute() {
  const { isHydrated, state, currentUser } = useApp();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.92)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 750, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 9, useNativeDriver: true }),
    ]).start();
  }, [fadeAnim, scaleAnim]);

  useEffect(() => {
    if (!isHydrated) return;
    const timer = setTimeout(() => {
      if (currentUser) {
        router.replace(currentUser.role === 'owner' ? '/(owner)/dashboard' : '/(tenant)/home');
      } else if (!state.hasCompletedOnboarding) {
        router.replace('/onboarding');
      } else if (!state.selectedRole) {
        router.replace('/role-select');
      } else {
        router.replace('/auth/welcome');
      }
    }, 1850);
    return () => clearTimeout(timer);
  }, [isHydrated, currentUser, state.hasCompletedOnboarding, state.selectedRole]);

  return (
    <LinearGradient colors={Gradients.brand} style={styles.container}>
      <StatusBar style="light" />
      <View style={styles.decorCircleTop} />
      <View style={styles.decorCircleBottom} />

      <Animated.View
        style={[
          styles.centerContent,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] },
        ]}>
        <BrandLogo size="lg" light showTagline />
      </Animated.View>

      <View style={styles.footer}>
        <ActivityIndicator size="small" color={Colors.accent} />
        <Text style={styles.footerText}>Curated Rental Living Across India</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  decorCircleTop: {
    position: 'absolute',
    top: -110,
    right: -90,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(216, 190, 145, 0.08)',
  },
  decorCircleBottom: {
    position: 'absolute',
    bottom: -130,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(169, 185, 165, 0.07)',
  },
  centerContent: {
    alignItems: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 56,
    alignItems: 'center',
    gap: Spacing.sm + 2,
  },
  footerText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12.5,
    color: 'rgba(248, 248, 245, 0.72)',
    letterSpacing: 0.6,
  },
});
