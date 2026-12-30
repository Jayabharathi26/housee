import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';

import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

interface AppTextInputProps extends TextInputProps {
  label?: string;
  error?: string;
  helper?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
  leftPrefix?: string;
  rightElement?: React.ReactNode;
  containerStyle?: ViewStyle;
}

export function AppTextInput({
  label,
  error,
  helper,
  leftIcon,
  leftPrefix,
  rightElement,
  containerStyle,
  multiline,
  style,
  ...rest
}: AppTextInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <View
        style={[
          styles.field,
          multiline && styles.fieldMultiline,
          focused && styles.fieldFocused,
          error ? styles.fieldError : null,
        ]}>
        {leftIcon ? (
          <Ionicons
            name={leftIcon}
            size={18}
            color={focused ? Colors.primary : Colors.textSecondary}
            style={styles.leftIcon}
          />
        ) : null}
        {leftPrefix ? <Text style={styles.prefix}>{leftPrefix}</Text> : null}
        <TextInput
          placeholderTextColor={Colors.textMuted}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          multiline={multiline}
          textAlignVertical={multiline ? 'top' : 'center'}
          style={[styles.input, multiline && styles.inputMultiline, style]}
          {...rest}
        />
        {rightElement}
      </View>
      {error ? (
        <View style={styles.errorRow}>
          <Ionicons name="alert-circle" size={13} color={Colors.error} />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : helper ? (
        <Text style={styles.helper}>{helper}</Text>
      ) : null}
    </View>
  );
}

export function PasswordInput(props: Omit<AppTextInputProps, 'secureTextEntry' | 'rightElement'>) {
  const [visible, setVisible] = useState(false);
  return (
    <AppTextInput
      leftIcon="lock-closed-outline"
      secureTextEntry={!visible}
      autoCapitalize="none"
      rightElement={
        <Pressable
          hitSlop={10}
          onPress={() => setVisible((v) => !v)}
          style={styles.eyeBtn}>
          <Ionicons
            name={visible ? 'eye-off-outline' : 'eye-outline'}
            size={19}
            color={Colors.textSecondary}
          />
        </Pressable>
      }
      {...props}
    />
  );
}

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  onPressFilter?: () => void;
  filterCount?: number;
  editable?: boolean;
  onPress?: () => void;
  autoFocus?: boolean;
  containerStyle?: ViewStyle;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search by location, area or property name',
  onSubmit,
  onPressFilter,
  filterCount = 0,
  editable = true,
  onPress,
  autoFocus = false,
  containerStyle,
}: SearchBarProps) {
  const content = (
    <View style={[styles.searchContainer, containerStyle]}>
      <Ionicons name="search-outline" size={19} color={Colors.primary} />
      {editable ? (
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={Colors.textMuted}
          onSubmitEditing={onSubmit}
          returnKeyType="search"
          autoFocus={autoFocus}
          style={styles.searchInput}
        />
      ) : (
        <Text numberOfLines={1} style={[styles.searchInput, !value && { color: Colors.textMuted }]}>
          {value || placeholder}
        </Text>
      )}
      {editable && value.length > 0 ? (
        <Pressable onPress={() => onChangeText('')} hitSlop={8}>
          <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
        </Pressable>
      ) : null}
      {onPressFilter ? (
        <Pressable onPress={onPressFilter} style={styles.filterBtn}>
          <Ionicons name="options-outline" size={18} color={Colors.white} />
          {filterCount > 0 ? (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{filterCount}</Text>
            </View>
          ) : null}
        </Pressable>
      ) : null}
    </View>
  );

  if (!editable && onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [pressed && { opacity: 0.92 }]}>
        {content}
      </Pressable>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: Spacing.md,
  },
  label: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 13.5,
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderWidth: 1.2,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    minHeight: 50,
    paddingHorizontal: Spacing.md,
  },
  fieldMultiline: {
    minHeight: 100,
    alignItems: 'flex-start',
    paddingVertical: Spacing.sm,
  },
  fieldFocused: {
    borderColor: Colors.primary,
    backgroundColor: Colors.white,
  },
  fieldError: {
    borderColor: Colors.error,
  },
  leftIcon: {
    marginRight: Spacing.sm,
  },
  prefix: {
    fontFamily: Typography.bodySemiBold,
    fontSize: 15,
    color: Colors.textPrimary,
    paddingRight: Spacing.sm,
    marginRight: Spacing.sm,
    borderRightWidth: 1,
    borderRightColor: Colors.border,
  },
  input: {
    flex: 1,
    fontFamily: Typography.bodyRegular,
    fontSize: 15,
    color: Colors.textPrimary,
    paddingVertical: 10,
  },
  inputMultiline: {
    minHeight: 84,
    paddingTop: 4,
  },
  eyeBtn: {
    paddingLeft: Spacing.sm,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 5,
  },
  errorText: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12,
    color: Colors.error,
  },
  helper: {
    fontFamily: Typography.bodyRegular,
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.lg,
    height: 52,
    paddingLeft: Spacing.lg,
    paddingRight: 6,
    ...Shadows.soft,
  },
  searchInput: {
    flex: 1,
    fontFamily: Typography.bodyRegular,
    fontSize: 14.5,
    color: Colors.textPrimary,
  },
  filterBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    fontFamily: Typography.bodyBold,
    fontSize: 10,
    color: Colors.primaryDark,
  },
});
