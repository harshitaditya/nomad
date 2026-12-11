import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  Gem,
  Info,
  MapPin,
  PlusCircle,
  RefreshCw,
  Route,
  Search,
  Sparkles,
  Star,
  TrainFront,
  Utensils,
  X,
} from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { LiveTrainChecker } from '../components/LiveTrainChecker';
import { RouteMapCard } from '../components/RouteMapCard';
import { StayTourStudio } from '../components/StayTourStudio';
import { SuggestUpdateModal } from '../components/SuggestUpdateModal';
import { INDIA_REGIONS, OFFICIAL_RAIL_PORTALS } from '../data/indiaPlaces';

type ConnectivityTab = 'train' | 'bus';
type PlaceFilter = 'all' | 'must' | 'hidden';

interface DynamicPlaceCard {
  slug: string;
  name: string;
  category: 'must' | 'hidden';
  distanceLabel: string;
  summary: string;
  imageUrl: string | null;
  coordinates?: { lat: number; lon: number } | null;
  curatedRegionSlug?: string;
  curatedSpotSlug?: string;
}

interface DestinationPayload {
  slug: string;
  query: string;
  title: string;
  subtitle: string;
  state: string;
  zone: string;
  coordinates: { lat: number; lon: number } | null;
  curatedRegionSlug: string | null;
  heroImage: string | null;
  stayGuide?: {
    recommendedStayArea: string;
    stayCoords: { lat: number; lon: number } | null;
    stayReason: string;
    distanceFromRail: string;
    distanceFromBus: string;
    reachStayModes: {
      localBus: string;
      sharedVan: string;
      privateCab: string;
      rentalTwoWheeler: string;
    };
  };
  quickFacts: {
    cultureHighlight: string;
    nearestStationName: string;
    nearestStationCode: string;
    nearestStationDistance: string;
    busHub: string;
    busOperator: string;
    busPortalUrl: string;
    bestTime: string;
    idealStay: string;
  };
  about: {
    overview: string[];
    heritageAndCraft: string;
    cuisine: string;
    etiquette: string[];
  };
  gallery: Array<{ url: string; caption: string }>;
  places: DynamicPlaceCard[];
  connectivity: {
    primaryStationCode: string;
    primaryStationName: string;
    distanceLabel: string;
    alternateStations: Array<{ code: string; name: string }>;
    busHub: string;
    busOperator: string;
    busPortalUrl: string;
    stepByStep: Array<{ title: string; detail: string }>;
  };
}

interface DynamicBusSchedule {
  id: number;
  operator: string;
  service_type: string;
  route: string;
  frequency: string;
  approx_fare?: string | null;
}

const FALLBACK_SUGGESTIONS = ['Jaipur', 'Meghalaya', 'Bishop Falls', 'Hampi', 'Munnar', 'Varanasi'];

