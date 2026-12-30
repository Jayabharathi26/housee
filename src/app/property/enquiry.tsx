import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTextInput, PrimaryButton, ScreenHeader, SecondaryButton } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { isValidEmail, isValidIndianPhone } from '@/utils/format';

export default function SendEnquiryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, currentUser, submitEnquiry, showToast } = useApp();
  const property = state.properties.find((p) => p.id === id);

  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [moveInDate, setMoveInDate] = useState(
    new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]
  );
  const [occupants, setOccupants] = useState('2');
  const [message, setMessage] = useState(
    "Hi, I'm interested in this property. Could you please share more details?"
  );
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = () => {
    if (!property) return;
    if (fullName.trim().length < 2) {
      setError('Full name is required.');
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (!message.trim()) {
      setError('Please include a message to the owner.');
      return;
    }
    const res = submitEnquiry({
      propertyId: property.id,
      fullName,
      phone,
      email,
      moveInDate,
      occupants: Math.max(1, Number(occupants) || 1),
      message,
    });
    if (!res.ok) {
      setError(res.error ?? 'Could not submit enquiry.');
      return;
    }
    showToast('Enquiry sent to property owner!', 'success');
    setSent(true);
  };

  if (sent) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.successWrap}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark" size={40} color={Colors.white} />
          </View>
          <Text style={styles.successTitle}>Enquiry Sent!</Text>
          <Text style={styles.successDesc}>
            Your enquiry for “{property?.title}” has been delivered to the owner. You can track status updates under My Enquiries.
          </Text>
          <View style={{ width: '100%', gap: Spacing.md, marginTop: Spacing.xl }}>
            <PrimaryButton
              title="View My Enquiries"
              onPress={() => router.replace('/(tenant)/enquiries')}
            />
            <SecondaryButton
              title="Back to Property"
              onPress={() => router.back()}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Send Enquiry" subtitle={property?.title} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <AppTextInput label="Full Name" value={fullName} onChangeText={setFullName} leftIcon="person-outline" />
          <AppTextInput
            label="Phone Number"
            leftPrefix="+91"
            keyboardType="phone-pad"
            maxLength={10}
            value={phone}
            onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
          />
          <AppTextInput
            label="Email Address"
            leftIcon="mail-outline"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
          />
          <View style={{ flexDirection: 'row', gap: Spacing.md }}>
            <AppTextInput
              label="Move-in Date"
              value={moveInDate}
              onChangeText={setMoveInDate}
              placeholder="YYYY-MM-DD"
              containerStyle={{ flex: 1 }}
            />
            <AppTextInput
              label="Occupants"
              keyboardType="number-pad"
              value={occupants}
              onChangeText={setOccupants}
              containerStyle={{ flex: 0.6 }}
            />
          </View>
          <AppTextInput
            label="Message to Owner"
            value={message}
            onChangeText={setMessage}
            multiline
            style={{ minHeight: 110 }}
          />
          {error ? (
            <View style={styles.errBox}>
              <Text style={styles.errText}>{error}</Text>
            </View>
          ) : null}
          <PrimaryButton
            title="Send Enquiry"
            icon="send-outline"
            size="lg"
            onPress={handleSubmit}
            style={{ marginTop: Spacing.md }}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.huge },
  errBox: {
    backgroundColor: Colors.errorSoft,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
  },
  errText: { fontFamily: Typography.bodyMedium, fontSize: 13, color: Colors.error },
  successWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  successCircle: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: Colors.successSoft,
    marginBottom: Spacing.xl,
  },
  successTitle: { fontFamily: Typography.headingExtraBold, fontSize: 25, color: Colors.textPrimary, marginBottom: 8 },
  successDesc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
