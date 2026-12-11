import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { checkSupabaseHealth, isMissingTableError, supabaseAdmin } from './lib/supabase.mjs';
import {
  fetchSeatAvailability,
  fetchTrainFare,
  fetchTrainLiveStatus,
  fetchTrainsBetween,
  getRailConfig,
  searchStationsByName,
} from './lib/railClient.mjs';
import { buildDynamicDestination, computeTravelRoute } from './lib/dynamicPlace.mjs';
import { buildTripItinerary } from './lib/tripPlanner.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '../dist');

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(express.json({ limit: '128kb' }));

// In-memory fallback caches
const memRouteCache = new Map();
const memSeatCache = new Map();
const memFareCache = new Map();
const memLiveCache = new Map();
const memDestCache = new Map();
const memRoadRouteCache = new Map();

const ROUTE_TTL_MS = 24 * 60 * 60 * 1000;
const FARE_TTL_MS = 24 * 60 * 60 * 1000;
const SEAT_TTL_MS = 10 * 60 * 1000;
const LIVE_TTL_MS = 2 * 60 * 1000;
const DEST_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const ROAD_ROUTE_TTL_MS = 60 * 60 * 1000;

const STATION_RE = /^[A-Z0-9]{2,6}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TRAIN_RE = /^[0-9]{4,6}$/;
const CLASS_SET = new Set(['SL', '3A', '2A', '1A', 'CC', 'EC', '3E', '2S']);
const QUOTA_SET = new Set(['GN', 'TQ', 'LD', 'SS']);

function isFresh(timestamp, ttlMs) {
  if (!timestamp) return false;
  const parsed = new Date(timestamp).getTime();
  return Number.isFinite(parsed) && Date.now() - parsed < ttlMs;
}

// Require schemaVersion >= 3 (stayGuide + coordinates + Meghalaya GHY railhead fixes)
function hasRichSteps(payload) {
  return (
    Number(payload?.schemaVersion || 0) >= 3 &&
    Boolean(payload?.stayGuide?.recommendedStayArea) &&
    Array.isArray(payload?.connectivity?.stepByStep) &&
    payload.connectivity.stepByStep.length >= 5
  );
}

// 1. Health endpoint
app.get('/api/health', async (_req, res) => {
  const supabase = await checkSupabaseHealth();
  const rail = getRailConfig();
  res.json({
    ok: true,
    service: 'nomad-api',
    supabase,
    railApi: {
      configured: rail.configured,
      provider: rail.provider,
    },
    timestamp: new Date().toISOString(),
  });
});

// 2. Dynamic Destination Lookup (ANY Indian Place -> Culture, Gallery, Nearby Spots, StayGuide, Nearest Rail & Bus)
app.get('/api/destination', async (req, res) => {
  const rawQuery = String(req.query.q || '').trim();
  const forceRefresh = req.query.refresh === 'true';

  if (!rawQuery || rawQuery.length < 2 || rawQuery.length > 100) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid place name in India.' });
  }

  const querySlug = rawQuery.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  try {
    if (!forceRefresh && supabaseAdmin) {
      const { data: row, error } = await supabaseAdmin
        .from('destination_cache')
        .select('payload, fetched_at')
        .eq('query_slug', querySlug)
        .maybeSingle();

      if (!error && row && isFresh(row.fetched_at, DEST_TTL_MS) && hasRichSteps(row.payload)) {
        return res.json({
          ok: true,
          source: 'cache',
          cachedAt: row.fetched_at,
          destination: row.payload,
        });
      }
    }

    if (!forceRefresh) {
      const mem = memDestCache.get(querySlug);
      if (mem && isFresh(mem.fetchedAt, DEST_TTL_MS) && hasRichSteps(mem.payload)) {
        return res.json({
          ok: true,
          source: 'memory-cache',
          cachedAt: mem.fetchedAt,
          destination: mem.payload,
        });
      }
    }

    const destination = await buildDynamicDestination(rawQuery);
    const nowIso = new Date().toISOString();

    memDestCache.set(querySlug, { payload: destination, fetchedAt: nowIso });

    if (supabaseAdmin) {
      const { error: upsertErr } = await supabaseAdmin.from('destination_cache').upsert(
        {
          query_slug: querySlug,
          place_name: destination.title,
          state_name: destination.state,
          payload: destination,
          fetched_at: nowIso,
        },
        { onConflict: 'query_slug' },
      );
      if (upsertErr && !isMissingTableError(upsertErr)) {
        console.warn('Supabase destination cache upsert warning:', upsertErr.message);
      }
    }

    return res.json({
      ok: true,
      source: 'live',
      cachedAt: nowIso,
      destination,
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to resolve destination details right now.',
    });
  }
});

