require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const { SUPPORTED_AREAS, areasData, safetyData } = require("./data/mockData");

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const sosDispatches = [];
let sosSequence = 101;

app.use(cors());
app.use(express.json({ limit: "256kb" }));

app.use((req, res, next) => {
  const startedAt = Date.now();
  res.on("finish", () => {
    const durationMs = Date.now() - startedAt;
    if (process.env.NODE_ENV !== "test") {
      console.log(
        `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${durationMs}ms)`
      );
    }
  });
  next();
});

/**
 * Resolves the requested area query parameter, defaulting to "gampola".
 * Returns null if the provided area key is not supported.
 */
function resolveAreaKey(rawArea) {
  if (rawArea === undefined || rawArea === null || String(rawArea).trim() === "") {
    return "gampola";
  }
  const normalized = String(rawArea).trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(areasData, normalized)
    ? normalized
    : null;
}

function sendUnsupportedArea(res, rawArea) {
  return res.status(400).json({
    error: "Unsupported area",
    message: `Area "${rawArea}" is not supported. Use one of: ${SUPPORTED_AREAS.join(", ")}.`,
    supportedAreas: SUPPORTED_AREAS,
  });
}

function validateSosPayload(body) {
  const errors = [];
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, errors: ["Request body must be a JSON object."] };
  }

  const areaKey =
    typeof body.area === "string" ? body.area.trim().toLowerCase() : "";
  if (!areaKey || !Object.prototype.hasOwnProperty.call(areasData, areaKey)) {
    errors.push(
      `area must be one of: ${SUPPORTED_AREAS.join(", ")}.`
    );
  }

  const peopleCount = Number(body.peopleCount);
  if (
    !Number.isInteger(peopleCount) ||
    peopleCount < 1 ||
    peopleCount > 500
  ) {
    errors.push("peopleCount must be an integer between 1 and 500.");
  }

  if (
    !Array.isArray(body.urgentNeeds) ||
    body.urgentNeeds.length === 0 ||
    body.urgentNeeds.some(
      (item) => typeof item !== "string" || item.trim().length === 0
    )
  ) {
    errors.push("urgentNeeds must be a non-empty array of strings.");
  }

  const rawPhone =
    body.phone === undefined || body.phone === null
      ? ""
      : typeof body.phone === "string"
        ? body.phone.trim()
        : null;
  if (rawPhone === null) {
    errors.push("phone must be a string when provided.");
  } else if (rawPhone.length > 0) {
    const phoneDigits = rawPhone.replace(/[\s\-()+]/g, "");
    if (!/^\d{9,15}$/.test(phoneDigits)) {
      errors.push("phone must be a valid phone number containing 9 to 15 digits.");
    }
  }

  const coords = body.coords;
  if (
    !coords ||
    typeof coords !== "object" ||
    typeof coords.lat !== "number" ||
    typeof coords.lng !== "number" ||
    !Number.isFinite(coords.lat) ||
    !Number.isFinite(coords.lng) ||
    coords.lat < -90 ||
    coords.lat > 90 ||
    coords.lng < -180 ||
    coords.lng > 180
  ) {
    errors.push("coords must be an object with finite numeric lat and lng.");
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  const cleanNeeds = body.urgentNeeds.map((item) => item.trim());
  const notes =
    typeof body.notes === "string" && body.notes.trim().length > 0
      ? body.notes.trim().slice(0, 280)
      : null;

  return {
    valid: true,
    value: {
      area: areaKey,
      peopleCount,
      urgentNeeds: cleanNeeds,
      phone: rawPhone,
      coords: {
        lat: Number(coords.lat.toFixed(6)),
        lng: Number(coords.lng.toFixed(6)),
      },
      notes,
    },
  };
}

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    lastSynced: new Date().toISOString(),
    source: "DMC & NBRO Sri Lanka",
    supportedAreas: SUPPORTED_AREAS,
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.get("/api/areas", (req, res) => {
  const areas = SUPPORTED_AREAS.map((key) => {
    const area = areasData[key];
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

  res.json({
    lastSynced: new Date().toISOString(),
    areas,
  });
});

app.get("/api/alerts", (req, res) => {
  const areaKey = resolveAreaKey(req.query.area);
  if (!areaKey) {
    return sendUnsupportedArea(res, req.query.area);
  }

  const area = areasData[areaKey];
  res.json({
    area: area.id,
    areaName: area.name,
    district: area.district,
    highestLevel: area.highestAlertLevel,
    lastSynced: new Date().toISOString(),
    alerts: area.alerts,
  });
});

app.get("/api/affected-areas", (req, res) => {
  const areaKey = resolveAreaKey(req.query.area);
  if (!areaKey) {
    return sendUnsupportedArea(res, req.query.area);
  }

  const area = areasData[areaKey];
  res.json({
    area: area.id,
    areaName: area.name,
    center: area.center,
    defaultZoom: area.defaultZoom,
    lastSynced: new Date().toISOString(),
    hazardZones: area.hazardZones,
    blockedRoads: area.blockedRoads,
    gnDivisions: area.gnDivisions,
  });
});

app.get("/api/shelters", (req, res) => {
  const areaKey = resolveAreaKey(req.query.area);
  if (!areaKey) {
    return sendUnsupportedArea(res, req.query.area);
  }

  const area = areasData[areaKey];
  res.json({
    area: area.id,
    areaName: area.name,
    center: area.center,
    lastSynced: new Date().toISOString(),
    shelters: area.shelters,
  });
});

app.get("/api/routes", (req, res) => {
  const areaKey = resolveAreaKey(req.query.area);
  if (!areaKey) {
    return sendUnsupportedArea(res, req.query.area);
  }

  const area = areasData[areaKey];
  const availableShelterIds = area.shelters.map((s) => s.id);
  const requestedShelterId =
    typeof req.query.shelterId === "string" && req.query.shelterId.trim() !== ""
      ? req.query.shelterId.trim()
      : availableShelterIds[0];

  const route = area.routes[requestedShelterId];
  if (!route) {
    return res.status(404).json({
      error: "Shelter route not found",
      message: `No route found for shelterId "${requestedShelterId}" in area "${areaKey}".`,
      availableShelterIds,
    });
  }

  res.json({
    ...route,
    areaName: area.name,
    availableShelterIds,
    lastSynced: new Date().toISOString(),
  });
});

app.get("/api/safety", (req, res) => {
  res.json({
    lastSynced: new Date().toISOString(),
    source: "DMC & NBRO Sri Lanka",
    ...safetyData,
  });
});

app.post("/api/sos", (req, res) => {
  const validation = validateSosPayload(req.body);
  if (!validation.valid) {
    return res.status(400).json({
      error: "Validation failed",
      details: validation.errors,
    });
  }

  const payload = validation.value;
  const area = areasData[payload.area];
  const ticketId = `SR-${String(sosSequence++).padStart(3, "0")}`;
  const timestamp = new Date().toISOString();
  const needsJoined = payload.urgentNeeds.join(", ");

  const phoneSuffixEn = payload.phone ? ` | Tel: ${payload.phone}` : "";
  const phoneSuffixSi = payload.phone ? ` | දු.ක: ${payload.phone}` : "";
  const phoneSuffixTa = payload.phone ? ` | எண்: ${payload.phone}` : "";

  const record = {
    ticketId,
    status: "Dispatched",
    statusLabel: {
      en: "DISPATCHED TO DMC 117",
      si: "DMC 117 වෙත යොමු කළා",
      ta: "DMC 117 இற்கு அனுப்பப்பட்டது",
    },
    timestamp,
    summary: {
      area: payload.area,
      areaName: area.name,
      peopleCount: payload.peopleCount,
      urgentNeeds: payload.urgentNeeds,
      phone: payload.phone,
      coords: payload.coords,
      notes: payload.notes,
      smsFallbackText: {
        en: `SOS ${ticketId} | ${area.name.en} | People: ${payload.peopleCount} | Needs: ${needsJoined} | GPS: ${payload.coords.lat},${payload.coords.lng}${phoneSuffixEn}`,
        si: `SOS ${ticketId} | ${area.name.si} | පිරිස: ${payload.peopleCount} | අවශ්‍යතා: ${needsJoined} | GPS: ${payload.coords.lat},${payload.coords.lng}${phoneSuffixSi}`,
        ta: `SOS ${ticketId} | ${area.name.ta} | நபர்கள்: ${payload.peopleCount} | தேவைகள்: ${needsJoined} | GPS: ${payload.coords.lat},${payload.coords.lng}${phoneSuffixTa}`,
      },
    },
  };

  sosDispatches.push(record);
  return res.status(201).json(record);
});

app.get("/api/sos", (req, res) => {
  res.json({
    count: sosDispatches.length,
    dispatches: sosDispatches,
  });
});

app.use((req, res) => {
  res.status(404).json({
    error: "Endpoint not found",
    path: req.originalUrl,
  });
});

app.use((err, req, res, next) => {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: "Invalid JSON payload",
      message: "Request body could not be parsed as valid JSON.",
    });
  }
  console.error("Unhandled API error:", err);
  return res.status(500).json({
    error: "Internal server error",
  });
});

if (require.main === module) {
  app.listen(PORT, HOST, () => {
    console.log(
      `SafeReach API running on http://${HOST}:${PORT} (source: DMC & NBRO Sri Lanka)`
    );
  });
}

module.exports = app;
