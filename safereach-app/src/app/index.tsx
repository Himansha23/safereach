import {
  BellRinging,
  CaretDown,
  CaretRight,
  CircleHalf,
  FirstAidKit,
  type Icon,
  MapPin,
  MapTrifold,
  SealCheck,
  ShieldCheck,
} from 'phosphor-react-native';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AreaSelectModal } from '@/components/AreaSelectModal';
import { StatusStrip } from '@/components/StatusStrip';
import { useAppContext } from '@/context/AppContext';
import { getFallbackAlertsResponse } from '@/data/offlineFallback';
import { fetchAlerts } from '@/services/api';
import type { AlertItem, Language } from '@/types/safereach';
import {
  getAlertPalette,
  getPlainSeverityLabel,
  getSeverityIconComponent,
} from '@/utils/alertPalette';

const LANGUAGE_OPTIONS: { code: Language; label: string }[] = [
  { code: 'si', label: 'සිං' },
  { code: 'ta', label: 'த' },
  { code: 'en', label: 'EN' },
];

type HomeRoute = '/alerts' | '/affected-areas' | '/shelters' | '/safety';

interface ActionTileConfig {
  key: string;
  route: HomeRoute;
  icon: Icon;
  label: string;
  subtitle: string;
  badgeBg: string;
  badgeIconColor: string;
}

