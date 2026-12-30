import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo, ScreenHeader } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

export default function AboutHouseeScreen() {
  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="About HOUSEE" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.heroCard}>
          <BrandLogo size="lg" showTagline />
          <Text style={styles.version}>Version 1.0.0 • Expo React Native Edition</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.heading}>Our Mission</Text>
          <Text style={styles.body}>
            HOUSEE connects property owners and home seekers across India through a calm, trustworthy, and transparent rental experience — with dedicated workflows tailored separately for Tenants and Landlords.
          </Text>
          <Text style={styles.heading}>Built With</Text>
          <Text style={styles.body}>
            • React Native & Expo SDK 58{'\n'}
            • TypeScript & Expo Router{'\n'}
            • Manrope & Inter Typography{'\n'}
            • Persistent AsyncStorage Local Store{'\n'}
            • Bespoke Architectural Real Estate Photography
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.lg },
  heroCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: Spacing.md,
  },
  version: { fontFamily: Typography.bodyMedium, fontSize: 12.5, color: Colors.textMuted },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  heading: { fontFamily: Typography.headingBold, fontSize: 16, color: Colors.primaryDark, marginTop: 4 },
  body: { fontFamily: Typography.bodyRegular, fontSize: 14, lineHeight: 21, color: Colors.textSecondary },
});
