import { router } from 'expo-router';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTextInput, PrimaryButton, ProfileAvatar, ScreenHeader } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Spacing } from '@/theme/tokens';
import { isValidEmail, isValidIndianPhone } from '@/utils/format';

export default function EditProfileScreen() {
  const { currentUser, updateProfile, showToast } = useApp();
  const isOwner = currentUser?.role === 'owner';

  const [fullName, setFullName] = useState(currentUser?.fullName ?? '');
  const [email, setEmail] = useState(currentUser?.email ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [location, setLocation] = useState(
    (isOwner ? currentUser?.address : currentUser?.preferredLocation) ?? ''
  );
  const [error, setError] = useState('');

  const handleSave = () => {
    if (fullName.trim().length < 2) {
      setError('Full name is required.');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    if (!isValidIndianPhone(phone)) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.replace(/\D/g, ''),
      ...(isOwner ? { address: location.trim() } : { preferredLocation: location.trim() }),
    });
    showToast('Profile updated!', 'success');
    router.back();
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Edit Profile" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.avatarWrap}>
            <ProfileAvatar name={fullName} size={86} verified={currentUser?.isVerified} dark />
          </View>
          <AppTextInput label="Full Name" value={fullName} onChangeText={setFullName} leftIcon="person-outline" />
          <AppTextInput
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            leftIcon="mail-outline"
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <AppTextInput
            label="Mobile Number"
            leftPrefix="+91"
            maxLength={10}
            keyboardType="phone-pad"
            value={phone}
            onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
          />
          <AppTextInput
            label={isOwner ? 'Address' : 'Preferred Location'}
            leftIcon="location-outline"
            value={location}
            onChangeText={setLocation}
            placeholder={isOwner ? 'Adyar, Chennai' : 'Chennai / Bengaluru'}
            error={error}
          />
          <PrimaryButton title="Save Changes" size="lg" onPress={handleSave} style={{ marginTop: Spacing.lg }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.xl },
  avatarWrap: { alignItems: 'center', marginBottom: Spacing.xxl },
});