export default function HomeScreen() {
  const {
    language,
    activeArea,
    isHighContrast,
    isOfflineMode,
    currentAreaSummary,
    colors,
    ui,
    t,
    setLanguage,
    toggleHighContrast,
    reportSyncStatus,
  } = useAppContext();

  const [alerts, setAlerts] = useState<AlertItem[]>(
    () => getFallbackAlertsResponse(activeArea).alerts
  );
  const [isAreaModalOpen, setIsAreaModalOpen] = useState<boolean>(false);

  useEffect(() => {
    // Immediately reflect bundled data for the selected area while live fetch runs.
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

  const latestAlert = useMemo(() => {
    if (alerts.length === 0) {
      return null;
    }
    return alerts.reduce((highest, current) =>
      current.level > highest.level ? current : highest
    );
  }, [alerts]);

  const alertPalette = useMemo(
    () => getAlertPalette(latestAlert?.level ?? 3, colors, isHighContrast),
    [latestAlert?.level, colors, isHighContrast]
  );

  const alertCardBorderColor = useMemo(() => {
    if (isHighContrast) {
      return colors.border;
    }
    const level = latestAlert?.level ?? 3;
    if (level === 3) {
      return '#FECACA';
    }
    if (level === 2) {
      return '#FDE68A';
    }
    return '#BBF7D0';
  }, [isHighContrast, colors.border, latestAlert?.level]);

  const actionTiles: ActionTileConfig[] = useMemo(() => {
    const hasActiveAlerts = alerts.length > 0;
    const quietBadgeBg = colors.cardMuted;
    const quietIconColor = isHighContrast
      ? colors.borderStrong
      : colors.textPrimary;

    return [
      {
        key: 'alerts',
        route: '/alerts',
        icon: BellRinging,
        label: ui.liveAlerts,
        subtitle: `${alerts.length} ${ui.tileAlertsActiveSuffix}`,
        badgeBg:
          !isHighContrast && hasActiveAlerts
            ? colors.dangerSoftBg
            : quietBadgeBg,
        badgeIconColor:
          !isHighContrast && hasActiveAlerts ? colors.danger : quietIconColor,
      },
      {
        key: 'affected-map',
        route: '/affected-areas',
        icon: MapTrifold,
        label: ui.affectedMap,
        subtitle: ui.tileMapSubtitle,
        badgeBg: quietBadgeBg,
        badgeIconColor: quietIconColor,
      },
      {
        key: 'shelters',
        route: '/shelters',
        icon: ShieldCheck,
        label: ui.sheltersRoutes,
        subtitle: ui.tileSheltersSubtitle,
        badgeBg: quietBadgeBg,
        badgeIconColor: quietIconColor,
      },
      {
        key: 'safety',
        route: '/safety',
        icon: FirstAidKit,
        label: ui.safetyGoBag,
        subtitle: ui.tileSafetySubtitle,
        badgeBg: quietBadgeBg,
        badgeIconColor: quietIconColor,
      },
    ];
  }, [ui, isHighContrast, colors, alerts.length]);

  const issuerLine = latestAlert
    ? `${ui.issuerPrefix} ${
        language === 'en' ? latestAlert.issuerBadge : t(latestAlert.issuer)
      } • ${t(latestAlert.updatedAtLabel)}`
    : '';

  const LatestSeverityIcon = getSeverityIconComponent(latestAlert?.level ?? 3);

  return (
    <SafeAreaView
      edges={['top', 'bottom']}
      style={[styles.safeRoot, { backgroundColor: colors.background }]}
    >
      <StatusStrip />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* Header Row: Brand Wordmark + Segmented Language Control + Contrast Toggle */}
          <View style={styles.headerRow}>
            <Text style={[styles.brandWordmark, { color: colors.textPrimary }]}>
              {ui.brandName}
            </Text>

            <View style={styles.headerControls}>
              <View
                style={[
                  styles.langSegmentGroup,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                {LANGUAGE_OPTIONS.map((option, index) => {
                  const active = language === option.code;
                  const showDivider = index > 0 && !active;
                  return (
                    <Pressable
                      key={option.code}
                      onPress={() => setLanguage(option.code)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      accessibilityLabel={`Language ${option.label}`}
                      style={({ pressed }) => [
                        styles.langBtn,
                        {
                          backgroundColor: active
                            ? colors.primaryButtonBg
                            : 'transparent',
                          borderLeftWidth: showDivider ? 1 : 0,
                          borderLeftColor: colors.border,
                          opacity: pressed ? 0.82 : 1,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.langBtnText,
                          {
                            color: active
                              ? colors.primaryButtonText
                              : colors.textPrimary,
                            fontWeight: active ? '600' : '500',
                          },
                        ]}
                      >
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Pressable
                onPress={toggleHighContrast}
                accessibilityRole="button"
                accessibilityState={{ selected: isHighContrast }}
                accessibilityLabel={ui.highContrastLabel}
                style={({ pressed }) => [
                  styles.contrastBtn,
                  {
                    backgroundColor: isHighContrast
                      ? colors.primaryButtonBg
                      : colors.card,
                    borderColor: isHighContrast
                      ? colors.primaryButtonBg
                      : colors.border,
                    borderWidth: 1,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <CircleHalf
                  size={20}
                  weight="fill"
                  color={
                    isHighContrast
                      ? colors.primaryButtonText
                      : colors.textPrimary
                  }
                />
              </Pressable>
            </View>
          </View>

          {/* Location Row: Active Area Name + Change area Button */}
          <View style={styles.locationRow}>
            <View style={styles.locationInfo}>
              <MapPin
                size={16}
                weight="fill"
                color={isHighContrast ? colors.borderStrong : colors.danger}
              />
              <Text
                numberOfLines={1}
                style={[styles.areaTitle, { color: colors.textPrimary }]}
              >
                {t(currentAreaSummary.name)}
              </Text>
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

          {/* Latest Alert Bulletin Card */}
          {latestAlert ? (
            <View
              style={[
                styles.alertCard,
                {
                  backgroundColor: alertPalette.bg,
                  borderColor: alertCardBorderColor,
                  borderWidth: 1,
                },
              ]}
            >
              <View
                style={[
                  styles.alertAccentBar,
                  {
                    backgroundColor: alertPalette.border,
                  },
                ]}
              />

              <View style={styles.alertCardBody}>
                <View style={styles.alertMetaRow}>
                  <Text
                    style={[
                      styles.latestTag,
                      { color: alertPalette.accentText },
                    ]}
                  >
                    {ui.latestTag}
                  </Text>

                  <View
                    style={[
                      styles.severityBadge,
                      {
                        backgroundColor: alertPalette.badgeBg,
                        borderColor: alertPalette.border,
                      },
                    ]}
                  >
                    <LatestSeverityIcon
                      size={14}
                      weight="fill"
                      color={alertPalette.badgeText}
                    />
                    <Text
                      style={[
                        styles.severityBadgeText,
                        { color: alertPalette.badgeText },
                      ]}
                    >
                      {getPlainSeverityLabel(latestAlert.level, language)}
                    </Text>
                  </View>
                </View>

                <Text
                  numberOfLines={2}
                  style={[styles.alertTitle, { color: colors.textPrimary }]}
                >
                  {t(latestAlert.title)}
                </Text>

                <View style={styles.issuerRow}>
                  <SealCheck
                    size={16}
                    weight="fill"
                    color={alertPalette.accentText}
                  />
                  <Text
                    numberOfLines={1}
                    style={[styles.issuerText, { color: colors.textSecondary }]}
                  >
                    {issuerLine}
                  </Text>
                </View>

                <Pressable
                  onPress={() =>
                    router.push({
                      pathname: '/alerts',
                      params: { alertId: latestAlert.id },
                    })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={ui.viewDetails}
                  style={({ pressed }) => [
                    styles.viewDetailsBtn,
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
                  <Text
                    style={[
                      styles.viewDetailsText,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {ui.viewDetails}
                  </Text>
                  <CaretRight
                    size={16}
                    weight="regular"
                    color={colors.textSecondary}
                  />
                </Pressable>
              </View>
            </View>
          ) : null}

          {/* 2x2 Action Tile Grid (Hick's Law: Max 4 Primary Choices) */}
          <View style={styles.grid}>
            {actionTiles.map((tile) => {
              const TileIcon = tile.icon;
              return (
                <Pressable
                  key={tile.key}
                  onPress={() => router.push(tile.route)}
                  accessibilityRole="button"
                  accessibilityLabel={`${tile.label}, ${tile.subtitle}`}
                  style={({ pressed }) => [
                    styles.tileCard,
                    !isHighContrast && styles.tileCardShadow,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderWidth: 1,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.tileIconBadge,
                      {
                        backgroundColor: tile.badgeBg,
                      },
                    ]}
                  >
                    <TileIcon
                      size={20}
                      weight="regular"
                      color={tile.badgeIconColor}
                    />
                  </View>
                  <View style={styles.tileTextBlock}>
                    <Text
                      numberOfLines={2}
                      style={[
                        styles.tileLabel,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {tile.label}
                    </Text>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.tileSubtitle,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {tile.subtitle}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Prominent Centered Circular SOS Emergency Beacon */}
          <View style={styles.sosSection}>
            <View
              style={[
                styles.sosOuterRing,
                {
                  backgroundColor: isHighContrast
                    ? 'rgba(220, 38, 38, 0.22)'
                    : colors.dangerSoftBg,
                  borderColor: isHighContrast
                    ? 'rgba(248, 113, 113, 0.45)'
                    : '#FECACA',
                  borderWidth: 1,
                },
              ]}
            >
              <Pressable
                onPress={() => router.push('/sos')}
                accessibilityRole="button"
                accessibilityLabel={`SOS ${ui.emergencyHelp}`}
                style={({ pressed }) => [
                  styles.sosCircle,
                  {
                    backgroundColor: colors.sosBg,
                    borderWidth: 0,
                    opacity: pressed ? 0.9 : 1,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                ]}
              >
                <Text style={[styles.sosMainText, { color: colors.sosText }]}>
                  SOS
                </Text>
              </Pressable>
            </View>

            <Text style={[styles.sosHelpLabel, { color: colors.textPrimary }]}>
              {ui.emergencyHelp}
            </Text>
          </View>
        </View>
      </ScrollView>

      <AreaSelectModal
        visible={isAreaModalOpen}
        onClose={() => setIsAreaModalOpen(false)}
      />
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
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  container: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  brandWordmark: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.2,
    flexShrink: 1,
  },
  headerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langSegmentGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    overflow: 'hidden',
  },
  langBtn: {
    minHeight: 48,
    minWidth: 44,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langBtnText: {
    fontSize: 13,
    lineHeight: 16,
  },
  contrastBtn: {
    minHeight: 48,
    minWidth: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  locationInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  areaTitle: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
    flexShrink: 1,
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
    paddingVertical: 12,
    gap: 8,
  },
  alertMetaRow: {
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
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
    flexShrink: 1,
  },
  viewDetailsBtn: {
    minHeight: 48,
    borderRadius: 8,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  viewDetailsText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 8,
  },
  tileCard: {
    width: '48.5%',
    minHeight: 92,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tileCardShadow: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  tileIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTextBlock: {
    alignItems: 'center',
    gap: 4,
  },
  tileLabel: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  tileSubtitle: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    fontVariant: ['tabular-nums'],
    textAlign: 'center',
  },
  sosSection: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
    gap: 4,
  },
  sosOuterRing: {
    width: 104,
    height: 104,
    borderRadius: 52,
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sosMainText: {
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '700',
    letterSpacing: 1,
    textAlign: 'center',
  },
  sosHelpLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
});
