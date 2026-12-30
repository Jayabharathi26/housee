import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomSheetModal, EmptyState, PropertyCard } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { formatBHK, formatINR } from '@/utils/format';

export default function SavedPropertiesScreen() {
  const { state, currentUser, toggleWishlist } = useApp();
  const [compareOpen, setCompareOpen] = useState(false);

  const savedProps = useMemo(() => {
    if (!currentUser) return [];
    const ids = new Set(
      state.wishlist.filter((w) => w.tenantId === currentUser.id).map((w) => w.propertyId)
    );
    return state.properties.filter((p) => ids.has(p.id));
  }, [state.wishlist, state.properties, currentUser]);

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Saved Homes</Text>
          <Text style={styles.sub}>
            {savedProps.length} {savedProps.length === 1 ? 'property' : 'properties'} in your wishlist
          </Text>
        </View>
        {savedProps.length >= 2 ? (
          <Pressable onPress={() => setCompareOpen(true)} style={styles.compareBtn}>
            <Text style={styles.compareText}>Compare</Text>
          </Pressable>
        ) : null}
      </View>

      <FlatList
        data={savedProps}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            saved
            onToggleSave={() => toggleWishlist(item.id)}
            onPress={() => router.push(`/property/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="heart-outline"
            title="No Saved Homes Yet"
            description="Your favourite properties will appear here. Start exploring and save the homes you love."
            actionLabel="Explore Homes"
            onAction={() => router.push('/(tenant)/explore')}
          />
        }
      />

      <BottomSheetModal
        visible={compareOpen}
        title="Compare Saved Homes"
        onClose={() => setCompareOpen(false)}>
        {savedProps.slice(0, 3).map((p) => (
          <View key={p.id} style={styles.compCard}>
            <Text style={styles.compTitle}>{p.title}</Text>
            <Text style={styles.compLoc}>
              {p.locality}, {p.city}
            </Text>
            <View style={styles.compGrid}>
              <View style={styles.compItem}>
                <Text style={styles.compLabel}>Rent</Text>
                <Text style={styles.compVal}>{formatINR(p.rent)}/mo</Text>
              </View>
              <View style={styles.compItem}>
                <Text style={styles.compLabel}>Deposit</Text>
                <Text style={styles.compVal}>{formatINR(p.deposit)}</Text>
              </View>
              <View style={styles.compItem}>
                <Text style={styles.compLabel}>Config</Text>
                <Text style={styles.compVal}>{formatBHK(p.bhk, p.propertyType)}</Text>
              </View>
              <View style={styles.compItem}>
                <Text style={styles.compLabel}>Area</Text>
                <Text style={styles.compVal}>{p.area} sq.ft</Text>
              </View>
              <View style={styles.compItem}>
                <Text style={styles.compLabel}>Furnishing</Text>
                <Text style={styles.compVal}>{p.furnishing}</Text>
              </View>
              <View style={styles.compItem}>
                <Text style={styles.compLabel}>Amenities</Text>
                <Text style={styles.compVal}>{p.amenities.length} included</Text>
              </View>
            </View>
          </View>
        ))}
      </BottomSheetModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  },
  sub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  compareBtn: {
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  compareText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13,
    color: Colors.primary,
  },
  list: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  compCard: {
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  compTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 15.5,
    color: Colors.primaryDark,
  },
  compLoc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12.5,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  compGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  compItem: {
    width: '30%',
    backgroundColor: Colors.card,
    padding: Spacing.sm,
    borderRadius: Radius.sm,
  },
  compLabel: {
    fontFamily: Typography.bodyRegular,
    fontSize: 10.5,
    color: Colors.textMuted,
  },
  compVal: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 12,
    color: Colors.textPrimary,
    marginTop: 2,
  },
});
