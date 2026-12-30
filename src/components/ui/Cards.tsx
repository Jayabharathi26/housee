import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { resolveImageSource } from '@/data/images';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';
import { Enquiry, NotificationItem, Property, Visit } from '@/types/models';
import { formatBHK, formatINR, formatRelativeTime, formatShortDate } from '@/utils/format';

import { formatStatusLabel, getStatusTone, ProfileAvatar, StatusBadge } from './Display';

interface PropertyCardProps {
  property: Property;
  onPress: () => void;
  saved?: boolean;
  onToggleSave?: () => void;
  horizontal?: boolean;
  style?: ViewStyle;
}

export function PropertyCard({
  property,
  onPress,
  saved = false,
  onToggleSave,
  horizontal = false,
  style,
}: PropertyCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.propCard,
        horizontal && styles.propCardHoriz,
        pressed && { opacity: 0.96, transform: [{ scale: 0.992 }] },
        style,
      ]}>
      <View style={[styles.imageWrap, horizontal && { height: 150 }]}>
        <Image
          source={resolveImageSource(property.coverImage || property.images[0])}
          style={styles.propImage}
          resizeMode="cover"
        />
        <View style={styles.topRow}>
          <View style={styles.typePill}>
            <Text style={styles.typePillText}>{property.propertyType}</Text>
          </View>
          {onToggleSave ? (
            <Pressable
              hitSlop={10}
              onPress={(e) => {
                e.stopPropagation();
                onToggleSave();
              }}
              style={styles.heartBtn}>
              <Ionicons
                name={saved ? 'heart' : 'heart-outline'}
                size={18}
                color={saved ? Colors.error : Colors.white}
              />
            </Pressable>
          ) : null}
        </View>
        <View style={styles.availPillWrap}>
          <View
            style={[
              styles.availPill,
              property.availabilityStatus === 'Available Now'
                ? { backgroundColor: Colors.success }
                : { backgroundColor: Colors.warning },
            ]}>
            <Text style={styles.availPillText}>{property.availabilityStatus}</Text>
          </View>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.priceRow}>
          <Text style={styles.rentPrice}>
            {formatINR(property.rent)}
            <Text style={styles.rentUnit}>/mo</Text>
          </Text>
          <StatusBadge label={formatBHK(property.bhk, property.propertyType)} tone="primary" small />
        </View>

        <Text numberOfLines={1} style={styles.propTitle}>
          {property.title}
        </Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={14} color={Colors.textSecondary} />
          <Text numberOfLines={1} style={styles.locationText}>
            {property.locality}, {property.city}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="sparkles-outline" size={13} color={Colors.textSecondary} />
            <Text style={styles.metaText}>{property.furnishing}</Text>
          </View>
          <View style={styles.metaDot} />
          <Text style={styles.metaText}>{property.area} sq.ft</Text>
        </View>
      </View>
    </Pressable>
  );
}

interface CategoryCardProps {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  selected?: boolean;
  onPress: () => void;
}

export function CategoryCard({ label, icon, selected = false, onPress }: CategoryCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.catCard,
        selected && styles.catCardSelected,
        pressed && { opacity: 0.88 },
      ]}>
      <View style={[styles.catIconWrap, selected && { backgroundColor: 'rgba(255,255,255,0.18)' }]}>
        <Ionicons name={icon} size={20} color={selected ? Colors.white : Colors.primary} />
      </View>
      <Text numberOfLines={1} style={[styles.catLabel, selected && { color: Colors.white }]}>
        {label}
      </Text>
    </Pressable>
  );
}

interface EnquiryCardProps {
  enquiry: Enquiry;
  property?: Property;
  personName: string;
  isOwnerView?: boolean;
  onPress: () => void;
}

