import { PhoneCall } from 'phosphor-react-native';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppContext } from '@/context/AppContext';

export function SosBottomBar() {
  const insets = useSafeAreaInsets();
  const { isHighContrast, colors, ui } = useAppContext();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      <Pressable
        onPress={() => router.push('/sos')}
        accessibilityRole="button"
        accessibilityLabel={ui.sosBarLabel}
        style={({ pressed }) => [
          styles.button,
          {
            backgroundColor: colors.sosBg,
            borderColor: colors.sosBg,
            borderWidth: 1,
            opacity: pressed ? 0.86 : 1,
          },
        ]}
      >
        <PhoneCall size={20} weight="fill" color={colors.sosText} />
        <Text style={[styles.label, { color: colors.sosText }]}>
          {ui.sosBarLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  button: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    minHeight: 52,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
    letterSpacing: 0.2,
    fontVariant: ['tabular-nums'],
  },
});
