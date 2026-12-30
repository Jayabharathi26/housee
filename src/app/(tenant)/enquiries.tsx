import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, EnquiryCard, FilterChip, VisitCard } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

const ENQUIRY_TABS = ['all', 'pending', 'responded', 'closed'] as const;
const VISIT_TABS = ['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const;

export default function TenantEnquiriesScreen() {
  const { state, currentUser } = useApp();
  const [section, setSection] = useState<'enquiries' | 'visits'>('enquiries');
  const [enqFilter, setEnqFilter] = useState<string>('all');
  const [visitFilter, setVisitFilter] = useState<string>('all');

  const myEnquiries = useMemo(() => {
    const base = state.enquiries.filter((e) => e.tenantId === currentUser?.id);
    if (enqFilter === 'all') return base;
    if (enqFilter === 'responded') {
      return base.filter((e) =>
        ['responded', 'accepted', 'visit_requested', 'visit_confirmed'].includes(e.status)
      );
    }
    if (enqFilter === 'closed') {
      return base.filter((e) => ['closed', 'rejected'].includes(e.status));
    }
    return base.filter((e) => e.status === enqFilter);
  }, [state.enquiries, currentUser, enqFilter]);

  const myVisits = useMemo(() => {
    const base = state.visits.filter((v) => v.tenantId === currentUser?.id);
    if (visitFilter === 'all') return base;
    return base.filter((v) => v.status === visitFilter);
  }, [state.visits, currentUser, visitFilter]);

  const getOwnerName = (ownerId: string) =>
    state.users.find((u) => u.id === ownerId)?.fullName ?? 'Property Owner';
  const getProperty = (propId: string) => state.properties.find((p) => p.id === propId);

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Activity</Text>
        <View style={styles.segment}>
          <Pressable
            onPress={() => setSection('enquiries')}
            style={[styles.segBtn, section === 'enquiries' && styles.segActive]}>
            <Text style={[styles.segText, section === 'enquiries' && styles.segTextActive]}>
              My Enquiries ({state.enquiries.filter((e) => e.tenantId === currentUser?.id).length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setSection('visits')}
            style={[styles.segBtn, section === 'visits' && styles.segActive]}>
            <Text style={[styles.segText, section === 'visits' && styles.segTextActive]}>
              My Visits ({state.visits.filter((v) => v.tenantId === currentUser?.id).length})
            </Text>
          </Pressable>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingTop: Spacing.md }}>
          {section === 'enquiries'
            ? ENQUIRY_TABS.map((t) => (
                <FilterChip
                  key={t}
                  label={t.charAt(0).toUpperCase() + t.slice(1)}
                  selected={enqFilter === t}
                  onPress={() => setEnqFilter(t)}
                />
              ))
            : VISIT_TABS.map((t) => (
                <FilterChip
                  key={t}
                  label={t.charAt(0).toUpperCase() + t.slice(1)}
                  selected={visitFilter === t}
                  onPress={() => setVisitFilter(t)}
                />
              ))}
        </ScrollView>
      </View>

      {section === 'enquiries' ? (
        <FlatList
          data={myEnquiries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <EnquiryCard
              enquiry={item}
              property={getProperty(item.propertyId)}
              personName={getOwnerName(item.ownerId)}
              onPress={() => router.push(`/enquiry/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="mail-open-outline"
              title="No Enquiries Yet"
              description="Send an enquiry from any property page to connect directly with the owner."
              actionLabel="Browse Properties"
              onAction={() => router.push('/(tenant)/explore')}
            />
          }
        />
      ) : (
        <FlatList
          data={myVisits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <VisitCard
              visit={item}
              property={getProperty(item.propertyId)}
              personName={getOwnerName(item.ownerId)}
              onPress={() => router.push(`/visit/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="calendar-outline"
              title="No Scheduled Visits"
              description="Pick a preferred date and time slot on any listing to schedule a house tour."
              actionLabel="Find a Home"
              onAction={() => router.push('/(tenant)/explore')}
            />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 23,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
    padding: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: Radius.sm,
    alignItems: 'center',
  },
  segActive: {
    backgroundColor: Colors.card,
  },
  segText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  segTextActive: {
    color: Colors.primary,
  },
  list: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
});
