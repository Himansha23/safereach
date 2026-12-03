import { ShieldCheck, Trash, X } from 'phosphor-react-native';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAppContext } from '@/context/AppContext';

export interface PersonalEmergencyContact {
  name: string;
  phone: string;
}

interface PersonalEmergencyContactModalProps {
  visible: boolean;
  initialContact: PersonalEmergencyContact | null;
  onClose: () => void;
  onSave: (contact: PersonalEmergencyContact) => void;
  onRemove?: () => void;
}

export function isValidSriLankanPhone(rawPhone: string): boolean {
  const compact = rawPhone.trim().replace(/[\s\-()]/g, '');
  return /^0[1-9]\d{8}$/.test(compact) || /^\+?94[1-9]\d{8}$/.test(compact);
}

export function PersonalEmergencyContactModal({
  visible,
  initialContact,
  onClose,
  onSave,
  onRemove,
}: PersonalEmergencyContactModalProps) {
  const { colors, ui } = useAppContext();

  const [nameInput, setNameInput] = useState<string>('');
  const [phoneInput, setPhoneInput] = useState<string>('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const isEditing = initialContact !== null;

  useEffect(() => {
    if (visible) {
      setNameInput(initialContact?.name ?? '');
      setPhoneInput(initialContact?.phone ?? '');
      setNameError(null);
      setPhoneError(null);
    }
  }, [visible, initialContact]);

  const handleSave = () => {
    const trimmedName = nameInput.trim();
    const trimmedPhone = phoneInput.trim();
    let hasError = false;

    if (!trimmedName) {
      setNameError(ui.iceNameRequiredError);
      hasError = true;
    } else {
      setNameError(null);
    }

    if (!isValidSriLankanPhone(trimmedPhone)) {
      setPhoneError(ui.icePhoneInvalidError);
      hasError = true;
    } else {
      setPhoneError(null);
    }

    if (hasError) {
      return;
    }

    onSave({
      name: trimmedName,
      phone: trimmedPhone,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={[styles.backdrop, { backgroundColor: colors.overlayBackdrop }]}
      >
        <View
          accessibilityViewIsModal
          style={[
            styles.modalCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderWidth: 1,
            },
          ]}
        >
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {isEditing ? ui.iceModalEditTitle : ui.iceModalAddTitle}
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={ui.close}
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  backgroundColor: colors.cardMuted,
                  borderColor: colors.border,
                  borderWidth: 1,
                  opacity: pressed ? 0.78 : 1,
                },
              ]}
            >
              <X size={20} weight="regular" color={colors.textPrimary} />
            </Pressable>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>
              {ui.iceNameLabel}
            </Text>
            <TextInput
              value={nameInput}
              onChangeText={(value) => {
                setNameInput(value);
                if (nameError) {
                  setNameError(null);
                }
              }}
              placeholder={ui.iceNamePlaceholder}
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="words"
              returnKeyType="next"
              maxLength={40}
              accessibilityLabel={ui.iceNameLabel}
              style={[
                styles.input,
                {
                  backgroundColor: colors.background,
                  borderColor: nameError ? colors.dangerBorder : colors.border,
                  borderWidth: 1,
                  color: colors.textPrimary,
                },
              ]}
            />
            {nameError ? (
              <Text style={[styles.errorText, { color: colors.dangerText }]}>
                {nameError}
              </Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>
              {ui.icePhoneLabel}
            </Text>
            <TextInput
              value={phoneInput}
              onChangeText={(value) => {
                setPhoneInput(value);
                if (phoneError) {
                  setPhoneError(null);
                }
              }}
              placeholder={ui.icePhonePlaceholder}
              placeholderTextColor={colors.textSecondary}
              keyboardType="phone-pad"
              returnKeyType="done"
              maxLength={20}
              accessibilityLabel={ui.icePhoneLabel}
              style={[
                styles.input,
                styles.phoneInput,
                {
                  backgroundColor: colors.background,
                  borderColor: phoneError ? colors.dangerBorder : colors.border,
                  borderWidth: 1,
                  color: colors.textPrimary,
                },
              ]}
            />
            {phoneError ? (
              <Text style={[styles.errorText, { color: colors.dangerText }]}>
                {phoneError}
              </Text>
            ) : null}
          </View>

          <View
            style={[
              styles.privacyNotice,
              {
                backgroundColor: colors.cardMuted,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            <ShieldCheck
              size={16}
              weight="regular"
              color={colors.textSecondary}
            />
            <Text
              style={[styles.privacyNoticeText, { color: colors.textSecondary }]}
            >
              {ui.iceLocalHelper}
            </Text>
          </View>

          <View style={styles.actionsRow}>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={ui.iceCancelBtn}
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderWidth: 1,
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <Text
                style={[styles.actionBtnText, { color: colors.textPrimary }]}
              >
                {ui.iceCancelBtn}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleSave}
              accessibilityRole="button"
              accessibilityLabel={ui.iceSaveBtn}
              style={({ pressed }) => [
                styles.actionBtn,
                {
                  backgroundColor: colors.primaryButtonBg,
                  borderColor: colors.primaryButtonBg,
                  borderWidth: 1,
                  opacity: pressed ? 0.84 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.actionBtnText,
                  { color: colors.primaryButtonText },
                ]}
              >
                {ui.iceSaveBtn}
              </Text>
            </Pressable>
          </View>

          {isEditing && onRemove ? (
            <Pressable
              onPress={onRemove}
              accessibilityRole="button"
              accessibilityLabel={ui.iceRemoveBtn}
              style={({ pressed }) => [
                styles.removeBtn,
                {
                  backgroundColor: colors.dangerSoftBg,
                  borderColor: colors.dangerBorder,
                  borderWidth: 1,
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <Trash size={18} weight="regular" color={colors.dangerText} />
              <Text
                style={[styles.removeBtnText, { color: colors.dangerText }]}
              >
                {ui.iceRemoveBtn}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    flex: 1,
  },
  closeBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  input: {
    minHeight: 48,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '500',
  },
  phoneInput: {
    fontVariant: ['tabular-nums'],
  },
  errorText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  privacyNotice: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  privacyNoticeText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  removeBtn: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  removeBtnText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
});
