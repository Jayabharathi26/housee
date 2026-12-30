import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppTextInput,
  DangerButton,
  EmptyState,
  formatStatusLabel,
  getStatusTone,
  PrimaryButton,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
} from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { resolveImageSource } from '@/data/images';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { formatINR, formatShortDate, makeConversationId } from '@/utils/format';

export default function EnquiryDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, currentUser, respondToEnquiry, updateEnquiryStatus, showToast } = useApp();
  const enquiry = state.enquiries.find((e) => e.id === id);
  const [reply, setReply] = useState(enquiry?.ownerResponse ?? '');

  if (!enquiry) {
    return (
      <SafeAreaView style={styles.root}>
        <ScreenHeader title="Enquiry Details" />
        <EmptyState
          icon="mail-outline"
          title="Enquiry Not Found"
          description="This enquiry may have been deleted."
        />
      </SafeAreaView>
    );
  }

  const property = state.properties.find((p) => p.id === enquiry.propertyId);
  const isOwner = currentUser?.id === enquiry.ownerId;
  const otherUserId = isOwner ? enquiry.tenantId : enquiry.ownerId;
  const convId = makeConversationId(enquiry.tenantId, enquiry.ownerId, enquiry.propertyId);

  const openChat = () => {
    router.push({
      pathname: `/messages/${convId}`,
      params: { propertyId: enquiry.propertyId, otherUserId },
    });
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Enquiry Details" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {property ? (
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
          ) : null}

          <View style={styles.card}>
            <View style={styles.between}>
              <Text style={styles.sectionLabel}>Status</Text>
              <StatusBadge
                label={formatStatusLabel(enquiry.status)}
                tone={getStatusTone(enquiry.status)}
              />
            </View>
            <Text style={styles.metaLine}>
              Submitted on {formatShortDate(enquiry.createdAt)}
            </Text>
            <Text style={styles.metaLine}>
              Preferred Move-in: {formatShortDate(enquiry.moveInDate)} • {enquiry.occupants} occupant(s)
            </Text>

            <View style={styles.divider} />
            <Text style={styles.sectionLabel}>
              {isOwner ? `From: ${enquiry.tenantName}` : 'Your Enquiry Message'}
            </Text>
            {isOwner ? (
              <Text style={styles.metaLine}>
                +91 {enquiry.tenantPhone} • {enquiry.tenantEmail}
              </Text>
            ) : null}
            <Text style={styles.msgBody}>{enquiry.message}</Text>

            {enquiry.ownerResponse ? (
              <>
                <View style={styles.divider} />
                <Text style={[styles.sectionLabel, { color: Colors.primary }]}>Owner Response</Text>
                <Text style={styles.responseBody}>{enquiry.ownerResponse}</Text>
              </>
            ) : null}
          </View>

          {isOwner ? (
            <View style={styles.card}>
              <AppTextInput
                label="Respond to Tenant"
                placeholder="Write a helpful reply regarding rent, visit timings, or deposit..."
                value={reply}
                onChangeText={setReply}
                multiline
              />
              <View style={{ gap: Spacing.sm }}>
                <PrimaryButton
                  title="Send Response"
                  onPress={() => {
                    if (!reply.trim()) {
                      showToast('Please write a response first.', 'warning');
                      return;
                    }
                    respondToEnquiry(enquiry.id, reply, 'responded');
                    showToast('Response sent to tenant!', 'success');
                  }}
                />
                <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
                  <SecondaryButton
                    title="Accept Enquiry"
                    size="sm"
                    onPress={() => {
                      respondToEnquiry(enquiry.id, reply || 'Your enquiry has been accepted. Let us schedule a visit!', 'accepted');
                      showToast('Enquiry accepted', 'success');
                    }}
                    style={{ flex: 1 }}
                  />
                  <DangerButton
                    title="Reject"
                    size="sm"
                    onPress={() => {
                      updateEnquiryStatus(enquiry.id, 'rejected');
                      showToast('Enquiry rejected', 'info');
                    }}
                    style={{ flex: 0.6 }}
                  />
                </View>
                <SecondaryButton
                  title="Close Enquiry"
                  size="sm"
                  onPress={() => {
                    updateEnquiryStatus(enquiry.id, 'closed');
                    showToast('Enquiry closed', 'info');
                  }}
                />
              </View>
            </View>
          ) : null}

          <View style={{ gap: Spacing.sm }}>
            <PrimaryButton
              title={isOwner ? 'Start Chat with Tenant' : 'Chat with Owner'}
              icon="chatbubble-ellipses-outline"
              onPress={openChat}
            />
            {!isOwner && property ? (
              <SecondaryButton
                title="Schedule Property Visit"
                icon="calendar-outline"
                onPress={() =>
                  router.push({ pathname: '/property/schedule-visit', params: { id: property.id } })
                }
              />
            ) : null}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: Spacing.huge },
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
  propImg: { width: 72, height: 64, borderRadius: Radius.md },
  propTitle: { fontFamily: Typography.headingSemiBold, fontSize: 15, color: Colors.textPrimary },
  propLoc: { fontFamily: Typography.bodyRegular, fontSize: 12.5, color: Colors.textSecondary },
  propRent: { fontFamily: Typography.headingBold, fontSize: 14, color: Colors.primary },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: 6,
  },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionLabel: { fontFamily: Typography.headingBold, fontSize: 14.5, color: Colors.textPrimary },
  metaLine: { fontFamily: Typography.bodyRegular, fontSize: 13, color: Colors.textSecondary },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.sm },
  msgBody: { fontFamily: Typography.bodyRegular, fontSize: 14.5, lineHeight: 21, color: Colors.textPrimary },
  responseBody: {
    fontFamily: Typography.bodyMedium,
    fontSize: 14.5,
    lineHeight: 21,
    color: Colors.primaryDark,
    backgroundColor: Colors.primarySoft,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
});
