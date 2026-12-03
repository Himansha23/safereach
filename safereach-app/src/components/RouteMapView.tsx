import { CloudSlash, MapTrifold } from 'phosphor-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { useAppContext } from '@/context/AppContext';
import type { Coordinates, LatLngTuple, RouteResponse } from '@/types/safereach';

interface RouteMapViewProps {
  data: RouteResponse;
  height?: number;
}

interface SerializedRoutePayload {
  areaName: string;
  shelterName: string;
  originCoords: Coordinates;
  shelterCoords: Coordinates;
  safeRoutePolyline: LatLngTuple[];
  blockedRoutePolyline: LatLngTuple[];
  blockedMarkerCoords: Coordinates;
  blockedMarkerLabel: string;
  isHighContrast: boolean;
  startPointLabel: string;
  destinationShelterLabel: string;
  safeDetourLabel: string;
  roadClosedLabel: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function truncateLabel(value: string, maxLen: number): string {
  if (value.length <= maxLen) {
    return value;
  }
  return `${value.slice(0, maxLen - 1)}…`;
}

function buildRouteLeafletHtml(params: SerializedRoutePayload): string {
  const payload = JSON.stringify(params).replace(/</g, '\\u003c');
  const hc = params.isHighContrast;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link
    rel="stylesheet"
    href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
    crossorigin=""
  />
  <style>
    * { box-sizing: border-box; }
    html, body, #map {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: ${hc ? '#000000' : '#E2E8F0'};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    ${
      hc
        ? `
    .leaflet-tile-pane {
      filter: invert(100%) hue-rotate(180deg) brightness(86%) contrast(125%) grayscale(35%);
    }
    .leaflet-control-zoom a {
      background: #141416 !important;
      color: #FFFFFF !important;
      border: 1px solid #3F3F46 !important;
      font-weight: 700;
    }
    .leaflet-popup-content-wrapper, .leaflet-popup-tip {
      background: #141416 !important;
      color: #FFFFFF !important;
      border: 1px solid #3F3F46 !important;
    }
    .leaflet-control-attribution {
      background: rgba(9, 9, 11, 0.88) !important;
      color: #D4D4D8 !important;
    }
    .leaflet-control-attribution a {
      color: #D4D4D8 !important;
    }
    `
        : `
    .leaflet-popup-content-wrapper {
      border-radius: 10px;
      border: 1.5px solid #0F172A;
    }
    `
    }
    .sr-popup {
      min-width: 170px;
      max-width: 230px;
      line-height: 1.4;
    }
    .sr-popup-badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 6px;
      margin-bottom: 5px;
      letter-spacing: 0.2px;
    }
    .sr-popup-title {
      font-size: 13px;
      font-weight: 800;
      color: ${hc ? '#FFFFFF' : '#0F172A'};
    }
    .sr-popup-sub {
      font-size: 12px;
      margin-top: 2px;
      color: ${hc ? '#D4D4D8' : '#475569'};
    }
    .sr-start-marker {
      width: 26px;
      height: 26px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: ${hc ? '#141416' : '#0F172A'};
      border: 2.5px solid ${hc ? '#FACC15' : '#FFFFFF'};
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45);
    }
    .sr-start-dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      background: ${hc ? '#FACC15' : '#38BDF8'};
    }
    .sr-closed-marker {
      width: 28px;
      height: 28px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 15px;
      font-weight: 900;
      background: #DC2626;
      color: #FFFFFF;
      border: 2px solid ${hc ? '#FCA5A5' : '#FFFFFF'};
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.45);
    }
    .sr-shelter-marker {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: ${hc ? '#22C55E' : '#16A34A'};
      color: ${hc ? '#000000' : '#FFFFFF'};
      border: 2px solid ${hc ? '#86EFAC' : '#FFFFFF'};
      box-shadow: 0 3px 8px rgba(0, 0, 0, 0.45);
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var DATA = ${payload};
    function notifyParent(msg) {
      var str = JSON.stringify(msg);
      try {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(str);
        } else if (window.parent && window.parent !== window) {
          window.parent.postMessage(str, '*');
        }
      } catch (e) {}
    }
    function esc(s) {
      return String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }
    function initMap() {
      if (typeof L === 'undefined') {
        notifyParent({ type: 'TILE_ERROR', reason: 'leaflet_missing' });
        return;
      }

      var map = L.map('map', {
        zoomControl: true,
        attributionControl: true
      }).setView([DATA.originCoords.lat, DATA.originCoords.lng], 15);

      var tileLoaded = false;
      var tileErrors = 0;
      var tileLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap'
      });

      tileLayer.on('tileload', function () {
        tileLoaded = true;
      });
      tileLayer.on('tileerror', function () {
        tileErrors += 1;
        if (!tileLoaded && tileErrors >= 3) {
          notifyParent({ type: 'TILE_ERROR', reason: 'osm_tiles_failed' });
        }
      });
      tileLayer.addTo(map);

      var hc = DATA.isHighContrast;
      var allBounds = L.latLngBounds([]);

      // 1. Blocked road / flooded bridge polyline (dashed red)
      if (DATA.blockedRoutePolyline && DATA.blockedRoutePolyline.length >= 2) {
        var blockedLine = L.polyline(DATA.blockedRoutePolyline, {
          color: '#DC2626',
          weight: 5,
          opacity: 0.95,
          dashArray: '10, 8',
          lineCap: 'round'
        }).addTo(map);
        try {
          allBounds.extend(blockedLine.getBounds());
        } catch (e) {}
      }

      // 2. Verified safe detour route polyline (solid green, or bright yellow in High-Contrast)
      if (DATA.safeRoutePolyline && DATA.safeRoutePolyline.length >= 2) {
        // Casing stroke for clear contrast against street tiles
        L.polyline(DATA.safeRoutePolyline, {
          color: hc ? '#000000' : '#FFFFFF',
          weight: 9,
          opacity: 0.85,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(map);

        var safeLine = L.polyline(DATA.safeRoutePolyline, {
          color: hc ? '#22C55E' : '#16A34A',
          weight: 6,
          opacity: 1,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(map);

        var safePopup =
          '<div class="sr-popup">' +
          '<div class="sr-popup-badge" style="background:' + (hc ? '#22C55E' : '#16A34A') + ';color:' + (hc ? '#000000' : '#FFFFFF') + ';border:1px solid ' + (hc ? '#22C55E' : '#16A34A') + ';">' +
          esc(DATA.safeDetourLabel) +
          '</div>' +
          '<div class="sr-popup-title">' + esc(DATA.shelterName) + '</div>' +
          '</div>';
        safeLine.bindPopup(safePopup);

        try {
          allBounds.extend(safeLine.getBounds());
        } catch (e) {}
      }

      // 3. Blocked road / bridge closed X marker
      if (DATA.blockedMarkerCoords) {
        var closedIcon = L.divIcon({
          className: '',
          html: '<div class="sr-closed-marker"><svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="3" y1="3" x2="11" y2="11"/><line x1="11" y1="3" x2="3" y2="11"/></svg></div>',
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });
        var closedMarker = L.marker(
          [DATA.blockedMarkerCoords.lat, DATA.blockedMarkerCoords.lng],
          { icon: closedIcon }
        ).addTo(map);
        var closedPopup =
          '<div class="sr-popup">' +
          '<div class="sr-popup-badge" style="background:#DC2626;color:#FFFFFF;border:1px solid ' + (hc ? '#EF4444' : '#DC2626') + ';">' +
          esc(DATA.roadClosedLabel) +
          '</div>' +
          '<div class="sr-popup-title">' + esc(DATA.blockedMarkerLabel) + '</div>' +
          '</div>';
        closedMarker.bindPopup(closedPopup);
        allBounds.extend([DATA.blockedMarkerCoords.lat, DATA.blockedMarkerCoords.lng]);
      }

      // 4. Start point marker (You / Area Center)
      if (DATA.originCoords) {
        var startIcon = L.divIcon({
          className: '',
          html: '<div class="sr-start-marker"><div class="sr-start-dot"></div></div>',
          iconSize: [26, 26],
          iconAnchor: [13, 13]
        });
        var startMarker = L.marker(
          [DATA.originCoords.lat, DATA.originCoords.lng],
          { icon: startIcon }
        ).addTo(map);
        var startPopup =
          '<div class="sr-popup">' +
          '<div class="sr-popup-badge" style="background:' + (hc ? '#18181B' : '#0F172A') + ';color:' + (hc ? '#FACC15' : '#FFFFFF') + ';border:1px solid ' + (hc ? '#3F3F46' : '#0F172A') + ';">' +
          esc(DATA.startPointLabel) +
          '</div>' +
          '<div class="sr-popup-title">' + esc(DATA.areaName) + '</div>' +
          '</div>';
        startMarker.bindPopup(startPopup);
        allBounds.extend([DATA.originCoords.lat, DATA.originCoords.lng]);
      }

      // 5. Destination shelter marker (shield/home icon)
      if (DATA.shelterCoords) {
        var shieldSvg =
          '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' +
          '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>' +
          '<path d="M9 12l2 2 4-4"></path>' +
          '</svg>';
        var shelterIcon = L.divIcon({
          className: '',
          html: '<div class="sr-shelter-marker">' + shieldSvg + '</div>',
          iconSize: [34, 34],
          iconAnchor: [17, 17]
        });
        var shelterMarker = L.marker(
          [DATA.shelterCoords.lat, DATA.shelterCoords.lng],
          { icon: shelterIcon }
        ).addTo(map);
        var shelterPopup =
          '<div class="sr-popup">' +
          '<div class="sr-popup-badge" style="background:' + (hc ? '#22C55E' : '#16A34A') + ';color:' + (hc ? '#000000' : '#FFFFFF') + ';border:1px solid ' + (hc ? '#22C55E' : '#16A34A') + ';">' +
          esc(DATA.destinationShelterLabel) +
          '</div>' +
          '<div class="sr-popup-title">' + esc(DATA.shelterName) + '</div>' +
          '</div>';
        shelterMarker.bindPopup(shelterPopup);
        allBounds.extend([DATA.shelterCoords.lat, DATA.shelterCoords.lng]);
      }

      if (allBounds.isValid()) {
        map.fitBounds(allBounds, { padding: [28, 28], maxZoom: 16, animate: true });
      }
    }
  </script>
  <script
    src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
    crossorigin=""
    onload="initMap()"
    onerror="notifyParent({ type: 'TILE_ERROR', reason: 'cdn_blocked' })"
  ></script>
</body>
</html>`;
}

function buildOfflineRouteSvgHtml(
  params: SerializedRoutePayload & { savedBadgeText: string }
): string {
  const {
    shelterName,
    originCoords,
    shelterCoords,
    safeRoutePolyline,
    blockedRoutePolyline,
    blockedMarkerCoords,
    blockedMarkerLabel,
    isHighContrast: hc,
    startPointLabel,
    savedBadgeText,
  } = params;

  const W = 400;
  const H = 280;
  const padX = 46;
  const padTop = 48;
  const padBottom = 52;

  const allPoints: LatLngTuple[] = [
    [originCoords.lat, originCoords.lng],
    [shelterCoords.lat, shelterCoords.lng],
    [blockedMarkerCoords.lat, blockedMarkerCoords.lng],
    ...safeRoutePolyline,
    ...blockedRoutePolyline,
  ];

  let minLat = Infinity;
  let maxLat = -Infinity;
  let minLng = Infinity;
  let maxLng = -Infinity;

  allPoints.forEach(([lat, lng]) => {
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
  });

  const latSpan = Math.max(maxLat - minLat, 0.004);
  const lngSpan = Math.max(maxLng - minLng, 0.004);
  const usableW = W - padX * 2;
  const usableH = H - padTop - padBottom;

  const project = (lat: number, lng: number): [number, number] => {
    const x = padX + ((lng - minLng) / lngSpan) * usableW;
    const y = padTop + ((maxLat - lat) / latSpan) * usableH;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  };

  const bg = hc ? '#09090B' : '#F1F5F9';
  const gridColor = hc ? '#27272A' : '#CBD5E1';
  const textPrimary = hc ? '#FFFFFF' : '#0F172A';
  const pillBg = hc ? '#141416' : '#FFFFFF';
  const pillBorder = hc ? '#3F3F46' : '#0F172A';
  const safeStroke = hc ? '#22C55E' : '#16A34A';
  const blockedStroke = hc ? '#EF4444' : '#DC2626';

  const blockedPts = blockedRoutePolyline.map(([lat, lng]) =>
    project(lat, lng)
  );
  const safePts = safeRoutePolyline.map(([lat, lng]) => project(lat, lng));
  const [startX, startY] = project(originCoords.lat, originCoords.lng);
  const [destX, destY] = project(shelterCoords.lat, shelterCoords.lng);
  const [blockX, blockY] = project(
    blockedMarkerCoords.lat,
    blockedMarkerCoords.lng
  );

  const blockedLineSvg =
    blockedPts.length >= 2
      ? `<polyline
          points="${blockedPts.map(([x, y]) => `${x},${y}`).join(' ')}"
          fill="none"
          stroke="${blockedStroke}"
          stroke-width="4.5"
          stroke-dasharray="9,6"
          stroke-linecap="round"
        />`
      : '';

  const safeLineSvg =
    safePts.length >= 2
      ? `<polyline
          points="${safePts.map(([x, y]) => `${x},${y}`).join(' ')}"
          fill="none"
          stroke="${hc ? '#000000' : '#FFFFFF'}"
          stroke-width="8.5"
          stroke-linecap="round"
          stroke-linejoin="round"
          opacity="0.9"
        />
        <polyline
          points="${safePts.map(([x, y]) => `${x},${y}`).join(' ')}"
          fill="none"
          stroke="${safeStroke}"
          stroke-width="5.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        />`
      : '';

  // Compute clamped label pills for Start, Blocked Bridge, and Shelter
  const startLabel = escapeXml(truncateLabel(startPointLabel, 18));
  const startPillW = Math.min(156, Math.max(82, startLabel.length * 6.2 + 18));
  const startPillX = Math.max(
    10,
    Math.min(W - startPillW - 10, startX - startPillW / 2)
  );
  const startPillY =
    startY > H * 0.5 ? Math.min(H - 54, startY + 14) : Math.max(38, startY - 34);

  const destLabel = escapeXml(truncateLabel(shelterName, 24));
  const destPillW = Math.min(198, Math.max(108, destLabel.length * 6.2 + 20));
  const destPillX = Math.max(
    10,
    Math.min(W - destPillW - 10, destX - destPillW / 2)
  );
  const destPillY =
    destY < H * 0.55 ? Math.min(H - 54, destY + 18) : Math.max(38, destY - 38);

  const blockedShort = escapeXml(truncateLabel(blockedMarkerLabel, 22));
  const blockPillW = Math.min(182, Math.max(106, blockedShort.length * 5.8 + 22));
  const blockPillX = Math.max(
    10,
    Math.min(W - blockPillW - 10, blockX - blockPillW / 2)
  );
  const blockPillY =
    blockY > 74 ? Math.max(38, blockY - 34) : Math.min(H - 56, blockY + 16);

  const safeSavedBadge = escapeXml(savedBadgeText);
  const savedBadgeW = Math.min(276, Math.max(204, safeSavedBadge.length * 6.3 + 22));

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: ${bg};
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  </style>
</head>
<body>
  <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${destLabel} ${safeSavedBadge}">
    <!-- Background & schematic topographic grid -->
    <rect x="0" y="0" width="${W}" height="${H}" fill="${bg}" />
    <g stroke="${gridColor}" stroke-width="1" opacity="${hc ? '0.65' : '0.7'}">
      <line x1="0" y1="70" x2="${W}" y2="70" />
      <line x1="0" y1="140" x2="${W}" y2="140" />
      <line x1="0" y1="210" x2="${W}" y2="210" />
      <line x1="100" y1="0" x2="100" y2="${H}" />
      <line x1="200" y1="0" x2="200" y2="${H}" />
      <line x1="300" y1="0" x2="300" y2="${H}" />
    </g>

    <!-- Blocked Road / Flooded Bridge (dashed red) -->
    ${blockedLineSvg}

    <!-- Verified Safe Detour Path (solid green / yellow in HC) -->
    ${safeLineSvg}

    <!-- Blocked Bridge X Marker & Pill -->
    <circle cx="${blockX}" cy="${blockY}" r="11" fill="#DC2626" stroke="${hc ? '#FCA5A5' : '#FFFFFF'}" stroke-width="2" />
    <line x1="${(blockX - 4).toFixed(1)}" y1="${(blockY - 4).toFixed(1)}" x2="${(blockX + 4).toFixed(1)}" y2="${(blockY + 4).toFixed(1)}" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" />
    <line x1="${(blockX + 4).toFixed(1)}" y1="${(blockY - 4).toFixed(1)}" x2="${(blockX - 4).toFixed(1)}" y2="${(blockY + 4).toFixed(1)}" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" />
    <rect x="${blockPillX.toFixed(1)}" y="${blockPillY.toFixed(1)}" width="${blockPillW.toFixed(1)}" height="21" rx="6" fill="${pillBg}" stroke="${hc ? '#EF4444' : '#DC2626'}" stroke-width="1.5" />
    <text x="${(blockPillX + blockPillW / 2).toFixed(1)}" y="${(blockPillY + 14).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="${hc ? '#FCA5A5' : '#991B1B'}">${blockedShort}</text>

    <!-- Start Point Marker (You / Area Center) -->
    <circle cx="${startX}" cy="${startY}" r="10" fill="${hc ? '#141416' : '#0F172A'}" stroke="${hc ? '#FACC15' : '#FFFFFF'}" stroke-width="2.5" />
    <circle cx="${startX}" cy="${startY}" r="4" fill="${hc ? '#FACC15' : '#38BDF8'}" />
    <rect x="${startPillX.toFixed(1)}" y="${startPillY.toFixed(1)}" width="${startPillW.toFixed(1)}" height="20" rx="6" fill="${pillBg}" stroke="${pillBorder}" stroke-width="1" />
    <text x="${(startPillX + startPillW / 2).toFixed(1)}" y="${(startPillY + 13.5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="${textPrimary}">${startLabel}</text>

    <!-- Destination Shelter Marker (Shield) -->
    <rect x="${(destX - 13).toFixed(1)}" y="${(destY - 13).toFixed(1)}" width="26" height="26" rx="8" fill="${safeStroke}" stroke="${hc ? '#86EFAC' : '#FFFFFF'}" stroke-width="2" />
    <path d="M ${destX} ${destY - 7} L ${destX + 6} ${destY - 4.5} L ${destX + 6} ${destY + 0.5} C ${destX + 6} ${destY + 4.5} ${destX + 3} ${destY + 7} ${destX} ${destY + 8} C ${destX - 3} ${destY + 7} ${destX - 6} ${destY + 4.5} ${destX - 6} ${destY + 0.5} L ${destX - 6} ${destY - 4.5} Z" fill="none" stroke="${hc ? '#000000' : '#FFFFFF'}" stroke-width="1.8" stroke-linejoin="round" />
    <rect x="${destPillX.toFixed(1)}" y="${destPillY.toFixed(1)}" width="${destPillW.toFixed(1)}" height="22" rx="6" fill="${pillBg}" stroke="${safeStroke}" stroke-width="1.5" />
    <text x="${(destPillX + destPillW / 2).toFixed(1)}" y="${(destPillY + 14.5).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${hc ? '#86EFAC' : '#166534'}">${destLabel}</text>

    <!-- Top-Left Compass -->
    <rect x="10" y="10" width="26" height="26" rx="13" fill="${pillBg}" stroke="${pillBorder}" stroke-width="1" />
    <text x="23" y="27" text-anchor="middle" font-size="11" font-weight="700" fill="${textPrimary}">N</text>

    <!-- Bottom Offline Route Map Badge -->
    <rect x="10" y="${H - 32}" width="${savedBadgeW.toFixed(1)}" height="22" rx="6" fill="${pillBg}" stroke="${pillBorder}" stroke-width="1" />
    <text x="20" y="${H - 17}" font-size="10.5" font-weight="700" fill="${hc ? '#D4D4D8' : '#0F172A'}">${safeSavedBadge}</text>
  </svg>
</body>
</html>`;
}

export function RouteMapView({ data, height = 276 }: RouteMapViewProps) {
  const { isOfflineMode, isHighContrast, colors, ui, t } = useAppContext();
  const [tileLoadFailed, setTileLoadFailed] = useState<boolean>(false);

  // Reset tile failure state when returning online or switching area/shelter.
  useEffect(() => {
    setTileLoadFailed(false);
  }, [isOfflineMode, data.area, data.shelterId]);

  // Listen for iframe postMessage on Expo Web.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') {
      return;
    }
    const handleWindowMessage = (event: MessageEvent) => {
      if (typeof event.data !== 'string') {
        return;
      }
      try {
        const parsed = JSON.parse(event.data) as { type?: string };
        if (parsed.type === 'TILE_ERROR') {
          setTileLoadFailed(true);
        }
      } catch {
        // Ignore unrelated window messages.
      }
    };
    window.addEventListener('message', handleWindowMessage);
    return () => {
      window.removeEventListener('message', handleWindowMessage);
    };
  }, []);

  const showOfflineVector = isOfflineMode || tileLoadFailed;

  const mapHtml = useMemo(() => {
    const payload: SerializedRoutePayload = {
      areaName: t(data.areaName),
      shelterName: t(data.shelterName),
      originCoords: data.originCoords,
      shelterCoords: data.shelterCoords,
      safeRoutePolyline: data.safeRoutePolyline,
      blockedRoutePolyline: data.blockedRoutePolyline,
      blockedMarkerCoords: data.blockedMarker.coords,
      blockedMarkerLabel: t(data.blockedMarker.label),
      isHighContrast,
      startPointLabel: ui.startPointLabel,
      destinationShelterLabel: ui.destinationShelterLabel,
      safeDetourLabel: ui.safeDetourLabel,
      roadClosedLabel: ui.roadClosedLabel,
    };

    if (showOfflineVector) {
      return buildOfflineRouteSvgHtml({
        ...payload,
        savedBadgeText: ui.offlineRouteMapSavedBadge,
      });
    }

    return buildRouteLeafletHtml(payload);
  }, [
    showOfflineVector,
    data,
    isHighContrast,
    ui.startPointLabel,
    ui.destinationShelterLabel,
    ui.safeDetourLabel,
    ui.roadClosedLabel,
    ui.offlineRouteMapSavedBadge,
    t,
  ]);

  const handleWebViewMessage = (event: WebViewMessageEvent) => {
    try {
      const parsed = JSON.parse(event.nativeEvent.data) as { type?: string };
      if (parsed.type === 'TILE_ERROR') {
        setTileLoadFailed(true);
      }
    } catch {
      // Ignore malformed messages.
    }
  };

  const badgeBg = isHighContrast
    ? '#141416'
    : showOfflineVector
      ? '#1E293B'
      : '#0F172A';
  const badgeText = '#FFFFFF';
  const badgeBorder = isHighContrast ? '#3F3F46' : 'rgba(255,255,255,0.28)';

  return (
    <View
      style={[
        styles.container,
        {
          height,
          backgroundColor: colors.cardMuted,
          borderColor: colors.border,
          borderWidth: 1,
        },
      ]}
    >
      {Platform.OS === 'web' ? (
        React.createElement('iframe', {
          title: `${ui.routeToPrefix} ${t(data.shelterName)}`,
          srcDoc: mapHtml,
          style: {
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block',
          },
        })
      ) : (
        <WebView
          key={`${data.area}-${data.shelterId}-${showOfflineVector ? 'svg' : 'osm'}-${isHighContrast ? 'hc' : 'day'}`}
          originWhitelist={['*']}
          source={{ html: mapHtml }}
          style={styles.webview}
          javaScriptEnabled
          domStorageEnabled
          scrollEnabled={false}
          nestedScrollEnabled
          onMessage={handleWebViewMessage}
          onError={() => setTileLoadFailed(true)}
        />
      )}

      {/* Top-Right Live OSM / Offline Route Map Badge */}
      <View
        pointerEvents="none"
        style={[
          styles.modeBadge,
          {
            backgroundColor: badgeBg,
            borderColor: badgeBorder,
            borderWidth: 1,
          },
        ]}
      >
        {showOfflineVector ? (
          <CloudSlash
            size={14}
            weight="regular"
            color={isHighContrast ? '#F59E0B' : '#FDE047'}
          />
        ) : (
          <MapTrifold
            size={14}
            weight="regular"
            color={isHighContrast ? '#22C55E' : '#4ADE80'}
          />
        )}
        <Text style={[styles.modeBadgeText, { color: badgeText }]}>
          {showOfflineVector ? ui.offlineRouteMapBadge : ui.osmLiveBadge}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  modeBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  modeBadgeText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});

