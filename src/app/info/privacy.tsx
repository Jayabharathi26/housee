import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

export default function PrivacyPolicyScreen() {
  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Privacy Policy" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.updated}>Effective: December 2026 (Prototype Notice)</Text>
          <Text style={styles.heading}>1. Local Storage Prototype</Text>
          <Text style={styles.body}>
            This version of HOUSEE operates completely locally on your device using AsyncStorage. No personal details, messages, or property listings are sent to an external server.
          </Text>
          <Text style={styles.heading}>2. Production Data Practices</Text>
          <Text style={styles.body}>
            Before publishing to Google Play or the Apple App Store, connect a secure backend (such as Firebase or Supabase) with encrypted authentication, role-based access control, and explicit user consent flows.
          </Text>
          <Text style={styles.heading}>3. Media Permissions</Text>
          <Text style={styles.body}>
            Photo library access is requested only when property owners upload images for a rental listing.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  updated: { fontFamily: Typography.bodyMedium, fontSize: 12, color: Colors.textMuted },
  heading: { fontFamily: Typography.headingBold, fontSize: 16, color: Colors.primaryDark, marginTop: Spacing.sm },
  body: { fontFamily: Typography.bodyRegular, fontSize: 14, lineHeight: 21, color: Colors.textSecondary },
});
