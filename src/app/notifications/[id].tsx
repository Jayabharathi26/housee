import { router, useLocalSearchParams } from 'expo-router';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, PrimaryButton, ScreenHeader } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { formatShortDate } from '@/utils/format';

export default function NotificationDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useApp();
  const item = state.notifications.find((n) => n.id === id);

  if (!item) {
    return (
      <SafeAreaView style={styles.root}>
        <ScreenHeader title="Notification" />
        <EmptyState icon="notifications-off-outline" title="Not Found" description="This notification no longer exists." />
      </SafeAreaView>
    );
  }

  const openRelated = () => {
    if (!item.relatedId) {
      router.back();
      return;
    }
    if (item.type.includes('visit')) router.push(`/visit/${item.relatedId}`);
    else if (item.type.includes('enquiry') || item.type.includes('response')) router.push(`/enquiry/${item.relatedId}`);
    else if (item.type.includes('message')) router.push(`/messages/${item.relatedId}`);
    else if (item.type.includes('listing') || item.type.includes('recommendation')) router.push(`/property/${item.relatedId}`);
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Notification Details" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.date}>{formatShortDate(item.createdAt)}</Text>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.body}>{item.message}</Text>
        </View>
        {item.relatedId ? (
          <PrimaryButton title="Open Related Item" onPress={openRelated} />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, gap: Spacing.lg },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.xl,
    gap: Spacing.sm,
  },
  date: { fontFamily: Typography.bodyMedium, fontSize: 12, color: Colors.textMuted },
  title: { fontFamily: Typography.headingBold, fontSize: 20, color: Colors.textPrimary },
  body: { fontFamily: Typography.bodyRegular, fontSize: 15, lineHeight: 22, color: Colors.textSecondary },
});
