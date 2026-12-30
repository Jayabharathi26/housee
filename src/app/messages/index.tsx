import { router } from 'expo-router';
import React, { useMemo } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState, ScreenHeader } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { resolveImageSource } from '@/data/images';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { formatRelativeTime } from '@/utils/format';

export default function MessagesListScreen() {
  const { state, currentUser } = useApp();

  const conversations = useMemo(() => {
    if (!currentUser) return [];
    const mine = state.messages.filter(
      (m) => m.senderId === currentUser.id || m.receiverId === currentUser.id
    );
    const map = new Map<string, typeof mine>();
    for (const msg of mine) {
      const list = map.get(msg.conversationId) ?? [];
      list.push(msg);
      map.set(msg.conversationId, list);
    }
    return Array.from(map.entries())
      .map(([conversationId, msgs]) => {
        const sorted = [...msgs].sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        const last = sorted[0];
        const otherId = last.senderId === currentUser.id ? last.receiverId : last.senderId;
        const otherUser = state.users.find((u) => u.id === otherId);
        const prop = state.properties.find((p) => p.id === last.propertyId);
        const unread = msgs.filter((m) => m.receiverId === currentUser.id && !m.readStatus).length;
        return { conversationId, last, otherUser, prop, unread };
      })
      .sort((a, b) => new Date(b.last.timestamp).getTime() - new Date(a.last.timestamp).getTime());
  }, [state.messages, state.users, state.properties, currentUser]);

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Messages" subtitle="Linked to your properties & enquiries" />
      <FlatList
        data={conversations}
        keyExtractor={(c) => c.conversationId}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: `/messages/${item.conversationId}`,
                params: {
                  propertyId: item.last.propertyId,
                  otherUserId: item.otherUser?.id ?? '',
                },
              })
            }
            style={styles.row}>
            <Image
              source={resolveImageSource(item.prop?.coverImage)}
              style={styles.thumb}
            />
            <View style={{ flex: 1, gap: 2 }}>
              <View style={styles.between}>
                <Text numberOfLines={1} style={styles.name}>
                  {item.otherUser?.fullName ?? 'HOUSEE Member'}
                </Text>
                <Text style={styles.time}>{formatRelativeTime(item.last.timestamp)}</Text>
              </View>
              <Text numberOfLines={1} style={styles.propName}>
                {item.prop?.title ?? 'Rental Property'}
              </Text>
              <View style={styles.between}>
                <Text numberOfLines={1} style={[styles.lastMsg, item.unread > 0 && { color: Colors.textPrimary, fontFamily: Typography.bodySemiBold }]}>
                  {item.last.content}
                </Text>
                {item.unread > 0 ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{item.unread}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={
          <EmptyState
            icon="chatbubbles-outline"
            title="No Conversations Yet"
            description="Start a chat from any property page or enquiry to message directly with owners or tenants."
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  list: { padding: Spacing.lg, gap: Spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    padding: Spacing.md,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  thumb: { width: 58, height: 58, borderRadius: Radius.md, backgroundColor: Colors.surfaceAlt },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { flex: 1, fontFamily: Typography.headingBold, fontSize: 15, color: Colors.textPrimary },
  time: { fontFamily: Typography.bodyRegular, fontSize: 11.5, color: Colors.textMuted },
  propName: { fontFamily: Typography.bodyMedium, fontSize: 12, color: Colors.primary },
  lastMsg: { flex: 1, fontFamily: Typography.bodyRegular, fontSize: 13, color: Colors.textSecondary },
  badge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: { fontFamily: Typography.bodyBold, fontSize: 11, color: Colors.white },
});
