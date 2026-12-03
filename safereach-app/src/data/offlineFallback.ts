import type {
  AffectedAreasResponse,
  AlertsResponse,
  AreaId,
  AreasResponse,
  AreaSummary,
  BlockedRoad,
  Coordinates,
  EmergencyContact,
  FacilityKey,
  GeoJsonPolygonFeature,
  GnDivision,
  GoBagItem,
  HazardZone,
  LatLngTuple,
  LocalizedText,
  RouteEntry,
  RouteResponse,
  RouteStep,
  RouteWarningBanner,
  SafetyActionStep,
  SafetyResponse,
  SeverityLevel,
  SeverityMeta,
  Shelter,
  ShelterFacility,
  SheltersResponse,
  ShelterStatus,
  SosDispatchRequest,
  SosDispatchResponse,
} from '@/types/safereach';

export const OFFLINE_FALLBACK_SYNCED_ISO = '2026-11-30T10:20:00+05:30';
export const OFFLINE_FALLBACK_TIME_LABEL = '10:20 AM';

export const SUPPORTED_AREAS: AreaId[] = ['gampola', 'colombo', 'ratnapura'];

const SEVERITY_META: Record<SeverityLevel, SeverityMeta> = {
  3: {
    level: 3,
    severityCode: 'RED',
    dualCodeSymbol: '▲',
    severityLabel: {
      en: 'HIGH RISK',
      si: 'ඉහළ අවදානම',
      ta: 'அதிக ஆபத்து',
    },
  },
  2: {
    level: 2,
    severityCode: 'AMBER',
    dualCodeSymbol: '◆',
    severityLabel: {
      en: 'MODERATE',
      si: 'මධ්යම අවදානම',
      ta: 'நடுத்தர ஆபத்து',
    },
  },
  1: {
    level: 1,
    severityCode: 'SAFE',
    dualCodeSymbol: '●',
    severityLabel: {
      en: 'LOW RISK',
      si: 'අඩු අවදානම',
      ta: 'குறைந்த ஆபத்து',
    },
  },
};

const SHELTER_STATUS_META: Record<
  ShelterStatus,
  { status: ShelterStatus; dualCodeSymbol: '●' | '◆'; statusLabel: LocalizedText }
> = {
  OPEN: {
    status: 'OPEN',
    dualCodeSymbol: '●',
    statusLabel: {
      en: 'SAFE / OPEN',
      si: 'ආරක්ෂිතයි / විවෘතයි',
      ta: 'பாதுகாப்பானது / திறந்துள்ளது',
    },
  },
  LIMITED: {
    status: 'LIMITED',
    dualCodeSymbol: '◆',
    statusLabel: {
      en: 'LIMITED SPACE',
      si: 'ඉඩකඩ සීමිතයි',
      ta: 'குறைந்த இடமே உள்ளது',
    },
  },
};

const FACILITY_CATALOG: Record<FacilityKey, ShelterFacility> = {
  water: {
    key: 'water',
    label: {
      en: 'Clean Drinking Water',
      si: 'පිරිසිදු පානීය ජලය',
      ta: 'சுத்தமான குடிநீர்',
    },
  },
  medical: {
    key: 'medical',
    label: {
      en: 'First Aid & Nurse',
      si: 'ප්‍රථමාධාර සහ හෙද සේවය',
      ta: 'முதலுதவி மற்றும் தாதியர் சேவை',
    },
  },
  wheelchair: {
    key: 'wheelchair',
    label: {
      en: 'Wheelchair Access',
      si: 'රෝද පුටු ප්‍රවේශය',
      ta: 'சக்கர நாற்காலி வசதி',
    },
  },
  power: {
    key: 'power',
    label: {
      en: 'Generator Power',
      si: 'විදුලි ජනක යන්ත්‍ර බලය',
      ta: 'மின் பிறப்பாக்கி வசதி',
    },
  },
  sanitation: {
    key: 'sanitation',
    label: {
      en: 'Toilets & Washrooms',
      si: 'වැසිකිළි සහ සේදුම් පහසුකම්',
      ta: 'கழிப்பறை மற்றும் குளியலறை',
    },
  },
  food: {
    key: 'food',
    label: {
      en: 'Hot Meals & Rations',
      si: 'උණුසුම් ආහාර සහ වියළි සලාක',
      ta: 'சூடான உணவு மற்றும் உலர் உணவு',
    },
  },
};

function toGeoJsonPolygon(
  id: string,
  hazardType: 'flood' | 'landslide',
  level: SeverityLevel,
  severityCode: 'RED' | 'AMBER' | 'SAFE',
  latLngRing: LatLngTuple[]
): GeoJsonPolygonFeature {
  const lngLatRing: [number, number][] = latLngRing.map(([lat, lng]) => [lng, lat]);
  const first = lngLatRing[0];
  const last = lngLatRing[lngLatRing.length - 1];
  if (first[0] !== last[0] || first[1] !== last[1]) {
    lngLatRing.push([first[0], first[1]]);
  }
  return {
    type: 'Feature',
    properties: { id, hazardType, level, severityCode },
    geometry: {
      type: 'Polygon',
      coordinates: [lngLatRing],
    },
  };
}

function makeOsmDirectionsUrl(origin: Coordinates, destination: Coordinates): string {
  return `https://www.openstreetmap.org/directions?from=${origin.lat},${origin.lng}&to=${destination.lat},${destination.lng}`;
}

function buildPolygonZone(params: {
  id: string;
  hazardType: 'flood' | 'landslide';
  level: SeverityLevel;
  name: LocalizedText;
  description: LocalizedText;
  waterDepthLabel: LocalizedText;
  coordinates: LatLngTuple[];
}): HazardZone {
  const meta = SEVERITY_META[params.level];
  return {
    id: params.id,
    hazardType: params.hazardType,
    level: meta.level,
    severityCode: meta.severityCode,
    dualCodeSymbol: meta.dualCodeSymbol,
    severityLabel: meta.severityLabel,
    name: params.name,
    description: params.description,
    waterDepthLabel: params.waterDepthLabel,
    coordinates: params.coordinates,
    geojson: toGeoJsonPolygon(
      params.id,
      params.hazardType,
      meta.level,
      meta.severityCode,
      params.coordinates
    ),
  };
}

function buildShelter(params: {
  id: string;
  area: AreaId;
  name: LocalizedText;
  address: LocalizedText;
  status: ShelterStatus;
  coords: Coordinates;
  distanceKm: number;
  elevationMeters: number;
  capacityTotal: number;
  capacityOccupied: number;
  walkMinutes: number;
  driveMinutes: number;
  contactPhone: string;
  verifiedBy: LocalizedText;
  facilityKeys: FacilityKey[];
}): Shelter {
  const statusMeta = SHELTER_STATUS_META[params.status];
  const capacityPct = Math.round((params.capacityOccupied / params.capacityTotal) * 100);
  const freeSpaces = Math.max(0, params.capacityTotal - params.capacityOccupied);
  return {
    id: params.id,
    area: params.area,
    name: params.name,
    address: params.address,
    status: statusMeta.status,
    dualCodeSymbol: statusMeta.dualCodeSymbol,
    statusLabel: statusMeta.statusLabel,
    coords: params.coords,
    distanceKm: params.distanceKm,
    distanceLabel: {
      en: `${params.distanceKm} km away`,
      si: `කි.මී. ${params.distanceKm} දුරින්`,
      ta: `${params.distanceKm} கி.மீ தூரத்தில்`,
    },
    elevationMeters: params.elevationMeters,
    elevationLabel: {
      en: `${params.elevationMeters} m above sea level (Safe High Ground)`,
      si: `මුහුදු මට්ටමෙන් මීටර් ${params.elevationMeters} (ආරක්ෂිත උස් බිම)`,
      ta: `கடல் மட்டத்திலிருந்து ${params.elevationMeters} மீ (பாதுகாப்பான உயர்ந்த இடம்)`,
    },
    capacityTotal: params.capacityTotal,
    capacityOccupied: params.capacityOccupied,
    capacityPct,
    freeSpaces,
    walkMinutes: params.walkMinutes,
    driveMinutes: params.driveMinutes,
    contactPhone: params.contactPhone,
    verifiedBy: params.verifiedBy,
    facilities: params.facilityKeys.map((key) => FACILITY_CATALOG[key]),
  };
}

function buildRouteEntry(params: {
  shelter: Shelter;
  origin: Coordinates;
  warningBanner: RouteWarningBanner;
  blockedRoutePolyline: LatLngTuple[];
  blockedMarker: { coords: Coordinates; label: LocalizedText };
  safeRoutePolyline: LatLngTuple[];
  steps: RouteStep[];
}): RouteEntry {
  return {
    shelterId: params.shelter.id,
    area: params.shelter.area,
    shelterName: params.shelter.name,
    shelterCoords: params.shelter.coords,
    originCoords: params.origin,
    warningBanner: params.warningBanner,
    blockedRoutePolyline: params.blockedRoutePolyline,
    blockedMarker: params.blockedMarker,
    safeRoutePolyline: params.safeRoutePolyline,
    estimatedWalkMinutes: params.shelter.walkMinutes,
    estimatedDriveMinutes: params.shelter.driveMinutes,
    distanceKm: params.shelter.distanceKm,
    travelTimeLabel: {
      en: `${params.shelter.walkMinutes} min walk • ${params.shelter.driveMinutes} min drive (${params.shelter.distanceKm} km safe detour)`,
      si: `පයින් විනාඩි ${params.shelter.walkMinutes} • වාහනයෙන් විනාඩි ${params.shelter.driveMinutes} (කි.මී. ${params.shelter.distanceKm} ආරක්ෂිත විකල්ප මග)`,
      ta: `நடை ${params.shelter.walkMinutes} நிமிடம் • வாகனம் ${params.shelter.driveMinutes} நிமிடம் (${params.shelter.distanceKm} கி.மீ மாற்று வழி)`,
    },
    osmDirectionsUrl: makeOsmDirectionsUrl(params.origin, params.shelter.coords),
    steps: params.steps,
  };
}

const gampolaShelters: Shelter[] = [
  buildShelter({
    id: 'gampola-zahira',
    area: 'gampola',
    name: {
      en: 'Gampola Zahira College Hall',
      si: 'ගම්පොළ සහිරා විද්‍යාල ශාලාව',
      ta: 'கம்பளை சஹிரா கல்லூரி மண்டபம்',
    },
    address: {
      en: 'Nawalapitiya Road, Gampola Town',
      si: 'නාවලපිටිය පාර, ගම්පොළ නගරය',
      ta: 'நாவலப்பிட்டி வீதி, கம்பளை நகரம்',
    },
    status: 'OPEN',
    coords: { lat: 7.1636, lng: 80.5762 },
    distanceKm: 1.4,
    elevationMeters: 515,
    capacityTotal: 300,
    capacityOccupied: 132,
    walkMinutes: 18,
    driveMinutes: 6,
    contactPhone: '081-235-2410',
    verifiedBy: {
      en: 'Verified by DMC Kandy',
      si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය (මහනුවර) මගින් තහවුරු කළා',
      ta: 'கண்டி இடர் முகாமைத்துவ நிலையத்தால் உறுதி செய்யப்பட்டது',
    },
    facilityKeys: ['water', 'medical', 'wheelchair', 'power', 'sanitation', 'food'],
  }),
  buildShelter({
    id: 'gampola-wickramabahu',
    area: 'gampola',
    name: {
      en: 'Wickramabahu Central College',
      si: 'වික්‍රමබාහු මධ්‍ය මහා විද්‍යාලය',
      ta: 'விக்ரமபாகு மத்திய கல்லூரி',
    },
    address: {
      en: 'Kandy–Gampola High Road, Udapalatha',
      si: 'මහනුවර–ගම්පොළ උස් මාර්ගය, උඩපළාත',
      ta: 'கண்டி–கம்பளை உயர் வீதி, உடபலாத்த',
    },
    status: 'OPEN',
    coords: { lat: 7.1668, lng: 80.5712 },
    distanceKm: 1.9,
    elevationMeters: 528,
    capacityTotal: 400,
    capacityOccupied: 220,
    walkMinutes: 24,
    driveMinutes: 8,
    contactPhone: '081-235-2188',
    verifiedBy: {
      en: 'Verified by DMC Kandy',
      si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය (මහනුවර) මගින් තහවුරු කළා',
      ta: 'கண்டி இடர் முகாமைத்துவ நிலையத்தால் உறுதி செய்யப்பட்டது',
    },
    facilityKeys: ['water', 'medical', 'power', 'sanitation', 'food'],
  }),
  buildShelter({
    id: 'gampola-jinaraja',
    area: 'gampola',
    name: {
      en: 'Jinaraja Balika Vidyalaya Hall',
      si: 'ජිනරාජ බාලිකා විද්‍යාල ශාලාව',
      ta: 'ஜினராஜ மகளிர் வித்தியாலய மண்டபம்',
    },
    address: {
      en: 'Station Hill Road, Gampola',
      si: 'දුම්රිය ස්ථාන කන්ද පාර, ගම්පොළ',
      ta: 'புகையிரத நிலைய மலை வீதி, கம்பளை',
    },
    status: 'LIMITED',
    coords: { lat: 7.1682, lng: 80.5785 },
    distanceKm: 2.3,
    elevationMeters: 534,
    capacityTotal: 200,
    capacityOccupied: 174,
    walkMinutes: 28,
    driveMinutes: 10,
    contactPhone: '081-235-2305',
    verifiedBy: {
      en: 'Verified by Udapalatha Divisional Secretariat',
      si: 'උඩපළාත ප්‍රාදේශීය ලේකම් කාර්යාලය මගින් තහවුරු කළා',
      ta: 'உடபலாத்த பிரதேச செயலகத்தால் உறுதி செய்யப்பட்டது',
    },
    facilityKeys: ['water', 'wheelchair', 'sanitation'],
  }),
];

