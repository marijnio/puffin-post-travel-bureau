<div align="center">
  <img src="public/images/pip/welcoming.png" alt="Pip the Puffin welcoming you at the Puffin Post Travel Bureau" width="150" />

  <h1>Puffin Post Travel Bureau</h1>

  <p>
    A warm, tactile, retro boutique family travel planner built with <strong>Next.js 16 (App Router + Turbopack)</strong>, local <strong>SQLite</strong> (<code>better-sqlite3</code> + Drizzle ORM), and the <strong>Gemini Interactions API</strong> (<code>@google/genai</code> v3.12+) powered by <strong>Pip the Puffin</strong>.
  </p>

  <p>
    No Docker, no auth wall, and no brittle scraping bots — designed to run right on your computer and browse together from iPad or iPhone over home Wi-Fi.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-16-2C2623?style=flat-square&logo=next.js&logoColor=FAF5E8" alt="Next.js 16" />
    <img src="https://img.shields.io/badge/React-19-1F7A7A?style=flat-square&logo=react&logoColor=FAF5E8" alt="React 19" />
    <img src="https://img.shields.io/badge/SQLite-better--sqlite3-E46A4B?style=flat-square&logo=sqlite&logoColor=FAF5E8" alt="SQLite" />
    <img src="https://img.shields.io/badge/Gemini-Interactions%20API-E8B44C?style=flat-square&logo=google&logoColor=2C2623" alt="Gemini Interactions API" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-7FA68A?style=flat-square&logo=tailwindcss&logoColor=FAF5E8" alt="Tailwind CSS v4" />
  </p>
</div>

---

## Screenshots

### The Living Bureau: Trip Board & The Counter
The two-sided workspace pairs **Pip's Counter** (chat, quick prompts, and listing URL vetting) with your **Boarding-Pass Trip Board**, complete with perforated tickets, kid-fit scores, and rotated rubber stamps for both partners.

![Puffin Post Travel Bureau Trip Board and Counter Workspace](docs/screenshots/trip-board.png)

### Trip Proposal Brochure
Open any boarding pass to read the full family brochure: why Pip picked it, driving time & midway overnight stopover suggestions, summer weather & crowd rhythm, and one-click partner stamping.

![Trip Proposal Brochure for South Bohemia and Lipno Lake](docs/screenshots/trip-detail.png)

### Interactive Map, Pins & Deep Search Links
Every brochure includes color-coded pins (`Stay Base`, `Kid Activity`, `Water & Nature`, `Rainy-Day Backup`) rendered on a vintage-styled `@vis.gl/react-google-maps` map — or a clean **Bureau Postal Sketch Map** fallback with direct Google Maps links when no browser Maps key is configured. Pre-filtered Airbnb, Booking.com, and Landal/Holiday Park links carry your exact family guest counts.

![Bureau Postal Sketch Map and Pre-Filtered Stay Links](docs/screenshots/trip-map-itinerary.png)

### Side-by-Side Compare Matrix
Compare up to 3 trip brochures side by side across drive time, stopovers, kid fit, budget tier, stay style, summer weather, crowds, rainy-day backups, and both partners' rubber stamps.

![Side-by-Side Compare Matrix](docs/screenshots/compare-matrix.png)

### Family Passport (Dossier)
Edit travelers & ages, departure city, max driving hours per day, overnight stopovers, stay styles, must-haves, dealbreakers, vibes, and past trips — either directly in the form or simply by telling Pip in chat.

![Family Passport Dossier Editor](docs/screenshots/family-passport.png)

### Back Office Deep Research
Send Pip to the **Back Office** for collaborative multi-step research missions powered by `deep-research-preview-04-2026`. Review and tweak the plan on the Clipboard before Pip scouts in the background and files complete Trip Proposal Brochures.

![Back Office Deep Research Mission Brief](docs/screenshots/back-office.png)

### Bureau Desk Settings & Pip Mood Gallery
Customize partner names, toggle gentle Web Audio sound effects (muted by default), check server-side API key status, load/reset demo data, and browse all 8 of Pip's moods.

![Bureau Desk Settings Modal and Pip Mood Gallery](docs/screenshots/settings-pip-gallery.png)

---

## Meet Pip the Puffin

Pip is illustrated in 8 expressive hand-drawn poses with coastal medallion, free-standing sticker, and avatar modes — reacting live as you chat, vet listings, run research, or unlock a mutual **LOVED IT** celebration.

