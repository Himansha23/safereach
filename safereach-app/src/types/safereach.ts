export type Language = 'si' | 'ta' | 'en';

export type AreaId = 'gampola' | 'colombo' | 'ratnapura';

export interface LocalizedText {
  en: string;
  si: string;
  ta: string;
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export type LatLngTuple = [number, number];

export type SeverityLevel = 1 | 2 | 3;

export type SeverityCode = 'RED' | 'AMBER' | 'SAFE';

export type DualCodeSymbol = '▲' | '◆' | '●';

export interface SeverityMeta {
  level: SeverityLevel;
  severityCode: SeverityCode;
  dualCodeSymbol: DualCodeSymbol;
  severityLabel: LocalizedText;
}

export type AlertHazardType = 'flood' | 'landslide' | 'road' | 'weather';

export interface AlertItem extends SeverityMeta {
  id: string;
  area: AreaId;
  hazardType: AlertHazardType;
  verified: boolean;
  issuerBadge: string;
  issuer: LocalizedText;
  updatedAt: string;
  updatedAtLabel: LocalizedText;
  title: LocalizedText;
  bulletin: LocalizedText;
  smsPreview: LocalizedText;
  recommendedAction: LocalizedText;
}

export interface AreaSummary {
  id: AreaId;
  name: LocalizedText;
  district: LocalizedText;
  riverBasin: LocalizedText;
  center: Coordinates;
  defaultZoom: number;
  highestAlertLevel: SeverityLevel;
  statusBadge: LocalizedText;
  alertCount: number;
  shelterCount: number;
}

export interface GeoJsonPolygonFeature {
  type: 'Feature';
  properties: {
    id: string;
    hazardType: 'flood' | 'landslide';
    level: SeverityLevel;
    severityCode: SeverityCode;
  };
  geometry: {
    type: 'Polygon';
    coordinates: [number, number][][];
  };
}

export interface HazardZone extends SeverityMeta {
  id: string;
  hazardType: 'flood' | 'landslide';
  name: LocalizedText;
  description: LocalizedText;
  waterDepthLabel: LocalizedText;
  coordinates: LatLngTuple[];
  geojson: GeoJsonPolygonFeature;
}

export interface BlockedRoad extends SeverityMeta {
  id: string;
  roadName: LocalizedText;
  statusLabel: LocalizedText;
  reason: LocalizedText;
  detourHint: LocalizedText;
  coords: Coordinates;
  polyline: LatLngTuple[];
}

export interface GnDivision extends SeverityMeta {
  id: string;
  gnCode: string;
  name: LocalizedText;
  statusNote: LocalizedText;
}

export type FacilityKey =
  | 'water'
  | 'medical'
  | 'wheelchair'
  | 'power'
  | 'sanitation'
  | 'food';

export interface ShelterFacility {
  key: FacilityKey;
  label: LocalizedText;
}

export type ShelterStatus = 'OPEN' | 'LIMITED';

export interface Shelter {
  id: string;
  area: AreaId;
  name: LocalizedText;
  address: LocalizedText;
  status: ShelterStatus;
  dualCodeSymbol: DualCodeSymbol;
  statusLabel: LocalizedText;
  coords: Coordinates;
  distanceKm: number;
  distanceLabel: LocalizedText;
  elevationMeters: number;
  elevationLabel: LocalizedText;
  capacityTotal: number;
  capacityOccupied: number;
  capacityPct: number;
  freeSpaces: number;
  walkMinutes: number;
  driveMinutes: number;
  contactPhone: string;
  verifiedBy: LocalizedText;
  facilities: ShelterFacility[];
}

export interface RouteWarningBanner extends SeverityMeta {
  title: LocalizedText;
  message: LocalizedText;
}

export interface RouteStep {
  stepNumber: number;
  instruction: LocalizedText;
}

export interface BlockedMarker {
  coords: Coordinates;
  label: LocalizedText;
}

export interface RouteEntry {
  shelterId: string;
  area: AreaId;
  shelterName: LocalizedText;
  shelterCoords: Coordinates;
  originCoords: Coordinates;
  warningBanner: RouteWarningBanner;
  blockedRoutePolyline: LatLngTuple[];
  blockedMarker: BlockedMarker;
  safeRoutePolyline: LatLngTuple[];
  estimatedWalkMinutes: number;
  estimatedDriveMinutes: number;
  distanceKm: number;
  travelTimeLabel: LocalizedText;
  osmDirectionsUrl: string;
  steps: RouteStep[];
}

export interface SafetyActionStep {
  id: string;
  stepNumber: number;
  icon: string;
  title: LocalizedText;
  detail: LocalizedText;
}

export interface GoBagItem {
  id: string;
  itemNumber: number;
  icon: string;
  essential: boolean;
  title: LocalizedText;
  detail: LocalizedText;
}

export interface EmergencyContact {
  id: string;
  number: string;
  name: LocalizedText;
  role: LocalizedText;
}

export interface HealthResponse {
  status: string;
  lastSynced: string;
  source: string;
  supportedAreas: AreaId[];
  uptimeSeconds: number;
}

export interface AreasResponse {
  lastSynced: string;
  areas: AreaSummary[];
}

export interface AlertsResponse {
  area: AreaId;
  areaName: LocalizedText;
  district: LocalizedText;
  highestLevel: SeverityLevel;
  lastSynced: string;
  alerts: AlertItem[];
}

export interface AffectedAreasResponse {
  area: AreaId;
  areaName: LocalizedText;
  center: Coordinates;
  defaultZoom: number;
  lastSynced: string;
  hazardZones: HazardZone[];
  blockedRoads: BlockedRoad[];
  gnDivisions: GnDivision[];
}

export interface SheltersResponse {
  area: AreaId;
  areaName: LocalizedText;
  center: Coordinates;
  lastSynced: string;
  shelters: Shelter[];
}

export interface RouteResponse extends RouteEntry {
  areaName: LocalizedText;
  availableShelterIds: string[];
  lastSynced: string;
}

export interface SafetyResponse {
  lastSynced: string;
  source: string;
  immediateActions: {
    flood: SafetyActionStep[];
    landslide: SafetyActionStep[];
  };
  goBagChecklist: GoBagItem[];
  emergencyContacts: EmergencyContact[];
}

export interface SosDispatchRequest {
  area: AreaId;
  peopleCount: number;
  urgentNeeds: string[];
  phone?: string;
  coords: Coordinates;
  notes?: string | null;
}

export interface SosDispatchSummary {
  area: AreaId;
  areaName: LocalizedText;
  peopleCount: number;
  urgentNeeds: string[];
  phone?: string;
  coords: Coordinates;
  notes: string | null;
  smsFallbackText: LocalizedText;
}

export interface SosDispatchResponse {
  ticketId: string;
  status: 'Dispatched' | 'QueuedOffline';
  statusLabel: LocalizedText;
  timestamp: string;
  summary: SosDispatchSummary;
}

export interface SosListResponse {
  count: number;
  dispatches: SosDispatchResponse[];
}

export type DataSource = 'live' | 'cache' | 'fallback';

export interface ApiResult<T> {
  data: T;
  source: DataSource;
  lastCheckedLabel: string;
  lastCheckedIso: string;
}

