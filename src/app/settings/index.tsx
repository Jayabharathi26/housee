import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmationModal, FilterChip, ScreenHeader } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

const LANGUAGES = ['English', 'Tamil', 'Hindi', 'Telugu', 'Kannada'] as const;

export default function SettingsScreen() {
  const { state, updateSettings, logout, resetDemoData, showToast } = useApp();
  const [resetModal, setResetModal] = useState(false);
  const [logoutModal, setLogoutModal] = useState(false);

  const n = state.settings.notifications;

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Settings" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.groupLabel}>Notification Preferences</Text>
        <View style={styles.card}>
          {[
            { label: 'Push Notifications', val: n.pushEnabled, key: 'pushEnabled' as const },
            { label: 'Enquiry Updates', val: n.enquiries, key: 'enquiries' as const },
            { label: 'Visit Confirmations', val: n.visits, key: 'visits' as const },
            { label: 'New Messages', val: n.messages, key: 'messages' as const },
            { label: 'Recommended Homes', val: n.recommendations, key: 'recommendations' as const },
          ].map((row, idx, arr) => (
            <View key={row.key} style={[styles.row, idx < arr.length - 1 && styles.rowBorder]}>
              <Text style={styles.rowLabel}>{row.label}</Text>
              <Switch
                value={row.val}
                onValueChange={(v) => {
                  updateSettings({ notifications: { ...n, [row.key]: v } });
                  showToast('Preference saved', 'info');
                }}
                trackColor={{ false: Colors.borderStrong, true: Colors.primary }}
                thumbColor={Colors.white}
              />
            </View>
          ))}
        </View>

        <Text style={styles.groupLabel}>Privacy & Permissions</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>Location Services</Text>
              <Text style={styles.rowSub}>Show nearby rental listings first</Text>
            </View>
            <Switch
              value={state.settings.locationPermission}
              onValueChange={(v) => updateSettings({ locationPermission: v })}
              trackColor={{ false: Colors.borderStrong, true: Colors.primary }}
              thumbColor={Colors.white}
            />
          </View>
        </View>

        <Text style={styles.groupLabel}>Language</Text>
        <View style={[styles.card, { padding: Spacing.md }]}>
          <View style={styles.chips}>
            {LANGUAGES.map((lang) => (
              <FilterChip
                key={lang}
                label={lang}
                selected={state.settings.language === lang}
                onPress={() => {
                  updateSettings({ language: lang });
                  showToast(`Language preference set to ${lang} (UI demo)`, 'info');
                }}
              />
            ))}
          </View>
        </View>

        <Text style={styles.groupLabel}>Account & Prototype Data</Text>
        <View style={styles.card}>
          <Pressable
            onPress={() => router.push('/auth/forgot-password')}
            style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowLabel}>Change Password</Text>
            <Text style={styles.rowAction}>Update</Text>
          </Pressable>
          <Pressable
            onPress={() => setResetModal(true)}
            style={[styles.row, styles.rowBorder]}>
            <Text style={styles.rowLabel}>Reset Demo Data</Text>
            <Text style={[styles.rowAction, { color: Colors.warning }]}>Reset</Text>
          </Pressable>
          <Pressable onPress={() => setLogoutModal(true)} style={styles.row}>
            <Text style={[styles.rowLabel, { color: Colors.error }]}>Logout</Text>
          </Pressable>
        </View>
      </ScrollView>

      <ConfirmationModal
        visible={resetModal}
        title="Reset Demo Data?"
        description="This restores all 14 sample Indian properties, enquiries, visits, and messages back to their default state."
        confirmLabel="Reset Data"
        destructive
        onCancel={() => setResetModal(false)}
        onConfirm={async () => {
          setResetModal(false);
          await resetDemoData();
          router.replace('/role-select');
        }}
      />

      <ConfirmationModal
        visible={logoutModal}
        title="Confirm Logout"
        description="You will be returned to Role Selection. Saved data persists on this device."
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
  groupLabel: {
    fontFamily: Typography.bodyBold,
    fontSize: 12.5,
    letterSpacing: 0.5,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    marginTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowLabel: { fontFamily: Typography.bodyMedium, fontSize: 14.5, color: Colors.textPrimary },
  rowSub: { fontFamily: Typography.bodyRegular, fontSize: 12, color: Colors.textMuted },
  rowAction: { fontFamily: Typography.bodySemiBold, fontSize: 13.5, color: Colors.primary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
