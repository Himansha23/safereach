# SafeReach — Disaster Response & Evacuation Assistant

SafeReach is a stress-resilient, offline-first mobile and web disaster response prototype built for Sri Lanka as part of the **UCSC IS 2211 (Human-Computer Interaction)** course. It helps citizens receive verified disaster alerts, view affected hazard zones, locate open safe shelters, follow safe evacuation detours, check step-by-step safety instructions, and send SOS distress beacons — even under low visibility or poor network connectivity.

---

## Key Features

- **Trilingual Interface (`සිං` | `த` | `EN`)** — Dynamic translation across Sinhala, Tamil, and English for all UI labels, alerts, shelters, routes, safety checklists, and SOS messages.
- **Low-Visibility High-Contrast Mode (`◐`)** — Global toggle switching to a pure black (`#000000`) background with high-contrast yellow (`#FACC15`) and white (`#FFFFFF`) typography for night-time, smoke, or power-outage conditions.
- **Dual-Coded Alert Indicators** — Colorblind- and stress-safe severity badges combining color, geometric shape, and text (`▲ LEVEL 3 • RED`, `◆ LEVEL 2 • AMBER`, `● SAFE / OPEN`).
- **100% Free & Open-Source Mapping** — Interactive Leaflet.js + OpenStreetMap (OSM) maps rendered via `react-native-webview` with zero paid API keys, backed by an **Offline Vector SVG Map** fallback when offline. External navigation opens free OpenStreetMap Directions URLs (`geo:` / OSM).
- **Offline-First Resilience** — Persistent sync indicator (`Live Synced` vs `Offline: Saved copy`), `AsyncStorage` caching with bundled local JSON fallback, and `expo-sms` fallback for sending SOS messages when mobile data is unavailable.
- **Emergency SOS Beacon & ICE Support** — Guided SOS dispatch with `-` / `+` steppers (preventing typing errors under panic), GPS coordinate attachment, personal emergency contact (ICE) support saved locally on-device, and a live SMS preview before sending.
- **Realistic Sri Lankan Disaster Scenarios** — Simulated datasets for **Colombo (Kelani Valley)**, **Udapalatha / Gampola**, and **Ratnapura**, complete with DMC, NBRO, and Department of Meteorology verification badges.

---

## HCI & Accessibility Principles (IS 2211)

| Principle | Implementation in SafeReach |
| :--- | :--- |
| **Hick's Law & Stress-UX** | Uncluttered Home screen with a maximum of 4 primary navigation choices and zero redundant telemetry. |
| **Fitts's Law & WCAG 2.2 AA** | Minimum `48px` touch targets, `8px+` spacing, clear focus states, and `>= 4.5:1` contrast ratio. |
| **Miller's Law** | Safety guidance chunked into a maximum of 5 actionable steps per hazard. |
| **Dual-Coding** | Hazard severity and shelter statuses always pair color with distinct geometric icons and text labels. |
| **Error Prevention** | Stepper controls (`-` / `+`) and live SMS previews replace free-form typing on the SOS screen. |

---

## Application Screens

| Screen | File | Purpose |
| :--- | :--- | :--- |
| **Home** | `safereach-app/src/app/index.tsx` | Area selector, active alert banner, sync status, language & high-contrast toggles, and 4 primary actions. |
| **Active Alerts** | `safereach-app/src/app/alerts.tsx` | Verified DMC / NBRO / Met Dept disaster alerts with severity levels and timestamps. |
| **Affected Areas** | `safereach-app/src/app/affected-areas.tsx` | Interactive Leaflet/OSM hazard zone map with Offline Vector SVG fallback. |
| **Safe Shelters** | `safereach-app/src/app/shelters.tsx` | Nearby evacuation centers with capacity, accessibility facilities, and open/full status. |
| **Route to Shelter** | `safereach-app/src/app/route.tsx` | Safe detour routing around flooded/blocked roads plus "Open in Maps" OSM link. |
| **Safety Guide** | `safereach-app/src/app/safety.tsx` | Chunked 5-step hazard instructions and interactive emergency preparedness checklists. |
| **Emergency SOS** | `safereach-app/src/app/sos.tsx` | Low-friction SOS beacon, personal ICE contact support, API dispatch, and offline SMS fallback. |

---

## Tech Stack

- **Mobile & Web App (`safereach-app`):** Expo (~58), React Native (0.88), Expo Router, TypeScript, `react-native-webview` (Leaflet.js + OpenStreetMap), `react-native-svg`, `AsyncStorage`, `expo-location`, `expo-sms`, `expo-linking`, `phosphor-react-native`.
- **REST API (`safereach-api`):** Node.js, Express (^5.3), `cors`, `dotenv`.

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

## Comprehensive Setup Guide

### Prerequisites

Install the following tools on your machine before starting:

