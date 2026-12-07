# Nomad — Explore India's Diversity, Hidden Gems & Routes

**Nomad** connects travel discovery with real-world connectivity across India. Enter any supported city, village, or region in India to explore both **Must-Visit Icons** and **Hidden Gems**, and jump directly from each spot to its **nearest railway station, train connectivity, state bus routes, and step-by-step travel guide**.

## Features

- **Animated Travel Landing Page:** Explains the story and mission behind **Nomad**—celebrating India's cultural diversity, crafts, mountains, ghats, and heritage while solving last-mile transport confusion.
- **Place Explorer:** Search by Indian city, state, region, or individual attraction name, and filter between **Must Visit**, **Hidden Places**, and travel vibes.
- **Dedicated Per-Spot Route Pages:** Every listed place links directly to its own route view (`/places/:regionSlug/:spotSlug`) with:
  - **Train Connectivity:** Nearest railhead (with station code & distance), major alternative junctions, verified train numbers/routes/frequencies, last-mile instructions, and direct links to **NTES** and **IRCTC**.
  - **Bus Connectivity:** Nearest bus stand/hub, State RTC & local feeder bus options, and direct links to official **State RTC** portals and **IRCTC Bus**.
  - **Step-by-Step How to Go:** Clear sequential journey guide from your arrival hub right up to the spot.
- **Day & Dusk Theme Toggle:** Adaptive warm sandstone light mode and deep indigo night mode.

## Tech Stack

- **React 18** + **TypeScript**
- **Vite**
- **Tailwind CSS**
- **React Router DOM** (`HashRouter`)
- **Lucide React**

## Data Accuracy Note

All included regions, distances, station codes, and train numbers/routes in `src/data/indiaPlaces.ts` are verified against Indian Railways records. Because train timings, seasonal specials, and local bus schedules change dynamically, every route page includes direct links to **NTES** (`enquiry.indianrail.gov.in`), **IRCTC** (`irctc.co.in`), and official **State RTC** portals for live status verification.

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
