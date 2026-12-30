import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTextInput, PasswordInput, PrimaryButton, ScreenHeader, StatusBadge } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { isValidEmail } from '@/utils/format';

export default function EmailLoginScreen() {
  const { state, loginWithEmail, updateSettings, showToast } = useApp();
  const role = state.selectedRole ?? 'tenant';
  const [email, setEmail] = useState(role === 'owner' ? 'owner@housee.in' : 'tenant@housee.in');
  const [password, setPassword] = useState('password123');
  const [remember, setRemember] = useState(state.settings.rememberLogin);
  const [error, setError] = useState('');

  const handleLogin = () => {
    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Password is required.');
      return;
    }
    const res = loginWithEmail(email, password, role);
    if (!res.ok) {
      setError(res.error ?? 'Unable to login.');
      return;
    }
    updateSettings({ rememberLogin: remember });
    showToast(`Welcome back, ${res.user?.fullName.split(' ')[0]}!`, 'success');
    router.replace(role === 'owner' ? '/(owner)/dashboard' : '/(tenant)/home');
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader
        title="Sign In"
        subtitle={role === 'owner' ? 'Property Owner Console' : 'Tenant App'}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <StatusBadge
            label={role === 'owner' ? 'Role: Property Owner' : 'Role: Tenant'}
            tone={role === 'owner' ? 'accent' : 'primary'}
            style={{ marginBottom: Spacing.md }}
          />
          <Text style={styles.heading}>Welcome Back</Text>
          <Text style={styles.sub}>Log in with your email and password to continue.</Text>

          <AppTextInput
            label="Email Address"
            leftIcon="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="you@example.com"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (error) setError('');
            }}
          />

          <PasswordInput
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              if (error) setError('');
            }}
          />

          <View style={styles.optionsRow}>
            <Pressable
              onPress={() => setRemember((r) => !r)}
              style={styles.rememberRow}>
              <Ionicons
                name={remember ? 'checkbox' : 'square-outline'}
                size={20}
                color={remember ? Colors.primary : Colors.textMuted}
              />
              <Text style={styles.rememberText}>Remember login</Text>
            </Pressable>
            <Pressable onPress={() => router.push('/auth/forgot-password')}>
              <Text style={styles.forgotText}>Forgot password?</Text>
            </Pressable>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <PrimaryButton
            title="Login"
            onPress={handleLogin}
            size="lg"
            style={{ marginTop: Spacing.lg }}
          />

          <Pressable
            onPress={() => router.push('/auth/register')}
            style={styles.footerLink}>
            <Text style={styles.footerText}>
              Don’t have an account? <Text style={styles.footerBold}>Create Account</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingTop: Spacing.xl },
  heading: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 26,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  sub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    color: Colors.textSecondary,
    marginBottom: Spacing.xxl,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rememberText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  forgotText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.errorSoft,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
  },
  errorText: {
    flex: 1,
    fontFamily: Typography.bodyMedium,
    fontSize: 13,
    color: Colors.error,
  },
  footerLink: {
    alignItems: 'center',
    marginTop: Spacing.xxl,
  },
  footerText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14,
    color: Colors.textSecondary,
  },
  footerBold: {
    fontFamily: Typography.bodyBold,
    color: Colors.primary,
  },
});
