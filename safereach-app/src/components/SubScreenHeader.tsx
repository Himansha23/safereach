import { ArrowLeft, CircleHalf } from 'phosphor-react-native';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppContext } from '@/context/AppContext';
import type { Language } from '@/types/safereach';

interface SubScreenHeaderProps {
  title: string;
  subtitle?: string;
  titleAction?: React.ReactNode;
}

const LANGUAGE_OPTIONS: { code: Language; label: string }[] = [
  { code: 'si', label: 'සිං' },
  { code: 'ta', label: 'த' },
  { code: 'en', label: 'EN' },
];

export function SubScreenHeader({
  title,
  subtitle,
  titleAction,
}: SubScreenHeaderProps) {
  const {
    language,
    isHighContrast,
    colors,
    ui,
    setLanguage,
    toggleHighContrast,
  } = useAppContext();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.card,
          borderBottomColor: colors.border,
          borderBottomWidth: 1,
        },
      ]}
    >
      <View style={styles.inner}>
        <View style={styles.topRow}>
          <Pressable
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel={ui.back}
            style={({ pressed }) => [
              styles.backBtn,
              {
                backgroundColor: isHighContrast ? colors.cardMuted : colors.card,
                borderColor: colors.border,
                borderWidth: 1,
                opacity: pressed ? 0.82 : 1,
              },
            ]}
          >
            <ArrowLeft
              size={16}
              weight="regular"
              color={colors.textSecondary}
            />
            <Text
              numberOfLines={1}
              style={[styles.backText, { color: colors.textPrimary }]}
            >
              {ui.back}
            </Text>
          </Pressable>

          <View style={styles.controlsRow}>
            <View
              style={[
                styles.langSegmentGroup,
                {
                  backgroundColor: isHighContrast
                    ? colors.cardMuted
                    : colors.card,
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
                    accessibilityLabel={`Switch language to ${option.label}`}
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
                        styles.langText,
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

        <View style={styles.titleRow}>
          <View style={styles.titleBlock}>
            <Text style={[styles.title, { color: colors.textPrimary }]}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                {subtitle}
              </Text>
            ) : null}
          </View>
          {titleAction ? (
            <View style={styles.titleActionWrap}>{titleAction}</View>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
  },
  inner: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  backBtn: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flexShrink: 1,
  },
  backText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    flexShrink: 1,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexShrink: 0,
  },
  langSegmentGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    overflow: 'hidden',
  },
  langBtn: {
    minHeight: 48,
    minWidth: 40,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langText: {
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
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  titleActionWrap: {
    flexShrink: 0,
  },
  title: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
});

