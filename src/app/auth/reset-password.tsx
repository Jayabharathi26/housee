import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PasswordInput, PrimaryButton, ScreenHeader } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';
import { isStrongPassword } from '@/utils/format';

export default function ResetPasswordScreen() {
  const { contact } = useLocalSearchParams<{ contact?: string }>();
  const { resetPasswordByContact, showToast } = useApp();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  const handleUpdate = () => {
    if (!isStrongPassword(password)) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    const res = resetPasswordByContact(contact ?? '', password);
    if (!res.ok) {
      setError(res.error ?? 'Could not update password.');
      return;
    }
    showToast('Password updated! Please sign in.', 'success');
    router.replace('/auth/login');
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Reset Password" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Create New Password</Text>
          <Text style={styles.sub}>
            Set a strong new password for {contact || 'your HOUSEE account'}.
          </Text>
          <PasswordInput
            label="New Password"
            placeholder="Minimum 6 characters"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              if (error) setError('');
            }}
          />
          <PasswordInput
            label="Confirm Password"
            placeholder="Re-enter new password"
            value={confirm}
            onChangeText={(t) => {
              setConfirm(t);
              if (error) setError('');
            }}
            error={error}
          />
          <PrimaryButton
            title="Update Password"
            onPress={handleUpdate}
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