// 2b. Interactive Map Route Lookup
app.get('/api/route', async (req, res) => {
  const fromLat = req.query.fromLat !== undefined && req.query.fromLat !== '' ? Number(req.query.fromLat) : null;
  const fromLon = req.query.fromLon !== undefined && req.query.fromLon !== '' ? Number(req.query.fromLon) : null;
  const toLat = req.query.toLat !== undefined && req.query.toLat !== '' ? Number(req.query.toLat) : null;
  const toLon = req.query.toLon !== undefined && req.query.toLon !== '' ? Number(req.query.toLon) : null;
  const fromName = String(req.query.fromName || '').trim().slice(0, 80);
  const toName = String(req.query.toName || '').trim().slice(0, 80);

  if ((fromLat === null || fromLon === null) && !fromName) {
    return res.status(400).json({ ok: false, error: 'Please share current location or enter a starting city.' });
  }
  if ((toLat === null || toLon === null) && !toName) {
    return res.status(400).json({ ok: false, error: 'Missing destination coordinates.' });
  }

  const key = `${fromLat ?? fromName.toLowerCase()},${fromLon ?? ''}:${toLat ?? toName.toLowerCase()},${toLon ?? ''}`;
  const mem = memRoadRouteCache.get(key);
  if (mem && isFresh(mem.fetchedAt, ROAD_ROUTE_TTL_MS)) {
    return res.json({ ok: true, source: 'cache', route: mem.route });
  }

  try {
    const route = await computeTravelRoute({ fromLat, fromLon, fromName, toLat, toLon, toName });
    memRoadRouteCache.set(key, { route, fetchedAt: new Date().toISOString() });
    return res.json({ ok: true, source: 'live', route });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Could not calculate route right now.',
    });
  }
});

// 2c. Stay-First Dynamic Multi-Day Trip Planner API
app.post('/api/trip-plan', async (req, res) => {
  const { destination, q, arrivalDate, days, startHour, overnightChoice, focusSpot } = req.body || {};
  try {
    let destObj = destination;
    if (!destObj && q) {
      destObj = await buildDynamicDestination(String(q).trim());
    }
    if (!destObj || !destObj.title) {
      return res.status(400).json({ ok: false, error: 'Destination payload or query "q" is required.' });
    }
    const itinerary = buildTripItinerary({
      destination: destObj,
      arrivalDate: arrivalDate ? String(arrivalDate) : '',
      days: Number(days) || 3,
      startHour: Number(startHour) || 9.5,
      overnightChoice: overnightChoice === 'stay' ? 'stay' : 'overnight',
      focusSpot: focusSpot ? String(focusSpot) : '',
    });
    return res.json({ ok: true, itinerary });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to build stay-first itinerary.',
    });
  }
});

// 3. Station Search Proxy (RailCore stations:read)
app.get('/api/stations/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    return res.json({ ok: true, stations: [] });
  }
  const stations = await searchStationsByName(q, 8);
  return res.json({ ok: true, stations });
});

