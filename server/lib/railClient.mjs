const RAILCORE_BASE = 'https://ir.railcore.tech/v1';

export function getRailConfig() {
  const provider = (process.env.RAIL_API_PROVIDER || 'railcore').trim().toLowerCase();
  const apiKey = process.env.RAIL_API_KEY?.trim() || '';
  const rapidHost = process.env.RAIL_API_HOST?.trim() || 'irctc1.p.rapidapi.com';
  return {
    provider,
    apiKey,
    rapidHost,
    configured: Boolean(apiKey),
  };
}

function getTodayIstDate() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

async function fetchJsonWithTimeout(url, headers, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers, signal: controller.signal });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { ok: res.ok, status: res.status, json, rawText: text };
  } finally {
    clearTimeout(timer);
  }
}

function normalizeTrainsList(rawTrains, fallbackFrom, fallbackTo) {
  if (!Array.isArray(rawTrains)) return [];
  return rawTrains
    .map((t) => ({
      trainNumber: String(t.train_number || t.trainNumber || t.train_no || '').trim(),
      trainName: String(t.train_name || t.trainName || 'Express').trim(),
      departureTime: String(t.departure_time || t.from_std || t.departureTime || '--:--').trim(),
      arrivalTime: String(t.arrival_time || t.to_sta || t.arrivalTime || '--:--').trim(),
      duration: String(t.duration || '--').trim(),
      fromStation: String(t.from_station_code || t.source_station_code || t.from || fallbackFrom).trim(),
      toStation: String(t.to_station_code || t.destination_station_code || t.to || fallbackTo).trim(),
      classes: Array.isArray(t.classes_available)
        ? t.classes_available
        : Array.isArray(t.classes)
          ? t.classes
          : Array.isArray(t.class_type)
            ? t.class_type
            : [],
      runningDays: Array.isArray(t.run_days)
        ? t.run_days
        : Array.isArray(t.running_days)
          ? t.running_days
          : null,
    }))
    .filter((t) => Boolean(t.trainNumber));
}

function normalizeSeatAvailability(payload, classType) {
  const data = payload?.data ?? payload ?? {};
  const classesArr = Array.isArray(data.classes) ? data.classes : [];
  const chosen =
    classesArr.find((c) => String(c.class_code || '').toUpperCase() === classType.toUpperCase()) ||
    classesArr[0] ||
    data;

  const prob = chosen?.confirmation_probability || null;

  return {
    classCode: String(chosen?.class_code || classType).toUpperCase(),
    status: String(chosen?.status || chosen?.current_status || 'UNKNOWN').toUpperCase(),
    availabilityText: String(
      chosen?.availability_text || chosen?.current_status || chosen?.status || 'Check on IRCTC',
    ),
    availableCount: typeof chosen?.available_count === 'number' ? chosen.available_count : null,
    waitlistCount: typeof chosen?.waitlist_count === 'number' ? chosen.waitlist_count : null,
    racCount: typeof chosen?.rac_count === 'number' ? chosen.rac_count : null,
    fare: typeof chosen?.fare === 'number' ? chosen.fare : null,
    totalFare: typeof chosen?.total_fare === 'number' ? chosen.total_fare : null,
    probability: prob
      ? {
          percentage: typeof prob.percentage === 'number' ? prob.percentage : null,
          label: prob.label ? String(prob.label) : null,
          text: prob.text ? String(prob.text) : null,
        }
      : null,
    lastUpdatedAt: chosen?.last_updated_at || new Date().toISOString(),
  };
}

function normalizeFares(payload) {
  const root = payload?.data ?? payload ?? {};
  const rawList = Array.isArray(root.fares) ? root.fares : Array.isArray(root.classes) ? root.classes : [];
  const distanceKm = typeof root.distance_km === 'number' ? root.distance_km : null;

  const fares = rawList
    .map((f) => ({
      classCode: String(f.class || f.class_code || f.classType || '').toUpperCase(),
      className: String(f.class_name || f.className || f.class || '').trim(),
      totalFare: Number(f.total_fare ?? f.totalFare ?? f.fare ?? 0),
      baseFare: typeof f.breakup?.base_fare === 'number' ? f.breakup.base_fare : typeof f.base_fare === 'number' ? f.base_fare : null,
    }))
    .filter((f) => Boolean(f.classCode) && Number.isFinite(f.totalFare) && f.totalFare > 0);

  return { distanceKm, fares };
}