const colomboShelters: Shelter[] = [
  buildShelter({
    id: 'colombo-kaduwela-hall',
    area: 'colombo',
    name: {
      en: 'Kaduwela Community Hall',
      si: 'කඩුවෙල ප්‍රජා ශාලාව',
      ta: 'கடுவலை சமூக மண்டபம்',
    },
    address: {
      en: 'New Kandy Road, Kaduwela Town',
      si: 'නව නුවර පාර, කඩුවෙල නගරය',
      ta: 'புதிய கண்டி வீதி, கடுவலை நகரம்',
    },
    status: 'OPEN',
    coords: { lat: 6.9312, lng: 79.9838 },
    distanceKm: 1.1,
    elevationMeters: 26,
    capacityTotal: 350,
    capacityOccupied: 168,
    walkMinutes: 14,
    driveMinutes: 5,
    contactPhone: '011-257-1211',
    verifiedBy: {
      en: 'Verified by DMC Colombo',
      si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය (කොළඹ) මගින් තහවුරු කළා',
      ta: 'கொழும்பு இடர் முகாமைத்துவ நிலையத்தால் உறுதி செய்யப்பட்டது',
    },
    facilityKeys: ['water', 'medical', 'wheelchair', 'power', 'sanitation', 'food'],
  }),
  buildShelter({
    id: 'colombo-central-school',
    area: 'colombo',
    name: {
      en: 'Kaduwela Central School',
      si: 'කඩුවෙල මධ්‍ය විද්‍යාලය',
      ta: 'கடுவலை மத்திய பாடசாலை',
    },
    address: {
      en: 'Kothalawala High Ground Road, Kaduwela',
      si: 'කොතලාවල උස් බිම් පාර, කඩුවෙල',
      ta: 'கொத்தலாவல உயர்ந்த நில வீதி, கடுவலை',
    },
    status: 'OPEN',
    coords: { lat: 6.9285, lng: 79.9788 },
    distanceKm: 1.7,
    elevationMeters: 31,
    capacityTotal: 420,
    capacityOccupied: 210,
    walkMinutes: 21,
    driveMinutes: 7,
    contactPhone: '011-257-1490',
    verifiedBy: {
      en: 'Verified by DMC Colombo',
      si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය (කොළඹ) මගින් තහවුරු කළා',
      ta: 'கொழும்பு இடர் முகாமைத்துவ நிலையத்தால் உறுதி செய்யப்பட்டது',
    },
    facilityKeys: ['water', 'medical', 'power', 'sanitation', 'food'],
  }),
  buildShelter({
    id: 'colombo-bomiriya-central',
    area: 'colombo',
    name: {
      en: 'Bomiriya Central College',
      si: 'බෝමිරිය මධ්‍ය මහා විද්‍යාලය',
      ta: 'போமிரிய மத்திய கல்லூரி',
    },
    address: {
      en: 'Bomiriya Upper Road, Kaduwela',
      si: 'බෝමිරිය ඉහළ පාර, කඩුවෙල',
      ta: 'போமிரிய மேல் வீதி, கடுவலை',
    },
    status: 'LIMITED',
    coords: { lat: 6.9248, lng: 79.9962 },
    distanceKm: 2.5,
    elevationMeters: 34,
    capacityTotal: 260,
    capacityOccupied: 218,
    walkMinutes: 30,
    driveMinutes: 10,
    contactPhone: '011-257-9045',
    verifiedBy: {
      en: 'Verified by Kaduwela Municipal Council',
      si: 'කඩුවෙල මහ නගර සභාව මගින් තහවුරු කළා',
      ta: 'கடுவலை மாநகர சபையால் உறுதி செய்யப்பட்டது',
    },
    facilityKeys: ['water', 'wheelchair', 'sanitation'],
  }),
];

const ratnapuraShelters: Shelter[] = [
  buildShelter({
    id: 'ratnapura-public-hall',
    area: 'ratnapura',
    name: {
      en: 'Ratnapura Public Hall',
      si: 'රත්නපුර මහජන ශාලාව',
      ta: 'இரத்தினபுரி பொது மண்டபம்',
    },
    address: {
      en: 'Temple Road, Ratnapura New Town',
      si: 'පන්සල පාර, රත්නපුර නව නගරය',
      ta: 'கோவில் வீதி, இரத்தினபுரி புதிய நகரம்',
    },
    status: 'OPEN',
    coords: { lat: 6.6868, lng: 80.3978 },
    distanceKm: 1.3,
    elevationMeters: 48,
    capacityTotal: 320,
    capacityOccupied: 154,
    walkMinutes: 16,
    driveMinutes: 6,
    contactPhone: '045-222-2117',
    verifiedBy: {
      en: 'Verified by DMC Ratnapura',
      si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය (රත්නපුර) මගින් තහවුරු කළා',
      ta: 'இரத்தினபுரி இடர் முகாமைத்துவ நிலையத்தால் உறுதி செய்யப்பட்டது',
    },
    facilityKeys: ['water', 'medical', 'wheelchair', 'power', 'sanitation', 'food'],
  }),
  buildShelter({
    id: 'ratnapura-st-aloysius',
    area: 'ratnapura',
    name: {
      en: 'St. Aloysius School',
      si: 'ශාන්ත ඇලෝසියස් විද්‍යාලය',
      ta: 'புனித அலோசியஸ் பாடசாலை',
    },
    address: {
      en: 'Upper Hill Lane, Ratnapura',
      si: 'ඉහළ කඳු පටුමග, රත්නපුර',
      ta: 'மேல் மலை ஒழுங்கை, இரத்தினபுரி',
    },
    status: 'OPEN',
    coords: { lat: 6.6904, lng: 80.4018 },
    distanceKm: 2.0,
    elevationMeters: 62,
    capacityTotal: 380,
    capacityOccupied: 190,
    walkMinutes: 25,
    driveMinutes: 9,
    contactPhone: '045-222-2340',
    verifiedBy: {
      en: 'Verified by DMC & NBRO Ratnapura',
      si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය සහ NBRO (රත්නපුර) තහවුරු කළා',
      ta: 'இரத்தினபுரி DMC மற்றும் NBRO ஆல் உறுதி செய்யப்பட்டது',
    },
    facilityKeys: ['water', 'medical', 'power', 'sanitation', 'food'],
  }),
  buildShelter({
    id: 'ratnapura-ferguson',
    area: 'ratnapura',
    name: {
      en: 'Ferguson High School Hall',
      si: 'ෆර්ගියුසන් උසස් බාලිකා ශාලාව',
      ta: 'பெர்குசன் உயர் மகளிர் பாடசாலை மண்டபம்',
    },
    address: {
      en: 'Kospelawinna High Road, Ratnapura',
      si: 'කොස්පැලවින්න උස් පාර, රත්නපුර',
      ta: 'கொஸ்பெலவின்ன உயர் வீதி, இரத்தினபுரி',
    },
    status: 'LIMITED',
    coords: { lat: 6.6889, lng: 80.3942 },
    distanceKm: 1.8,
    elevationMeters: 56,
    capacityTotal: 220,
    capacityOccupied: 185,
    walkMinutes: 22,
    driveMinutes: 8,
    contactPhone: '045-222-2589',
    verifiedBy: {
      en: 'Verified by Ratnapura Municipal Council',
      si: 'රත්නපුර මහ නගර සභාව මගින් තහවුරු කළා',
      ta: 'இரத்தினபுரி மாநகர சபையால் உறுதி செய்யப்பட்டது',
    },
    facilityKeys: ['water', 'wheelchair', 'sanitation'],
  }),
];

const gampolaOrigin: Coordinates = { lat: 7.1722, lng: 80.5745 };
const gampolaWarningBanner: RouteWarningBanner = {
  ...SEVERITY_META[3],
  title: {
    en: 'A5 Road & Ethgala Bridge CLOSED',
    si: 'A5 මාර්ගය සහ ඇත්ගාල පාලම වසා ඇත',
    ta: 'A5 வீதி மற்றும் எத்கல பாலம் மூடப்பட்டுள்ளது',
  },
  message: {
    en: 'Do not cross Ethgala Bridge. Use Nawalapitiya Bypass high ground route.',
    si: 'ඇත්ගාල පාලම හරහා ගමන් නොකරන්න. නාවලපිටිය විකල්ප උස් මාර්ගය භාවිතා කරන්න.',
    ta: 'எத்கல பாலத்தை கடக்க வேண்டாம். நாவலப்பிட்டி மாற்று உயர் வழியை பயன்படுத்தவும்.',
  },
};
const gampolaBlockedPolyline: LatLngTuple[] = [
  [7.1746, 80.5734],
  [7.1735, 80.5738],
  [7.1714, 80.5749],
  [7.1684, 80.5758],
];
const gampolaBlockedMarker = {
  coords: { lat: 7.1735, lng: 80.5738 },
  label: {
    en: 'Ethgala Bridge Submerged (Road Closed)',
    si: 'ඇත්ගාල පාලම ජලයෙන් යටවී ඇත (මාර්ගය වසා ඇත)',
    ta: 'எத்கல பாலம் நீரில் மூழ்கியுள்ளது (வீதி மூடல்)',
  },
};

const colomboOrigin: Coordinates = { lat: 6.9358, lng: 79.9852 };
const colomboWarningBanner: RouteWarningBanner = {
  ...SEVERITY_META[3],
  title: {
    en: 'Low-Level Road (AB10) Submerged',
    si: 'ලෝ-ලෙවල් මාර්ගය (AB10) ජලයෙන් යටවී ඇත',
    ta: 'லோ-லெவல் வீதி (AB10) வெள்ளத்தில் மூழ்கியுள்ளது',
  },
  message: {
    en: 'Kelani river water covers AB10. Detour south via Kothalawala–New Kandy Road.',
    si: 'කැලණි ගඟ පිටාර ගැලීමෙන් AB10 මාර්ගය යටවී ඇත. කොතලාවල–නව නුවර පාරෙන් ගමන් කරන්න.',
    ta: 'களனி ஆற்று நீர் AB10 வீதியை மூடியுள்ளது. கொத்தலாவல–புதிய கண்டி வீதியால் செல்லவும்.',
  },
};
const colomboBlockedPolyline: LatLngTuple[] = [
  [6.9382, 79.9788],
  [6.9369, 79.9834],
  [6.9364, 79.9885],
  [6.9359, 79.9942],
];
const colomboBlockedMarker = {
  coords: { lat: 6.9369, lng: 79.9834 },
  label: {
    en: 'AB10 Kaduwela Stretch Submerged (Closed)',
    si: 'AB10 කඩුවෙල කොටස යටවී ඇත (වසා ඇත)',
    ta: 'AB10 கடுவலை பகுதி மூழ்கியுள்ளது (மூடல்)',
  },
};

const ratnapuraOrigin: Coordinates = { lat: 6.6826, lng: 80.399 };
const ratnapuraWarningBanner: RouteWarningBanner = {
  ...SEVERITY_META[3],
  title: {
    en: 'Main Bridge (A4) CLOSED Due to Flood',
    si: 'ප්‍රධාන පාලම (A4) ගංවතුර නිසා වසා ඇත',
    ta: 'பிரதான பாலம் (A4) வெள்ளம் காரணமாக மூடப்பட்டுள்ளது',
  },
  message: {
    en: 'Avoid Kalu Ganga Main Bridge. Take elevated Temple Road detour to New Town.',
    si: 'කළු ගඟ ප්‍රධාන පාලමෙන් වළකින්න. උස් පන්සල පාර හරහා නව නගරයට යන්න.',
    ta: 'களு கங்கை பிரதான பாலத்தை தவிர்க்கவும். உயர்ந்த கோவில் வீதி வழியாக புதிய நகரம் செல்லவும்.',
  },
};
const ratnapuraBlockedPolyline: LatLngTuple[] = [
  [6.6788, 80.3974],
  [6.6805, 80.3982],
  [6.6822, 80.3989],
];
const ratnapuraBlockedMarker = {
  coords: { lat: 6.6805, lng: 80.3982 },
  label: {
    en: 'Main Bridge (A4 Kalu Ganga) Closed',
    si: 'ප්‍රධාන පාලම (A4 කළු ගඟ) වසා ඇත',
    ta: 'பிரதான பாலம் (A4 களு கங்கை) மூடல்',
  },
};

interface AreaFullRecord {
  id: AreaId;
  name: LocalizedText;
  district: LocalizedText;
  riverBasin: LocalizedText;
  center: Coordinates;
  defaultZoom: number;
  highestAlertLevel: SeverityLevel;
  statusBadge: LocalizedText;
  alerts: AlertsResponse['alerts'];
  hazardZones: HazardZone[];
  blockedRoads: BlockedRoad[];
  gnDivisions: GnDivision[];
  shelters: Shelter[];
  routes: Record<string, RouteEntry>;
}