export function EnquiryCard({
  enquiry,
  property,
  personName,
  isOwnerView = false,
  onPress,
}: EnquiryCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.listCard, pressed && { opacity: 0.94 }]}>
      <View style={styles.listRow}>
        {property ? (
          <Image
            source={resolveImageSource(property.coverImage)}
            style={styles.thumb}
            resizeMode="cover"
          />
        ) : (
          <ProfileAvatar name={personName} size={56} />
        )}
        <View style={{ flex: 1, gap: 3 }}>
          <View style={styles.between}>
            <Text numberOfLines={1} style={styles.listTitle}>
              {property?.title ?? 'Rental Property'}
            </Text>
            <StatusBadge
              label={formatStatusLabel(enquiry.status)}
              tone={getStatusTone(enquiry.status)}
              small
            />
          </View>
          <Text numberOfLines={1} style={styles.listSub}>
            {isOwnerView ? `From: ${personName}` : `Owner: ${personName}`}
          </Text>
          <Text numberOfLines={1} style={styles.listMeta}>
            Move-in {formatShortDate(enquiry.moveInDate)} • {enquiry.occupants}{' '}
            {enquiry.occupants === 1 ? 'person' : 'people'} • {formatRelativeTime(enquiry.createdAt)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

interface VisitCardProps {
  visit: Visit;
  property?: Property;
  personName: string;
  isOwnerView?: boolean;
  onPress: () => void;
}

export function VisitCard({ visit, property, personName, isOwnerView = false, onPress }: VisitCardProps) {
  const displayDate = visit.confirmedDate ?? visit.requestedDate;
  const displayTime = visit.confirmedTime ?? visit.requestedTime;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.listCard, pressed && { opacity: 0.94 }]}>
      <View style={styles.listRow}>
        <View style={styles.dateBox}>
          <Text style={styles.dateBoxMonth}>
            {new Date(displayDate).toLocaleDateString('en-IN', { month: 'short' }).toUpperCase()}
          </Text>
          <Text style={styles.dateBoxDay}>{new Date(displayDate).getDate() || '--'}</Text>
        </View>
        <View style={{ flex: 1, gap: 3 }}>
          <View style={styles.between}>
            <Text numberOfLines={1} style={styles.listTitle}>
              {property?.title ?? 'Property Visit'}
            </Text>
            <StatusBadge
              label={formatStatusLabel(visit.status)}
              tone={getStatusTone(visit.status)}
              small
            />
          </View>
          <Text numberOfLines={1} style={styles.listSub}>
            {isOwnerView ? `Visitor: ${personName}` : `Owner: ${personName}`}
          </Text>
          <View style={styles.metaRow}>
            <Ionicons name="time-outline" size={13} color={Colors.primary} />
            <Text style={[styles.listMeta, { color: Colors.primary, fontFamily: Typography.bodySemiBold }]}>
              {displayTime}
            </Text>
            <Text style={styles.listMeta}>• {property?.locality ?? ''}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

interface NotificationCardProps {
  item: NotificationItem;
  onPress: () => void;
}

export function NotificationCard({ item, onPress }: NotificationCardProps) {
  const icon: keyof typeof Ionicons.glyphMap =
    item.type.includes('visit')
      ? 'calendar-outline'
      : item.type.includes('message')
      ? 'chatbubble-ellipses-outline'
      : item.type.includes('enquiry') || item.type.includes('response')
      ? 'mail-open-outline'
      : item.type.includes('listing')
      ? 'home-outline'
      : 'sparkles-outline';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.notifCard,
        !item.isRead && styles.notifUnread,
        pressed && { opacity: 0.92 },
      ]}>
      <View style={[styles.notifIcon, !item.isRead && { backgroundColor: Colors.primary }]}>
        <Ionicons
          name={icon}
          size={18}
          color={!item.isRead ? Colors.white : Colors.primary}
        />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <View style={styles.between}>
          <Text numberOfLines={1} style={[styles.listTitle, !item.isRead && { color: Colors.primaryDark }]}>
            {item.title}
          </Text>
          <Text style={styles.timeText}>{formatRelativeTime(item.createdAt)}</Text>
        </View>
        <Text numberOfLines={2} style={styles.notifBody}>
          {item.message}
        </Text>
      </View>
      {!item.isRead ? <View style={styles.unreadDot} /> : null}
    </Pressable>
  );
}

