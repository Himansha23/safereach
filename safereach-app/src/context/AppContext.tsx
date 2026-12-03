import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  DAYLIGHT_COLORS,
  HIGH_CONTRAST_COLORS,
  type ThemeColors,
} from '@/constants/colors';
import { UI_STRINGS, type UiStrings } from '@/constants/uiStrings';
import {
  getFallbackAreasResponse,
  OFFLINE_FALLBACK_TIME_LABEL,
} from '@/data/offlineFallback';
import { fetchAreas } from '@/services/api';
import type {
  AreaId,
  AreaSummary,
  DataSource,
  Language,
  LocalizedText,
} from '@/types/safereach';

const PREFS_STORAGE_KEY = '@safereach/prefs/v1';

interface StoredPrefs {
  language?: Language;
  activeArea?: AreaId;
  isHighContrast?: boolean;
}

export type ConnectionStatus = 'online' | 'offline';

interface AppContextValue {
  language: Language;
  activeArea: AreaId;
  isHighContrast: boolean;
  isOfflineMode: boolean;
  lastSource: DataSource;
  connectionStatus: ConnectionStatus;
  lastCheckedLabel: string;
  areas: AreaSummary[];
  currentAreaSummary: AreaSummary;
  colors: ThemeColors;
  ui: UiStrings;
  t: (textObj: LocalizedText | string | undefined | null) => string;
  setLanguage: (lang: Language) => void;
  setActiveArea: (area: AreaId) => void;
  toggleHighContrast: () => void;
  toggleOfflineMode: () => void;
  reportSyncStatus: (source: DataSource, checkedLabel: string) => void;
  refreshAreas: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const INITIAL_AREAS = getFallbackAreasResponse().areas;

function isValidLanguage(value: unknown): value is Language {
  return value === 'si' || value === 'ta' || value === 'en';
}

function isValidArea(value: unknown): value is AreaId {
  return value === 'gampola' || value === 'colombo' || value === 'ratnapura';
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('en');
  const [activeArea, setActiveAreaState] = useState<AreaId>('gampola');
  const [isHighContrast, setIsHighContrast] = useState<boolean>(false);
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);
  const [lastSource, setLastSource] = useState<DataSource>('fallback');
  const [lastCheckedLabel, setLastCheckedLabel] = useState<string>(
    OFFLINE_FALLBACK_TIME_LABEL
  );
  const [areas, setAreas] = useState<AreaSummary[]>(INITIAL_AREAS);
  const [prefsLoaded, setPrefsLoaded] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(PREFS_STORAGE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw) as StoredPrefs;
          if (isValidLanguage(parsed.language)) {
            setLanguageState(parsed.language);
          }
          if (isValidArea(parsed.activeArea)) {
            setActiveAreaState(parsed.activeArea);
          }
          if (typeof parsed.isHighContrast === 'boolean') {
            setIsHighContrast(parsed.isHighContrast);
          }
        }
      } catch {
        // Use defaults if stored preferences cannot be read.
      } finally {
        if (active) {
          setPrefsLoaded(true);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!prefsLoaded) {
      return;
    }
    const payload: StoredPrefs = {
      language,
      activeArea,
      isHighContrast,
    };
    AsyncStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(payload)).catch(
      () => undefined
    );
  }, [language, activeArea, isHighContrast, prefsLoaded]);

  const reportSyncStatus = useCallback(
    (source: DataSource, checkedLabel: string) => {
      setLastSource(source);
      setLastCheckedLabel(checkedLabel);
    },
    []
  );

  const refreshAreas = useCallback(async () => {
    const result = await fetchAreas(isOfflineMode);
    setAreas(result.data.areas);
    setLastSource(result.source);
    setLastCheckedLabel(result.lastCheckedLabel);
  }, [isOfflineMode]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const result = await fetchAreas(isOfflineMode);
      if (!cancelled) {
        setAreas(result.data.areas);
        setLastSource(result.source);
        setLastCheckedLabel(result.lastCheckedLabel);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isOfflineMode]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const setActiveArea = useCallback((area: AreaId) => {
    setActiveAreaState(area);
  }, []);

  const toggleHighContrast = useCallback(() => {
    setIsHighContrast((prev) => !prev);
  }, []);

  const toggleOfflineMode = useCallback(() => {
    setIsOfflineMode((prev) => !prev);
  }, []);

  const t = useCallback(
    (textObj: LocalizedText | string | undefined | null): string => {
      if (!textObj) {
        return '';
      }
      if (typeof textObj === 'string') {
        return textObj;
      }
      return textObj[language] || textObj.en || '';
    },
    [language]
  );

  const colors = useMemo(
    () => (isHighContrast ? HIGH_CONTRAST_COLORS : DAYLIGHT_COLORS),
    [isHighContrast]
  );

  const ui = useMemo(() => UI_STRINGS[language], [language]);

  const currentAreaSummary = useMemo(() => {
    return (
      areas.find((item) => item.id === activeArea) ??
      INITIAL_AREAS.find((item) => item.id === activeArea) ??
      INITIAL_AREAS[0]
    );
  }, [areas, activeArea]);

  const connectionStatus: ConnectionStatus =
    !isOfflineMode && lastSource === 'live' ? 'online' : 'offline';

  const value = useMemo<AppContextValue>(
    () => ({
      language,
      activeArea,
      isHighContrast,
      isOfflineMode,
      lastSource,
      connectionStatus,
      lastCheckedLabel,
      areas,
      currentAreaSummary,
      colors,
      ui,
      t,
      setLanguage,
      setActiveArea,
      toggleHighContrast,
      toggleOfflineMode,
      reportSyncStatus,
      refreshAreas,
    }),
    [
      language,
      activeArea,
      isHighContrast,
      isOfflineMode,
      lastSource,
      connectionStatus,
      lastCheckedLabel,
      areas,
      currentAreaSummary,
      colors,
      ui,
      t,
      setLanguage,
      setActiveArea,
      toggleHighContrast,
      toggleOfflineMode,
      reportSyncStatus,
      refreshAreas,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return ctx;
}

