import type { Language } from '@/types/safereach';

export interface UiStrings {
  brandName: string;
  liveSynced: string;
  updatedPrefix: string;
  offlineSavedCopy: string;
  lastCheckedPrefix: string;
  tapToToggleOfflineHint: string;
  changeArea: string;
  latestTag: string;
  issuerPrefix: string;
  viewDetails: string;
  emergencyHelp: string;
  highContrastLabel: string;
  liveAlerts: string;
  affectedMap: string;
  sheltersRoutes: string;
  safetyGoBag: string;
  tileAlertsActiveSuffix: string;
  tileMapSubtitle: string;
  tileSheltersSubtitle: string;
  tileSafetySubtitle: string;
  selectAreaTitle: string;
  searchPlaceholder: string;
  confirmSelection: string;
  noAreasFound: string;
  closeModal: string;
  back: string;
  sosBarLabel: string;
  alertsScreenTitleSuffix: string;
  openAlert: string;
  recommendedAction: string;
  smsPreviewTitle: string;
  shareViaSms: string;
  shareAlert: string;
  close: string;
  noAlertsTitle: string;
  noAlertsSubtitle: string;
  smsShareTitle: string;
  stubComingSoon: string;
  stubActiveAreaLabel: string;
  affectedAreasTitle: string;
  osmLiveBadge: string;
  offlineVectorMapBadge: string;
  offlineVectorMapSavedBadge: string;
  mapLegendTitle: string;
  floodZoneLabel: string;
  landslideRiskLabel: string;
  roadClosedLabel: string;
  affectedSafetyNote: string;
  blockedRoadsTitle: string;
  detourPrefix: string;
  gnDivisionsTitle: string;
  searchGnPlaceholder: string;
  noGnDivisionsFound: string;
  viewShelters: string;
  riskHigh: string;
  riskModerate: string;
  riskSafe: string;
  clearSearch: string;
  safeSheltersTitle: string;
  filterAll: string;
  filterWheelchair: string;
  filterMedical: string;
  filterWater: string;
  filterPower: string;
  filterSanitation: string;
  filterFood: string;
  filtersBtn: string;
  filterSheltersTitle: string;
  applyFilters: string;
  resetLabel: string;
  clearFilters: string;
  sheltersAvailable: string;
  sheltersUnitLabel: string;
  shelterStatusOpen: string;
  shelterStatusNearFull: string;
  highGround: string;
  kmUnit: string;
  fullLabel: string;
  spacesAvailable: string;
  viewSafeRoute: string;
  callShelter: string;
  openInMaps: string;
  offlineMapsTitle: string;
  offlineMapsMessage: string;
  mapsOpenErrorTitle: string;
  mapsOpenErrorMessage: string;
  noSheltersMatchTitle: string;
  noSheltersMatchSubtitle: string;
  showAllShelters: string;
  resetFilters: string;
  routeToPrefix: string;
  safeDetourLabel: string;
  blockedRoadLabel: string;
  stepByStepDirections: string;
  offlineRouteMapBadge: string;
  offlineRouteMapSavedBadge: string;
  estimatedTimeLabel: string;
  startPointLabel: string;
  destinationShelterLabel: string;
  routeOfflineMapsMessage: string;
  routeMapsOpenErrorMessage: string;
  immediateActionsTab: string;
  goBagChecklistTab: string;
  floodSafetyLabel: string;
  landslideSafetyLabel: string;
  packedOfLabel: string;
  itemsPackedLabel: string;
  allItemsPacked: string;
  resetChecklist: string;
  availableOfflineTitle: string;
  availableOfflineNote: string;
  sosHeaderTitle: string;
  call117Title: string;
  call117Subtitle: string;
  call119Title: string;
  call119Subtitle: string;
  call1990Title: string;
  call1990Subtitle: string;
  sosRescueDetailsTitle: string;
  sosRescueDetailsHint: string;
  sosLocationLabel: string;
  sosAttachGps: string;
  sosLocatingGps: string;
  sosGpsAttached: string;
  sosGpsUnavailableNote: string;
  sosPeopleLabel: string;
  sosUrgentNeedsLabel: string;
  sosNeedFlooded: string;
  sosNeedMedical: string;
  sosNeedVulnerable: string;
  sosNeedEvacuation: string;
  sosDefaultNeed: string;
  sosPhoneLabel: string;
  sosPhonePlaceholder: string;
  sosSmsPreviewLabel: string;
  sosSmsPrefix: string;
  sosSmsPeopleTag: string;
  sosSmsNeedTag: string;
  sosSendSmsBtn: string;
  sosDispatchOnlineBtn: string;
  sosDispatchingBtn: string;
  sosDispatchedTitle: string;
  sosQueuedOfflineTitle: string;
  sosQueuedPrompt: string;
  sosTicketIdLabel: string;
  sosStatusLabel: string;
  sosStatusDispatched: string;
  sosStatusQueued: string;
  sosTimestampLabel: string;
  sosSendAnotherBtn: string;
  sosReturnHomeBtn: string;
  sosSmsFallbackTitle: string;
  sosSmsFallbackSubtitle: string;
  sosDialerUnavailableTitle: string;
  sosDialerUnavailableMessage: string;
  sosInvalidPhoneTitle: string;
  sosInvalidPhoneMessage: string;
  iceCardTitle: string;
  iceAddBtn: string;
  iceLocalHelper: string;
  iceCallBtn: string;
  iceSendSosSmsBtn: string;
  iceEditBtn: string;
  iceAlsoNotifyTemplate: string;
  iceModalAddTitle: string;
  iceModalEditTitle: string;
  iceNameLabel: string;
  iceNamePlaceholder: string;
  icePhoneLabel: string;
  icePhonePlaceholder: string;
  iceSaveBtn: string;
  iceCancelBtn: string;
  iceRemoveBtn: string;
  iceNameRequiredError: string;
  icePhoneInvalidError: string;
  iceSmsPrefix: string;
  iceSmsFallbackTitleTemplate: string;
  iceSmsFallbackSubtitleTemplate: string;
  iceFollowUpPromptTemplate: string;
  iceFollowUpBtnTemplate: string;
  screens: {
    alertsTitle: string;
    alertsSubtitle: string;
    affectedTitle: string;
    affectedSubtitle: string;
    sheltersTitle: string;
    sheltersSubtitle: string;
    routeTitle: string;
    routeSubtitle: string;
    safetyTitle: string;
    safetySubtitle: string;
    sosTitle: string;
    sosSubtitle: string;
  };
}