export const OFFLINE_AREAS_DATA: Record<AreaId, AreaFullRecord> = {
  gampola: {
    id: 'gampola',
    name: {
      en: 'Gampola',
      si: 'ගම්පොළ',
      ta: 'கம்பளை',
    },
    district: {
      en: 'Kandy District',
      si: 'මහනුවර දිස්ත්‍රික්කය',
      ta: 'கண்டி மாவட்டம்',
    },
    riverBasin: {
      en: 'Mahaweli River Basin',
      si: 'මහවැලි ගංගා ද්‍රෝණිය',
      ta: 'மகாவலி நதிப் படுகை',
    },
    center: { lat: 7.1643, lng: 80.5769 },
    defaultZoom: 14,
    highestAlertLevel: 3,
    statusBadge: SEVERITY_META[3].severityLabel,
    alerts: [
      {
        id: 'gmp-alert-1',
        area: 'gampola',
        hazardType: 'flood',
        ...SEVERITY_META[3],
        verified: true,
        issuerBadge: 'DMC & Irrigation Dept',
        issuer: {
          en: 'Disaster Management Centre (DMC) & Irrigation Dept',
          si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය සහ වාරිමාර්ග දෙපාර්තමේන්තුව',
          ta: 'இடர் முகாமைத்துவ நிலையம் மற்றும் நீர்ப்பாசன திணைக்களம்',
        },
        updatedAt: '2026-11-30T08:45:00+05:30',
        updatedAtLabel: {
          en: 'Updated 08:45 AM today',
          si: 'අද පෙ.ව. 08:45 ට යාවත්කාලීන කළා',
          ta: 'இன்று காலை 08:45 இற்கு புதுப்பிக்கப்பட்டது',
        },
        title: {
          en: 'Mahaweli River Flood Evacuation Warning',
          si: 'මහවැලි ගඟ පිටාර ගැලීමේ ඉවත්වීමේ අනතුරු ඇඟවීම',
          ta: 'மகாவலி ஆறு வெள்ள வெளியேற்ற எச்சரிக்கை',
        },
        bulletin: {
          en: 'Mahaweli water level at Peradeniya–Gampola gauge exceeded 5.4 m. Low-lying homes in Kahatapitiya and Ethgala must evacuate immediately to designated high-ground shelters.',
          si: 'පේරාදෙණිය–ගම්පොළ මිනුම් මධ්‍යස්ථානයේ මහවැලි ජල මට්ටම මීටර් 5.4 ඉක්මවා ඇත. කහටපිටිය සහ ඇත්ගාල පහත් බිම්වල පදිංචිකරුවන් වහාම උස් ආරක්ෂිත මධ්‍යස්ථාන වෙත යන්න.',
          ta: 'பேராதனை–கம்பளை அளவீட்டில் மகாவலி நீர்மட்டம் 5.4 மீட்டரைத் தாண்டியுள்ளது. கஹடபிட்டிய மற்றும் எத்கல தாழ்நில மக்கள் உடனடியாக உயர்ந்த பாதுகாப்பு முகாம்களுக்கு செல்லவும்.',
        },
        smsPreview: {
          en: 'DMC RED: Mahaweli flooding in Gampola (Kahatapitiya/Ethgala). A5 closed. Move to Zahira College shelter via Nawalapitiya Bypass.',
          si: 'DMC රතු: ගම්පොළ මහවැලි ගංවතුර. A5 වසා ඇත. නාවලපිටිය විකල්ප මගෙන් සහිරා විද්‍යාල ශාලාවට යන්න.',
          ta: 'DMC சிவப்பு: கம்பளை மகாவலி வெள்ளம். A5 மூடல். நாவலப்பிட்டி மாற்று வழியில் சஹிரா கல்லூரி முகாமிற்கு செல்லவும்.',
        },
        recommendedAction: {
          en: 'Leave flood zone before water cuts off roads. Switch off main electricity before departing.',
          si: 'මාර්ග ජලයෙන් යටවීමට පෙර පිටත් වන්න. පිටවීමට පෙර ප්‍රධාන විදුලි සැපයුම විසන්ධි කරන්න.',
          ta: 'வீதிகள் மூழ்குவதற்கு முன் வெளியேறவும். புறப்படும் முன் பிரதான மின்சாரத்தை நிறுத்தவும்.',
        },
      },
      {
        id: 'gmp-alert-2',
        area: 'gampola',
        hazardType: 'landslide',
        ...SEVERITY_META[2],
        verified: true,
        issuerBadge: 'NBRO',
        issuer: {
          en: 'National Building Research Organisation (NBRO)',
          si: 'ජාතික ගොඩනැගිලි පර්යේෂණ සංවිධානය (NBRO)',
          ta: 'தேசிய கட்டிட ஆராய்ச்சி நிறுவனம் (NBRO)',
        },
        updatedAt: '2026-11-30T08:15:00+05:30',
        updatedAtLabel: {
          en: 'Updated 08:15 AM today',
          si: 'අද පෙ.ව. 08:15 ට යාවත්කාලීන කළා',
          ta: 'இன்று காலை 08:15 இற்கு புதுப்பிக்கப்பட்டது',
        },
        title: {
          en: 'Landslide Alert for Udapalatha Slopes',
          si: 'උඩපළාත කඳු බෑවුම් සඳහා නායයෑම් අනතුරු ඇඟවීම',
          ta: 'உடபலாத்த மலைச்சரிவுகளுக்கான மண்சரிவு எச்சரிக்கை',
        },
        bulletin: {
          en: 'Cumulative rainfall exceeded 110 mm in 24 hours. Residents near steep cuts along Illawatura and Udapalatha hills must watch for cracks, muddy springs, or tilting trees.',
          si: 'පැය 24 තුළ වර්ෂාපතනය මි.මී. 110 ඉක්මවා ඇත. ඉල්ලවතුර සහ උඩපළාත බෑවුම් අසල පදිංචිකරුවන් ඉරිතැලීම්, මඩ වතුර උල්පත් හෝ ගස් ඇලවීම් ගැන විමසිලිමත් වන්න.',
          ta: '24 மணி நேரத்தில் 110 மி.மீ மழை பதிவாகியுள்ளது. இல்லவத்துர மற்றும் உடபலாத்த சரிவுகளில் விரிசல், சேற்று நீர் ஊற்று அல்லது மரம் சாய்தல் தென்பட்டால் உடனே வெளியேறவும்.',
        },
        smsPreview: {
          en: 'NBRO AMBER: Heavy rain in Udapalatha/Gampola slopes. Watch for cracks or muddy water; prepare Go-Bag to evacuate.',
          si: 'NBRO කහ: උඩපළාත කඳු බෑවුම්වල නායයෑම් අවදානම. ඉරිතැලීම් ගැන බලන්න; හදිසි බෑගය සූදානම් කරන්න.',
          ta: 'NBRO மஞ்சள்: உடபலாத்த சரிவுகளில் மண்சரிவு அபாயம். விரிசல்களை கவனிக்கவும்; அவசர பையை தயாராக வைக்கவும்.',
        },
        recommendedAction: {
          en: 'Keep Go-Bag near the door and be ready to move to Wickramabahu Central College.',
          si: 'හදිසි බෑගය දොර අසල තබා වික්‍රමබාහු විද්‍යාලය වෙත යාමට සූදානම්ව සිටින්න.',
          ta: 'அவசர பையை வாசலில் வைத்து விக்ரமபாகு கல்லூரிக்கு செல்ல தயாராக இருக்கவும்.',
        },
      },
      {
        id: 'gmp-alert-3',
        area: 'gampola',
        hazardType: 'road',
        ...SEVERITY_META[3],
        verified: true,
        issuerBadge: 'DMC & RDA',
        issuer: {
          en: 'DMC & Road Development Authority (RDA)',
          si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය සහ මාර්ග සංවර්ධන අධිකාරිය',
          ta: 'DMC மற்றும் வீதி அபிவிருத்தி அதிகாரசபை',
        },
        updatedAt: '2026-11-30T09:05:00+05:30',
        updatedAtLabel: {
          en: 'Updated 09:05 AM today',
          si: 'අද පෙ.ව. 09:05 ට යාවත්කාලීන කළා',
          ta: 'இன்று காலை 09:05 இற்கு புதுப்பிக்கப்பட்டது',
        },
        title: {
          en: 'Ethgala Bridge Flooded — A5 Highway Closed',
          si: 'ඇත්ගාල පාලම ජලයෙන් යටවී ඇත — A5 මහා මාර්ගය වසා ඇත',
          ta: 'எத்கல பாலம் வெள்ளத்தில் மூழ்கியது — A5 நெடுஞ்சாலை மூடல்',
        },
        bulletin: {
          en: 'Floodwater over Ethgala Bridge is 1.2 m deep with strong currents. A5 Peradeniya–Gampola road is closed to all traffic. Use the Nawalapitiya Bypass detour.',
          si: 'ඇත්ගාල පාලම මත මීටර් 1.2 ක් උසට වේගවත් ජල ප්‍රවාහයක් පවතී. පේරාදෙණිය–ගම්පොළ A5 මාර්ගය සියලු වාහන සඳහා වසා ඇත. නාවලපිටිය විකල්ප මග භාවිතා කරන්න.',
          ta: 'எத்கல பாலத்தில் 1.2 மீ ஆழத்திற்கு வெள்ளம் பாய்கிறது. பேராதனை–கம்பளை A5 வீதி மூடப்பட்டுள்ளது. நாவலப்பிட்டி மாற்று வழியை பயன்படுத்தவும்.',
        },
        smsPreview: {
          en: 'RDA RED: Ethgala Bridge flooded (1.2m). A5 Gampola road closed. Detour via Nawalapitiya Bypass.',
          si: 'RDA රතු: ඇත්ගාල පාලම යටවී A5 මාර්ගය වසා ඇත. නාවලපිටිය විකල්ප මාර්ගයෙන් යන්න.',
          ta: 'RDA சிவப்பு: எத்கல பாலம் மூழ்கியதால் A5 மூடல். நாவலப்பிட்டி மாற்று வழியில் செல்லவும்.',
        },
        recommendedAction: {
          en: 'Never walk or drive across flooded bridges. Follow Police detour signs.',
          si: 'ජලයෙන් යටවූ පාලම් මතින් ගමන් නොකරන්න. පොලිස් විකල්ප මාර්ග සංඥා අනුගමනය කරන්න.',
          ta: 'வெள்ளம் பாயும் பாலங்களை கடக்காதீர்கள். பொலிஸ் மாற்று வழி அறிவிப்புகளை பின்பற்றவும்.',
        },
      },
    ],
    hazardZones: [
      buildPolygonZone({
        id: 'gmp-zone-flood-1',
        hazardType: 'flood',
        level: 3,
        name: {
          en: 'Ethgala–Kahatapitiya Mahaweli Floodplain',
          si: 'ඇත්ගාල–කහටපිටිය මහවැලි ගංවතුර කලාපය',
          ta: 'எத்கல–கஹடபிட்டிய மகாவலி வெள்ளப் பகுதி',
        },
        description: {
          en: 'Active river overflow covering riverbank homes and A5 approach roads.',
          si: 'ගං ඉවුරේ නිවාස සහ A5 ප්‍රවේශ මාර්ග යට කරමින් ගඟ පිටාර ගලයි.',
          ta: 'ஆற்றங்கரை வீடுகள் மற்றும் A5 வீதியை மூடி வெள்ளம் பெருக்கெடுத்துள்ளது.',
        },
        waterDepthLabel: {
          en: 'Water depth: 1.2 m – 1.8 m',
          si: 'ජල ගැඹුර: මීටර් 1.2 – 1.8',
          ta: 'நீர் ஆழம்: 1.2 மீ – 1.8 மீ',
        },
        coordinates: [
          [7.1765, 80.5715],
          [7.1762, 80.5768],
          [7.1724, 80.5782],
          [7.1688, 80.5764],
          [7.1704, 80.5718],
          [7.1742, 80.5706],
        ],
      }),
      buildPolygonZone({
        id: 'gmp-zone-landslide-1',
        hazardType: 'landslide',
        level: 2,
        name: {
          en: 'Udapalatha–Illawatura Upper Slope',
          si: 'උඩපළාත–ඉල්ලවතුර ඉහළ කඳු බෑවුම',
          ta: 'உடபலாத்த–இல்லவத்துர மேல் மலைச்சரிவு',
        },
        description: {
          en: 'Saturated soil slope under NBRO Level 2 Landslide Watch.',
          si: 'තෙත් වූ පස් සහිත බෑවුම NBRO මට්ටම 2 නායයෑම් අවදානම යටතේ පවතී.',
          ta: 'ஈரமான மண் சரிவு NBRO நிலை 2 மண்சரிவு கண்காணிப்பில் உள்ளது.',
        },
        waterDepthLabel: {
          en: 'Slope saturation: High (110+ mm rain)',
          si: 'පස් තෙතමනය: ඉහළයි (මි.මී. 110+ වැසි)',
          ta: 'மண் ஈரப்பதம்: அதிகம் (110+ மி.மீ மழை)',
        },
        coordinates: [
          [7.1648, 80.5668],
          [7.1652, 80.5715],
          [7.1614, 80.5722],
          [7.1598, 80.5674],
        ],
      }),
    ],
    blockedRoads: [
      {
        id: 'gmp-road-a5',
        ...SEVERITY_META[3],
        roadName: {
          en: 'A5 Highway & Ethgala Bridge',
          si: 'A5 මහා මාර්ගය සහ ඇත්ගාල පාලම',
          ta: 'A5 நெடுஞ்சாலை மற்றும் எத்கல பாலம்',
        },
        statusLabel: {
          en: 'CLOSED • FLOODED',
          si: 'වසා ඇත • ගංවතුර',
          ta: 'மூடல் • வெள்ளம்',
        },
        reason: {
          en: 'Submerged by Mahaweli River overflow (1.2 m deep)',
          si: 'මහවැලි ගඟ පිටාර ගැලීමෙන් මීටර් 1.2 ක් යටවී ඇත',
          ta: 'மகாவலி ஆறு பெருக்கெடுத்து 1.2 மீ நீரில் மூழ்கியுள்ளது',
        },
        detourHint: {
          en: 'Use Nawalapitiya Bypass High Road',
          si: 'නාවලපිටිය විකල්ප උස් මාර්ගය භාවිතා කරන්න',
          ta: 'நாவலப்பிட்டி மாற்று உயர் வீதியை பயன்படுத்தவும்',
        },
        coords: { lat: 7.1735, lng: 80.5738 },
        polyline: gampolaBlockedPolyline,
      },
    ],
    gnDivisions: [
      {
        id: 'gn-1072',
        gnCode: 'GN 1072',
        name: { en: 'Kahatapitiya', si: 'කහටපිටිය', ta: 'கஹடபிட்டிய' },
        ...SEVERITY_META[3],
        statusNote: {
          en: 'Evacuate now • Floodwater rising',
          si: 'වහාම ඉවත් වන්න • ගංවතුර ඉහළ යයි',
          ta: 'உடனே வெளியேறவும் • வெள்ளம் உயர்கிறது',
        },
      },
      {
        id: 'gn-1075',
        gnCode: 'GN 1075',
        name: { en: 'Ethgala', si: 'ඇත්ගාල', ta: 'எத்கல' },
        ...SEVERITY_META[3],
        statusNote: {
          en: 'Bridge closed • Use bypass route',
          si: 'පාලම වසා ඇත • විකල්ප මග ගන්න',
          ta: 'பாலம் மூடல் • மாற்று வழியை எடுக்கவும்',
        },
      },
      {
        id: 'gn-1070',
        gnCode: 'GN 1070',
        name: { en: 'Illawatura', si: 'ඉල්ලවතුර', ta: 'இல்லவத்துர' },
        ...SEVERITY_META[2],
        statusNote: {
          en: 'Landslide watch • Prepare Go-Bag',
          si: 'නායයෑම් අවධානය • බෑගය සූදානම් කරන්න',
          ta: 'மண்சரிவு கண்காணிப்பு • பையை தயாரிக்கவும்',
        },
      },
      {
        id: 'gn-1068',
        gnCode: 'GN 1068',
        name: {
          en: 'Gampola Town High Ground',
          si: 'ගම්පොළ නගර උස් බිම',
          ta: 'கம்பளை நகர உயர்ந்த பகுதி',
        },
        ...SEVERITY_META[1],
        statusNote: {
          en: 'Safe zone • Shelters open',
          si: 'ආරක්ෂිත කලාපය • රැඳවුම් මධ්‍යස්ථාන විවෘතයි',
          ta: 'பாதுகாப்பு பகுதி • முகாம்கள் திறந்துள்ளன',
        },
      },
    ],
    shelters: gampolaShelters,
    routes: {
      'gampola-zahira': buildRouteEntry({
        shelter: gampolaShelters[0],
        origin: gampolaOrigin,
        warningBanner: gampolaWarningBanner,
        blockedRoutePolyline: gampolaBlockedPolyline,
        blockedMarker: gampolaBlockedMarker,
        safeRoutePolyline: [
          [7.1722, 80.5745],
          [7.1711, 80.5702],
          [7.1674, 80.5698],
          [7.1642, 80.5724],
          [7.1636, 80.5762],
        ],
        steps: [
          {
            stepNumber: 1,
            instruction: {
              en: 'Turn west away from Ethgala Bridge onto Kahatapitiya High Lane.',
              si: 'ඇත්ගාල පාලමෙන් ඉවතට බටහිර දෙසින් කහටපිටිය උස් පටුමගට හැරෙන්න.',
              ta: 'எத்கல பாலத்திலிருந்து விலகி மேற்கு நோக்கி கஹடபிட்டிய உயர் ஒழுங்கைக்கு திரும்பவும்.',
            },
          },
          {
            stepNumber: 2,
            instruction: {
              en: 'Continue 600 m uphill onto the Nawalapitiya Bypass Road.',
              si: 'නාවලපිටිය විකල්ප මාර්ගය දිගේ මීටර් 600 ක් ඉහළට ගමන් කරන්න.',
              ta: 'நாவலப்பிட்டி மாற்று வீதி வழியாக 600 மீட்டர் மேல்நோக்கி செல்லவும்.',
            },
          },
          {
            stepNumber: 3,
            instruction: {
              en: 'Cross the elevated railway overbridge staying above the Mahaweli floodplain.',
              si: 'මහවැලි ගංවතුර මට්ටමට ඉහළින් ඇති උස් දුම්රිය ගුවන් පාලම හරහා යන්න.',
              ta: 'மகாவலி வெள்ள மட்டத்திற்கு மேலே உள்ள ரயில்வே மேம்பாலத்தை கடக்கவும்.',
            },
          },
          {
            stepNumber: 4,
            instruction: {
              en: 'Turn left at Gampola Town Clock Tower and enter Zahira College Main Gate.',
              si: 'ගම්පොළ නගර ඔරලෝසු කණුව අසලින් වමට හැරී සහිරා විද්‍යාල ප්‍රධාන ගේට්ටුවට පිවිසෙන්න.',
              ta: 'கம்பளை மணிக்கூட்டு கோபுரத்தில் இடதுபுறம் திரும்பி சஹிரா கல்லூரி பிரதான வாயிலில் நுழையவும்.',
            },
          },
        ],
      }),
      'gampola-wickramabahu': buildRouteEntry({
        shelter: gampolaShelters[1],
        origin: gampolaOrigin,
        warningBanner: gampolaWarningBanner,
        blockedRoutePolyline: gampolaBlockedPolyline,
        blockedMarker: gampolaBlockedMarker,
        safeRoutePolyline: [
          [7.1722, 80.5745],
          [7.1711, 80.5702],
          [7.1684, 80.5699],
          [7.1668, 80.5712],
        ],
        steps: [
          {
            stepNumber: 1,
            instruction: {
              en: 'Avoid A5 Ethgala Bridge and take Kahatapitiya High Lane west.',
              si: 'A5 ඇත්ගාල පාලම මගහැර කහටපිටිය උස් පටුමගෙන් බටහිරට යන්න.',
              ta: 'A5 எத்கல பாலத்தை தவிர்த்து கஹடபிட்டிய உயர் ஒழுங்கை வழியாக மேற்கு நோக்கி செல்லவும்.',
            },
          },
          {
            stepNumber: 2,
            instruction: {
              en: 'Join Nawalapitiya Bypass and head south for 500 m.',
              si: 'නාවලපිටිය විකල්ප මාර්ගයට පිවිස දකුණු දෙසට මීටර් 500 ක් යන්න.',
              ta: 'நாவலப்பிட்டி மாற்று வீதியில் இணைந்து தெற்கு நோக்கி 500 மீ செல்லவும்.',
            },
          },
          {
            stepNumber: 3,
            instruction: {
              en: 'Turn left onto Kandy–Gampola High Road directly to Wickramabahu Central College.',
              si: 'මහනුවර–ගම්පොළ උස් මාර්ගයට වමට හැරී වික්‍රමබාහු මධ්‍ය විද්‍යාලයට ළඟා වන්න.',
              ta: 'கண்டி–கம்பளை உயர் வீதிக்கு இடதுபுறம் திரும்பி விக்ரமபாகு மத்திய கல்லூரியை அடையவும்.',
            },
          },
        ],
      }),
      'gampola-jinaraja': buildRouteEntry({
        shelter: gampolaShelters[2],
        origin: gampolaOrigin,
        warningBanner: gampolaWarningBanner,
        blockedRoutePolyline: gampolaBlockedPolyline,
        blockedMarker: gampolaBlockedMarker,
        safeRoutePolyline: [
          [7.1722, 80.5745],
          [7.1711, 80.5702],
          [7.1674, 80.5698],
          [7.1656, 80.5752],
          [7.1682, 80.5785],
        ],
        steps: [
          {
            stepNumber: 1,
            instruction: {
              en: 'Turn west off A5 onto Kahatapitiya High Lane away from floodwater.',
              si: 'ගංවතුරෙන් ඉවතට A5 මාර්ගයෙන් බටහිර දෙසින් කහටපිටිය උස් මගට හැරෙන්න.',
              ta: 'வெள்ளத்திலிருந்து விலகி A5 வீதியில் மேற்கு நோக்கி கஹடபிட்டிய உயர் வழியில் திரும்பவும்.',
            },
          },
          {
            stepNumber: 2,
            instruction: {
              en: 'Take the Nawalapitiya Bypass south past the high-ground overbridge.',
              si: 'උස් දුම්රිය ගුවන් පාලම පසු කර නාවලපිටිය විකල්ප මගෙන් දකුණට යන්න.',
              ta: 'உயர் ரயில்வே மேம்பாலத்தை தாண்டி நாவலப்பிட்டி மாற்று வழியில் தெற்கு நோக்கி செல்லவும்.',
            },
          },
          {
            stepNumber: 3,
            instruction: {
              en: 'Pass Gampola Town Centre and turn up Station Hill Road.',
              si: 'ගම්පොළ නගර මධ්‍යය පසු කර දුම්රිය ස්ථාන කන්ද පාරට හැරෙන්න.',
              ta: 'கம்பளை நகர மையத்தை கடந்து புகையிரத நிலைய மலை வீதிக்கு திரும்பவும்.',
            },
          },
          {
            stepNumber: 4,
            instruction: {
              en: 'Arrive at Jinaraja Balika Vidyalaya Hall on elevated ground.',
              si: 'උස් බිමේ පිහිටි ජිනරාජ බාලිකා විද්‍යාල ශාලාවට ළඟා වන්න.',
              ta: 'உயர்ந்த நிலத்தில் உள்ள ஜினராஜ மகளிர் வித்தியாலய மண்டபத்தை அடையவும்.',
            },
          },
        ],
      }),
    },
  },

  colombo: {
    id: 'colombo',
    name: {
      en: 'Kaduwela',
      si: 'කඩුවෙල',
      ta: 'கடுவெல',
    },
    district: {
      en: 'Colombo District',
      si: 'කොළඹ දිස්ත්‍රික්කය',
      ta: 'கொழும்பு மாவட்டம்',
    },
    riverBasin: {
      en: 'Kelani River Basin',
      si: 'කැලණි ගංගා ද්‍රෝණිය',
      ta: 'களனி நதிப் படுகை',
    },
    center: { lat: 6.9357, lng: 79.9843 },
    defaultZoom: 14,
    highestAlertLevel: 3,
    statusBadge: SEVERITY_META[3].severityLabel,
    alerts: [
      {
        id: 'cmb-alert-1',
        area: 'colombo',
        hazardType: 'flood',
        ...SEVERITY_META[3],
        verified: true,
        issuerBadge: 'DMC & Irrigation Dept',
        issuer: {
          en: 'Disaster Management Centre (DMC) & Irrigation Dept',
          si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය සහ වාරිමාර්ග දෙපාර්තමේන්තුව',
          ta: 'இடர் முகாமைத்துவ நிலையம் மற்றும் நீர்ப்பாசன திணைக்களம்',
        },
        updatedAt: '2026-11-30T08:50:00+05:30',
        updatedAtLabel: {
          en: 'Updated 08:50 AM today',
          si: 'අද පෙ.ව. 08:50 ට යාවත්කාලීන කළා',
          ta: 'இன்று காலை 08:50 இற்கு புதுப்பிக்கப்பட்டது',
        },
        title: {
          en: 'Kelani River Major Flood Warning — Kaduwela',
          si: 'කැලණි ගඟ මහා ගංවතුර අනතුරු ඇඟවීම — කඩුවෙල',
          ta: 'களனி ஆறு பாரிய வெள்ள எச்சரிக்கை — கடுவலை',
        },
        bulletin: {
          en: 'Kelani River level at Hanwella and Nagalagam Street reached major flood stage. Families in Kaduwela North and Nawagamuwa riverside zones must move to Kaduwela Community Hall or Central School.',
          si: 'හංවැල්ල සහ නාගලගම් වීදියේ කැලණි ගඟ ජල මට්ටම මහා ගංවතුර මට්ටමට ළඟා වී ඇත. කඩුවෙල උතුර සහ නවගමුව ගං ඉවුරු පවුල් වහාම කඩුවෙල ප්‍රජා ශාලාවට හෝ මධ්‍ය විද්‍යාලයට යන්න.',
          ta: 'ஹன்வெல்ல மற்றும் நாகலகம் வீதியில் களனி ஆற்று நீர்மட்டம் பாரிய வெள்ள அளவை எட்டியுள்ளது. கடுவலை வடக்கு மற்றும் நவகமுவ ஆற்றங்கரை குடும்பங்கள் உடனடியாக கடுவலை சமூக மண்டபத்திற்கு செல்லவும்.',
        },
        smsPreview: {
          en: 'DMC RED: Kelani River major flood at Kaduwela. AB10 Low-Level Rd submerged. Move to Kaduwela Community Hall via New Kandy Rd.',
          si: 'DMC රතු: කඩුවෙල කැලණි ගඟ මහා ගංවතුර. AB10 යටවී ඇත. නව නුවර පාරෙන් කඩුවෙල ප්‍රජා ශාලාවට යන්න.',
          ta: 'DMC சிவப்பு: கடுவலை களனி ஆறு பாரிய வெள்ளம். AB10 மூழ்கியது. புதிய கண்டி வீதியால் கடுவலை சமூக மண்டபம் செல்லவும்.',
        },
        recommendedAction: {
          en: 'Evacuate ground-floor homes now and secure drinking water and medicines.',
          si: 'පහත් නිවාසවලින් දැන්ම ඉවත් වී පානීය ජලය සහ ඖෂධ රැගෙන යන්න.',
          ta: 'தாழ்வான வீடுகளில் இருந்து உடனே வெளியேறி குடிநீர் மற்றும் மருந்துகளை எடுத்து செல்லவும்.',
        },
      },
      {
        id: 'cmb-alert-2',
        area: 'colombo',
        hazardType: 'road',
        ...SEVERITY_META[3],
        verified: true,
        issuerBadge: 'DMC & Sri Lanka Police',
        issuer: {
          en: 'DMC & Sri Lanka Police Traffic Division',
          si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය සහ ශ්‍රී ලංකා පොලිසිය',
          ta: 'DMC மற்றும் இலங்கை பொலிஸ் போக்குவரத்து பிரிவு',
        },
        updatedAt: '2026-11-30T09:00:00+05:30',
        updatedAtLabel: {
          en: 'Updated 09:00 AM today',
          si: 'අද පෙ.ව. 09:00 ට යාවත්කාලීන කළා',
          ta: 'இன்று காலை 09:00 இற்கு புதுப்பிக்கப்பட்டது',
        },
        title: {
          en: 'Low-Level Road (AB10) Submerged & Closed',
          si: 'ලෝ-ලෙවල් මාර්ගය (AB10) ජලයෙන් යටවී වසා ඇත',
          ta: 'லோ-லெவல் வீதி (AB10) நீரில் மூழ்கி மூடப்பட்டுள்ளது',
        },
        bulletin: {
          en: 'The Kaduwela–Biyagama Low-Level Road (AB10) is submerged up to 1.0 m near Kaduwela bridge approach. All vehicles must use New Kandy Road through Kothalawala.',
          si: 'කඩුවෙල–බියගම ලෝ-ලෙවල් මාර්ගය (AB10) කඩුවෙල පාලම අසලින් මීටර් 1.0 ක් යටවී ඇත. සියලු වාහන කොතලාවල හරහා නව නුවර පාර භාවිතා කරන්න.',
          ta: 'கடுவலை–பியகம லோ-லெவல் வீதி (AB10) கடுவலை பாலம் அருகே 1.0 மீ நீரில் மூழ்கியுள்ளது. கொத்தலாவல வழியாக புதிய கண்டி வீதியை பயன்படுத்தவும்.',
        },
        smsPreview: {
          en: 'POLICE RED: Low-Level Rd (AB10) closed at Kaduwela due to 1m flood. Detour via Kothalawala–New Kandy Rd.',
          si: 'පොලිස් රතු: AB10 ලෝ-ලෙවල් පාර කඩුවෙලින් වසා ඇත. කොතලාවල–නව නුවර පාරෙන් යන්න.',
          ta: 'பொலிஸ் சிவப்பு: AB10 கடுவலையில் 1மீ வெள்ளத்தால் மூடல். கொத்தலாவல–புதிய கண்டி வீதியால் செல்லவும்.',
        },
        recommendedAction: {
          en: 'Do not attempt to drive through standing floodwater on AB10.',
          si: 'AB10 මාර්ගයේ රැඳී ඇති ගංවතුර හරහා වාහන පැදවීමට උත්සාහ නොකරන්න.',
          ta: 'AB10 வீதியில் தேங்கியுள்ள வெள்ளத்தில் வாகனத்தை ஓட்ட முயற்சிக்காதீர்கள்.',
        },
      },
      {
        id: 'cmb-alert-3',
        area: 'colombo',
        hazardType: 'weather',
        ...SEVERITY_META[2],
        verified: true,
        issuerBadge: 'Met Dept',
        issuer: {
          en: 'Department of Meteorology Sri Lanka',
          si: 'කාලගුණ විද්‍යා දෙපාර්තමේන්තුව',
          ta: 'வளிமண்டலவியல் திணைக்களம்',
        },
        updatedAt: '2026-11-30T07:30:00+05:30',
        updatedAtLabel: {
          en: 'Updated 07:30 AM today',
          si: 'අද පෙ.ව. 07:30 ට යාවත්කාලීන කළා',
          ta: 'இன்று காலை 07:30 இற்கு புதுப்பிக்கப்பட்டது',
        },
        title: {
          en: 'Heavy Rain & Downstream Runoff Advisory',
          si: 'තද වැසි සහ පහළ ගංවතුර ඉහළ යාමේ උපදේශනය',
          ta: 'பலத்த மழை மற்றும் வெள்ள உயர்வு எச்சரிக்கை',
        },
        bulletin: {
          en: 'Further 75 mm rainfall expected in Kelani catchment over the next 12 hours, keeping Bomiriya and Kaduwela water levels elevated.',
          si: 'ඉදිරි පැය 12 තුළ කැලණි පෝෂක ප්‍රදේශයට මි.මී. 75 ක තද වැසි අපේක්ෂා කෙරේ. බෝමිරිය සහ කඩුවෙල ජල මට්ටම ඉහළ මට්ටමක පවතිනු ඇත.',
          ta: 'அடுத்த 12 மணி நேரத்தில் களனி நீர்ப்பிடிப்பு பகுதியில் 75 மி.மீ மழை பெய்யக்கூடும். போமிரிய மற்றும் கடுவலை நீர்மட்டம் உயர்ந்தே இருக்கும்.',
        },
        smsPreview: {
          en: 'MET AMBER: 75mm rain forecast in Kelani basin today. Bomiriya & Kaduwela water levels remain high.',
          si: 'කාලගුණ කහ: අද කැලණි ද්‍රෝණියට මි.මී. 75 වැසි. බෝමිරිය සහ කඩුවෙල ජලය ඉහළයි.',
          ta: 'வளிமண்டல மஞ்சள்: களனி பகுதியில் இன்று 75மி.மீ மழை. போமிரிய, கடுவலை நீர் மட்டம் உயரும்.',
        },
        recommendedAction: {
          en: 'Charge phones and power banks now in case of local power cuts.',
          si: 'විදුලි බිඳවැටීම් සඳහා දුරකථන සහ පවර් බෑන්ක් දැන්ම ආරෝපණය කරන්න.',
          ta: 'மின்வெட்டு ஏற்பட வாய்ப்புள்ளதால் தொலைபேசி மற்றும் பவர் பேங்க் ஆகியவற்றை சார்ஜ் செய்யவும்.',
        },
      },
    ],
    hazardZones: [
      buildPolygonZone({
        id: 'cmb-zone-flood-1',
        hazardType: 'flood',
        level: 3,
        name: {
          en: 'Kaduwela–Nawagamuwa Kelani Floodplain',
          si: 'කඩුවෙල–නවගමුව කැලණි ගංවතුර කලාපය',
          ta: 'கடுவலை–நவகமுவ களனி வெள்ளப் பகுதி',
        },
        description: {
          en: 'Severe riverbank inundation along AB10 Low-Level Road and nearby lanes.',
          si: 'AB10 ලෝ-ලෙවල් පාර සහ අවට මංතීරු දැඩි ගංවතුරෙන් යටවී ඇත.',
          ta: 'AB10 லோ-லெவல் வீதி மற்றும் அருகிலுள்ள தெருக்கள் கடுமையாக மூழ்கியுள்ளன.',
        },
        waterDepthLabel: {
          en: 'Water depth: 1.0 m – 1.7 m',
          si: 'ජල ගැඹුර: මීටර් 1.0 – 1.7',
          ta: 'நீர் ஆழம்: 1.0 மீ – 1.7 மீ',
        },
        coordinates: [
          [6.9408, 79.9765],
          [6.9414, 79.9918],
          [6.9354, 79.9936],
          [6.9344, 79.9792],
          [6.9372, 79.9758],
        ],
      }),
      buildPolygonZone({
        id: 'cmb-zone-flood-2',
        hazardType: 'flood',
        level: 2,
        name: {
          en: 'Bomiriya Low-Lying Marsh Belt',
          si: 'බෝමිරිය පහත් වගුරු තීරය',
          ta: 'போமிரிய தாழ்நில சதுப்பு பகுதி',
        },
        description: {
          en: 'Backwater flooding rising in canal-side gardens and secondary roads.',
          si: 'ඇළ මාර්ග අසල ගෙවතු සහ අතුරු මාර්ගවල ජල මට්ටම ඉහළ යමින් පවතී.',
          ta: 'கால்வாய் ஓர தோட்டங்கள் மற்றும் துணை வீதிகளில் நீர் மட்டம் உயர்கிறது.',
        },
        waterDepthLabel: {
          en: 'Water depth: 0.4 m – 0.8 m',
          si: 'ජල ගැඹුර: මීටර් 0.4 – 0.8',
          ta: 'நீர் ஆழம்: 0.4 மீ – 0.8 மீ',
        },
        coordinates: [
          [6.9362, 79.9925],
          [6.9358, 80.0005],
          [6.9306, 80.0002],
          [6.9312, 79.9922],
        ],
      }),
    ],
    blockedRoads: [
      {
        id: 'cmb-road-ab10',
        ...SEVERITY_META[3],
        roadName: {
          en: 'Low-Level Road (AB10) — Kaduwela',
          si: 'ලෝ-ලෙවල් මාර්ගය (AB10) — කඩුවෙල',
          ta: 'லோ-லெவல் வீதி (AB10) — கடுவலை',
        },
        statusLabel: {
          en: 'CLOSED • SUBMERGED',
          si: 'වසා ඇත • ජලයෙන් යටවී ඇත',
          ta: 'மூடல் • நீரில் மூழ்கியது',
        },
        reason: {
          en: 'Kelani River floodwater 1.0 m across road surface',
          si: 'කැලණි ගඟ පිටාර ජලය මාර්ගය මත මීටර් 1.0 ක් පවතී',
          ta: 'களனி ஆற்று வெள்ளம் வீதியில் 1.0 மீ ஆழத்திற்கு உள்ளது',
        },
        detourHint: {
          en: 'Detour via Kothalawala & New Kandy Road',
          si: 'කොතලාවල සහ නව නුවර පාර හරහා විකල්ප මග ගන්න',
          ta: 'கொத்தலாவல மற்றும் புதிய கண்டி வீதி வழியாக செல்லவும்',
        },
        coords: { lat: 6.9369, lng: 79.9834 },
        polyline: colomboBlockedPolyline,
      },
    ],
    gnDivisions: [
      {
        id: 'gn-474',
        gnCode: 'GN 474',
        name: { en: 'Kaduwela North', si: 'කඩුවෙල උතුර', ta: 'கடுவலை வடக்கு' },
        ...SEVERITY_META[3],
        statusNote: {
          en: 'Evacuate now • AB10 submerged',
          si: 'වහාම ඉවත් වන්න • AB10 යටවී ඇත',
          ta: 'உடனே வெளியேறவும் • AB10 மூழ்கியது',
        },
      },
      {
        id: 'gn-477',
        gnCode: 'GN 477',
        name: { en: 'Nawagamuwa South', si: 'නවගමුව දකුණ', ta: 'நவகமுவ தெற்கு' },
        ...SEVERITY_META[3],
        statusNote: {
          en: 'Riverbank flooded • Boats deployed',
          si: 'ගං ඉවුර යටවී ඇත • බෝට්ටු යොදවා ඇත',
          ta: 'ஆற்றங்கரை மூழ்கியது • படகுகள் தயார்',
        },
      },
      {
        id: 'gn-476',
        gnCode: 'GN 476',
        name: { en: 'Bomiriya Lower', si: 'පහළ බෝමිරිය', ta: 'கீழ் போமிரிய' },
        ...SEVERITY_META[2],
        statusNote: {
          en: 'Water rising • Move valuables high',
          si: 'ජලය ඉහළ යයි • බඩු උස් තැන්වලට ගන්න',
          ta: 'நீர் உயர்கிறது • பொருட்களை மேலே வைக்கவும்',
        },
      },
      {
        id: 'gn-479',
        gnCode: 'GN 479',
        name: {
          en: 'Kothalawala High Ground',
          si: 'කොතලාවල උස් බිම',
          ta: 'கொத்தலாவல உயர்ந்த பகுதி',
        },
        ...SEVERITY_META[1],
        statusNote: {
          en: 'Safe zone • New Kandy Rd clear',
          si: 'ආරක්ෂිත කලාපය • නව නුවර පාර විවෘතයි',
          ta: 'பாதுகாப்பு பகுதி • புதிய கண்டி வீதி திறந்துள்ளது',
        },
      },
    ],
    shelters: colomboShelters,
    routes: {
      'colombo-kaduwela-hall': buildRouteEntry({
        shelter: colomboShelters[0],
        origin: colomboOrigin,
        warningBanner: colomboWarningBanner,
        blockedRoutePolyline: colomboBlockedPolyline,
        blockedMarker: colomboBlockedMarker,
        safeRoutePolyline: [
          [6.9358, 79.9852],
          [6.9336, 79.9858],
          [6.9321, 79.9846],
          [6.9312, 79.9838],
        ],
        steps: [
          {
            stepNumber: 1,
            instruction: {
              en: 'Move south away from AB10 Low-Level Road along Kaduwela Cross Street.',
              si: 'AB10 ලෝ-ලෙවල් පාරෙන් ඉවතට දකුණු දෙසින් කඩුවෙල හරස් වීදිය දිගේ යන්න.',
              ta: 'AB10 லோ-லெவல் வீதியிலிருந்து விலகி தெற்கு நோக்கி கடுவலை குறுக்குத் தெருவில் செல்லவும்.',
            },
          },
          {
            stepNumber: 2,
            instruction: {
              en: 'Cross onto elevated New Kandy Road at Kaduwela Junction.',
              si: 'කඩුවෙල හන්දියෙන් උස් නව නුවර පාරට පිවිසෙන්න.',
              ta: 'கடுவலை சந்தியில் உயர்ந்த புதிய கண்டி வீதிக்கு மாறவும்.',
            },
          },
          {
            stepNumber: 3,
            instruction: {
              en: 'Walk 250 m west to Kaduwela Community Hall main entrance.',
              si: 'බටහිර දෙසට මීටර් 250 ක් ගොස් කඩුවෙල ප්‍රජා ශාලාවට ඇතුළු වන්න.',
              ta: 'மேற்கு நோக்கி 250 மீ சென்று கடுவலை சமூக மண்டபத்தில் நுழையவும்.',
            },
          },
        ],
      }),
      'colombo-central-school': buildRouteEntry({
        shelter: colomboShelters[1],
        origin: colomboOrigin,
        warningBanner: colomboWarningBanner,
        blockedRoutePolyline: colomboBlockedPolyline,
        blockedMarker: colomboBlockedMarker,
        safeRoutePolyline: [
          [6.9358, 79.9852],
          [6.9324, 79.9848],
          [6.9306, 79.9815],
          [6.9285, 79.9788],
        ],
        steps: [
          {
            stepNumber: 1,
            instruction: {
              en: 'Head south off Low-Level Road to reach New Kandy Road.',
              si: 'ලෝ-ලෙවල් පාරෙන් දකුණට ගොස් නව නුවර පාරට පිවිසෙන්න.',
              ta: 'லோ-லெவல் வீதியிலிருந்து தெற்கு நோக்கி புதிய கண்டி வீதியை அடையவும்.',
            },
          },
          {
            stepNumber: 2,
            instruction: {
              en: 'Turn right toward Malabe along New Kandy Road for 550 m.',
              si: 'නව නුවර පාරේ මාළඹේ දෙසට දකුණට හැරී මීටර් 550 ක් යන්න.',
              ta: 'புதிய கண்டி வீதியில் மாலபே நோக்கி வலதுபுறம் திரும்பி 550 மீ செல்லவும்.',
            },
          },
          {
            stepNumber: 3,
            instruction: {
              en: 'Turn left onto Kothalawala High Ground Road up to Kaduwela Central School.',
              si: 'කොතලාවල උස් බිම් පාරට වමට හැරී කඩුවෙල මධ්‍ය විද්‍යාලයට ළඟා වන්න.',
              ta: 'கொத்தலாவல உயர்ந்த நில வீதிக்கு இடதுபுறம் திரும்பி கடுவலை மத்திய பாடசாலையை அடையவும்.',
            },
          },
        ],
      }),
      'colombo-bomiriya-central': buildRouteEntry({
        shelter: colomboShelters[2],
        origin: colomboOrigin,
        warningBanner: colomboWarningBanner,
        blockedRoutePolyline: colomboBlockedPolyline,
        blockedMarker: colomboBlockedMarker,
        safeRoutePolyline: [
          [6.9358, 79.9852],
          [6.9324, 79.9848],
          [6.9288, 79.9904],
          [6.9248, 79.9962],
        ],
        steps: [
          {
            stepNumber: 1,
            instruction: {
              en: 'Leave AB10 southward to New Kandy Road (dry high route).',
              si: 'AB10 මාර්ගයෙන් දකුණට ගොස් වියළි නව නුවර පාරට පිවිසෙන්න.',
              ta: 'AB10 வீதியிலிருந்து தெற்கு நோக்கி புதிய கண்டி வீதிக்கு செல்லவும்.',
            },
          },
          {
            stepNumber: 2,
            instruction: {
              en: 'Turn left eastbound toward Hanwella along New Kandy Road.',
              si: 'නව නුවර පාරේ හංවැල්ල දෙසට වමට හැරී ගමන් කරන්න.',
              ta: 'புதிய கண்டி வீதியில் ஹன்வெல்ல நோக்கி இடதுபுறம் திரும்பி செல்லவும்.',
            },
          },
          {
            stepNumber: 3,
            instruction: {
              en: 'Follow Bomiriya Upper Road uphill to Bomiriya Central College.',
              si: 'බෝමිරිය ඉහළ පාර ඔස්සේ ඉහළට ගොස් බෝමිරිය මධ්‍ය විද්‍යාලයට පිවිසෙන්න.',
              ta: 'போமிரிய மேல் வீதி வழியாக மேலே சென்று போமிரிய மத்திய கல்லூரியை அடையவும்.',
            },
          },
        ],
      }),
    },
  },

  ratnapura: {
    id: 'ratnapura',
    name: {
      en: 'Ratnapura Town',
      si: 'රත්නපුර නගරය',
      ta: 'இரத்தினபுரி நகரம்',
    },
    district: {
      en: 'Ratnapura District',
      si: 'රත්නපුර දිස්ත්‍රික්කය',
      ta: 'இரத்தினபுரி மாவட்டம்',
    },
    riverBasin: {
      en: 'Kalu Ganga Basin',
      si: 'කළු ගංගා ද්‍රෝණිය',
      ta: 'களு கங்கை நதிப் படுகை',
    },
    center: { lat: 6.6828, lng: 80.3992 },
    defaultZoom: 14,
    highestAlertLevel: 3,
    statusBadge: SEVERITY_META[3].severityLabel,
    alerts: [
      {
        id: 'rtp-alert-1',
        area: 'ratnapura',
        hazardType: 'flood',
        ...SEVERITY_META[3],
        verified: true,
        issuerBadge: 'DMC & Irrigation Dept',
        issuer: {
          en: 'Disaster Management Centre (DMC) & Irrigation Dept',
          si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය සහ වාරිමාර්ග දෙපාර්තමේන්තුව',
          ta: 'இடர் முகாமைத்துவ நிலையம் மற்றும் நீர்ப்பாசன திணைக்களம்',
        },
        updatedAt: '2026-11-30T08:40:00+05:30',
        updatedAtLabel: {
          en: 'Updated 08:40 AM today',
          si: 'අද පෙ.ව. 08:40 ට යාවත්කාලීන කළා',
          ta: 'இன்று காலை 08:40 இற்கு புதுப்பிக்கப்பட்டது',
        },
        title: {
          en: 'Kalu Ganga Flood Warning — Ratnapura Town',
          si: 'කළු ගඟ ගංවතුර අනතුරු ඇඟවීම — රත්නපුර නගරය',
          ta: 'களு கங்கை வெள்ள எச்சரிக்கை — இரத்தினபுரி நகரம்',
        },
        bulletin: {
          en: 'Kalu Ganga gauge at Muwagama exceeded 8.2 m flood level. Floodwater is entering lower streets of Ratnapura Bazaar and Angammana. Evacuate immediately to New Town shelters.',
          si: 'මුවගම මිනුම් ස්ථානයේ කළු ගඟ ජල මට්ටම මීටර් 8.2 ඉක්මවා ඇත. රත්නපුර නගර පහත් වීදි සහ අංගම්මන ප්‍රදේශයට ජලය ඇතුළු වේ. වහාම නව නගරයේ මධ්‍යස්ථාන වෙත යන්න.',
          ta: 'முவகம அளவீட்டில் களு கங்கை நீர்மட்டம் 8.2 மீட்டரைத் தாண்டியுள்ளது. இரத்தினபுரி கடைத்தெரு மற்றும் அங்கம்மன பகுதிகளுக்கு வெள்ளம் புகுந்துள்ளது. உடனே புதிய நகர முகாம்களுக்கு செல்லவும்.',
        },
        smsPreview: {
          en: 'DMC RED: Kalu Ganga flooding Ratnapura Town (8.2m). Main Bridge closed. Evacuate via Temple Rd to Ratnapura Public Hall.',
          si: 'DMC රතු: රත්නපුර කළු ගඟ ගංවතුර. ප්‍රධාන පාලම වසා ඇත. පන්සල පාරෙන් රත්නපුර මහජන ශාලාවට යන්න.',
          ta: 'DMC சிவப்பு: இரத்தினபுரி களு கங்கை வெள்ளம். பிரதான பாலம் மூடல். கோவில் வீதியில் பொது மண்டபம் செல்லவும்.',
        },
        recommendedAction: {
          en: 'Move elders, children, and medical supplies to high ground before road access closes.',
          si: 'මාර්ග අවහිර වීමට පෙර වැඩිහිටියන්, දරුවන් සහ ඖෂධ උස් බිම් වෙත රැගෙන යන්න.',
          ta: 'வீதிகள் மூடப்படுவதற்கு முன் முதியவர்கள், குழந்தைகள் மற்றும் மருந்துகளுடன் உயர்ந்த இடத்திற்கு செல்லவும்.',
        },
      },
      {
        id: 'rtp-alert-2',
        area: 'ratnapura',
        hazardType: 'landslide',
        ...SEVERITY_META[3],
        verified: true,
        issuerBadge: 'NBRO',
        issuer: {
          en: 'National Building Research Organisation (NBRO)',
          si: 'ජාතික ගොඩනැගිලි පර්යේෂණ සංවිධානය (NBRO)',
          ta: 'தேசிய கட்டிட ஆராய்ச்சி நிறுவனம் (NBRO)',
        },
        updatedAt: '2026-11-30T08:55:00+05:30',
        updatedAtLabel: {
          en: 'Updated 08:55 AM today',
          si: 'අද පෙ.ව. 08:55 ට යාවත්කාලීන කළා',
          ta: 'இன்று காலை 08:55 இற்கு புதுப்பிக்கப்பட்டது',
        },
        title: {
          en: 'NBRO Level 3 Landslide Evacuation — Muwagama & Hidellana',
          si: 'NBRO මට්ටම 3 නායයෑම් ඉවත්වීමේ අනතුරු ඇඟවීම — මුවගම සහ හිදැල්ලන',
          ta: 'NBRO நிலை 3 மண்சரிவு வெளியேற்றம் — முவகம & ஹிதெல்லன',
        },
        bulletin: {
          en: 'Rainfall surpassed 165 mm in 24 hours. NBRO issued Level 3 Red Evacuation for unstable slopes at Muwagama and Hidellana. Vacate hillside houses immediately.',
          si: 'පැය 24 තුළ වර්ෂාපතනය මි.මී. 165 ඉක්මවා ඇත. මුවගම සහ හිදැල්ලන කඳු බෑවුම් සඳහා NBRO මට්ටම 3 රතු ඉවත්වීමේ නිවේදනය නිකුත් කර ඇත. වහාම ඉවත් වන්න.',
          ta: '24 மணி நேரத்தில் 165 மி.மீ மழை பதிவாகியுள்ளது. முவகம மற்றும் ஹிதெல்லன சரிவுகளுக்கு NBRO நிலை 3 சிவப்பு வெளியேற்ற அறிவிப்பு விடுக்கப்பட்டுள்ளது.',
        },
        smsPreview: {
          en: 'NBRO RED: Level 3 Landslide evacuation in Muwagama & Hidellana. Leave steep slopes now for St. Aloysius School.',
          si: 'NBRO රතු: මුවගම සහ හිදැල්ලන මට්ටම 3 නායයෑම් අනතුර. වහාම ශාන්ත ඇලෝසියස් විද්‍යාලයට යන්න.',
          ta: 'NBRO சிவப்பு: முவகம, ஹிதெல்லன நிலை 3 மண்சரிவு எச்சரிக்கை. உடனே புனித அலோசியஸ் பாடசாலைக்கு செல்லவும்.',
        },
        recommendedAction: {
          en: 'Do not sleep or shelter next to steep retaining walls or cut slopes.',
          si: 'උස් පැති බැමි හෝ කැපූ කඳු බෑවුම් අසල රැඳී නොසිටින්න.',
          ta: 'செங்குத்தான மண் சரிவுகள் மற்றும் தடுப்புச் சுவர்கள் அருகில் தங்க வேண்டாம்.',
        },
      },
      {
        id: 'rtp-alert-3',
        area: 'ratnapura',
        hazardType: 'road',
        ...SEVERITY_META[3],
        verified: true,
        issuerBadge: 'DMC & RDA',
        issuer: {
          en: 'DMC & Road Development Authority (RDA)',
          si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය සහ මාර්ග සංවර්ධන අධිකාරිය',
          ta: 'DMC மற்றும் வீதி அபிவிருத்தி அதிகாரசபை',
        },
        updatedAt: '2026-11-30T09:10:00+05:30',
        updatedAtLabel: {
          en: 'Updated 09:10 AM today',
          si: 'අද පෙ.ව. 09:10 ට යාවත්කාලීන කළා',
          ta: 'இன்று காலை 09:10 இற்கு புதுப்பிக்கப்பட்டது',
        },
        title: {
          en: 'Main Bridge (A4 Kalu Ganga) Closed',
          si: 'ප්‍රධාන පාලම (A4 කළු ගඟ) වසා ඇත',
          ta: 'பிரதான பாலம் (A4 களு கங்கை) மூடப்பட்டுள்ளது',
        },
        bulletin: {
          en: 'Main Bridge on A4 near Ratnapura Town is closed due to high river current and submerged approach roads. Detour via elevated Temple Road.',
          si: 'වේගවත් ගං දිය සහ ප්‍රවේශ මාර්ග යටවීම නිසා රත්නපුර A4 ප්‍රධාන පාලම වසා ඇත. උස් පන්සල පාර විකල්ප මග ලෙස භාවිතා කරන්න.',
          ta: 'ஆற்று வெள்ளம் மற்றும் அணுகு வீதி மூழ்கியதால் இரத்தினபுரி A4 பிரதான பாலம் மூடப்பட்டுள்ளது. கோவில் வீதி மாற்று வழியை பயன்படுத்தவும்.',
        },
        smsPreview: {
          en: 'RDA RED: Ratnapura Main Bridge (A4) closed. Use elevated Temple Road detour to New Town.',
          si: 'RDA රතු: රත්නපුර ප්‍රධාන පාලම (A4) වසා ඇත. උස් පන්සල පාරෙන් නව නගරයට යන්න.',
          ta: 'RDA சிவப்பு: இரத்தினபுரி பிரதான பாலம் (A4) மூடல். கோவில் வீதி வழியாக புதிய நகரம் செல்லவும்.',
        },
        recommendedAction: {
          en: 'Follow Temple Road high-ground route to reach Public Hall or St. Aloysius School.',
          si: 'මහජන ශාලාවට හෝ ශාන්ත ඇලෝසියස් විද්‍යාලයට යාමට පන්සල පාර උස් මාර්ගය ගන්න.',
          ta: 'பொது மண்டபம் அல்லது புனித அலோசியஸ் பாடசாலைக்கு செல்ல கோவில் வீதியை பயன்படுத்தவும்.',
        },
      },
    ],
    hazardZones: [
      buildPolygonZone({
        id: 'rtp-zone-flood-1',
        hazardType: 'flood',
        level: 3,
        name: {
          en: 'Kalu Ganga Town & Angammana Floodplain',
          si: 'කළු ගඟ නගර සහ අංගම්මන ගංවතුර කලාපය',
          ta: 'களு கங்கை நகர மற்றும் அங்கம்மன வெள்ளப் பகுதி',
        },
        description: {
          en: 'Deep river flooding covering lower bazaar streets and A4 bridge approaches.',
          si: 'පහළ නගර වීදි සහ A4 පාලමේ ප්‍රවේශ මාර්ග ගැඹුරු ගංවතුරෙන් යටවී ඇත.',
          ta: 'கீழ் கடைத்தெரு மற்றும் A4 பால அணுகு வீதிகள் ஆழமான வெள்ளத்தில் மூழ்கியுள்ளன.',
        },
        waterDepthLabel: {
          en: 'Water depth: 1.4 m – 2.2 m',
          si: 'ජල ගැඹුර: මීටර් 1.4 – 2.2',
          ta: 'நீர் ஆழம்: 1.4 மீ – 2.2 மீ',
        },
        coordinates: [
          [6.6838, 80.3945],
          [6.6836, 80.4025],
          [6.6786, 80.4028],
          [6.6778, 80.3948],
        ],
      }),
      buildPolygonZone({
        id: 'rtp-zone-landslide-1',
        hazardType: 'landslide',
        level: 3,
        name: {
          en: 'Muwagama–Hidellana Unstable Hillslope',
          si: 'මුවගම–හිදැල්ලන අස්ථාවර කඳු බෑවුම',
          ta: 'முவகம–ஹிதெல்லன ஆபத்தான மலைச்சரிவு',
        },
        description: {
          en: 'NBRO Level 3 Red Evacuation zone due to heavy ground saturation.',
          si: 'අධික පස් තෙතමනය නිසා NBRO මට්ටම 3 රතු ඉවත්වීමේ කලාපයකි.',
          ta: 'அதிக மண் ஈரப்பதம் காரணமாக NBRO நிலை 3 சிவப்பு வெளியேற்ற பகுதி.',
        },
        waterDepthLabel: {
          en: 'Rainfall trigger: 165+ mm in 24h',
          si: 'වර්ෂාපතනය: පැය 24 තුළ මි.මී. 165+',
          ta: 'மழை அளவு: 24 மணி நேரத்தில் 165+ மி.மீ',
        },
        coordinates: [
          [6.6872, 80.3886],
          [6.6878, 80.3932],
          [6.6838, 80.3934],
          [6.6832, 80.3888],
        ],
      }),
    ],
    blockedRoads: [
      {
        id: 'rtp-road-a4',
        ...SEVERITY_META[3],
        roadName: {
          en: 'Main Bridge (A4 Kalu Ganga Bridge)',
          si: 'ප්‍රධාන පාලම (A4 කළු ගඟ පාලම)',
          ta: 'பிரதான பாலம் (A4 களு கங்கை பாலம்)',
        },
        statusLabel: {
          en: 'CLOSED • FLOODED',
          si: 'වසා ඇත • ගංවතුර',
          ta: 'மூடல் • வெள்ளம்',
        },
        reason: {
          en: 'Bridge approaches submerged by 1.5 m fast-moving river water',
          si: 'පාලම දෙපස මාර්ග මීටර් 1.5 ක් වේගවත් ගං දියෙන් යටවී ඇත',
          ta: 'பாலத்தின் இரு புறமும் 1.5 மீ ஆழத்திற்கு வெள்ளம் பாய்கிறது',
        },
        detourHint: {
          en: 'Detour via Temple Road & New Town High Road',
          si: 'පන්සල පාර සහ නව නගර උස් මාර්ගය හරහා යන්න',
          ta: 'கோவில் வீதி மற்றும் புதிய நகர உயர் வீதி வழியாக செல்லவும்',
        },
        coords: { lat: 6.6805, lng: 80.3982 },
        polyline: ratnapuraBlockedPolyline,
      },
    ],
    gnDivisions: [
      {
        id: 'gn-165',
        gnCode: 'GN 165',
        name: { en: 'Muwagama', si: 'මුවගම', ta: 'முவகம' },
        ...SEVERITY_META[3],
        statusNote: {
          en: 'Flood & Landslide Red • Evacuate now',
          si: 'ගංවතුර සහ නායයෑම් රතු • වහාම ඉවත් වන්න',
          ta: 'வெள்ளம் & மண்சரிவு சிவப்பு • உடனே வெளியேறவும்',
        },
      },
      {
        id: 'gn-166',
        gnCode: 'GN 166',
        name: { en: 'Angammana', si: 'අංගම්මන', ta: 'அங்கம்மன' },
        ...SEVERITY_META[3],
        statusNote: {
          en: 'Severe flood • Main Bridge closed',
          si: 'දැඩි ගංවතුර • ප්‍රධාන පාලම වසා ඇත',
          ta: 'கடும் வெள்ளம் • பிரதான பாலம் மூடல்',
        },
      },
      {
        id: 'gn-168',
        gnCode: 'GN 168',
        name: { en: 'Hidellana', si: 'හිදැල්ලන', ta: 'ஹிதெல்லன' },
        ...SEVERITY_META[2],
        statusNote: {
          en: 'Slope alert • Move to high school hall',
          si: 'බෑවුම් අනතුර • පාසල් ශාලාවට යන්න',
          ta: 'சரிவு எச்சரிக்கை • பாடசாலை மண்டபம் செல்லவும்',
        },
      },
      {
        id: 'gn-163',
        gnCode: 'GN 163',
        name: {
          en: 'Ratnapura New Town',
          si: 'රත්නපුර නව නගරය',
          ta: 'இரத்தினபுரி புதிய நகரம்',
        },
        ...SEVERITY_META[1],
        statusNote: {
          en: 'Safe high ground • Shelters open',
          si: 'ආරක්ෂිත උස් බිම • මධ්‍යස්ථාන විවෘතයි',
          ta: 'பாதுகாப்பான உயர்ந்த இடம் • முகாம்கள் திறந்துள்ளன',
        },
      },
    ],
    shelters: ratnapuraShelters,
    routes: {
      'ratnapura-public-hall': buildRouteEntry({
        shelter: ratnapuraShelters[0],
        origin: ratnapuraOrigin,
        warningBanner: ratnapuraWarningBanner,
        blockedRoutePolyline: ratnapuraBlockedPolyline,
        blockedMarker: ratnapuraBlockedMarker,
        safeRoutePolyline: [
          [6.6826, 80.399],
          [6.6844, 80.3988],
          [6.6858, 80.3981],
          [6.6868, 80.3978],
        ],
        steps: [
          {
            stepNumber: 1,
            instruction: {
              en: 'Move north away from A4 Main Bridge onto Temple Road.',
              si: 'A4 ප්‍රධාන පාලමෙන් ඉවතට උතුරු දෙසින් පන්සල පාරට හැරෙන්න.',
              ta: 'A4 பிரதான பாலத்திலிருந்து விலகி வடக்கு நோக்கி கோவில் வீதிக்கு திரும்பவும்.',
            },
          },
          {
            stepNumber: 2,
            instruction: {
              en: 'Walk uphill for 450 m past the Maha Saman Devalaya turnoff.',
              si: 'මහා සමන් දේවාල හැරවුම පසු කර මීටර් 450 ක් ඉහළට යන්න.',
              ta: 'மகா சமன் தேவாலய திருப்பத்தை தாண்டி 450 மீ மேல்நோக்கி செல்லவும்.',
            },
          },
          {
            stepNumber: 3,
            instruction: {
              en: 'Reach Ratnapura New Town plateau and enter Ratnapura Public Hall.',
              si: 'රත්නපුර නව නගර උස් බිමට ළඟා වී රත්නපුර මහජන ශාලාවට පිවිසෙන්න.',
              ta: 'இரத்தினபுரி புதிய நகர உயர்ந்த பகுதியை அடைந்து பொது மண்டபத்தில் நுழையவும்.',
            },
          },
        ],
      }),
      'ratnapura-st-aloysius': buildRouteEntry({
        shelter: ratnapuraShelters[1],
        origin: ratnapuraOrigin,
        warningBanner: ratnapuraWarningBanner,
        blockedRoutePolyline: ratnapuraBlockedPolyline,
        blockedMarker: ratnapuraBlockedMarker,
        safeRoutePolyline: [
          [6.6826, 80.399],
          [6.6846, 80.3994],
          [6.6878, 80.4006],
          [6.6904, 80.4018],
        ],
        steps: [
          {
            stepNumber: 1,
            instruction: {
              en: 'Avoid Main Bridge and take Temple Road north toward New Town.',
              si: 'ප්‍රධාන පාලම මගහැර පන්සල පාරෙන් උතුරු දෙසින් නව නගරයට යන්න.',
              ta: 'பிரதான பாலத்தை தவிர்த்து கோவில் வீதி வழியாக வடக்கு நோக்கி புதிய நகரம் செல்லவும்.',
            },
          },
          {
            stepNumber: 2,
            instruction: {
              en: 'Continue past Ratnapura Public Hall onto Upper Hill Lane.',
              si: 'රත්නපුර මහජන ශාලාව පසු කර ඉහළ කඳු පටුමගට පිවිසෙන්න.',
              ta: 'இரத்தினபுரி பொது மண்டபத்தை தாண்டி மேல் மலை ஒழுங்கையில் செல்லவும்.',
            },
          },
          {
            stepNumber: 3,
            instruction: {
              en: 'Climb 400 m to St. Aloysius School main gate at 62 m elevation.',
              si: 'මීටර් 62 ක උසකින් පිහිටි ශාන්ත ඇලෝසියස් විද්‍යාල ප්‍රධාන ගේට්ටුවට මීටර් 400 ක් ඉහළට යන්න.',
              ta: '62 மீ உயரத்தில் உள்ள புனித அலோசியஸ் பாடசாலை பிரதான வாயிலுக்கு 400 மீ செல்லவும்.',
            },
          },
        ],
      }),
      'ratnapura-ferguson': buildRouteEntry({
        shelter: ratnapuraShelters[2],
        origin: ratnapuraOrigin,
        warningBanner: ratnapuraWarningBanner,
        blockedRoutePolyline: ratnapuraBlockedPolyline,
        blockedMarker: ratnapuraBlockedMarker,
        safeRoutePolyline: [
          [6.6826, 80.399],
          [6.6852, 80.3976],
          [6.6871, 80.3958],
          [6.6889, 80.3942],
        ],
        steps: [
          {
            stepNumber: 1,
            instruction: {
              en: 'Head north along Temple Road away from flooded Kalu Ganga banks.',
              si: 'ගංවතුර ඇති කළු ගඟ ඉවුරෙන් ඉවතට පන්සල පාර ඔස්සේ උතුරට යන්න.',
              ta: 'வெள்ளம் உள்ள களு கங்கை கரையிலிருந்து விலகி கோவில் வீதியில் வடக்கு நோக்கி செல்லவும்.',
            },
          },
          {
            stepNumber: 2,
            instruction: {
              en: 'Turn left onto Kospelawinna High Road before the Clock Tower.',
              si: 'ඔරලෝසු කණුවට පෙර කොස්පැලවින්න උස් පාරට වමට හැරෙන්න.',
              ta: 'மணிக்கூட்டு கோபுரத்திற்கு முன் கொஸ்பெலவின்ன உயர் வீதிக்கு இடதுபுறம் திரும்பவும்.',
            },
          },
          {
            stepNumber: 3,
            instruction: {
              en: 'Enter Ferguson High School Hall compound on safe elevated ground.',
              si: 'ආරක්ෂිත උස් බිමේ පිහිටි ෆර්ගියුසන් උසස් බාලිකා ශාලාවට ඇතුළු වන්න.',
              ta: 'பாதுகாப்பான உயர்ந்த நிலத்தில் உள்ள பெர்குசன் உயர் பாடசாலை மண்டபத்திற்குள் நுழையவும்.',
            },
          },
        ],
      }),
    },
  },
};