// 4. Live Trains Between Stations
app.get('/api/trains/between', async (req, res) => {
  const from = String(req.query.from || '').trim().toUpperCase();
  const to = String(req.query.to || '').trim().toUpperCase();
  const date = String(req.query.date || '').trim();
  const quota = String(req.query.quota || 'GN').trim().toUpperCase();
  const forceRefresh = req.query.refresh === 'true';

  if (!STATION_RE.test(from) || !STATION_RE.test(to)) {
    return res.status(400).json({ ok: false, error: 'Invalid station code. Use 2-6 alphanumeric codes like NDLS, HPT.' });
  }
  if (!DATE_RE.test(date)) {
    return res.status(400).json({ ok: false, error: 'Invalid date format. Use YYYY-MM-DD.' });
  }
  if (!QUOTA_SET.has(quota)) {
    return res.status(400).json({ ok: false, error: 'Unsupported quota code.' });
  }

  const cacheKey = `${from}:${to}:${date}:${quota}`;

  try {
    if (!forceRefresh && supabaseAdmin) {
      const { data: row, error } = await supabaseAdmin
        .from('train_route_cache')
        .select('trains, fetched_at, provider')
        .eq('from_code', from)
        .eq('to_code', to)
        .eq('journey_date', date)
        .eq('quota', quota)
        .maybeSingle();

      if (!error && row && isFresh(row.fetched_at, ROUTE_TTL_MS)) {
        return res.json({
          ok: true,
          source: 'cache',
          provider: row.provider,
          cachedAt: row.fetched_at,
          from,
          to,
          date,
          trains: row.trains || [],
        });
      }
    }

    if (!forceRefresh) {
      const mem = memRouteCache.get(cacheKey);
      if (mem && isFresh(mem.fetchedAt, ROUTE_TTL_MS)) {
        return res.json({
          ok: true,
          source: 'memory-cache',
          provider: mem.provider,
          cachedAt: mem.fetchedAt,
          from,
          to,
          date,
          trains: mem.trains,
        });
      }
    }

    const live = await fetchTrainsBetween({ from, to, date, quota });
    const nowIso = new Date().toISOString();

    memRouteCache.set(cacheKey, {
      provider: live.provider,
      trains: live.trains,
      fetchedAt: nowIso,
    });

    if (supabaseAdmin) {
      const { error: upsertErr } = await supabaseAdmin.from('train_route_cache').upsert(
        {
          from_code: from,
          to_code: to,
          journey_date: date,
          quota,
          provider: live.provider,
          trains: live.trains,
          fetched_at: nowIso,
        },
        { onConflict: 'from_code,to_code,journey_date,quota' },
      );
      if (upsertErr && !isMissingTableError(upsertErr)) {
        console.warn('Supabase route cache upsert warning:', upsertErr.message);
      }
    }

    return res.json({
      ok: true,
      source: 'live',
      provider: live.provider,
      cachedAt: nowIso,
      from,
      to,
      date,
      trains: live.trains,
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to fetch live trains right now',
    });
  }
});

// 5. Live Ticket Fares Estimate
app.get('/api/trains/fare', async (req, res) => {
  const trainNo = String(req.query.trainNo || '').trim();
  const from = String(req.query.from || '').trim().toUpperCase();
  const to = String(req.query.to || '').trim().toUpperCase();
  const quota = String(req.query.quota || 'GN').trim().toUpperCase();
  const forceRefresh = req.query.refresh === 'true';

  if (!TRAIN_RE.test(trainNo)) {
    return res.status(400).json({ ok: false, error: 'Invalid train number.' });
  }
  if (!STATION_RE.test(from) || !STATION_RE.test(to)) {
    return res.status(400).json({ ok: false, error: 'Invalid station code.' });
  }
  if (!QUOTA_SET.has(quota)) {
    return res.status(400).json({ ok: false, error: 'Unsupported quota code.' });
  }

  const cacheKey = `${trainNo}:${from}:${to}:${quota}`;

  try {
    if (!forceRefresh && supabaseAdmin) {
      const { data: row, error } = await supabaseAdmin
        .from('train_fare_cache')
        .select('distance_km, fares, fetched_at, provider')
        .eq('train_no', trainNo)
        .eq('from_code', from)
        .eq('to_code', to)
        .eq('quota', quota)
        .maybeSingle();

      if (!error && row && isFresh(row.fetched_at, FARE_TTL_MS)) {
        return res.json({
          ok: true,
          source: 'cache',
          provider: row.provider,
          cachedAt: row.fetched_at,
          distanceKm: row.distance_km,
          fares: row.fares || [],
        });
      }
    }

    if (!forceRefresh) {
      const mem = memFareCache.get(cacheKey);
      if (mem && isFresh(mem.fetchedAt, FARE_TTL_MS)) {
        return res.json({
          ok: true,
          source: 'memory-cache',
          provider: mem.provider,
          cachedAt: mem.fetchedAt,
          distanceKm: mem.distanceKm,
          fares: mem.fares,
        });
      }
    }

    const live = await fetchTrainFare({ trainNo, from, to, quota });
    const nowIso = new Date().toISOString();

    memFareCache.set(cacheKey, {
      provider: live.provider,
      distanceKm: live.distanceKm,
      fares: live.fares,
      fetchedAt: nowIso,
    });

    if (supabaseAdmin) {
      const { error: upsertErr } = await supabaseAdmin.from('train_fare_cache').upsert(
        {
          train_no: trainNo,
          from_code: from,
          to_code: to,
          quota,
          provider: live.provider,
          distance_km: live.distanceKm,
          fares: live.fares,
          fetched_at: nowIso,
        },
        { onConflict: 'train_no,from_code,to_code,quota' },
      );
      if (upsertErr && !isMissingTableError(upsertErr)) {
        console.warn('Supabase fare cache upsert warning:', upsertErr.message);
      }
    }

    return res.json({
      ok: true,
      source: 'live',
      provider: live.provider,
      cachedAt: nowIso,
      distanceKm: live.distanceKm,
      fares: live.fares,
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to fetch fare estimate right now',
    });
  }
});

