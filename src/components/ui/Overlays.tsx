import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useApp } from '@/context/AppContext';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/theme/tokens';

import { DangerButton, PrimaryButton, SecondaryButton } from './Buttons';

interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmationModal({
  visible,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmationModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.scrim} onPress={onCancel}>
        <Pressable style={styles.dialog} onPress={() => {}}>
          <View style={[styles.dialogIcon, destructive && { backgroundColor: Colors.errorSoft }]}>
            <Ionicons
              name={destructive ? 'warning-outline' : 'help-circle-outline'}
              size={26}
              color={destructive ? Colors.error : Colors.primary}
            />
          </View>
          <Text style={styles.dialogTitle}>{title}</Text>
          <Text style={styles.dialogDesc}>{description}</Text>
          <View style={styles.dialogActions}>
            <SecondaryButton
              title={cancelLabel}
              onPress={onCancel}
              size="sm"
              style={{ flex: 1 }}
            />
            {destructive ? (
              <DangerButton
                title={confirmLabel}
                onPress={onConfirm}
                size="sm"
                style={{ flex: 1 }}
              />
            ) : (
              <PrimaryButton
                title={confirmLabel}
                onPress={onConfirm}
                size="sm"
                style={{ flex: 1 }}
              />
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

interface BottomSheetModalProps {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function BottomSheetModal({
  visible,
  title,
  onClose,
  children,
  footer,
}: BottomSheetModalProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.sheetBackdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.grabber} />
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>{title}</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={Colors.textPrimary} />
            </Pressable>
          </View>
          <ScrollView
            contentContainerStyle={styles.sheetBody}
            showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
          {footer ? <View style={styles.sheetFooter}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}

export function ToastBanner() {
  const { toast, clearToast } = useApp();
  if (!toast) return null;

  const icon: keyof typeof Ionicons.glyphMap =
    toast.type === 'success'
      ? 'checkmark-circle'
      : toast.type === 'error'
      ? 'alert-circle'
      : toast.type === 'warning'
      ? 'warning'
      : 'information-circle';

  const bg =
    toast.type === 'success'
      ? Colors.primary
      : toast.type === 'error'
      ? Colors.error
      : toast.type === 'warning'
      ? '#9A6919'
      : Colors.info;

  return (
    <Pressable onPress={clearToast} style={[styles.toast, { backgroundColor: bg }]}>
      <Ionicons name={icon} size={18} color={Colors.white} />
      <Text style={styles.toastText}>{toast.text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scrim: {
    flex: 1,
    backgroundColor: Colors.scrim,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  dialog: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: Colors.card,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    ...Shadows.floating,
  },
  dialogIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  dialogTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 18,
    color: Colors.textPrimary,
    textAlign: 'center',
    marginBottom: 6,
  },
  dialogDesc: {
    fontFamily: Typography.bodyRegular,
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: Spacing.xl,
  },
  dialogActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: Colors.scrim,
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: Radius.sheet,
    borderTopRightRadius: Radius.sheet,
    maxHeight: '88%',
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    ...Shadows.floating,
  },
  grabber: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.borderStrong,
    alignSelf: 'center',
    marginTop: 10,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sheetTitle: {
    fontFamily: Typography.headingBold,
    fontSize: 18,
    color: Colors.textPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetBody: {
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
  },
  sheetFooter: {
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.card,
  },
  toast: {
    position: 'absolute',
    top: 52,
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    zIndex: 999,
    ...Shadows.floating,
  },
  toastText: {
    flex: 1,
    fontFamily: Typography.bodyMedium,
    fontSize: 13.5,
    color: Colors.white,
  },
});
