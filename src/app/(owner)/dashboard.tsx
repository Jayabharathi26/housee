import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  EmptyState,
  EnquiryCard,
  ProfileAvatar,
  SectionHeader,
  StatusBadge,
  VisitCard,
} from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Gradients, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { formatINR, getFirstName } from '@/utils/format';

export default function OwnerDashboardScreen() {
  const {
    state,
    currentUser,
    getUnreadNotificationCount,
    getUnreadMessageCount,
  } = useApp();

  const myProps = useMemo(
    () => state.properties.filter((p) => p.ownerId === currentUser?.id),
    [state.properties, currentUser]
  );

  const activeCount = myProps.filter((p) => p.listingStatus === 'active').length;
  const myEnquiries = useMemo(
    () => state.enquiries.filter((e) => e.ownerId === currentUser?.id),
    [state.enquiries, currentUser]
  );
  const myVisits = useMemo(
    () => state.visits.filter((v) => v.ownerId === currentUser?.id),
    [state.visits, currentUser]
  );
  const pendingVisits = myVisits.filter((v) => v.status === 'pending').length;

  const getTenantName = (id: string) =>
    state.users.find((u) => u.id === id)?.fullName ?? 'Prospective Tenant';
  const getProp = (id: string) => state.properties.find((p) => p.id === id);

  const stats = [
    { label: 'Total Properties', value: myProps.length, icon: 'business-outline' as const, bg: Colors.primarySoft, color: Colors.primary },
    { label: 'Active Listings', value: activeCount, icon: 'checkmark-circle-outline' as const, bg: Colors.successSoft, color: Colors.success },
    { label: 'Total Enquiries', value: myEnquiries.length, icon: 'mail-open-outline' as const, bg: Colors.infoSoft, color: Colors.info },
    { label: 'Pending Visits', value: pendingVisits, icon: 'calendar-outline' as const, bg: Colors.warningSoft, color: '#A86F16' },
  ];

  const quickActions = [
    { label: 'Add Property', icon: 'add-circle-outline' as const, onPress: () => router.push('/(owner)/add-property') },
    { label: 'Manage Homes', icon: 'layers-outline' as const, onPress: () => router.push('/(owner)/properties') },
    { label: 'Enquiries', icon: 'chatbox-outline' as const, onPress: () => router.push('/(owner)/enquiries') },
    { label: 'Messages', icon: 'chatbubbles-outline' as const, onPress: () => router.push('/messages') },
  ];

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.topRow}>
          <Pressable onPress={() => router.push('/(owner)/profile')} style={styles.userRow}>
            <ProfileAvatar
              name={currentUser?.fullName}
              size={46}
              verified={currentUser?.isVerified}
              dark
            />
            <View>
              <Text style={styles.eyebrow}>OWNER DASHBOARD</Text>
              <Text style={styles.greeting}>Welcome Back, {getFirstName(currentUser?.fullName)}</Text>
            </View>
          </Pressable>
          <View style={styles.iconGroup}>
            <Pressable onPress={() => router.push('/messages')} style={styles.iconBtn}>
              <Ionicons name="chatbubble-ellipses-outline" size={20} color={Colors.textPrimary} />
              {getUnreadMessageCount() > 0 ? <View style={styles.dot} /> : null}
            </Pressable>
            <Pressable onPress={() => router.push('/notifications')} style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={20} color={Colors.textPrimary} />
              {getUnreadNotificationCount() > 0 ? <View style={styles.dot} /> : null}
            </Pressable>
          </View>
        </View>

        {/* Hero Summary Banner */}
        <LinearGradient colors={Gradients.brand} style={styles.heroCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroLabel}>Monthly Listing Value</Text>
            <Text style={styles.heroValue}>
              {formatINR(
                myProps
                  .filter((p) => p.listingStatus === 'active')
                  .reduce((sum, p) => sum + p.rent, 0)
              )}
              <Text style={styles.heroUnit}>/mo</Text>
            </Text>
            <Text style={styles.heroSub}>
              Across {activeCount} active rental {activeCount === 1 ? 'listing' : 'listings'}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/(owner)/add-property')}
            style={styles.heroBtn}>
            <Ionicons name="add" size={18} color={Colors.primaryDark} />
            <Text style={styles.heroBtnText}>List Home</Text>
          </Pressable>
        </LinearGradient>

        {/* KPI Cards */}
        <View style={styles.statsGrid}>
          {stats.map((s) => (
            <View key={s.label} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: s.bg }]}>
                <Ionicons name={s.icon} size={18} color={s.color} />
              </View>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <SectionHeader title="Quick Actions" />
        <View style={styles.quickRow}>
          {quickActions.map((qa) => (
            <Pressable key={qa.label} onPress={qa.onPress} style={styles.quickTile}>
              <View style={styles.quickIcon}>
                <Ionicons name={qa.icon} size={20} color={Colors.primary} />
              </View>
              <Text numberOfLines={1} style={styles.quickLabel}>
                {qa.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Property Performance */}
        <SectionHeader
          title="Property Performance"
          actionLabel="Manage All"
          onAction={() => router.push('/(owner)/properties')}
        />
        {myProps.length > 0 ? (
          <View style={styles.perfCard}>
            {myProps.slice(0, 4).map((p, idx) => {
              const enqCount = state.enquiries.filter((e) => e.propertyId === p.id).length;
              return (
                <Pressable
                  key={p.id}
                  onPress={() => router.push(`/property/${p.id}`)}
                  style={[styles.perfRow, idx < Math.min(4, myProps.length) - 1 && styles.perfBorder]}>
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={1} style={styles.perfTitle}>
                      {p.title}
                    </Text>
                    <Text style={styles.perfSub}>
                      {p.locality}, {p.city} • {formatINR(p.rent)}/mo
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 4 }}>
                    <StatusBadge
                      label={p.listingStatus.toUpperCase()}
                      tone={p.listingStatus === 'active' ? 'success' : p.listingStatus === 'draft' ? 'warning' : 'neutral'}
                      small
                    />
                    <Text style={styles.enqMetric}>{enqCount} enquiries</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <EmptyState
            icon="business-outline"
            title="Your Property Journey Starts Here"
            description="List your first property and connect with potential tenants."
            actionLabel="Add Your First Property"
            onAction={() => router.push('/(owner)/add-property')}
          />
        )}

        {/* Recent Enquiries */}
        <SectionHeader
          title="Recent Enquiries"
          actionLabel="View All"
          onAction={() => router.push('/(owner)/enquiries')}
          style={{ marginTop: Spacing.lg }}
        />
        {myEnquiries.length > 0 ? (
          myEnquiries.slice(0, 3).map((e) => (
            <EnquiryCard
              key={e.id}
              enquiry={e}
              property={getProp(e.propertyId)}
              personName={e.tenantName || getTenantName(e.tenantId)}
              isOwnerView
              onPress={() => router.push(`/enquiry/${e.id}`)}
            />
          ))
        ) : (
          <View style={styles.inlineEmpty}>
            <Text style={styles.inlineEmptyText}>No tenant enquiries received yet.</Text>
          </View>
        )}

        {/* Upcoming Visits */}
        <SectionHeader
          title="Upcoming Visits"
          actionLabel="Manage"
          onAction={() => router.push({ pathname: '/(owner)/enquiries', params: { tab: 'visits' } })}
          style={{ marginTop: Spacing.lg }}
        />
        {myVisits.length > 0 ? (
          myVisits.slice(0, 3).map((v) => (
            <VisitCard
              key={v.id}
              visit={v}
              property={getProp(v.propertyId)}
              personName={getTenantName(v.tenantId)}
              isOwnerView
              onPress={() => router.push(`/visit/${v.id}`)}
            />
          ))
        ) : (
          <View style={styles.inlineEmpty}>
            <Text style={styles.inlineEmptyText}>No upcoming property visits scheduled.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.huge },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, flex: 1 },
  eyebrow: {
    fontFamily: Typography.bodyBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: Colors.primary,
  },
  greeting: {
    fontFamily: Typography.headingBold,
    fontSize: 17,
    color: Colors.textPrimary,
  },
  iconGroup: { flexDirection: 'row', gap: Spacing.sm },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  heroCard: {
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },
  heroLabel: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12.5,
    color: 'rgba(248,248,245,0.78)',
  },
  heroValue: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 27,
    color: Colors.white,
    marginTop: 2,
  },
  heroUnit: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14,
    color: 'rgba(248,248,245,0.75)',
  },
  heroSub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12,
    color: Colors.accent,
    marginTop: 4,
  },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.accent,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.md,
  },
  heroBtnText: {
    fontFamily: Typography.bodyBold,
    fontSize: 13,
    color: Colors.primaryDark,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.md,
    marginBottom: Spacing.xxl,
  },
  statCard: {
    width: '48%',
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md + 2,
    gap: 4,
    ...Shadows.soft,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  statValue: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 22,
    color: Colors.textPrimary,
  },
  statLabel: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  quickRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.xxl,
  },
  quickTile: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    gap: 6,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 11.5,
    color: Colors.textPrimary,
  },
  perfCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  perfRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md + 2,
    gap: Spacing.md,
  },
  perfBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  perfTitle: {
    fontFamily: Typography.headingSemiBold,
    fontSize: 14.5,
    color: Colors.textPrimary,
  },
  perfSub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12.5,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  enqMetric: {
    fontFamily: Typography.bodyMedium,
    fontSize: 11.5,
    color: Colors.primary,
  },
  inlineEmpty: {
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  inlineEmptyText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 13.5,
    color: Colors.textMuted,
  },
});
