import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ConfirmationModal,
  EmptyState,
  FilterChip,
  getStatusTone,
  StatusBadge,
} from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { resolveImageSource } from '@/data/images';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { ListingStatus, Property } from '@/types/models';
import { formatINR } from '@/utils/format';

const TABS: { key: 'all' | ListingStatus; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'draft', label: 'Draft' },
  { key: 'rented', label: 'Rented' },
  { key: 'inactive', label: 'Inactive' },
];

export default function OwnerPropertiesScreen() {
  const { state, currentUser, updateListingStatus, deleteProperty, showToast } = useApp();
  const [activeTab, setActiveTab] = useState<'all' | ListingStatus>('all');
  const [deleteTarget, setDeleteTarget] = useState<Property | null>(null);

  const list = useMemo(() => {
    const mine = state.properties.filter((p) => p.ownerId === currentUser?.id);
    if (activeTab === 'all') return mine;
    return mine.filter((p) => p.listingStatus === activeTab);
  }, [state.properties, currentUser, activeTab]);

  const handleShare = async (p: Property) => {
    try {
      await Share.share({
        message: `${p.title} – ${formatINR(p.rent)}/month in ${p.locality}, ${p.city} on HOUSEE`,
      });
    } catch {
      showToast('Share preview copied', 'info');
    }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.header}>
        <View style={styles.topRow}>
          <Text style={styles.title}>My Properties</Text>
          <Pressable
            onPress={() => router.push('/(owner)/add-property')}
            style={styles.addBtn}>
            <Ionicons name="add" size={18} color={Colors.white} />
            <Text style={styles.addBtnText}>Add New</Text>
          </Pressable>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}>
          {TABS.map((t) => (
            <FilterChip
              key={t.key}
              label={t.label}
              selected={activeTab === t.key}
              onPress={() => setActiveTab(t.key)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={list}
        keyExtractor={(i) => i.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const enqCount = state.enquiries.filter((e) => e.propertyId === item.id).length;
          return (
            <View style={styles.card}>
              <Pressable onPress={() => router.push(`/property/${item.id}`)} style={styles.cardTop}>
                <Image
                  source={resolveImageSource(item.coverImage)}
                  style={styles.img}
                  resizeMode="cover"
                />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={styles.rowBetween}>
                    <StatusBadge
                      label={item.listingStatus.toUpperCase()}
                      tone={getStatusTone(item.listingStatus)}
                      small
                    />
                    <Text style={styles.enqText}>{enqCount} enquiries</Text>
                  </View>
                  <Text numberOfLines={1} style={styles.cardTitle}>
                    {item.title}
                  </Text>
                  <Text numberOfLines={1} style={styles.cardLoc}>
                    {item.locality}, {item.city}
                  </Text>
                  <Text style={styles.cardRent}>
                    {formatINR(item.rent)}/mo • {item.propertyType}
                  </Text>
                </View>
              </Pressable>

              <View style={styles.actionsBar}>
                <Pressable
                  onPress={() => router.push(`/property/${item.id}`)}
                  style={styles.actBtn}>
                  <Ionicons name="eye-outline" size={15} color={Colors.primary} />
                  <Text style={styles.actText}>View</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push({ pathname: '/property/edit', params: { id: item.id } })}
                  style={styles.actBtn}>
                  <Ionicons name="create-outline" size={15} color={Colors.primary} />
                  <Text style={styles.actText}>Edit</Text>
                </Pressable>
                <Pressable onPress={() => handleShare(item)} style={styles.actBtn}>
                  <Ionicons name="share-social-outline" size={15} color={Colors.primary} />
                  <Text style={styles.actText}>Share</Text>
                </Pressable>
                {item.listingStatus === 'active' ? (
                  <Pressable
                    onPress={() => {
                      updateListingStatus(item.id, 'rented');
                      showToast('Marked as Rented', 'success');
                    }}
                    style={styles.actBtn}>
                    <Ionicons name="key-outline" size={15} color={Colors.info} />
                    <Text style={[styles.actText, { color: Colors.info }]}>Rented</Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() => {
                      updateListingStatus(item.id, 'active');
                      showToast('Property is now Active', 'success');
                    }}
                    style={styles.actBtn}>
                    <Ionicons name="checkmark-circle-outline" size={15} color={Colors.success} />
                    <Text style={[styles.actText, { color: Colors.success }]}>Activate</Text>
                  </Pressable>
                )}
                <Pressable onPress={() => setDeleteTarget(item)} style={styles.actBtn}>
                  <Ionicons name="trash-outline" size={15} color={Colors.error} />
                </Pressable>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="home-outline"
            title="No Properties Here"
            description="List a rental property or switch filter tabs to view your listings."
            actionLabel="Add Property"
            onAction={() => router.push('/(owner)/add-property')}
          />
        }
      />

      <ConfirmationModal
        visible={Boolean(deleteTarget)}
        title="Delete Property Listing?"
        description={`Are you sure you want to permanently remove "${deleteTarget?.title}"? Linked enquiries and visits will also be removed.`}
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteProperty(deleteTarget.id);
            showToast('Property deleted', 'info');
          }
          setDeleteTarget(null);
        }}
      />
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  title: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 23,
    color: Colors.textPrimary,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  addBtnText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13,
    color: Colors.white,
  },
  listContent: { padding: Spacing.lg, paddingBottom: Spacing.xxxl },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: Spacing.md,
    ...Shadows.soft,
  },
  cardTop: {
    flexDirection: 'row',
    padding: Spacing.md,
    gap: Spacing.md,
  },
  img: {
    width: 92,
    height: 86,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceAlt,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  enqText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 11.5,
    color: Colors.primary,
  },
  cardTitle: {
    fontFamily: Typography.headingSemiBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  cardLoc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  cardRent: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13,
    color: Colors.primaryDark,
  },
  actionsBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.background,
  },
  actBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 11,
  },
  actText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 12,
    color: Colors.primary,
  },
});
