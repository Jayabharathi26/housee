import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import {
  Dimensions,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  EmptyState,
  getStatusTone,
  PrimaryButton,
  ProfileAvatar,
  SecondaryButton,
  StatusBadge,
} from '@/components/ui';
import { useApp } from '@/context/AppContext';
import { resolveImageSource } from '@/data/images';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { formatBHK, formatINR, formatShortDate } from '@/utils/format';

const SCREEN_W = Math.min(Dimensions.get('window').width, 440);

export default function PropertyDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    state,
    currentUser,
    isSaved,
    toggleWishlist,
    updateListingStatus,
    showToast,
  } = useApp();
  const [activeSlide, setActiveSlide] = useState(0);

  const property = state.properties.find((p) => p.id === id);

  if (!property) {
    return (
      <SafeAreaView style={styles.root}>
        <EmptyState
          icon="home-outline"
          title="Property Not Found"
          description="This property listing may have been removed by the owner."
          actionLabel="Go Back"
          onAction={() => router.back()}
        />
      </SafeAreaView>
    );
  }

  const owner = state.users.find((u) => u.id === property.ownerId);
  const isOwnerViewing = currentUser?.role === 'owner' && currentUser?.id === property.ownerId;
  const saved = isSaved(property.id);
  const images = property.images.length > 0 ? property.images : [property.coverImage];
  const enqCount = state.enquiries.filter((e) => e.propertyId === property.id).length;
  const visitCount = state.visits.filter((v) => v.propertyId === property.id).length;

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_W);
    setActiveSlide(idx);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${property.title} in ${property.locality}, ${property.city} – ${formatINR(property.rent)}/month on HOUSEE!`,
      });
    } catch {
      showToast('Share link ready!', 'info');
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Image Carousel */}
        <View style={styles.galleryWrap}>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}>
            {images.map((img, i) => (
              <Pressable
                key={`${img}_${i}`}
                onPress={() =>
                  router.push({
                    pathname: '/property/gallery',
                    params: { id: property.id, index: String(i) },
                  })
                }>
                <Image
                  source={resolveImageSource(img)}
                  style={[styles.heroImg, { width: SCREEN_W }]}
                  resizeMode="cover"
                />
              </Pressable>
            ))}
          </ScrollView>

          <SafeAreaView edges={['top']} style={styles.overlayTop}>
            <Pressable onPress={() => router.back()} style={styles.circleBtn}>
              <Ionicons name="arrow-back" size={20} color={Colors.textPrimary} />
            </Pressable>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable onPress={handleShare} style={styles.circleBtn}>
                <Ionicons name="share-social-outline" size={19} color={Colors.textPrimary} />
              </Pressable>
              {!isOwnerViewing ? (
                <Pressable onPress={() => toggleWishlist(property.id)} style={styles.circleBtn}>
                  <Ionicons
                    name={saved ? 'heart' : 'heart-outline'}
                    size={20}
                    color={saved ? Colors.error : Colors.textPrimary}
                  />
                </Pressable>
              ) : null}
            </View>
          </SafeAreaView>

          <View style={styles.counterPill}>
            <Ionicons name="images-outline" size={13} color={Colors.white} />
            <Text style={styles.counterText}>
              {activeSlide + 1} / {images.length}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          {/* Status + Badges */}
          <View style={styles.badgeRow}>
            <StatusBadge label={property.propertyType} tone="primary" small />
            <StatusBadge label={property.furnishing} tone="accent" small />
            <StatusBadge
              label={
                isOwnerViewing
                  ? property.listingStatus.toUpperCase()
                  : property.availabilityStatus
              }
              tone={getStatusTone(isOwnerViewing ? property.listingStatus : property.availabilityStatus)}
              small
            />
          </View>

          <Text style={styles.title}>{property.title}</Text>
          <View style={styles.locRow}>
            <Ionicons name="location-outline" size={16} color={Colors.primary} />
            <Text style={styles.locText}>
              {property.address.toLowerCase().includes(property.locality.toLowerCase())
                ? `${property.address}, ${property.city} – ${property.pincode}`
                : `${property.address}, ${property.locality}, ${property.city} – ${property.pincode}`}
            </Text>
          </View>

          {/* Price Breakdown Card */}
          <View style={styles.priceCard}>
            <View style={styles.priceItem}>
              <Text style={styles.priceLabel}>Monthly Rent</Text>
              <Text style={styles.priceValue}>{formatINR(property.rent)}</Text>
            </View>
            <View style={styles.priceDivider} />
            <View style={styles.priceItem}>
              <Text style={styles.priceLabel}>Security Deposit</Text>
              <Text style={styles.priceValSm}>{formatINR(property.deposit)}</Text>
            </View>
            <View style={styles.priceDivider} />
            <View style={styles.priceItem}>
              <Text style={styles.priceLabel}>Maintenance</Text>
              <Text style={styles.priceValSm}>
                {property.maintenance > 0 ? `${formatINR(property.maintenance)}/mo` : 'Included'}
              </Text>
            </View>
          </View>

          {/* Owner Quick Metrics (Owner View Only) */}
          {isOwnerViewing ? (
            <View style={styles.ownerStatsCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.ownerStatNum}>{enqCount}</Text>
                <Text style={styles.ownerStatLabel}>Total Enquiries</Text>
              </View>
              <View style={styles.priceDivider} />
              <View style={{ flex: 1 }}>
                <Text style={styles.ownerStatNum}>{visitCount}</Text>
                <Text style={styles.ownerStatLabel}>Visit Requests</Text>
              </View>
              <View style={styles.priceDivider} />
              <View style={{ flex: 1 }}>
                <Text style={styles.ownerStatNum}>{property.popularity}</Text>
                <Text style={styles.ownerStatLabel}>Interest Score</Text>
              </View>
            </View>
          ) : null}

          {/* Key Specifications */}
          <Text style={styles.sectionTitle}>Property Highlights</Text>
          <View style={styles.specsGrid}>
            {[
              { icon: 'bed-outline' as const, label: 'Config', val: formatBHK(property.bhk, property.propertyType) },
              { icon: 'water-outline' as const, label: 'Bathrooms', val: `${property.bathrooms} Bath` },
              { icon: 'resize-outline' as const, label: 'Area', val: `${property.area} sq.ft` },
              { icon: 'layers-outline' as const, label: 'Floor', val: `${property.floor} of ${property.totalFloors}` },
              { icon: 'calendar-outline' as const, label: 'Available', val: formatShortDate(property.availabilityDate) },
              { icon: 'people-outline' as const, label: 'Preferred', val: property.preferredTenantType },
            ].map((s) => (
              <View key={s.label} style={styles.specBox}>
                <Ionicons name={s.icon} size={18} color={Colors.primary} />
                <Text style={styles.specLabel}>{s.label}</Text>
                <Text style={styles.specVal}>{s.val}</Text>
              </View>
            ))}
          </View>

          {/* Description */}
          <Text style={styles.sectionTitle}>About This Home</Text>
          <Text style={styles.bodyText}>{property.description}</Text>

          {property.houseRules ? (
            <View style={styles.subCard}>
              <Text style={styles.subCardTitle}>House Rules</Text>
              <Text style={styles.subCardText}>{property.houseRules}</Text>
            </View>
          ) : null}

          {/* Amenities */}
          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.amenitiesGrid}>
            {property.amenities.map((am) => (
              <View key={am} style={styles.amenityChip}>
                <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
                <Text style={styles.amenityText}>{am}</Text>
              </View>
            ))}
          </View>

          {/* Location & Nearby Facilities */}
          <Text style={styles.sectionTitle}>Location & Nearby</Text>
          <View style={styles.mapMock}>
            <View style={styles.mapPinCircle}>
              <Ionicons name="location" size={24} color={Colors.white} />
            </View>
            <Text style={styles.mapTitle}>
              {property.locality}, {property.city}
            </Text>
            <Text style={styles.mapNote}>
              {property.landmark ? `${property.landmark} • ` : ''}Live interactive map requires Maps API integration
            </Text>
          </View>

          {property.nearbyFacilities && property.nearbyFacilities.length > 0 ? (
            <View style={styles.nearbyList}>
              {property.nearbyFacilities.map((f) => (
                <View key={f.name} style={styles.nearbyRow}>
                  <View style={styles.nearbyIcon}>
                    <Ionicons
                      name={
                        f.category === 'School'
                          ? 'school-outline'
                          : f.category === 'Hospital'
                          ? 'medkit-outline'
                          : f.category === 'Transit'
                          ? 'train-outline'
                          : 'bag-handle-outline'
                      }
                      size={16}
                      color={Colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.nearbyName}>{f.name}</Text>
                    <Text style={styles.nearbyCat}>{f.category}</Text>
                  </View>
                  <Text style={styles.nearbyDist}>{f.distance}</Text>
                </View>
              ))}
            </View>
          ) : null}

          {/* Owner Info Card */}
          {!isOwnerViewing ? (
            <>
              <Text style={styles.sectionTitle}>Listed By</Text>
              <View style={styles.ownerCard}>
                <ProfileAvatar
                  name={owner?.fullName}
                  size={50}
                  verified={owner?.isVerified}
                  dark
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.ownerName}>{owner?.fullName ?? 'Property Owner'}</Text>
                  <Text style={styles.ownerMeta}>
                    {owner?.isVerified ? 'Verified Owner (Demo)' : 'Property Owner'} •{' '}
                    {property.contactPreference ?? 'Phone & Chat'}
                  </Text>
                </View>
                <Pressable
                  onPress={() =>
                    router.push({ pathname: '/property/contact', params: { id: property.id } })
                  }
                  style={styles.contactPill}>
                  <Text style={styles.contactPillText}>Contact</Text>
                </Pressable>
              </View>

              <View style={styles.extraActions}>
                <SecondaryButton
                  title="Send Enquiry"
                  icon="mail-outline"
                  size="sm"
                  onPress={() =>
                    router.push({ pathname: '/property/enquiry', params: { id: property.id } })
                  }
                  style={{ flex: 1 }}
                />
                <SecondaryButton
                  title="Schedule Visit"
                  icon="calendar-outline"
                  size="sm"
                  onPress={() =>
                    router.push({ pathname: '/property/schedule-visit', params: { id: property.id } })
                  }
                  style={{ flex: 1 }}
                />
              </View>
            </>
          ) : (
            <View style={{ gap: Spacing.sm, marginTop: Spacing.lg }}>
              <PrimaryButton
                title="Edit Listing Details"
                icon="create-outline"
                onPress={() =>
                  router.push({ pathname: '/property/edit', params: { id: property.id } })
                }
              />
              <View style={{ flexDirection: 'row', gap: Spacing.md }}>
                <SecondaryButton
                  title={property.listingStatus === 'active' ? 'Deactivate' : 'Activate'}
                  size="sm"
                  onPress={() => {
                    updateListingStatus(
                      property.id,
                      property.listingStatus === 'active' ? 'inactive' : 'active'
                    );
                    showToast('Listing status updated', 'success');
                  }}
                  style={{ flex: 1 }}
                />
                <SecondaryButton
                  title="Mark as Rented"
                  size="sm"
                  onPress={() => {
                    updateListingStatus(property.id, 'rented');
                    showToast('Marked as Rented', 'success');
                  }}
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      {!isOwnerViewing ? (
        <SafeAreaView edges={['bottom']} style={styles.stickyBar}>
          <View>
            <Text style={styles.stickyLabel}>Monthly Rent</Text>
            <Text style={styles.stickyRent}>
              {formatINR(property.rent)}
              <Text style={styles.stickyUnit}>/mo</Text>
            </Text>
          </View>
          <PrimaryButton
            title="Contact Owner"
            icon="chatbubble-ellipses-outline"
            fullWidth={false}
            onPress={() =>
              router.push({ pathname: '/property/contact', params: { id: property.id } })
            }
            style={{ paddingHorizontal: Spacing.xl }}
          />
        </SafeAreaView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: Colors.background },
  galleryWrap: { height: 290, backgroundColor: Colors.surfaceAlt },
  heroImg: { height: 290 },
  overlayTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.glassWhite,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.soft,
  },
  counterPill: {
    position: 'absolute',
    bottom: Spacing.md,
    right: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(16,26,23,0.68)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.pill,
  },
  counterText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 12,
    color: Colors.white,
  },
  content: { padding: Spacing.lg },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.sm,
  },
  title: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 23,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginBottom: Spacing.lg,
  },
  locText: {
    flex: 1,
    fontFamily: Typography.bodyRegular,
    fontSize: 13.5,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  priceCard: {
    flexDirection: 'row',
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md + 2,
    paddingHorizontal: Spacing.sm,
    marginBottom: Spacing.lg,
    ...Shadows.soft,
  },
  priceItem: { flex: 1, alignItems: 'center', gap: 3 },
  priceDivider: { width: 1, backgroundColor: Colors.border },
  priceLabel: { fontFamily: Typography.bodyRegular, fontSize: 11.5, color: Colors.textSecondary },
  priceValue: { fontFamily: Typography.headingExtraBold, fontSize: 17, color: Colors.primary },
  priceValSm: { fontFamily: Typography.headingBold, fontSize: 14, color: Colors.textPrimary },
  ownerStatsCard: {
    flexDirection: 'row',
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.card,
    paddingVertical: Spacing.md,
    marginBottom: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  ownerStatNum: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 20,
    color: Colors.primaryDark,
    textAlign: 'center',
  },
  ownerStatLabel: {
    fontFamily: Typography.bodyMedium,
    fontSize: 11.5,
    color: Colors.primary,
    textAlign: 'center',
  },
  sectionTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 17.5,
    color: Colors.textPrimary,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  specsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  specBox: {
    width: '31.5%',
    backgroundColor: Colors.card,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    gap: 3,
  },
  specLabel: { fontFamily: Typography.bodyRegular, fontSize: 11, color: Colors.textMuted },
  specVal: { fontFamily: Typography.bodySemiBold, fontSize: 12.5, color: Colors.textPrimary },
  bodyText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    lineHeight: 22,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
  },
  subCard: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  subCardTitle: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13.5,
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  subCardText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 13,
    lineHeight: 19,
    color: Colors.textSecondary,
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.md,
  },
  amenityText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12.5,
    color: Colors.textPrimary,
  },
  mapMock: {
    backgroundColor: Colors.primarySoft,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.secondary,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.md,
  },
  mapPinCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapTitle: { fontFamily: Typography.headingBold, fontSize: 15, color: Colors.primaryDark },
  mapNote: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  nearbyList: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  nearbyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  nearbyIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearbyName: { fontFamily: Typography.bodySemiBold, fontSize: 13.5, color: Colors.textPrimary },
  nearbyCat: { fontFamily: Typography.bodyRegular, fontSize: 11.5, color: Colors.textMuted },
  nearbyDist: { fontFamily: Typography.bodySemiBold, fontSize: 12.5, color: Colors.primary },
  ownerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md + 2,
    marginBottom: Spacing.md,
  },
  ownerName: { fontFamily: Typography.headingBold, fontSize: 15.5, color: Colors.textPrimary },
  ownerMeta: { fontFamily: Typography.bodyRegular, fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  contactPill: {
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.pill,
  },
  contactPillText: { fontFamily: Typography.bodySemiBold, fontSize: 13, color: Colors.primary },
  extraActions: { flexDirection: 'row', gap: Spacing.md },
  stickyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.card,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    ...Shadows.floating,
  },
  stickyLabel: { fontFamily: Typography.bodyRegular, fontSize: 11.5, color: Colors.textSecondary },
  stickyRent: { fontFamily: Typography.headingExtraBold, fontSize: 20, color: Colors.primary },
  stickyUnit: { fontFamily: Typography.bodyRegular, fontSize: 13, color: Colors.textSecondary },
});
