import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton, ScreenHeader } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

const DEMO_OTP = '123456';

export default function OtpVerificationScreen() {
  const { phone } = useLocalSearchParams<{ phone?: string }>();
  const { state, loginWithPhone, showToast } = useApp();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [timer, setTimer] = useState(30);

  useEffect(() => {
    if (timer <= 0) return;
    const id = setTimeout(() => setTimer((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timer]);

  const handleVerify = () => {
    if (otp.length !== 6) {
      setError('Please enter all 6 digits of the verification code.');
      return;
    }
    if (otp !== DEMO_OTP) {
      setError(`Invalid code. For this prototype, enter demo OTP: ${DEMO_OTP}`);
      return;
    }
    const role = state.selectedRole ?? 'tenant';
    const res = loginWithPhone(phone || '9876543210', role);
    if (res.ok) {
      showToast('Mobile number verified!', 'success');
      router.replace(role === 'owner' ? '/(owner)/dashboard' : '/(tenant)/home');
    } else {
      setError(res.error ?? 'Verification failed.');
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Verify OTP" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Verify Your Number</Text>
          <Text style={styles.sub}>
            Enter the 6-digit verification code sent to{' '}
            <Text style={{ fontFamily: Typography.bodyBold, color: Colors.textPrimary }}>
              +91 {phone || '9876543210'}
            </Text>
          </Text>

          <Pressable onPress={() => router.back()} style={styles.editPhone}>
            <Text style={styles.editPhoneText}>Edit phone number</Text>
          </Pressable>

          <View style={styles.otpBanner}>
            <Text style={styles.otpBannerText}>
              Demo OTP Code: <Text style={styles.otpCode}>{DEMO_OTP}</Text>
            </Text>
            <Pressable onPress={() => { setOtp(DEMO_OTP); setError(''); }}>
              <Text style={styles.autofill}>Auto-fill</Text>
            </Pressable>
          </View>

          <View style={styles.boxesWrap}>
            <TextInput
              value={otp}
              onChangeText={(t) => {
                setOtp(t.replace(/\D/g, '').slice(0, 6));
                if (error) setError('');
              }}
              keyboardType="number-pad"
              maxLength={6}
              autoFocus
              style={styles.hiddenInput}
            />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const char = otp[i] ?? '';
              const active = otp.length === i;
              return (
                <View
                  key={i}
                  pointerEvents="none"
                  style={[styles.box, active && styles.boxActive, char && styles.boxFilled]}>
                  <Text style={styles.boxText}>{char}</Text>
                </View>
              );
            })}
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <PrimaryButton
            title="Verify & Continue"
            onPress={handleVerify}
            size="lg"
            style={{ marginTop: Spacing.xl }}
          />

          <View style={styles.resendRow}>
            {timer > 0 ? (
              <Text style={styles.resendMuted}>Resend OTP in 00:{String(timer).padStart(2, '0')}</Text>
            ) : (
              <Pressable
                onPress={() => {
                  setTimer(30);
                  showToast('Demo OTP resent (123456)', 'info');
                }}>
                <Text style={styles.resendActive}>Resend OTP</Text>
              </Pressable>
            )}
          </View>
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
    fontSize: 26,
    color: Colors.textPrimary,
    marginBottom: Spacing.xs + 2,
  },
  sub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.textSecondary,
  },
  editPhone: {
    alignSelf: 'flex-start',
    marginTop: 6,
    marginBottom: Spacing.xl,
  },
  editPhoneText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13.5,
    color: Colors.primary,
    textDecorationLine: 'underline',
  },
  otpBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.accentSoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.accent,
    marginBottom: Spacing.xl,
  },
  otpBannerText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  otpCode: {
    fontFamily: Typography.headingExtraBold,
    color: Colors.primaryDark,
    letterSpacing: 1.2,
  },
  autofill: {
    fontFamily: Typography.bodyBold,
    fontSize: 13,
    color: Colors.primary,
  },
  boxesWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    position: 'relative',
  },
  hiddenInput: {
    position: 'absolute',
    inset: 0,
    opacity: 0.01,
    zIndex: 2,
  },
  box: {
    flex: 1,
    height: 54,
    borderRadius: Radius.md,
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
  },
  boxFilled: {
    borderColor: Colors.secondary,
    backgroundColor: Colors.primarySoft,
  },
  boxText: {
    fontFamily: Typography.headingBold,
    fontSize: 21,
    color: Colors.primaryDark,
  },
  error: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12.5,
    color: Colors.error,
    marginTop: Spacing.sm,
  },
  resendRow: {
    alignItems: 'center',
    marginTop: Spacing.xl,
  },
  resendMuted: {
    fontFamily: Typography.bodyMedium,
    fontSize: 13.5,
    color: Colors.textMuted,
  },
  resendActive: {
    fontFamily: Typography.bodyBold,
    fontSize: 14,
    color: Colors.primary,
  },
});
