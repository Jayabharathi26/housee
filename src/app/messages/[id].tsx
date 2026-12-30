import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MessageBubble, ScreenHeader } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';

export default function ChatConversationScreen() {
  const { id, propertyId, otherUserId } = useLocalSearchParams<{
    id: string;
    propertyId?: string;
    otherUserId?: string;
  }>();
  const { state, currentUser, sendMessage, markConversationRead } = useApp();
  const [text, setText] = useState('');
  const listRef = useRef<FlatList>(null);

  const messages = useMemo(
    () =>
      state.messages
        .filter((m) => m.conversationId === id)
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()),
    [state.messages, id]
  );

  const resolvedPropertyId = propertyId ?? messages[0]?.propertyId ?? '';
  const resolvedOtherId =
    otherUserId ??
    (messages[0]
      ? messages[0].senderId === currentUser?.id
        ? messages[0].receiverId
        : messages[0].senderId
      : '');

  const otherUser = state.users.find((u) => u.id === resolvedOtherId);
  const property = state.properties.find((p) => p.id === resolvedPropertyId);

  useEffect(() => {
    if (id) markConversationRead(id);
  }, [id, messages.length, markConversationRead]);

  const handleSend = () => {
    if (!text.trim() || !resolvedPropertyId || !resolvedOtherId) return;
    sendMessage({
      propertyId: resolvedPropertyId,
      receiverId: resolvedOtherId,
      content: text,
    });
    setText('');
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader
        title={otherUser?.fullName ?? 'Chat'}
        subtitle={property?.title ?? 'Local Prototype Messaging'}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}>
        <View style={styles.demoNote}>
          <Text style={styles.demoNoteText}>
            Messages persist locally across both Tenant and Owner demo accounts.
          </Text>
        </View>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <MessageBubble
              text={item.content}
              timestamp={item.timestamp}
              isMine={item.senderId === currentUser?.id}
              read={item.readStatus}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Text style={styles.emptyText}>Say hello to start your conversation about this property.</Text>
            </View>
          }
        />

        <View style={styles.inputBar}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Write a message..."
            placeholderTextColor={Colors.textMuted}
            onSubmitEditing={handleSend}
            style={styles.input}
          />
          <Pressable
            onPress={handleSend}
            style={[styles.sendBtn, !text.trim() && { opacity: 0.45 }]}>
            <Ionicons name="send" size={18} color={Colors.white} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  demoNote: {
    backgroundColor: Colors.primarySoft,
    paddingVertical: 6,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
  },
  demoNoteText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 11.5,
    color: Colors.primary,
  },
  list: { padding: Spacing.lg, flexGrow: 1 },
  emptyChat: { paddingVertical: 60, alignItems: 'center' },
  emptyText: { fontFamily: Typography.bodyRegular, fontSize: 14, color: Colors.textMuted, textAlign: 'center', maxWidth: 260 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  input: {
    flex: 1,
    height: 44,
    backgroundColor: Colors.background,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.lg,
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    color: Colors.textPrimary,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