export const OFFLINE_SAFETY_DATA: {
  immediateActions: {
    flood: SafetyActionStep[];
    landslide: SafetyActionStep[];
  };
  goBagChecklist: GoBagItem[];
  emergencyContacts: EmergencyContact[];
} = {
  immediateActions: {
    flood: [
      {
        id: 'flood-step-1',
        stepNumber: 1,
        icon: 'power',
        title: {
          en: 'Switch off electricity and gas',
          si: 'විදුලිය සහ ගෑස් වසා දමන්න',
          ta: 'மின்சாரம் மற்றும் எரிவாயுவை நிறுத்தவும்',
        },
        detail: {
          en: 'Turn off the main breaker and gas cylinder valve before water enters the house.',
          si: 'නිවසට ජලය ඇතුළු වීමට පෙර ප්‍රධාන විදුලි ස්විචය සහ ගෑස් සිලින්ඩරය වසා දමන්න.',
          ta: 'வீட்டிற்குள் நீர் புகும் முன் பிரதான மின் சுவிட்ச் மற்றும் எரிவாயு சிலிண்டரை மூடவும்.',
        },
      },
      {
        id: 'flood-step-2',
        stepNumber: 2,
        icon: 'bag',
        title: {
          en: 'Grab your waterproof Go-Bag',
          si: 'ජලය නොයන හදිසි බෑගය ගන්න',
          ta: 'நீர் புகாத அவசர பையை எடுக்கவும்',
        },
        detail: {
          en: 'Take water, medicines, ID cards, and fully charged phone with power bank.',
          si: 'පානීය ජලය, ඖෂධ, හැඳුනුම්පත් සහ ආරෝපිත දුරකථනය රැගෙන යන්න.',
          ta: 'குடிநீர், மருந்துகள், அடையாள அட்டை மற்றும் சார்ஜ் செய்த தொலைபேசியை எடுத்து செல்லவும்.',
        },
      },
      {
        id: 'flood-step-3',
        stepNumber: 3,
        icon: 'uphill',
        title: {
          en: 'Move to high ground early',
          si: 'කලින්ම උස් බිමකට යන්න',
          ta: 'முன்கூட்டியே உயர்ந்த இடத்திற்கு செல்லவும்',
        },
        detail: {
          en: 'Leave before roads flood. Help elderly neighbours, children, and persons with disabilities.',
          si: 'මාර්ග යටවීමට පෙර පිටත් වන්න. වැඩිහිටියන්ට, දරුවන්ට සහ ආබාධිත අයට උදව් කරන්න.',
          ta: 'வீதிகள் மூழ்கும் முன் புறப்படவும். முதியோர், குழந்தைகள் மற்றும் மாற்றுத்திறனாளிகளுக்கு உதவவும்.',
        },
      },
      {
        id: 'flood-step-4',
        stepNumber: 4,
        icon: 'warning',
        title: {
          en: 'Never walk or drive in moving water',
          si: 'ගලා යන ජලය හරහා නොයන්න',
          ta: 'பாயும் வெள்ளத்தில் நடக்கவோ ஓட்டவோ வேண்டாம்',
        },
        detail: {
          en: 'Just 15 cm of fast water can knock you down. Avoid submerged bridges and open drains.',
          si: 'සෙ.මී. 15 ක වේගවත් ජලයෙන් පවා ඔබව ඇද වැටිය හැක. යටවූ පාලම් සහ කාණු වලින් වළකින්න.',
          ta: '15 செ.மீ வேகமான நீரே உங்களை தள்ளிவிடக்கூடும். மூழ்கிய பாலங்கள் மற்றும் வடிகால்களை தவிர்க்கவும்.',
        },
      },
      {
        id: 'flood-step-5',
        stepNumber: 5,
        icon: 'radio',
        title: {
          en: 'Follow DMC & Police instructions',
          si: 'ආපදා කළමනාකරණ සහ පොලිස් උපදෙස් පිළිපදින්න',
          ta: 'DMC மற்றும் பொலிஸ் அறிவுறுத்தல்களை பின்பற்றவும்',
        },
        detail: {
          en: 'Stay at the official shelter until DMC declares your area safe to return.',
          si: 'නැවත පැමිණීම ආරක්ෂිත බව DMC දැනුම් දෙන තුරු නිල මධ්‍යස්ථානයේ රැඳී සිටින්න.',
          ta: 'மீண்டும் திரும்புவது பாதுகாப்பானது என DMC அறிவிக்கும் வரை அதிகாரப்பூர்வ முகாமில் தங்கவும்.',
        },
      },
    ],
    landslide: [
      {
        id: 'landslide-step-1',
        stepNumber: 1,
        icon: 'eye',
        title: {
          en: 'Watch for early slope warning signs',
          si: 'නායයෑමේ පෙර ලකුණු ගැන විමසිලිමත් වන්න',
          ta: 'மண்சரிவு முன் அறிகுறிகளை கவனிக்கவும்',
        },
        detail: {
          en: 'Look for new wall or floor cracks, muddy spring water, tilting trees, or doors sticking.',
          si: 'බිත්ති හෝ බිම ඉරිතැලීම්, මඩ වතුර උල්පත්, ගස් ඇලවීම් හෝ දොරවල් හිරවීම ගැන බලන්න.',
          ta: 'சுவர் அல்லது தரை விரிசல், சேற்று நீர் ஊற்று, மரம் சாய்தல் அல்லது கதவு அடைப்பதை கவனிக்கவும்.',
        },
      },
      {
        id: 'landslide-step-2',
        stepNumber: 2,
        icon: 'run',
        title: {
          en: 'Evacuate downhill slopes immediately',
          si: 'බෑවුම් නිවාසවලින් වහාම ඉවත් වන්න',
          ta: 'சரிவான வீடுகளில் இருந்து உடனே வெளியேறவும்',
        },
        detail: {
          en: 'Do not wait to pack heavy furniture. Move out as soon as NBRO issues Level 2 or Level 3.',
          si: 'බර බඩු ඇසිරීමට රැඳී නොසිටින්න. NBRO මට්ටම 2 හෝ 3 නිකුත් වූ වහාම පිටවන්න.',
          ta: 'கனமான பொருட்களை எடுக்க காத்திருக்காதீர்கள். NBRO நிலை 2 அல்லது 3 வந்தவுடன் வெளியேறவும்.',
        },
      },
      {
        id: 'landslide-step-3',
        stepNumber: 3,
        icon: 'alert',
        title: {
          en: 'Alert neighbours by shouting or whistle',
          si: 'අසල්වැසියන්ට හඬ නගා හෝ නළාවෙන් දන්වන්න',
          ta: 'அயலவர்களுக்கு சத்தமிட்டு அல்லது விசில் மூலம் எச்சரிக்கவும்',
        },
        detail: {
          en: 'Warn nearby families on the same hillside, especially elderly residents at night.',
          si: 'එකම කඳු බෑවුමේ සිටින අසල්වැසි පවුල්වලට, විශේෂයෙන් රාත්‍රියේ වැඩිහිටියන්ට දන්වන්න.',
          ta: 'அதே மலையில் உள்ள அண்டை குடும்பங்களுக்கு, குறிப்பாக இரவில் முதியோருக்கு தகவல் தெரிவிக்கவும்.',
        },
      },
      {
        id: 'landslide-step-4',
        stepNumber: 4,
        icon: 'route',
        title: {
          en: 'Move sideways away from slide paths',
          si: 'නායයෑම් මාර්ගයෙන් පැත්තකට ඉවත් වන්න',
          ta: 'மண்சரிவு பாதையில் இருந்து பக்கவாட்டில் விலகவும்',
        },
        detail: {
          en: 'Stay away from steep rock cuts, stream gullies, and retaining walls.',
          si: 'කැපූ ගල් බෑවුම්, දිය පහරවල් සහ පැති බැමි අසලින් ඈත් වී සිටින්න.',
          ta: 'செங்குத்தான பாறை வெட்டுக்கள், ஓடைகள் மற்றும் தடுப்புச் சுவர்களில் இருந்து விலகி இருக்கவும்.',
        },
      },
      {
        id: 'landslide-step-5',
        stepNumber: 5,
        icon: 'phone',
        title: {
          en: 'Report ground cracks to 117 or NBRO',
          si: 'පොළොව ඉරිතැලීම් 117 හෝ NBRO වෙත දන්වන්න',
          ta: 'நில விரிசல்களை 117 அல்லது NBRO இற்கு தெரிவிக்கவும்',
        },
        detail: {
          en: 'Do not return home until NBRO geologists inspect the slope and declare it safe.',
          si: 'NBRO භූ විද්‍යාඥයින් පරීක්ෂා කර ආරක්ෂිත බව තහවුරු කරන තුරු නිවසට නොඑන්න.',
          ta: 'NBRO புவியியலாளர்கள் சரிவை ஆய்வு செய்து பாதுகாப்பானது என கூறும் வரை வீடு திரும்பாதீர்கள்.',
        },
      },
    ],
  },
  goBagChecklist: [
    {
      id: 'gobag-1',
      itemNumber: 1,
      icon: 'water',
      essential: true,
      title: {
        en: 'Drinking Water & Dry Rations (3 Days)',
        si: 'පානීය ජලය සහ වියළි ආහාර (දින 3 කට)',
        ta: 'குடிநீர் மற்றும் உலர் உணவு (3 நாட்களுக்கு)',
      },
      detail: {
        en: 'Sealed water bottles (2 L per person/day), biscuits, dates, and infant food.',
        si: 'මුද්‍රා තැබූ ජල බෝතල්, බිස්කට්, රටඉඳි සහ ළදරු ආහාර.',
        ta: 'மூடிய குடிநீர் போத்தல்கள், பிஸ்கட், பேரீச்சம்பழம் மற்றும் குழந்தை உணவு.',
      },
    },
    {
      id: 'gobag-2',
      itemNumber: 2,
      icon: 'document',
      essential: true,
      title: {
        en: 'NIC, Deeds & Family Documents (Waterproof)',
        si: 'හැඳුනුම්පත්, ඔප්පු සහ වැදගත් ලියකියවිලි',
        ta: 'அடையாள அட்டை, உறுதிகள் மற்றும் ஆவணங்கள்',
      },
      detail: {
        en: 'Keep National IDs, birth certificates, bank books, and prescriptions in a sealed plastic bag.',
        si: 'ජාතික හැඳුනුම්පත්, උප්පැන්න සහතික සහ බැංකු පොත් ජලය නොයන පොලිතින් බෑගයක දමන්න.',
        ta: 'தேசிய அடையாள அட்டை, பிறப்புச் சான்றிதழ், வங்கிப் புத்தகம் ஆகியவற்றை நீர் புகாத பையில் வைக்கவும்.',
      },
    },
    {
      id: 'gobag-3',
      itemNumber: 3,
      icon: 'medical',
      essential: true,
      title: {
        en: 'Essential Medicines & First-Aid Kit',
        si: 'අත්‍යවශ්‍ය ඖෂධ සහ ප්‍රථමාධාර කට්ටලය',
        ta: 'அத்தியாவசிய மருந்துகள் மற்றும் முதலுதவிப் பெட்டி',
      },
      detail: {
        en: 'Daily prescription drugs (diabetes, blood pressure, inhaler), bandages, ORS packets, and antiseptic.',
        si: 'දිනපතා ගන්නා ඖෂධ (දියවැඩියා, රුධිර පීඩන, ඉන්හේලර්), වෙළුම් පටි සහ ජීවනී පැකට්.',
        ta: 'தினசரி மருந்துகள் (நீரிழிவு, இரத்த அழுத்தம், இன்ஹேலர்), கட்டுகள் மற்றும் ORS பொட்டலங்கள்.',
      },
    },
    {
      id: 'gobag-4',
      itemNumber: 4,
      icon: 'flashlight',
      essential: true,
      title: {
        en: 'Torch, Charged Power Bank & Cash',
        si: 'විදුලි පන්දම, පවර් බෑන්ක් සහ මුදල්',
        ta: 'டார்ச், சார்ஜ் செய்த பவர் பேங்க் மற்றும் பணம்',
      },
      detail: {
        en: 'LED torch with spare batteries, USB phone cable, power bank, and small cash notes.',
        si: 'අමතර බැටරි සහිත විදුලි පන්දම, දුරකථන කේබලය, පවර් බෑන්ක් සහ කුඩා මුදල් නෝට්ටු.',
        ta: 'உதிரி பேட்டரியுடன் டார்ச், தொலைபேசி கேபிள், பவர் பேங்க் மற்றும் சிறிய பணத்தாள்கள்.',
      },
    },
    {
      id: 'gobag-5',
      itemNumber: 5,
      icon: 'clothes',
      essential: true,
      title: {
        en: 'Dry Clothes, Whistle & Raincoat',
        si: 'වියළි ඇඳුම්, නළාව සහ වැහි කබාය',
        ta: 'உலர் உடைகள், விசில் மற்றும் மழை அங்கி',
      },
      detail: {
        en: 'One change of warm dry clothes per person, emergency whistle for rescue signalling, and sanitary items.',
        si: 'එක් අයෙකුට වියළි ඇඳුම් කට්ටලයක්, ආධාර ඉල්ලීමට නළාවක් සහ සනීපාරක්ෂක ද්‍රව්‍ය.',
        ta: 'ஒருவருக்கு உலர் உடைகள், உதவி அழைக்க விசில் மற்றும் சுகாதாரப் பொருட்கள்.',
      },
    },
  ],
  emergencyContacts: [
    {
      id: 'contact-dmc',
      number: '117',
      name: {
        en: 'Disaster Management Centre (DMC)',
        si: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය (117)',
        ta: 'இடர் முகாமைத்துவ நிலையம் (117)',
      },
      role: {
        en: '24/7 Flood & Landslide Rescue Hotline',
        si: 'පැය 24 ගංවතුර සහ නායයෑම් හදිසි අංකය',
        ta: '24 மணி நேர வெள்ளம் மற்றும் மண்சரிவு உதவி எண்',
      },
    },
    {
      id: 'contact-ambulance',
      number: '1990',
      name: {
        en: 'Suwa Seriya Ambulance',
        si: 'සුව සැරිය ගිලන් රථ සේවය (1990)',
        ta: 'சுவ செரிய அம்புலன்ஸ் சேவை (1990)',
      },
      role: {
        en: 'Free Emergency Medical Ambulance',
        si: 'නොමිලේ හදිසි වෛද්‍ය ගිලන් රථ සේවය',
        ta: 'இலவச அவசர மருத்துவ அம்புலன்ஸ்',
      },
    },
    {
      id: 'contact-police',
      number: '119',
      name: {
        en: 'Sri Lanka Police Emergency',
        si: 'ශ්‍රී ලංකා පොලිස් හදිසි සේවය (119)',
        ta: 'இலங்கை பொலிஸ் அவசர சேவை (119)',
      },
      role: {
        en: 'Road Closures & Urgent Rescue Support',
        si: 'මාර්ග වසා දැමීම් සහ හදිසි ගලවා ගැනීමේ සහාය',
        ta: 'வீதி மூடல்கள் மற்றும் அவசர மீட்பு உதவி',
      },
    },
    {
      id: 'contact-nbro',
      number: '011-2588946',
      name: {
        en: 'NBRO Landslide Hotline',
        si: 'NBRO නායයෑම් හදිසි ඇමතුම් අංකය',
        ta: 'NBRO மண்சரிவு அவசர எண்',
      },
      role: {
        en: 'Report Ground Cracks & Slope Instability',
        si: 'පොළොව ඉරිතැලීම් සහ බෑවුම් අවදානම් දැනුම් දෙන්න',
        ta: 'நில விரிசல்கள் மற்றும் சரிவு அபாயங்களை தெரிவிக்கவும்',
      },
    },
  ],
};

