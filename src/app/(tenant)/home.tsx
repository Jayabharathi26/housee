import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  CategoryCard,
  ProfileAvatar,
  PropertyCard,
  SearchBar,
  SectionHeader,
} from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { Colors, Gradients, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { PropertyType } from '@/types/models';
import { getFirstName, getGreeting } from '@/utils/format';

const CATEGORIES: { label: string; type: PropertyType; icon: keyof typeof Ionicons.glyphMap }[] = [
  { label: 'Apartment', type: 'Apartment', icon: 'business-outline' },
  { label: 'Independent', type: 'Independent House', icon: 'home-outline' },
  { label: 'Villa', type: 'Villa', icon: 'leaf-outline' },
  { label: 'Studio', type: 'Studio', icon: 'bed-outline' },
  { label: 'PG / Shared', type: 'PG', icon: 'people-outline' },
];

export default function TenantHomeScreen() {
  const {
    state,
    currentUser,
    isSaved,
    toggleWishlist,
    getUnreadNotificationCount,
    getUnreadMessageCount,
  } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const unreadNotifs = getUnreadNotificationCount();
  const unreadMsgs = getUnreadMessageCount();

  const activeProps = useMemo(() => {
    const base = state.properties.filter((p) => p.listingStatus === 'active');
    if (state.selectedCity && state.selectedCity !== 'All Cities') {
      return base.filter((p) => p.city === state.selectedCity);
    }
    return base;
  }, [state.properties, state.selectedCity]);

  const recommended = useMemo(
    () => [...activeProps].sort((a, b) => b.popularity - a.popularity).slice(0, 6),
    [activeProps]
  );

  const newlyListed = useMemo(
    () =>
      [...activeProps]
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6),
    [activeProps]
  );

  const nearby = useMemo(() => activeProps.slice(0, 4), [activeProps]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        contentContainerStyle={styles.scroll}>
        {/* Top Greeting Header */}
        <View style={styles.topRow}>
          <Pressable
            onPress={() => router.push('/(tenant)/profile')}
            style={styles.userBlock}>
            <ProfileAvatar name={currentUser?.fullName} size={44} dark />
            <View>
              <Text style={styles.greeting}>
                {getGreeting()}, {getFirstName(currentUser?.fullName)}
              </Text>
              <Pressable
                onPress={() => router.push('/modals/location-picker')}
                style={styles.locTrigger}>
                <Ionicons name="location" size={13} color={Colors.primary} />
                <Text style={styles.locText}>{state.selectedCity}</Text>
                <Ionicons name="chevron-down" size={13} color={Colors.textSecondary} />
              </Pressable>
            </View>
          </Pressable>

          <View style={styles.headerIcons}>
            <Pressable
              onPress={() => router.push('/messages')}
              style={styles.iconBtn}>
              <Ionicons name="chatbubble-ellipses-outline" size={20} color={Colors.textPrimary} />
              {unreadMsgs > 0 ? <View style={styles.dotBadge} /> : null}
            </Pressable>
            <Pressable
              onPress={() => router.push('/notifications')}
              style={styles.iconBtn}>
              <Ionicons name="notifications-outline" size={20} color={Colors.textPrimary} />
              {unreadNotifs > 0 ? <View style={styles.dotBadge} /> : null}
            </Pressable>
          </View>
        </View>

        {/* Search Hero */}
        <Text style={styles.heroHeading}>Find Your Perfect Home</Text>
        <SearchBar
          value=""
          onChangeText={() => {}}
          editable={false}
          onPress={() => router.push('/(tenant)/explore')}
          onPressFilter={() => router.push({ pathname: '/(tenant)/explore', params: { openFilter: '1' } })}
          containerStyle={{ marginBottom: Spacing.xl }}
        />

        {/* Quick Promo Banner */}
        <LinearGradient
          colors={Gradients.brand}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}>
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.bannerEyebrow}>ZERO-HASSLE RENTING</Text>
            <Text style={styles.bannerTitle}>Connect directly with property owners</Text>
            <Text style={styles.bannerSub}>Compare homes, chat & schedule visits in seconds.</Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tenant)/explore')}
            style={styles.bannerBtn}>
            <Text style={styles.bannerBtnText}>Explore</Text>
          </Pressable>
        </LinearGradient>

        {/* Property Categories */}
        <SectionHeader title="Browse by Type" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: Spacing.lg }}>
          {CATEGORIES.map((c) => (
            <CategoryCard
              key={c.type}
              label={c.label}
              icon={c.icon}
              onPress={() =>
                router.push({ pathname: '/(tenant)/explore', params: { type: c.type } })
              }
            />
          ))}
        </ScrollView>

        {/* Recommended */}
        <SectionHeader
          title="Recommended for You"
          subtitle={state.selectedCity !== 'All Cities' ? `Top picks in ${state.selectedCity}` : 'Handpicked across India'}
          actionLabel="View All"
          onAction={() => router.push('/(tenant)/explore')}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: Spacing.xl }}>
          {recommended.map((item) => (
            <PropertyCard
              key={item.id}
              property={item}
              horizontal
              saved={isSaved(item.id)}
              onToggleSave={() => toggleWishlist(item.id)}
              onPress={() => router.push(`/property/${item.id}`)}
            />
          ))}
        </ScrollView>

        {/* Newly Listed */}
        <SectionHeader
          title="Newly Listed Properties"
          actionLabel="View All"
          onAction={() =>
            router.push({ pathname: '/(tenant)/explore', params: { sort: 'recent' } })
          }
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: Spacing.xl }}>
          {newlyListed.map((item) => (
            <PropertyCard
              key={item.id}
              property={item}
              horizontal
              saved={isSaved(item.id)}
              onToggleSave={() => toggleWishlist(item.id)}
              onPress={() => router.push(`/property/${item.id}`)}
            />
          ))}
        </ScrollView>

        {/* Explore Homes Near You */}
        <SectionHeader
          title="Explore Homes Near You"
          subtitle={`${nearby.length} available homes ready to tour`}
          actionLabel="View All"
          onAction={() => router.push('/(tenant)/explore')}
        />
        {nearby.map((item) => (
          <PropertyCard
            key={item.id}
            property={item}
            saved={isSaved(item.id)}
            onToggleSave={() => toggleWishlist(item.id)}
            onPress={() => router.push(`/property/${item.id}`)}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  userBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  greeting: {
    fontFamily: Typography.headingBold,
    fontSize: 16.5,
    color: Colors.textPrimary,
  },
  locTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  locText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.soft,
  },
  dotBadge: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
    borderWidth: 1.5,
    borderColor: Colors.white,
  },
  heroHeading: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 25,
    color: Colors.textPrimary,
    marginBottom: Spacing.md,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    marginBottom: Spacing.xxl,
    ...Shadows.card,
  },
  bannerEyebrow: {
    fontFamily: Typography.bodyBold,
    fontSize: 10,
    letterSpacing: 1.2,
    color: Colors.accent,
  },
  bannerTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 15.5,
    color: Colors.white,
  },
  bannerSub: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12,
    color: 'rgba(248,248,245,0.82)',
  },
  bannerBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: 9,
    borderRadius: Radius.md,
  },
  bannerBtnText: {
    fontFamily: Typography.bodyBold,
    fontSize: 13,
    color: Colors.primaryDark,
  },
});
