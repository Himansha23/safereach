import {
  CheckCircle,
  type Icon,
  Warning,
  WarningCircle,
} from 'phosphor-react-native';

import type { ThemeColors } from '@/constants/colors';
import type { Language, LocalizedText, SeverityLevel } from '@/types/safereach';

export interface AlertPalette {
  bg: string;
  border: string;
  badgeBg: string;
  badgeText: string;
  accentText: string;
}

const PLAIN_SEVERITY_LABELS: Record<SeverityLevel, LocalizedText> = {
  3: {
    en: 'HIGH RISK',
    si: 'ඉහළ අවදානම',
    ta: 'அதிக ஆபத்து',
  },
  2: {
    en: 'MODERATE',
    si: 'මධ්යම අවදානම',
    ta: 'நடுத்தர ஆபத்து',
  },
  1: {
    en: 'LOW RISK',
    si: 'අඩු අවදානම',
    ta: 'குறைந்த ஆபத்து',
  },
};

/**
 * Returns a plain-language risk level label ("HIGH RISK", "MODERATE", "LOW RISK")
 * in the active language so users never see technical severity jargon or raw symbols.
 */
export function getPlainSeverityLabel(
  level: SeverityLevel,
  language: Language
): string {
  return PLAIN_SEVERITY_LABELS[level][language];
}

/**
 * Returns the crisp Phosphor icon component corresponding to a severity level
 * for dual-coded badges (Color + Vector Icon + Clear Text).
 */
export function getSeverityIconComponent(level: SeverityLevel): Icon {
  if (level === 3) {
    return Warning;
  }
  if (level === 2) {
    return WarningCircle;
  }
  return CheckCircle;
}

/**
 * Strips any legacy leading Unicode geometric symbols
 * so text renders cleanly alongside a crisp vector icon.
 */
export function stripLeadingSymbol(label: string): string {
  return label.replace(/^\s*[\u25B2\u25C6\u25CF\u2715\u25A0]\s*/u, '').trim();
}

/**
 * Returns dual-coded, high-contrast-aware colors for an alert severity level.
 */
export function getAlertPalette(
  level: SeverityLevel,
  colors: ThemeColors,
  isHighContrast: boolean
): AlertPalette {
  if (level === 3) {
    return {
      bg: colors.dangerSoftBg,
      border: colors.dangerBorder,
      badgeBg: isHighContrast ? '#DC2626' : colors.danger,
      badgeText: '#FFFFFF',
      accentText: colors.dangerText,
    };
  }
  if (level === 2) {
    return {
      bg: colors.warningSoftBg,
      border: colors.warningBorder,
      badgeBg: isHighContrast ? '#F59E0B' : colors.warning,
      badgeText: isHighContrast ? '#000000' : '#FFFFFF',
      accentText: colors.warningText,
    };
  }
  return {
    bg: colors.safeSoftBg,
    border: colors.safeBorder,
    badgeBg: isHighContrast ? '#22C55E' : colors.safe,
    badgeText: isHighContrast ? '#000000' : '#FFFFFF',
    accentText: colors.safeText,
  };
}
