import {
  CaretDown,
  CaretRight,
  CheckCircle,
  MapPin,
  SealCheck,
} from 'phosphor-react-native';
import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AlertDetailsModal } from '@/components/AlertDetailsModal';
import { AreaSelectModal } from '@/components/AreaSelectModal';
import { SosBottomBar } from '@/components/SosBottomBar';
import { StatusStrip } from '@/components/StatusStrip';
import { SubScreenHeader } from '@/components/SubScreenHeader';
import { useAppContext } from '@/context/AppContext';
import { getFallbackAlertsResponse } from '@/data/offlineFallback';
import { fetchAlerts } from '@/services/api';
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
    return '#3F3F46';
  }
  if (level === 3) {
    return '#FECACA';
  }
  if (level === 2) {
    return '#FDE68A';
  }
  return '#BBF7D0';
}

export default function AlertsScreen() {
  const { alertId } = useLocalSearchParams<{ alertId?: string }>();
  const {
    language,
    activeArea,
    isHighContrast,
    isOfflineMode,
    currentAreaSummary,
    colors,
    ui,
    t,
    reportSyncStatus,
  } = useAppContext();

  const [alerts, setAlerts] = useState<AlertItem[]>(
    () => getFallbackAlertsResponse(activeArea).alerts
  );
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isAreaModalOpen, setIsAreaModalOpen] = useState<boolean>(false);
  const [selectedAlert, setSelectedAlert] = useState<AlertItem | null>(null);
  const handledDeepLinkRef = useRef<string | null>(null);

  const loadAlerts = useCallback(async () => {
    const result = await fetchAlerts(activeArea, isOfflineMode);
    setAlerts(result.data.alerts);
    reportSyncStatus(result.source, result.lastCheckedLabel);
  }, [activeArea, isOfflineMode, reportSyncStatus]);

  useEffect(() => {
    // Show bundled area data immediately while live/cached sync completes.
    setAlerts(getFallbackAlertsResponse(activeArea).alerts);

    let cancelled = false;
    (async () => {
      const result = await fetchAlerts(activeArea, isOfflineMode);
      if (!cancelled) {
        setAlerts(result.data.alerts);
        reportSyncStatus(result.source, result.lastCheckedLabel);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeArea, isOfflineMode, reportSyncStatus]);

  const sortedAlerts = useMemo(() => {
    return [...alerts].sort((a, b) => {
      if (b.level !== a.level) {
        return b.level - a.level;
      }
      return b.updatedAt.localeCompare(a.updatedAt);
    });
  }, [alerts]);

  useEffect(() => {
    if (!alertId || handledDeepLinkRef.current === alertId) {
      return;
    }
    const match = sortedAlerts.find((item) => item.id === alertId);
    if (match) {
      handledDeepLinkRef.current = alertId;
      setSelectedAlert(match);
    }
  }, [alertId, sortedAlerts]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadAlerts();
    } finally {
      setRefreshing(false);
    }
  }, [loadAlerts]);

  const dynamicTitle = `${t(currentAreaSummary.name)} ${ui.alertsScreenTitleSuffix}`;

  const renderAlertCard = ({
    item,
    index,
  }: {
    item: AlertItem;
    index: number;
  }) => {
    const isLatest = index === 0;
    const palette = getAlertPalette(item.level, colors, isHighContrast);
    const cardBorderColor = getSoftAlertBorder(
      item.level,
      palette.border,
      isHighContrast
    );
    const SeverityIcon = getSeverityIconComponent(item.level);
    const issuerLabel =
      language === 'en' ? item.issuerBadge : t(item.issuer);

    return (
      <View
        style={[
          styles.alertCard,
          {
            backgroundColor: palette.bg,
            borderColor: cardBorderColor,
            borderWidth: 1,
          },
        ]}
      >
        <View
          style={[
            styles.alertAccentBar,
            {
              backgroundColor: palette.border,
            },
          ]}
        />

        <View style={styles.alertCardBody}>
          <View style={styles.cardMetaRow}>
            {isLatest ? (
              <Text style={[styles.latestTag, { color: palette.accentText }]}>
                {ui.latestTag}
              </Text>
            ) : (
              <View />
            )}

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
                style={[styles.severityBadgeText, { color: palette.badgeText }]}
              >
                {getPlainSeverityLabel(item.level, language)}
              </Text>
            </View>
          </View>

          <Text style={[styles.alertTitle, { color: colors.textPrimary }]}>
            {t(item.title)}
          </Text>

          <View style={styles.issuerRow}>
            <SealCheck
              size={16}
              weight="fill"
              color={palette.accentText}
            />
            <Text
              numberOfLines={1}
              style={[styles.issuerText, { color: colors.textSecondary }]}
            >
              {ui.issuerPrefix} {issuerLabel} • {t(item.updatedAtLabel)}
            </Text>
          </View>

          <Text
            numberOfLines={2}
            style={[styles.bulletinPreview, { color: colors.textPrimary }]}
          >
            {t(item.bulletin)}
          </Text>

          <Pressable
            onPress={() => setSelectedAlert(item)}
            accessibilityRole="button"
            accessibilityLabel={`${ui.openAlert}: ${t(item.title)}`}
            style={({ pressed }) => [
              styles.openAlertBtn,
              {
                backgroundColor: isHighContrast
                  ? colors.cardMuted
                  : colors.card,
                borderColor: colors.border,
                borderWidth: 1,
                opacity: pressed ? 0.84 : 1,
              },
            ]}
          >
            <Text style={[styles.openAlertText, { color: colors.textPrimary }]}>
              {ui.openAlert}
            </Text>
            <CaretRight
              size={16}
              weight="regular"
              color={colors.textSecondary}
            />
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeRoot, { backgroundColor: colors.background }]}
    >
      <StatusStrip />
      <SubScreenHeader
        title={dynamicTitle}
        subtitle={ui.screens.alertsSubtitle}
      />

      {/* Area Switcher Row */}
      <View
        style={[
          styles.areaSwitcherWrapper,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
            borderBottomWidth: 1,
          },
        ]}
      >
        <View style={styles.areaSwitcherInner}>
          <View style={styles.areaInfo}>
            <MapPin
              size={16}
              weight="fill"
              color={isHighContrast ? colors.borderStrong : colors.danger}
            />
            <View style={styles.areaTextCol}>
              <Text
                numberOfLines={1}
                style={[styles.areaName, { color: colors.textPrimary }]}
              >
                {t(currentAreaSummary.name)}
              </Text>
              <Text
                numberOfLines={1}
                style={[styles.areaDistrict, { color: colors.textSecondary }]}
              >
                {t(currentAreaSummary.district)}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => setIsAreaModalOpen(true)}
            accessibilityRole="button"
            accessibilityLabel={ui.changeArea}
            style={({ pressed }) => [
              styles.changeAreaBtn,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderWidth: 1,
                opacity: pressed ? 0.82 : 1,
              },
            ]}
          >
            <Text
              style={[styles.changeAreaText, { color: colors.textPrimary }]}
            >
              {ui.changeArea}
            </Text>
            <CaretDown
              size={16}
              weight="regular"
              color={colors.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      {/* Alert Cards List */}
      <FlatList
        data={sortedAlerts}
        keyExtractor={(item) => item.id}
        renderItem={renderAlertCard}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.textPrimary}
          />
        }
        ListEmptyComponent={
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            <CheckCircle
              size={24}
              weight="regular"
              color={colors.safeText}
            />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              {ui.noAlertsTitle}
            </Text>
            <Text
              style={[styles.emptySubtitle, { color: colors.textSecondary }]}
            >
              {ui.noAlertsSubtitle}
            </Text>
          </View>
        }
      />

      <SosBottomBar />

      <AreaSelectModal
        visible={isAreaModalOpen}
        onClose={() => setIsAreaModalOpen(false)}
      />

      <AlertDetailsModal
        alert={selectedAlert}
        visible={selectedAlert !== null}
        onClose={() => setSelectedAlert(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
  },
  areaSwitcherWrapper: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  areaSwitcherInner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  areaInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  areaTextCol: {
    flex: 1,
    gap: 2,
  },
  areaName: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
  },
  areaDistrict: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
  changeAreaBtn: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  changeAreaText: {
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '500',
  },
  list: {
    flex: 1,
  },
  listContent: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    padding: 16,
    gap: 12,
    paddingBottom: 24,
  },
  alertCard: {
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  alertAccentBar: {
    width: 4,
  },
  alertCardBody: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 8,
  },
  cardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  latestTag: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  severityBadgeText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  alertTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  issuerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  issuerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  bulletinPreview: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  openAlertBtn: {
    minHeight: 48,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  openAlertText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  emptyCard: {
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    textAlign: 'center',
  },
});
