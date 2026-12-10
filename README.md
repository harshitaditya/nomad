# Nomad — Explore India's Diversity, Hidden Gems & Live Routes

**Nomad** connects offbeat Indian travel discovery with real-world connectivity. Enter any supported city, village, or region in India to explore both **Must-Visit Landmarks** and **Hidden Gems**, and click any place to inspect **live trains, class-wise fares, live running status, nearest railhead, State RTC bus routes, and step-by-step directions**.

## Features

- **Animated Travel Landing Page:** Explains the story and mission behind **Nomad**—celebrating India's cultural diversity, crafts, mountains, ghats, and heritage while solving last-mile transport confusion.
- **Interactive India Explorer:** Search by city, state, station code, or spot name across **8 regions and 30 curated places**, filtered by **Must Visit**, **Hidden Places**, and travel vibes.
- **Hybrid Live Train Engine (`server/index.mjs` + RailCore + Supabase):**
  - **Trains Between Stations** (`/api/trains/between`) with 24-hour Supabase caching.
  - **Live Ticket Fare Estimates** (`/api/trains/fare`) with 24-hour Supabase caching (`fares:read`).
  - **Live Train Running Status** (`/api/trains/live`) with 2-minute memory caching (`live:read`).
  - **Seat Availability** (`/api/trains/availability`, for Starter+ keys) with graceful IRCTC redirect fallback.
- **Updatable Bus Schedules & Community Submissions:** Travelers can submit updated local bus timings or new hidden places (`/api/community/submit`) stored in Supabase as `pending` for review.
- **Day & Dusk Theme Toggle:** Warm sandstone day theme and deep indigo dusk theme.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router (`HashRouter`), Lucide React
- **Backend:** Node.js + Express (`server/index.mjs`) serving both `/api/*` and built Vite assets
- **Database & Cache:** Supabase PostgreSQL (`@supabase/supabase-js`)
- **Live Rail Data:** RailCore (`ir.railcore.tech/v1`) or RapidAPI adapter (`RAIL_API_PROVIDER`)
- **Hosting:** Railway

## Environment Variables

Configure these in **Railway Variables** (or local `.env`, see `.env.example`):

- `SUPABASE_URL` — Supabase Project URL
- `SUPABASE_SECRET_KEY` — Server-side Secret key (`sb_secret_...` or `service_role`)
- `RAIL_API_PROVIDER` — `railcore` (default) or `rapidapi`
- `RAIL_API_KEY` — Your RailCore or RapidAPI key
- `RAIL_API_HOST` — Only required when `RAIL_API_PROVIDER=rapidapi`

## Supabase Setup

Run `supabase/schema.sql` once in your **Supabase Dashboard → SQL Editor** to create:
- `train_route_cache`
- `train_fare_cache`
- `seat_availability_cache`
- `bus_schedules`
- `community_submissions`

## Local Development

```bash
npm install
npm run build
npm start
```

Or run frontend + backend in separate terminals during development (`npm run dev` and `npm run server`).
