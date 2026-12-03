import {
  CheckCircle,
  CircleIcon,
  MagnifyingGlass,
  X,
  XCircle,
} from 'phosphor-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAppContext } from '@/context/AppContext';
import type { AreaId } from '@/types/safereach';
import {
  getAlertPalette,
  getPlainSeverityLabel,
  getSeverityIconComponent,
} from '@/utils/alertPalette';

interface AreaSelectModalProps {
  visible: boolean;
  onClose: () => void;
}

export function AreaSelectModal({ visible, onClose }: AreaSelectModalProps) {
  const {
    activeArea,
    areas,
    colors,
    isHighContrast,
    language,
    t,
    ui,
    setActiveArea,
  } = useAppContext();

  const [pendingArea, setPendingArea] = useState<AreaId>(activeArea);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    if (visible) {
      setPendingArea(activeArea);
      setSearchQuery('');
    }
  }, [visible, activeArea]);

  const filteredAreas = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return areas;
    }

    return areas.filter((area) => {
      const haystack = [
        area.id,
        area.name.en,
        area.name.si,
        area.name.ta,
        area.district.en,
        area.district.si,
        area.district.ta,
        area.riverBasin.en,
        area.riverBasin.si,
        area.riverBasin.ta,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });
  }, [areas, searchQuery]);

  const handleConfirm = () => {
    setActiveArea(pendingArea);
    onClose();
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
          {/* Header Row: Title Left + Top-Right 48x48 Close Button */}
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {ui.selectAreaTitle}
            </Text>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={ui.closeModal}
              style={({ pressed }) => [
                styles.closeBtn,
                {
                  backgroundColor: colors.cardMuted,
                  borderColor: colors.border,
                  borderWidth: 1,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <X size={20} weight="regular" color={colors.textPrimary} />
            </Pressable>
          </View>

          {/* Trilingual Search Input */}
          <View
            style={[
              styles.searchBox,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                borderWidth: 1,
                paddingRight: searchQuery.length > 0 ? 0 : 12,
              },
            ]}
          >
            <View style={styles.searchIcon}>
              <MagnifyingGlass
                size={18}
                weight="regular"
                color={colors.textSecondary}
              />
            </View>
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={ui.searchPlaceholder}
              placeholderTextColor={colors.textSecondary}
              autoCorrect={false}
              returnKeyType="search"
              accessibilityLabel={ui.searchPlaceholder}
              style={[styles.searchInput, { color: colors.textPrimary }]}
            />
            {searchQuery.length > 0 ? (
              <Pressable
                onPress={() => setSearchQuery('')}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                style={({ pressed }) => [
                  styles.clearBtn,
                  { opacity: pressed ? 0.72 : 1 },
                ]}
              >
                <XCircle
                  size={18}
                  weight="fill"
                  color={colors.textSecondary}
                />
              </Pressable>
            ) : null}
          </View>

          {/* Radio List Cards */}
          <ScrollView
            style={styles.listScroll}
            contentContainerStyle={styles.listContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {filteredAreas.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  {
                    backgroundColor: colors.cardMuted,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <Text
                  style={[styles.emptyText, { color: colors.textSecondary }]}
                >
                  {ui.noAreasFound}
                </Text>
              </View>
            ) : (
              filteredAreas.map((area) => {
                const isSelected = pendingArea === area.id;
                const palette = getAlertPalette(
                  area.highestAlertLevel,
                  colors,
                  isHighContrast
                );
                const AreaSeverityIcon = getSeverityIconComponent(
                  area.highestAlertLevel
                );
                const riskLabel = getPlainSeverityLabel(
                  area.highestAlertLevel,
                  language
                );

                return (
                  <Pressable
                    key={area.id}
                    onPress={() => setPendingArea(area.id)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`${t(area.name)}, ${t(area.district)}, ${riskLabel}`}
                    style={({ pressed }) => [
                      styles.radioCard,
                      {
                        backgroundColor: isSelected
                          ? isHighContrast
                            ? colors.cardMuted
                            : colors.background
                          : colors.card,
                        borderColor: isSelected
                          ? isHighContrast
                            ? colors.borderStrong
                            : colors.primaryButtonBg
                          : colors.border,
                        borderWidth: isSelected ? 2 : 1,
                        opacity: pressed ? 0.84 : 1,
                      },
                    ]}
                  >
                    <View style={styles.radioTextCol}>
                      <Text
                        style={[
                          styles.areaName,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {t(area.name)}
                      </Text>

                      <View style={styles.districtRow}>
                        <Text
                          style={[
                            styles.areaDistrict,
                            { color: colors.textSecondary },
                          ]}
                        >
                          {t(area.district)}
                        </Text>

                        <View
                          style={[
                            styles.riskBadge,
                            {
                              backgroundColor: palette.badgeBg,
                              borderColor: palette.border,
                            },
                          ]}
                        >
                          <AreaSeverityIcon
                            size={12}
                            weight="fill"
                            color={palette.badgeText}
                          />
                          <Text
                            style={[
                              styles.riskBadgeText,
                              { color: palette.badgeText },
                            ]}
                          >
                            {riskLabel}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {isSelected ? (
                      <CheckCircle
                        size={22}
                        weight="fill"
                        color={
                          isHighContrast
                            ? colors.borderStrong
                            : colors.primaryButtonBg
                        }
                      />
                    ) : (
                      <CircleIcon
                        size={22}
                        weight="regular"
                        color={colors.textSecondary}
                      />
                    )}
                  </Pressable>
                );
              })
            )}
          </ScrollView>

          {/* Bottom Confirm CTA */}
          <Pressable
            onPress={handleConfirm}
            accessibilityRole="button"
            accessibilityLabel={ui.confirmSelection}
            style={({ pressed }) => [
              styles.confirmBtn,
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
                styles.confirmText,
                { color: colors.primaryButtonText },
              ]}
            >
              {ui.confirmSelection}
            </Text>
          </Pressable>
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
    maxHeight: '88%',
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
    fontSize: 20,
    lineHeight: 26,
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
  searchBox: {
    minHeight: 48,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    minHeight: 48,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '400',
    paddingVertical: 12,
  },
  clearBtn: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  listScroll: {
    flexGrow: 0,
  },
  listContent: {
    gap: 8,
  },
  radioCard: {
    minHeight: 68,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  radioTextCol: {
    flex: 1,
    gap: 4,
  },
  areaName: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  districtRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  areaDistrict: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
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
  emptyBox: {
    minHeight: 72,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    textAlign: 'center',
  },
  confirmBtn: {
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  confirmText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
});
