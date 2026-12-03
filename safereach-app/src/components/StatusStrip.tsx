import { WifiHigh, WifiSlash } from 'phosphor-react-native';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppContext } from '@/context/AppContext';

export function StatusStrip() {
  const {
    connectionStatus,
    isHighContrast,
    lastCheckedLabel,
    colors,
    ui,
    toggleOfflineMode,
  } = useAppContext();

  const isOnline = connectionStatus === 'online';

  const bgColor = isHighContrast
    ? colors.card
    : isOnline
      ? colors.safeSoftBg
      : colors.warningSoftBg;

  const textColor = isOnline ? colors.safeText : colors.warningText;
  const iconColor = isOnline ? colors.safe : colors.warning;
  const borderColor = colors.border;

  const message = isOnline
    ? `${ui.liveSynced} • ${ui.updatedPrefix} ${lastCheckedLabel}`
    : `${ui.offlineSavedCopy} • ${ui.lastCheckedPrefix} ${lastCheckedLabel}`;

  return (
    <Pressable
      onPress={toggleOfflineMode}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={message}
      accessibilityHint={ui.tapToToggleOfflineHint}
      style={({ pressed }) => [
        styles.strip,
        {
          backgroundColor: bgColor,
          borderBottomColor: borderColor,
          opacity: pressed ? 0.82 : 1,
        },
      ]}
    >
      <View style={styles.innerRow}>
        {isOnline ? (
          <WifiHigh size={16} weight="bold" color={iconColor} />
        ) : (
          <WifiSlash size={16} weight="bold" color={iconColor} />
        )}
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={[styles.label, { color: textColor }]}
        >
          {message}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  strip: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 4,
    borderBottomWidth: 1,
    justifyContent: 'center',
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
    flexShrink: 1,
    textAlign: 'center',
  },
});