function normalizeLiveStatus(payload, trainNo) {
  const data = payload?.data ?? payload ?? {};
  const delayMinutes = typeof data.delay_minutes === 'number' ? data.delay_minutes : null;

  return {
    trainNumber: String(data.train_number || trainNo),
    trainName: String(data.train_name || '').trim(),
    status: String(data.status || 'UNKNOWN').toUpperCase(),
    delayMinutes,
    currentStationCode: data.current_station_code ? String(data.current_station_code) : null,
    currentStationName: data.current_station_name ? String(data.current_station_name) : null,
    lastReportedAt: data.last_reported_at || null,
    freshness: data.freshness || null,
  };
}

export async function searchStationsByName(query, limit = 6) {
  const cfg = getRailConfig();
  if (!cfg.configured || cfg.provider === 'rapidapi' || !query?.trim()) {
    return [];
  }

  try {
    const params = new URLSearchParams({ q: query.trim(), limit: String(limit) });
    const url = `${RAILCORE_BASE}/stations/search?${params.toString()}`;
    const { ok, json } = await fetchJsonWithTimeout(url, { 'X-RailCore-Key': cfg.apiKey }, 6000);
    if (!ok || json?.success === false) return [];

    const raw = Array.isArray(json?.data?.results)
      ? json.data.results
      : Array.isArray(json?.data)
        ? json.data
        : Array.isArray(json?.data?.stations)
          ? json.data.stations
          : Array.isArray(json?.stations)
            ? json.stations
            : [];

    return raw
      .map((s) => ({
        code: String(s.station_code || s.code || '').trim().toUpperCase(),
        name: String(s.display_name || s.station_name || s.name || '').trim(),
        state: s.state ? String(s.state) : null,
        isMajor: Boolean(s.is_major),
      }))
      .filter((s) => Boolean(s.code) && Boolean(s.name));
  } catch {
    return [];
  }
}

export async function fetchTrainsBetween({ from, to, date, quota = 'GN' }) {
  const cfg = getRailConfig();
  if (!cfg.configured) {
    throw new Error('RAIL_API_KEY is not configured');
  }

  if (cfg.provider === 'rapidapi') {
    const params = new URLSearchParams({
      fromStationCode: from,
      toStationCode: to,
      dateOfJourney: date,
    });
    const url = `https://${cfg.rapidHost}/api/v3/trainBetweenStations?${params.toString()}`;
    const { ok, status, json } = await fetchJsonWithTimeout(url, {
      'X-RapidAPI-Key': cfg.apiKey,
      'X-RapidAPI-Host': cfg.rapidHost,
    });
    if (!ok || json?.status === false) {
      throw new Error(json?.message || `RapidAPI error (HTTP ${status})`);
    }
    return {
      provider: 'rapidapi',
      trains: normalizeTrainsList(json?.data || [], from, to),
    };
  }

  const params = new URLSearchParams({
    from,
    to,
    date,
    quota,
    match: 'city',
  });
  const url = `${RAILCORE_BASE}/routes/trains?${params.toString()}`;
  const { ok, status, json } = await fetchJsonWithTimeout(url, {
    'X-RailCore-Key': cfg.apiKey,
  });

  if (!ok || json?.success === false) {
    const errMsg = json?.error?.message || json?.message || `RailCore error (HTTP ${status})`;
    throw new Error(errMsg);
  }

  const rawTrains = json?.data?.trains || json?.trains || [];
  return {
    provider: 'railcore',
    trains: normalizeTrainsList(rawTrains, from, to),
  };
}

