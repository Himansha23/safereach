import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  buildOfflineSosResponse,
  getFallbackAffectedAreasResponse,
  getFallbackAlertsResponse,
  getFallbackAreasResponse,
  getFallbackRouteResponse,
  getFallbackSafetyResponse,
  getFallbackSheltersResponse,
  OFFLINE_FALLBACK_SYNCED_ISO,
  OFFLINE_FALLBACK_TIME_LABEL,
} from '@/data/offlineFallback';
import type {
  AffectedAreasResponse,
  AlertsResponse,
  ApiResult,
  AreaId,
  AreasResponse,
  HealthResponse,
  RouteResponse,
  SafetyResponse,
  SheltersResponse,
  SosDispatchRequest,
  SosDispatchResponse,
} from '@/types/safereach';

const RAW_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, '');
const DEFAULT_TIMEOUT_MS = 3000;
const CACHE_PREFIX = '@safereach/cache/v1/';
const QUEUED_SOS_STORAGE_KEY = '@safereach/queued_sos/v1';

export class SosValidationError extends Error {
  details: string[];

  constructor(message: string, details: string[] = []) {
    super(message);
    this.name = 'SosValidationError';
    this.details = details;
  }
}

async function saveQueuedSosDispatch(record: SosDispatchResponse): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(QUEUED_SOS_STORAGE_KEY);
    const existing: SosDispatchResponse[] = raw ? JSON.parse(raw) : [];
    const list = Array.isArray(existing) ? existing : [];
    const updated = [record, ...list].slice(0, 20);
    await AsyncStorage.setItem(QUEUED_SOS_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage failures so offline fallback response still renders immediately.
  }
}

interface CachedRecord<T> {
  data: T;
  savedAtIso: string;
  savedAtLabel: string;
}

export function formatClockTime(date: Date): string {
  const hours24 = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${String(hours12).padStart(2, '0')}:${minutes} ${period}`;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

async function readCache<T>(cacheKey: string): Promise<CachedRecord<T> | null> {
  try {
    const raw = await AsyncStorage.getItem(`${CACHE_PREFIX}${cacheKey}`);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as CachedRecord<T>;
    if (!parsed || typeof parsed !== 'object' || !('data' in parsed)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function writeCache<T>(
  cacheKey: string,
  data: T,
  savedAtIso: string,
  savedAtLabel: string
): Promise<void> {
  try {
    const record: CachedRecord<T> = {
      data,
      savedAtIso,
      savedAtLabel,
    };
    await AsyncStorage.setItem(
      `${CACHE_PREFIX}${cacheKey}`,
      JSON.stringify(record)
    );
  } catch {
    // Ignore storage quota or serialization errors; live data still succeeds.
  }
}

async function fetchWithOfflineFallback<T>(params: {
  endpoint: string;
  cacheKey: string;
  fallback: () => T;
  offlineMode: boolean;
}): Promise<ApiResult<T>> {
  const { endpoint, cacheKey, fallback, offlineMode } = params;

  if (offlineMode) {
    const cached = await readCache<T>(cacheKey);
    if (cached) {
      return {
        data: cached.data,
        source: 'cache',
        lastCheckedLabel: cached.savedAtLabel,
        lastCheckedIso: cached.savedAtIso,
      };
    }
    return {
      data: fallback(),
      source: 'fallback',
      lastCheckedLabel: OFFLINE_FALLBACK_TIME_LABEL,
      lastCheckedIso: OFFLINE_FALLBACK_SYNCED_ISO,
    };
  }

  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}${endpoint}`, {
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as T;
    const now = new Date();
    const nowIso = now.toISOString();
    const nowLabel = formatClockTime(now);
    await writeCache(cacheKey, data, nowIso, nowLabel);

    return {
      data,
      source: 'live',
      lastCheckedLabel: nowLabel,
      lastCheckedIso: nowIso,
    };
  } catch {
    const cached = await readCache<T>(cacheKey);
    if (cached) {
      return {
        data: cached.data,
        source: 'cache',
        lastCheckedLabel: cached.savedAtLabel,
        lastCheckedIso: cached.savedAtIso,
      };
    }
    return {
      data: fallback(),
      source: 'fallback',
      lastCheckedLabel: OFFLINE_FALLBACK_TIME_LABEL,
      lastCheckedIso: OFFLINE_FALLBACK_SYNCED_ISO,
    };
  }
}

export async function fetchHealth(
  offlineMode: boolean
): Promise<ApiResult<HealthResponse>> {
  return fetchWithOfflineFallback<HealthResponse>({
    endpoint: '/api/health',
    cacheKey: 'health',
    offlineMode,
    fallback: () => ({
      status: 'offline',
      lastSynced: OFFLINE_FALLBACK_SYNCED_ISO,
      source: 'DMC & NBRO Sri Lanka',
      supportedAreas: ['gampola', 'colombo', 'ratnapura'],
      uptimeSeconds: 0,
    }),
  });
}

