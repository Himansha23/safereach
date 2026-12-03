import { CloudSlash, MapTrifold } from 'phosphor-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { useAppContext } from '@/context/AppContext';
import type { AffectedAreasResponse, LatLngTuple } from '@/types/safereach';

interface HazardMapViewProps {
  data: AffectedAreasResponse;
  height?: number;
}

interface SerializedZone {
  id: string;
  hazardType: 'flood' | 'landslide';
  level: number;
  severityLabel: string;
  name: string;
  description: string;
  waterDepthLabel: string;
  coordinates: LatLngTuple[];
  geojson: AffectedAreasResponse['hazardZones'][number]['geojson'];
}

interface SerializedRoad {
  id: string;
  roadName: string;
  statusLabel: string;
  reason: string;
  detourHint: string;
  coords: { lat: number; lng: number };
  polyline: LatLngTuple[];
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

function buildLeafletHtml(params: {
  areaId: string;
  center: { lat: number; lng: number };
  defaultZoom: number;
  zones: SerializedZone[];
  roads: SerializedRoad[];
  isHighContrast: boolean;
  detourPrefix: string;
}): string {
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
      filter: invert(100%) hue-rotate(180deg) brightness(88%) contrast(120%) grayscale(30%);
    }
    .leaflet-control-zoom a {
      background: #121826 !important;
      color: #F8FAFC !important;
      border: 1px solid #263042 !important;
      font-weight: 700;
    }
    .leaflet-popup-content-wrapper, .leaflet-popup-tip {
      background: #121826 !important;
      color: #F8FAFC !important;
      border: 1px solid #263042 !important;
    }
    .leaflet-control-attribution {
      background: rgba(11, 17, 32, 0.86) !important;
      color: #94A3B8 !important;
    }
    .leaflet-control-attribution a {
      color: #94A3B8 !important;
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
      min-width: 180px;
      max-width: 240px;
      line-height: 1.4;
    }
    .sr-popup-badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 800;
      padding: 2px 7px;
      border-radius: 6px;
      margin-bottom: 5px;
      letter-spacing: 0.3px;
    }
    .sr-popup-title {
      font-size: 13px;
      font-weight: 800;
      margin-bottom: 4px;
      color: ${hc ? '#F8FAFC' : '#0F172A'};
    }
    .sr-popup-meta {
      font-size: 12px;
      font-weight: 600;
      margin-bottom: 3px;
      color: ${hc ? '#F87171' : '#991B1B'};
    }
    .sr-popup-desc {
      font-size: 12px;
      color: ${hc ? '#94A3B8' : '#334155'};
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
      background: ${hc ? '#DC2626' : '#991B1B'};
      color: #FFFFFF;
      border: 2px solid ${hc ? '#F87171' : '#FFFFFF'};
      box-shadow: 0 2px 6px rgba(0,0,0,0.4);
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
      }).setView([DATA.center.lat, DATA.center.lng], DATA.defaultZoom || 14);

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

      var allBounds = L.latLngBounds([]);
      var hc = DATA.isHighContrast;

      (DATA.zones || []).forEach(function (zone) {
        var isFlood = zone.hazardType === 'flood';
        var strokeColor = hc
          ? (isFlood ? '#F87171' : '#FBBF24')
          : isFlood
          ? '#DC2626'
          : '#D97706';
        var fillColor = hc
          ? (isFlood ? '#DC2626' : '#D97706')
          : isFlood
          ? '#EF4444'
          : '#F59E0B';
        var badgeBg = hc ? (isFlood ? '#DC2626' : '#FBBF24') : strokeColor;
        var badgeText = hc ? (isFlood ? '#FFFFFF' : '#000000') : '#FFFFFF';

        var layer = L.geoJSON(zone.geojson, {
          style: function () {
            return {
              color: strokeColor,
              weight: hc ? 3 : 2.5,
              dashArray: isFlood ? '8, 6' : '4, 4',
              fillColor: fillColor,
              fillOpacity: hc ? 0.34 : 0.28
            };
          }
        }).addTo(map);

        var popupHtml =
          '<div class="sr-popup">' +
          '<div class="sr-popup-badge" style="background:' + badgeBg + ';color:' + badgeText + ';border:1px solid ' + strokeColor + ';">' +
          esc(zone.severityLabel) +
          '</div>' +
          '<div class="sr-popup-title">' + esc(zone.name) + '</div>' +
          '<div class="sr-popup-meta">' + esc(zone.waterDepthLabel) + '</div>' +
          '<div class="sr-popup-desc">' + esc(zone.description) + '</div>' +
          '</div>';
        layer.bindPopup(popupHtml);

        try {
          allBounds.extend(layer.getBounds());
        } catch (e) {}
      });

      (DATA.roads || []).forEach(function (road) {
        if (road.polyline && road.polyline.length >= 2) {
          var line = L.polyline(road.polyline, {
            color: hc ? '#F87171' : '#991B1B',
            weight: 5,
            opacity: 0.95,
            dashArray: '10, 8'
          }).addTo(map);
          try {
            allBounds.extend(line.getBounds());
          } catch (e) {}
        }

        if (road.coords) {
          var icon = L.divIcon({
            className: '',
            html: '<div class="sr-closed-marker"><svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="3" y1="3" x2="11" y2="11"/><line x1="11" y1="3" x2="3" y2="11"/></svg></div>',
            iconSize: [28, 28],
            iconAnchor: [14, 14]
          });
          var marker = L.marker([road.coords.lat, road.coords.lng], { icon: icon }).addTo(map);
          var roadPopup =
            '<div class="sr-popup">' +
            '<div class="sr-popup-badge" style="background:' + (hc ? '#DC2626' : '#991B1B') + ';color:#FFFFFF;border:1px solid ' + (hc ? '#F87171' : '#991B1B') + ';">' +
            esc(road.statusLabel) +
            '</div>' +
            '<div class="sr-popup-title">' + esc(road.roadName) + '</div>' +
            '<div class="sr-popup-desc">' + esc(road.reason) + '</div>' +
            '<div class="sr-popup-meta" style="margin-top:4px;">' + esc(DATA.detourPrefix) + ' ' + esc(road.detourHint) + '</div>' +
            '</div>';
          marker.bindPopup(roadPopup);
          allBounds.extend([road.coords.lat, road.coords.lng]);
        }
      });

      if (allBounds.isValid()) {
        map.fitBounds(allBounds, { padding: [26, 26], maxZoom: 15, animate: true });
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

function buildOfflineSvgHtml(params: {
  areaName: string;
  center: { lat: number; lng: number };
  zones: SerializedZone[];
  roads: SerializedRoad[];
  isHighContrast: boolean;
  savedBadgeText: string;
  roadClosedLabel: string;
}): string {
  const { areaName, center, zones, roads, isHighContrast: hc, savedBadgeText, roadClosedLabel } =
    params;

  const W = 400;
  const H = 280;
  const padX = 36;
  const padTop = 44;
  const padBottom = 46;

  // Gather all lat/lng coordinates to project onto the SVG viewport.
  const allPoints: LatLngTuple[] = [[center.lat, center.lng]];
  zones.forEach((z) => z.coordinates.forEach((pt) => allPoints.push(pt)));
  roads.forEach((r) => {
    r.polyline.forEach((pt) => allPoints.push(pt));
    allPoints.push([r.coords.lat, r.coords.lng]);
  });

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

  const latSpan = Math.max(maxLat - minLat, 0.006);
  const lngSpan = Math.max(maxLng - minLng, 0.006);
  const usableW = W - padX * 2;
  const usableH = H - padTop - padBottom;

  const project = (lat: number, lng: number): [number, number] => {
    const x = padX + ((lng - minLng) / lngSpan) * usableW;
    // Higher latitude is north (top of SVG).
    const y = padTop + ((maxLat - lat) / latSpan) * usableH;
    return [Number(x.toFixed(1)), Number(y.toFixed(1))];
  };

  const bg = hc ? '#0B1120' : '#F1F5F9';
  const gridColor = hc ? '#1E293B' : '#CBD5E1';
  const riverColor = hc ? '#38BDF8' : '#93C5FD';
  const textPrimary = hc ? '#F8FAFC' : '#0F172A';
  const pillBg = hc ? '#121826' : '#FFFFFF';
  const pillBorder = hc ? '#263042' : '#0F172A';

  // Render subtle schematic river curving through the first flood zone (or across center).
  const firstFlood = zones.find((z) => z.hazardType === 'flood');
  let riverPath = `M 0 ${H * 0.42} Q ${W * 0.45} ${H * 0.34}, ${W} ${H * 0.56}`;
  if (firstFlood && firstFlood.coordinates.length > 0) {
    const projected = firstFlood.coordinates.map(([lat, lng]) => project(lat, lng));
    const avgX = projected.reduce((acc, p) => acc + p[0], 0) / projected.length;
    const avgY = projected.reduce((acc, p) => acc + p[1], 0) / projected.length;
    riverPath = `M 0 ${Math.max(30, avgY - 26).toFixed(1)} Q ${avgX.toFixed(1)} ${avgY.toFixed(1)}, ${W} ${Math.min(H - 30, avgY + 28).toFixed(1)}`;
  }

  const zoneSvgParts = zones
    .map((zone) => {
      const pts = zone.coordinates.map(([lat, lng]) => project(lat, lng));
      if (pts.length < 3) {
        return '';
      }
      const pointsAttr = pts.map(([x, y]) => `${x},${y}`).join(' ');
      const cx = pts.reduce((sum, p) => sum + p[0], 0) / pts.length;
      const cy = pts.reduce((sum, p) => sum + p[1], 0) / pts.length;
      const isFlood = zone.hazardType === 'flood';
      const stroke = hc
        ? isFlood
          ? '#F87171'
          : '#FBBF24'
        : isFlood
          ? '#DC2626'
          : '#D97706';
      const patternId = isFlood ? 'floodHatch' : 'landslideHatch';
      const label = escapeXml(truncateLabel(zone.name, 26));
      const labelW = Math.min(200, Math.max(108, label.length * 6.4 + 16));
      const lx = Math.max(12, Math.min(W - labelW - 12, cx - labelW / 2));
      const ly = Math.max(padTop - 8, Math.min(H - padBottom - 16, cy - 11));

      return `
        <polygon
          points="${pointsAttr}"
          fill="url(#${patternId})"
          stroke="${stroke}"
          stroke-width="${hc ? 2.5 : 2}"
          stroke-dasharray="${isFlood ? '7,4' : '4,3'}"
        />
        <rect
          x="${lx.toFixed(1)}"
          y="${ly.toFixed(1)}"
          width="${labelW.toFixed(1)}"
          height="22"
          rx="6"
          fill="${pillBg}"
          stroke="${stroke}"
          stroke-width="1.5"
        />
        <text
          x="${(lx + labelW / 2).toFixed(1)}"
          y="${(ly + 14.5).toFixed(1)}"
          text-anchor="middle"
          font-size="10.5"
          font-weight="800"
          fill="${textPrimary}"
        >${label}</text>
      `;
    })
    .join('\n');

  const roadSvgParts = roads
    .map((road) => {
      const pts = road.polyline.map(([lat, lng]) => project(lat, lng));
      const [mx, my] = project(road.coords.lat, road.coords.lng);
      const stroke = hc ? '#F87171' : '#991B1B';
      const markerBg = hc ? '#DC2626' : '#991B1B';
      const markerText = '#FFFFFF';
      const roadLabel = escapeXml(truncateLabel(road.roadName, 26));
      const labelW = Math.min(220, Math.max(118, roadLabel.length * 6.3 + 22));
      const lx = Math.max(12, Math.min(W - labelW - 12, mx - labelW / 2));
      const ly = Math.min(H - padBottom - 20, my + 16);

      const polylineSvg =
        pts.length >= 2
          ? `<polyline
              points="${pts.map(([x, y]) => `${x},${y}`).join(' ')}"
              fill="none"
              stroke="${stroke}"
              stroke-width="4"
              stroke-dasharray="8,6"
              stroke-linecap="round"
            />`
          : '';

      return `
        ${polylineSvg}
        <circle cx="${mx}" cy="${my}" r="11" fill="${markerBg}" stroke="${hc ? '#F87171' : '#FFFFFF'}" stroke-width="2" />
        <line x1="${(mx - 4).toFixed(1)}" y1="${(my - 4).toFixed(1)}" x2="${(mx + 4).toFixed(1)}" y2="${(my + 4).toFixed(1)}" stroke="${markerText}" stroke-width="2.2" stroke-linecap="round" />
        <line x1="${(mx + 4).toFixed(1)}" y1="${(my - 4).toFixed(1)}" x2="${(mx - 4).toFixed(1)}" y2="${(my + 4).toFixed(1)}" stroke="${markerText}" stroke-width="2.2" stroke-linecap="round" />
        <rect
          x="${lx.toFixed(1)}"
          y="${ly.toFixed(1)}"
          width="${labelW.toFixed(1)}"
          height="22"
          rx="6"
          fill="${pillBg}"
          stroke="${stroke}"
          stroke-width="1.5"
        />
        <text
          x="${(lx + labelW / 2).toFixed(1)}"
          y="${(ly + 14.5).toFixed(1)}"
          text-anchor="middle"
          font-size="10.5"
          font-weight="700"
          fill="${hc ? '#F87171' : '#991B1B'}"
        >${roadLabel || escapeXml(roadClosedLabel)}</text>
      `;
    })
    .join('\n');

  const safeAreaName = escapeXml(truncateLabel(areaName, 26));
  const safeSavedBadge = escapeXml(savedBadgeText);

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
  <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${safeAreaName} ${safeSavedBadge}">
    <defs>
      <pattern id="floodHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="8" height="8" fill="${hc ? 'rgba(220,38,38,0.26)' : 'rgba(220,38,38,0.16)'}" />
        <line x1="0" y1="0" x2="0" y2="8" stroke="${hc ? '#F87171' : '#DC2626'}" stroke-width="1.5" />
      </pattern>
      <pattern id="landslideHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
        <rect width="8" height="8" fill="${hc ? 'rgba(217,119,6,0.22)' : 'rgba(217,119,6,0.18)'}" />
        <line x1="0" y1="0" x2="0" y2="8" stroke="${hc ? '#FBBF24' : '#D97706'}" stroke-width="1.5" />
      </pattern>
    </defs>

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

    <!-- Schematic waterway -->
    <path d="${riverPath}" fill="none" stroke="${riverColor}" stroke-width="14" stroke-linecap="round" opacity="${hc ? '0.28' : '0.45'}" />
    <path d="${riverPath}" fill="none" stroke="${riverColor}" stroke-width="2" stroke-dasharray="6,6" opacity="0.7" />

    <!-- Hazard Zone Polygons -->
    ${zoneSvgParts}

    <!-- Blocked Roads -->
    ${roadSvgParts}

    <!-- Top-Left Area Label & Compass -->
    <rect x="10" y="10" width="26" height="26" rx="13" fill="${pillBg}" stroke="${pillBorder}" stroke-width="1.5" />
    <text x="23" y="27" text-anchor="middle" font-size="11" font-weight="900" fill="${textPrimary}">N</text>

    <!-- Bottom Offline Vector Map Badge -->
    <rect x="10" y="${H - 32}" width="232" height="22" rx="6" fill="${pillBg}" stroke="${pillBorder}" stroke-width="1" />
    <text x="20" y="${H - 17}" font-size="10.5" font-weight="700" fill="${hc ? '#94A3B8' : '#0F172A'}">${safeSavedBadge}</text>
  </svg>
</body>
</html>`;
}

export function HazardMapView({ data, height = 296 }: HazardMapViewProps) {
  const { isOfflineMode, isHighContrast, colors, ui, t } = useAppContext();
  const [tileLoadFailed, setTileLoadFailed] = useState<boolean>(false);

  // Reset tile failure state when user returns online or switches area.
  useEffect(() => {
    setTileLoadFailed(false);
  }, [isOfflineMode, data.area]);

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

  const serializedZones = useMemo<SerializedZone[]>(
    () =>
      data.hazardZones.map((zone) => ({
        id: zone.id,
        hazardType: zone.hazardType,
        level: zone.level,
        severityLabel: t(zone.severityLabel),
        name: t(zone.name),
        description: t(zone.description),
        waterDepthLabel: t(zone.waterDepthLabel),
        coordinates: zone.coordinates,
        geojson: zone.geojson,
      })),
    [data.hazardZones, t]
  );

  const serializedRoads = useMemo<SerializedRoad[]>(
    () =>
      data.blockedRoads.map((road) => ({
        id: road.id,
        roadName: t(road.roadName),
        statusLabel: t(road.statusLabel),
        reason: t(road.reason),
        detourHint: t(road.detourHint),
        coords: road.coords,
        polyline: road.polyline,
      })),
    [data.blockedRoads, t]
  );

  const mapHtml = useMemo(() => {
    if (showOfflineVector) {
      return buildOfflineSvgHtml({
        areaName: t(data.areaName),
        center: data.center,
        zones: serializedZones,
        roads: serializedRoads,
        isHighContrast,
        savedBadgeText: ui.offlineVectorMapSavedBadge,
        roadClosedLabel: ui.roadClosedLabel,
      });
    }

    return buildLeafletHtml({
      areaId: data.area,
      center: data.center,
      defaultZoom: data.defaultZoom,
      zones: serializedZones,
      roads: serializedRoads,
      isHighContrast,
      detourPrefix: ui.detourPrefix,
    });
  }, [
    showOfflineVector,
    data.area,
    data.areaName,
    data.center,
    data.defaultZoom,
    serializedZones,
    serializedRoads,
    isHighContrast,
    ui.offlineVectorMapSavedBadge,
    ui.roadClosedLabel,
    ui.detourPrefix,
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
    ? '#121826'
    : showOfflineVector
      ? '#1E293B'
      : '#0F172A';
  const badgeText = isHighContrast ? '#F8FAFC' : '#FFFFFF';
  const badgeBorder = isHighContrast ? '#263042' : 'rgba(255,255,255,0.28)';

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
        // Native WebView is unsupported on react-native-web; use a sandboxed iframe with srcDoc.
        React.createElement('iframe', {
          title: `${t(data.areaName)} ${ui.affectedAreasTitle}`,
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
          key={`${data.area}-${showOfflineVector ? 'svg' : 'osm'}-${isHighContrast ? 'hc' : 'day'}`}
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

      {/* Top-Right Live OSM / Offline Vector Badge */}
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
            color={isHighContrast ? '#FBBF24' : '#FDE047'}
          />
        ) : (
          <MapTrifold
            size={14}
            weight="regular"
            color={isHighContrast ? '#4ADE80' : '#4ADE80'}
          />
        )}
        <Text style={[styles.modeBadgeText, { color: badgeText }]}>
          {showOfflineVector ? ui.offlineVectorMapBadge : ui.osmLiveBadge}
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

