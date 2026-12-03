import { type Icon, ShieldCheck } from 'phosphor-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SosBottomBar } from '@/components/SosBottomBar';
import { StatusStrip } from '@/components/StatusStrip';
import { SubScreenHeader } from '@/components/SubScreenHeader';
import { useAppContext } from '@/context/AppContext';

interface StubScreenViewProps {
  title: string;
  subtitle: string;
  icon?: Icon;
  hideSosBottomBar?: boolean;
}

export function StubScreenView({
  title,
  subtitle,
  icon: IconComponent = ShieldCheck,
  hideSosBottomBar = false,
}: StubScreenViewProps) {
  const { colors, currentAreaSummary, isHighContrast, t, ui } = useAppContext();

  return (
    <SafeAreaView
      edges={hideSosBottomBar ? ['top', 'bottom'] : ['top']}
      style={[styles.safeRoot, { backgroundColor: colors.background }]}
    >
      <StatusStrip />
      <SubScreenHeader title={title} subtitle={subtitle} />

      <View style={styles.body}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor: colors.cardMuted,
                borderColor: colors.border,
              },
            ]}
          >
            <IconComponent
              size={30}
              weight="bold"
              color={isHighContrast ? colors.borderStrong : colors.textPrimary}
            />
          </View>

          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
            {title}
          </Text>

          <Text style={[styles.cardBody, { color: colors.textSecondary }]}>
            {ui.stubComingSoon}
          </Text>

          <View
            style={[
              styles.areaBadge,
              {
                backgroundColor: colors.cardMuted,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.areaLabel, { color: colors.textSecondary }]}>
              {ui.stubActiveAreaLabel}:
            </Text>
            <Text style={[styles.areaValue, { color: colors.textPrimary }]}>
              {t(currentAreaSummary.name)}
            </Text>
          </View>
        </View>
      </View>

      {hideSosBottomBar ? null : <SosBottomBar />}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeRoot: {
    flex: 1,
  },
  body: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
    justifyContent: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 20,
    alignItems: 'center',
    gap: 12,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
  },
  cardBody: {
    fontSize: 15,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 22,
  },
  areaBadge: {
    width: '100%',
    borderRadius: 10,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  areaLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  areaValue: {
    fontSize: 14,
    fontWeight: '800',
  },
});