| <img src="public/images/pip/welcoming.png" width="96" alt="Welcoming" /> | <img src="public/images/pip/thinking.png" width="96" alt="Thinking" /> | <img src="public/images/pip/scouting.png" width="96" alt="Scouting" /> | <img src="public/images/pip/excited.png" width="96" alt="Excited" /> |
| :---: | :---: | :---: | :---: |
| **Ready at the Counter**<br><sub>`welcoming`</sub> | **Checking the Ledger…**<br><sub>`thinking`</sub> | **Scouting in Back Office**<br><sub>`scouting`</sub> | **Spotted Something Lovely!**<br><sub>`excited`</sub> |

| <img src="public/images/pip/stamp_approved.png" width="96" alt="Stamp Approved" /> | <img src="public/images/pip/vetting.png" width="96" alt="Vetting" /> | <img src="public/images/pip/rainy_day.png" width="96" alt="Rainy Day" /> | <img src="public/images/pip/celebrating.png" width="96" alt="Celebrating" /> |
| :---: | :---: | :---: | :---: |
| **Stamped & Filed!**<br><sub>`stamp_approved`</sub> | **Inspecting Listing Details**<br><sub>`vetting`</sub> | **Rainy-Day Backup Ready**<br><sub>`rainy_day`</sub> | **Bags Packed & Matched!**<br><sub>`celebrating`</sub> |

---

## Features

* **Pip the Puffin (8 Illustrated Moods):** Hand-drawn poses (`welcoming`, `thinking`, `scouting`, `excited`, `stamp_approved`, `vetting`, `rainy_day`, `celebrating`) with gentle CSS motion, interactive bureau tips, and avatar/medallion/sticker variants.
* **Two-Sided "Living Bureau" Workspace:**
  * **The Counter (Tier 1 Agentic Clerk):** Chat with Pip using **`gemini-helium`** on the Gemini Interactions API combining `google_search`, `google_maps`, `url_context`, and custom local SQLite tools (`get_bureau_state`, `update_family_dossier`, `save_trip_proposal`, `save_vetted_stay`).
  * **The Back Office (Tier 2 Deep Research):** Launch collaborative planning missions with **`deep-research-preview-04-2026`** (or `deep-research-max-preview-04-2026`), approve or tweak the proposed plan on the Clipboard, poll live progress in the background, and automatically synthesize 1–3 complete Trip Proposal Brochures with Google Places–enriched map pins.
* **Family Passport (Dossier):** Track travelers & ages, departure city, driving cap, overnight stopovers, stay styles, must-haves, dealbreakers, vibes, and past trips — editable via form or chat.
* **Boarding-Pass Trip Board & Compare Matrix:** Perforated ticket cards, partner rubber stamps (`LOVED IT`, `SHORTLIST`, `PASS`) for both Partner A & Partner B, sticky-note comments, and side-by-side comparison.
* **Interactive Map & Graceful Fallback:** Vintage-styled `@vis.gl/react-google-maps` map with color-coded pins (`Stay Base`, `Kid Activity`, `Water & Nature`, `Rainy-Day Backup`). Works cleanly with a stylized **Bureau Postal Sketch Map** and direct Google Maps links when no browser Maps key is set.
* **Pre-Filtered Deep Links & "Drop a Listing":** Airbnb, Booking.com, and Landal/Holiday Park links pre-filled with your family's guest counts, plus a built-in drawer to vet real listing URLs against your dossier.
* **Optional Gentle Web Audio SFX:** Soft paper rustle, wooden stamp thud, and warm desk chime (muted by default).

---

## Quick Start

### 1. Prerequisites
* **Node.js 22+** (`node -v`) — install via Homebrew (`brew install node@22`) or nvm if needed.
* **npm 10+**.

### 2. Install & Configure
```bash
npm install
cp .env.example .env.local
```

You can start exploring immediately **without any API keys** by loading the demo bureau:
```bash
npm run db:seed
npm run dev
```
Or click **Load Demo** inside **Bureau Desk Settings**.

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
3. Create a browser key for `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (restrict to Maps JavaScript API and HTTP referrers `http://localhost:3000/*` + your computer's LAN IP).

---

## Commands

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start local development server at `http://localhost:3000` |
| `npm run dev:lan` | Bind to `0.0.0.0` and print your Wi-Fi URL for couch browsing on iPad/iPhone |
| `npm run db:seed` | Seed demo Family Dossier (Utrecht, 2 adults + kids 3 & 6, past trip Austria) + Dordogne & South Bohemia brochures |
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
