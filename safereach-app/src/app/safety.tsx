import {
  ArrowCounterClockwise,
  ArrowsLeftRight,
  Briefcase,
  CheckCircle,
  CheckSquare,
  Eye,
  type Icon,
  LightningSlash,
  Megaphone,
  Mountains,
  PersonSimpleWalk,
  PhoneCall,
  ShieldCheck,
  Square,
  TrendUp,
  Warning,
  WarningCircle,
  Waves,
} from 'phosphor-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SosBottomBar } from '@/components/SosBottomBar';
import { StatusStrip } from '@/components/StatusStrip';
import { SubScreenHeader } from '@/components/SubScreenHeader';
import { useAppContext } from '@/context/AppContext';
import { getFallbackSafetyResponse } from '@/data/offlineFallback';
import { fetchSafety } from '@/services/api';
import type {
  GoBagItem,
  SafetyActionStep,
  SafetyResponse,
} from '@/types/safereach';

type SafetyTab = 'actions' | 'gobag';
type HazardCategory = 'flood' | 'landslide';

const GOBAG_STORAGE_KEY = '@safereach_gobag_checked';

function getActionIconComponent(iconKey: string): Icon {
  switch (iconKey) {
    case 'power':
      return LightningSlash;
    case 'bag':
      return Briefcase;
    case 'uphill':
      return TrendUp;
    case 'warning':
      return Warning;
    case 'radio':
      return Megaphone;
    case 'eye':
      return Eye;
    case 'run':
      return PersonSimpleWalk;
    case 'alert':
      return WarningCircle;
    case 'route':
      return ArrowsLeftRight;
    case 'phone':
      return PhoneCall;
    default:
      return ShieldCheck;
  }
}

