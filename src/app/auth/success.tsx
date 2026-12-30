import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandLogo, PrimaryButton } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';

export default function RegistrationSuccessScreen() {
  const { currentUser, state } = useApp();
  const role = currentUser?.role ?? state.selectedRole ?? 'tenant';

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.center}>
        <BrandLogo size="sm" />
        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={44} color={Colors.white} />
        </View>
        <Text style={styles.heading}>You’re All Set!</Text>
        <Text style={styles.desc}>
          Your HOUSEE {role === 'owner' ? 'Property Owner' : 'Tenant'} account is ready. Let’s get started.
        </Text>
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          title="Explore HOUSEE"
          iconRight="arrow-forward"
          size="lg"
          onPress={() =>
            router.replace(role === 'owner' ? '/(owner)/dashboard' : '/(tenant)/home')
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: Spacing.xxl,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  checkCircle: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.lg,
    borderWidth: 6,
    borderColor: Colors.successSoft,
  },
  heading: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 28,
    color: Colors.textPrimary,
  },
  desc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 15,
    lineHeight: 22,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
  },
  footer: {
    paddingBottom: Spacing.lg,
  },
});
