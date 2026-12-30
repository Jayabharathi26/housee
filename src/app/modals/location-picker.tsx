import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader, SearchBar } from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { CITY_LOCALITIES, INDIAN_CITIES } from '@/types/models';

export default function LocationPickerModal() {
  const { state, setSelectedCity } = useApp();
  const [query, setQuery] = useState('');

  const filtered = INDIAN_CITIES.filter((c) =>
    c.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <SafeAreaView style={styles.root}>
      <ScreenHeader title="Choose City" subtitle="Filter rental homes by location" />
      <View style={styles.searchWrap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder="Search city..."
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(c) => c}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const active = state.selectedCity === item;
          const count =
            item === 'All Cities'
              ? state.properties.filter((p) => p.listingStatus === 'active').length
              : state.properties.filter((p) => p.listingStatus === 'active' && p.city === item).length;
          return (
            <Pressable
              onPress={() => {
                setSelectedCity(item);
                router.back();
              }}
              style={[styles.row, active && styles.rowActive]}>
              <View style={styles.iconBox}>
                <Ionicons name="location-outline" size={19} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.city, active && { color: Colors.primaryDark }]}>{item}</Text>
                <Text style={styles.meta}>
                  {count} active listings
                  {CITY_LOCALITIES[item] ? ` • ${CITY_LOCALITIES[item].slice(0, 3).join(', ')}` : ''}
                </Text>
              </View>
              {active ? <Ionicons name="checkmark-circle" size={22} color={Colors.primary} /> : null}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  searchWrap: { padding: Spacing.lg, paddingBottom: 0 },
  list: { padding: Spacing.lg, gap: Spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    padding: Spacing.md + 2,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  rowActive: { backgroundColor: Colors.primarySoft, borderColor: Colors.primary },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  city: { fontFamily: Typography.headingSemiBold, fontSize: 15.5, color: Colors.textPrimary },
  meta: { fontFamily: Typography.bodyRegular, fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
});
