import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTextInput, PasswordInput, PrimaryButton, ScreenHeader, StatusBadge } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';
import { isStrongPassword, isValidEmail, isValidIndianPhone } from '@/utils/format';

export default function RegisterScreen() {
  const { state, registerUser } = useApp();
  const role = state.selectedRole ?? 'tenant';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    if (fullName.trim().length < 2) next.fullName = 'Please enter your full name.';
    if (!isValidEmail(email)) next.email = 'Enter a valid email address.';
    if (!isValidIndianPhone(phone)) next.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (!isStrongPassword(password)) next.password = 'Password must be at least 6 characters.';
    if (confirmPassword !== password) next.confirmPassword = 'Passwords do not match.';
    if (!accepted) next.terms = 'Please accept the Terms & Conditions to continue.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const res = registerUser({ fullName, email, phone, password, role });
    if (!res.ok) {
      setErrors({ email: res.error ?? 'Could not create account.' });
      return;
    }
    router.replace('/auth/success');
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader
        title="Create Account"
        subtitle={role === 'owner' ? 'Register as Property Owner' : 'Register as Tenant'}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <StatusBadge
            label={role === 'owner' ? 'Property Owner Onboarding' : 'Tenant Onboarding'}
            tone={role === 'owner' ? 'accent' : 'primary'}
            style={{ marginBottom: Spacing.md }}
          />
          <Text style={styles.heading}>Join HOUSEE</Text>
          <Text style={styles.sub}>Fill in your details to get started in seconds.</Text>

          <AppTextInput
            label="Full Name"
            leftIcon="person-outline"
            placeholder="e.g., Priya Nair"
            value={fullName}
            onChangeText={setFullName}
            error={errors.fullName}
          />

          <AppTextInput
            label="Email Address"
            leftIcon="mail-outline"
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="priya@example.com"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
          />

          <AppTextInput
            label="Mobile Number"
            leftPrefix="+91"
            keyboardType="phone-pad"
            maxLength={10}
            placeholder="9876543210"
            value={phone}
            onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
            error={errors.phone}
          />

          <PasswordInput
            label="Password"
            placeholder="Minimum 6 characters"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
          />

          <PasswordInput
            label="Confirm Password"
            placeholder="Re-enter password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            error={errors.confirmPassword}
          />

          <Pressable
            onPress={() => {
              setAccepted((a) => !a);
              if (errors.terms) setErrors((e) => ({ ...e, terms: '' }));
            }}
            style={styles.termsRow}>
            <Ionicons
              name={accepted ? 'checkbox' : 'square-outline'}
              size={22}
              color={accepted ? Colors.primary : Colors.textMuted}
            />
            <Text style={styles.termsText}>
              I agree to the{' '}
              <Text
                style={styles.link}
                onPress={() => router.push('/info/terms')}>
                Terms & Conditions
              </Text>{' '}
              and{' '}
              <Text
                style={styles.link}
                onPress={() => router.push('/info/privacy')}>
                Privacy Policy
              </Text>
              .
            </Text>
          </Pressable>
          {errors.terms ? <Text style={styles.errorText}>{errors.terms}</Text> : null}

          <PrimaryButton
            title="Create Account"
            onPress={handleSubmit}
            size="lg"
            style={{ marginTop: Spacing.xl }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl, paddingBottom: Spacing.huge },
  heading: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 25,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  sub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginTop: 4,
  },
  termsText: {
    flex: 1,
    fontFamily: Typography.bodyRegular,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  link: {
    color: Colors.primary,
    fontFamily: Typography.bodySemiBold,
    textDecorationLine: 'underline',
  },
  errorText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12,
    color: Colors.error,
    marginTop: 4,
  },
});
