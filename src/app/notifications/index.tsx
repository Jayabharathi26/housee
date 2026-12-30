import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, NotificationCard, ScreenHeader } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Spacing, Typography } from '@/theme/tokens';

export default function NotificationsScreen() {
  const { state, currentUser, markNotificationRead, markAllNotificationsRead } = useApp();

  const items = useMemo(
    () =>
      state.notifications
        .filter((n) => n.userId === currentUser?.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [state.notifications, currentUser]
  );

  const unreadCount = items.filter((i) => !i.isRead).length;

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader
        title="Notifications"
        subtitle={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
        rightElement={
          unreadCount > 0 ? (
            <Pressable onPress={markAllNotificationsRead}>
              <Text style={styles.markAll}>Mark all read</Text>
            </Pressable>
          ) : undefined
        }
      />
      <FlatList
        data={items}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <NotificationCard
            item={item}
            onPress={() => {
              markNotificationRead(item.id);
              router.push(`/notifications/${item.id}`);
            }}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="notifications-outline"
            title="No Notifications"
            description="Updates about enquiries, visit requests, messages, and listings will appear here."
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.lg },
  markAll: { fontFamily: Typography.bodySemiBold, fontSize: 13, color: Colors.primary },
});
