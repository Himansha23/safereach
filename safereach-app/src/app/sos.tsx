import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  CaretRight,
  ChatText,
  CheckCircle,
  CheckSquare,
  CloudSlash,
  Crosshair,
  Info,
  Minus,
  PaperPlaneRight,
  PencilSimple,
  PhoneCall,
  Plus,
  ShieldCheck,
  Square,
  Users,
  X,
} from 'phosphor-react-native';
import * as Linking from 'expo-linking';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import * as SMS from 'expo-sms';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  PersonalEmergencyContactModal,
  type PersonalEmergencyContact,
} from '@/components/PersonalEmergencyContactModal';
import { StatusStrip } from '@/components/StatusStrip';
import { SubScreenHeader } from '@/components/SubScreenHeader';
import { useAppContext } from '@/context/AppContext';
import {
  formatClockTime,
  SosValidationError,
  submitSosDispatch,
} from '@/services/api';
import type { Coordinates, SosDispatchResponse } from '@/types/safereach';

type UrgentNeedId = 'flooded' | 'medical' | 'vulnerable' | 'evacuation';

interface HotlineButtonConfig {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  isPrimary: boolean;
}

interface SmsFallbackState {
  recipientsLabel: string;
  body: string;
}

const MIN_PEOPLE = 1;
const MAX_PEOPLE = 20;
const ICE_CONTACT_STORAGE_KEY = '@safereach/ice-contact/v1';

function sanitizePhoneNumber(phone: string): string {
  return phone.trim().replace(/[\s\-()]/g, '');
}