export default function SafetyScreen() {
  const {
    language,
    isHighContrast,
    isOfflineMode,
    colors,
    ui,
    t,
    reportSyncStatus,
  } = useAppContext();

  const [safetyData, setSafetyData] = useState<SafetyResponse>(() =>
    getFallbackSafetyResponse()
  );
  const [activeTab, setActiveTab] = useState<SafetyTab>('actions');
  const [hazardCategory, setHazardCategory] = useState<HazardCategory>('flood');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [checkedLoaded, setCheckedLoaded] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const loadSafety = useCallback(async () => {
    const result = await fetchSafety(isOfflineMode);
    setSafetyData(result.data);
    reportSyncStatus(result.source, result.lastCheckedLabel);
  }, [isOfflineMode, reportSyncStatus]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await fetchSafety(isOfflineMode);
      if (!cancelled) {
        setSafetyData(result.data);
        reportSyncStatus(result.source, result.lastCheckedLabel);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOfflineMode, reportSyncStatus]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(GOBAG_STORAGE_KEY);
        if (raw && active) {
          const parsed: unknown = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setCheckedIds(
              parsed.filter((item): item is string => typeof item === 'string')
            );
          }
        }
      } catch {
        // Fallback to empty checklist if storage is unavailable or corrupted.
      } finally {
        if (active) {
          setCheckedLoaded(true);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!checkedLoaded) {
      return;
    }
    AsyncStorage.setItem(GOBAG_STORAGE_KEY, JSON.stringify(checkedIds)).catch(
      () => undefined
    );
  }, [checkedIds, checkedLoaded]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadSafety();
    } finally {
      setRefreshing(false);
    }
  }, [loadSafety]);

  const checklistItems = useMemo(
    () => safetyData.goBagChecklist.slice(0, 5),
    [safetyData.goBagChecklist]
  );

  const actionSteps = useMemo(
    () => safetyData.immediateActions[hazardCategory].slice(0, 5),
    [safetyData.immediateActions, hazardCategory]
  );

  const validCheckedSet = useMemo(() => {
    const validIds = new Set(checklistItems.map((item) => item.id));
    return new Set(checkedIds.filter((id) => validIds.has(id)));
  }, [checkedIds, checklistItems]);

  const totalCount = checklistItems.length;
  const checkedCount = validCheckedSet.size;
  const allPacked = totalCount > 0 && checkedCount === totalCount;
  const progressPct =
    totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;

  const toggleChecklistItem = useCallback((id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handleResetChecklist = useCallback(() => {
    setCheckedIds([]);
  }, []);

  const packedSummaryText = useMemo(() => {
    if (allPacked) {
      return ui.allItemsPacked;
    }
    if (language === 'si') {
      return `${totalCount}${ui.packedOfLabel} ${checkedCount} ${ui.itemsPackedLabel}`;
    }
    if (language === 'ta') {
      return `${totalCount} ${ui.packedOfLabel} ${checkedCount} ${ui.itemsPackedLabel}`;
    }
    return `${checkedCount} ${ui.packedOfLabel} ${totalCount} ${ui.itemsPackedLabel}`;
  }, [allPacked, checkedCount, language, totalCount, ui]);

  const softSafeBorder = isHighContrast ? colors.border : '#BBF7D0';

  const renderActionCard = (step: SafetyActionStep) => {
    const ActionIcon = getActionIconComponent(step.icon);
    const iconColor = isHighContrast
      ? colors.borderStrong
      : colors.textPrimary;

    return (
      <View
        key={step.id}
        style={[
          styles.actionCard,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
            borderWidth: 1,
          },
        ]}
      >
        <View
          style={[
            styles.actionIconBox,
            {
              backgroundColor: colors.cardMuted,
              borderColor: colors.border,
              borderWidth: 1,
            },
          ]}
        >
          <ActionIcon size={20} weight="regular" color={iconColor} />
        </View>

        <View style={styles.actionTextCol}>
          <Text style={[styles.actionTitle, { color: colors.textPrimary }]}>
            {t(step.title)}
          </Text>
          {step.detail ? (
            <Text style={[styles.actionDetail, { color: colors.textSecondary }]}>
              {t(step.detail)}
            </Text>
          ) : null}
        </View>
      </View>
    );
  };

  const renderChecklistRow = (item: GoBagItem) => {
    const isChecked = validCheckedSet.has(item.id);

    const rowBg = isChecked
      ? isHighContrast
        ? colors.cardMuted
        : colors.safeSoftBg
      : colors.card;

    const rowBorder = isChecked ? softSafeBorder : colors.border;

    const checkboxColor = isChecked ? colors.safe : colors.textSecondary;

    return (
      <Pressable
        key={item.id}
        onPress={() => toggleChecklistItem(item.id)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isChecked }}
        accessibilityLabel={t(item.title)}
        style={({ pressed }) => [
          styles.checklistRow,
          {
            backgroundColor: rowBg,
            borderColor: rowBorder,
            borderWidth: 1,
            opacity: pressed ? 0.84 : 1,
          },
        ]}
      >
        <View style={styles.checkboxIcon}>
          {isChecked ? (
            <CheckSquare size={22} weight="fill" color={checkboxColor} />
          ) : (
            <Square size={22} weight="regular" color={checkboxColor} />
          )}
        </View>

        <View style={styles.checklistTextCol}>
          <Text style={[styles.checklistTitle, { color: colors.textPrimary }]}>
            {t(item.title)}
          </Text>
          {item.detail ? (
            <Text
              style={[styles.checklistDetail, { color: colors.textSecondary }]}
            >
              {t(item.detail)}
            </Text>
          ) : null}
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeRoot, { backgroundColor: colors.background }]}
    >
      <StatusStrip />
      <SubScreenHeader title={ui.screens.safetyTitle} />

      <View
        style={[
          styles.tabBarContainer,
          {
            backgroundColor: colors.background,
            borderBottomColor: colors.border,
            borderBottomWidth: 1,
          },
        ]}
      >
        <View style={styles.tabRow}>
          <Pressable
            onPress={() => setActiveTab('actions')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'actions' }}
            accessibilityLabel={ui.immediateActionsTab}
            style={({ pressed }) => [
              styles.tabButton,
              {
                backgroundColor:
                  activeTab === 'actions'
                    ? colors.primaryButtonBg
                    : colors.card,
                borderColor:
                  activeTab === 'actions'
                    ? colors.primaryButtonBg
                    : colors.border,
                borderWidth: 1,
                opacity: pressed ? 0.84 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.tabButtonText,
                {
                  color:
                    activeTab === 'actions'
                      ? colors.primaryButtonText
                      : colors.textPrimary,
                },
              ]}
            >
              {ui.immediateActionsTab}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('gobag')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'gobag' }}
            accessibilityLabel={`${ui.goBagChecklistTab} ${checkedCount}/${totalCount}`}
            style={({ pressed }) => [
              styles.tabButton,
              {
                backgroundColor:
                  activeTab === 'gobag' ? colors.primaryButtonBg : colors.card,
                borderColor:
                  activeTab === 'gobag'
                    ? colors.primaryButtonBg
                    : colors.border,
                borderWidth: 1,
                opacity: pressed ? 0.84 : 1,
              },
            ]}
          >
            <Text
              style={[
                styles.tabButtonText,
                {
                  color:
                    activeTab === 'gobag'
                      ? colors.primaryButtonText
                      : colors.textPrimary,
                },
              ]}
            >
              {ui.goBagChecklistTab}
            </Text>
            <View
              style={[
                styles.tabBadge,
                {
                  backgroundColor:
                    activeTab === 'gobag'
                      ? isHighContrast
                        ? '#000000'
                        : 'rgba(255, 255, 255, 0.16)'
                      : colors.cardMuted,
                  borderColor:
                    activeTab === 'gobag'
                      ? isHighContrast
                        ? '#000000'
                        : 'rgba(255, 255, 255, 0.28)'
                      : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.tabBadgeText,
                  {
                    color:
                      activeTab === 'gobag'
                        ? isHighContrast
                          ? colors.primaryButtonBg
                          : colors.primaryButtonText
                        : colors.textPrimary,
                  },
                ]}
              >
                {checkedCount}/{totalCount}
              </Text>
            </View>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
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
        <View style={styles.innerContent}>
          {activeTab === 'actions' ? (
            <>
              <View style={styles.hazardToggleRow}>
                <Pressable
                  onPress={() => setHazardCategory('flood')}
                  accessibilityRole="button"
                  accessibilityState={{ selected: hazardCategory === 'flood' }}
                  style={({ pressed }) => [
                    styles.hazardPill,
                    {
                      backgroundColor:
                        hazardCategory === 'flood'
                          ? colors.cardMuted
                          : colors.card,
                      borderColor:
                        hazardCategory === 'flood'
                          ? isHighContrast
                            ? colors.borderStrong
                            : colors.primaryButtonBg
                          : colors.border,
                      borderWidth: hazardCategory === 'flood' ? 1.5 : 1,
                      opacity: pressed ? 0.84 : 1,
                    },
                  ]}
                >
                  <Waves
                    size={18}
                    weight={hazardCategory === 'flood' ? 'fill' : 'regular'}
                    color={
                      hazardCategory === 'flood' && isHighContrast
                        ? colors.borderStrong
                        : colors.textPrimary
                    }
                  />
                  <Text
                    style={[
                      styles.hazardPillText,
                      {
                        fontWeight: hazardCategory === 'flood' ? '600' : '500',
                        color: colors.textPrimary,
                      },
                    ]}
                  >
                    {ui.floodSafetyLabel}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setHazardCategory('landslide')}
                  accessibilityRole="button"
                  accessibilityState={{
                    selected: hazardCategory === 'landslide',
                  }}
                  style={({ pressed }) => [
                    styles.hazardPill,
                    {
                      backgroundColor:
                        hazardCategory === 'landslide'
                          ? colors.cardMuted
                          : colors.card,
                      borderColor:
                        hazardCategory === 'landslide'
                          ? isHighContrast
                            ? colors.borderStrong
                            : colors.primaryButtonBg
                          : colors.border,
                      borderWidth: hazardCategory === 'landslide' ? 1.5 : 1,
                      opacity: pressed ? 0.84 : 1,
                    },
                  ]}
                >
                  <Mountains
                    size={18}
                    weight={hazardCategory === 'landslide' ? 'fill' : 'regular'}
                    color={
                      hazardCategory === 'landslide' && isHighContrast
                        ? colors.borderStrong
                        : colors.textPrimary
                    }
                  />
                  <Text
                    style={[
                      styles.hazardPillText,
                      {
                        fontWeight:
                          hazardCategory === 'landslide' ? '600' : '500',
                        color: colors.textPrimary,
                      },
                    ]}
                  >
                    {ui.landslideSafetyLabel}
                  </Text>
                </Pressable>
              </View>

              <View style={styles.listStack}>
                {actionSteps.map(renderActionCard)}
              </View>

              <View
                style={[
                  styles.offlineNoticeCard,
                  {
                    backgroundColor: isHighContrast
                      ? colors.card
                      : colors.safeSoftBg,
                    borderColor: softSafeBorder,
                    borderWidth: 1,
                  },
                ]}
              >
                <View
                  style={[
                    styles.offlineAccentBar,
                    {
                      backgroundColor: colors.safe,
                    },
                  ]}
                />
                <View style={styles.offlineNoticeBodyWrap}>
                  <View style={styles.offlineNoticeHeader}>
                    <ShieldCheck
                      size={16}
                      weight="fill"
                      color={colors.safeText}
                    />
                    <Text
                      style={[
                        styles.offlineNoticeTitle,
                        { color: colors.safeText },
                      ]}
                    >
                      {ui.availableOfflineTitle}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.offlineNoticeBody,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {ui.availableOfflineNote}
                  </Text>
                </View>
              </View>
            </>
          ) : (
            <>
              <View style={styles.listStack}>
                {checklistItems.map(renderChecklistRow)}
              </View>

              <View
                style={[
                  styles.progressCard,
                  {
                    backgroundColor: allPacked
                      ? isHighContrast
                        ? colors.cardMuted
                        : colors.safeSoftBg
                      : colors.card,
                    borderColor: allPacked ? softSafeBorder : colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <View style={styles.progressHeaderRow}>
                  <View style={styles.progressTextWrap}>
                    {allPacked ? (
                      <CheckCircle
                        size={18}
                        weight="fill"
                        color={colors.safe}
                      />
                    ) : null}
                    <Text
                      style={[
                        styles.progressLabel,
                        {
                          color: allPacked
                            ? colors.safeText
                            : colors.textPrimary,
                        },
                      ]}
                    >
                      {packedSummaryText}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.progressPctText,
                      {
                        color: allPacked
                          ? colors.safeText
                          : isHighContrast
                            ? colors.borderStrong
                            : colors.textSecondary,
                      },
                    ]}
                  >
                    {progressPct}%
                  </Text>
                </View>

                <View
                  style={[
                    styles.progressTrack,
                    {
                      backgroundColor: isHighContrast
                        ? colors.cardMuted
                        : colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.progressFill,
                      {
                        width: `${progressPct}%`,
                        backgroundColor: allPacked
                          ? colors.safe
                          : colors.primaryButtonBg,
                      },
                    ]}
                  />
                </View>

                {checkedCount > 0 ? (
                  <Pressable
                    onPress={handleResetChecklist}
                    accessibilityRole="button"
                    accessibilityLabel={ui.resetChecklist}
                    style={({ pressed }) => [
                      styles.resetBtn,
                      {
                        borderColor: colors.border,
                        borderWidth: 1,
                        backgroundColor: isHighContrast
                          ? colors.cardMuted
                          : colors.card,
                        opacity: pressed ? 0.82 : 1,
                      },
                    ]}
                  >
                    <ArrowCounterClockwise
                      size={16}
                      weight="regular"
                      color={colors.textPrimary}
                    />
                    <Text
                      style={[
                        styles.resetBtnText,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {ui.resetChecklist}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <SosBottomBar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
  },
  tabBarContainer: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  tabRow: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  tabButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tabButtonText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
    flexShrink: 1,
  },
  tabBadge: {
    minWidth: 32,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabBadgeText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
  },
  innerContent: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: 12,
  },
  hazardToggleRow: {
    flexDirection: 'row',
    gap: 8,
  },
  hazardPill: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  hazardPillText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    flexShrink: 1,
  },
  listStack: {
    gap: 12,
  },
  actionCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  actionTextCol: {
    flex: 1,
    gap: 4,
  },
  actionTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  actionDetail: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  offlineNoticeCard: {
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  offlineAccentBar: {
    width: 4,
  },
  offlineNoticeBodyWrap: {
    flex: 1,
    padding: 16,
    gap: 4,
  },
  offlineNoticeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  offlineNoticeTitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  offlineNoticeBody: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  checklistRow: {
    minHeight: 56,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkboxIcon: {
    marginTop: 2,
  },
  checklistTextCol: {
    flex: 1,
    gap: 4,
  },
  checklistTitle: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '600',
  },
  checklistDetail: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  progressCard: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  progressHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  progressTextWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressLabel: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    flexShrink: 1,
  },
  progressPctText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  resetBtn: {
    alignSelf: 'flex-start',
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resetBtnText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
});
