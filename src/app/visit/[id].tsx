import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppTextInput,
  DangerButton,
  EmptyState,
  FilterChip,
  formatStatusLabel,
  getStatusTone,
  PrimaryButton,
  ScreenHeader,
  SecondaryButton,
  StatusBadge,
} from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { resolveImageSource } from '@/data/images';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { VISIT_TIME_SLOTS } from '@/types/models';
import { formatShortDate, getUpcomingDates } from '@/utils/format';

export default function VisitDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, currentUser, updateVisitStatus, showToast } = useApp();
  const visit = state.visits.find((v) => v.id === id);

  const dates = useMemo(() => getUpcomingDates(7), []);
  const [reschedOpen, setReschedOpen] = useState(false);
  const [newDate, setNewDate] = useState(visit?.requestedDate ?? dates[0].value);
  const [newTime, setNewTime] = useState(visit?.requestedTime ?? VISIT_TIME_SLOTS[0]);
  const [note, setNote] = useState(visit?.ownerNote ?? '');

  if (!visit) {
    return (
      <SafeAreaView style={styles.root}>
        <ScreenHeader title="Visit Details" />
        <EmptyState icon="calendar-outline" title="Visit Not Found" description="This visit record no longer exists." />
      </SafeAreaView>
    );
  }

  const property = state.properties.find((p) => p.id === visit.propertyId);
  const isOwner = currentUser?.id === visit.ownerId;
  const otherUser = state.users.find((u) => u.id === (isOwner ? visit.tenantId : visit.ownerId));

  const handleAction = (status: Parameters<typeof updateVisitStatus>[1], opts?: Parameters<typeof updateVisitStatus>[2]) => {
    const res = updateVisitStatus(visit.id, status, opts);
    if (!res.ok) {
      showToast(res.error ?? 'Could not update visit.', 'error');
      return;
    }
    showToast(`Visit ${status}!`, 'success');
    setReschedOpen(false);
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Visit Details" />
      <ScrollView contentContainerStyle={styles.scroll}>
        {property ? (
          <View style={styles.propCard}>
            <Image source={resolveImageSource(property.coverImage)} style={styles.propImg} />
            <View style={{ flex: 1 }}>
              <Text style={styles.propTitle}>{property.title}</Text>
              <Text style={styles.propLoc}>{property.locality}, {property.city}</Text>
            </View>
          </View>
        ) : null}

        <View style={styles.card}>
          <View style={styles.between}>
            <Text style={styles.sectionLabel}>Visit Status</Text>
            <StatusBadge label={formatStatusLabel(visit.status)} tone={getStatusTone(visit.status)} />
          </View>
          <View style={styles.divider} />
          <Text style={styles.detailRow}>
            Date: <Text style={styles.bold}>{formatShortDate(visit.confirmedDate ?? visit.requestedDate)}</Text>
          </Text>
          <Text style={styles.detailRow}>
            Time: <Text style={styles.bold}>{visit.confirmedTime ?? visit.requestedTime}</Text>
          </Text>
          <Text style={styles.detailRow}>
            {isOwner ? 'Visitor' : 'Owner'}: <Text style={styles.bold}>{otherUser?.fullName ?? 'HOUSEE Member'}</Text>
          </Text>
          {otherUser ? (
            <Text style={styles.detailRow}>Phone: +91 {otherUser.phone}</Text>
          ) : null}
          {visit.message ? (
            <View style={styles.noteBox}>
              <Text style={styles.noteLabel}>Tenant Note</Text>
              <Text style={styles.noteText}>{visit.message}</Text>
            </View>
          ) : null}
          {visit.ownerNote ? (
            <View style={[styles.noteBox, { backgroundColor: Colors.primarySoft }]}>
              <Text style={[styles.noteLabel, { color: Colors.primary }]}>Owner Note</Text>
              <Text style={styles.noteText}>{visit.ownerNote}</Text>
            </View>
          ) : null}
        </View>

        {reschedOpen ? (
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>Pick New Date & Time</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginVertical: Spacing.sm }}>
              {dates.map((d) => (
                <FilterChip
                  key={d.value}
                  label={d.label}
                  selected={newDate === d.value}
                  onPress={() => setNewDate(d.value)}
                />
              ))}
            </ScrollView>
            <View style={styles.slots}>
              {VISIT_TIME_SLOTS.map((t) => (
                <FilterChip key={t} label={t} selected={newTime === t} onPress={() => setNewTime(t)} />
              ))}
            </View>
            <AppTextInput
              label="Optional Note"
              placeholder="Share timing details..."
              value={note}
              onChangeText={setNote}
              containerStyle={{ marginTop: Spacing.md }}
            />
            <PrimaryButton
              title="Save Rescheduled Time"
              onPress={() => handleAction('rescheduled', { confirmedDate: newDate, confirmedTime: newTime, ownerNote: note })}
            />
          </View>
        ) : null}

        {isOwner ? (
          <View style={{ gap: Spacing.sm }}>
            {visit.status === 'pending' || visit.status === 'rescheduled' ? (
              <>
                <PrimaryButton
                  title="Confirm Visit"
                  icon="checkmark-circle-outline"
                  onPress={() => handleAction('confirmed', { ownerNote: note || 'Looking forward to meeting you!' })}
                />
                <SecondaryButton
                  title="Suggest Another Time"
                  icon="time-outline"
                  onPress={() => setReschedOpen((r) => !r)}
                />
                <DangerButton
                  title="Reject Visit Request"
                  onPress={() => handleAction('rejected')}
                />
              </>
            ) : null}
            {visit.status === 'confirmed' ? (
              <PrimaryButton
                title="Mark Visit Completed"
                icon="checkmark-done-outline"
                onPress={() => handleAction('completed')}
              />
            ) : null}
          </View>
        ) : (
          <View style={{ gap: Spacing.sm }}>
            {visit.status === 'pending' || visit.status === 'confirmed' || visit.status === 'rescheduled' ? (
              <>
                <SecondaryButton
                  title="Reschedule Visit"
                  icon="time-outline"
                  onPress={() => setReschedOpen((r) => !r)}
                />
                <DangerButton
                  title="Cancel Visit"
                  onPress={() => handleAction('cancelled')}
                />
              </>
            ) : null}
            {property ? (
              <PrimaryButton
                title="View Property"
                onPress={() => router.push(`/property/${property.id}`)}
              />
            ) : null}
          </View>
        )}
      </ScrollView>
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
  },
  propImg: { width: 68, height: 60, borderRadius: Radius.md },
  propTitle: { fontFamily: Typography.headingSemiBold, fontSize: 15, color: Colors.textPrimary },
  propLoc: { fontFamily: Typography.bodyRegular, fontSize: 12.5, color: Colors.textSecondary },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: 6,
  },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionLabel: { fontFamily: Typography.headingBold, fontSize: 15, color: Colors.textPrimary },
  divider: { height: 1, backgroundColor: Colors.border, marginVertical: Spacing.sm },
  detailRow: { fontFamily: Typography.bodyRegular, fontSize: 14, color: Colors.textSecondary },
  bold: { fontFamily: Typography.bodySemiBold, color: Colors.textPrimary },
  noteBox: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.sm,
  },
  noteLabel: { fontFamily: Typography.bodyBold, fontSize: 12, color: Colors.textSecondary, marginBottom: 2 },
  noteText: { fontFamily: Typography.bodyRegular, fontSize: 13.5, color: Colors.textPrimary },
  slots: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
