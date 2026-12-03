# SafeReach — Disaster Response & Evacuation Assistant

**SafeReach** is a stress-resilient, offline-first mobile and web disaster response prototype built for Sri Lanka as part of the **UCSC IS 2211 (Human-Computer Interaction)** course. It helps citizens receive verified disaster alerts, view affected hazard zones, locate open safe shelters, follow safe evacuation detours, check step-by-step safety instructions, and send SOS distress beacons — even under low visibility or poor network connectivity.

---

## Key Features

- **Trilingual Interface (`සිං | த | EN`)** — Dynamic translation across Sinhala, Tamil, and English for all UI labels, alerts, shelters, routes, safety checklists, and SOS messages.
- **Low-Visibility High-Contrast Mode (`◐`)** — Global toggle switching to a pure black (`#000000`) background with high-contrast yellow (`#FACC15`) and white (`#FFFFFF`) typography for night-time, smoke, or power-outage conditions.
- **Dual-Coded Alert Indicators** — Colorblind- and stress-safe severity badges combining color, geometric shape, and text (`▲ LEVEL 3 • RED`, `◆ LEVEL 2 • AMBER`, `● SAFE / OPEN`).
- **100% Free & Open-Source Mapping** — Interactive **Leaflet.js + OpenStreetMap (OSM)** maps rendered via `react-native-webview` with zero paid API keys, backed by an **Offline Vector SVG Map** fallback when offline. External navigation opens free OpenStreetMap Directions URLs (`geo:` / OSM).
- **Offline-First Resilience** — Persistent sync indicator (`Live Synced` vs `Offline: Saved copy`), `AsyncStorage` caching with bundled local JSON fallback, and `expo-sms` fallback for sending SOS messages when mobile data is unavailable.
- **Emergency SOS Beacon & ICE Support** — Guided SOS dispatch with `- / +` steppers (preventing typing errors under panic), GPS coordinate attachment, personal emergency contact (ICE) support, and a live SMS preview before sending.
- **Realistic Sri Lankan Disaster Scenarios** — Simulated datasets for **Colombo (Kelani Valley)**, **Udapalatha / Gampola**, and **Ratnapura**, complete with DMC, NBRO, and Department of Meteorology verification badges.

---

## HCI & Accessibility Principles (IS 2211)

| Principle | Implementation in SafeReach |
| --- | --- |
| **Hick's Law & Stress-UX** | Uncluttered Home screen with a maximum of 4 primary navigation choices and zero redundant telemetry. |
| **Fitts's Law & WCAG 2.2 AA** | Minimum `48px` touch targets, `8px+` spacing, clear focus states, and `>= 4.5:1` contrast ratio. |
| **Miller's Law** | Safety guidance chunked into a maximum of 5 actionable steps per hazard. |
| **Dual-Coding** | Hazard severity and shelter statuses always pair color with distinct geometric icons and text labels. |
| **Error Prevention** | Stepper controls (`- / +`) and live SMS previews replace free-form typing on the SOS screen. |

---

## Application Screens

| Screen | File | Purpose |
| --- | --- | --- |
| **Home** | `safereach-app/src/app/index.tsx` | Area selector, active alert banner, sync status, language & high-contrast toggles, and 4 primary actions. |
| **Active Alerts** | `safereach-app/src/app/alerts.tsx` | Verified DMC / NBRO / Met Dept disaster alerts with severity levels and timestamps. |
| **Affected Areas** | `safereach-app/src/app/affected-areas.tsx` | Interactive Leaflet/OSM hazard zone map with Offline Vector SVG fallback. |
| **Safe Shelters** | `safereach-app/src/app/shelters.tsx` | Nearby evacuation centers with capacity, accessibility facilities, and open/full status. |
| **Route to Shelter** | `safereach-app/src/app/route.tsx` | Safe detour routing around flooded/blocked roads plus "Open in Maps" OSM link. |
| **Safety Guide** | `safereach-app/src/app/safety.tsx` | Chunked 5-step hazard instructions and interactive emergency preparedness checklists. |
| **Emergency SOS** | `safereach-app/src/app/sos.tsx` | Low-friction SOS beacon, personal ICE contact support, API dispatch, and offline SMS fallback. |

---

## Tech Stack

- **Mobile & Web App (`safereach-app`)**: Expo (`~58`), React Native (`0.88`), Expo Router, TypeScript, `react-native-webview` (Leaflet.js + OpenStreetMap), `react-native-svg`, `AsyncStorage`, `expo-location`, `expo-sms`, `expo-linking`, `phosphor-react-native`.
- **REST API (`safereach-api`)**: Node.js, Express (`^5.3`), `cors`, `dotenv`.

---

## Project Structure

```text
SafeReach-Project/
├── README.md
├── .gitignore
├── safereach-api/           # Node.js + Express REST API
│   ├── server.js            # API server & SOS dispatch endpoints
│   ├── data/                # Simulated Sri Lankan disaster datasets
│   └── package.json
└── safereach-app/           # Expo (React Native + Web) application
    ├── app.json
    ├── eas.json
    ├── assets/
    └── src/
        ├── app/             # Expo Router screens
        ├── components/      # Reusable UI & map components
        ├── constants/       # Colors, themes, configuration
        ├── context/         # Language, theme, and offline state
        ├── data/            # Bundled offline fallback JSON data
        ├── services/        # API client & caching layer
        ├── types/           # TypeScript interfaces
        └── utils/           # Palette & helper utilities
```

---

## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **Expo Go** app on Android/iOS (or an Android/iOS simulator / web browser)

### 1. Start the Backend API (`safereach-api`)

```bash
cd safereach-api
npm install
```

Create a `.env` file in `safereach-api/`:

```env
PORT=3000
NODE_ENV=development
```

Start the server:

```bash
npm start
```

The API will run at `http://localhost:3000` (and on your local network IP for physical mobile devices).

### 2. Start the Mobile / Web App (`safereach-app`)

```bash
cd safereach-app
npm install
```

Create a `.env` file in `safereach-app/` pointing to your API server (use your computer's local Wi-Fi IP when testing on a physical phone with Expo Go):

```env
EXPO_PUBLIC_API_URL=http://<YOUR_LOCAL_IP>:3000
```

Start Expo:

```bash
npm start
```

You can also target a specific platform directly:

```bash
npm run android
npm run ios
npm run web
```

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check and server status |
| `GET` | `/api/areas` | List available monitored Sri Lankan areas |
| `GET` | `/api/alerts` | Fetch active verified disaster alerts |
| `GET` | `/api/affected-areas` | Fetch hazard zones and affected locations |
| `GET` | `/api/shelters` | Fetch safe shelters and capacity details |
| `GET` | `/api/routes` | Fetch safe evacuation detour routes |
| `GET` | `/api/safety` | Fetch chunked safety guides and checklists |
| `POST` | `/api/sos` | Submit an emergency SOS dispatch request |
| `GET` | `/api/sos` | Retrieve submitted SOS dispatch logs |

---

## License

Developed for academic purposes — **UCSC IS 2211 (Human-Computer Interaction)**.
