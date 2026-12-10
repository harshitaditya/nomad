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
    const rawList = json?.data || [];
    return {
      provider: 'rapidapi',
      trains: normalizeTrainsList(rawList, from, to),
    };
  }

  // Default: RailCore (https://ir.railcore.tech/v1)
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

  // Default: RailCore (https://ir.railcore.tech/v1)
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
    throw new Error(errMsg);
  }

  return {
    provider: 'railcore',
    availability: normalizeSeatAvailability(json, classType),
  };
}