function getDefaultArrivalDate(): string {
  const d = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatFreshness(iso?: string, source?: string): string {
  const label = source === 'live' ? 'Live Cultural Data' : 'Cached in Supabase';
  if (!iso) return label;
  const hrs = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 3600000));
  if (hrs < 1) return `${label} · Updated just now`;
  if (hrs < 24) return `${label} · ${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return `${label} · ${days}d ago`;
}

export function DestinationPage() {
  const { placeQuery } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const decodedQuery = useMemo(() => decodeURIComponent(placeQuery || '').trim(), [placeQuery]);
  const fromOrigin = searchParams.get('from')?.trim() || '';
  const rawTab = searchParams.get('tab');

  const [topSearch, setTopSearch] = useState(decodedQuery);
  const [arrivalDate, setArrivalDate] = useState(getDefaultArrivalDate);
  const [destination, setDestination] = useState<DestinationPayload | null>(null);
  const [meta, setMeta] = useState<{ source: string; cachedAt: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const [placeFilter, setPlaceFilter] = useState<PlaceFilter>('all');
  const [activeTab, setActiveTab] = useState<ConnectivityTab>(rawTab === 'bus' ? 'bus' : 'train');
  const [selectedStationCode, setSelectedStationCode] = useState<string>('');
  const [dynamicBuses, setDynamicBuses] = useState<DynamicBusSchedule[]>([]);
  const [suggestOpen, setSuggestOpen] = useState(false);

  useEffect(() => {
    setTopSearch(decodedQuery);
    setPlaceFilter('all');
    setHeroImgFailed(false);
    setFailedImages({});
    setLightboxIndex(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [decodedQuery]);

  const loadDestination = async (queryText: string, forceRefresh = false) => {
    if (!queryText) {
      setError('No destination was provided.');
      setLoading(false);
      return;
    }

    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
      setError(null);
    }

    try {
      const qs = new URLSearchParams({
        q: queryText,
        ...(forceRefresh ? { refresh: 'true' } : {}),
      });
      const res = await fetch(`/api/destination?${qs.toString()}`);
      const json = await res.json();

      if (!res.ok || !json.ok || !json.destination) {
        setError(json.error || `Could not find "${queryText}" inside India.`);
        if (!forceRefresh) setDestination(null);
        return;
      }

      setDestination(json.destination);
      setMeta({
        source: json.source || 'live',
        cachedAt: json.cachedAt || new Date().toISOString(),
      });
      setSelectedStationCode(json.destination.connectivity?.primaryStationCode || '');
      setHeroImgFailed(false);
      setFailedImages({});
      setError(null);
    } catch {
      setError('Could not connect to the Nomad destination service right now. Please try again in a moment.');
      if (!forceRefresh) setDestination(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDestination(decodedQuery, false);
  }, [decodedQuery]);

  useEffect(() => {
    if (!destination?.slug) {
      setDynamicBuses([]);
      return;
    }
    const regionKey = destination.curatedRegionSlug || destination.slug;
    const spotKey = destination.slug;
    let active = true;

    fetch(`/api/buses/${encodeURIComponent(regionKey)}/${encodeURIComponent(spotKey)}`)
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
  }, [destination?.slug, destination?.curatedRegionSlug]);

  const validGallery = useMemo(() => {
    if (!destination?.gallery) return [];
    return destination.gallery.filter((item) => item.url && !failedImages[item.url]);
  }, [destination, failedImages]);

  useEffect(() => {
    if (lightboxIndex === null || validGallery.length === 0) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % validGallery.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + validGallery.length) % validGallery.length));
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, validGallery.length]);

  const curatedRegion = useMemo(() => {
    if (!destination?.curatedRegionSlug) return null;
    return INDIA_REGIONS.find((r) => r.slug === destination.curatedRegionSlug) ?? null;
  }, [destination?.curatedRegionSlug]);

  const combinedPlaces = useMemo(() => {
    if (!destination) return [];
    const seenNames = new Set<string>();
    const list: DynamicPlaceCard[] = [];

    // Prioritize clean sights returned by server (including curated circuits with coords)
    for (const p of destination.places) {
      const key = p.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!seenNames.has(key)) {
        seenNames.add(key);
        const matchedCurated = curatedRegion?.places.find((sp) => {
          const sk = sp.name.toLowerCase().replace(/[^a-z0-9]/g, '');
          return sk.includes(key) || key.includes(sk);
        });
        list.push({
          ...p,
          curatedRegionSlug: matchedCurated ? curatedRegion?.slug : undefined,
          curatedSpotSlug: matchedCurated?.slug,
        });
      }
    }

    if (curatedRegion) {
      for (const spot of curatedRegion.places) {
        const key = spot.name.toLowerCase().replace(/[^a-z0-9]/g, '');
        const overlaps = Array.from(seenNames).some((existing) => existing.includes(key) || key.includes(existing));
        if (!overlaps) {
          seenNames.add(key);
          list.push({
            slug: spot.slug,
            name: spot.name,
            category: spot.category,
            distanceLabel: spot.distanceFromHub,
            summary: spot.summary,
            imageUrl: null,
            curatedRegionSlug: curatedRegion.slug,
            curatedSpotSlug: spot.slug,
          });
        }
      }
    }

    return list;
  }, [destination, curatedRegion]);

  const filteredPlaces = useMemo(() => {
    if (placeFilter === 'all') return combinedPlaces;
    return combinedPlaces.filter((p) => p.category === placeFilter);
  }, [combinedPlaces, placeFilter]);

  const mustCount = combinedPlaces.filter((p) => p.category === 'must').length;
  const hiddenCount = combinedPlaces.filter((p) => p.category === 'hidden').length;

  const handleTopSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = topSearch.trim();
    if (!cleaned) return;
    const qs = fromOrigin ? `?from=${encodeURIComponent(fromOrigin)}` : '';
    navigate(`/destination/${encodeURIComponent(cleaned)}${qs}`);
  };

  const scrollToHowToGo = (target: 'studio' | 'map' | ConnectivityTab) => {
    if (target === 'studio') {
      document.getElementById('tour-studio')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (target === 'train' || target === 'bus') {
      setActiveTab(target);
      document.getElementById('transport-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      document.getElementById('connectivity-hub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const markImageFailed = (url: string) => {
    setFailedImages((prev) => ({ ...prev, [url]: true }));
  };

  const handleLightboxTouchEnd = (endX: number) => {
    if (touchStartX === null || validGallery.length <= 1) return;
    const diff = touchStartX - endX;
    if (Math.abs(diff) > 45 && lightboxIndex !== null) {
      if (diff > 0) {
        setLightboxIndex((lightboxIndex + 1) % validGallery.length);
      } else {
        setLightboxIndex((lightboxIndex - 1 + validGallery.length) % validGallery.length);
      }
    }
    setTouchStartX(null);
  };

  if (loading) {
    return (
      <div className="space-y-6 anim-fade-up">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-indigoNight-900 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100"
          >
            <ArrowLeft className="w-4 h-4 text-terracotta-500" />
            <span>Back to Nomad Explorer</span>
          </Link>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-terracotta-500/15 text-terracotta-700 dark:text-amber-300 text-xs font-semibold">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>Building Stay-First trip, route map &amp; gallery for &ldquo;{decodedQuery}&rdquo;...</span>
          </div>
        </div>

        <div className="h-[280px] sm:h-[360px] rounded-2xl sm:rounded-3xl bg-sand-200/80 dark:bg-slate-800/70 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="h-28 rounded-2xl bg-sand-200/70 dark:bg-slate-800/60 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !destination) {
    return (
      <div className="space-y-6 anim-fade-up">
        <Link
          to="/explore"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-indigoNight-900 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-terracotta-500 transition"
        >
          <ArrowLeft className="w-4 h-4 text-terracotta-500" />
          <span>Back to Nomad Explorer</span>
        </Link>

        <div className="rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-6 sm:p-10 text-center space-y-5 shadow-sm">
          <Compass className="w-10 h-10 text-terracotta-500 mx-auto" />
          <div className="space-y-2">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Couldn&rsquo;t open &ldquo;{decodedQuery}&rdquo;
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
              {error || 'Please try entering an Indian city, hill station, heritage town, or district name.'}
            </p>
          </div>

          <form onSubmit={handleTopSearchSubmit} className="max-w-md mx-auto flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder="Try Jaipur, Meghalaya, Bishop Falls..."
                className="w-full pl-10 pr-3 py-2.5 text-sm rounded-xl border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-terracotta-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-sm font-semibold cursor-pointer"
            >
              Search
            </button>
          </form>

          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {FALLBACK_SUGGESTIONS.map((place) => (
              <Link
                key={place}
                to={`/destination/${encodeURIComponent(place)}`}
                className="px-3.5 py-1.5 rounded-full border border-sand-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-terracotta-500 transition"
              >
                {place}
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const activeStation = selectedStationCode || destination.connectivity.primaryStationCode || 'NDLS';
  const regionForModal = destination.curatedRegionSlug || destination.slug;

  return (
    <div className="space-y-6 sm:space-y-8 anim-fade-up">
      {/* Top Action & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <Link
          to="/explore"
          className="tactile-btn inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-indigoNight-900 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-terracotta-500 transition self-start"
        >
          <ArrowLeft className="w-4 h-4 text-terracotta-500" />
          <span>Back to Nomad Explorer</span>
        </Link>

        <form onSubmit={handleTopSearchSubmit} className="flex items-center gap-2 w-full sm:w-auto sm:min-w-[300px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              placeholder="Explore another place in India..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-indigoNight-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-terracotta-500"
            />
          </div>
          <button
            type="submit"
            className="tactile-btn px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs sm:text-sm font-semibold transition cursor-pointer shrink-0"
          >
            Go
          </button>
        </form>
      </div>

      {/* SECTION 1: FULL-BLEED CULTURAL HERO BANNER */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 min-h-[300px] sm:min-h-[380px] lg:min-h-[420px] flex flex-col justify-between shadow-md bg-gradient-to-br from-slate-900 via-terracotta-700 to-indigoNight-950">
        {destination.heroImage && !heroImgFailed && (
          <img
            src={destination.heroImage}
            alt={`${destination.title}, ${destination.state} cultural landmark`}
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-slate-950/30" />

        <div className="relative z-10 p-4 sm:p-7 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-slate-950/65 backdrop-blur-md border border-white/20 text-[11px] sm:text-xs font-semibold text-amber-200">
            <MapPin className="w-3.5 h-3.5 text-terracotta-400 shrink-0" />
            <span>
              {destination.state} &bull; {destination.zone} India
            </span>
          </div>

          <div className="flex items-center gap-2">
            {meta && (
              <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/65 backdrop-blur-md border border-white/15 text-[11px] font-medium text-slate-200">
                <Sparkles className="w-3 h-3 text-teal-300" />
                <span>{formatFreshness(meta.cachedAt, meta.source)}</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => loadDestination(decodedQuery, true)}
              disabled={refreshing}
              title="Refresh live data from Wikipedia, Wikimedia & RailCore"
              className="tactile-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/70 hover:bg-terracotta-600 backdrop-blur-md border border-white/20 text-xs font-semibold text-white transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Refreshing...' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        <div className="relative z-10 p-4 sm:p-8 space-y-3.5 sm:space-y-4">
          <div className="max-w-3xl space-y-2">
            <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white drop-shadow-sm">
              {destination.title}
            </h1>
            <p className="text-xs sm:text-base text-slate-100/95 leading-relaxed max-w-2xl">
              {destination.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => scrollToHowToGo('studio')}
              className="tactile-btn inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              <Route className="w-4 h-4" />
              <span>Plan Stay &amp; Daily Trip</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToHowToGo('train')}
              className="tactile-btn inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-peacock-500 hover:bg-peacock-600 text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              <TrainFront className="w-4 h-4" />
              <span>Live Trains ({destination.quickFacts.nearestStationCode})</span>
            </button>
            {validGallery.length > 0 && (
              <a
                href="#photo-gallery"
                className="tactile-btn inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-semibold transition"
              >
                <Camera className="w-4 h-4" />
                <span>View {validGallery.length} Photos</span>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 2: STRUCTURED 4-COLUMN QUICK FACTS STRIP */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 space-y-1.5 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Culture &amp; Heritage</span>
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">
            {destination.quickFacts.cultureHighlight}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Regional tradition of {destination.state}
          </div>
        </div>

        <button
          type="button"
          onClick={() => scrollToHowToGo('train')}
          className="text-left rounded-2xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 space-y-1.5 shadow-sm hover:border-terracotta-500 transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400">
            <span className="inline-flex items-center gap-1.5">
              <TrainFront className="w-3.5 h-3.5" />
              <span>Nearest Railhead</span>
            </span>
            <span className="font-mono px-2 py-0.5 rounded bg-peacock-500/15 text-peacock-600 dark:text-teal-300">
              {destination.quickFacts.nearestStationCode}
            </span>
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
            {destination.quickFacts.nearestStationName}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {destination.quickFacts.nearestStationDistance}
          </div>
        </button>

        <button
          type="button"
          onClick={() => scrollToHowToGo('bus')}
          className="text-left rounded-2xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 space-y-1.5 shadow-sm hover:border-peacock-500 transition cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
            <Bus className="w-3.5 h-3.5" />
            <span>Bus &amp; Road Access</span>
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
            {destination.quickFacts.busHub}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {destination.quickFacts.busOperator}
          </div>
        </button>

        <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 space-y-1.5 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400">
            <Calendar className="w-3.5 h-3.5" />
            <span>Best Time to Visit</span>
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
            {destination.quickFacts.bestTime}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>Ideal Stay: {destination.quickFacts.idealStay}</span>
          </div>
        </div>
      </section>

      {/* SECTION 3: STAY-FIRST MULTI-MODAL GUIDED TRIP STUDIO */}
      <StayTourStudio
        destination={destination}
        focusSpotName={decodedQuery}
        arrivalDate={arrivalDate}
        onArrivalDateChange={setArrivalDate}
      />

      {/* SECTION 4: ABOUT & CULTURAL IDENTITY */}
      <section className="rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7">
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
                History, Identity &amp; Living Heritage
              </div>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                About &amp; Culture of {destination.title}
              </h2>
            </div>

            <div className="space-y-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              {destination.about.overview.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Traditional Crafts, Architecture &amp; Folk Traditions</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {destination.about.heritageAndCraft}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-terracotta-500/25 bg-gradient-to-br from-amber-50/80 to-sand-50 dark:from-slate-950 dark:to-slate-900 p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
                <Utensils className="w-4 h-4" />
                <span>Local Cuisine &amp; Specialties</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {destination.about.cuisine}
              </p>
            </div>

            <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400">
                <Info className="w-4 h-4" />
                <span>Cultural Etiquette &amp; Travel Customs</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {destination.about.etiquette.map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-terracotta-500 shrink-0 mt-1.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: DEDICATED PHOTO GALLERY */}
      <section id="photo-gallery" className="scroll-mt-20 rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 sm:p-8 space-y-4 sm:space-y-5 shadow-sm">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400">
            <Camera className="w-3.5 h-3.5" />
            <span>Visual Showcase</span>
          </div>
          <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Photo Gallery of {destination.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Real photographs sourced from Wikimedia Commons &amp; Wikipedia articles around {destination.title}. Tap any photo to enlarge.
          </p>
        </div>

        {validGallery.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4">
            {validGallery.map((photo, idx) => (
              <button
                key={photo.url}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl sm:rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-100 dark:bg-slate-950 text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-terracotta-500"
              >
                <img
                  src={photo.url}
                  alt={photo.caption}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  onError={() => markImageFailed(photo.url)}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent opacity-80 group-hover:opacity-95 transition" />
                <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-3">
                  <p className="text-[11px] sm:text-xs font-medium text-white line-clamp-1 sm:line-clamp-2 leading-snug">
                    {photo.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-950 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              No public-domain geotagged photos loaded directly for {destination.title} yet. Browse verified photos on Wikimedia Commons:
            </div>
            <a
              href={`https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(destination.title + ' India')}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-terracotta-500 text-terracotta-600 dark:text-amber-300 text-xs font-semibold hover:bg-terracotta-500 hover:text-white transition"
            >
              <span>Browse Wikimedia Photos</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}
      </section>

      {/* SECTION 6: VERIFIED MUST VISIT & HIDDEN PLACES */}
      <section className="rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 sm:p-8 space-y-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
              <Compass className="w-3.5 h-3.5" />
              <span>Must Visit &amp; Hidden Attractions</span>
            </div>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Verified Sights in &amp; around {destination.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setPlaceFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                placeFilter === 'all'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-terracotta-500'
              }`}
            >
              All ({combinedPlaces.length})
            </button>
            <button
              type="button"
              onClick={() => setPlaceFilter('must')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                placeFilter === 'must'
                  ? 'bg-terracotta-500 text-white'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-terracotta-500'
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              <span>Must Visit ({mustCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setPlaceFilter('hidden')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                placeFilter === 'hidden'
                  ? 'bg-peacock-500 text-white'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-peacock-500'
              }`}
            >
              <Gem className="w-3.5 h-3.5" />
              <span>Hidden Gems ({hiddenCount})</span>
            </button>
          </div>
        </div>

        {filteredPlaces.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPlaces.map((spot) => {
              const isHidden = spot.category === 'hidden';
              const showImage = spot.imageUrl && !failedImages[spot.imageUrl];
              const originQs = fromOrigin ? `&from=${encodeURIComponent(fromOrigin)}` : '';

              return (
                <article
                  key={`${spot.slug}-${spot.name}`}
                  className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50/70 dark:bg-slate-950/80 overflow-hidden flex flex-col justify-between transition hover:border-terracotta-500/60"
                >
                  <div>
                    {showImage && (
                      <div className="relative h-40 sm:h-44 w-full overflow-hidden bg-sand-200 dark:bg-slate-900">
                        <img
                          src={spot.imageUrl as string}
                          alt={spot.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(spot.imageUrl as string)}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5 text-[11px] font-semibold">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full shadow-sm ${
                              isHidden ? 'bg-peacock-500 text-white' : 'bg-terracotta-500 text-white'
                            }`}
                          >
                            {isHidden ? <Gem className="w-3 h-3" /> : <Star className="w-3 h-3" />}
                            <span>{isHidden ? 'Hidden Gem' : 'Must Visit'}</span>
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="p-4 sm:p-5 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        {!showImage && (
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-semibold ${
                              isHidden
                                ? 'bg-peacock-500/15 text-peacock-600 dark:text-teal-300'
                                : 'bg-terracotta-500/15 text-terracotta-700 dark:text-amber-300'
                            }`}
                          >
                            {isHidden ? <Gem className="w-3 h-3" /> : <Star className="w-3 h-3" />}
                            <span>{isHidden ? 'Hidden Gem' : 'Must Visit'}</span>
                          </span>
                        )}
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {spot.distanceLabel}
                        </span>
                      </div>

                      <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                        {spot.name}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                        {spot.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 sm:px-5 pb-4 pt-2 flex flex-wrap items-center gap-2 border-t border-sand-200/70 dark:border-slate-800/80">
                    {spot.curatedRegionSlug && spot.curatedSpotSlug ? (
                      <>
                        <Link
                          to={`/places/${spot.curatedRegionSlug}/${spot.curatedSpotSlug}?tab=train${originQs}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-terracotta-500/10 text-terracotta-700 dark:text-amber-300 hover:bg-terracotta-500 hover:text-white text-xs font-semibold transition"
                        >
                          <TrainFront className="w-3.5 h-3.5" />
                          <span>Trains</span>
                        </Link>
                        <Link
                          to={`/places/${spot.curatedRegionSlug}/${spot.curatedSpotSlug}?tab=bus${originQs}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-peacock-500/10 text-peacock-600 dark:text-teal-300 hover:bg-peacock-500 hover:text-white text-xs font-semibold transition"
                        >
                          <Bus className="w-3.5 h-3.5" />
                          <span>Bus Routes</span>
                        </Link>
                        <Link
                          to={`/places/${spot.curatedRegionSlug}/${spot.curatedSpotSlug}?tab=steps${originQs}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-terracotta-500 text-xs font-semibold transition ml-auto"
                        >
                          <Route className="w-3.5 h-3.5" />
                          <span>Full Spot Guide</span>
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => scrollToHowToGo('train')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-terracotta-500/10 text-terracotta-700 dark:text-amber-300 hover:bg-terracotta-500 hover:text-white text-xs font-semibold transition cursor-pointer"
                        >
                          <TrainFront className="w-3.5 h-3.5" />
                          <span>Train ({destination.connectivity.primaryStationCode})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollToHowToGo('bus')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-peacock-500/10 text-peacock-600 dark:text-teal-300 hover:bg-peacock-500 hover:text-white text-xs font-semibold transition cursor-pointer"
                        >
                          <Bus className="w-3.5 h-3.5" />
                          <span>Bus</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollToHowToGo('studio')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-terracotta-500 text-xs font-semibold transition ml-auto cursor-pointer"
                        >
                          <Route className="w-3.5 h-3.5" />
                          <span>In Trip Chain</span>
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-6 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            No spots under &ldquo;{placeFilter}&rdquo;. Switch back to{' '}
            <button
              type="button"
              onClick={() => setPlaceFilter('all')}
              className="font-semibold text-terracotta-600 dark:text-amber-400 underline cursor-pointer"
            >
              All Places
            </button>
            .
          </div>
        )}
      </section>

      {/* SECTION 7: INTERACTIVE ORIGIN ROUTE MAP + LIVE TRAINS & STATE BUSES */}
      <section
        id="connectivity-hub"
        className="scroll-mt-20 rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 sm:p-8 space-y-6 shadow-sm"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
              <Route className="w-3.5 h-3.5" />
              <span>Origin City to Destination + Live Trains &amp; State Buses</span>
            </div>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Reaching {destination.title} From Your Home City
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Plot the highway route from your current GPS or home city and check live RailCore trains for your arrival date ({arrivalDate}).
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSuggestOpen(true)}
            className="tactile-btn inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-sand-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-terracotta-500 transition cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5 text-terracotta-500" />
            <span>Suggest Bus Timing / Hidden Place</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 flex flex-col">
            <RouteMapCard
              destinationName={destination.title}
              destinationCoords={destination.coordinates}
              initialOrigin={fromOrigin}
              nearestStationCode={destination.connectivity.primaryStationCode}
            />
          </div>

          <div className="lg:col-span-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400 px-1">
                Easy Arrival Guide ({fromOrigin || 'Your City'} &rarr; {destination.title})
              </div>
              {destination.connectivity.stepByStep.map((st, idx) => (
                <div
                  key={`${idx}-${st.title}`}
                  className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-3.5 sm:p-4 flex gap-3 items-start"
                >
                  <div className="w-7 h-7 rounded-full bg-terracotta-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    {idx + 1}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug">
                      {st.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{st.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div id="transport-tabs" className="scroll-mt-24 pt-4 border-t border-sand-200 dark:border-slate-800 space-y-5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 whitespace-nowrap text-xs sm:text-sm no-scrollbar">
            <button
              type="button"
              onClick={() => setActiveTab('train')}
              className={`tactile-btn inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-semibold transition cursor-pointer shrink-0 ${
                activeTab === 'train'
                  ? 'bg-terracotta-500 text-white shadow-sm'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-terracotta-500'
              }`}
            >
              <TrainFront className="w-4 h-4" />
              <span className="sm:hidden">Live Trains</span>
              <span className="hidden sm:inline">Live Trains, Fares &amp; Running Status</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('bus')}
              className={`tactile-btn inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-semibold transition cursor-pointer shrink-0 ${
                activeTab === 'bus'
                  ? 'bg-peacock-500 text-white shadow-sm'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-peacock-500'
              }`}
            >
              <Bus className="w-4 h-4" />
              <span className="sm:hidden">Buses</span>
              <span className="hidden sm:inline">State Bus Connectivity</span>
            </button>
          </div>

          {activeTab === 'train' && (
            <div className="space-y-5 anim-fade-up">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Primary Nearest Railhead
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-white">
                    {destination.connectivity.primaryStationName} ({destination.connectivity.primaryStationCode})
                  </div>
                  <div className="text-xs font-medium text-terracotta-600 dark:text-amber-400">
                    {destination.connectivity.distanceLabel}
                  </div>
                </div>

                <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-2">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Switch Nearby Station to Search Live Trains:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedStationCode(destination.connectivity.primaryStationCode)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        activeStation === destination.connectivity.primaryStationCode
                          ? 'border-terracotta-500 bg-terracotta-500 text-white'
                          : 'border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-terracotta-500'
                      }`}
                    >
                      {destination.connectivity.primaryStationCode} &bull; {destination.connectivity.primaryStationName}
                    </button>
                    {destination.connectivity.alternateStations.map((st) => (
                      <button
                        key={`${st.code}-${st.name}`}
                        type="button"
                        onClick={() => setSelectedStationCode(st.code)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                          activeStation === st.code
                            ? 'border-terracotta-500 bg-terracotta-500 text-white'
                            : 'border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-terracotta-500'
                        }`}
                      >
                        {st.code} &bull; {st.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <LiveTrainChecker
                key={`${destination.slug}-${activeStation}`}
                stationCodeRaw={activeStation}
                spotName={destination.title}
                defaultDate={arrivalDate}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Always verify final seat availability and platform charts on official Indian Railways portals:
                </span>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <a
                    href={OFFICIAL_RAIL_PORTALS.ntes.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-terracotta-500 text-xs font-semibold text-terracotta-600 dark:text-amber-300 hover:bg-terracotta-500 hover:text-white transition"
                  >
                    <span>Check NTES Live ({activeStation})</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={OFFICIAL_RAIL_PORTALS.irctc.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-terracotta-500 text-white text-xs font-semibold hover:bg-terracotta-600 transition"
                  >
                    <span>Book on IRCTC</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'bus' && (
            <div className="space-y-5 anim-fade-up">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-1">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Primary Bus Hub</div>
                  <div className="text-base font-bold text-slate-900 dark:text-white">
                    {destination.connectivity.busHub}
                  </div>
                </div>
                <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-1">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Official State Road Transport Operator
                  </div>
                  <div className="text-base font-bold text-peacock-600 dark:text-teal-300">
                    {destination.connectivity.busOperator}
                  </div>
                </div>
              </div>

              {dynamicBuses.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400">
                    Community &amp; Live Bus Schedules (From Supabase)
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

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Book official state transport Volvo / Deluxe / Ordinary buses directly:
                </span>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <a
                    href={destination.connectivity.busPortalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-peacock-500 text-white text-xs font-semibold hover:bg-peacock-600 transition"
                  >
                    <span>Open Official State RTC Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={OFFICIAL_RAIL_PORTALS.irctcBus.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-sand-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-peacock-500 transition"
                  >
                    <span>IRCTC Bus Portal</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* PHOTO GALLERY LIGHTBOX MODAL */}
      {lightboxIndex !== null && validGallery[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-900 border border-slate-700 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
            onTouchEnd={(e) => handleLightboxTouchEnd(e.changedTouches[0]?.clientX ?? 0)}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 text-xs text-slate-300">
              <span className="font-semibold">
                {destination.title} Gallery &bull; {lightboxIndex + 1} / {validGallery.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo lightbox"
                className="p-2 rounded-lg hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative bg-black flex items-center justify-center max-h-[65vh] sm:max-h-[75vh]">
              <img
                src={validGallery[lightboxIndex].url}
                alt={validGallery[lightboxIndex].caption}
                referrerPolicy="no-referrer"
                className="max-h-[65vh] sm:max-h-[75vh] w-auto max-w-full object-contain select-none"
              />

              {validGallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex - 1 + validGallery.length) % validGallery.length)
                    }
                    aria-label="Previous photo"
                    className="absolute left-2 sm:left-3 p-2 sm:p-2.5 rounded-full bg-slate-950/70 hover:bg-terracotta-500 text-white transition cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxIndex((lightboxIndex + 1) % validGallery.length)}
                    aria-label="Next photo"
                    className="absolute right-2 sm:right-3 p-2 sm:p-2.5 rounded-full bg-slate-950/70 hover:bg-terracotta-500 text-white transition cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="px-4 sm:px-5 py-3 text-xs sm:text-sm text-slate-200 bg-slate-900">
              {validGallery[lightboxIndex].caption}
            </div>
          </div>
        </div>
      )}

      <SuggestUpdateModal
        key={destination.slug}
        open={suggestOpen}
        onClose={() => setSuggestOpen(false)}
        regionSlug={regionForModal}
        regionName={destination.title}
        spotSlug={destination.slug}
        spotName={destination.title}
      />
    </div>
  );
}
