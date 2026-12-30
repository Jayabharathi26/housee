import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/ui';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

export default function TermsScreen() {
  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Terms & Conditions" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.updated}>Effective: December 2026 (Prototype Notice)</Text>
          <Text style={styles.heading}>1. Demo Listings & Pricing</Text>
          <Text style={styles.body}>
            All rental properties, INR pricing, landlord names, and verification badges included in this local build are sample data for portfolio demonstration only.
          </Text>
          <Text style={styles.heading}>2. Tenant & Owner Responsibilities</Text>
          <Text style={styles.body}>
            Property owners are expected to publish accurate rental terms, availability dates, and genuine photos. Tenants should verify property ownership and lease documentation prior to any financial transaction.
          </Text>
          <Text style={styles.heading}>3. Visit Scheduling</Text>
          <Text style={styles.body}>
            Scheduling a property visit sends a request to the owner; visits are confirmed only after owner approval.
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
