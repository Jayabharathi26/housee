import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  AppTextInput,
  FilterChip,
  PrimaryButton,
  ScreenHeader,
  SecondaryButton,
} from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { VISIT_TIME_SLOTS } from '@/types/models';
import { getUpcomingDates } from '@/utils/format';

export default function ScheduleVisitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, requestVisit, showToast } = useApp();
  const property = state.properties.find((p) => p.id === id);

  const dates = useMemo(() => getUpcomingDates(10), []);
  const [selectedDate, setSelectedDate] = useState(dates[0].value);
  const [selectedTime, setSelectedTime] = useState(VISIT_TIME_SLOTS[1]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleRequest = () => {
    if (!property) return;
    const res = requestVisit({
      propertyId: property.id,
      requestedDate: selectedDate,
      requestedTime: selectedTime,
      message,
    });
    if (!res.ok) {
      setError(res.error ?? 'Could not schedule visit.');
      return;
    }
    showToast('Visit request sent to owner!', 'success');
    setDone(true);
  };

  if (done) {
    return (
      <SafeAreaView style={styles.root}>
        <View style={styles.successWrap}>
          <View style={styles.successCircle}>
            <Ionicons name="calendar" size={38} color={Colors.white} />
          </View>
          <Text style={styles.successTitle}>Visit Requested!</Text>
          <Text style={styles.successDesc}>
            You requested to tour “{property?.title}” on {selectedDate} at {selectedTime}. We’ll notify you once the owner confirms.
          </Text>
          <View style={{ width: '100%', gap: Spacing.md, marginTop: Spacing.xl }}>
            <PrimaryButton
              title="Track Visit Status"
              onPress={() => router.replace('/(tenant)/enquiries')}
            />
            <SecondaryButton title="Back to Property" onPress={() => router.back()} />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Schedule Visit" subtitle={property?.title} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.label}>Select Preferred Date</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: Spacing.md }}>
          {dates.map((d) => {
            const active = selectedDate === d.value;
            return (
              <Pressable
                key={d.value}
                onPress={() => {
                  setSelectedDate(d.value);
                  setError('');
                }}
                style={[styles.dateCard, active && styles.dateCardActive]}>
                <Text style={[styles.dayText, active && { color: 'rgba(255,255,255,0.8)' }]}>
                  {d.day}
                </Text>
                <Text style={[styles.dateNum, active && { color: Colors.white }]}>{d.dateNum}</Text>
                <Text style={[styles.monthText, active && { color: Colors.accent }]}>
                  {d.label.split(' ')[1]}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={styles.label}>Select Time Slot</Text>
        <View style={styles.slotsGrid}>
          {VISIT_TIME_SLOTS.map((slot) => {
            const isBooked = state.visits.some(
              (v) =>
                v.propertyId === property?.id &&
                (v.confirmedDate ?? v.requestedDate) === selectedDate &&
                (v.confirmedTime ?? v.requestedTime) === slot &&
                (v.status === 'confirmed' || v.status === 'pending')
            );
            return (
              <FilterChip
                key={slot}
                label={isBooked ? `${slot} (Booked)` : slot}
                selected={selectedTime === slot && !isBooked}
                onPress={() => {
                  if (isBooked) {
                    setError('This slot is already reserved. Please pick another time.');
                    return;
                  }
                  setSelectedTime(slot);
                  setError('');
                }}
              />
            );
          })}
        </View>

        <AppTextInput
          label="Additional Note (Optional)"
          placeholder="e.g., I'd like to check parking space and balcony sunlight."
          value={message}
          onChangeText={setMessage}
          multiline
          containerStyle={{ marginTop: Spacing.lg }}
        />

        {error ? (
          <View style={styles.errBox}>
            <Text style={styles.errText}>{error}</Text>
          </View>
        ) : null}

        <PrimaryButton
          title="Request Visit"
          icon="calendar-outline"
          size="lg"
          onPress={handleRequest}
          style={{ marginTop: Spacing.lg }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.huge },
  label: {
    fontFamily: Typography.headingBold,
    fontSize: 15.5,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
    marginTop: Spacing.sm,
  },
  dateCard: {
    width: 68,
    paddingVertical: Spacing.md,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: 2,
  },
  dateCardActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dayText: { fontFamily: Typography.bodyMedium, fontSize: 11.5, color: Colors.textSecondary },
  dateNum: { fontFamily: Typography.headingExtraBold, fontSize: 20, color: Colors.textPrimary },
  monthText: { fontFamily: Typography.bodySemiBold, fontSize: 11, color: Colors.primary },
  slotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  errBox: {
    backgroundColor: Colors.errorSoft,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.sm,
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
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: Colors.primarySoft,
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