export function getFallbackAreasResponse(): AreasResponse {
  const areas: AreaSummary[] = SUPPORTED_AREAS.map((key) => {
    const area = OFFLINE_AREAS_DATA[key];
    return {
      id: area.id,
      name: area.name,
      district: area.district,
      riverBasin: area.riverBasin,
      center: area.center,
      defaultZoom: area.defaultZoom,
      highestAlertLevel: area.highestAlertLevel,
      statusBadge: area.statusBadge,
      alertCount: area.alerts.length,
      shelterCount: area.shelters.length,
    };
  });

  return {
    lastSynced: OFFLINE_FALLBACK_SYNCED_ISO,
    areas,
  };
}

export function getFallbackAlertsResponse(areaId: AreaId): AlertsResponse {
  const area = OFFLINE_AREAS_DATA[areaId] ?? OFFLINE_AREAS_DATA.gampola;
  return {
    area: area.id,
    areaName: area.name,
    district: area.district,
    highestLevel: area.highestAlertLevel,
    lastSynced: OFFLINE_FALLBACK_SYNCED_ISO,
    alerts: area.alerts,
  };
}

export function getFallbackAffectedAreasResponse(
  areaId: AreaId
): AffectedAreasResponse {
  const area = OFFLINE_AREAS_DATA[areaId] ?? OFFLINE_AREAS_DATA.gampola;
  return {
    area: area.id,
    areaName: area.name,
    center: area.center,
    defaultZoom: area.defaultZoom,
    lastSynced: OFFLINE_FALLBACK_SYNCED_ISO,
    hazardZones: area.hazardZones,
    blockedRoads: area.blockedRoads,
    gnDivisions: area.gnDivisions,
  };
}