export async function fetchAreas(
  offlineMode: boolean
): Promise<ApiResult<AreasResponse>> {
  return fetchWithOfflineFallback<AreasResponse>({
    endpoint: '/api/areas',
    cacheKey: 'areas',
    offlineMode,
    fallback: () => getFallbackAreasResponse(),
  });
}

export async function fetchAlerts(
  area: AreaId,
  offlineMode: boolean
): Promise<ApiResult<AlertsResponse>> {
  return fetchWithOfflineFallback<AlertsResponse>({
    endpoint: `/api/alerts?area=${encodeURIComponent(area)}`,
    cacheKey: `alerts:${area}`,
    offlineMode,
    fallback: () => getFallbackAlertsResponse(area),
  });
}

export async function fetchAffectedAreas(
  area: AreaId,
  offlineMode: boolean
): Promise<ApiResult<AffectedAreasResponse>> {
  return fetchWithOfflineFallback<AffectedAreasResponse>({
    endpoint: `/api/affected-areas?area=${encodeURIComponent(area)}`,
    cacheKey: `affected-areas:${area}`,
    offlineMode,
    fallback: () => getFallbackAffectedAreasResponse(area),
  });
}

export async function fetchShelters(
  area: AreaId,
  offlineMode: boolean
): Promise<ApiResult<SheltersResponse>> {
  return fetchWithOfflineFallback<SheltersResponse>({
    endpoint: `/api/shelters?area=${encodeURIComponent(area)}`,
    cacheKey: `shelters:${area}`,
    offlineMode,
    fallback: () => getFallbackSheltersResponse(area),
  });
}

export async function fetchRoute(
  area: AreaId,
  shelterId: string | undefined,
  offlineMode: boolean
): Promise<ApiResult<RouteResponse>> {
  const query = shelterId
    ? `area=${encodeURIComponent(area)}&shelterId=${encodeURIComponent(shelterId)}`
    : `area=${encodeURIComponent(area)}`;

  return fetchWithOfflineFallback<RouteResponse>({
    endpoint: `/api/routes?${query}`,
    cacheKey: `routes:${area}:${shelterId ?? 'default'}`,
    offlineMode,
    fallback: () => getFallbackRouteResponse(area, shelterId),
  });
}

export async function fetchSafety(
  offlineMode: boolean
): Promise<ApiResult<SafetyResponse>> {
  return fetchWithOfflineFallback<SafetyResponse>({
    endpoint: '/api/safety',
    cacheKey: 'safety',
    offlineMode,
    fallback: () => getFallbackSafetyResponse(),
  });
}

export async function submitSosDispatch(
  payload: SosDispatchRequest,
  offlineMode: boolean
): Promise<ApiResult<SosDispatchResponse>> {
  const normalizedPayload: SosDispatchRequest = {
    ...payload,
    phone: payload.phone?.trim() ?? '',
  };

  if (offlineMode) {
    const now = new Date();
    const offlineRecord = buildOfflineSosResponse(normalizedPayload);
    await saveQueuedSosDispatch(offlineRecord);
    return {
      data: offlineRecord,
      source: 'fallback',
      lastCheckedLabel: formatClockTime(now),
      lastCheckedIso: now.toISOString(),
    };
  }

  try {
    const response = await fetchWithTimeout(`${API_BASE_URL}/api/sos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(normalizedPayload),
    });

    if (response.status === 400) {
      let details: string[] = [];
      try {
        const errBody = (await response.json()) as {
          details?: string[];
          error?: string;
        };
        if (Array.isArray(errBody.details)) {
          details = errBody.details;
        }
      } catch {
        // Ignore parse error on error response.
      }
      throw new SosValidationError(
        details[0] ?? 'Invalid SOS request details.',
        details
      );
    }

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as SosDispatchResponse;
    const now = new Date();
    return {
      data,
      source: 'live',
      lastCheckedLabel: formatClockTime(now),
      lastCheckedIso: now.toISOString(),
    };
  } catch (error) {
    if (error instanceof SosValidationError) {
      throw error;
    }
    const now = new Date();
    const offlineRecord = buildOfflineSosResponse(normalizedPayload);
    await saveQueuedSosDispatch(offlineRecord);
    return {
      data: offlineRecord,
      source: 'fallback',
      lastCheckedLabel: formatClockTime(now),
      lastCheckedIso: now.toISOString(),
    };
  }
}

export async function submitSos(
  payload: SosDispatchRequest,
  offlineMode: boolean
): Promise<ApiResult<SosDispatchResponse>> {
  return submitSosDispatch(payload, offlineMode);
}

