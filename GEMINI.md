# SafeReach — UCSC IS 2211 HCI Project (Node.js + Expo)

## Workspace Structure
- `safereach-api/`: Node.js + Express REST API serving simulated Sri Lankan disaster data (`Colombo`, `Udapalatha / Gampola`, `Ratnapura`) and receiving SOS dispatch requests.
- `safereach-app/`: Expo (React Native + Expo Router + TypeScript) mobile & web app prototype.

## Strict Free & Open-Source Map Policy
- NEVER use Google Maps API keys, Mapbox tokens, or paid/proprietary map SDKs.
- Use **Leaflet.js + OpenStreetMap (OSM)** rendered inside `react-native-webview` for interactive hazard maps (`03 Affected Areas`) and evacuation detour routes (`05 Route to Shelter`).
- Always provide an **Offline Vector SVG Map fallback** whenever network connectivity is unavailable or Offline Mode is toggled.
- For external navigation buttons, label them **"Open in Maps"** and open free **OpenStreetMap Directions URLs** (`https://www.openstreetmap.org/directions?...`) or universal `geo:` links via `expo-linking`.

## UX, Accessibility & Lecture Principles (IS 2211)
- **Stress-UX & Hick's Law:** Clean, uncluttered screens with a maximum of 4 primary navigation choices on Home; zero unnecessary telemetry or duplicate buttons.
- **Fitts's Law & WCAG 2.2 AA:** Minimum `48px` height for all buttons and touch targets, `8px+` spacing, visible focus states, and `>= 4.5:1` color contrast.
- **Dual-Coded Indicators (Colorblind & Low-Visibility Safe):** Never rely on color alone—combine color + geometric shape + text (`▲ LEVEL 3 • RED`, `◆ LEVEL 2 • AMBER`, `● SAFE / OPEN`).
- **Low-Visibility High-Contrast Mode:** Global toggle (`◐`) switching to pure black (`#000000`) background with bright yellow (`#FACC15`) and white (`#FFFFFF`) text.
- **Trilingual Support (`සිං | த | EN`):** Full dynamic translation across Sinhala, Tamil, and English for all UI labels, alerts, shelters, routes, checklists, and SOS screens.
- **Miller's Law & Error Prevention:** Chunk safety instructions into max 5 steps; use `- / +` steppers and live SMS previews on the SOS screen instead of heavy typing.
- **Offline-First Resilience:** Persistent status bar (`Live Synced` vs `Offline: Saved copy`), `AsyncStorage` caching with bundled local JSON fallback, plus `expo-sms` fallback when offline.
- **Realistic Sri Lankan Data Only:** Use realistic locations (Udapalatha / Gampola, Colombo / Kelani Valley, Ratnapura), DMC / NBRO / Met Dept verification badges, and human-readable timestamps (no "Sample..." placeholders).
