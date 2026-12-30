import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton, ProfileAvatar, ScreenHeader, SecondaryButton } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { resolveImageSource } from '@/data/images';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { formatINR, makeConversationId } from '@/utils/format';

export default function ContactOwnerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, currentUser, showToast } = useApp();
  const property = state.properties.find((p) => p.id === id);
  const owner = state.users.find((u) => u.id === property?.ownerId);

  if (!property || !owner) {
    return (
      <SafeAreaView style={styles.root}>
        <ScreenHeader title="Contact Owner" />
      </SafeAreaView>
    );
  }

  const handleCall = () => {
    Linking.openURL(`tel:+91${owner.phone}`).catch(() => {
      showToast(`Simulated call to +91 ${owner.phone}`, 'info');
    });
  };

  const handleChat = () => {
    const convId = makeConversationId(currentUser?.id ?? 'guest', owner.id, property.id);
    router.push({
      pathname: `/messages/${convId}`,
      params: { propertyId: property.id, otherUserId: owner.id },
    });
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Contact Owner" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.propCard}>
          <Image source={resolveImageSource(property.coverImage)} style={styles.propImg} />
          <View style={{ flex: 1 }}>
            <Text style={styles.propTitle}>{property.title}</Text>
            <Text style={styles.propLoc}>
              {property.locality}, {property.city}
            </Text>
            <Text style={styles.propRent}>{formatINR(property.rent)}/month</Text>
          </View>
        </View>

        <View style={styles.ownerCard}>
          <ProfileAvatar name={owner.fullName} size={74} verified={owner.isVerified} dark />
          <Text style={styles.ownerName}>{owner.fullName}</Text>
          <Text style={styles.ownerSub}>
            {owner.isVerified ? 'Verified Property Owner (Demo)' : 'Property Owner'}
          </Text>
          <Text style={styles.phone}>+91 {owner.phone}</Text>
          <Text style={styles.email}>{owner.email}</Text>
        </View>

        <View style={{ gap: Spacing.md }}>
          <PrimaryButton
            title="Start In-App Chat"
            icon="chatbubble-ellipses-outline"
            size="lg"
            onPress={handleChat}
          />
          <SecondaryButton
            title="Call Owner"
            icon="call-outline"
            size="lg"
            onPress={handleCall}
          />
          <SecondaryButton
            title="Send Formal Enquiry"
            icon="mail-outline"
            onPress={() =>
              router.push({ pathname: '/property/enquiry', params: { id: property.id } })
            }
          />
          <SecondaryButton
            title="Schedule a Visit"
            icon="calendar-outline"
            onPress={() =>
              router.push({ pathname: '/property/schedule-visit', params: { id: property.id } })
            }
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.lg },
  propCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    padding: Spacing.md,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.soft,
  },
  propImg: { width: 76, height: 68, borderRadius: Radius.md },
  propTitle: { fontFamily: Typography.headingSemiBold, fontSize: 15, color: Colors.textPrimary },
  propLoc: { fontFamily: Typography.bodyRegular, fontSize: 12.5, color: Colors.textSecondary },
  propRent: { fontFamily: Typography.headingBold, fontSize: 14.5, color: Colors.primary, marginTop: 2 },
  ownerCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xxl,
    alignItems: 'center',
    gap: 6,
    ...Shadows.soft,
  },
  ownerName: { fontFamily: Typography.headingExtraBold, fontSize: 21, color: Colors.textPrimary, marginTop: 6 },
  ownerSub: { fontFamily: Typography.bodyMedium, fontSize: 13, color: Colors.success },
  phone: { fontFamily: Typography.headingBold, fontSize: 16, color: Colors.primary, marginTop: 4 },
  email: { fontFamily: Typography.bodyRegular, fontSize: 13, color: Colors.textSecondary },
});
