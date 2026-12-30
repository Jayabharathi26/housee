import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextStyle, ViewStyle } from 'react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

interface ButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function PrimaryButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  icon,
  iconRight,
  fullWidth = true,
  size = 'md',
  style,
  textStyle,
}: ButtonProps) {
  const height = size === 'sm' ? 40 : size === 'lg' ? 54 : 50;
  const fontSize = size === 'sm' ? 13.5 : 15;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        styles.primary,
        { height, alignSelf: fullWidth ? 'stretch' : 'flex-start' },
        pressed && !disabled && styles.primaryPressed,
        (disabled || loading) && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={Colors.white} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={Colors.white} /> : null}
          <Text style={[styles.primaryText, { fontSize }, textStyle]}>{title}</Text>
          {iconRight ? <Ionicons name={iconRight} size={18} color={Colors.white} /> : null}
        </>
      )}
    </Pressable>
  );
}

export function SecondaryButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  icon,
  iconRight,
  fullWidth = true,
  size = 'md',
  style,
  textStyle,
}: ButtonProps) {
  const height = size === 'sm' ? 40 : size === 'lg' ? 54 : 50;
  const fontSize = size === 'sm' ? 13.5 : 15;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        styles.secondary,
        { height, alignSelf: fullWidth ? 'stretch' : 'flex-start' },
        pressed && !disabled && styles.secondaryPressed,
        (disabled || loading) && styles.disabledSoft,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={Colors.primary} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={Colors.primary} /> : null}
          <Text style={[styles.secondaryText, { fontSize }, textStyle]}>{title}</Text>
          {iconRight ? <Ionicons name={iconRight} size={18} color={Colors.primary} /> : null}
        </>
      )}
    </Pressable>
  );
}

export function DangerButton({
  title,
  onPress,
  disabled = false,
  icon,
  fullWidth = true,
  size = 'md',
  style,
}: ButtonProps) {
  const height = size === 'sm' ? 40 : 48;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base,
        styles.danger,
        { height, alignSelf: fullWidth ? 'stretch' : 'flex-start' },
        pressed && { opacity: 0.85 },
        disabled && styles.disabledSoft,
        style,
      ]}>
      {icon ? <Ionicons name={icon} size={17} color={Colors.error} /> : null}
      <Text style={styles.dangerText}>{title}</Text>
    </Pressable>
  );
}

export function GhostButton({ title, onPress, icon, style, textStyle }: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.ghost, pressed && { opacity: 0.65 }, style]}>
      {icon ? <Ionicons name={icon} size={16} color={Colors.primary} /> : null}
      <Text style={[styles.ghostText, textStyle]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
  },
  primary: {
    backgroundColor: Colors.primary,
    ...Shadows.soft,
  },
  primaryPressed: {
    backgroundColor: Colors.primaryDark,
    transform: [{ scale: 0.99 }],
  },
  primaryText: {
    fontFamily: Typography.bodySemiBold,
    color: Colors.white,
    letterSpacing: 0.1,
  },
  secondary: {
    backgroundColor: Colors.primarySoft,
    borderWidth: 1,
    borderColor: Colors.secondary,
  },
  secondaryPressed: {
    backgroundColor: '#DAE6E3',
  },
  secondaryText: {
    fontFamily: Typography.bodySemiBold,
    color: Colors.primary,
  },
  danger: {
    backgroundColor: Colors.errorSoft,
    borderWidth: 1,
    borderColor: 'rgba(217, 83, 79, 0.28)',
  },
  dangerText: {
    fontFamily: Typography.bodySemiBold,
    color: Colors.error,
    fontSize: 14.5,
  },
  disabled: {
    opacity: 0.5,
  },
  disabledSoft: {
    opacity: 0.5,
  },
  ghost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  ghostText: {
    fontFamily: Typography.bodySemiBold,
    color: Colors.primary,
    fontSize: 14,
  },
});
