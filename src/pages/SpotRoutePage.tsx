import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Calendar,
  Clock,
  ExternalLink,
  Gem,
  Info,
  MapPin,
  Navigation,
  PlusCircle,
  Route,
  Sparkles,
  Star,
  TrainFront,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { LiveTrainChecker } from '../components/LiveTrainChecker';
import { SuggestUpdateModal } from '../components/SuggestUpdateModal';
import { OFFICIAL_RAIL_PORTALS, findRegionAndSpot } from '../data/indiaPlaces';

type RouteTab = 'train' | 'bus' | 'steps';

interface DynamicBusSchedule {
  id: number;
  operator: string;
  service_type: string;
  route: string;
  frequency: string;
  approx_fare?: string | null;
  updated_at: string;
}

export function SpotRoutePage() {
  const { regionSlug, spotSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [dynamicBuses, setDynamicBuses] = useState<DynamicBusSchedule[]>([]);
  const [suggestOpen, setSuggestOpen] = useState(false);

  const rawTab = searchParams.get('tab');
  const activeTab: RouteTab = rawTab === 'bus' || rawTab === 'steps' ? rawTab : 'train';
  const origin = searchParams.get('from') || 'Your City';

  const result = findRegionAndSpot(regionSlug, spotSlug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [regionSlug, spotSlug]);

  useEffect(() => {
    if (!regionSlug || !spotSlug) return;
    let active = true;
    fetch(`/api/buses/${encodeURIComponent(regionSlug)}/${encodeURIComponent(spotSlug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.ok && Array.isArray(json.schedules)) {
          setDynamicBuses(json.schedules);
        }
      })
      .catch(() => {
        if (active) setDynamicBuses([]);
      });
    return () => {
      active = false;
    };
  }, [regionSlug, spotSlug]);

  if (!result) {
    return (
      <div className="rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-8 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Place not found</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          We couldn&rsquo;t find that destination route. Head back to explore verified places across India.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-terracotta-500 text-white text-sm font-semibold hover:bg-terracotta-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Nomad Explorer</span>
        </Link>
      </div>
    );
  }

  const { region, spot } = result;
  const isHidden = spot.category === 'hidden';
  const otherPlaces = region.places.filter((p) => p.slug !== spot.slug);
  const fromParam = searchParams.get('from') ? `&from=${encodeURIComponent(searchParams.get('from') || '')}` : '';

  const setTab = (tab: RouteTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="space-y-7 anim-fade-up">
      {/* Top Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-indigoNight-900 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-terracotta-500 transition"
        >
          <ArrowLeft className="w-4 h-4 text-terracotta-500" />
          <span>Back to all places in {region.name}</span>
        </Link>

        <div className="text-xs text-slate-500 dark:text-slate-400">
          {region.state} &bull; {region.zone} India
        </div>
      </div>

      {/* Hero Spot Header */}
      <section
        className={`rounded-3xl border border-sand-200 dark:border-slate-800 bg-gradient-to-br ${region.accentGradient} bg-white dark:bg-indigoNight-900 p-6 sm:p-8 space-y-6 shadow-sm`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-semibold ${
                  isHidden ? 'bg-peacock-500 text-white' : 'bg-terracotta-500 text-white'
                }`}
              >
                {isHidden ? <Gem className="w-3.5 h-3.5" /> : <Star className="w-3.5 h-3.5" />}
                <span>{isHidden ? 'Hidden Gem' : 'Must Visit'}</span>
              </span>
              <span className="px-3 py-1 rounded-full border border-sand-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950/70 font-medium text-slate-700 dark:text-slate-200">
                {spot.vibe}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-sand-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950/70 font-medium text-slate-700 dark:text-slate-200">
                <Calendar className="w-3.5 h-3.5 text-terracotta-500" />
                <span>Best: {spot.bestTime}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-sand-300 dark:border-slate-700 bg-white/80 dark:bg-slate-950/70 font-medium text-slate-700 dark:text-slate-200">
                <Clock className="w-3.5 h-3.5 text-peacock-500" />
                <span>Spend: {spot.idealTime}</span>
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              {spot.name}
            </h1>

            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">{spot.summary}</p>

            <div className="rounded-2xl border border-sand-300/80 dark:border-slate-700 bg-white/85 dark:bg-slate-950/70 p-4 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-terracotta-500 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                <strong className="text-slate-900 dark:text-white">Why it reflects India&rsquo;s diversity &amp; tradition: </strong>
                {spot.culturalNote}
              </div>
            </div>
          </div>

          {/* Animated Journey Snapshot Card */}
          <div className="lg:col-span-4 rounded-2xl border border-sand-300 dark:border-slate-700 bg-white/90 dark:bg-slate-950/85 p-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5 text-terracotta-500" />
                Route from {origin}
              </span>
              <span className="font-mono text-peacock-600 dark:text-teal-400">{spot.train.stationCode}</span>
            </div>

            <svg viewBox="0 0 240 62" className="w-full h-16" aria-hidden="true">
              <line x1="20" y1="28" x2="220" y2="28" stroke="#d95d24" strokeWidth="2.5" className="anim-dash" />
              <circle cx="20" cy="28" r="5.5" fill="#d95d24" />
              <circle cx="120" cy="28" r="5.5" fill="#d97706" />
              <circle cx="220" cy="28" r="6.5" fill="#0f766e" />
              <text x="12" y="50" fontSize="12" fontWeight="600" fill="#64748b">
                Start
              </text>
              <text x="104" y="50" fontSize="12" fontWeight="600" fill="#64748b">
                {spot.train.stationCode}
              </text>
              <text x="192" y="50" fontSize="12" fontWeight="700" fill="#0f766e">
                Spot
              </text>
            </svg>

            <div className="space-y-2 text-xs pt-1 border-t border-sand-200 dark:border-slate-800">
              <div className="flex items-start gap-2">
                <TrainFront className="w-4 h-4 text-terracotta-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{spot.train.nearestStation}</div>
                  <div className="text-slate-500 dark:text-slate-400">{spot.distanceFromHub}</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Bus className="w-4 h-4 text-peacock-500 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">{spot.bus.nearestStand}</div>
                  <div className="text-slate-500 dark:text-slate-400">{spot.bus.officialPortalName}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Connectivity Tabs: Train | Bus | Step-by-Step */}
      <section className="rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-5 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => setTab('train')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition cursor-pointer ${
                activeTab === 'train'
                  ? 'bg-terracotta-500 text-white shadow-sm'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-terracotta-500'
              }`}
            >
              <TrainFront className="w-4 h-4" />
              <span>Train Connectivity</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('bus')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition cursor-pointer ${
                activeTab === 'bus'
                  ? 'bg-peacock-500 text-white shadow-sm'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-peacock-500'
              }`}
            >
              <Bus className="w-4 h-4" />
              <span>Bus Connectivity</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('steps')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition cursor-pointer ${
                activeTab === 'steps'
                  ? 'bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950 shadow-sm'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-slate-500'
              }`}
            >
              <Route className="w-4 h-4" />
              <span>Step-by-Step How to Go</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSuggestOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-terracotta-500 transition cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5 text-terracotta-500" />
            <span>Suggest Bus Timing / Hidden Place</span>
          </button>
        </div>

        {/* TAB 1: TRAIN CONNECTIVITY */}
        {activeTab === 'train' && (
          <div className="space-y-6 anim-fade-up">
            {/* Live RailCore + Supabase Cached Search */}
            <LiveTrainChecker stationCodeRaw={spot.train.stationCode} spotName={spot.name} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-1">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Primary Nearest Railway Station</div>
                <div className="text-base font-bold text-slate-900 dark:text-white">
                  {spot.train.nearestStation} ({spot.train.stationCode})
                </div>
                <div className="text-xs text-terracotta-600 dark:text-amber-400 font-medium">{spot.distanceFromHub}</div>
              </div>

              <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-1">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Alternative / Nearby Major Junction</div>
                <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">{spot.train.alternateHub}</div>
              </div>
            </div>

            <div className="space-y-2">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Verified Baseline Connecting Trains
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-sand-200 dark:border-slate-800">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead className="bg-sand-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-b border-sand-200 dark:border-slate-800">
                    <tr>
                      <th className="py-3 px-4 font-semibold">Train No. &amp; Name</th>
                      <th className="py-3 px-4 font-semibold">Route</th>
                      <th className="py-3 px-4 font-semibold">Frequency</th>
                      <th className="py-3 px-4 font-semibold">Approx Duration</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand-200 dark:divide-slate-800">
                    {spot.train.trains.map((t) => (
                      <tr key={`${t.number}-${t.name}`} className="hover:bg-sand-50/80 dark:hover:bg-slate-900/60">
                        <td className="py-3 px-4 font-bold text-slate-900 dark:text-white whitespace-nowrap">
                          {t.number} &bull; {t.name}
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300">{t.route}</td>
                        <td className="py-3 px-4 whitespace-nowrap font-medium text-peacock-600 dark:text-teal-400">
                          {t.frequency}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-semibold text-slate-900 dark:text-white">
                          {t.duration}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-2">
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-terracotta-500" />
                <span>Last-Mile Station to {spot.name}</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{spot.train.lastMile}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Always verify live running status &amp; seat availability on official Indian Railways portals:
              </span>
              <div className="flex flex-wrap gap-2">
                <a
                  href={OFFICIAL_RAIL_PORTALS.ntes.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-terracotta-500 text-xs font-semibold text-terracotta-600 dark:text-amber-300 hover:bg-terracotta-500 hover:text-white transition"
                >
                  <span>Check Live Trains on NTES ({spot.train.stationCode})</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={OFFICIAL_RAIL_PORTALS.irctc.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-terracotta-500 text-white text-xs font-semibold hover:bg-terracotta-600 transition"
                >
                  <span>Book on IRCTC</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BUS CONNECTIVITY */}
        {activeTab === 'bus' && (
          <div className="space-y-5 anim-fade-up">
            <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-1">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Nearest Bus Hub / Drop Point</div>
              <div className="text-base font-bold text-slate-900 dark:text-white">{spot.bus.nearestStand}</div>
            </div>

            {dynamicBuses.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400">
                  Recently Updated Schedules (From Supabase)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {dynamicBuses.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-peacock-500/40 bg-peacock-500/5 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{b.operator}</span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-peacock-500 text-white font-semibold">
                          Updated
                        </span>
                      </div>
                      <div className="text-xs text-slate-700 dark:text-slate-300">
                        {b.service_type} &bull; {b.route}
                      </div>
                      <div className="text-xs font-semibold text-peacock-600 dark:text-teal-300">
                        {b.frequency}
                        {b.approx_fare ? ` • ${b.approx_fare}` : ''}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {spot.bus.operators.map((op) => (
                <div
                  key={`${op.operator}-${op.route}`}
                  className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{op.operator}</span>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-peacock-500/15 text-peacock-600 dark:text-teal-300 font-semibold">
                      {op.serviceType}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">{op.route}</div>
                  <div className="text-xs font-semibold text-terracotta-600 dark:text-amber-400">
                    Frequency: {op.frequency}
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 flex items-start gap-2.5 text-xs sm:text-sm">
              <Info className="w-4 h-4 text-peacock-500 shrink-0 mt-0.5" />
              <span className="text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Traveler Tip:</strong> {spot.bus.localTip}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Verify state bus schedules or book directly on official portals:
              </span>
              <div className="flex flex-wrap gap-2">
                <a
                  href={spot.bus.officialPortalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-peacock-500 text-white text-xs font-semibold hover:bg-peacock-600 transition"
                >
                  <span>Open {spot.bus.officialPortalName}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={OFFICIAL_RAIL_PORTALS.irctcBus.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sand-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-peacock-500 transition"
                >
                  <span>IRCTC Bus Portal</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: STEP-BY-STEP HOW TO GO */}
        {activeTab === 'steps' && (
          <div className="space-y-4 anim-fade-up">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Complete step-by-step route from <strong className="text-slate-800 dark:text-slate-200">{origin}</strong> to{' '}
              <strong className="text-slate-800 dark:text-slate-200">{spot.name}</strong>:
            </div>

            <div className="space-y-3">
              {spot.steps.map((st, idx) => (
                <div
                  key={st.title}
                  className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 sm:p-5 flex gap-4 items-start"
                >
                  <div className="w-8 h-8 rounded-full bg-terracotta-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    {idx + 1}
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{st.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{st.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 flex items-start gap-2.5 text-xs sm:text-sm">
              <Info className="w-4 h-4 text-terracotta-500 shrink-0 mt-0.5" />
              <span className="text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Local Tip:</strong> {spot.bus.localTip}
              </span>
            </div>
          </div>
        )}
      </section>

      {/* Explore Other Places in the Same Region */}
      {otherPlaces.length > 0 && (
        <section className="rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Other places to visit around {region.name}
            </h2>
            <Link to="/" className="text-xs font-semibold text-terracotta-600 dark:text-amber-400 hover:underline">
              Explore all regions
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {otherPlaces.map((p) => (
              <Link
                key={p.slug}
                to={`/places/${region.slug}/${p.slug}?tab=${activeTab}${fromParam}`}
                className="group rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 flex items-center justify-between gap-3 hover:border-terracotta-500 transition"
              >
                <div className="min-w-0 space-y-1">
                  <span
                    className={`inline-block text-[11px] px-2 py-0.5 rounded-full font-semibold ${
                      p.category === 'hidden'
                        ? 'bg-peacock-500/15 text-peacock-600 dark:text-teal-300'
                        : 'bg-terracotta-500/15 text-terracotta-700 dark:text-amber-300'
                    }`}
                  >
                    {p.category === 'hidden' ? 'Hidden Gem' : 'Must Visit'}
                  </span>
                  <div className="text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-terracotta-600 dark:group-hover:text-amber-400">
                    {p.name}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{p.distanceFromHub}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-terracotta-500 group-hover:translate-x-0.5 transition shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <SuggestUpdateModal
        open={suggestOpen}
        onClose={() => setSuggestOpen(false)}
        regionSlug={region.slug}
        regionName={region.name}
        spotSlug={spot.slug}
        spotName={spot.name}
      />
    </div>
  );
}