export function getFallbackSheltersResponse(areaId: AreaId): SheltersResponse {
  const area = OFFLINE_AREAS_DATA[areaId] ?? OFFLINE_AREAS_DATA.gampola;
  return {
    area: area.id,
    areaName: area.name,
    center: area.center,
    lastSynced: OFFLINE_FALLBACK_SYNCED_ISO,
    shelters: area.shelters,
  };
}

export function getFallbackRouteResponse(
  areaId: AreaId,
  shelterId?: string
): RouteResponse {
  const area = OFFLINE_AREAS_DATA[areaId] ?? OFFLINE_AREAS_DATA.gampola;
  const availableShelterIds = area.shelters.map((s) => s.id);
  const selectedId =
    shelterId && area.routes[shelterId] ? shelterId : availableShelterIds[0];
  const route = area.routes[selectedId];
  return {
    ...route,
    areaName: area.name,
    availableShelterIds,
    lastSynced: OFFLINE_FALLBACK_SYNCED_ISO,
  };
}

export function getFallbackSafetyResponse(): SafetyResponse {
  return {
    lastSynced: OFFLINE_FALLBACK_SYNCED_ISO,
    source: 'DMC & NBRO Sri Lanka',
    ...OFFLINE_SAFETY_DATA,
  };
}

export function buildOfflineSosResponse(
  payload: SosDispatchRequest
): SosDispatchResponse {
  const area = OFFLINE_AREAS_DATA[payload.area] ?? OFFLINE_AREAS_DATA.gampola;
  const suffix = String(Date.now()).slice(-3);
  const ticketId = `SR-OFF-${suffix}`;
  const timestamp = new Date().toISOString();
  const needsJoined = payload.urgentNeeds.join(', ');
  const lat = Number(payload.coords.lat.toFixed(6));
  const lng = Number(payload.coords.lng.toFixed(6));

  const cleanPhone = payload.phone?.trim() ?? '';
  const phoneSuffixEn = cleanPhone ? ` | Tel: ${cleanPhone}` : '';
  const phoneSuffixSi = cleanPhone ? ` | දු.ක: ${cleanPhone}` : '';
  const phoneSuffixTa = cleanPhone ? ` | எண்: ${cleanPhone}` : '';

  return {
    ticketId,
    status: 'QueuedOffline',
    statusLabel: {
      en: 'QUEUED OFFLINE • SEND VIA SMS 117',
      si: 'නොබැඳිව සුරැකිණි • SMS 117 මගින් යවන්න',
      ta: 'ஆஃப்லைனில் சேமிக்கப்பட்டது • SMS 117 மூலம் அனுப்பவும்',
    },
    timestamp,
    summary: {
      area: area.id,
      areaName: area.name,
      peopleCount: payload.peopleCount,
      urgentNeeds: payload.urgentNeeds,
      phone: cleanPhone,
      coords: { lat, lng },
      notes: payload.notes ?? null,
      smsFallbackText: {
        en: `SOS ${ticketId} | ${area.name.en} | People: ${payload.peopleCount} | Needs: ${needsJoined} | GPS: ${lat},${lng}${phoneSuffixEn}`,
        si: `SOS ${ticketId} | ${area.name.si} | පිරිස: ${payload.peopleCount} | අවශ්‍යතා: ${needsJoined} | GPS: ${lat},${lng}${phoneSuffixSi}`,
        ta: `SOS ${ticketId} | ${area.name.ta} | நபர்கள்: ${payload.peopleCount} | தேவைகள்: ${needsJoined} | GPS: ${lat},${lng}${phoneSuffixTa}`,
      },
    },
  };
}

