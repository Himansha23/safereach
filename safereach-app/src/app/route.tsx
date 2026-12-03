import {
  ArrowSquareOut,
  Clock,
  CloudSlash,
  MapPinLine,
  NavigationArrow,
  Prohibit,
  Warning,
} from 'phosphor-react-native';
import * as Linking from 'expo-linking';
import { useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { RouteMapView } from '@/components/RouteMapView';
import { SosBottomBar } from '@/components/SosBottomBar';
import { StatusStrip } from '@/components/StatusStrip';
import { SubScreenHeader } from '@/components/SubScreenHeader';
import { useAppContext } from '@/context/AppContext';
import { getFallbackRouteResponse } from '@/data/offlineFallback';
import { fetchRoute } from '@/services/api';
import type { RouteResponse } from '@/types/safereach';
import {
  getPlainSeverityLabel,
  getSeverityIconComponent,
} from '@/utils/alertPalette';

export default function RouteToShelterScreen() {
  const params = useLocalSearchParams<{ shelterId?: string | string[] }>();
  const rawShelterId = Array.isArray(params.shelterId)
    ? params.shelterId[0]
    : params.shelterId;
  const resolvedShelterId =
    typeof rawShelterId === 'string' && rawShelterId.trim().length > 0
      ? rawShelterId.trim()
      : undefined;

  const {
    activeArea,
    isHighContrast,
    isOfflineMode,
    language,
    colors,
    ui,
    t,
    reportSyncStatus,
  } = useAppContext();

  const [routeData, setRouteData] = useState<RouteResponse>(() =>
    getFallbackRouteResponse(activeArea, resolvedShelterId)
  );
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [mapsNoticeMode, setMapsNoticeMode] = useState<
    'offline' | 'error' | null
  >(null);

  const loadRoute = useCallback(async () => {
    const result = await fetchRoute(
      activeArea,
      resolvedShelterId,
      isOfflineMode
    );
    setRouteData(result.data);
    reportSyncStatus(result.source, result.lastCheckedLabel);
  }, [activeArea, resolvedShelterId, isOfflineMode, reportSyncStatus]);

  useEffect(() => {
    // Render bundled route immediately so users never face a blank screen.
    setRouteData(getFallbackRouteResponse(activeArea, resolvedShelterId));

    let cancelled = false;
    (async () => {
      const result = await fetchRoute(
        activeArea,
        resolvedShelterId,
        isOfflineMode
      );
      if (!cancelled) {
        setRouteData(result.data);
        reportSyncStatus(result.source, result.lastCheckedLabel);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeArea, resolvedShelterId, isOfflineMode, reportSyncStatus]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadRoute();
    } finally {
      setRefreshing(false);
    }
  }, [loadRoute]);

  const handleOpenInMaps = async () => {
    if (isOfflineMode) {
      setMapsNoticeMode('offline');
      return;
    }

    const fallbackOsmUrl = `https://www.openstreetmap.org/directions?from=${routeData.originCoords.lat},${routeData.originCoords.lng}&to=${routeData.shelterCoords.lat},${routeData.shelterCoords.lng}`;
    const targetUrl = routeData.osmDirectionsUrl || fallbackOsmUrl;

    try {
      await Linking.openURL(targetUrl);
    } catch {
      setMapsNoticeMode('error');
    }
  };

  const dynamicTitle = `${ui.routeToPrefix} ${t(routeData.shelterName)}`;
  const isRedWarning = routeData.warningBanner.level === 3;
  const warningBg = isHighContrast
    ? colors.card
    : isRedWarning
      ? colors.dangerSoftBg
      : colors.warningSoftBg;
  const warningAccentBarColor = isHighContrast
    ? colors.border
    : isRedWarning
      ? colors.dangerBorder
      : colors.warningBorder;
  const warningBorder = isHighContrast
    ? colors.border
    : isRedWarning
      ? '#FECACA'
      : '#FDE68A';
  const warningAccentText = isRedWarning
    ? colors.dangerText
    : colors.warningText;
  const warningBadgeBg = isHighContrast
    ? isRedWarning
      ? '#DC2626'
      : '#F59E0B'
    : isRedWarning
      ? colors.danger
      : colors.warning;
  const warningBadgeBorder = isRedWarning
    ? colors.dangerBorder
    : colors.warningBorder;
  const warningBadgeText = isHighContrast
    ? isRedWarning
      ? '#FFFFFF'
      : '#000000'
    : '#FFFFFF';

  const safeIconColor = colors.safe;
  const blockedIconColor = colors.danger;
  const BannerSeverityIcon = getSeverityIconComponent(
    routeData.warningBanner.level
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeRoot, { backgroundColor: colors.background }]}
    >
      <StatusStrip />
      <SubScreenHeader
        title={dynamicTitle}
        subtitle={ui.screens.routeSubtitle}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.textPrimary}
          />
        }
      >
        {/* Detour / Blocked Road Warning Banner (matching wireframe 05) */}
        <View
          accessibilityRole="alert"
          style={[
            styles.warningBanner,
            {
              backgroundColor: warningBg,
              borderColor: warningBorder,
              borderWidth: 1,
            },
          ]}
        >
          <View
            style={[
              styles.accentBar,
              { backgroundColor: warningAccentBarColor },
            ]}
          />

          <View style={styles.warningBannerBody}>
            <View style={styles.warningTopRow}>
              <View style={styles.warningTitleRow}>
                <Warning
                  size={16}
                  weight="fill"
                  color={
                    isHighContrast
                      ? colors.border
                      : isRedWarning
                        ? colors.danger
                        : colors.warning
                  }
                />
                <Text
                  style={[styles.warningTitle, { color: colors.textPrimary }]}
                >
                  {t(routeData.warningBanner.title)}
                </Text>
              </View>

              <View
                style={[
                  styles.warningSeverityBadge,
                  {
                    backgroundColor: warningBadgeBg,
                    borderColor: warningBadgeBorder,
                  },
                ]}
              >
                <BannerSeverityIcon
                  size={14}
                  weight="fill"
                  color={warningBadgeText}
                />
                <Text
                  style={[
                    styles.warningSeverityText,
                    { color: warningBadgeText },
                  ]}
                >
                  {getPlainSeverityLabel(
                    routeData.warningBanner.level,
                    language
                  )}
                </Text>
              </View>
            </View>

            <Text style={[styles.warningMessage, { color: warningAccentText }]}>
              {t(routeData.warningBanner.message)}
            </Text>
          </View>
        </View>

        {/* Interactive Route Map Card (Leaflet OSM online / Inline SVG offline) */}
        <RouteMapView data={routeData} height={276} />

        {/* Compact Legend + Trip Summary Strip */}
        <View
          style={[
            styles.summaryCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderWidth: 1,
            },
          ]}
        >
          <View style={styles.legendRow}>
            <View
              style={[
                styles.legendChip,
                {
                  backgroundColor: colors.safeSoftBg,
                  borderColor: isHighContrast ? colors.border : '#BBF7D0',
                  borderWidth: 1,
                },
              ]}
            >
              <NavigationArrow
                size={14}
                weight="regular"
                color={safeIconColor}
              />
              <Text style={[styles.legendText, { color: colors.safeText }]}>
                {ui.safeDetourLabel}
              </Text>
            </View>

            <View
              style={[
                styles.legendChip,
                {
                  backgroundColor: colors.dangerSoftBg,
                  borderColor: isHighContrast ? colors.border : '#FECACA',
                  borderWidth: 1,
                },
              ]}
            >
              <Prohibit
                size={14}
                weight="regular"
                color={blockedIconColor}
              />
              <Text style={[styles.legendText, { color: colors.dangerText }]}>
                {ui.blockedRoadLabel}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.tripSummaryRow,
              {
                backgroundColor: colors.cardMuted,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            <View style={styles.tripSummaryHeader}>
              <Clock
                size={16}
                weight="regular"
                color={colors.textSecondary}
              />
              <Text
                style={[styles.tripSummaryLabel, { color: colors.textSecondary }]}
              >
                {ui.estimatedTimeLabel}
              </Text>
              <View
                style={[
                  styles.distanceBadge,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.distanceBadgeText,
                    { color: colors.textPrimary },
                  ]}
                >
                  {routeData.distanceKm} {ui.kmUnit}
                </Text>
              </View>
            </View>

            <Text
              style={[styles.tripSummaryValue, { color: colors.textPrimary }]}
            >
              {t(routeData.travelTimeLabel)}
            </Text>
          </View>
        </View>

        {/* Numbered Step-by-Step Directions (matching wireframe 05) */}
        <View style={styles.stepsSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              {ui.stepByStepDirections}
            </Text>
            <View
              style={[
                styles.countBadge,
                {
                  backgroundColor: colors.cardMuted,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
              ]}
            >
              <Text
                style={[styles.countBadgeText, { color: colors.textSecondary }]}
              >
                {routeData.steps.length}
              </Text>
            </View>
          </View>

          <View style={styles.stepsList}>
            {routeData.steps.map((step) => (
              <View
                key={`${routeData.shelterId}-step-${step.stepNumber}`}
                style={[
                  styles.stepRow,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.stepNumberBadge,
                    {
                      backgroundColor: isHighContrast
                        ? colors.primaryButtonBg
                        : colors.cardMuted,
                      borderColor: colors.border,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.stepNumberText,
                      {
                        color: isHighContrast
                          ? colors.primaryButtonText
                          : colors.textPrimary,
                      },
                    ]}
                  >
                    {step.stepNumber}
                  </Text>
                </View>

                <Text
                  style={[styles.stepInstruction, { color: colors.textPrimary }]}
                >
                  {t(step.instruction)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Secondary Outlined External Navigation Button (Free OpenStreetMap Directions) */}
        <Pressable
          onPress={handleOpenInMaps}
          accessibilityRole="button"
          accessibilityLabel={`${ui.openInMaps} — ${t(routeData.shelterName)}`}
          style={({ pressed }) => [
            styles.openInMapsBtn,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              borderWidth: 1,
              opacity: pressed ? 0.82 : 1,
            },
          ]}
        >
          <MapPinLine
            size={18}
            weight="regular"
            color={colors.textPrimary}
          />
          <Text style={[styles.openInMapsText, { color: colors.textPrimary }]}>
            {ui.openInMaps}
          </Text>
          <ArrowSquareOut
            size={16}
            weight="regular"
            color={colors.textSecondary}
          />
        </Pressable>
      </ScrollView>

      <SosBottomBar />

      {/* Gentle Offline / Launch Error Notice Modal for Open in Maps */}
      <Modal
        visible={mapsNoticeMode !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setMapsNoticeMode(null)}
      >
        <View
          style={[
            styles.modalBackdrop,
            { backgroundColor: colors.overlayBackdrop },
          ]}
        >
          <View
            accessibilityViewIsModal
            style={[
              styles.noticeCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            <View style={styles.noticeHeader}>
              <CloudSlash
                size={20}
                weight="regular"
                color={colors.warning}
              />
              <Text style={[styles.noticeTitle, { color: colors.textPrimary }]}>
                {mapsNoticeMode === 'offline'
                  ? ui.offlineMapsTitle
                  : ui.mapsOpenErrorTitle}
              </Text>
            </View>

            <Text
              style={[styles.noticeMessage, { color: colors.textSecondary }]}
            >
              {mapsNoticeMode === 'offline'
                ? ui.routeOfflineMapsMessage
                : ui.routeMapsOpenErrorMessage}
            </Text>

            <Pressable
              onPress={() => setMapsNoticeMode(null)}
              accessibilityRole="button"
              accessibilityLabel={ui.close}
              style={({ pressed }) => [
                styles.noticeCloseBtn,
                {
                  backgroundColor: colors.primaryButtonBg,
                  borderColor: isHighContrast
                    ? colors.border
                    : colors.primaryButtonBg,
                  borderWidth: 1,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.noticeCloseText,
                  { color: colors.primaryButtonText },
                ]}
              >
                {ui.close}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    padding: 16,
    gap: 12,
    paddingBottom: 24,
  },
  accentBar: {
    width: 4,
  },
  warningBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  warningBannerBody: {
    flex: 1,
    padding: 16,
    gap: 8,
  },
  warningTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  warningTitleRow: {
    flex: 1,
    minWidth: 180,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  warningTitle: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  warningSeverityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  warningSeverityText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  warningMessage: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  summaryCard: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  legendChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  tripSummaryRow: {
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  tripSummaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tripSummaryLabel: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  distanceBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  distanceBadgeText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  tripSummaryValue: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  stepsSection: {
    gap: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  countBadge: {
    minWidth: 28,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  stepsList: {
    gap: 8,
  },
  stepRow: {
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  stepNumberBadge: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  stepNumberText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  stepInstruction: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    paddingTop: 8,
  },
  openInMapsBtn: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  openInMapsText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeCard: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  noticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  noticeTitle: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  noticeMessage: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  noticeCloseBtn: {
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  noticeCloseText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
});
