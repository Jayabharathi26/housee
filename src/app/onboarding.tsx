import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { BrandImages } from '@/data/images';
import { Colors, Gradients, Radius, Spacing, Typography } from '@/theme/tokens';

const SLIDES = [
  {
    key: '1',
    image: BrandImages.onboarding1,
    badge: 'DISCOVER',
    title: 'Your Next Home\nStarts Here',
    description:
      'Discover beautiful rental homes that match your lifestyle, location and budget.',
    cta: 'Next',
  },
  {
    key: '2',
    image: BrandImages.onboarding2,
    badge: 'COMPARE',
    title: 'Find a Home\nThat Fits You',
    description:
      'Explore properties with detailed information, transparent pricing and convenient search options.',
    cta: 'Next',
  },
  {
    key: '3',
    image: BrandImages.onboarding3,
    badge: 'MOVE IN',
    title: 'Rent Smarter,\nLive Better',
    description:
      'Connect with property owners, schedule visits and move one step closer to your new home.',
    cta: 'Get Started',
  },
];

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  const finish = () => {
    completeOnboarding();
    router.replace('/role-select');
  };

  const handleNext = () => {
    if (isLast) finish();
    else setIndex((i) => i + 1);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.heroWrap}>
        <Image source={slide.image} style={styles.heroImage} resizeMode="cover" />
        <LinearGradient colors={Gradients.heroOverlay} style={styles.heroOverlay} />
        <SafeAreaView edges={['top']} style={styles.topBar}>
          <View style={styles.brandBadge}>
            <Text style={styles.brandBadgeText}>HOUSEE</Text>
          </View>
          {!isLast ? (
            <Pressable onPress={finish} style={styles.skipBtn}>
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          ) : (
            <View style={{ width: 56 }} />
          )}
        </SafeAreaView>
      </View>

      <SafeAreaView edges={['bottom']} style={styles.sheet}>
        <View style={styles.pillRow}>
          <View style={styles.eyebrow}>
            <Text style={styles.eyebrowText}>{slide.badge}</Text>
          </View>
          <View style={styles.dots}>
            {SLIDES.map((s, i) => (
              <Pressable key={s.key} onPress={() => setIndex(i)}>
                <View style={[styles.dot, i === index && styles.dotActive]} />
              </Pressable>
            ))}
          </View>
        </View>

        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.description}>{slide.description}</Text>

        <View style={styles.actions}>
          {index > 0 ? (
            <Pressable
              onPress={() => setIndex((i) => i - 1)}
              style={styles.backTextBtn}>
              <Text style={styles.backTextLabel}>Back</Text>
            </Pressable>
          ) : null}
          <PrimaryButton
            title={slide.cta}
            onPress={handleNext}
            iconRight="arrow-forward"
            size="lg"
            style={{ flex: 1 }}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  heroWrap: {
    flex: 1,
    backgroundColor: Colors.primaryDark,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFill,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  brandBadge: {
    backgroundColor: 'rgba(16, 58, 53, 0.72)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: 'rgba(216, 190, 145, 0.35)',
  },
  brandBadgeText: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 11.5,
    letterSpacing: 2.2,
    color: Colors.white,
  },
  skipBtn: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.pill,
  },
  skipText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13,
    color: Colors.white,
  },
  sheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -28,
    paddingHorizontal: Spacing.xxl,
    paddingTop: Spacing.xxl,
    paddingBottom: Spacing.xl,
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  eyebrow: {
    backgroundColor: Colors.accentSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  eyebrowText: {
    fontFamily: Typography.bodyBold,
    fontSize: 10.5,
    letterSpacing: 1.2,
    color: '#7C5D29',
  },
  dots: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.borderStrong,
  },
  dotActive: {
    width: 24,
    backgroundColor: Colors.primary,
  },
  title: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 28,
    lineHeight: 35,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  description: {
    fontFamily: Typography.bodyRegular,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxl,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  backTextBtn: {
    height: 54,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backTextLabel: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 14.5,
    color: Colors.textSecondary,
  },
});