interface MessageBubbleProps {
  text: string;
  timestamp: string;
  isMine: boolean;
  read?: boolean;
}

export function MessageBubble({ text, timestamp, isMine, read = false }: MessageBubbleProps) {
  const timeStr = new Date(timestamp).toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return (
    <View style={[styles.bubbleWrap, isMine ? { alignItems: 'flex-end' } : { alignItems: 'flex-start' }]}>
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleOther]}>
        <Text style={[styles.bubbleText, isMine && { color: Colors.white }]}>{text}</Text>
      </View>
      <View style={styles.bubbleMeta}>
        <Text style={styles.bubbleTime}>{timeStr}</Text>
        {isMine ? (
          <Ionicons
            name={read ? 'checkmark-done' : 'checkmark'}
            size={13}
            color={read ? Colors.info : Colors.textMuted}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  propCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    ...Shadows.card,
  },
  propCardHoriz: {
    width: 268,
    marginRight: Spacing.md,
    marginBottom: 4,
  },
  imageWrap: {
    height: 186,
    backgroundColor: Colors.surfaceAlt,
  },
  propImage: {
    width: '100%',
    height: '100%',
  },
  topRow: {
    position: 'absolute',
    top: Spacing.md,
    left: Spacing.md,
    right: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  typePill: {
    backgroundColor: 'rgba(16, 26, 23, 0.62)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
  },
  typePillText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 11,
    color: Colors.white,
  },
  heartBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(16, 26, 23, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  availPillWrap: {
    position: 'absolute',
    bottom: Spacing.sm,
    left: Spacing.md,
  },
  availPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  availPillText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 10.5,
    color: Colors.white,
  },
  cardBody: {
    padding: Spacing.md + 2,
    gap: 5,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rentPrice: {
    fontFamily: Typography.headingBold,
    fontSize: 18,
    color: Colors.primary,
  },
  rentUnit: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  propTitle: {
    fontFamily: Typography.headingSemiBold,
    fontSize: 15.5,
    color: Colors.textPrimary,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationText: {
    flex: 1,
    fontFamily: Typography.bodyRegular,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12,
    color: Colors.textSecondary,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: Colors.textMuted,
  },
  catCard: {
    width: 96,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: 7,
    marginRight: Spacing.sm + 2,
    ...Shadows.soft,
  },
  catCardSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  catIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 11.5,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  listCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    ...Shadows.soft,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceAlt,
  },
  dateBox: {
    width: 58,
    height: 62,
    borderRadius: Radius.md,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  dateBoxMonth: {
    fontFamily: Typography.bodyBold,
    fontSize: 10.5,
    color: Colors.primary,
    letterSpacing: 0.6,
  },
  dateBoxDay: {
    fontFamily: Typography.headingExtraBold,
    fontSize: 22,
    color: Colors.primaryDark,
    lineHeight: 26,
  },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  listTitle: {
    flex: 1,
    fontFamily: Typography.headingSemiBold,
    fontSize: 14.5,
    color: Colors.textPrimary,
  },
  listSub: {
    fontFamily: Typography.bodyMedium,
    fontSize: 12.5,
    color: Colors.textSecondary,
  },
  listMeta: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12,
    color: Colors.textMuted,
  },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md + 2,
    marginBottom: Spacing.sm + 2,
  },
  notifUnread: {
    backgroundColor: Colors.primarySoft,
    borderColor: 'rgba(23,76,69,0.2)',
  },
  notifIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 11.5,
    color: Colors.textMuted,
  },
  notifBody: {
    fontFamily: Typography.bodyRegular,
    fontSize: 13,
    lineHeight: 18,
    color: Colors.textSecondary,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    marginTop: 6,
  },
  bubbleWrap: {
    marginBottom: Spacing.md,
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radius.lg,
  },
  bubbleMine: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    lineHeight: 20,
    color: Colors.textPrimary,
  },
  bubbleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
    paddingHorizontal: 4,
  },
  bubbleTime: {
    fontFamily: Typography.bodyRegular,
    fontSize: 10.5,
    color: Colors.textMuted,
  },
});
