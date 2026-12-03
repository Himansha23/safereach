import {
  ArrowCircleUp,
  ArrowCounterClockwise,
  ArrowRight,
  CaretDown,
  CheckCircle,
  CheckSquare,
  CloudSlash,
  Drop,
  FirstAid,
  ForkKnife,
  Funnel,
  Lightning,
  MapPinLine,
  NavigationArrow,
  Phone,
  SealCheck,
  SlidersHorizontal,
  Square,
  Toilet,
  WarningCircle,
  Wheelchair,
  X,
} from 'phosphor-react-native';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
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

import { AreaSelectModal } from '@/components/AreaSelectModal';
import { SosBottomBar } from '@/components/SosBottomBar';
import { StatusStrip } from '@/components/StatusStrip';
import { SubScreenHeader } from '@/components/SubScreenHeader';
import { useAppContext } from '@/context/AppContext';
import { getFallbackSheltersResponse } from '@/data/offlineFallback';
import { fetchShelters } from '@/services/api';
import type { FacilityKey, Shelter } from '@/types/safereach';

const ALL_FACILITY_FILTERS: FacilityKey[] = [
  'water',
  'medical',
  'wheelchair',
  'power',
  'sanitation',
  'food',
];

interface FacilityIconProps {
  facilityKey: FacilityKey;
  size: number;
  color: string;
  outline?: boolean;
}

function FacilityIcon({
  facilityKey,
  size,
  color,
}: FacilityIconProps) {
  switch (facilityKey) {
    case 'water':
      return <Drop size={size} weight="regular" color={color} />;
    case 'medical':
      return <FirstAid size={size} weight="regular" color={color} />;
    case 'wheelchair':
      return <Wheelchair size={size} weight="regular" color={color} />;
    case 'power':
      return <Lightning size={size} weight="regular" color={color} />;
    case 'sanitation':
      return <Toilet size={size} weight="regular" color={color} />;
    case 'food':
      return <ForkKnife size={size} weight="regular" color={color} />;
  }
}

