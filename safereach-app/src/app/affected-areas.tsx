import {
  CaretDown,
  CaretRight,
  MagnifyingGlass,
  MapPin,
  Mountains,
  Prohibit,
  Warning,
  Waves,
  XCircle,
} from 'phosphor-react-native';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AreaSelectModal } from '@/components/AreaSelectModal';
import { HazardMapView } from '@/components/HazardMapView';
import { SosBottomBar } from '@/components/SosBottomBar';
import { StatusStrip } from '@/components/StatusStrip';
import { SubScreenHeader } from '@/components/SubScreenHeader';
import { useAppContext } from '@/context/AppContext';
import { getFallbackAffectedAreasResponse } from '@/data/offlineFallback';
import { fetchAffectedAreas } from '@/services/api';
import type {
  AffectedAreasResponse,
  GnDivision,
  SeverityLevel,
} from '@/types/safereach';
import { getAlertPalette, getSeverityIconComponent } from '@/utils/alertPalette';

function getSoftAlertBorder(
  level: SeverityLevel,
  fallback: string,
  isHighContrast: boolean
): string {
  if (isHighContrast) {
    return fallback;
  }
  if (level === 3) {
    return '#FECACA';
  }
  if (level === 2) {
    return '#FDE68A';
  }
  return '#BBF7D0';
}

function matchesLocalizedSearch(
  query: string,
  values: (string | undefined)[]
): boolean {
  return values.some(
    (val) => typeof val === 'string' && val.toLowerCase().includes(query)
  );
}

