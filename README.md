# মাটিবন্ধু · MatiBondhu — Web App (UI v1)

A voice-first AI companion for Bangladeshi farmers — **Listen · Warn · Sense · Protect**.
Built from the design mockups in `../UI Design Idea` and the proposal in `../Project Idea Details`
(GP FutureMakers 2026).

## Run it

```bash
npm install
npm run dev:full   # API server (:8787) + Vite dev server (:5173) together
npm run dev        # frontend only — falls back to browser-only storage
npm start          # production: build, then serve site + API on http://localhost:8787
npm run lint
```

Set `ADMIN_PASSWORD` before deploying (default: `matibondhu2026`). Optional: `PORT`, `DATA_FILE`.

### Two storage modes
| Mode | When | Data lives in |
|---|---|---|
| **Server** | `npm start` / `npm run dev:full` | `server/data/db.json` — shared by every visitor; Wi-Fi sensor nodes can post to `/api/ingest` |
| **Browser-only demo** | static hosting (no Node), or `npm run dev` alone | the visitor's `localStorage`; admin edits are visible only in that browser |

The same router (`src/shared/core.js`) runs in both, so every feature works in either mode.

## What's inside

| Area | Route | Highlights |
|---|---|---|
| Landing | `/` | Hero with floating alerts, 4 pillars, "Start with a Missed Call" (simulated AI callback), demo modal |
| Features / How it works / About / Contact / Privacy | `/features` … | Build priority (MVP/PILOT/VISION), voice pipeline, architecture, evidence, team, contact form |
| Login | `/login` | Phone + OTP (demo: any 4 digits) |
| Dashboard | `/app` | KPIs, live sensors, AI insights, satellite field map, devices, alerts |
| My Farm | `/app/farm` | Farm/plot selectors, crop stage, irrigation advice, water history, task checklist, add land |
| Soil & Weather | `/app/soil-weather` | Hourly + 7-day forecast, nutrient bands, crop recommender, fertiliser plan, FAO-56 explainer |
| Sensors | `/app/sensors` | Live readings, 24 h history, devices (pair/disconnect), **demo moment 3** (pour water / let it dry → AI calls) |
| AI Assistant | `/app/assistant` | Chat with curious follow-ups, Bangla voice input + TTS, photo diagnosis, SMS view (segment counter), human hand-off |
| Health & Safety | `/app/health` | Spray-Safe checker (verified dose table, weather window, gear), packet reader, risk check, emergency |
| Alerts | `/app/alerts` | Flood zone map, Watch/Warning/Danger, SMS preview, "1 = received / 2 = need help" |
| Reports | `/app/reports` | KPIs by range, yield/soil/weather charts, Spray-Safe impact, CSV export |
| Download | `/download` | Installable app (PWA, real install prompt), app releases + "notify me", ESP32/Arduino firmware, wiring guide |
| Hardware | `/hardware` | **Prototype model**: interactive digital twin of the field node, live readings, FAO-56 / AWD decision engine you can play with, crop fit, sensor costs |
| Connect | `/connect` | Connect a **real ESP32/Arduino** over USB (Web Serial, Chrome/Edge) or Wi-Fi (cloud), live serial console, simulator |
| Plan | `/roadmap` | Phased plan, finale demo moments, business model, risks, judging alignment, sources |
| Custom pages | `/p/:slug` | Pages built in the admin page builder |
| **Admin** | `/admin` | Dashboard · Farmers CRM · Leads pipeline · Call log · Alert broadcast · Devices (keys) · Knowledge base · Site content editor · Page builder · Downloads · Backup/reset |
| Settings | `/app/settings` | Account, devices, notifications (alert cap), privacy (consent, shared phone, export), language/units, **dark mode** |

- **Bangla ⇄ English** toggle everywhere (Bangla numerals in Bangla mode).
- **Light / dark** theme, fully responsive (sidebar on desktop, bottom tab bar + drawer on mobile).
- Real satellite map (Leaflet + Esri imagery / OpenStreetMap).

## Project structure

```
src/
  data/mock.js        # all mock data (bilingual) — the data contract
  services/api.js     # async mock API → swap for real FastAPI endpoints
  services/ai.js      # rule-based demo agent (follow-ups, verified doses, hand-off)
  hooks/              # live sensor simulation, speech (STT/TTS)
  context/            # language, theme, toasts, shared alerts/devices/call state
  components/         # layout, UI kit, charts, map, call modal
  pages/site|app/     # public site and farmer app
```

### Hardware
Firmware lives in `public/firmware/` (`matibondhu_esp32.ino`, `matibondhu_uno.ino`, `WIRING.md`). Both stream one JSON
line per reading at 115200 baud and run in `SIMULATE` mode with no sensors attached. The ESP32 also posts to
`/api/ingest` with the device ID + key shown in Admin → Devices.

### What is real vs. simulated
Real: the server, CRM, alerts broadcast, content/page editing, downloads counter, USB/Wi-Fi sensor link, PWA install,
decision rules. Simulated: the voice call itself (scripted in the browser, no telephony), the AI assistant (rule-based,
`src/services/ai.js`), weather/flood feeds, and the farm data in `data/mock.js`.

### Connecting real services later
Replace the bodies in `src/services/api.js` with `fetch()` calls (same return shapes),
and swap `respond()` in `src/services/ai.js` for a call to your LLM agent endpoint.
Keep the rule: **the model explains, the verified table decides doses.**

## Photo credits
Photos are from Wikimedia Commons (CC BY / CC BY-SA / CC0). The full list with authors and
licences is in `public/images/CREDITS.json` and on the About page (`/about#credits`).
