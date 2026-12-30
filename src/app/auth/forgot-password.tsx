import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTextInput, PrimaryButton, ScreenHeader } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';
import { isValidEmail, isValidIndianPhone } from '@/utils/format';

export default function ForgotPasswordScreen() {
  const { showToast } = useApp();
  const [contact, setContact] = useState('');
  const [error, setError] = useState('');

  const handleSend = () => {
    const clean = contact.trim();
    if (!clean) {
      setError('Enter your registered email or mobile number.');
      return;
    }
    if (!isValidEmail(clean) && !isValidIndianPhone(clean)) {
      setError('Enter a valid email address or 10-digit Indian mobile number.');
      return;
    }
    setError('');
    showToast('Demo reset instructions ready', 'info');
    router.push({ pathname: '/auth/reset-password', params: { contact: clean } });
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Forgot Password" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Reset Your Password</Text>
          <Text style={styles.sub}>
            Enter your registered email address or mobile number to proceed with resetting your password.
          </Text>
          <AppTextInput
            label="Email or Mobile Number"
            leftIcon="mail-outline"
            placeholder="tenant@housee.in or 9876543210"
            autoCapitalize="none"
            value={contact}
            onChangeText={(t) => {
              setContact(t);
              if (error) setError('');
            }}
            error={error}
          />
          <PrimaryButton
            title="Send Reset Instructions"
            onPress={handleSend}
            size="lg"
            style={{ marginTop: Spacing.lg }}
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
    marginBottom: 6,
  },
  sub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxl,
  },
});
