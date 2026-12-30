import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo, PrimaryButton } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { UserRole } from '@/types/models';

export default function RoleSelectScreen() {
  const { state, setSelectedRole } = useApp();
  const [role, setRole] = useState<UserRole | null>(state.selectedRole);

  const handleContinue = (targetRole: UserRole) => {
    setSelectedRole(targetRole);
    router.push('/auth/welcome');
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.logoWrap}>
          <BrandLogo size="sm" />
        </View>

        <Text style={styles.heading}>How Would You Like to Use HOUSEE?</Text>
        <Text style={styles.sub}>
          Choose the experience that best suits your needs. You can always switch accounts later.
        </Text>

        {/* Tenant Card */}
        <Pressable
          onPress={() => setRole('tenant')}
          style={[styles.card, role === 'tenant' && styles.cardSelected]}>
          <View style={styles.cardTop}>
            <View style={[styles.iconBox, role === 'tenant' && styles.iconBoxSelected]}>
              <Ionicons
                name="search"
                size={24}
                color={role === 'tenant' ? Colors.white : Colors.primary}
              />
            </View>
            <View style={[styles.radio, role === 'tenant' && styles.radioSelected]}>
              {role === 'tenant' ? <View style={styles.radioInner} /> : null}
            </View>
          </View>
          <Text style={styles.cardTitle}>I’m Looking for a Home</Text>
          <Text style={styles.cardDesc}>
            Explore rental properties, connect with owners and find your perfect home.
          </Text>
          <View style={styles.perks}>
            <Text style={styles.perk}>• Smart filters & INR budget search</Text>
            <Text style={styles.perk}>• Save wishlist & schedule property visits</Text>
          </View>
          <PrimaryButton
            title="Continue as Tenant"
            onPress={() => handleContinue('tenant')}
            iconRight="arrow-forward"
            size="sm"
            style={{
              marginTop: Spacing.md,
              backgroundColor: role === 'tenant' ? Colors.primary : Colors.primarySoft,
            }}
            textStyle={{ color: role === 'tenant' ? Colors.white : Colors.primary }}
          />
        </Pressable>

        {/* Owner Card */}
        <Pressable
          onPress={() => setRole('owner')}
          style={[styles.card, role === 'owner' && styles.cardSelected]}>
          <View style={styles.cardTop}>
            <View style={[styles.iconBox, role === 'owner' && styles.iconBoxSelected]}>
              <Ionicons
                name="business"
                size={24}
                color={role === 'owner' ? Colors.white : Colors.primary}
              />
            </View>
            <View style={[styles.radio, role === 'owner' && styles.radioSelected]}>
              {role === 'owner' ? <View style={styles.radioInner} /> : null}
            </View>
          </View>
          <Text style={styles.cardTitle}>I Own a Property</Text>
          <Text style={styles.cardDesc}>
            List your property, manage enquiries and connect with potential tenants.
          </Text>
          <View style={styles.perks}>
            <Text style={styles.perk}>• 6-step guided listing wizard & drafts</Text>
            <Text style={styles.perk}>• Manage enquiries, visits & tenant chat</Text>
          </View>
          <PrimaryButton
            title="Continue as Owner"
            onPress={() => handleContinue('owner')}
            iconRight="arrow-forward"
            size="sm"
            style={{
              marginTop: Spacing.md,
              backgroundColor: role === 'owner' ? Colors.primary : Colors.primarySoft,
            }}
            textStyle={{ color: role === 'owner' ? Colors.white : Colors.primary }}
          />
        </Pressable>

        <Text style={styles.note}>
          Note: Separate dashboards & workflows are tailored for each role.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  logoWrap: {
    alignItems: 'flex-start',
    marginBottom: Spacing.xxl,
  },
  heading: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 26,
    lineHeight: 33,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  sub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    borderWidth: 1.5,
    borderColor: Colors.border,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    ...Shadows.soft,
  },
  cardSelected: {
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
    ...Shadows.card,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  iconBox: {
    width: 50,
    height: 50,
    borderRadius: Radius.card,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSelected: {
    backgroundColor: Colors.primary,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: {
    borderColor: Colors.primary,
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: Colors.primary,
  },
  cardTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 19,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  cardDesc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  perks: {
    gap: 3,
    marginTop: 2,
  },
  perk: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12.5,
    color: Colors.primary,
  },
  note: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
});
