import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  BottomSheetModal,
  BudgetSlider,
  EmptyState,
  FilterChip,
  PrimaryButton,
  PropertyCard,
  SearchBar,
  SecondaryButton,
} from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import {
  ALL_AMENITIES,
  AvailabilityStatus,
  CITY_LOCALITIES,
  FurnishingStatus,
  INDIAN_CITIES,
  PROPERTY_TYPES,
  PropertyFilters,
  PropertyType,
  SortOption,
} from '@/types/models';
import { countActiveFilters, DEFAULT_FILTERS, filterAndSortProperties } from '@/utils/filters';

const SORT_OPTIONS: { key: SortOption; label: string; desc: string }[] = [
  { key: 'recommended', label: 'Recommended', desc: 'Balanced match for availability & popularity' },
  { key: 'price_asc', label: 'Price: Low to High', desc: 'Lowest monthly rent first' },
  { key: 'price_desc', label: 'Price: High to Low', desc: 'Highest monthly rent first' },
  { key: 'recent', label: 'Recently Added', desc: 'Newest listings on HOUSEE' },
  { key: 'popularity', label: 'Popularity', desc: 'Most viewed and saved homes' },
];

export default function ExploreScreen() {
  const params = useLocalSearchParams<{ type?: string; openFilter?: string; sort?: string }>();
  const { state, isSaved, toggleWishlist, addRecentSearch, clearRecentSearches } = useApp();

  const [filters, setFilters] = useState<PropertyFilters>(() => ({
    ...DEFAULT_FILTERS,
    city: state.selectedCity || 'All Cities',
  }));
  const [draftFilters, setDraftFilters] = useState<PropertyFilters>(filters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  useEffect(() => {
    if (params.type && PROPERTY_TYPES.includes(params.type as PropertyType)) {
      setFilters((f) => ({ ...f, propertyTypes: [params.type as PropertyType] }));
    }
    if (params.sort) {
      setFilters((f) => ({ ...f, sortBy: params.sort as SortOption }));
    }
    if (params.openFilter === '1') {
      setDraftFilters(filters);
      setFilterOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.type, params.sort, params.openFilter]);

  const results = useMemo(
    () => filterAndSortProperties(state.properties, filters, true),
    [state.properties, filters]
  );

  const activeCount = countActiveFilters(filters);
  const currentSortLabel = SORT_OPTIONS.find((s) => s.key === filters.sortBy)?.label ?? 'Recommended';

  const openFilters = () => {
    setDraftFilters(filters);
    setFilterOpen(true);
  };

  const applyFilters = () => {
    setFilters(draftFilters);
    setFilterOpen(false);
  };

  const resetAll = () => {
    setDraftFilters(DEFAULT_FILTERS);
    setFilters(DEFAULT_FILTERS);
    setFilterOpen(false);
  };

  const toggleArr = <T,>(arr: T[], val: T): T[] =>
    arr.includes(val) ? arr.filter((i) => i !== val) : [...arr, val];

  const localitiesForCity =
    draftFilters.city && draftFilters.city !== 'All Cities'
      ? CITY_LOCALITIES[draftFilters.city] ?? []
      : [];

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={styles.topSection}>
        <Text style={styles.title}>Explore Properties</Text>
        <SearchBar
          value={filters.query}
          onChangeText={(q) => setFilters((f) => ({ ...f, query: q }))}
          onSubmit={() => {
            if (filters.query.trim()) addRecentSearch(filters.query.trim());
          }}
          onPressFilter={openFilters}
          filterCount={activeCount}
          placeholder="Search city, locality or property..."
        />

        {/* Quick Cities Row */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingTop: Spacing.md }}>
          {INDIAN_CITIES.map((city) => (
            <FilterChip
              key={city}
              label={city}
              selected={filters.city === city}
              onPress={() =>
                setFilters((f) => ({ ...f, city, locality: '' }))
              }
            />
          ))}
        </ScrollView>

        {/* Action Strip: Count, Sort, Reset */}
        <View style={styles.actionStrip}>
          <Text style={styles.resultCount}>
            {results.length} {results.length === 1 ? 'home' : 'homes'} found
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {activeCount > 0 ? (
              <Pressable onPress={resetAll} style={styles.clearBtn}>
                <Text style={styles.clearBtnText}>Reset</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => setSortOpen(true)} style={styles.sortBtn}>
              <Ionicons name="swap-vertical-outline" size={14} color={Colors.primary} />
              <Text style={styles.sortBtnText}>{currentSortLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          !filters.query && state.recentSearches.length > 0 ? (
            <View style={styles.recentWrap}>
              <View style={styles.recentTop}>
                <Text style={styles.recentTitle}>Recent Searches</Text>
                <Pressable onPress={clearRecentSearches}>
                  <Text style={styles.recentClear}>Clear</Text>
                </Pressable>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {state.recentSearches.map((term) => (
                  <Pressable
                    key={term}
                    onPress={() => setFilters((f) => ({ ...f, query: term }))}
                    style={styles.recentChip}>
                    <Ionicons name="time-outline" size={13} color={Colors.textSecondary} />
                    <Text style={styles.recentChipText}>{term}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            saved={isSaved(item.id)}
            onToggleSave={() => toggleWishlist(item.id)}
            onPress={() => router.push(`/property/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="search-outline"
            title="No Matching Homes"
            description="Try adjusting your budget, locality, BHK, or furnishing filters to see more rental properties."
            actionLabel="Reset All Filters"
            onAction={resetAll}
          />
        }
      />

      {/* Screen 16: Advanced Filters Bottom Sheet */}
      <BottomSheetModal
        visible={filterOpen}
        title="Filters"
        onClose={() => setFilterOpen(false)}
        footer={
          <View style={{ flexDirection: 'row', gap: Spacing.md }}>
            <SecondaryButton
              title="Reset All"
              onPress={() => setDraftFilters(DEFAULT_FILTERS)}
              style={{ flex: 0.4 }}
            />
            <PrimaryButton
              title={`Show ${filterAndSortProperties(state.properties, draftFilters, true).length} Properties`}
              onPress={applyFilters}
              style={{ flex: 0.6 }}
            />
          </View>
        }>
        <Text style={styles.filterGroupTitle}>City</Text>
        <View style={styles.chipGrid}>
          {INDIAN_CITIES.map((city) => (
            <FilterChip
              key={city}
              label={city}
              selected={draftFilters.city === city}
              onPress={() => setDraftFilters((d) => ({ ...d, city, locality: '' }))}
            />
          ))}
        </View>

        {localitiesForCity.length > 0 ? (
          <>
            <Text style={styles.filterGroupTitle}>Locality</Text>
            <View style={styles.chipGrid}>
              {localitiesForCity.map((loc) => (
                <FilterChip
                  key={loc}
                  label={loc}
                  selected={draftFilters.locality === loc}
                  onPress={() =>
                    setDraftFilters((d) => ({ ...d, locality: d.locality === loc ? '' : loc }))
                  }
                />
              ))}
            </View>
          </>
        ) : null}

        <Text style={styles.filterGroupTitle}>Monthly Rent Budget</Text>
        <BudgetSlider
          minRent={draftFilters.minRent}
          maxRent={draftFilters.maxRent}
          onChange={(minRent, maxRent) => setDraftFilters((d) => ({ ...d, minRent, maxRent }))}
        />

        <Text style={styles.filterGroupTitle}>Property Type</Text>
        <View style={styles.chipGrid}>
          {PROPERTY_TYPES.map((pt) => (
            <FilterChip
              key={pt}
              label={pt}
              selected={draftFilters.propertyTypes.includes(pt)}
              onPress={() =>
                setDraftFilters((d) => ({
                  ...d,
                  propertyTypes: toggleArr(d.propertyTypes, pt),
                }))
              }
            />
          ))}
        </View>

        <Text style={styles.filterGroupTitle}>BHK Configuration</Text>
        <View style={styles.chipGrid}>
          {[
            { label: '1 BHK', val: 1 },
            { label: '2 BHK', val: 2 },
            { label: '3 BHK', val: 3 },
            { label: '4 BHK', val: 4 },
            { label: '5+ BHK', val: 5 },
          ].map((b) => (
            <FilterChip
              key={b.val}
              label={b.label}
              selected={draftFilters.bhkList.includes(b.val)}
              onPress={() =>
                setDraftFilters((d) => ({ ...d, bhkList: toggleArr(d.bhkList, b.val) }))
              }
            />
          ))}
        </View>

        <Text style={styles.filterGroupTitle}>Furnishing Status</Text>
        <View style={styles.chipGrid}>
          {(['Fully Furnished', 'Semi Furnished', 'Unfurnished'] as FurnishingStatus[]).map((fn) => (
            <FilterChip
              key={fn}
              label={fn}
              selected={draftFilters.furnishingList.includes(fn)}
              onPress={() =>
                setDraftFilters((d) => ({
                  ...d,
                  furnishingList: toggleArr(d.furnishingList, fn),
                }))
              }
            />
          ))}
        </View>

        <Text style={styles.filterGroupTitle}>Availability</Text>
        <View style={styles.chipGrid}>
          {(['Available Now', 'Available Soon'] as AvailabilityStatus[]).map((av) => (
            <FilterChip
              key={av}
              label={av}
              selected={draftFilters.availability.includes(av)}
              onPress={() =>
                setDraftFilters((d) => ({
                  ...d,
                  availability: toggleArr(d.availability, av),
                }))
              }
            />
          ))}
        </View>

        <Text style={styles.filterGroupTitle}>Amenities</Text>
        <View style={styles.chipGrid}>
          {ALL_AMENITIES.map((am) => (
            <FilterChip
              key={am}
              label={am}
              selected={draftFilters.amenities.includes(am)}
              onPress={() =>
                setDraftFilters((d) => ({ ...d, amenities: toggleArr(d.amenities, am) }))
              }
            />
          ))}
        </View>

        <Text style={styles.filterGroupTitle}>Additional Preferences</Text>
        <View style={styles.chipGrid}>
          <FilterChip
            label="Family Preferred"
            selected={draftFilters.familyPreferred}
            onPress={() =>
              setDraftFilters((d) => ({ ...d, familyPreferred: !d.familyPreferred }))
            }
          />
          <FilterChip
            label="Bachelor Friendly"
            selected={draftFilters.bachelorFriendly}
            onPress={() =>
              setDraftFilters((d) => ({ ...d, bachelorFriendly: !d.bachelorFriendly }))
            }
          />
          <FilterChip
            label="Gated Community"
            selected={draftFilters.gatedCommunity}
            onPress={() =>
              setDraftFilters((d) => ({ ...d, gatedCommunity: !d.gatedCommunity }))
            }
          />
        </View>
      </BottomSheetModal>

      {/* Screen 17: Sort Properties Bottom Sheet */}
      <BottomSheetModal
        visible={sortOpen}
        title="Sort Properties"
        onClose={() => setSortOpen(false)}>
        {SORT_OPTIONS.map((opt) => {
          const active = filters.sortBy === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => {
                setFilters((f) => ({ ...f, sortBy: opt.key }));
                setSortOpen(false);
              }}
              style={[styles.sortOption, active && styles.sortOptionActive]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.sortOptTitle, active && { color: Colors.primary }]}>
                  {opt.label}
                </Text>
                <Text style={styles.sortOptDesc}>{opt.desc}</Text>
              </View>
              <Ionicons
                name={active ? 'radio-button-on' : 'radio-button-off'}
                size={22}
                color={active ? Colors.primary : Colors.textMuted}
              />
            </Pressable>
          );
        })}
      </BottomSheetModal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  topSection: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    backgroundColor: Colors.background,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  title: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 23,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  actionStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  resultCount: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  clearBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    backgroundColor: Colors.errorSoft,
  },
  clearBtnText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 12,
    color: Colors.error,
  },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primarySoft,
  },
  sortBtnText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 12,
    color: Colors.primary,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  recentWrap: {
    marginBottom: Spacing.lg,
  },
  recentTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  recentTitle: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  recentClear: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 12.5,
    color: Colors.primary,
  },
  recentChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
  },
  recentChipText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12.5,
    color: Colors.textPrimary,
  },
  filterGroupTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 15,
    color: Colors.textPrimary,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sortOptionActive: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
  },
  sortOptTitle: {
    fontFamily: Typography.headingSemiBold,
    fontSize: 15,
    color: Colors.textPrimary,
  },
  sortOptDesc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12.5,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});