1. **Node.js (v18 LTS or newer)** and **npm** — [Download Node.js](https://nodejs.org/)
2. **Git** — [Download Git](https://git-scm.com/)
3. **Expo Go** on your physical smartphone (for mobile testing):
   - [Expo Go for Android (Google Play)](https://play.google.com/store/apps/details?id=host.exp.exponent)
   - [Expo Go for iOS (App Store)](https://apps.apple.com/app/expo-go/id982107779)

Verify your installation by running:

```bash
node -v
npm -v
git --version
```

---

### Step 1: Clone the Repository

Open a terminal (Command Prompt / PowerShell on Windows, or Terminal on macOS/Linux) and clone the project:

```bash
git clone <YOUR_REPOSITORY_URL>
cd SafeReach-Project
```

---

### Step 2: Find Your Computer's Local Wi-Fi IP Address

If you are testing on a **physical smartphone**, the app cannot connect to `http://localhost:3000` (because `localhost` points to the phone itself). You must use your computer's local Wi-Fi IPv4 address.

- **Windows (Command Prompt / PowerShell):**
  ```cmd
  ipconfig
  ```
  Look under **Wireless LAN adapter Wi-Fi** for **IPv4 Address** (e.g., `192.168.1.15`).

- **macOS:**
  ```bash
  ipconfig getifaddr en0
  ```

- **Linux:**
  ```bash
  hostname -I
  ```

*(Make sure both your computer and your smartphone are connected to the **same Wi-Fi network**.)*

---

### Step 3: Set Up & Start the Backend API (`safereach-api`)

1. Navigate to the API directory and install dependencies:
   ```bash
   cd safereach-api
   npm install
   ```

2. Create a `.env` file inside `safereach-api/` with the following content:
   ```env
   PORT=3000
   NODE_ENV=development
   ```

3. Start the API server:
   ```bash
   npm start
   ```

4. **Verify the API is running:** Open a browser and visit:
   ```text
   http://localhost:3000/api/health
   ```
   You should see a JSON health response confirming the server is active. Leave this terminal window open.

---

### Step 4: Set Up & Start the Mobile / Web App (`safereach-app`)

1. Open a **second terminal window**, navigate to `safereach-app/`, and install dependencies:
   ```bash
   cd safereach-app
   npm install
   ```

2. Create a `.env` file inside `safereach-app/` pointing to your backend API:
   - **For physical phone (Expo Go):** Replace `<YOUR_LOCAL_IP>` with the IP address from Step 2:
     ```env
     EXPO_PUBLIC_API_URL=http://<YOUR_LOCAL_IP>:3000
     ```
   - **For Web Browser / iOS Simulator only:**
     ```env
     EXPO_PUBLIC_API_URL=http://localhost:3000
     ```
   - **For Android Emulator only:**
     ```env
     EXPO_PUBLIC_API_URL=[http://10.0.2.2:3000](http://10.0.2.2:3000)
     ```

3. Start the Expo development server:
   ```bash
   npm start
   ```
   *(If you previously ran the app with a different IP address, clear the cache using `npx expo start -c`.)*

4. **Launch the App:**
   - **Android Phone:** Open **Expo Go** → tap **Scan QR Code** → scan the QR code shown in the terminal.
   - **iPhone:** Open the default **Camera** app → point at the QR code → tap the Expo Go notification.
   - **Web Browser:** Press `w` in the terminal, or run:
     ```bash
     npm run web
     ```
   - **Android / iOS Simulator:** Press `a` (Android) or `i` (iOS), or run `npm run android` / `npm run ios`.

> **Campus / Restrictive Wi-Fi Tip:** If your phone cannot connect to Expo Go over local Wi-Fi, start Expo in tunnel mode:
> ```bash
> npx expo start --tunnel
> ```

---

### Step 5: Testing Offline-First & Key Demo Flows

1. **Live Sync vs. Offline Fallback:**
   - Open the app while `safereach-api` is running to confirm the header shows **Live Synced**.
   - Stop `safereach-api` (or enable **Airplane Mode** on your phone) and reopen/refresh the app. The status strip switches to **Offline: Saved copy** and loads cached alerts, shelters, and routes seamlessly.
2. **Offline Vector SVG Map:**
   - Disconnect mobile data/Wi-Fi and open **Affected Areas**. The app automatically falls back from OpenStreetMap tiles to the bundled **Offline Vector SVG Hazard Map**.
3. **Personal Emergency Contact (ICE) & Offline SOS SMS:**
   - Open **Emergency SOS**, save a personal contact (stored locally via `AsyncStorage`), adjust the people count stepper, and test **Call** or **Send SOS SMS** (opens the native SMS composer even without mobile internet).
4. **Trilingual & High-Contrast Modes:**
   - Tap `සිං` / `த` / `EN` and `◐` in the top header to verify instant language and high-contrast switching without losing your selected area.

---

## Building a Standalone Android APK (Optional)

Because `eas.json` is pre-configured, you can build an installable Android `.apk` for standalone offline demonstrations without needing a laptop or Expo Go:

```bash
npm install -g eas-cli
eas login
cd safereach-app
eas build -p android --profile preview
```

Once the cloud build finishes, scan the generated QR code on an Android device to download and install the APK.

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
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

## Troubleshooting Common Issues

| Issue | Likely Cause | Fix |
| :--- | :--- | :--- |
| **Windows Firewall blocks Expo or API** | Windows Defender blocks incoming LAN connections on ports `3000` or `8081`. | Click **Allow access** on the Windows Security popup (enable both Private and Public networks if on a hotspot). |
| **App stuck in Offline Mode on phone** | `EXPO_PUBLIC_API_URL` is set to `localhost` or an outdated IP address. | Update `safereach-app/.env` with your current Wi-Fi IPv4 address (`ipconfig`), then restart with `npx expo start -c`. |
| **Expo Go fails to connect to QR code** | Phone and laptop are on different networks, or router isolates clients (common on university Wi-Fi). | Connect both to the same mobile hotspot, or run `npx expo start --tunnel`. |
| **`EADDRINUSE: address already in use :::3000`** | Another process is already using port `3000`. | Change `PORT=3001` in `safereach-api/.env` and update `EXPO_PUBLIC_API_URL` in `safereach-app/.env` to match. |
| **Changes to `.env` not taking effect** | Expo caches environment variables across runs. | Stop Expo (`Ctrl + C`) and restart with `npx expo start -c`. |

---

## License

Developed for academic purposes — **UCSC IS 2211 (Human-Computer Interaction)**.
