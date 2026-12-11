import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  ExternalLink,
  IndianRupee,
  Navigation,
  RefreshCw,
  Search,
  Sparkles,
  TrainFront,
} from 'lucide-react';
import { OFFICIAL_RAIL_PORTALS } from '../data/indiaPlaces';

interface LiveTrainItem {
  trainNumber: string;
  trainName: string;
  departureTime: string;
  arrivalTime: string;
  duration: string;
  fromStation: string;
  toStation: string;
  classes: string[];
  runningDays: unknown;
}

interface FareEntry {
  classCode: string;
  className: string;
  totalFare: number;
  baseFare: number | null;
}

interface FareState {
  loading: boolean;
  error?: string;
  source?: string;
  cachedAt?: string;
  distanceKm?: number | null;
  fares?: FareEntry[];
}

interface LiveStatusData {
  trainNumber: string;
  trainName: string;
  status: string;
  delayMinutes: number | null;
  currentStationCode: string | null;
  currentStationName: string | null;
  lastReportedAt: string | null;
}

interface LiveStatusState {
  loading: boolean;
  error?: string;
  source?: string;
  cachedAt?: string;
  data?: LiveStatusData;
}

interface LiveTrainCheckerProps {
  stationCodeRaw: string;
  spotName: string;
  defaultDate?: string;
}

const POPULAR_ORIGINS = [
  { code: 'NDLS', label: 'New Delhi (NDLS)' },
  { code: 'CSMT', label: 'Mumbai CSMT (CSMT)' },
  { code: 'SBC', label: 'KSR Bengaluru (SBC)' },
  { code: 'HWH', label: 'Howrah / Kolkata (HWH)' },
  { code: 'SC', label: 'Secunderabad (SC)' },
  { code: 'MAS', label: 'Chennai Central (MAS)' },
  { code: 'ADI', label: 'Ahmedabad (ADI)' },
  { code: 'JP', label: 'Jaipur (JP)' },
];