export default function AffectedAreasScreen() {
  const {
    activeArea,
    isHighContrast,
    isOfflineMode,
    currentAreaSummary,
    colors,
    ui,
    t,
    reportSyncStatus,
  } = useAppContext();

  const [affectedData, setAffectedData] = useState<AffectedAreasResponse>(() =>
    getFallbackAffectedAreasResponse(activeArea)
  );
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isAreaModalOpen, setIsAreaModalOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const loadAffectedAreas = useCallback(async () => {
    const result = await fetchAffectedAreas(activeArea, isOfflineMode);
    setAffectedData(result.data);
    reportSyncStatus(result.source, result.lastCheckedLabel);
  }, [activeArea, isOfflineMode, reportSyncStatus]);

  useEffect(() => {
    // Immediately render bundled area data while live/cached sync completes.
    setAffectedData(getFallbackAffectedAreasResponse(activeArea));
    setSearchQuery('');

    let cancelled = false;
    (async () => {
      const result = await fetchAffectedAreas(activeArea, isOfflineMode);
      if (!cancelled) {
        setAffectedData(result.data);
        reportSyncStatus(result.source, result.lastCheckedLabel);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [activeArea, isOfflineMode, reportSyncStatus]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadAffectedAreas();
    } finally {
      setRefreshing(false);
    }
  }, [loadAffectedAreas]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredBlockedRoads = useMemo(() => {
    if (!normalizedQuery) {
      return affectedData.blockedRoads;
    }
    return affectedData.blockedRoads.filter((road) =>
      matchesLocalizedSearch(normalizedQuery, [
        road.roadName.en,
        road.roadName.si,
        road.roadName.ta,
        road.reason.en,
        road.reason.si,
        road.reason.ta,
        road.detourHint.en,
        road.detourHint.si,
        road.detourHint.ta,
      ])
    );
  }, [affectedData.blockedRoads, normalizedQuery]);

  const filteredGnDivisions = useMemo(() => {
    const sorted = [...affectedData.gnDivisions].sort(
      (a, b) => b.level - a.level
    );
    if (!normalizedQuery) {
      return sorted;
    }
    return sorted.filter((gn) =>
      matchesLocalizedSearch(normalizedQuery, [
        gn.gnCode,
        gn.name.en,
        gn.name.si,
        gn.name.ta,
        gn.statusNote.en,
        gn.statusNote.si,
        gn.statusNote.ta,
      ])
    );
  }, [affectedData.gnDivisions, normalizedQuery]);

  const getRiskBadgeText = (level: SeverityLevel): string => {
    if (level === 3) {
      return ui.riskHigh;
    }
    if (level === 2) {
      return ui.riskModerate;
    }
    return ui.riskSafe;
  };

  const dynamicTitle = `${ui.affectedAreasTitle} – ${t(currentAreaSummary.name)}`;

  const renderGnCard = (gn: GnDivision) => {
    const palette = getAlertPalette(gn.level, colors, isHighContrast);
    const cardBorderColor = getSoftAlertBorder(
      gn.level,
      palette.border,
      isHighContrast
    );
    const RiskIcon = getSeverityIconComponent(gn.level);

    return (
      <View
        key={gn.id}
        style={[
          styles.gnCard,
          {
            backgroundColor: palette.bg,
            borderColor: cardBorderColor,
            borderWidth: 1,
          },
        ]}
      >
        <View
          style={[
            styles.accentBar,
            {
              backgroundColor: isHighContrast
                ? colors.border
                : palette.border,
            },
          ]}
        />

        <View style={styles.gnCardBody}>
          <View style={styles.gnHeaderRow}>
            <View style={styles.gnTitleCol}>
              <Text style={[styles.gnName, { color: colors.textPrimary }]}>
                {t(gn.name)}
              </Text>
              <Text style={[styles.gnCode, { color: colors.textSecondary }]}>
                {gn.gnCode}
              </Text>
            </View>

            <View
              style={[
                styles.riskBadge,
                {
                  backgroundColor: palette.badgeBg,
                  borderColor: palette.border,
                },
              ]}
            >
              <RiskIcon
                size={14}
                weight="fill"
                color={palette.badgeText}
              />
              <Text style={[styles.riskBadgeText, { color: palette.badgeText }]}>
                {getRiskBadgeText(gn.level)}
              </Text>
            </View>
          </View>

          <Text style={[styles.gnStatusNote, { color: colors.textPrimary }]}>
            {t(gn.statusNote)}
          </Text>

          <Pressable
            onPress={() => router.push('/shelters')}
            accessibilityRole="button"
            accessibilityLabel={`${ui.viewShelters} — ${t(gn.name)}`}
            style={({ pressed }) => [
              styles.viewSheltersBtn,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderWidth: 1,
                opacity: pressed ? 0.84 : 1,
              },
            ]}
          >
            <Text
              style={[styles.viewSheltersText, { color: colors.textPrimary }]}
            >
              {ui.viewShelters}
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
        subtitle={ui.screens.affectedSubtitle}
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
              color={colors.danger}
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
                {t(currentAreaSummary.district)} •{' '}
                {t(currentAreaSummary.riverBasin)}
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

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.textPrimary}
          />
        }
      >
        {/* Interactive Map Card (Leaflet OSM online / Inline SVG offline) */}
        <HazardMapView data={affectedData} height={296} />

        {/* Dual-Coded Vector Map Legend Strip */}
        <View
          style={[
            styles.legendCard,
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
                  backgroundColor: colors.dangerSoftBg,
                  borderColor: isHighContrast ? colors.border : '#FECACA',
                  borderWidth: 1,
                },
              ]}
            >
              <Waves
                size={14}
                weight="regular"
                color={colors.danger}
              />
              <Text
                style={[styles.legendChipText, { color: colors.dangerText }]}
              >
                {ui.floodZoneLabel}
              </Text>
            </View>

            <View
              style={[
                styles.legendChip,
                {
                  backgroundColor: colors.warningSoftBg,
                  borderColor: isHighContrast ? colors.border : '#FDE68A',
                  borderWidth: 1,
                },
              ]}
            >
              <Mountains
                size={14}
                weight="regular"
                color={colors.warning}
              />
              <Text
                style={[styles.legendChipText, { color: colors.warningText }]}
              >
                {ui.landslideRiskLabel}
              </Text>
            </View>

            <View
              style={[
                styles.legendChip,
                {
                  backgroundColor: isHighContrast
                    ? colors.cardMuted
                    : colors.dangerSoftBg,
                  borderColor: isHighContrast ? colors.border : '#FECACA',
                  borderWidth: 1,
                },
              ]}
            >
              <Prohibit
                size={14}
                weight="regular"
                color={colors.dangerText}
              />
              <Text
                style={[
                  styles.legendChipText,
                  { color: colors.dangerText },
                ]}
              >
                {ui.roadClosedLabel}
              </Text>
            </View>
          </View>

          <Text style={[styles.safetyNote, { color: colors.textSecondary }]}>
            {ui.affectedSafetyNote}
          </Text>
        </View>

        {/* Blocked Roads Callout */}
        {filteredBlockedRoads.length > 0 ? (
          <View
            style={[
              styles.blockedSection,
              {
                backgroundColor: colors.dangerSoftBg,
                borderColor: isHighContrast ? colors.border : '#FECACA',
                borderWidth: 1,
              },
            ]}
          >
            <View
              style={[
                styles.accentBar,
                {
                  backgroundColor: isHighContrast
                    ? colors.border
                    : colors.dangerBorder,
                },
              ]}
            />

            <View style={styles.blockedSectionBody}>
              <View style={styles.blockedHeader}>
                <Warning
                  size={16}
                  weight="fill"
                  color={colors.danger}
                />
                <Text
                  style={[
                    styles.blockedHeaderText,
                    { color: colors.dangerText },
                  ]}
                >
                  {ui.blockedRoadsTitle} ({filteredBlockedRoads.length})
                </Text>
              </View>

              {filteredBlockedRoads.map((road) => (
                <View
                  key={road.id}
                  style={[
                    styles.blockedItem,
                    {
                      backgroundColor: colors.card,
                      borderColor: isHighContrast ? colors.border : '#FECACA',
                      borderWidth: 1,
                    },
                  ]}
                >
                  <View style={styles.blockedRoadTitleRow}>
                    <Prohibit
                      size={16}
                      weight="regular"
                      color={colors.dangerText}
                    />
                    <Text
                      style={[
                        styles.blockedRoadName,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {t(road.roadName)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.blockedReason,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {t(road.reason)}
                  </Text>
                  <Text
                    style={[styles.blockedDetour, { color: colors.dangerText }]}
                  >
                    {ui.detourPrefix} {t(road.detourHint)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {/* Affected GN Divisions & Risk Status List */}
        <View style={styles.gnSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              {ui.gnDivisionsTitle}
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
                {filteredGnDivisions.length}
              </Text>
            </View>
          </View>

          {/* Trilingual Search Input */}
          <View
            style={[
              styles.searchBox,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            <MagnifyingGlass
              size={18}
              weight="regular"
              color={colors.textSecondary}
            />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={ui.searchGnPlaceholder}
              placeholderTextColor={colors.textSecondary}
              accessibilityLabel={ui.searchGnPlaceholder}
              returnKeyType="search"
              style={[styles.searchInput, { color: colors.textPrimary }]}
            />
            {searchQuery.length > 0 ? (
              <Pressable
                onPress={() => setSearchQuery('')}
                accessibilityRole="button"
                accessibilityLabel={ui.clearSearch}
                style={({ pressed }) => [
                  styles.clearBtn,
                  { opacity: pressed ? 0.72 : 1 },
                ]}
              >
                <XCircle
                  size={20}
                  weight="regular"
                  color={colors.textSecondary}
                />
              </Pressable>
            ) : null}
          </View>

          {filteredGnDivisions.length > 0 ? (
            <View style={styles.gnList}>
              {filteredGnDivisions.map(renderGnCard)}
            </View>
          ) : (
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
              <MagnifyingGlass
                size={24}
                weight="regular"
                color={colors.textSecondary}
              />
              <Text
                style={[styles.emptyText, { color: colors.textSecondary }]}
              >
                {ui.noGnDivisionsFound}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <SosBottomBar />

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
  legendCard: {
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
  legendChipText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
  },
  safetyNote: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  blockedSection: {
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  blockedSectionBody: {
    flex: 1,
    padding: 16,
    gap: 12,
  },
  blockedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  blockedHeaderText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  blockedItem: {
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  blockedRoadTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  blockedRoadName: {
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  blockedReason: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  blockedDetour: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    marginTop: 4,
  },
  gnSection: {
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
  searchBox: {
    minHeight: 48,
    borderRadius: 12,
    paddingLeft: 12,
    paddingRight: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    minHeight: 48,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  clearBtn: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gnList: {
    gap: 12,
  },
  gnCard: {
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  gnCardBody: {
    flex: 1,
    padding: 16,
    gap: 8,
  },
  gnHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  gnTitleCol: {
    flex: 1,
    gap: 2,
  },
  gnName: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  gnCode: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
    letterSpacing: 0.2,
  },
  riskBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  riskBadgeText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  gnStatusNote: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  viewSheltersBtn: {
    minHeight: 48,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  viewSheltersText: {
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
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    textAlign: 'center',
  },
});