export default function SosScreen() {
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

  const [peopleCount, setPeopleCount] = useState<number>(1);
  const [selectedNeeds, setSelectedNeeds] = useState<UrgentNeedId[]>([
    'flooded',
  ]);
  const [phoneInput, setPhoneInput] = useState<string>('');
  const [phoneError, setPhoneError] = useState<string | null>(null);

  const [gpsCoords, setGpsCoords] = useState<Coordinates | null>(null);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsStatusMessage, setGpsStatusMessage] = useState<string | null>(null);

  const [isDispatching, setIsDispatching] = useState<boolean>(false);
  const [dispatchResult, setDispatchResult] =
    useState<SosDispatchResponse | null>(null);

  const [smsFallback, setSmsFallback] = useState<SmsFallbackState | null>(null);
  const [dialerFallbackNumber, setDialerFallbackNumber] = useState<
    string | null
  >(null);

  const [iceContact, setIceContact] = useState<PersonalEmergencyContact | null>(
    null
  );
  const [iceModalVisible, setIceModalVisible] = useState<boolean>(false);
  const [alsoNotifyIce, setAlsoNotifyIce] = useState<boolean>(true);
  const [showIceFollowUp, setShowIceFollowUp] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(ICE_CONTACT_STORAGE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw) as Partial<PersonalEmergencyContact>;
          if (
            typeof parsed.name === 'string' &&
            parsed.name.trim().length > 0 &&
            typeof parsed.phone === 'string' &&
            parsed.phone.trim().length > 0
          ) {
            setIceContact({
              name: parsed.name.trim(),
              phone: parsed.phone.trim(),
            });
          }
        }
      } catch {
        // Ignore storage read errors; user can still add a contact.
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const hotlines: HotlineButtonConfig[] = useMemo(
    () => [
      {
        id: '117',
        number: '117',
        title: ui.call117Title,
        subtitle: ui.call117Subtitle,
        isPrimary: true,
      },
      {
        id: '119',
        number: '119',
        title: ui.call119Title,
        subtitle: ui.call119Subtitle,
        isPrimary: false,
      },
      {
        id: '1990',
        number: '1990',
        title: ui.call1990Title,
        subtitle: ui.call1990Subtitle,
        isPrimary: false,
      },
    ],
    [ui]
  );

  const urgentNeedOptions: { id: UrgentNeedId; label: string }[] = useMemo(
    () => [
      { id: 'flooded', label: ui.sosNeedFlooded },
      { id: 'medical', label: ui.sosNeedMedical },
      { id: 'vulnerable', label: ui.sosNeedVulnerable },
      { id: 'evacuation', label: ui.sosNeedEvacuation },
    ],
    [ui]
  );

  const selectedNeedLabels = useMemo(
    () =>
      urgentNeedOptions
        .filter((option) => selectedNeeds.includes(option.id))
        .map((option) => option.label),
    [urgentNeedOptions, selectedNeeds]
  );

  const cleanPhone = phoneInput.trim();
  const activeAreaName = t(currentAreaSummary.name);

  const smsPreviewBody = useMemo(() => {
    const needsSummary =
      selectedNeedLabels.length > 0
        ? selectedNeedLabels.join(', ')
        : ui.sosDefaultNeed;
    const gpsSegment = gpsCoords
      ? ` [GPS: ${gpsCoords.lat.toFixed(3)}, ${gpsCoords.lng.toFixed(3)}]`
      : '';
    const phoneSegment = cleanPhone ? ` Tel: ${cleanPhone}` : '';
    return `${ui.sosSmsPrefix} ${activeAreaName}. ${ui.sosSmsPeopleTag} ${peopleCount}. ${ui.sosSmsNeedTag} ${needsSummary}.${gpsSegment}${phoneSegment}`;
  }, [
    ui,
    activeAreaName,
    peopleCount,
    selectedNeedLabels,
    gpsCoords,
    cleanPhone,
  ]);

  const iceSmsBody = useMemo(() => {
    const needsSummary =
      selectedNeedLabels.length > 0
        ? selectedNeedLabels.join(', ')
        : ui.sosDefaultNeed;
    const gpsSegment = gpsCoords
      ? ` [GPS: ${gpsCoords.lat.toFixed(3)}, ${gpsCoords.lng.toFixed(3)}]`
      : '';
    return `${ui.iceSmsPrefix} ${activeAreaName}. ${ui.sosSmsPeopleTag} ${peopleCount}. ${ui.sosSmsNeedTag} ${needsSummary}.${gpsSegment}`;
  }, [ui, activeAreaName, peopleCount, selectedNeedLabels, gpsCoords]);

  const handleSaveIceContact = async (contact: PersonalEmergencyContact) => {
    setIceContact(contact);
    setAlsoNotifyIce(true);
    setShowIceFollowUp(false);
    setIceModalVisible(false);
    try {
      await AsyncStorage.setItem(
        ICE_CONTACT_STORAGE_KEY,
        JSON.stringify(contact)
      );
    } catch {
      // Keep saved contact in memory if AsyncStorage write fails.
    }
  };

  const handleRemoveIceContact = async () => {
    setIceContact(null);
    setShowIceFollowUp(false);
    setIceModalVisible(false);
    try {
      await AsyncStorage.removeItem(ICE_CONTACT_STORAGE_KEY);
    } catch {
      // Ignore storage remove errors.
    }
  };

  const handleCallIceContact = async () => {
    if (!iceContact) {
      return;
    }
    const dialNumber = sanitizePhoneNumber(iceContact.phone);
    await handleCallHotline(dialNumber);
  };

  const handleSendIceSms = async () => {
    if (!iceContact) {
      return;
    }
    const recipient = sanitizePhoneNumber(iceContact.phone);
    const recipientsLabel = `${iceContact.name} (${iceContact.phone})`;
    setShowIceFollowUp(false);

    try {
      const available = await SMS.isAvailableAsync();
      if (available) {
        await SMS.sendSMSAsync([recipient], iceSmsBody);
        return;
      }
    } catch {
      // Fall through to Linking sms: or in-app fallback below.
    }

    if (Platform.OS !== 'web') {
      try {
        const separator = Platform.OS === 'ios' ? '&' : '?';
        const smsUrl = `sms:${recipient}${separator}body=${encodeURIComponent(iceSmsBody)}`;
        const canOpen = await Linking.canOpenURL(smsUrl);
        if (canOpen) {
          await Linking.openURL(smsUrl);
          return;
        }
      } catch {
        // Fall through to graceful alert/modal fallback below.
      }

      Alert.alert(
        ui.iceSmsFallbackTitleTemplate.replace('{recipients}', recipientsLabel),
        `${ui.iceSmsFallbackSubtitleTemplate.replace('{recipients}', recipientsLabel)}\n\n${iceSmsBody}`
      );
    }

    setSmsFallback({
      recipientsLabel,
      body: iceSmsBody,
    });
  };

  const handleCallHotline = async (number: string) => {
    try {
      await Linking.openURL(`tel:${number}`);
    } catch {
      if (Platform.OS !== 'web') {
        Alert.alert(
          ui.sosDialerUnavailableTitle,
          `${ui.sosDialerUnavailableMessage} ${number}`
        );
      }
      setDialerFallbackNumber(number);
    }
  };

  const handleAttachGps = async () => {
    if (gpsLoading) {
      return;
    }
    setGpsLoading(true);
    setGpsStatusMessage(null);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setGpsStatusMessage(ui.sosGpsUnavailableNote);
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setGpsCoords({
        lat: Number(position.coords.latitude.toFixed(6)),
        lng: Number(position.coords.longitude.toFixed(6)),
      });
      setGpsStatusMessage(null);
    } catch {
      setGpsStatusMessage(ui.sosGpsUnavailableNote);
    } finally {
      setGpsLoading(false);
    }
  };

  const toggleUrgentNeed = (id: UrgentNeedId) => {
    setSelectedNeeds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSendEmergencySms = async (overrideMessage?: string) => {
    const body = overrideMessage ?? smsPreviewBody;
    const includeIce = Boolean(iceContact && alsoNotifyIce);
    const recipients =
      includeIce && iceContact
        ? ['117', sanitizePhoneNumber(iceContact.phone)]
        : ['117'];
    const recipientsLabel =
      includeIce && iceContact
        ? `117, ${iceContact.name} (${iceContact.phone})`
        : '117';

    try {
      const available = await SMS.isAvailableAsync();
      if (available) {
        try {
          await SMS.sendSMSAsync(recipients, body);
          if (includeIce && iceContact) {
            setShowIceFollowUp(true);
          }
          return;
        } catch {
          if (includeIce && iceContact) {
            await SMS.sendSMSAsync(['117'], body);
            setShowIceFollowUp(true);
            return;
          }
          throw new Error('SMS composer failed');
        }
      }
    } catch {
      // Fall through to graceful alert/modal fallback below.
    }

    if (Platform.OS !== 'web') {
      const fallbackTitle = includeIce
        ? ui.iceSmsFallbackTitleTemplate.replace(
            '{recipients}',
            recipientsLabel
          )
        : ui.sosSmsFallbackTitle;
      const fallbackSubtitle = includeIce
        ? ui.iceSmsFallbackSubtitleTemplate.replace(
            '{recipients}',
            recipientsLabel
          )
        : ui.sosSmsFallbackSubtitle;
      Alert.alert(fallbackTitle, `${fallbackSubtitle}\n\n${body}`);
    }
    setSmsFallback({
      recipientsLabel,
      body,
    });
  };

  const handleDispatchOnlineSos = async () => {
    if (isDispatching) {
      return;
    }

    if (cleanPhone.length > 0) {
      const digitsOnly = cleanPhone.replace(/[\s\-()+]/g, '');
      if (!/^\d{9,15}$/.test(digitsOnly)) {
        setPhoneError(ui.sosInvalidPhoneMessage);
        if (Platform.OS !== 'web') {
          Alert.alert(ui.sosInvalidPhoneTitle, ui.sosInvalidPhoneMessage);
        }
        return;
      }
    }
    setPhoneError(null);
    setIsDispatching(true);

    try {
      const urgentNeedsPayload =
        selectedNeedLabels.length > 0
          ? selectedNeedLabels
          : [ui.sosDefaultNeed];
      const coordsPayload = gpsCoords ?? currentAreaSummary.center;

      const result = await submitSosDispatch(
        {
          area: activeArea,
          peopleCount,
          urgentNeeds: urgentNeedsPayload,
          phone: cleanPhone,
          coords: coordsPayload,
        },
        isOfflineMode
      );

      reportSyncStatus(result.source, result.lastCheckedLabel);
      setDispatchResult(result.data);
    } catch (error) {
      if (error instanceof SosValidationError) {
        setPhoneError(error.message);
        if (Platform.OS !== 'web') {
          Alert.alert(ui.sosInvalidPhoneTitle, error.message);
        }
      }
    } finally {
      setIsDispatching(false);
    }
  };

  const handleResetDispatch = () => {
    setDispatchResult(null);
  };

  const formatDispatchTimestamp = (isoString: string): string => {
    const parsed = new Date(isoString);
    if (Number.isNaN(parsed.getTime())) {
      return isoString;
    }
    return formatClockTime(parsed);
  };

  const isDispatchedLive = dispatchResult?.status === 'Dispatched';
  const softSafeBorder = isHighContrast ? colors.border : '#BBF7D0';
  const softWarningBorder = isHighContrast ? colors.border : '#FDE68A';

  return (
    <SafeAreaView
      edges={['top', 'left', 'right', 'bottom']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <StatusStrip />
      <SubScreenHeader
        title={ui.sosHeaderTitle}
        subtitle={ui.screens.sosSubtitle}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Section 1: 1-Tap Emergency Hotlines */}
          <View style={styles.hotlineStack}>
            {hotlines.map((item) => {
              const isPrimary = item.isPrimary;
              const bg = isPrimary ? colors.sosBg : colors.card;
              const borderColor = isPrimary ? colors.sosBg : colors.border;
              const titleColor = isPrimary ? colors.sosText : colors.textPrimary;
              const subtitleColor = isPrimary
                ? 'rgba(255, 255, 255, 0.88)'
                : colors.textSecondary;
              const iconBg = isPrimary
                ? 'rgba(255, 255, 255, 0.16)'
                : colors.cardMuted;
              const iconColor = isPrimary
                ? colors.sosText
                : isHighContrast
                  ? colors.borderStrong
                  : colors.textPrimary;
              const caretColor = isPrimary
                ? colors.sosText
                : colors.textSecondary;

              return (
                <Pressable
                  key={item.id}
                  onPress={() => handleCallHotline(item.number)}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.title} - ${item.subtitle}`}
                  style={({ pressed }) => [
                    isPrimary ? styles.hotlinePrimaryBtn : styles.hotlineBtn,
                    {
                      backgroundColor: bg,
                      borderColor,
                      borderWidth: 1,
                      opacity: pressed ? 0.86 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.hotlineIconWrap,
                      { backgroundColor: iconBg },
                    ]}
                  >
                    <PhoneCall
                      size={20}
                      weight={isPrimary ? 'fill' : 'regular'}
                      color={iconColor}
                    />
                  </View>
                  <View style={styles.hotlineTextCol}>
                    <Text
                      style={[
                        isPrimary
                          ? styles.hotlinePrimaryTitle
                          : styles.hotlineTitle,
                        { color: titleColor },
                      ]}
                    >
                      {item.title}
                    </Text>
                    <Text
                      style={[
                        styles.hotlineSubtitle,
                        {
                          color: subtitleColor,
                          fontWeight: isPrimary ? '500' : '400',
                        },
                      ]}
                    >
                      {item.subtitle}
                    </Text>
                  </View>
                  <CaretRight size={18} weight="regular" color={caretColor} />
                </Pressable>
              );
            })}
          </View>

          {dialerFallbackNumber ? (
            <View
              style={[
                styles.inlineNotice,
                {
                  backgroundColor: colors.warningSoftBg,
                  borderColor: softWarningBorder,
                  borderWidth: 1,
                },
              ]}
            >
              <Info size={18} weight="fill" color={colors.warningText} />
              <Text
                style={[styles.inlineNoticeText, { color: colors.warningText }]}
              >
                {`${ui.sosDialerUnavailableMessage} ${dialerFallbackNumber}`}
              </Text>
            </View>
          ) : null}

          {/* Personal Emergency Contact (ICE) Card — Local AsyncStorage Only */}
          <View
            style={[
              styles.iceCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            {iceContact ? (
              <>
                <View style={styles.iceSavedHeader}>
                  <View style={styles.iceSavedInfo}>
                    <View style={styles.iceTitleRow}>
                      <Users
                        size={16}
                        weight="regular"
                        color={colors.textSecondary}
                      />
                      <Text
                        style={[
                          styles.iceOverline,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {ui.iceCardTitle}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.iceContactName,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {iceContact.name}
                    </Text>
                    <Text
                      style={[
                        styles.iceContactPhone,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {iceContact.phone}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() => setIceModalVisible(true)}
                    accessibilityRole="button"
                    accessibilityLabel={`${ui.iceEditBtn} ${iceContact.name}`}
                    style={({ pressed }) => [
                      styles.iceEditBtn,
                      {
                        backgroundColor: colors.cardMuted,
                        borderColor: colors.border,
                        borderWidth: 1,
                        opacity: pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <PencilSimple
                      size={16}
                      weight="regular"
                      color={colors.textPrimary}
                    />
                    <Text
                      style={[
                        styles.iceEditBtnText,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {ui.iceEditBtn}
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.iceActionsRow}>
                  <Pressable
                    onPress={handleCallIceContact}
                    accessibilityRole="button"
                    accessibilityLabel={`${ui.iceCallBtn} ${iceContact.name}`}
                    style={({ pressed }) => [
                      styles.iceActionBtn,
                      {
                        backgroundColor: colors.primaryButtonBg,
                        borderColor: colors.primaryButtonBg,
                        borderWidth: 1,
                        opacity: pressed ? 0.84 : 1,
                      },
                    ]}
                  >
                    <PhoneCall
                      size={18}
                      weight="regular"
                      color={colors.primaryButtonText}
                    />
                    <Text
                      style={[
                        styles.iceActionBtnText,
                        { color: colors.primaryButtonText },
                      ]}
                    >
                      {ui.iceCallBtn}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handleSendIceSms}
                    accessibilityRole="button"
                    accessibilityLabel={`${ui.iceSendSosSmsBtn} ${iceContact.name}`}
                    style={({ pressed }) => [
                      styles.iceActionBtn,
                      {
                        backgroundColor: colors.cardMuted,
                        borderColor: isHighContrast
                          ? colors.borderStrong
                          : colors.border,
                        borderWidth: 1,
                        opacity: pressed ? 0.84 : 1,
                      },
                    ]}
                  >
                    <ChatText
                      size={18}
                      weight="regular"
                      color={colors.textPrimary}
                    />
                    <Text
                      style={[
                        styles.iceActionBtnText,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {ui.iceSendSosSmsBtn}
                    </Text>
                  </Pressable>
                </View>
              </>
            ) : (
              <>
                <View style={styles.iceTitleRow}>
                  <Users
                    size={18}
                    weight="regular"
                    color={
                      isHighContrast ? colors.borderStrong : colors.textPrimary
                    }
                  />
                  <Text
                    style={[
                      styles.iceEmptyTitle,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {ui.iceCardTitle}
                  </Text>
                </View>

                <Pressable
                  onPress={() => setIceModalVisible(true)}
                  accessibilityRole="button"
                  accessibilityLabel={ui.iceAddBtn}
                  style={({ pressed }) => [
                    styles.iceAddBtn,
                    {
                      backgroundColor: colors.cardMuted,
                      borderColor: isHighContrast
                        ? colors.borderStrong
                        : colors.border,
                      borderWidth: 1,
                      opacity: pressed ? 0.84 : 1,
                    },
                  ]}
                >
                  <Plus
                    size={18}
                    weight="bold"
                    color={colors.textPrimary}
                  />
                  <Text
                    style={[
                      styles.iceAddBtnText,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {ui.iceAddBtn}
                  </Text>
                </Pressable>

                <View style={styles.iceHelperRow}>
                  <ShieldCheck
                    size={14}
                    weight="regular"
                    color={colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.iceHelperText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {ui.iceLocalHelper}
                  </Text>
                </View>
              </>
            )}
          </View>

          {/* Section 2: Dispatch Confirmed / Queued Offline Result OR Low-Typing Rescue Form */}
          {dispatchResult ? (
            <View
              style={[
                styles.resultCard,
                {
                  backgroundColor: isDispatchedLive
                    ? colors.safeSoftBg
                    : colors.warningSoftBg,
                  borderColor: isDispatchedLive
                    ? softSafeBorder
                    : softWarningBorder,
                  borderWidth: 1,
                },
              ]}
            >
              <View style={styles.resultHeaderRow}>
                {isDispatchedLive ? (
                  <CheckCircle
                    size={24}
                    weight="fill"
                    color={isHighContrast ? colors.safe : colors.safeText}
                  />
                ) : (
                  <CloudSlash
                    size={24}
                    weight="regular"
                    color={colors.warningText}
                  />
                )}
                <Text
                  style={[
                    styles.resultTitle,
                    {
                      color: isDispatchedLive
                        ? isHighContrast
                          ? colors.textPrimary
                          : colors.safeText
                        : colors.warningText,
                    },
                  ]}
                >
                  {isDispatchedLive
                    ? ui.sosDispatchedTitle
                    : ui.sosQueuedOfflineTitle}
                </Text>
              </View>

              <View
                style={[
                  styles.ticketBox,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <View style={styles.ticketRow}>
                  <Text
                    style={[
                      styles.ticketLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {ui.sosTicketIdLabel}
                  </Text>
                  <Text
                    style={[styles.ticketValue, { color: colors.textPrimary }]}
                  >
                    {`#${dispatchResult.ticketId}`}
                  </Text>
                </View>
                <View style={styles.ticketRow}>
                  <Text
                    style={[
                      styles.ticketLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {ui.sosStatusLabel}
                  </Text>
                  <Text
                    style={[
                      styles.ticketValue,
                      {
                        color: isDispatchedLive
                          ? isHighContrast
                            ? colors.safe
                            : colors.safeText
                          : colors.warningText,
                      },
                    ]}
                  >
                    {isDispatchedLive
                      ? ui.sosStatusDispatched
                      : ui.sosStatusQueued}
                  </Text>
                </View>
                <View style={styles.ticketRow}>
                  <Text
                    style={[
                      styles.ticketLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {ui.sosTimestampLabel}
                  </Text>
                  <Text
                    style={[styles.ticketValue, { color: colors.textPrimary }]}
                  >
                    {formatDispatchTimestamp(dispatchResult.timestamp)}
                  </Text>
                </View>
              </View>

              <Text style={[styles.resultSummary, { color: colors.textPrimary }]}>
                {`${t(dispatchResult.summary.areaName)} • ${ui.sosSmsPeopleTag} ${dispatchResult.summary.peopleCount} • ${dispatchResult.summary.urgentNeeds.join(', ')}`}
              </Text>

              {!isDispatchedLive ? (
                <>
                  <Text
                    style={[
                      styles.queuedPromptText,
                      { color: colors.warningText },
                    ]}
                  >
                    {ui.sosQueuedPrompt}
                  </Text>
                  {iceContact ? (
                    <Pressable
                      onPress={() => setAlsoNotifyIce((prev) => !prev)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: alsoNotifyIce }}
                      accessibilityLabel={ui.iceAlsoNotifyTemplate.replace(
                        '{name}',
                        iceContact.name
                      )}
                      style={({ pressed }) => [
                        styles.iceNotifyToggle,
                        {
                          backgroundColor: colors.card,
                          borderColor: alsoNotifyIce
                            ? isHighContrast
                              ? colors.borderStrong
                              : colors.primaryButtonBg
                            : colors.border,
                          borderWidth: 1,
                          opacity: pressed ? 0.84 : 1,
                        },
                      ]}
                    >
                      {alsoNotifyIce ? (
                        <CheckSquare
                          size={20}
                          weight="fill"
                          color={
                            isHighContrast
                              ? colors.borderStrong
                              : colors.primaryButtonBg
                          }
                        />
                      ) : (
                        <Square
                          size={20}
                          weight="regular"
                          color={colors.textSecondary}
                        />
                      )}
                      <Text
                        style={[
                          styles.iceNotifyToggleText,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {ui.iceAlsoNotifyTemplate.replace(
                          '{name}',
                          iceContact.name
                        )}
                      </Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    onPress={() => handleSendEmergencySms(smsPreviewBody)}
                    accessibilityRole="button"
                    accessibilityLabel={ui.sosSendSmsBtn}
                    style={({ pressed }) => [
                      styles.actionPrimaryBtn,
                      {
                        backgroundColor: colors.primaryButtonBg,
                        borderColor: colors.primaryButtonBg,
                        borderWidth: 1,
                        opacity: pressed ? 0.84 : 1,
                      },
                    ]}
                  >
                    <ChatText
                      size={18}
                      weight="regular"
                      color={colors.primaryButtonText}
                    />
                    <Text
                      style={[
                        styles.actionPrimaryBtnText,
                        { color: colors.primaryButtonText },
                      ]}
                    >
                      {ui.sosSendSmsBtn}
                    </Text>
                  </Pressable>
                </>
              ) : null}

              <View style={styles.resultActionsRow}>
                <Pressable
                  onPress={handleResetDispatch}
                  accessibilityRole="button"
                  accessibilityLabel={ui.sosSendAnotherBtn}
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderWidth: 1,
                      opacity: pressed ? 0.84 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.secondaryBtnText,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {ui.sosSendAnotherBtn}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => router.replace('/')}
                  accessibilityRole="button"
                  accessibilityLabel={ui.sosReturnHomeBtn}
                  style={({ pressed }) => [
                    styles.secondaryBtn,
                    {
                      backgroundColor: isDispatchedLive
                        ? colors.primaryButtonBg
                        : colors.card,
                      borderColor: isDispatchedLive
                        ? isHighContrast
                          ? colors.border
                          : colors.primaryButtonBg
                        : colors.border,
                      borderWidth: 1,
                      opacity: pressed ? 0.84 : 1,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.secondaryBtnText,
                      {
                        color: isDispatchedLive
                          ? colors.primaryButtonText
                          : colors.textPrimary,
                      },
                    ]}
                  >
                    {ui.sosReturnHomeBtn}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View
              style={[
                styles.rescueCard,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                  {ui.sosRescueDetailsTitle}
                </Text>
                <Text
                  style={[styles.cardSubtitle, { color: colors.textSecondary }]}
                >
                  {ui.sosRescueDetailsHint}
                </Text>
              </View>

              {/* Location Display + Attach GPS */}
              <View
                style={[
                  styles.locationBlock,
                  {
                    backgroundColor: colors.cardMuted,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <View style={styles.locationRow}>
                  <View style={styles.locationInfo}>
                    <Text
                      style={[
                        styles.fieldLabelMuted,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {ui.sosLocationLabel}
                    </Text>
                    <Text
                      style={[
                        styles.locationName,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {activeAreaName}
                    </Text>
                  </View>

                  <Pressable
                    onPress={handleAttachGps}
                    disabled={gpsLoading}
                    accessibilityRole="button"
                    accessibilityLabel={ui.sosAttachGps}
                    style={({ pressed }) => [
                      styles.gpsBtn,
                      {
                        backgroundColor: gpsCoords
                          ? colors.safeSoftBg
                          : colors.card,
                        borderColor: gpsCoords ? softSafeBorder : colors.border,
                        borderWidth: 1,
                        opacity: pressed || gpsLoading ? 0.8 : 1,
                      },
                    ]}
                  >
                    {gpsLoading ? (
                      <ActivityIndicator
                        size="small"
                        color={colors.textPrimary}
                      />
                    ) : (
                      <Crosshair
                        size={18}
                        weight="regular"
                        color={
                          gpsCoords
                            ? isHighContrast
                              ? colors.safe
                              : colors.safeText
                            : colors.textPrimary
                        }
                      />
                    )}
                    <Text
                      style={[
                        styles.gpsBtnText,
                        {
                          color: gpsCoords
                            ? isHighContrast
                              ? colors.safe
                              : colors.safeText
                            : colors.textPrimary,
                        },
                      ]}
                    >
                      {gpsLoading
                        ? ui.sosLocatingGps
                        : gpsCoords
                          ? ui.sosGpsAttached
                          : ui.sosAttachGps}
                    </Text>
                  </Pressable>
                </View>

                {gpsCoords ? (
                  <View style={styles.gpsCoordsRow}>
                    <CheckCircle
                      size={16}
                      weight="fill"
                      color={
                        isHighContrast ? colors.textSecondary : colors.safeText
                      }
                    />
                    <Text
                      style={[
                        styles.gpsCoordsText,
                        {
                          color: isHighContrast
                            ? colors.textSecondary
                            : colors.safeText,
                        },
                      ]}
                    >
                      {`GPS: ${gpsCoords.lat.toFixed(4)}, ${gpsCoords.lng.toFixed(4)}`}
                    </Text>
                  </View>
                ) : gpsStatusMessage ? (
                  <Text
                    style={[
                      styles.gpsFallbackText,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {gpsStatusMessage}
                  </Text>
                ) : null}
              </View>

              {/* People Count Stepper */}
              <View style={styles.stepperSection}>
                <Text
                  style={[styles.fieldLabel, { color: colors.textPrimary }]}
                >
                  {ui.sosPeopleLabel}
                </Text>
                <View style={styles.stepperControls}>
                  <Pressable
                    onPress={() =>
                      setPeopleCount((prev) => Math.max(MIN_PEOPLE, prev - 1))
                    }
                    disabled={peopleCount <= MIN_PEOPLE}
                    accessibilityRole="button"
                    accessibilityLabel={`Decrease ${ui.sosPeopleLabel}`}
                    style={({ pressed }) => [
                      styles.stepperBtn,
                      {
                        backgroundColor: colors.cardMuted,
                        borderColor: colors.border,
                        borderWidth: 1,
                        opacity:
                          peopleCount <= MIN_PEOPLE ? 0.45 : pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Minus
                      size={20}
                      weight="regular"
                      color={colors.textPrimary}
                    />
                  </Pressable>

                  <View
                    accessible
                    accessibilityLabel={`${ui.sosPeopleLabel}: ${peopleCount}`}
                    style={[
                      styles.stepperCountBox,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepperCountText,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {peopleCount}
                    </Text>
                  </View>

                  <Pressable
                    onPress={() =>
                      setPeopleCount((prev) => Math.min(MAX_PEOPLE, prev + 1))
                    }
                    disabled={peopleCount >= MAX_PEOPLE}
                    accessibilityRole="button"
                    accessibilityLabel={`Increase ${ui.sosPeopleLabel}`}
                    style={({ pressed }) => [
                      styles.stepperBtn,
                      {
                        backgroundColor: colors.cardMuted,
                        borderColor: colors.border,
                        borderWidth: 1,
                        opacity:
                          peopleCount >= MAX_PEOPLE ? 0.45 : pressed ? 0.8 : 1,
                      },
                    ]}
                  >
                    <Plus
                      size={20}
                      weight="regular"
                      color={colors.textPrimary}
                    />
                  </Pressable>
                </View>
              </View>

              {/* Urgent Need Quick Chips */}
              <View style={styles.fieldGroup}>
                <Text
                  style={[styles.fieldLabel, { color: colors.textPrimary }]}
                >
                  {ui.sosUrgentNeedsLabel}
                </Text>
                <View style={styles.chipsGrid}>
                  {urgentNeedOptions.map((chip) => {
                    const active = selectedNeeds.includes(chip.id);
                    return (
                      <Pressable
                        key={chip.id}
                        onPress={() => toggleUrgentNeed(chip.id)}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: active }}
                        accessibilityLabel={chip.label}
                        style={({ pressed }) => [
                          styles.needChip,
                          {
                            backgroundColor: active
                              ? colors.primaryButtonBg
                              : colors.cardMuted,
                            borderColor: active
                              ? colors.primaryButtonBg
                              : colors.border,
                            borderWidth: 1,
                            opacity: pressed ? 0.84 : 1,
                          },
                        ]}
                      >
                        {active ? (
                          <CheckSquare
                            size={18}
                            weight="fill"
                            color={colors.primaryButtonText}
                          />
                        ) : (
                          <Square
                            size={18}
                            weight="regular"
                            color={colors.textSecondary}
                          />
                        )}
                        <Text
                          style={[
                            styles.needChipText,
                            {
                              fontWeight: active ? '600' : '500',
                              color: active
                                ? colors.primaryButtonText
                                : colors.textPrimary,
                            },
                          ]}
                        >
                          {chip.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {/* Optional Callback Phone Input */}
              <View style={styles.fieldGroup}>
                <Text
                  style={[styles.fieldLabel, { color: colors.textPrimary }]}
                >
                  {ui.sosPhoneLabel}
                </Text>
                <TextInput
                  value={phoneInput}
                  onChangeText={(value) => {
                    setPhoneInput(value);
                    if (phoneError) {
                      setPhoneError(null);
                    }
                  }}
                  placeholder={ui.sosPhonePlaceholder}
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="phone-pad"
                  returnKeyType="done"
                  maxLength={20}
                  accessibilityLabel={ui.sosPhoneLabel}
                  style={[
                    styles.phoneInput,
                    {
                      backgroundColor: colors.background,
                      borderColor: phoneError
                        ? colors.dangerBorder
                        : colors.border,
                      borderWidth: 1,
                      color: colors.textPrimary,
                    },
                  ]}
                />
                {phoneError ? (
                  <Text
                    style={[styles.phoneErrorText, { color: colors.dangerText }]}
                  >
                    {phoneError}
                  </Text>
                ) : null}
              </View>

              {/* Live SMS Message Preview Box */}
              <View
                style={[
                  styles.smsPreviewBox,
                  {
                    backgroundColor: colors.cardMuted,
                    borderColor: colors.border,
                    borderWidth: 1,
                  },
                ]}
              >
                <View style={styles.smsPreviewHeader}>
                  <ChatText
                    size={16}
                    weight="regular"
                    color={colors.textSecondary}
                  />
                  <Text
                    style={[
                      styles.smsPreviewTitle,
                      { color: colors.textSecondary },
                    ]}
                  >
                    {ui.sosSmsPreviewLabel}
                  </Text>
                </View>
                <Text
                  selectable
                  style={[styles.smsPreviewBody, { color: colors.textPrimary }]}
                >
                  {smsPreviewBody}
                </Text>
              </View>

              {/* Dual-Channel Rescue Actions */}
              <View style={styles.actionsStack}>
                {iceContact ? (
                  <Pressable
                    onPress={() => setAlsoNotifyIce((prev) => !prev)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: alsoNotifyIce }}
                    accessibilityLabel={ui.iceAlsoNotifyTemplate.replace(
                      '{name}',
                      iceContact.name
                    )}
                    style={({ pressed }) => [
                      styles.iceNotifyToggle,
                      {
                        backgroundColor: colors.cardMuted,
                        borderColor: alsoNotifyIce
                          ? isHighContrast
                            ? colors.borderStrong
                            : colors.primaryButtonBg
                          : colors.border,
                        borderWidth: 1,
                        opacity: pressed ? 0.84 : 1,
                      },
                    ]}
                  >
                    {alsoNotifyIce ? (
                      <CheckSquare
                        size={20}
                        weight="fill"
                        color={
                          isHighContrast
                            ? colors.borderStrong
                            : colors.primaryButtonBg
                        }
                      />
                    ) : (
                      <Square
                        size={20}
                        weight="regular"
                        color={colors.textSecondary}
                      />
                    )}
                    <Text
                      style={[
                        styles.iceNotifyToggleText,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {ui.iceAlsoNotifyTemplate.replace(
                        '{name}',
                        iceContact.name
                      )}
                    </Text>
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={() => handleSendEmergencySms()}
                  accessibilityRole="button"
                  accessibilityLabel={ui.sosSendSmsBtn}
                  style={({ pressed }) => [
                    styles.actionPrimaryBtn,
                    {
                      backgroundColor: colors.primaryButtonBg,
                      borderColor: colors.primaryButtonBg,
                      borderWidth: 1,
                      opacity: pressed ? 0.84 : 1,
                    },
                  ]}
                >
                  <ChatText
                    size={18}
                    weight="regular"
                    color={colors.primaryButtonText}
                  />
                  <Text
                    style={[
                      styles.actionPrimaryBtnText,
                      { color: colors.primaryButtonText },
                    ]}
                  >
                    {ui.sosSendSmsBtn}
                  </Text>
                </Pressable>

                {showIceFollowUp && iceContact ? (
                  <View
                    style={[
                      styles.iceFollowUpBox,
                      {
                        backgroundColor: colors.cardMuted,
                        borderColor: isHighContrast
                          ? colors.borderStrong
                          : colors.border,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.iceFollowUpText,
                        { color: colors.textSecondary },
                      ]}
                    >
                      {ui.iceFollowUpPromptTemplate.replace(
                        '{name}',
                        iceContact.name
                      )}
                    </Text>
                    <Pressable
                      onPress={handleSendIceSms}
                      accessibilityRole="button"
                      accessibilityLabel={ui.iceFollowUpBtnTemplate.replace(
                        '{name}',
                        iceContact.name
                      )}
                      style={({ pressed }) => [
                        styles.iceFollowUpBtn,
                        {
                          backgroundColor: colors.card,
                          borderColor: isHighContrast
                            ? colors.borderStrong
                            : colors.border,
                          borderWidth: 1,
                          opacity: pressed ? 0.84 : 1,
                        },
                      ]}
                    >
                      <ChatText
                        size={18}
                        weight="regular"
                        color={colors.textPrimary}
                      />
                      <Text
                        style={[
                          styles.iceFollowUpBtnText,
                          { color: colors.textPrimary },
                        ]}
                      >
                        {ui.iceFollowUpBtnTemplate.replace(
                          '{name}',
                          iceContact.name
                        )}
                      </Text>
                    </Pressable>
                  </View>
                ) : null}

                <Pressable
                  onPress={handleDispatchOnlineSos}
                  disabled={isDispatching}
                  accessibilityRole="button"
                  accessibilityLabel={ui.sosDispatchOnlineBtn}
                  style={({ pressed }) => [
                    styles.actionSecondaryBtn,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                      borderWidth: 1,
                      opacity: isDispatching ? 0.65 : pressed ? 0.84 : 1,
                    },
                  ]}
                >
                  {isDispatching ? (
                    <ActivityIndicator
                      size="small"
                      color={colors.textPrimary}
                    />
                  ) : (
                    <PaperPlaneRight
                      size={18}
                      weight="regular"
                      color={colors.textPrimary}
                    />
                  )}
                  <Text
                    style={[
                      styles.actionSecondaryBtnText,
                      { color: colors.textPrimary },
                    ]}
                  >
                    {isDispatching
                      ? ui.sosDispatchingBtn
                      : ui.sosDispatchOnlineBtn}
                  </Text>
                </Pressable>
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Personal Emergency Contact Add / Edit Modal */}
      <PersonalEmergencyContactModal
        visible={iceModalVisible}
        initialContact={iceContact}
        onClose={() => setIceModalVisible(false)}
        onSave={handleSaveIceContact}
        onRemove={handleRemoveIceContact}
      />

      {/* SMS Fallback Modal (for Web / Simulators without native SMS composer) */}
      <Modal
        visible={smsFallback !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setSmsFallback(null)}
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
              styles.modalCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                borderWidth: 1,
              },
            ]}
          >
            <View style={styles.modalHeaderRow}>
              <Text style={[styles.modalTitle, { color: colors.textPrimary }]}>
                {smsFallback && smsFallback.recipientsLabel !== '117'
                  ? ui.iceSmsFallbackTitleTemplate.replace(
                      '{recipients}',
                      smsFallback.recipientsLabel
                    )
                  : ui.sosSmsFallbackTitle}
              </Text>
              <Pressable
                onPress={() => setSmsFallback(null)}
                accessibilityRole="button"
                accessibilityLabel={ui.close}
                style={({ pressed }) => [
                  styles.modalCloseIconBtn,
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

            <Text
              style={[styles.modalSubtitle, { color: colors.textSecondary }]}
            >
              {smsFallback && smsFallback.recipientsLabel !== '117'
                ? ui.iceSmsFallbackSubtitleTemplate.replace(
                    '{recipients}',
                    smsFallback.recipientsLabel
                  )
                : ui.sosSmsFallbackSubtitle}
            </Text>

            <View
              style={[
                styles.modalPreviewBox,
                {
                  backgroundColor: colors.cardMuted,
                  borderColor: colors.border,
                  borderWidth: 1,
                },
              ]}
            >
              <Text
                selectable
                style={[styles.smsPreviewBody, { color: colors.textPrimary }]}
              >
                {smsFallback?.body ?? ''}
              </Text>
            </View>

            <Pressable
              onPress={() => setSmsFallback(null)}
              accessibilityRole="button"
              accessibilityLabel={ui.close}
              style={({ pressed }) => [
                styles.modalCloseBtn,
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
                  styles.modalCloseBtnText,
                  { color: colors.primaryButtonText },
                ]}
              >
                {ui.close}
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 16,
  },
  hotlineStack: {
    gap: 8,
  },
  hotlinePrimaryBtn: {
    minHeight: 64,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  hotlineBtn: {
    minHeight: 60,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  hotlineIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  hotlineTextCol: {
    flex: 1,
    gap: 2,
  },
  hotlinePrimaryTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    letterSpacing: 0.2,
    fontVariant: ['tabular-nums'],
  },
  hotlineTitle: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  hotlineSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  inlineNotice: {
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inlineNoticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  iceCard: {
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  iceTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iceEmptyTitle: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    flex: 1,
  },
  iceAddBtn: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iceAddBtnText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
    flexShrink: 1,
  },
  iceHelperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iceHelperText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
  iceSavedHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  iceSavedInfo: {
    flex: 1,
    gap: 4,
  },
  iceOverline: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  iceContactName: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '700',
  },
  iceContactPhone: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  iceEditBtn: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    flexShrink: 0,
  },
  iceEditBtnText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  iceActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  iceActionBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iceActionBtnText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
    flexShrink: 1,
  },
  iceNotifyToggle: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iceNotifyToggleText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  iceFollowUpBox: {
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  iceFollowUpText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  iceFollowUpBtn: {
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iceFollowUpBtnText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
    flexShrink: 1,
  },
  rescueCard: {
    borderRadius: 16,
    padding: 16,
    gap: 16,
  },
  cardHeader: {
    gap: 4,
  },
  cardTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
  },
  cardSubtitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400',
  },
  locationBlock: {
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  locationInfo: {
    flex: 1,
    gap: 2,
  },
  fieldLabelMuted: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  fieldLabel: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  locationName: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
  },
  gpsBtn: {
    minHeight: 48,
    paddingHorizontal: 12,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  gpsBtnText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  gpsCoordsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  gpsCoordsText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  gpsFallbackText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400',
  },
  stepperSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepperBtn: {
    width: 48,
    height: 48,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperCountBox: {
    minWidth: 48,
    height: 48,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperCountText: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  fieldGroup: {
    gap: 8,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  needChip: {
    minHeight: 48,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  needChipText: {
    fontSize: 13,
    lineHeight: 18,
  },
  phoneInput: {
    minHeight: 48,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  },
  phoneErrorText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
  },
  smsPreviewBox: {
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  smsPreviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  smsPreviewTitle: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
  smsPreviewBody: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    fontVariant: ['tabular-nums'],
  },
  actionsStack: {
    gap: 8,
  },
  actionPrimaryBtn: {
    minHeight: 52,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionPrimaryBtnText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
    flexShrink: 1,
  },
  actionSecondaryBtn: {
    minHeight: 52,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionSecondaryBtnText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
    flexShrink: 1,
  },
  resultCard: {
    borderRadius: 16,
    padding: 16,
    gap: 16,
  },
  resultHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  resultTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    flex: 1,
  },
  ticketBox: {
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  ticketRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  ticketLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  ticketValue: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  resultSummary: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  queuedPromptText: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '500',
  },
  resultActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalTitle: {
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    flex: 1,
  },
  modalCloseIconBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  modalSubtitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  modalPreviewBox: {
    borderRadius: 12,
    padding: 16,
  },
  modalCloseBtn: {
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  modalCloseBtnText: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
});