export default function SheltersScreen() {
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

  const [shelters, setShelters] = useState<Shelter[]>(
    () => getFallbackSheltersResponse(activeArea).shelters
  );
  const [selectedFilters, setSelectedFilters] = useState<FacilityKey[]>([]);
  const [draftFilters, setDraftFilters] = useState<FacilityKey[]>([]);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState<boolean>(false);
  const [revealedFacilityByShelter, setRevealedFacilityByShelter] = useState<
    Record<string, FacilityKey | null>
  >({});
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [isAreaModalOpen, setIsAreaModalOpen] = useState<boolean>(false);
  const [actionNotice, setActionNotice] = useState<{
    shelter: Shelter;
    mode: 'offline' | 'mapsError' | 'dialerError';
  } | null>(null);

  const loadShelters = useCallback(async () => {
    const result = await fetchShelters(activeArea, isOfflineMode);
    setShelters(result.data.shelters);
    reportSyncStatus(result.source, result.lastCheckedLabel);
  }, [activeArea, isOfflineMode, reportSyncStatus]);

  useEffect(() => {
    // Show bundled area shelters immediately while live/cached sync completes.
    setShelters(getFallbackSheltersResponse(activeArea).shelters);
    setSelectedFilters([]);
    setDraftFilters([]);
    setRevealedFacilityByShelter({});

    let cancelled = false;
    (async () => {
      const result = await fetchShelters(activeArea, isOfflineMode);
      if (!cancelled) {
        setShelters(result.data.shelters);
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
      await loadShelters();
    } finally {
      setRefreshing(false);
    }
  }, [loadShelters]);

  const handleOpenFilterModal = () => {
    setDraftFilters(selectedFilters);
    setIsFilterModalOpen(true);
  };

  const handleToggleDraftFilter = (key: FacilityKey) => {
    setDraftFilters((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  };

  const handleApplyFilters = () => {
    setSelectedFilters(draftFilters);
    setIsFilterModalOpen(false);
  };

  const handleResetDraftFilters = () => {
    setDraftFilters([]);
  };

  const handleClearActiveFilters = () => {
    setSelectedFilters([]);
    setDraftFilters([]);
  };

  const handleToggleFacilityLabel = (
    shelterId: string,
    facilityKey: FacilityKey
  ) => {
    setRevealedFacilityByShelter((prev) => ({
      ...prev,
      [shelterId]: prev[shelterId] === facilityKey ? null : facilityKey,
    }));
  };

  const filteredShelters = useMemo(() => {
    if (selectedFilters.length === 0) {
      return shelters;
    }
    return shelters.filter((shelter) =>
      selectedFilters.every((targetKey) =>
        shelter.facilities.some((facility) => facility.key === targetKey)
      )
    );
  }, [shelters, selectedFilters]);

  const getFacilityFilterLabel = (key: FacilityKey): string => {
    switch (key) {
      case 'water':
        return ui.filterWater;
      case 'medical':
        return ui.filterMedical;
      case 'wheelchair':
        return ui.filterWheelchair;
      case 'power':
        return ui.filterPower;
      case 'sanitation':
        return ui.filterSanitation;
      case 'food':
        return ui.filterFood;
    }
  };

  const getCapacityBarColor = (capacityPct: number): string => {
    if (capacityPct >= 90) {
      return colors.danger;
    }
    if (capacityPct >= 70) {
      return colors.warning;
    }
    return colors.safe;
  };

  const handleViewSafeRoute = (shelterId: string) => {
    router.push({
      pathname: '/route',
      params: { shelterId },
    });
  };

  const handleCallShelter = async (shelter: Shelter) => {
    const sanitized = shelter.contactPhone.replace(/[^0-9+]/g, '');
    const telUrl = `tel:${sanitized}`;
    try {
      await Linking.openURL(telUrl);
    } catch {
      setActionNotice({ shelter, mode: 'dialerError' });
    }
  };

  const handleOpenInMaps = async (shelter: Shelter) => {
    if (isOfflineMode) {
      setActionNotice({ shelter, mode: 'offline' });
      return;
    }

    const { lat, lng } = shelter.coords;
    const osmDirectionsUrl = `https://www.openstreetmap.org/directions?from=&to=${lat},${lng}`;
    try {
      await Linking.openURL(osmDirectionsUrl);
    } catch {
      setActionNotice({ shelter, mode: 'mapsError' });
    }
  };

  const dynamicTitle = `${ui.safeSheltersTitle} – ${t(currentAreaSummary.name)}`;
  const activeFilterCount = selectedFilters.length;
  const hasActiveFilters = activeFilterCount > 0;

  const resultSummaryText = hasActiveFilters
    ? `${filteredShelters.length} ${ui.packedOfLabel} ${shelters.length} ${ui.sheltersUnitLabel}`
    : `${filteredShelters.length} ${ui.sheltersAvailable}`;

  const renderShelterCard = (shelter: Shelter) => {
    const isNearFull =
      shelter.capacityPct >= 80 || shelter.status === 'LIMITED';
    const clampedPct = Math.min(100, Math.max(0, shelter.capacityPct));
    const capacityColor = getCapacityBarColor(shelter.capacityPct);

    const statusBg = isHighContrast
      ? isNearFull
        ? '#F59E0B'
        : '#22C55E'
      : isNearFull
        ? colors.warningSoftBg
        : colors.safeSoftBg;
    const statusBorder = isHighContrast
      ? isNearFull
        ? '#F59E0B'
        : '#22C55E'
      : isNearFull
        ? '#FDE68A'
        : '#BBF7D0';
    const statusTextColor = isHighContrast
      ? '#000000'
      : isNearFull
        ? colors.warningText
        : colors.safeText;
    const StatusIcon = isNearFull ? WarningCircle : CheckCircle;
    const statusText = isNearFull
      ? ui.shelterStatusNearFull
      : ui.shelterStatusOpen;

    const revealedKey = revealedFacilityByShelter[shelter.id] ?? null;
    const revealedFacility = revealedKey
      ? shelter.facilities.find((f) => f.key === revealedKey) ?? null
      : null;

    return (
      <View
        key={shelter.id}
        style={[
          styles.shelterCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1,
          },
        ]}
      >
        {/* Header Row: Shelter Name + Dual-Coded Vector Status Badge */}
        <View style={styles.cardHeaderRow}>
          <View style={styles.cardTitleCol}>
            <Text style={[styles.shelterName, { color: colors.textPrimary }]}>
              {t(shelter.name)}
            </Text>
            <Text
              style={[styles.shelterAddress, { color: colors.textSecondary }]}
            >
              {t(shelter.address)}
            </Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: statusBg,
                borderColor: statusBorder,
              },
            ]}
          >
            <StatusIcon
              size={14}
              weight="fill"
              color={statusTextColor}
            />
            <Text style={[styles.statusBadgeText, { color: statusTextColor }]}>
              {statusText}
            </Text>
          </View>
        </View>

        {/* Metadata Row: Distance Badge + Safe Elevation Badge */}
        <View style={styles.metaBadgesRow}>
          <View
            style={[
              styles.metaBadge,
              {
                backgroundColor: colors.cardMuted,
                borderColor: colors.border,
              },
            ]}
          >
            <NavigationArrow
              size={14}
              weight="regular"
              color={colors.textSecondary}
            />
            <Text style={[styles.metaBadgeText, { color: colors.textPrimary }]}>
              {shelter.distanceKm} {ui.kmUnit}
            </Text>
          </View>

          <View
            style={[
              styles.metaBadge,
              {
                backgroundColor: colors.safeSoftBg,
                borderColor: isHighContrast ? colors.border : '#BBF7D0',
              },
            ]}
          >
            <ArrowCircleUp
              size={14}
              weight="fill"
              color={colors.safeText}
            />
            <Text style={[styles.metaBadgeText, { color: colors.safeText }]}>
              {shelter.elevationMeters}m • {ui.highGround}
            </Text>
          </View>
        </View>

        {/* Live Capacity Progress Bar */}
        <View
          style={[
            styles.capacityBlock,
            {
              backgroundColor: colors.cardMuted,
              borderColor: colors.border,
              borderWidth: 1,
            },
          ]}
        >
          <View style={styles.capacityHeaderRow}>
            <Text
              style={[styles.capacityText, { color: colors.textPrimary }]}
            >
              {shelter.capacityPct}% {ui.fullLabel} • {shelter.freeSpaces}{' '}
              {ui.spacesAvailable}
            </Text>
          </View>

          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${clampedPct}%`,
                  backgroundColor: capacityColor,
                },
              ]}
            />
          </View>
        </View>

        {/* Mature Monochrome Facility Icon Strip with Tap-to-Reveal Label */}
        <View style={styles.facilityStripBlock}>
          <View style={styles.facilityIconRow}>
            {shelter.facilities.map((facility) => {
              const isRevealed = revealedKey === facility.key;
              const badgeBg = isHighContrast
                ? isRevealed
                  ? '#FACC15'
                  : '#18181B'
                : isRevealed
                  ? '#0F172A'
                  : '#F1F5F9';
              const badgeIconColor = isHighContrast
                ? isRevealed
                  ? '#000000'
                  : '#D4D4D8'
                : isRevealed
                  ? '#FFFFFF'
                  : '#334155';
              const badgeBorder = isHighContrast
                ? isRevealed
                  ? '#FACC15'
                  : '#3F3F46'
                : isRevealed
                  ? '#0F172A'
                  : '#E2E8F0';

              return (
                <Pressable
                  key={`${shelter.id}-${facility.key}`}
                  onPress={() =>
                    handleToggleFacilityLabel(shelter.id, facility.key)
                  }
                  hitSlop={4}
                  accessibilityRole="button"
                  accessibilityLabel={t(facility.label)}
                  accessibilityState={{ selected: isRevealed }}
                  style={({ pressed }) => [
                    styles.facilityIconBadge,
                    {
                      backgroundColor: badgeBg,
                      borderColor: badgeBorder,
                      borderWidth: 1,
                      opacity: pressed ? 0.78 : 1,
                    },
                  ]}
                >
                  <FacilityIcon
                    facilityKey={facility.key}
                    size={18}
                    color={badgeIconColor}
                  />
                </Pressable>
              );
            })}
          </View>

          {revealedFacility ? (
            <View
              style={[
                styles.facilityLabelBadge,
                {
                  backgroundColor: colors.cardMuted,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
              ]}
            >
              <FacilityIcon
                facilityKey={revealedFacility.key}
                size={14}
                color={colors.textPrimary}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.facilityLabelText,
                  { color: colors.textPrimary },
                ]}
              >
                {t(revealedFacility.label)}
              </Text>
            </View>
          ) : null}
        </View>

        {/* Compact Info Row: Verified Issuer + Shelter Contact Phone */}
        <View
          style={[
            styles.infoRow,
            {
              borderTopColor: colors.border,
              borderTopWidth: 1,
            },
          ]}
        >
          <View style={styles.verifiedCol}>
            <SealCheck
              size={16}
              weight="regular"
              color={colors.textSecondary}
            />
            <Text
              style={[styles.verifiedText, { color: colors.textSecondary }]}
            >
              {t(shelter.verifiedBy)}
            </Text>
          </View>

          <View style={styles.phoneCol}>
            <Phone
              size={14}
              weight="regular"
              color={colors.textSecondary}
            />
            <Text style={[styles.phoneText, { color: colors.textPrimary }]}>
              {shelter.contactPhone}
            </Text>
          </View>
        </View>

        {/* 2-Tier Action Footer: Primary Full-Width + Secondary 2-Column Row */}
        <View style={styles.actionsCol}>
          <Pressable
            onPress={() => handleViewSafeRoute(shelter.id)}
            accessibilityRole="button"
            accessibilityLabel={`${ui.viewSafeRoute} — ${t(shelter.name)}`}
            style={({ pressed }) => [
              styles.primaryActionBtn,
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
                styles.primaryActionText,
                { color: colors.primaryButtonText },
              ]}
            >
              {ui.viewSafeRoute}
            </Text>
            <ArrowRight
              size={16}
              weight="regular"
              color={colors.primaryButtonText}
            />
          </Pressable>

          <View style={styles.secondaryActionsRow}>
            <Pressable
              onPress={() => handleCallShelter(shelter)}
              accessibilityRole="button"
              accessibilityLabel={`${ui.callShelter} ${shelter.contactPhone} — ${t(shelter.name)}`}
              style={({ pressed }) => [
                styles.secondaryHalfBtn,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderWidth: 1,
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <Phone
                size={16}
                weight="regular"
                color={colors.textSecondary}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.secondaryActionText,
                  { color: colors.textPrimary },
                ]}
              >
                {ui.callShelter}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => handleOpenInMaps(shelter)}
              accessibilityRole="button"
              accessibilityLabel={`${ui.openInMaps} — ${t(shelter.name)}`}
              style={({ pressed }) => [
                styles.secondaryHalfBtn,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderWidth: 1,
                  opacity: pressed ? 0.82 : 1,
                },
              ]}
            >
              <MapPinLine
                size={16}
                weight="regular"
                color={colors.textSecondary}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.secondaryActionText,
                  { color: colors.textPrimary },
                ]}
              >
                {ui.openInMaps}
              </Text>
            </Pressable>
          </View>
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
        subtitle={t(currentAreaSummary.district)}
        titleAction={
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
        }
      />

      {/* Slim Utility Bar: Result Count (+ Clear) on Left, Filters Button on Right */}
      <View
        style={[
          styles.utilityBarWrapper,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
            borderBottomWidth: 1,
          },
        ]}
      >
        <View style={styles.utilityBarInner}>
          <View style={styles.resultCountRow}>
            <Text
              numberOfLines={1}
              style={[styles.resultCountText, { color: colors.textSecondary }]}
            >
              {resultSummaryText}
            </Text>

            {hasActiveFilters ? (
              <Pressable
                onPress={handleClearActiveFilters}
                accessibilityRole="button"
                accessibilityLabel={ui.clearFilters}
                style={({ pressed }) => [
                  styles.clearLinkBtn,
                  { opacity: pressed ? 0.65 : 1 },
                ]}
              >
                <Text
                  style={[
                    styles.clearLinkText,
                    {
                      color: isHighContrast
                        ? colors.border
                        : colors.textPrimary,
                    },
                  ]}
                >
                  {ui.clearFilters}
                </Text>
              </Pressable>
            ) : null}
          </View>

          <Pressable
            onPress={handleOpenFilterModal}
            accessibilityRole="button"
            accessibilityLabel={
              hasActiveFilters
                ? `${ui.filtersBtn} (${activeFilterCount})`
                : ui.filtersBtn
            }
            style={({ pressed }) => [
              styles.filtersBtn,
              {
                backgroundColor: hasActiveFilters
                  ? colors.primaryButtonBg
                  : colors.card,
                borderColor: hasActiveFilters
                  ? isHighContrast
                    ? colors.border
                    : colors.primaryButtonBg
                  : colors.border,
                borderWidth: 1,
                opacity: pressed ? 0.84 : 1,
              },
            ]}
          >
            <SlidersHorizontal
              size={16}
              weight="regular"
              color={
                hasActiveFilters
                  ? colors.primaryButtonText
                  : isHighContrast
                    ? colors.border
                    : colors.textSecondary
              }
            />
            <Text
              style={[
                styles.filtersBtnText,
                {
                  color: hasActiveFilters
                    ? colors.primaryButtonText
                    : colors.textPrimary,
                },
              ]}
            >
              {ui.filtersBtn}
            </Text>
            {hasActiveFilters ? (
              <View
                style={[
                  styles.filterCountBadge,
                  {
                    backgroundColor: isHighContrast
                      ? '#000000'
                      : '#FFFFFF',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterCountBadgeText,
                    {
                      color: isHighContrast ? '#FACC15' : '#0F172A',
                    },
                  ]}
                >
                  {activeFilterCount}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>
      </View>

      {/* Shelter Cards List */}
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
        {filteredShelters.length > 0 ? (
          filteredShelters.map(renderShelterCard)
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
            <Funnel
              size={24}
              weight="regular"
              color={colors.textSecondary}
            />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              {ui.noSheltersMatchTitle}
            </Text>
            <Text
              style={[styles.emptySubtitle, { color: colors.textSecondary }]}
            >
              {ui.noSheltersMatchSubtitle}
            </Text>
            <Pressable
              onPress={handleClearActiveFilters}
              accessibilityRole="button"
              accessibilityLabel={ui.resetFilters}
              style={({ pressed }) => [
                styles.resetFilterBtn,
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
              <ArrowCounterClockwise
                size={16}
                weight="regular"
                color={colors.primaryButtonText}
              />
              <Text
                style={[
                  styles.resetFilterText,
                  { color: colors.primaryButtonText },
                ]}
              >
                {ui.resetFilters}
              </Text>
            </Pressable>
          </View>
        )}
      </ScrollView>

      <SosBottomBar />

      <AreaSelectModal
        visible={isAreaModalOpen}
        onClose={() => setIsAreaModalOpen(false)}
      />

      {/* Multi-Select Filter Modal */}
      <Modal
        visible={isFilterModalOpen}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setIsFilterModalOpen(false)}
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
              styles.filterModalCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            {/* Modal Header: Title + 48x48 Close Icon */}
            <View style={styles.filterModalHeader}>
              <Text
                style={[styles.filterModalTitle, { color: colors.textPrimary }]}
              >
                {ui.filterSheltersTitle}
              </Text>
              <Pressable
                onPress={() => setIsFilterModalOpen(false)}
                accessibilityRole="button"
                accessibilityLabel={ui.close}
                style={({ pressed }) => [
                  styles.modalCloseBtn,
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

            {/* Vertical Multi-Select Checklist of All 6 Facilities */}
            <ScrollView
              style={styles.filterListScroll}
              contentContainerStyle={styles.filterListContent}
              showsVerticalScrollIndicator={false}
            >
              {ALL_FACILITY_FILTERS.map((facilityKey) => {
                const checked = draftFilters.includes(facilityKey);
                const label = getFacilityFilterLabel(facilityKey);
                return (
                  <Pressable
                    key={facilityKey}
                    onPress={() => handleToggleDraftFilter(facilityKey)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked }}
                    accessibilityLabel={label}
                    style={({ pressed }) => [
                      styles.filterOptionRow,
                      {
                        backgroundColor: checked
                          ? isHighContrast
                            ? colors.cardMuted
                            : '#F8FAFC'
                          : colors.card,
                        borderColor: checked
                          ? isHighContrast
                            ? colors.border
                            : colors.textPrimary
                          : colors.border,
                        borderWidth: 1,
                        opacity: pressed ? 0.84 : 1,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.filterOptionIconWrap,
                        {
                          backgroundColor: isHighContrast
                            ? colors.cardMuted
                            : '#F1F5F9',
                          borderColor: isHighContrast
                            ? colors.border
                            : '#E2E8F0',
                        },
                      ]}
                    >
                      <FacilityIcon
                        facilityKey={facilityKey}
                        size={18}
                        color={isHighContrast ? '#FFFFFF' : '#334155'}
                      />
                    </View>

                    <Text
                      style={[
                        styles.filterOptionLabel,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {label}
                    </Text>

                    {checked ? (
                      <CheckSquare
                        size={24}
                        weight="fill"
                        color={
                          isHighContrast
                            ? colors.border
                            : colors.primaryButtonBg
                        }
                      />
                    ) : (
                      <Square
                        size={24}
                        weight="regular"
                        color={colors.textSecondary}
                      />
                    )}
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Footer: 2 Equal-Width Buttons (Reset + Apply Filters) */}
            <View
              style={[
                styles.filterModalFooter,
                {
                  borderTopColor: colors.border,
                  borderTopWidth: 1,
                },
              ]}
            >
              <Pressable
                onPress={handleResetDraftFilters}
                accessibilityRole="button"
                accessibilityLabel={ui.resetLabel}
                style={({ pressed }) => [
                  styles.filterFooterOutlineBtn,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderWidth: 1,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterFooterOutlineText,
                    { color: colors.textPrimary },
                  ]}
                >
                  {ui.resetLabel}
                </Text>
              </Pressable>

              <Pressable
                onPress={handleApplyFilters}
                accessibilityRole="button"
                accessibilityLabel={ui.applyFilters}
                style={({ pressed }) => [
                  styles.filterFooterPrimaryBtn,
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
                    styles.filterFooterPrimaryText,
                    { color: colors.primaryButtonText },
                  ]}
                >
                  {ui.applyFilters}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Offline Maps / Launch Error / Dialer Fallback Gentle Notice Modal */}
      <Modal
        visible={actionNotice !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setActionNotice(null)}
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
              {actionNotice?.mode === 'dialerError' ? (
                <Phone
                  size={20}
                  weight="regular"
                  color={colors.warning}
                />
              ) : (
                <CloudSlash
                  size={20}
                  weight="regular"
                  color={colors.warning}
                />
              )}
              <Text style={[styles.noticeTitle, { color: colors.textPrimary }]}>
                {actionNotice?.mode === 'offline'
                  ? ui.offlineMapsTitle
                  : actionNotice?.mode === 'dialerError'
                    ? ui.sosDialerUnavailableTitle
                    : ui.mapsOpenErrorTitle}
              </Text>
            </View>

            <Text
              style={[styles.noticeMessage, { color: colors.textSecondary }]}
            >
              {actionNotice?.mode === 'offline'
                ? ui.offlineMapsMessage
                : actionNotice?.mode === 'dialerError'
                  ? `${ui.sosDialerUnavailableMessage} ${actionNotice.shelter.contactPhone}`
                  : ui.mapsOpenErrorMessage}
            </Text>

            <View style={styles.noticeActions}>
              {actionNotice && actionNotice.mode !== 'dialerError' ? (
                <Pressable
                  onPress={() => {
                    const targetId = actionNotice.shelter.id;
                    setActionNotice(null);
                    handleViewSafeRoute(targetId);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={ui.viewSafeRoute}
                  style={({ pressed }) => [
                    styles.primaryActionBtn,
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
                      styles.primaryActionText,
                      { color: colors.primaryButtonText },
                    ]}
                  >
                    {ui.viewSafeRoute}
                  </Text>
                </Pressable>
              ) : null}

              <Pressable
                onPress={() => setActionNotice(null)}
                accessibilityRole="button"
                accessibilityLabel={ui.close}
                style={({ pressed }) => [
                  styles.secondaryActionBtn,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderWidth: 1,
                    opacity: pressed ? 0.82 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.secondaryActionText,
                    { color: colors.textPrimary },
                  ]}
                >
                  {ui.close}
                </Text>
              </Pressable>
            </View>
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
  utilityBarWrapper: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  utilityBarInner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  resultCountRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultCountText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
    flexShrink: 1,
  },
  clearLinkBtn: {
    minHeight: 48,
    paddingHorizontal: 4,
    justifyContent: 'center',
  },
  clearLinkText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  filtersBtn: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexShrink: 0,
  },
  filtersBtnText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  filterCountBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 6,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterCountBadgeText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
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
  shelterCard: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitleCol: {
    flex: 1,
    gap: 4,
  },
  shelterName: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  shelterAddress: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexShrink: 0,
  },
  statusBadgeText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  metaBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaBadge: {
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaBadgeText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  capacityBlock: {
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  capacityHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  capacityText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    borderWidth: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  facilityStripBlock: {
    gap: 8,
  },
  facilityIconRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  facilityIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  facilityLabelBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  facilityLabelText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 12,
  },
  verifiedCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 1,
  },
  verifiedText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
    flexShrink: 1,
  },
  phoneCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexShrink: 0,
  },
  phoneText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  actionsCol: {
    gap: 8,
    marginTop: 4,
  },
  primaryActionBtn: {
    minHeight: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  primaryActionText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  secondaryHalfBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },
  secondaryActionBtn: {
    minHeight: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  secondaryActionText: {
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
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    textAlign: 'center',
  },
  resetFilterBtn: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  resetFilterText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  filterModalCard: {
    width: '100%',
    maxWidth: 440,
    maxHeight: '86%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  filterModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  filterModalTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    flex: 1,
  },
  modalCloseBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  filterListScroll: {
    flexGrow: 0,
  },
  filterListContent: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 8,
  },
  filterOptionRow: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  filterOptionIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  filterOptionLabel: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  filterModalFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  filterFooterOutlineBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  filterFooterOutlineText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  filterFooterPrimaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  filterFooterPrimaryText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  noticeCard: {
    width: '100%',
    maxWidth: 440,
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
    fontVariant: ['tabular-nums'],
  },
  noticeActions: {
    gap: 8,
    marginTop: 4,
  },
});
