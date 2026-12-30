import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTextInput, PrimaryButton, ScreenHeader } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { isValidIndianPhone } from '@/utils/format';

export default function PhoneLoginScreen() {
  const { state } = useApp();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleContinue = () => {
    const digits = phone.replace(/\D/g, '');
    if (!digits) {
      setError('Mobile number is required.');
      return;
    }
    if (!isValidIndianPhone(digits)) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    setError('');
    router.push({ pathname: '/auth/otp', params: { phone: digits } });
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader
        title="Phone Login"
        subtitle={state.selectedRole === 'owner' ? 'Property Owner' : 'Tenant'}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Enter Your Mobile Number</Text>
          <Text style={styles.sub}>
            We’ll send a 6-digit verification code to verify your account securely.
          </Text>

          <AppTextInput
            label="Mobile Number"
            leftPrefix="+91"
            keyboardType="phone-pad"
            maxLength={10}
            placeholder="9876543210"
            value={phone}
            onChangeText={(t) => {
              setPhone(t.replace(/\D/g, ''));
              if (error) setError('');
            }}
            error={error}
            helper="Prototype mode: Use demo OTP 123456 on the next screen."
          />

          <View style={styles.infoBox}>
            <Text style={styles.infoTitle}>Demo Simulation Notice</Text>
            <Text style={styles.infoText}>
              Live SMS OTP gateway is not configured in this local prototype. Enter any valid 10-digit mobile number to proceed to the demo OTP step.
            </Text>
          </View>

          <PrimaryButton
            title="Continue"
            onPress={handleContinue}
            size="lg"
            iconRight="arrow-forward"
            style={{ marginTop: Spacing.xl }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingTop: Spacing.xxl },
  heading: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 25,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs + 2,
  },
  sub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxl,
  },
  infoBox: {
    backgroundColor: Colors.infoSoft,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: 'rgba(84,132,184,0.2)',
  },
  infoTitle: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 12.5,
    color: Colors.info,
    marginBottom: 2,
  },
  infoText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12.5,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
});
