import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmationModal, ProfileAvatar, StatusBadge } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

export default function OwnerProfileScreen() {
  const {
    currentUser,
    logout,
    switchRoleQuickDemo,
    getUnreadMessageCount,
    getUnreadNotificationCount,
  } = useApp();
  const [logoutModal, setLogoutModal] = useState(false);

  const menu = [
    { label: 'Edit Profile', icon: 'person-outline' as const, onPress: () => router.push('/settings/edit-profile') },
    { label: 'My Properties', icon: 'business-outline' as const, onPress: () => router.push('/(owner)/properties') },
    { label: 'Enquiries', icon: 'mail-open-outline' as const, onPress: () => router.push('/(owner)/enquiries') },
    { label: 'Visit Management', icon: 'calendar-outline' as const, onPress: () => router.push({ pathname: '/(owner)/enquiries', params: { tab: 'visits' } }) },
    {
      label: 'Messages',
      icon: 'chatbubble-ellipses-outline' as const,
      badge: getUnreadMessageCount(),
      onPress: () => router.push('/messages'),
    },
    {
      label: 'Notifications',
      icon: 'notifications-outline' as const,
      badge: getUnreadNotificationCount(),
      onPress: () => router.push('/notifications'),
    },
    { label: 'Settings', icon: 'settings-outline' as const, onPress: () => router.push('/settings') },
    { label: 'Help & Support', icon: 'help-circle-outline' as const, onPress: () => router.push('/info/help') },
    { label: 'Privacy Policy', icon: 'shield-checkmark-outline' as const, onPress: () => router.push('/info/privacy') },
    { label: 'Terms & Conditions', icon: 'document-text-outline' as const, onPress: () => router.push('/info/terms') },
    { label: 'About HOUSEE', icon: 'information-circle-outline' as const, onPress: () => router.push('/info/about') },
  ];

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Owner Profile</Text>

        <View style={styles.profileCard}>
          <ProfileAvatar
            name={currentUser?.fullName}
            size={64}
            verified={currentUser?.isVerified}
            dark
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{currentUser?.fullName}</Text>
            <Text style={styles.meta}>{currentUser?.email}</Text>
            <Text style={styles.meta}>+91 {currentUser?.phone}</Text>
            <StatusBadge
              label={currentUser?.isVerified ? 'Verified Owner (Demo)' : 'Property Owner'}
              tone={currentUser?.isVerified ? 'success' : 'accent'}
              small
              style={{ marginTop: 6 }}
            />
          </View>
        </View>

        {/* Demo Switch to Tenant */}
        <Pressable
          onPress={() => {
            switchRoleQuickDemo('tenant');
            router.replace('/(tenant)/home');
          }}
          style={styles.switchCard}>
          <View style={styles.switchIcon}>
            <Ionicons name="search-outline" size={20} color={Colors.primaryDark} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchTitle}>Switch to Demo Tenant View</Text>
            <Text style={styles.switchSub}>Verify how your listings look to renters</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.primaryDark} />
        </Pressable>

        <View style={styles.menuCard}>
          {menu.map((item, idx) => (
            <Pressable
              key={item.label}
              onPress={item.onPress}
              style={({ pressed }) => [
                styles.menuRow,
                idx < menu.length - 1 && styles.menuBorder,
                pressed && { backgroundColor: Colors.background },
              ]}>
              <View style={styles.menuIcon}>
                <Ionicons name={item.icon} size={19} color={Colors.primary} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              {item.badge && item.badge > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
              ) : null}
              <Ionicons name="chevron-forward" size={17} color={Colors.textMuted} />
            </Pressable>
          ))}
        </View>

        <Pressable onPress={() => setLogoutModal(true)} style={styles.logoutBtn}>
          <Ionicons name="log-out-outline" size={19} color={Colors.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </Pressable>
      </ScrollView>

      <ConfirmationModal
        visible={logoutModal}
        title="Log Out of Owner Console?"
        description="Your listings, enquiries, and conversations remain safely stored on this device."
        confirmLabel="Logout"
        destructive
        onCancel={() => setLogoutModal(false)}
        onConfirm={() => {
          setLogoutModal(false);
          logout();
          router.replace('/role-select');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingBottom: Spacing.huge },
  title: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 23,
    color: Colors.textPrimary,
    marginBottom: Spacing.lg,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    backgroundColor: Colors.card,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    ...Shadows.soft,
  },
  name: {
    fontFamily: Typography.headingBold,
    fontSize: 18,
    color: Colors.textPrimary,
  },
  meta: {
    fontFamily: Typography.bodyRegular,
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 1,
  },
  switchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.accentSoft,
    borderWidth: 1,
    borderColor: Colors.accent,
    padding: Spacing.md,
    borderRadius: Radius.card,
    marginBottom: Spacing.lg,
  },
  switchIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchTitle: {
    fontFamily: Typography.headingSemiBold,
    fontSize: 14,
    color: Colors.primaryDark,
  },
  switchSub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  menuCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md + 2,
  },
  menuBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    flex: 1,
    fontFamily: Typography.bodyMedium,
    fontSize: 14.5,
    color: Colors.textPrimary,
  },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    fontFamily: Typography.bodyBold,
    fontSize: 11,
    color: Colors.white,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.errorSoft,
    paddingVertical: Spacing.md + 2,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: 'rgba(217,83,79,0.22)',
  },
  logoutText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 15,
    color: Colors.error,
  },
});
