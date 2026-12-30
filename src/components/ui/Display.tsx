import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';

import { Colors, Radius, Spacing, Typography } from '@/theme/tokens';
import { getInitials } from '@/utils/format';

import { PrimaryButton } from './Buttons';

interface StatusBadgeProps {
  label: string;
  tone?: 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'accent';
  small?: boolean;
  style?: ViewStyle;
}

const TONE_MAP = {
  primary: { bg: Colors.primarySoft, text: Colors.primary },
  success: { bg: Colors.successSoft, text: Colors.success },
  warning: { bg: Colors.warningSoft, text: '#A86F16' },
  error: { bg: Colors.errorSoft, text: Colors.error },
  info: { bg: Colors.infoSoft, text: Colors.info },
  neutral: { bg: Colors.surfaceAlt, text: Colors.textSecondary },
  accent: { bg: Colors.accentSoft, text: '#7C5D29' },
};

export function StatusBadge({ label, tone = 'neutral', small = false, style }: StatusBadgeProps) {
  const palette = TONE_MAP[tone];
  return (
    <View
      style={[
        styles.badge,
        small && styles.badgeSmall,
        { backgroundColor: palette.bg },
        style,
      ]}>
      <Text style={[styles.badgeText, small && styles.badgeTextSmall, { color: palette.text }]}>
        {label}
      </Text>
    </View>
  );
}

export function getStatusTone(status: string): StatusBadgeProps['tone'] {
  switch (status.toLowerCase()) {
    case 'active':
    case 'available now':
    case 'confirmed':
    case 'accepted':
    case 'visit_confirmed':
    case 'completed':
      return 'success';
    case 'pending':
    case 'available soon':
    case 'visit_requested':
    case 'rescheduled':
      return 'warning';
    case 'responded':
    case 'rented':
      return 'info';
    case 'rejected':
    case 'cancelled':
      return 'error';
    case 'draft':
    case 'inactive':
    case 'closed':
      return 'neutral';
    default:
      return 'primary';
  }
}

export function formatStatusLabel(status: string): string {
  return status
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

interface ProfileAvatarProps {
  name?: string;
  size?: number;
  verified?: boolean;
  dark?: boolean;
}

export function ProfileAvatar({ name, size = 44, verified = false, dark = false }: ProfileAvatarProps) {
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={[
          styles.avatar,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: dark ? Colors.primary : Colors.primarySoft,
            borderColor: dark ? Colors.primaryDark : Colors.secondary,
          },
        ]}>
        <Text
          style={[
            styles.avatarText,
            {
              fontSize: Math.max(12, size * 0.36),
              color: dark ? Colors.white : Colors.primary,
            },
          ]}>
          {getInitials(name)}
        </Text>
      </View>
      {verified ? (
        <View style={[styles.verifiedDot, { width: Math.max(16, size * 0.32), height: Math.max(16, size * 0.32) }]}>
          <Ionicons name="checkmark" size={Math.max(10, size * 0.2)} color={Colors.white} />
        </View>
      ) : null}
    </View>
  );
}

interface EmptyStateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export function EmptyState({ icon, title, description, actionLabel, onAction, style }: EmptyStateProps) {
  return (
    <View style={[styles.empty, style]}>
      <View style={styles.emptyIconCircle}>
        <Ionicons name={icon} size={30} color={Colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDesc}>{description}</Text>
      {actionLabel && onAction ? (
        <PrimaryButton
          title={actionLabel}
          onPress={onAction}
          fullWidth={false}
          size="sm"
          style={{ marginTop: Spacing.lg, paddingHorizontal: Spacing.xl }}
        />
      ) : null}
    </View>
  );
}

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}

export function SectionHeader({ title, subtitle, actionLabel, onAction, style }: SectionHeaderProps) {
  return (
    <View style={[styles.sectionHeader, style]}>
      <View style={{ flex: 1 }}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} hitSlop={8}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function LoadingSkeletonCard() {
  return (
    <View style={styles.skeletonCard}>
      <View style={styles.skeletonImg} />
      <View style={{ padding: Spacing.md, gap: 8 }}>
        <View style={[styles.skeletonLine, { width: '70%', height: 16 }]} />
        <View style={[styles.skeletonLine, { width: '45%', height: 12 }]} />
        <View style={[styles.skeletonLine, { width: '35%', height: 14, marginTop: 4 }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
  },
  badgeSmall: {
    paddingHorizontal: 8,
    paddingVertical: 2.5,
  },
  badgeText: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 11.5,
  },
  badgeTextSmall: {
    fontSize: 10.5,
  },
  avatar: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  avatarText: {
    fontFamily: Typography.headingBold,
  },
  verifiedDot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    borderRadius: 99,
    backgroundColor: Colors.success,
    borderWidth: 1.5,
    borderColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl + 8,
    paddingHorizontal: Spacing.xxl,
  },
  emptyIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 19,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: Spacing.xs + 2,
  },
  emptyDesc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 19,
    color: Colors.textPrimary,
  },
  sectionSubtitle: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12.5,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  sectionAction: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13.5,
    color: Colors.primary,
  },
  skeletonCard: {
    backgroundColor: Colors.card,
    borderRadius: Radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
  },
  skeletonImg: {
    height: 160,
    backgroundColor: Colors.surfaceAlt,
  },
  skeletonLine: {
    backgroundColor: Colors.surfaceAlt,
    borderRadius: 6,
  },
});
