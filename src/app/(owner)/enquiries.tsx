import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, EnquiryCard, FilterChip, VisitCard } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

const ENQ_TABS = ['all', 'pending', 'responded', 'closed'] as const;
const VISIT_TABS = ['all', 'pending', 'confirmed', 'completed', 'cancelled'] as const;

export default function OwnerEnquiriesScreen() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const { state, currentUser } = useApp();
  const [section, setSection] = useState<'enquiries' | 'visits'>(tab === 'visits' ? 'visits' : 'enquiries');
  const [statusFilter, setStatusFilter] = useState('all');
  const [propertyFilter, setPropertyFilter] = useState('all');

  useEffect(() => {
    if (tab === 'visits') setSection('visits');
  }, [tab]);

  const ownerProps = useMemo(
    () => state.properties.filter((p) => p.ownerId === currentUser?.id),
    [state.properties, currentUser]
  );

  const enquiries = useMemo(() => {
    let base = state.enquiries.filter((e) => e.ownerId === currentUser?.id);
    if (propertyFilter !== 'all') base = base.filter((e) => e.propertyId === propertyFilter);
    if (statusFilter === 'pending') return base.filter((e) => e.status === 'pending');
    if (statusFilter === 'responded') {
      return base.filter((e) => ['responded', 'accepted', 'visit_requested', 'visit_confirmed'].includes(e.status));
    }
    if (statusFilter === 'closed') return base.filter((e) => ['closed', 'rejected'].includes(e.status));
    return base;
  }, [state.enquiries, currentUser, propertyFilter, statusFilter]);

  const visits = useMemo(() => {
    let base = state.visits.filter((v) => v.ownerId === currentUser?.id);
    if (propertyFilter !== 'all') base = base.filter((v) => v.propertyId === propertyFilter);
    if (statusFilter !== 'all') return base.filter((v) => v.status === statusFilter);
    return base;
  }, [state.visits, currentUser, propertyFilter, statusFilter]);

  const getProp = (id: string) => state.properties.find((p) => p.id === id);
  const getTenant = (id: string) => state.users.find((u) => u.id === id)?.fullName ?? 'Tenant';

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Enquiries & Visits</Text>
        <View style={styles.segment}>
          <Pressable
            onPress={() => {
              setSection('enquiries');
              setStatusFilter('all');
            }}
            style={[styles.segBtn, section === 'enquiries' && styles.segActive]}>
            <Text style={[styles.segText, section === 'enquiries' && styles.segTextActive]}>
              Enquiries ({state.enquiries.filter((e) => e.ownerId === currentUser?.id).length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setSection('visits');
              setStatusFilter('all');
            }}
            style={[styles.segBtn, section === 'visits' && styles.segActive]}>
            <Text style={[styles.segText, section === 'visits' && styles.segTextActive]}>
              Visit Requests ({state.visits.filter((v) => v.ownerId === currentUser?.id).length})
            </Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: Spacing.md }}>
          {(section === 'enquiries' ? ENQ_TABS : VISIT_TABS).map((t) => (
            <FilterChip
              key={t}
              label={t.charAt(0).toUpperCase() + t.slice(1)}
              selected={statusFilter === t}
              onPress={() => setStatusFilter(t)}
            />
          ))}
        </ScrollView>

        {ownerProps.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingTop: Spacing.sm }}>
            <FilterChip
              label="All Properties"
              selected={propertyFilter === 'all'}
              onPress={() => setPropertyFilter('all')}
            />
            {ownerProps.map((p) => (
              <FilterChip
                key={p.id}
                label={p.title.split(' ').slice(0, 2).join(' ')}
                selected={propertyFilter === p.id}
                onPress={() => setPropertyFilter(p.id)}
              />
            ))}
          </ScrollView>
        ) : null}
      </View>

      {section === 'enquiries' ? (
        <FlatList
          data={enquiries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <EnquiryCard
              enquiry={item}
              property={getProp(item.propertyId)}
              personName={item.tenantName || getTenant(item.tenantId)}
              isOwnerView
              onPress={() => router.push(`/enquiry/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="mail-open-outline"
              title="No Enquiries Yet"
              description="Tenant enquiries will appear here when someone shows interest in your property."
            />
          }
        />
      ) : (
        <FlatList
          data={visits}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <VisitCard
              visit={item}
              property={getProp(item.propertyId)}
              personName={getTenant(item.tenantId)}
              isOwnerView
              onPress={() => router.push(`/visit/${item.id}`)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              icon="calendar-outline"
              title="No Visit Requests"
              description="When tenants request a visit to view your property, you can confirm or reschedule here."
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
  list: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
});