function getTomorrowDate(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayDate(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatUpdatedLabel(iso?: string, source?: string): string {
  const prefix = source === 'live' ? 'Live' : 'Cached';
  if (!iso) return prefix;
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return `${prefix} · Just now`;
  if (mins < 60) return `${prefix} · ${mins}m ago`;
  const hrs = Math.round(mins / 60);
  return `${prefix} · ${hrs}h ago`;
}

export function LiveTrainChecker({ stationCodeRaw, spotName, defaultDate }: LiveTrainCheckerProps) {
  const destinationCodes = useMemo(() => {
    const parts = stationCodeRaw
      .split('/')
      .map((s) => s.trim().toUpperCase())
      .filter((s) => /^[A-Z0-9]{2,6}$/.test(s));
    return parts.length > 0 ? parts : ['NDLS'];
  }, [stationCodeRaw]);

  const defaultDest = useMemo(() => {
    if (destinationCodes.includes('CDG')) return 'CDG';
    if (destinationCodes.includes('VGLJ')) return 'VGLJ';
    return destinationCodes[0];
  }, [destinationCodes]);

  const [fromCode, setFromCode] = useState('NDLS');
  const [toCode, setToCode] = useState(defaultDest);
  const [date, setDate] = useState(() => defaultDate || getTomorrowDate());

  useEffect(() => {
    if (defaultDate && /^\d{4}-\d{2}-\d{2}$/.test(defaultDate)) {
      setDate(defaultDate);
    }
  }, [defaultDate]);

  const [loadingTrains, setLoadingTrains] = useState(false);
  const [trainsError, setTrainsError] = useState<string | null>(null);
  const [trainsMeta, setTrainsMeta] = useState<{ source: string; cachedAt: string; provider?: string } | null>(null);
  const [trains, setTrains] = useState<LiveTrainItem[] | null>(null);

  const [fareByTrain, setFareByTrain] = useState<Record<string, FareState>>({});
  const [liveByTrain, setLiveByTrain] = useState<Record<string, LiveStatusState>>({});

  const searchLiveTrains = async (forceRefresh = false) => {
    const cleanFrom = fromCode.trim().toUpperCase();
    const cleanTo = toCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{2,6}$/.test(cleanFrom) || !/^[A-Z0-9]{2,6}$/.test(cleanTo)) {
      setTrainsError('Please enter valid 2-5 letter Indian Railway station codes (e.g., NDLS, HPT).');
      return;
    }

    setLoadingTrains(true);
    setTrainsError(null);
    setFareByTrain({});
    setLiveByTrain({});

    try {
      const qs = new URLSearchParams({
        from: cleanFrom,
        to: cleanTo,
        date,
        ...(forceRefresh ? { refresh: 'true' } : {}),
      });
      const res = await fetch(`/api/trains/between?${qs.toString()}`);
      const json = await res.json();

      if (!res.ok || !json.ok) {
        setTrainsError(json.error || 'Could not fetch live trains right now.');
        setTrains(null);
        return;
      }

      setTrains(Array.isArray(json.trains) ? json.trains : []);
      setTrainsMeta({
        source: json.source || 'live',
        cachedAt: json.cachedAt || new Date().toISOString(),
        provider: json.provider,
      });
    } catch {
      setTrainsError('Live backend is unreachable. Verified baseline trains are shown below.');
      setTrains(null);
    } finally {
      setLoadingTrains(false);
    }
  };

  const checkTrainFare = async (trainNo: string, fromSt: string, toSt: string, forceRefresh = false) => {
    setFareByTrain((prev) => ({
      ...prev,
      [trainNo]: { ...prev[trainNo], loading: true, error: undefined },
    }));

    try {
      const qs = new URLSearchParams({
        trainNo,
        from: fromSt || fromCode.trim().toUpperCase(),
        to: toSt || toCode.trim().toUpperCase(),
        quota: 'GN',
        ...(forceRefresh ? { refresh: 'true' } : {}),
      });
      const res = await fetch(`/api/trains/fare?${qs.toString()}`);
      const json = await res.json();

      if (!res.ok || !json.ok) {
        setFareByTrain((prev) => ({
          ...prev,
          [trainNo]: { loading: false, error: json.error || 'Fare unavailable' },
        }));
        return;
      }

      setFareByTrain((prev) => ({
        ...prev,
        [trainNo]: {
          loading: false,
          source: json.source,
          cachedAt: json.cachedAt,
          distanceKm: json.distanceKm,
          fares: Array.isArray(json.fares) ? json.fares : [],
        },
      }));
    } catch {
      setFareByTrain((prev) => ({
        ...prev,
        [trainNo]: { loading: false, error: 'Failed to load fare estimate' },
      }));
    }
  };

  const checkLiveRunningStatus = async (trainNo: string, forceRefresh = false) => {
    setLiveByTrain((prev) => ({
      ...prev,
      [trainNo]: { ...prev[trainNo], loading: true, error: undefined },
    }));

    try {
      const qs = new URLSearchParams({
        trainNo,
        ...(forceRefresh ? { refresh: 'true' } : {}),
      });
      const res = await fetch(`/api/trains/live?${qs.toString()}`);
      const json = await res.json();

      if (!res.ok || !json.ok) {
        setLiveByTrain((prev) => ({
          ...prev,
          [trainNo]: { loading: false, error: json.error || 'Live status unavailable for today' },
        }));
        return;
      }

      setLiveByTrain((prev) => ({
        ...prev,
        [trainNo]: {
          loading: false,
          source: json.source,
          cachedAt: json.cachedAt,
          data: json.live,
        },
      }));
    } catch {
      setLiveByTrain((prev) => ({
        ...prev,
        [trainNo]: { loading: false, error: 'Failed to load live running status' },
      }));
    }
  };

  return (
    <div className="rounded-2xl border border-terracotta-500/30 bg-gradient-to-br from-amber-50/70 via-sand-50 to-white dark:from-slate-900 dark:via-slate-950 dark:to-indigoNight-900 p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Live Trains, Fares &amp; Running Status</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Search live trains to <strong className="text-slate-800 dark:text-slate-200">{toCode}</strong> (for {spotName}), check class-wise fares &amp; live running status&mdash;cached in Supabase.
          </p>
        </div>

        {trainsMeta && (
          <div className="inline-flex items-center gap-2 text-xs px-2.5 py-1 rounded-full border border-sand-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300">
            <Clock className="w-3.5 h-3.5 text-peacock-500" />
            <span>{formatUpdatedLabel(trainsMeta.cachedAt, trainsMeta.source)}</span>
            <button
              type="button"
              onClick={() => searchLiveTrains(true)}
              disabled={loadingTrains}
              title="Refresh live trains"
              className="text-terracotta-600 dark:text-amber-400 hover:opacity-80 cursor-pointer disabled:opacity-40"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingTrains ? 'animate-spin' : ''}`} />
            </button>
          </div>
        )}
      </div>

      {/* Multi-device Responsive Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-2 lg:col-span-5">
          <label htmlFor="liveFromInput" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
            From Station Code
          </label>
          <div className="flex gap-1.5">
            <input
              id="liveFromInput"
              type="text"
              maxLength={6}
              value={fromCode}
              onChange={(e) => setFromCode(e.target.value.toUpperCase())}
              placeholder="NDLS"
              className="w-24 sm:w-28 px-3 py-2 text-sm font-mono font-bold uppercase rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-terracotta-500 shrink-0"
            />
            <select
              aria-label="Choose popular starting station"
              value={POPULAR_ORIGINS.some((o) => o.code === fromCode) ? fromCode : ''}
              onChange={(e) => {
                if (e.target.value) setFromCode(e.target.value);
              }}
              className="flex-1 min-w-0 px-2.5 py-2 text-xs sm:text-sm rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
            >
              <option value="">Popular Hubs...</option>
              {POPULAR_ORIGINS.map((o) => (
                <option key={o.code} value={o.code}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="sm:col-span-1 lg:col-span-2">
          <label htmlFor="liveToSelect" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
            To Railhead
          </label>
          {destinationCodes.length > 1 ? (
            <select
              id="liveToSelect"
              value={toCode}
              onChange={(e) => setToCode(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono font-bold rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-terracotta-500"
            >
              {destinationCodes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="liveToSelect"
              type="text"
              maxLength={6}
              value={toCode}
              onChange={(e) => setToCode(e.target.value.toUpperCase())}
              className="w-full px-3 py-2 text-sm font-mono font-bold uppercase rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-terracotta-500"
            />
          )}
        </div>

        <div className="sm:col-span-1 lg:col-span-3">
          <label htmlFor="liveDateInput" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
            Journey Date
          </label>
          <input
            id="liveDateInput"
            type="date"
            min={getTodayDate()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-terracotta-500"
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <button
            type="button"
            onClick={() => searchLiveTrains(false)}
            disabled={loadingTrains}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer whitespace-nowrap"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{loadingTrains ? 'Checking...' : 'Check Live'}</span>
          </button>
        </div>
      </div>

      {trainsError && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{trainsError}</span>
        </div>
      )}

      {trains !== null && (
        <div className="space-y-2.5 pt-1">
          {trains.length === 0 ? (
            <div className="rounded-xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 text-xs text-slate-600 dark:text-slate-300">
              No direct trains found from <strong>{fromCode}</strong> to <strong>{toCode}</strong> on <strong>{date}</strong>. Try selecting a major hub station (like SBC, HWH, NDLS) or check connecting trains in the verified baseline table below.
            </div>
          ) : (
            <div className="space-y-2.5">
              {trains.slice(0, 8).map((t) => {
                const fareState = fareByTrain[t.trainNumber];
                const liveState = liveByTrain[t.trainNumber];

                return (
                  <div
                    key={`${t.trainNumber}-${t.fromStation}-${t.toStation}`}
                    className="rounded-xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-3.5 space-y-2.5"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-sm font-bold text-slate-900 dark:text-white">
                            <TrainFront className="w-4 h-4 text-terracotta-500 shrink-0" />
                            <span>
                              {t.trainNumber} &bull; {t.trainName}
                            </span>
                          </span>
                          {t.classes.length > 0 && (
                            <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              [{t.classes.join(', ')}]
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-slate-600 dark:text-slate-300">
                          <span className="font-semibold">
                            {t.fromStation} ({t.departureTime})
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-semibold">
                            {t.toStation} ({t.arrivalTime})
                          </span>
                          {t.duration && t.duration !== '--' && (
                            <>
                              <span className="text-slate-400">&bull;</span>
                              <span>{t.duration}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => checkTrainFare(t.trainNumber, t.fromStation, t.toStation, false)}
                          disabled={fareState?.loading}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-peacock-500 text-peacock-600 dark:text-teal-300 hover:bg-peacock-500 hover:text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                        >
                          <IndianRupee className="w-3 h-3" />
                          <span>{fareState?.loading ? 'Loading...' : 'Live Fare'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => checkLiveRunningStatus(t.trainNumber, false)}
                          disabled={liveState?.loading}
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-terracotta-500 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                        >
                          <Navigation className="w-3 h-3 text-terracotta-500" />
                          <span>{liveState?.loading ? 'Tracking...' : 'Live Status'}</span>
                        </button>

                        <a
                          href={OFFICIAL_RAIL_PORTALS.irctc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg bg-sand-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:text-terracotta-600 text-xs font-semibold transition"
                        >
                          <span>IRCTC Seats</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>

                    {fareState?.error && (
                      <div className="text-xs text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{fareState.error}</span>
                      </div>
                    )}

                    {fareState?.fares && (
                      <div className="rounded-lg bg-sand-50 dark:bg-slate-900 border border-sand-200 dark:border-slate-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            Fares{fareState.distanceKm ? ` (${fareState.distanceKm} km)` : ''}:
                          </span>
                          {fareState.fares.length === 0 ? (
                            <span className="text-slate-500">No class fare breakdown returned for this segment.</span>
                          ) : (
                            fareState.fares.map((f) => (
                              <span
                                key={f.classCode}
                                className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-sand-200 dark:border-slate-700 font-semibold text-slate-900 dark:text-white"
                              >
                                <span className="text-peacock-600 dark:text-teal-300">{f.classCode}:</span> ₹{f.totalFare}
                              </span>
                            ))
                          )}
                        </div>
                        <span className="text-slate-500 dark:text-slate-400">
                          {formatUpdatedLabel(fareState.cachedAt, fareState.source)}
                        </span>
                      </div>
                    )}

                    {liveState?.error && (
                      <div className="text-xs text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{liveState.error}</span>
                      </div>
                    )}

                    {liveState?.data && (
                      <div className="rounded-lg bg-sand-50 dark:bg-slate-900 border border-sand-200 dark:border-slate-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full bg-terracotta-500/15 text-terracotta-700 dark:text-amber-300 font-bold">
                            {liveState.data.status}
                          </span>
                          {liveState.data.currentStationName && (
                            <span className="text-slate-700 dark:text-slate-200">
                              At: <strong>{liveState.data.currentStationName}</strong>
                              {liveState.data.currentStationCode ? ` (${liveState.data.currentStationCode})` : ''}
                            </span>
                          )}
                          {liveState.data.delayMinutes !== null && (
                            <span
                              className={`font-semibold ${
                                liveState.data.delayMinutes <= 10
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-amber-600 dark:text-amber-400'
                              }`}
                            >
                              {liveState.data.delayMinutes === 0
                                ? 'On Time'
                                : `Delay: ${liveState.data.delayMinutes} mins`}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                          <span>{formatUpdatedLabel(liveState.cachedAt, liveState.source)}</span>
                          <button
                            type="button"
                            onClick={() => checkLiveRunningStatus(t.trainNumber, true)}
                            disabled={liveState.loading}
                            title="Refresh live status"
                            className="text-terracotta-600 dark:text-amber-400 hover:opacity-80 cursor-pointer"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${liveState.loading ? 'animate-spin' : ''}`} />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