// 6. Live Train Running Status
app.get('/api/trains/live', async (req, res) => {
  const trainNo = String(req.query.trainNo || '').trim();
  const date = req.query.date ? String(req.query.date).trim() : '';
  const forceRefresh = req.query.refresh === 'true';

  if (!TRAIN_RE.test(trainNo)) {
    return res.status(400).json({ ok: false, error: 'Invalid train number.' });
  }
  if (date && !DATE_RE.test(date)) {
    return res.status(400).json({ ok: false, error: 'Invalid date format. Use YYYY-MM-DD.' });
  }

  const cacheKey = `${trainNo}:${date || 'today'}`;

  try {
    if (!forceRefresh) {
      const mem = memLiveCache.get(cacheKey);
      if (mem && isFresh(mem.fetchedAt, LIVE_TTL_MS)) {
        return res.json({
          ok: true,
          source: 'memory-cache',
          provider: mem.provider,
          cachedAt: mem.fetchedAt,
          live: mem.live,
        });
      }
    }

    const result = await fetchTrainLiveStatus({ trainNo, date: date || undefined });
    const nowIso = new Date().toISOString();

    memLiveCache.set(cacheKey, {
      provider: result.provider,
      live: result.live,
      fetchedAt: nowIso,
    });

    return res.json({
      ok: true,
      source: 'live',
      provider: result.provider,
      cachedAt: nowIso,
      live: result.live,
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to fetch live running status right now',
    });
  }
});

// 7. Live Seat Availability
app.get('/api/trains/availability', async (req, res) => {
  const trainNo = String(req.query.trainNo || '').trim();
  const from = String(req.query.from || '').trim().toUpperCase();
  const to = String(req.query.to || '').trim().toUpperCase();
  const date = String(req.query.date || '').trim();
  const classType = String(req.query.classType || '3A').trim().toUpperCase();
  const quota = String(req.query.quota || 'GN').trim().toUpperCase();
  const forceRefresh = req.query.refresh === 'true';

  if (!TRAIN_RE.test(trainNo)) {
    return res.status(400).json({ ok: false, error: 'Invalid train number.' });
  }
  if (!STATION_RE.test(from) || !STATION_RE.test(to)) {
    return res.status(400).json({ ok: false, error: 'Invalid station code.' });
  }
  if (!DATE_RE.test(date)) {
    return res.status(400).json({ ok: false, error: 'Invalid date format. Use YYYY-MM-DD.' });
  }
  if (!CLASS_SET.has(classType) || !QUOTA_SET.has(quota)) {
    return res.status(400).json({ ok: false, error: 'Unsupported class or quota.' });
  }

  const cacheKey = `${trainNo}:${from}:${to}:${date}:${classType}:${quota}`;

  try {
    if (!forceRefresh && supabaseAdmin) {
      const { data: row, error } = await supabaseAdmin
        .from('seat_availability_cache')
        .select('availability, fetched_at, provider')
        .eq('train_no', trainNo)
        .eq('from_code', from)
        .eq('to_code', to)
        .eq('journey_date', date)
        .eq('class_code', classType)
        .eq('quota', quota)
        .maybeSingle();

      if (!error && row && isFresh(row.fetched_at, SEAT_TTL_MS)) {
        return res.json({
          ok: true,
          source: 'cache',
          provider: row.provider,
          cachedAt: row.fetched_at,
          availability: row.availability,
        });
      }
    }

    if (!forceRefresh) {
      const mem = memSeatCache.get(cacheKey);
      if (mem && isFresh(mem.fetchedAt, SEAT_TTL_MS)) {
        return res.json({
          ok: true,
          source: 'memory-cache',
          provider: mem.provider,
          cachedAt: mem.fetchedAt,
          availability: mem.availability,
        });
      }
    }

    const live = await fetchSeatAvailability({ trainNo, from, to, date, classType, quota });
    const nowIso = new Date().toISOString();

    memSeatCache.set(cacheKey, {
      provider: live.provider,
      availability: live.availability,
      fetchedAt: nowIso,
    });

    if (supabaseAdmin) {
      const { error: upsertErr } = await supabaseAdmin.from('seat_availability_cache').upsert(
        {
          train_no: trainNo,
          from_code: from,
          to_code: to,
          journey_date: date,
          class_code: classType,
          quota: quota,
          provider: live.provider,
          availability: live.availability,
          fetched_at: nowIso,
        },
        { onConflict: 'train_no,from_code,to_code,journey_date,class_code,quota' },
      );
      if (upsertErr && !isMissingTableError(upsertErr)) {
        console.warn('Supabase seat cache upsert warning:', upsertErr.message);
      }
    }

    return res.json({
      ok: true,
      source: 'live',
      provider: live.provider,
      cachedAt: nowIso,
      availability: live.availability,
    });
  } catch (err) {
    const tierLocked = Boolean(err && typeof err === 'object' && 'tierLocked' in err && err.tierLocked);
    return res.status(tierLocked ? 200 : 502).json({
      ok: false,
      tierLocked,
      error: tierLocked
        ? 'Live seat matrix requires RailCore Starter+ plan. Use Live Fare above or check seats directly on IRCTC.'
        : err instanceof Error
          ? err.message
          : 'Unable to check seat availability right now',
    });
  }
});

