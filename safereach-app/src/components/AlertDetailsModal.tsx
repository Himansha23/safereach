import {
  SealCheck,
  ShareNetwork,
  WarningCircle,
  X,
} from 'phosphor-react-native';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { useAppContext } from '@/context/AppContext';
import type { AlertItem, SeverityLevel } from '@/types/safereach';
import {
  getAlertPalette,
  getPlainSeverityLabel,
  getSeverityIconComponent,
} from '@/utils/alertPalette';

function getSoftAlertBorder(
  level: SeverityLevel,
  fallback: string,
  isHighContrast: boolean
): string {
  if (isHighContrast) {
    return '#263042';
  }
  if (level === 3) {
    return '#FECACA';
  }
  if (level === 2) {
    return '#FDE68A';
  }
  return '#BBF7D0';
}

interface AlertDetailsModalProps {
  alert: AlertItem | null;
  visible: boolean;
  onClose: () => void;
}

export function AlertDetailsModal({
  alert,
  visible,
  onClose,
}: AlertDetailsModalProps) {
  const { colors, isHighContrast, language, t, ui } = useAppContext();
  const [isSharing, setIsSharing] = useState(false);

  const palette = useMemo(
    () => getAlertPalette(alert?.level ?? 3, colors, isHighContrast),
    [alert?.level, colors, isHighContrast]
  );

  if (!alert) {
    return null;
  }

  const cleanSeverityLabel = getPlainSeverityLabel(alert.level, language);
  const SeverityIcon = getSeverityIconComponent(alert.level);
  const actionBorderColor = getSoftAlertBorder(
    alert.level,
    palette.border,
    isHighContrast
  );

  const formattedShareMessage = [
    `[${ui.smsShareTitle}] ${cleanSeverityLabel}`,
    t(alert.title),
    `${ui.issuerPrefix} ${t(alert.issuer)} (${t(alert.updatedAtLabel)})`,
    '',
    t(alert.bulletin),
    '',
    `${ui.recommendedAction}: ${t(alert.recommendedAction)}`,
  ].join('\n');

  const handleShareAlert = async () => {
    if (isSharing) {
      return;
    }
    setIsSharing(true);
    try {
      await Share.share({
        title: `${ui.smsShareTitle} — ${t(alert.title)}`,
        message: formattedShareMessage,
      });
    } catch {
      // User dismissed or share sheet unavailable on current platform.
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View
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
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Header Row: Dual-Coded Severity Badge + Top-Right 48x48 Close Button */}
            <View style={styles.headerRow}>
              <View
                style={[
                  styles.severityBadge,
                  {
                    backgroundColor: palette.badgeBg,
                    borderColor: palette.border,
                  },
                ]}
              >
                <SeverityIcon
                  size={14}
                  weight="fill"
                  color={palette.badgeText}
                />
                <Text
                  style={[
                    styles.severityBadgeText,
                    { color: palette.badgeText },
                  ]}
                >
                  {cleanSeverityLabel}
                </Text>
              </View>

              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel={ui.close}
                style={({ pressed }) => [
                  styles.closeIconBtn,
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

            {/* Alert Title */}
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {t(alert.title)}
            </Text>

            {/* Verified Issuer & Updated Timestamp */}
            <View style={styles.metaBlock}>
              <View style={styles.issuerRow}>
                <SealCheck
                  size={16}
                  weight="fill"
                  color={palette.accentText}
                  style={styles.issuerIcon}
                />
                <Text
                  style={[styles.issuerText, { color: colors.textPrimary }]}
                >
                  {ui.issuerPrefix} {t(alert.issuer)}
                </Text>
              </View>
              <Text
                style={[styles.timestampText, { color: colors.textSecondary }]}
              >
                {t(alert.updatedAtLabel)}
              </Text>
            </View>

            {/* Full Official Bulletin */}
            <Text style={[styles.bulletinText, { color: colors.textPrimary }]}>
              {t(alert.bulletin)}
            </Text>

            {/* Highlighted Recommended Action Callout */}
            <View
              style={[
                styles.actionBox,
                {
                  backgroundColor: isHighContrast
                    ? colors.cardMuted
                    : palette.bg,
                  borderColor: actionBorderColor,
                  borderWidth: 1,
                },
              ]}
            >
              <View
                style={[
                  styles.actionAccentBar,
                  {
                    backgroundColor: palette.border,
                  },
                ]}
              />
              <View style={styles.actionBoxBody}>
                <View style={styles.actionHeader}>
                  <WarningCircle
                    size={16}
                    weight="fill"
                    color={palette.accentText}
                  />
                  <Text
                    style={[styles.actionTitle, { color: palette.accentText }]}
                  >
                    {ui.recommendedAction}
                  </Text>
                </View>
                <Text
                  style={[styles.actionBody, { color: colors.textPrimary }]}
                >
                  {t(alert.recommendedAction)}
                </Text>
              </View>
            </View>

            {/* Native Multi-App Share Button */}
            <Pressable
              onPress={handleShareAlert}
              disabled={isSharing}
              accessibilityRole="button"
              accessibilityLabel={ui.shareAlert}
              style={({ pressed }) => [
                styles.shareBtn,
                {
                  backgroundColor: colors.primaryButtonBg,
                  borderColor: colors.primaryButtonBg,
                  borderWidth: 1,
                  opacity: pressed || isSharing ? 0.82 : 1,
                },
              ]}
            >
              <ShareNetwork
                size={18}
                weight="regular"
                color={colors.primaryButtonText}
              />
              <Text
                style={[
                  styles.shareBtnText,
                  { color: colors.primaryButtonText },
                ]}
              >
                {ui.shareAlert}
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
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
    maxWidth: 480,
    maxHeight: '88%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  scroll: {
    width: '100%',
  },
  scrollContent: {
    padding: 20,
    gap: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexShrink: 1,
  },
  severityBadgeText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  closeIconBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600',
  },
  metaBlock: {
    gap: 4,
  },
  issuerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  issuerIcon: {
    marginTop: 2,
  },
  issuerText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  timestampText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
    paddingLeft: 24,
  },
  bulletinText: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
  },
  actionBox: {
    borderRadius: 12,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  actionAccentBar: {
    width: 4,
  },
  actionBoxBody: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  actionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionTitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  actionBody: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  shareBtn: {
    minHeight: 48,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  shareBtnText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
});