export async function fetchTrainFare({ trainNo, from, to, quota = 'GN' }) {
  const cfg = getRailConfig();
  if (!cfg.configured) {
    throw new Error('RAIL_API_KEY is not configured');
  }

  if (cfg.provider === 'rapidapi') {
    throw new Error('Live fare estimate is configured for RailCore provider.');
  }

  const params = new URLSearchParams({
    train_number: trainNo,
    from,
    to,
    quota,
  });
  const url = `${RAILCORE_BASE}/fares/estimate?${params.toString()}`;
  const { ok, status, json } = await fetchJsonWithTimeout(url, {
    'X-RailCore-Key': cfg.apiKey,
  });

  if (!ok || json?.success === false) {
    const errMsg = json?.error?.message || json?.message || `RailCore fare error (HTTP ${status})`;
    throw new Error(errMsg);
  }

  return {
    provider: 'railcore',
    ...normalizeFares(json),
  };
}

export async function fetchTrainLiveStatus({ trainNo, date }) {
  const cfg = getRailConfig();
  if (!cfg.configured) {
    throw new Error('RAIL_API_KEY is not configured');
  }

  if (cfg.provider === 'rapidapi') {
    throw new Error('Live train status is configured for RailCore provider.');
  }

  const runDate = date || getTodayIstDate();
  const params = new URLSearchParams({ date: runDate });
  const url = `${RAILCORE_BASE}/trains/${encodeURIComponent(trainNo)}/live?${params.toString()}`;
  const { ok, status, json } = await fetchJsonWithTimeout(url, {
    'X-RailCore-Key': cfg.apiKey,
  });

  if (!ok || json?.success === false) {
    const errMsg = json?.error?.message || json?.message || `RailCore live status error (HTTP ${status})`;
    throw new Error(errMsg);
  }

  return {
    provider: 'railcore',
    live: normalizeLiveStatus(json, trainNo),
  };
}

export async function fetchSeatAvailability({ trainNo, from, to, date, classType = '3A', quota = 'GN' }) {
  const cfg = getRailConfig();
  if (!cfg.configured) {
    throw new Error('RAIL_API_KEY is not configured');
  }

  if (cfg.provider === 'rapidapi') {
    const params = new URLSearchParams({
      trainNo,
      fromStationCode: from,
      toStationCode: to,
      date,
      classType,
      quota,
    });
    const url = `https://${cfg.rapidHost}/api/v1/checkSeatAvailability?${params.toString()}`;
    const { ok, status, json } = await fetchJsonWithTimeout(url, {
      'X-RapidAPI-Key': cfg.apiKey,
      'X-RapidAPI-Host': cfg.rapidHost,
    });
    if (!ok || json?.status === false) {
      throw new Error(json?.message || `RapidAPI error (HTTP ${status})`);
    }
    const first = Array.isArray(json?.data) ? json.data[0] : json?.data;
    return {
      provider: 'rapidapi',
      availability: {
        classCode: classType.toUpperCase(),
        status: String(first?.current_status || 'CHECK').toUpperCase(),
        availabilityText: String(first?.current_status || 'Check on IRCTC'),
        availableCount: null,
        waitlistCount: null,
        racCount: null,
        fare: first?.total_fare ? Number(first.total_fare) : null,
        totalFare: first?.total_fare ? Number(first.total_fare) : null,
        probability: first?.confirm_probability
          ? {
              percentage: Number(first.confirm_probability) || null,
              label: null,
              text: null,
            }
          : null,
        lastUpdatedAt: new Date().toISOString(),
      },
    };
  }

  const params = new URLSearchParams({
    train_number: trainNo,
    from,
    to,
    date,
    class: classType,
    quota,
  });
  const url = `${RAILCORE_BASE}/availability/seats?${params.toString()}`;
  const { ok, status, json } = await fetchJsonWithTimeout(url, {
    'X-RailCore-Key': cfg.apiKey,
  });

  if (!ok || json?.success === false) {
    const errMsg = json?.error?.message || json?.message || `RailCore error (HTTP ${status})`;
    const err = new Error(errMsg);
    if (status === 403 || errMsg.includes('availability:read')) {
      err.tierLocked = true;
    }
    throw err;
  }

  return {
    provider: 'railcore',
    availability: normalizeSeatAvailability(json, classType),
  };
}