// 8. Updatable Bus Schedules from Supabase
app.get('/api/buses/:regionSlug/:spotSlug', async (req, res) => {
  const regionSlug = String(req.params.regionSlug || '').trim().toLowerCase();
  const spotSlug = String(req.params.spotSlug || '').trim().toLowerCase();

  if (!supabaseAdmin) {
    return res.json({ ok: true, source: 'baseline-only', schedules: [] });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('bus_schedules')
      .select('id, operator, service_type, route, frequency, approx_fare, updated_at')
      .eq('region_slug', regionSlug)
      .eq('spot_slug', spotSlug)
      .eq('is_active', true)
      .order('updated_at', { ascending: false });

    if (error) {
      if (isMissingTableError(error)) {
        return res.json({ ok: true, source: 'schema-pending', schedules: [] });
      }
      return res.status(502).json({ ok: false, error: error.message, schedules: [] });
    }

    return res.json({ ok: true, source: 'supabase', schedules: data || [] });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to load bus updates',
      schedules: [],
    });
  }
});

// 9. Community Update Submission
app.post('/api/community/submit', async (req, res) => {
  const { submissionType, regionSlug, spotSlug, placeName, details, sourceNote, submittedBy } = req.body || {};

  if (submissionType !== 'bus_update' && submissionType !== 'hidden_place') {
    return res.status(400).json({ ok: false, error: 'Invalid submission type.' });
  }
  if (!regionSlug || !placeName || !details) {
    return res.status(400).json({ ok: false, error: 'Please fill in place name and details.' });
  }
  if (String(placeName).length > 140 || String(details).length > 1000) {
    return res.status(400).json({ ok: false, error: 'Submission text is too long.' });
  }
  if (!supabaseAdmin) {
    return res.status(503).json({
      ok: false,
      error: 'Database is not configured yet on server.',
    });
  }

  try {
    const { error } = await supabaseAdmin.from('community_submissions').insert({
      submission_type: submissionType,
      region_slug: String(regionSlug).slice(0, 80),
      spot_slug: spotSlug ? String(spotSlug).slice(0, 100) : null,
      place_name: String(placeName).trim(),
      details: String(details).trim(),
      source_note: sourceNote ? String(sourceNote).trim().slice(0, 200) : null,
      submitted_by: submittedBy ? String(submittedBy).trim().slice(0, 80) : null,
      status: 'pending',
    });

    if (error) {
      if (isMissingTableError(error)) {
        return res.status(503).json({
          ok: false,
          error: 'Supabase tables are not created yet. Run supabase/schema.sql in Supabase SQL Editor first.',
        });
      }
      return res.status(502).json({ ok: false, error: error.message });
    }

    return res.status(201).json({
      ok: true,
      message: 'Thanks! Your update was saved as pending and will go live after approval in Supabase.',
    });
  } catch (err) {
    return res.status(502).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Submission failed',
    });
  }
});

// Serve built Vite SPA for all other routes
app.use(express.static(DIST_DIR));
app.get('*', (_req, res) => {
  res.sendFile(path.join(DIST_DIR, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Nomad server listening on 0.0.0.0:${PORT}`);
});