export const UI_STRINGS: Record<Language, UiStrings> = {
  en: {
    brandName: 'SafeReach',
    liveSynced: 'Live Synced',
    updatedPrefix: 'Updated',
    offlineSavedCopy: 'Offline: Saved copy',
    lastCheckedPrefix: 'Last checked',
    tapToToggleOfflineHint: 'Tap to toggle Offline Demo Mode',
    changeArea: 'Change area',
    latestTag: 'Latest',
    issuerPrefix: 'Issuer:',
    viewDetails: 'View Details',
    emergencyHelp: 'Emergency Help',
    highContrastLabel: 'Toggle high contrast mode',
    liveAlerts: 'Live Alerts',
    affectedMap: 'Affected Map',
    sheltersRoutes: 'Shelters & Routes',
    safetyGoBag: 'Safety & Go-Bag',
    tileAlertsActiveSuffix: 'active',
    tileMapSubtitle: 'Hazard zones',
    tileSheltersSubtitle: 'Safe centres',
    tileSafetySubtitle: '5-step kit',
    selectAreaTitle: 'Select Area',
    searchPlaceholder: 'Search district or city...',
    confirmSelection: 'Confirm Selection',
    noAreasFound: 'No matching districts or cities found.',
    closeModal: 'Close area selector',
    back: 'Back',
    sosBarLabel: 'Emergency',
    alertsScreenTitleSuffix: 'Alerts',
    openAlert: 'Open Alert',
    recommendedAction: 'Recommended Action',
    smsPreviewTitle: 'SMS Preview',
    shareViaSms: 'Share / Send via SMS',
    shareAlert: 'Share Alert',
    close: 'Close',
    noAlertsTitle: 'No active alerts',
    noAlertsSubtitle: 'No emergency bulletins are active for this area right now.',
    smsShareTitle: 'SafeReach Verified Alert',
    stubComingSoon:
      'Screen shell ready. Full interactive experience for this module will be connected next.',
    stubActiveAreaLabel: 'Active Area',
    affectedAreasTitle: 'Affected Areas',
    osmLiveBadge: 'OpenStreetMap (Live)',
    offlineVectorMapBadge: 'Offline Vector Map',
    offlineVectorMapSavedBadge: 'Offline Vector Map • Saved Copy',
    mapLegendTitle: 'Map Legend',
    floodZoneLabel: 'Flood Zone',
    landslideRiskLabel: 'Landslide Risk',
    roadClosedLabel: 'Road Closed',
    affectedSafetyNote:
      'Avoid low-lying flooded streets. Use marked safe routes to shelters.',
    blockedRoadsTitle: 'Closed Roads & Bridges',
    detourPrefix: 'Detour:',
    gnDivisionsTitle: 'Affected GN Divisions',
    searchGnPlaceholder: 'Search GN division or road...',
    noGnDivisionsFound: 'No matching GN divisions or roads found.',
    viewShelters: 'View Shelters',
    riskHigh: 'HIGH RISK',
    riskModerate: 'MODERATE',
    riskSafe: 'SAFE',
    clearSearch: 'Clear search',
    safeSheltersTitle: 'Safe Shelters',
    filterAll: 'All',
    filterWheelchair: 'Wheelchair Access',
    filterMedical: 'Medical / First Aid',
    filterWater: 'Clean Drinking Water',
    filterPower: 'Generator Power',
    filterSanitation: 'Toilets & Washrooms',
    filterFood: 'Hot Meals & Rations',
    filtersBtn: 'Filters',
    filterSheltersTitle: 'Filter Shelters',
    applyFilters: 'Apply Filters',
    resetLabel: 'Reset',
    clearFilters: 'Clear',
    sheltersAvailable: 'shelters available',
    sheltersUnitLabel: 'shelters',
    shelterStatusOpen: 'OPEN',
    shelterStatusNearFull: 'NEAR FULL',
    highGround: 'High Ground',
    kmUnit: 'km',
    fullLabel: 'Full',
    spacesAvailable: 'spaces available',
    viewSafeRoute: 'View Safe Route',
    callShelter: 'Call Shelter',
    openInMaps: 'Open in Maps',
    offlineMapsTitle: 'Live Maps Require Internet',
    offlineMapsMessage:
      'External OpenStreetMap directions require an internet connection. Tap "View Safe Route" to view your saved offline detour map and step-by-step guide.',
    mapsOpenErrorTitle: 'Could Not Open Maps',
    mapsOpenErrorMessage:
      'Unable to launch external OpenStreetMap directions on this device. Please use "View Safe Route" instead.',
    noSheltersMatchTitle: 'No shelters match selected filters',
    noSheltersMatchSubtitle:
      'No verified shelters in this area offer all selected facilities together. Reset filters to view every safe shelter.',
    showAllShelters: 'Show All Shelters',
    resetFilters: 'Reset Filters',
    routeToPrefix: 'Route to',
    safeDetourLabel: 'Safe Detour',
    blockedRoadLabel: 'Blocked Road',
    stepByStepDirections: 'Step-by-Step Directions',
    offlineRouteMapBadge: 'Offline Route Map',
    offlineRouteMapSavedBadge: 'Offline Route Map • Saved Copy',
    estimatedTimeLabel: 'Estimated Time',
    startPointLabel: 'You / Area Center',
    destinationShelterLabel: 'Destination Shelter',
    routeOfflineMapsMessage:
      'External OpenStreetMap directions require an internet connection. Your saved offline route map and numbered step-by-step directions above are ready to guide you safely.',
    routeMapsOpenErrorMessage:
      'Unable to launch external OpenStreetMap directions on this device. Please follow the verified detour map and numbered steps above.',
    immediateActionsTab: 'Immediate Actions',
    goBagChecklistTab: 'Go-Bag Checklist',
    floodSafetyLabel: 'Flood Safety',
    landslideSafetyLabel: 'Landslide Safety',
    packedOfLabel: 'of',
    itemsPackedLabel: 'items packed',
    allItemsPacked: 'All essential items packed!',
    resetChecklist: 'Reset Checklist',
    availableOfflineTitle: 'Available Offline',
    availableOfflineNote:
      'This safety guide and your Go-Bag checklist stay saved on your device for offline emergencies.',
    sosHeaderTitle: 'Emergency SOS',
    call117Title: 'CALL 117',
    call117Subtitle: 'Disaster Management Centre (DMC)',
    call119Title: 'CALL 119',
    call119Subtitle: 'Police Emergency',
    call1990Title: 'CALL 1990',
    call1990Subtitle: 'Suwa Seriya Ambulance',
    sosRescueDetailsTitle: 'Emergency Dispatch & Offline SMS Rescue',
    sosRescueDetailsHint:
      'Verify location, people count, and urgent needs before sending.',
    sosLocationLabel: 'Active Area',
    sosAttachGps: 'Attach GPS',
    sosLocatingGps: 'Locating...',
    sosGpsAttached: 'GPS Attached',
    sosGpsUnavailableNote: 'GPS unavailable — keeping selected area name',
    sosPeopleLabel: 'People Needing Help',
    sosUrgentNeedsLabel: 'Urgent Needs',
    sosNeedFlooded: 'Flooded / Trapped',
    sosNeedMedical: 'Medical Emergency',
    sosNeedVulnerable: 'Elderly / Children',
    sosNeedEvacuation: 'Need Evacuation',
    sosDefaultNeed: 'Immediate Rescue',
    sosPhoneLabel: 'Callback Phone (Optional)',
    sosPhonePlaceholder: '07X XXX XXXX',
    sosSmsPreviewLabel: 'SMS Message Preview',
    sosSmsPrefix: 'SOS: Need help at',
    sosSmsPeopleTag: 'People:',
    sosSmsNeedTag: 'Need:',
    sosSendSmsBtn: 'Send Emergency SMS (Works Offline)',
    sosDispatchOnlineBtn: 'Dispatch Online SOS',
    sosDispatchingBtn: 'Dispatching SOS...',
    sosDispatchedTitle: 'SOS Dispatched',
    sosQueuedOfflineTitle: 'Queued (Offline)',
    sosQueuedPrompt:
      'Offline Mode is active or the rescue server is unreachable. Tap Send Emergency SMS immediately to reach DMC 117 over cellular SMS.',
    sosTicketIdLabel: 'Ticket ID',
    sosStatusLabel: 'Status',
    sosStatusDispatched: 'Dispatched',
    sosStatusQueued: 'Queued (Offline)',
    sosTimestampLabel: 'Timestamp',
    sosSendAnotherBtn: 'Send Another SOS',
    sosReturnHomeBtn: 'Return Home',
    sosSmsFallbackTitle: 'Ready-to-Send SMS (117)',
    sosSmsFallbackSubtitle:
      'SMS composer is unavailable on this browser or simulator. Send this message to 117:',
    sosDialerUnavailableTitle: 'Phone Dialer Unavailable',
    sosDialerUnavailableMessage:
      'Unable to launch the phone dialer on this device. Please dial:',
    sosInvalidPhoneTitle: 'Check Callback Number',
    sosInvalidPhoneMessage:
      'Enter a valid 9 to 15 digit phone number, or leave the field blank.',
    iceCardTitle: 'Personal Emergency Contact',
    iceAddBtn: 'Add Personal Emergency Contact',
    iceLocalHelper: 'Saved locally on this device for offline emergencies',
    iceCallBtn: 'Call',
    iceSendSosSmsBtn: 'Send SOS SMS',
    iceEditBtn: 'Edit',
    iceAlsoNotifyTemplate: 'Also notify {name} via SMS',
    iceModalAddTitle: 'Add Personal Emergency Contact',
    iceModalEditTitle: 'Edit Personal Emergency Contact',
    iceNameLabel: 'Contact Name',
    iceNamePlaceholder: 'Amma / Family',
    icePhoneLabel: 'Phone Number',
    icePhonePlaceholder: '07X XXX XXXX',
    iceSaveBtn: 'Save',
    iceCancelBtn: 'Cancel',
    iceRemoveBtn: 'Remove Contact',
    iceNameRequiredError: 'Enter a contact name.',
    icePhoneInvalidError:
      'Enter a valid Sri Lankan phone number (e.g., 077 123 4567 or +94 77 123 4567).',
    iceSmsPrefix: 'EMERGENCY SOS: I need help at',
    iceSmsFallbackTitleTemplate: 'Ready-to-Send SMS ({recipients})',
    iceSmsFallbackSubtitleTemplate:
      'SMS composer is unavailable on this browser or simulator. Send this message to {recipients}:',
    iceFollowUpPromptTemplate:
      'If your messaging app only added 117, tap below to also send the SOS SMS to {name}.',
    iceFollowUpBtnTemplate: 'Send SOS SMS to {name}',
    screens: {
      alertsTitle: 'Live Alerts',
      alertsSubtitle: 'Verified DMC, NBRO & Met Dept bulletins',
      affectedTitle: 'Affected Map',
      affectedSubtitle: 'OpenStreetMap hazard zones & closed roads',
      sheltersTitle: 'Shelters & Routes',
      sheltersSubtitle: 'Nearest verified high-ground safe centres',
      routeTitle: 'Route to Shelter',
      routeSubtitle: 'Safe detour navigation avoiding flooded roads',
      safetyTitle: 'Safety & Go-Bag',
      safetySubtitle: '5-step emergency actions & checklist',
      sosTitle: 'SOS • Emergency 117',
      sosSubtitle: 'Direct rescue dispatch & offline SMS 117 fallback',
    },
  },
  si: {
    brandName: 'SafeReach',
    liveSynced: 'සජීවී සමමුහුර්තයි',
    updatedPrefix: 'යාවත්කාලීන කළේ',
    offlineSavedCopy: 'නොබැඳි: සුරැකි පිටපත',
    lastCheckedPrefix: 'අවසන් පරීක්ෂාව',
    tapToToggleOfflineHint: 'නොබැඳි ආදර්ශන ප්‍රකාරය මාරු කිරීමට තට්ටු කරන්න',
    changeArea: 'ප්‍රදේශය මාරු කරන්න',
    latestTag: 'නවතම',
    issuerPrefix: 'නිකුත් කළේ:',
    viewDetails: 'විස්තර බලන්න',
    emergencyHelp: 'හදිසි උපකාර',
    highContrastLabel: 'ඉහළ පරස්පර ප්‍රකාරය මාරු කරන්න',
    liveAlerts: 'සජීවී අනතුරු ඇඟවීම්',
    affectedMap: 'බලපෑම් සිතියම',
    sheltersRoutes: 'රැඳවුම් සහ මාර්ග',
    safetyGoBag: 'ආරක්ෂාව සහ හදිසි බෑගය',
    tileAlertsActiveSuffix: 'සක්‍රීයයි',
    tileMapSubtitle: 'අවදානම් කලාප',
    tileSheltersSubtitle: 'ආරක්ෂිත මධ්‍යස්ථාන',
    tileSafetySubtitle: 'පියවර 5 කට්ටලය',
    selectAreaTitle: 'ප්‍රදේශය තෝරන්න',
    searchPlaceholder: 'දිස්ත්‍රික්කය හෝ නගරය සොයන්න...',
    confirmSelection: 'තේරීම තහවුරු කරන්න',
    noAreasFound: 'ගැලපෙන දිස්ත්‍රික්ක හෝ නගර හමු නොවීය.',
    closeModal: 'ප්‍රදේශ තේරීම වසන්න',
    back: 'ආපසු',
    sosBarLabel: 'හදිසි උදව්',
    alertsScreenTitleSuffix: 'අනතුරු ඇඟවීම්',
    openAlert: 'නිවේදනය විවෘත කරන්න',
    recommendedAction: 'නිර්දේශිත ක්‍රියාමාර්ගය',
    smsPreviewTitle: 'SMS පෙරදසුන',
    shareViaSms: 'SMS මගින් බෙදාගන්න / යවන්න',
    shareAlert: 'අනතුරු ඇඟවීම බෙදාගන්න',
    close: 'වසන්න',
    noAlertsTitle: 'සක්‍රීය අනතුරු ඇඟවීම් නැත',
    noAlertsSubtitle: 'මෙම ප්‍රදේශය සඳහා දැනට හදිසි නිවේදන කිසිවක් නොමැත.',
    smsShareTitle: 'SafeReach තහවුරු කළ අනතුරු ඇඟවීම',
    stubComingSoon:
      'තිර රාමුව සූදානම්. මෙම කොටස සඳහා සම්පූර්ණ අන්තර්ක්‍රියාකාරී අත්දැකීම ඊළඟට සම්බන්ධ කෙරේ.',
    stubActiveAreaLabel: 'සක්‍රීය ප්‍රදේශය',
    affectedAreasTitle: 'බලපෑමට ලක්වූ ප්‍රදේශ',
    osmLiveBadge: 'OpenStreetMap (සජීවී)',
    offlineVectorMapBadge: 'නොබැඳි දෛශික සිතියම',
    offlineVectorMapSavedBadge: 'නොබැඳි දෛශික සිතියම • සුරැකි පිටපත',
    mapLegendTitle: 'සිතියම් සංකේත',
    floodZoneLabel: 'ගංවතුර කලාපය',
    landslideRiskLabel: 'නායයෑම් අවදානම',
    roadClosedLabel: 'මාර්ගය වසා ඇත',
    affectedSafetyNote:
      'ජලයෙන් යටවූ පහත් මාර්ග මගහරින්න. රැඳවුම් මධ්‍යස්ථාන වෙත සලකුණු කළ ආරක්ෂිත මාර්ග භාවිතා කරන්න.',
    blockedRoadsTitle: 'වසා ඇති මාර්ග සහ පාලම්',
    detourPrefix: 'විකල්ප මග:',
    gnDivisionsTitle: 'බලපෑමට ලක්වූ ග්‍රාම නිලධාරී වසම්',
    searchGnPlaceholder: 'ග්‍රාම නිලධාරී වසම හෝ මාර්ගය සොයන්න...',
    noGnDivisionsFound: 'ගැලපෙන ග්‍රාම නිලධාරී වසම් හෝ මාර්ග හමු නොවීය.',
    viewShelters: 'රැඳවුම් මධ්‍යස්ථාන බලන්න',
    riskHigh: 'අධි අවදානම',
    riskModerate: 'මධ්‍යම අවදානම',
    riskSafe: 'ආරක්ෂිතයි',
    clearSearch: 'සෙවීම හිස් කරන්න',
    safeSheltersTitle: 'ආරක්ෂිත රැඳවුම් මධ්‍යස්ථාන',
    filterAll: 'සියල්ල',
    filterWheelchair: 'රෝද පුටු ප්‍රවේශය',
    filterMedical: 'වෛද්‍ය / ප්‍රථමාධාර',
    filterWater: 'පිරිසිදු පානීය ජලය',
    filterPower: 'විදුලි ජනක යන්ත්‍ර බලය',
    filterSanitation: 'වැසිකිළි සහ සේදුම් පහසුකම්',
    filterFood: 'උණුසුම් ආහාර සහ වියළි සලාක',
    filtersBtn: 'පෙරහන්',
    filterSheltersTitle: 'රැඳවුම් මධ්‍යස්ථාන පෙරන්න',
    applyFilters: 'පෙරහන් යොදන්න',
    resetLabel: 'යළි සකසන්න',
    clearFilters: 'හිස් කරන්න',
    sheltersAvailable: 'රැඳවුම් මධ්‍යස්ථාන ඇත',
    sheltersUnitLabel: 'මධ්‍යස්ථාන',
    shelterStatusOpen: 'විවෘතයි',
    shelterStatusNearFull: 'පිරෙමින් පවතී',
    highGround: 'උස් බිම',
    kmUnit: 'කි.මී.',
    fullLabel: 'පිරී ඇත',
    spacesAvailable: 'ඉඩ පහසුකම් ඇත',
    viewSafeRoute: 'ආරක්ෂිත මග බලන්න',
    callShelter: 'අමතන්න',
    openInMaps: 'සිතියමේ විවෘත කරන්න',
    offlineMapsTitle: 'සජීවී සිතියම් සඳහා අන්තර්ජාලය අවශ්‍යයි',
    offlineMapsMessage:
      'බාහිර OpenStreetMap මාර්ග උපදෙස් සඳහා අන්තර්ජාල සම්බන්ධතාවය අවශ්‍ය වේ. සුරැකි නොබැඳි විකල්ප සිතියම සහ පියවරෙන් පියවර උපදෙස් බැලීමට "ආරක්ෂිත මග බලන්න" ඔබන්න.',
    mapsOpenErrorTitle: 'සිතියම විවෘත කළ නොහැක',
    mapsOpenErrorMessage:
      'මෙම උපාංගයේ බාහිර OpenStreetMap මාර්ග උපදෙස් විවෘත කළ නොහැකි විය. කරුණාකර "ආරක්ෂිත මග බලන්න" භාවිතා කරන්න.',
    noSheltersMatchTitle: 'තෝරාගත් පෙරහන්වලට ගැලපෙන මධ්‍යස්ථාන නැත',
    noSheltersMatchSubtitle:
      'තෝරාගත් සියලු පහසුකම් එකවර ඇති මධ්‍යස්ථාන හමු නොවීය. සියලු ආරක්ෂිත මධ්‍යස්ථාන බැලීමට පෙරහන් යළි සකසන්න.',
    showAllShelters: 'සියලු රැඳවුම් මධ්‍යස්ථාන පෙන්වන්න',
    resetFilters: 'පෙරහන් යළි සකසන්න',
    routeToPrefix: 'ගමන් මග:',
    safeDetourLabel: 'ආරක්ෂිත විකල්ප මග',
    blockedRoadLabel: 'වසා ඇති මාර්ගය',
    stepByStepDirections: 'පියවරෙන් පියවර උපදෙස්',
    offlineRouteMapBadge: 'නොබැඳි ගමන් සිතියම',
    offlineRouteMapSavedBadge: 'නොබැඳි ගමන් සිතියම • සුරැකි පිටපත',
    estimatedTimeLabel: 'ඇස්තමේන්තු කාලය',
    startPointLabel: 'ඔබ / ප්‍රදේශ මධ්‍යය',
    destinationShelterLabel: 'ගමනාන්ත රැඳවුම් මධ්‍යස්ථානය',
    routeOfflineMapsMessage:
      'බාහිර OpenStreetMap මාර්ග උපදෙස් සඳහා අන්තර්ජාල සම්බන්ධතාවය අවශ්‍ය වේ. ඉහත ඇති සුරැකි නොබැඳි ගමන් සිතියම සහ පියවරෙන් පියවර උපදෙස් අනුගමනය කරන්න.',
    routeMapsOpenErrorMessage:
      'මෙම උපාංගයේ බාහිර OpenStreetMap මාර්ග උපදෙස් විවෘත කළ නොහැකි විය. කරුණාකර ඉහත තහවුරු කළ විකල්ප සිතියම සහ පියවර අනුගමනය කරන්න.',
    immediateActionsTab: 'ක්ෂණික ක්‍රියාමාර්ග',
    goBagChecklistTab: 'හදිසි බෑග් ලැයිස්තුව',
    floodSafetyLabel: 'ගංවතුර ආරක්ෂාව',
    landslideSafetyLabel: 'නායයෑම් ආරක්ෂාව',
    packedOfLabel: 'න්',
    itemsPackedLabel: 'අයිතම ඇසුරූවා',
    allItemsPacked: 'අත්‍යවශ්‍ය සියලු දේ ඇසුරූවා!',
    resetChecklist: 'ලැයිස්තුව යළි සකසන්න',
    availableOfflineTitle: 'නොබැඳිව ලබා ගත හැක',
    availableOfflineNote:
      'මෙම ආරක්ෂක මාර්ගෝපදේශය සහ හදිසි බෑග් ලැයිස්තුව අන්තර්ජාලය නොමැතිව වුවද භාවිතයට ඔබේ උපාංගයේ සුරැකී පවතී.',
    sosHeaderTitle: 'හදිසි SOS',
    call117Title: '117 අමතන්න',
    call117Subtitle: 'ආපදා කළමනාකරණ මධ්‍යස්ථානය (DMC)',
    call119Title: '119 අමතන්න',
    call119Subtitle: 'පොලිස් හදිසි ඇමතුම්',
    call1990Title: '1990 අමතන්න',
    call1990Subtitle: 'සුව සැරිය ගිලන් රථ සේවය',
    sosRescueDetailsTitle: 'හදිසි ගලවා ගැනීමේ සහ නොබැඳි SMS පුවරුව',
    sosRescueDetailsHint:
      'යැවීමට පෙර ස්ථානය, පිරිස සහ හදිසි අවශ්‍යතා තහවුරු කරන්න.',
    sosLocationLabel: 'සක්‍රීය ප්‍රදේශය',
    sosAttachGps: 'GPS එක් කරන්න',
    sosLocatingGps: 'සොයමින්...',
    sosGpsAttached: 'GPS එක් කරන ලදී',
    sosGpsUnavailableNote: 'GPS නොමැත — තෝරාගත් ප්‍රදේශ නම තබා ගනී',
    sosPeopleLabel: 'උපකාර අවශ්‍ය පිරිස',
    sosUrgentNeedsLabel: 'හදිසි අවශ්‍යතා',
    sosNeedFlooded: 'ගංවතුරෙන් කොටුවී ඇත',
    sosNeedMedical: 'වෛද්‍ය හදිසි අවස්ථාවක්',
    sosNeedVulnerable: 'වැඩිහිටියන් / දරුවන්',
    sosNeedEvacuation: 'ඉවත් කිරීම අවශ්‍යයි',
    sosDefaultNeed: 'ක්ෂණික ගලවා ගැනීම',
    sosPhoneLabel: 'ආපසු ඇමතුම් අංකය (විකල්ප)',
    sosPhonePlaceholder: '07X XXX XXXX',
    sosSmsPreviewLabel: 'SMS පණිවිඩ පෙරදසුන',
    sosSmsPrefix: 'SOS: උදව් අවශ්‍යයි —',
    sosSmsPeopleTag: 'පිරිස:',
    sosSmsNeedTag: 'අවශ්‍යතාව:',
    sosSendSmsBtn: 'හදිසි SMS යවන්න (නොබැඳිව ක්‍රියා කරයි)',
    sosDispatchOnlineBtn: 'මාර්ගගත SOS යොමු කරන්න',
    sosDispatchingBtn: 'SOS යොමු කරමින්...',
    sosDispatchedTitle: 'SOS යොමු කරන ලදී',
    sosQueuedOfflineTitle: 'පෝලිම්ගත කළා (නොබැඳි)',
    sosQueuedPrompt:
      'නොබැඳි ප්‍රකාරය සක්‍රීයයි හෝ සේවාදායකය සම්බන්ධ නැත. ජංගම ජාලය හරහා DMC 117 වෙත ළඟා වීමට වහාම "හදිසි SMS යවන්න" ඔබන්න.',
    sosTicketIdLabel: 'ටිකට් අංකය',
    sosStatusLabel: 'තත්ත්වය',
    sosStatusDispatched: 'යොමු කළා',
    sosStatusQueued: 'පෝලිම්ගත කළා (නොබැඳි)',
    sosTimestampLabel: 'වේලාව',
    sosSendAnotherBtn: 'තවත් SOS පණිවිඩයක් යවන්න',
    sosReturnHomeBtn: 'මුල් පිටුවට යන්න',
    sosSmsFallbackTitle: 'යැවීමට සූදානම් SMS (117)',
    sosSmsFallbackSubtitle:
      'මෙම බ්‍රව්සරයේ හෝ උපාංගයේ SMS යෙදුම විවෘත කළ නොහැක. මෙම පණිවිඩය 117 වෙත යවන්න:',
    sosDialerUnavailableTitle: 'දුරකථන ඇමතුම් යෙදුම නොමැත',
    sosDialerUnavailableMessage:
      'මෙම උපාංගයේ ඇමතුම් යෙදුම විවෘත කළ නොහැකි විය. කරුණාකර මෙම අංකය අමතන්න:',
    sosInvalidPhoneTitle: 'දුරකථන අංකය පරීක්ෂා කරන්න',
    sosInvalidPhoneMessage:
      'වලංගු ඉලක්කම් 9–15 දුරකථන අංකයක් ඇතුළත් කරන්න, නැතහොත් හිස්ව තබන්න.',
    iceCardTitle: 'පෞද්ගලික හදිසි ඇමතුම් අංකය',
    iceAddBtn: 'හදිසි ඇමතුම් අංකයක් එක් කරන්න',
    iceLocalHelper: 'නොබැඳි හදිසි අවස්ථා සඳහා මෙම උපාංගයේ පමණක් සුරැකේ',
    iceCallBtn: 'අමතන්න',
    iceSendSosSmsBtn: 'SOS SMS යවන්න',
    iceEditBtn: 'වෙනස් කරන්න',
    iceAlsoNotifyTemplate: '{name} වෙතද SMS යවන්න',
    iceModalAddTitle: 'හදිසි ඇමතුම් අංකයක් එක් කරන්න',
    iceModalEditTitle: 'හදිසි ඇමතුම් අංකය වෙනස් කරන්න',
    iceNameLabel: 'සම්බන්ධතා නම',
    iceNamePlaceholder: 'අම්මා / පවුලේ අය',
    icePhoneLabel: 'දුරකථන අංකය',
    icePhonePlaceholder: '07X XXX XXXX',
    iceSaveBtn: 'සුරකින්න',
    iceCancelBtn: 'අවලංගු කරන්න',
    iceRemoveBtn: 'අංකය ඉවත් කරන්න',
    iceNameRequiredError: 'සම්බන්ධතා නම ඇතුළත් කරන්න.',
    icePhoneInvalidError:
      'වලංගු ශ්‍රී ලාංකික දුරකථන අංකයක් ඇතුළත් කරන්න (උදා: 077 123 4567 හෝ +94 77 123 4567).',
    iceSmsPrefix: 'හදිසි SOS: මට උදව් අවශ්‍යයි —',
    iceSmsFallbackTitleTemplate: 'යැවීමට සූදානම් SMS ({recipients})',
    iceSmsFallbackSubtitleTemplate:
      'මෙම බ්‍රව්සරයේ හෝ උපාංගයේ SMS යෙදුම විවෘත කළ නොහැක. මෙම පණිවිඩය {recipients} වෙත යවන්න:',
    iceFollowUpPromptTemplate:
      'ඔබේ SMS යෙදුමට 117 පමණක් එක් වූයේ නම්, {name} වෙතද SOS SMS යැවීමට පහත ඔබන්න.',
    iceFollowUpBtnTemplate: '{name} වෙත SOS SMS යවන්න',
    screens: {
      alertsTitle: 'සජීවී අනතුරු ඇඟවීම්',
      alertsSubtitle: 'තහවුරු කළ DMC, NBRO සහ කාලගුණ නිවේදන',
      affectedTitle: 'බලපෑම් සිතියම',
      affectedSubtitle: 'OpenStreetMap අවදානම් කලාප සහ වසා ඇති මාර්ග',
      sheltersTitle: 'රැඳවුම් සහ මාර්ග',
      sheltersSubtitle: 'ආසන්නතම උස් ආරක්ෂිත මධ්‍යස්ථාන',
      routeTitle: 'රැඳවුම් මධ්‍යස්ථානයට මග',
      routeSubtitle: 'ගංවතුර මාර්ග මගහැර ආරක්ෂිත විකල්ප ගමන් මග',
      safetyTitle: 'ආරක්ෂාව සහ හදිසි බෑගය',
      safetySubtitle: 'පියවර 5 හදිසි ක්‍රියාමාර්ග සහ පිරික්සුම් ලැයිස්තුව',
      sosTitle: 'SOS • හදිසි 117',
      sosSubtitle: 'සෘජු ගලවා ගැනීමේ ඇමතුම සහ නොබැඳි SMS 117 විකල්පය',
    },
  },
  ta: {
    brandName: 'SafeReach',
    liveSynced: 'நேரலை ஒத்திசைவு',
    updatedPrefix: 'புதுப்பிப்பு',
    offlineSavedCopy: 'ஆஃப்லைன்: சேமித்த நகல்',
    lastCheckedPrefix: 'கடைசி சரிபார்ப்பு',
    tapToToggleOfflineHint: 'ஆஃப்லைன் செயல்முறையை மாற்ற தட்டவும்',
    changeArea: 'பகுதியை மாற்று',
    latestTag: 'புதியது',
    issuerPrefix: 'வெளியீடு:',
    viewDetails: 'விவரங்களைப் பார்',
    emergencyHelp: 'அவசர உதவி',
    highContrastLabel: 'உயர் மாறுபாடு பயன்முறையை மாற்று',
    liveAlerts: 'நேரலை எச்சரிக்கைகள்',
    affectedMap: 'பாதிப்பு வரைபடம்',
    sheltersRoutes: 'முகாம்கள் & வழிகள்',
    safetyGoBag: 'பாதுகாப்பு & அவசரப் பை',
    tileAlertsActiveSuffix: 'செயலில்',
    tileMapSubtitle: 'அபாய பகுதிகள்',
    tileSheltersSubtitle: 'பாதுகாப்பு மையங்கள்',
    tileSafetySubtitle: '5-படி தொகுப்பு',
    selectAreaTitle: 'பகுதியைத் தேர்ந்தெடுக்கவும்',
    searchPlaceholder: 'மாவட்டம் அல்லது நகரத்தைத் தேடுங்கள்...',
    confirmSelection: 'தேர்வை உறுதி செய்',
    noAreasFound: 'பொருத்தமான மாவட்டங்கள் அல்லது நகரங்கள் இல்லை.',
    closeModal: 'பகுதி தேர்வை மூடு',
    back: 'பின்செல்',
    sosBarLabel: 'அவசர உதவி',
    alertsScreenTitleSuffix: 'எச்சரிக்கைகள்',
    openAlert: 'எச்சரிக்கையைத் திற',
    recommendedAction: 'பரிந்துரைக்கப்பட்ட நடவடிக்கை',
    smsPreviewTitle: 'SMS முன்னோட்டம்',
    shareViaSms: 'SMS மூலம் பகிரவும் / அனுப்பவும்',
    shareAlert: 'எச்சரிக்கையைப் பகிர்',
    close: 'மூடு',
    noAlertsTitle: 'செயலில் எச்சரிக்கைகள் இல்லை',
    noAlertsSubtitle: 'இந்தப் பகுதிக்கு தற்போது அவசர அறிவிப்புகள் எதுவும் இல்லை.',
    smsShareTitle: 'SafeReach உறுதிப்படுத்தப்பட்ட எச்சரிக்கை',
    stubComingSoon:
      'திரை அமைப்பு தயார். இந்தப் பகுதியின் முழு செயல்பாடும் அடுத்து இணைக்கப்படும்.',
    stubActiveAreaLabel: 'செயலில் உள்ள பகுதி',
    affectedAreasTitle: 'பாதிக்கப்பட்ட பகுதிகள்',
    osmLiveBadge: 'OpenStreetMap (நேரலை)',
    offlineVectorMapBadge: 'ஆஃப்லைன் வரைபடம்',
    offlineVectorMapSavedBadge: 'ஆஃப்லைன் வரைபடம் • சேமித்த நகல்',
    mapLegendTitle: 'வரைபட குறிப்பு',
    floodZoneLabel: 'வெள்ளப் பகுதி',
    landslideRiskLabel: 'மண்சரிவு அபாயம்',
    roadClosedLabel: 'வீதி மூடல்',
    affectedSafetyNote:
      'வெள்ளம் சூழ்ந்த தாழ்வான வீதிகளைத் தவிர்க்கவும். முகாம்களுக்கான பாதுகாப்பான வழிகளைப் பயன்படுத்தவும்.',
    blockedRoadsTitle: 'மூடப்பட்ட வீதிகள் & பாலங்கள்',
    detourPrefix: 'மாற்று வழி:',
    gnDivisionsTitle: 'பாதிக்கப்பட்ட கிராம அலுவலர் பிரிவுகள்',
    searchGnPlaceholder: 'கிராமப் பிரிவு அல்லது வீதியைத் தேடுங்கள்...',
    noGnDivisionsFound: 'பொருத்தமான கிராமப் பிரிவுகள் அல்லது வீதிகள் இல்லை.',
    viewShelters: 'முகாம்களைப் பார்',
    riskHigh: 'அதிக அபாயம்',
    riskModerate: 'மிதமான அபாயம்',
    riskSafe: 'பாதுகாப்பானது',
    clearSearch: 'தேடலை அழி',
    safeSheltersTitle: 'பாதுகாப்பான முகாம்கள்',
    filterAll: 'அனைத்தும்',
    filterWheelchair: 'சக்கர நாற்காலி வசதி',
    filterMedical: 'மருத்துவம் / முதலுதவி',
    filterWater: 'சுத்தமான குடிநீர்',
    filterPower: 'மின் பிறப்பாக்கி வசதி',
    filterSanitation: 'கழிப்பறை மற்றும் குளியலறை',
    filterFood: 'சூடான உணவு மற்றும் உலர் உணவு',
    filtersBtn: 'வடிகட்டிகள்',
    filterSheltersTitle: 'முகாம்களை வடிகட்டு',
    applyFilters: 'வடிகட்டிகளைப் பயன்படுத்து',
    resetLabel: 'மீட்டமை',
    clearFilters: 'அழி',
    sheltersAvailable: 'முகாம்கள் உள்ளன',
    sheltersUnitLabel: 'முகாம்கள்',
    shelterStatusOpen: 'திறந்துள்ளது',
    shelterStatusNearFull: 'நிரம்பும் நிலை',
    highGround: 'உயர்ந்த இடம்',
    kmUnit: 'கி.மீ',
    fullLabel: 'நிரம்பியது',
    spacesAvailable: 'இடங்கள் உள்ளன',
    viewSafeRoute: 'பாதுகாப்பான வழியைப் பார்',
    callShelter: 'முகாமை அழை',
    openInMaps: 'வரைபடத்தில் திற',
    offlineMapsTitle: 'நேரலை வரைபடத்திற்கு இணையம் தேவை',
    offlineMapsMessage:
      'வெளி OpenStreetMap வழிகாட்டுதலுக்கு இணைய இணைப்பு தேவை. சேமித்த ஆஃப்லைன் மாற்று வழி வரைபடம் மற்றும் படிப்படியான வழிகாட்டியைப் பார்க்க "பாதுகாப்பான வழியைப் பார்" என்பதைத் தட்டவும்.',
    mapsOpenErrorTitle: 'வரைபடத்தைத் திறக்க முடியவில்லை',
    mapsOpenErrorMessage:
      'இந்தச் சாதனத்தில் வெளி OpenStreetMap வழிகளைத் திறக்க முடியவில்லை. தயவுசெய்து "பாதுகாப்பான வழியைப் பார்" என்பதைப் பயன்படுத்தவும்.',
    noSheltersMatchTitle: 'தேர்ந்தெடுத்த வடிகட்டிகளுக்கு முகாம்கள் இல்லை',
    noSheltersMatchSubtitle:
      'தேர்ந்தெடுத்த அனைத்து வசதிகளும் கொண்ட முகாம்கள் இப்பகுதியில் இல்லை. அனைத்து முகாம்களையும் பார்க்க வடிகட்டிகளை மீட்டமைக்கவும்.',
    showAllShelters: 'அனைத்து முகாம்களையும் காட்டு',
    resetFilters: 'வடிகட்டிகளை மீட்டமை',
    routeToPrefix: 'வழி:',
    safeDetourLabel: 'பாதுகாப்பான மாற்று வழி',
    blockedRoadLabel: 'மூடப்பட்ட வீதி',
    stepByStepDirections: 'படிப்படியான வழிகாட்டுதல்கள்',
    offlineRouteMapBadge: 'ஆஃப்லைன் வழி வரைபடம்',
    offlineRouteMapSavedBadge: 'ஆஃப்லைன் வழி வரைபடம் • சேமித்த நகல்',
    estimatedTimeLabel: 'மதிப்பிடப்பட்ட நேரம்',
    startPointLabel: 'நீங்கள் / பகுதி மையம்',
    destinationShelterLabel: 'இலக்கு முகாம்',
    routeOfflineMapsMessage:
      'வெளி OpenStreetMap வழிகாட்டுதலுக்கு இணைய இணைப்பு தேவை. மேலே உள்ள சேமித்த ஆஃப்லைன் வழி வரைபடத்தையும் எண்ணிடப்பட்ட படிகளையும் பாதுகாப்பாகப் பின்பற்றவும்.',
    routeMapsOpenErrorMessage:
      'இந்தச் சாதனத்தில் வெளி OpenStreetMap வழிகளைத் திறக்க முடியவில்லை. மேலே உள்ள உறுதிசெய்யப்பட்ட மாற்று வழி வரைபடத்தையும் படிகளையும் பின்பற்றவும்.',
    immediateActionsTab: 'உடனடி நடவடிக்கைகள்',
    goBagChecklistTab: 'அவசரப் பை பட்டியல்',
    floodSafetyLabel: 'வெள்ளப் பாதுகாப்பு',
    landslideSafetyLabel: 'மண்சரிவு பாதுகாப்பு',
    packedOfLabel: 'இல்',
    itemsPackedLabel: 'பொருட்கள் தயார்',
    allItemsPacked: 'அனைத்து அத்தியாவசியப் பொருட்களும் தயார்!',
    resetChecklist: 'பட்டியலை மீட்டமை',
    availableOfflineTitle: 'ஆஃப்லைனில் கிடைக்கும்',
    availableOfflineNote:
      'இந்தப் பாதுகாப்பு வழிகாட்டியும் அவசரப் பை பட்டியலும் இணையம் இல்லாமலும் பயன்படுத்த உங்கள் சாதனத்தில் சேமிக்கப்பட்டுள்ளன.',
    sosHeaderTitle: 'அவசர SOS',
    call117Title: '117 அழைக்கவும்',
    call117Subtitle: 'இடர் முகாமைத்துவ நிலையம் (DMC)',
    call119Title: '119 அழைக்கவும்',
    call119Subtitle: 'பொலிஸ் அவசர பிரிவு',
    call1990Title: '1990 அழைக்கவும்',
    call1990Subtitle: 'சுவ செரிய அம்புலன்ஸ்',
    sosRescueDetailsTitle: 'அவசர மீட்பு & ஆஃப்லைன் SMS உதவி',
    sosRescueDetailsHint:
      'அனுப்பும் முன் இடம், நபர்கள் எண்ணிக்கை மற்றும் தேவைகளை உறுதிப்படுத்தவும்.',
    sosLocationLabel: 'செயலில் உள்ள பகுதி',
    sosAttachGps: 'GPS இணைக்கவும்',
    sosLocatingGps: 'தேடுகிறது...',
    sosGpsAttached: 'GPS இணைக்கப்பட்டது',
    sosGpsUnavailableNote: 'GPS கிடைக்கவில்லை — தேர்ந்தெடுத்த பகுதி வைக்கப்பட்டுள்ளது',
    sosPeopleLabel: 'உதவி தேவைப்படும் நபர்கள்',
    sosUrgentNeedsLabel: 'அவசர தேவைகள்',
    sosNeedFlooded: 'வெள்ளத்தில் சிக்கியுள்ளோம்',
    sosNeedMedical: 'மருத்துவ அவசரம்',
    sosNeedVulnerable: 'முதியோர் / குழந்தைகள்',
    sosNeedEvacuation: 'வெளியேற்றம் தேவை',
    sosDefaultNeed: 'உடனடி மீட்பு',
    sosPhoneLabel: 'தொடர்பு எண் (விருப்பம்)',
    sosPhonePlaceholder: '07X XXX XXXX',
    sosSmsPreviewLabel: 'SMS செய்தி முன்னோட்டம்',
    sosSmsPrefix: 'SOS: உதவி தேவை —',
    sosSmsPeopleTag: 'நபர்கள்:',
    sosSmsNeedTag: 'தேவை:',
    sosSendSmsBtn: 'அவசர SMS அனுப்பவும் (ஆஃப்லைனில் வேலை செய்யும்)',
    sosDispatchOnlineBtn: 'ஆன்லைன் SOS அனுப்பவும்',
    sosDispatchingBtn: 'SOS அனுப்பப்படுகிறது...',
    sosDispatchedTitle: 'SOS அனுப்பப்பட்டது',
    sosQueuedOfflineTitle: 'சேமிக்கப்பட்டது (ஆஃப்லைன்)',
    sosQueuedPrompt:
      'ஆஃப்லைன் பயன்முறை உள்ளது அல்லது சேவையகத்தை அணுக முடியவில்லை. மொபைல் நெட்வொர்க் மூலம் DMC 117 ஐ தொடர்பு கொள்ள உடனடியாக "அவசர SMS அனுப்பவும்" என்பதைத் தட்டவும்.',
    sosTicketIdLabel: 'டிக்கெட் எண்',
    sosStatusLabel: 'நிலை',
    sosStatusDispatched: 'அனுப்பப்பட்டது',
    sosStatusQueued: 'சேமிக்கப்பட்டது (ஆஃப்லைன்)',
    sosTimestampLabel: 'நேரம்',
    sosSendAnotherBtn: 'மற்றொரு SOS அனுப்பவும்',
    sosReturnHomeBtn: 'முகப்புக்குச் செல்லவும்',
    sosSmsFallbackTitle: 'அனுப்பத் தயாரான SMS (117)',
    sosSmsFallbackSubtitle:
      'இந்த உலாவி அல்லது சாதனத்தில் SMS திறக்க முடியவில்லை. இந்தச் செய்தியை 117 க்கு அனுப்பவும்:',
    sosDialerUnavailableTitle: 'தொலைபேசி அழைப்பு கிடைக்கவில்லை',
    sosDialerUnavailableMessage:
      'இந்தச் சாதனத்தில் தொலைபேசி அழைப்பைத் திறக்க முடியவில்லை. தயவுசெய்து அழைக்கவும்:',
    sosInvalidPhoneTitle: 'தொலைபேசி எண்ணைச் சரிபார்க்கவும்',
    sosInvalidPhoneMessage:
      'சரியான 9 முதல் 15 இலக்க எண்ணை உள்ளிடவும் அல்லது காலியாக விடவும்.',
    iceCardTitle: 'தனிப்பட்ட அவசரத் தொடர்பு',
    iceAddBtn: 'அவசரத் தொடர்பைச் சேர்க்கவும்',
    iceLocalHelper:
      'ஆஃப்லைன் அவசரநிலைகளுக்காக இந்தச் சாதனத்தில் மட்டுமே சேமிக்கப்படும்',
    iceCallBtn: 'அழைக்கவும்',
    iceSendSosSmsBtn: 'SOS SMS அனுப்பவும்',
    iceEditBtn: 'திருத்து',
    iceAlsoNotifyTemplate: '{name} அவர்களுக்கும் SMS அனுப்பவும்',
    iceModalAddTitle: 'அவசரத் தொடர்பைச் சேர்க்கவும்',
    iceModalEditTitle: 'அவசரத் தொடர்பைத் திருத்தவும்',
    iceNameLabel: 'தொடர்பு பெயர்',
    iceNamePlaceholder: 'அம்மா / குடும்பம்',
    icePhoneLabel: 'தொலைபேசி எண்',
    icePhonePlaceholder: '07X XXX XXXX',
    iceSaveBtn: 'சேமி',
    iceCancelBtn: 'ரத்து செய்',
    iceRemoveBtn: 'தொடர்பை நீக்கு',
    iceNameRequiredError: 'தொடர்பு பெயரை உள்ளிடவும்.',
    icePhoneInvalidError:
      'சரியான இலங்கை தொலைபேசி எண்ணை உள்ளிடவும் (எ.கா: 077 123 4567 அல்லது +94 77 123 4567).',
    iceSmsPrefix: 'அவசர SOS: எனக்கு உதவி தேவை —',
    iceSmsFallbackTitleTemplate: 'அனுப்பத் தயாரான SMS ({recipients})',
    iceSmsFallbackSubtitleTemplate:
      'இந்த உலாவி அல்லது சாதனத்தில் SMS திறக்க முடியவில்லை. இந்தச் செய்தியை {recipients} க்கு அனுப்பவும்:',
    iceFollowUpPromptTemplate:
      'உங்கள் செய்தி செயலி 117 ஐ மட்டும் சேர்த்திருந்தால், {name} அவர்களுக்கும் SOS SMS அனுப்ப கீழே தட்டவும்.',
    iceFollowUpBtnTemplate: '{name} க்கு SOS SMS அனுப்பவும்',
    screens: {
      alertsTitle: 'நேரலை எச்சரிக்கைகள்',
      alertsSubtitle: 'உறுதி செய்யப்பட்ட DMC, NBRO மற்றும் வளிமண்டல அறிவிப்புகள்',
      affectedTitle: 'பாதிப்பு வரைபடம்',
      affectedSubtitle: 'OpenStreetMap அபாய பகுதிகள் & மூடிய வீதிகள்',
      sheltersTitle: 'முகாம்கள் & வழிகள்',
      sheltersSubtitle: 'அருகிலுள்ள பாதுகாப்பான உயர்ந்த மையங்கள்',
      routeTitle: 'முகாமிற்கான வழி',
      routeSubtitle: 'வெள்ள வீதிகளைத் தவிர்க்கும் பாதுகாப்பான மாற்று வழி',
      safetyTitle: 'பாதுகாப்பு & அவசரப் பை',
      safetySubtitle: '5-படி அவசர நடவடிக்கைகள் & சரிபார்ப்புப் பட்டியல்',
      sosTitle: 'SOS • அவசர 117',
      sosSubtitle: 'நேரடி மீட்பு உதவி & ஆஃப்லைன் SMS 117 அனுப்புதல்',
    },
  },
};

