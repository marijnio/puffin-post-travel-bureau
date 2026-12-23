# Puffin Post Travel Bureau

A warm, tactile, retro boutique family travel planner built with **Next.js 16 (App Router + Turbopack)**, local **SQLite** (`better-sqlite3` + Drizzle ORM), and the **Gemini Interactions API** (`@google/genai` v3.12+) powered by **Pip the Puffin**.

No Docker, no auth wall, and no brittle scraping bots — designed to run right on your Mac and browse together from iPad/iPhone over home Wi-Fi.

---

## Features

* **Pip the Puffin (5 Animated SVG States):** `welcoming`, `thinking`, `scouting` (magnifying glass + folded map), `excited`, and `stamp_approved`.
* **Two-Sided "Living Bureau" Workspace:**
  * **The Counter (Tier 1 Agentic Clerk):** Chat with Pip using **`gemini-helium`** on the Gemini Interactions API combining `google_search`, `google_maps`, `url_context`, and custom local SQLite tools (`get_bureau_state`, `update_family_dossier`, `save_trip_proposal`, `save_vetted_stay`).
  * **The Back Office (Tier 2 Deep Research):** Launch collaborative planning missions with **`deep-research-preview-04-2026`** (or `deep-research-max-preview-04-2026`), approve or tweak the proposed plan on the Clipboard, poll live progress in the background, and automatically synthesize 1–3 complete Trip Proposal Brochures with Google Places–enriched map pins.
* **Family Passport (Dossier):** Edit travelers & ages, departure city, driving cap, overnight stopovers, stay styles, must-haves, dealbreakers, vibes, and past trips — either directly via form or by telling Pip in chat.
* **Boarding-Pass Trip Board & Compare Matrix:** Perforated ticket cards, partner rubber stamps (`LOVED IT`, `SHORTLIST`, `PASS`) for both Partner A & Partner B, sticky-note comments, and side-by-side comparison.
* **Interactive Map & Graceful Fallback:** Vintage-styled `@vis.gl/react-google-maps` map with color-coded pins (`Stay Base`, `Kid Activity`, `Water & Nature`, `Rainy-Day Backup`). Works cleanly with a stylized postal sketch map + direct Google Maps links if no browser Maps key is configured.
* **Pre-Filtered Deep Links & "Drop a Listing":** Airbnb, Booking.com, and Landal/Holiday Park links pre-filled with your family's guest counts, plus a built-in drawer to vet real listing URLs against your dossier.
* **Optional Gentle Web Audio SFX:** Paper rustle, wooden stamp thud, and warm desk chime (muted by default).

---

## macOS Quick Start

### 1. Prerequisites
* **Node.js 22+** (`node -v`) — install via Homebrew (`brew install node@22`) or nvm if needed.
* **npm 10+**.

### 2. Install & Configure
```bash
npm install
cp .env.example .env.local
```

You can start exploring immediately **without any API keys** by loading the demo bureau (`npm run db:seed` or clicking **Load Demo Bureau** in Settings).

### 3. API Key Setup (Optional for Demo, Required for Live AI & Maps)

#### A. Google AI Studio (`GEMINI_API_KEY`)
1. Go to [Google AI Studio](https://aistudio.google.com/apikey) and create an API key.
2. Add it to `.env.local`:
   ```env
   GEMINI_API_KEY=your_key_here
   GEMINI_CLERK_MODEL=gemini-helium
   GEMINI_DEEP_RESEARCH_AGENT=deep-research-preview-04-2026
   ```
   > **Model customization:** You can swap `GEMINI_CLERK_MODEL` to `gemini-4-neon`, `gemini-4-carbon`, or `gemini-3.5-flash-lite`, and upgrade `GEMINI_DEEP_RESEARCH_AGENT` to `deep-research-max-preview-04-2026` for maximum comprehensiveness.
3. `GEMINI_API_KEY` is strictly server-side — it is never sent to the browser.

#### B. Google Maps Platform (`GOOGLE_MAPS_SERVER_API_KEY` & `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`)
1. In [Google Cloud Console](https://console.cloud.google.com/), create or select a project and enable:
   * **Places API (New)** (for server-side coordinate/rating enrichment)
   * **Maps JavaScript API** (for the interactive vintage brochure map)
2. Create a server key for `GOOGLE_MAPS_SERVER_API_KEY` (restrict to Places API New).
3. Create a browser key for `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (restrict to Maps JavaScript API and HTTP referrers `http://localhost:3000/*` + your Mac's LAN IP).

---

## Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local development server at `http://localhost:3000` |
| `npm run dev:lan` | Bind to `0.0.0.0` and print your Mac's Wi-Fi URL for couch browsing on iPad/iPhone |
| `npm run db:seed` | Seed demo Family Dossier (Utrecht, 2 adults + kids 3 & 6, past trip Austria) + Southern France & South Bohemia brochures |
| `npm run typecheck` | Run TypeScript strict checks (`tsc --noEmit`) |
| `npm run build` | Build production Next.js bundle |

SQLite automatically creates `./data/bureau.db` and all tables on first startup (configured via `DATABASE_PATH`). Both `.env.local` and `/data/*.db*` are gitignored so your personal notes and keys stay strictly local.

---

## Couch Browsing Over Home Wi-Fi

Run:
```bash
npm run dev:lan
```
Open the printed `http://192.168.x.x:3000` link in Safari on your iPad or iPhone (connected to the same home Wi-Fi network). Both partners can switch between their names in the top bar and stamp/comment on brochures together in real time.

---

## Notes & Privacy
* Live booking availability and exact nightly prices are never fabricated — budget tiers guide brainstorming, and pre-filtered deep links let you verify real dates directly.
* No Playwright, Puppeteer, or live scraping is included anywhere in this repository.
