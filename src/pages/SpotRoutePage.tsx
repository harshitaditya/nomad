import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Gem,
  Info,
  MapPin,
  PlusCircle,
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
import { SuggestUpdateModal } from '../components/SuggestUpdateModal';
import { OFFICIAL_RAIL_PORTALS, findRegionAndSpot } from '../data/indiaPlaces';

type RouteTab = 'train' | 'bus';

interface DynamicBusSchedule {
  id: number;
  operator: string;
  service_type: string;
  route: string;
  frequency: string;
  approx_fare?: string | null;
  updated_at: string;
}

interface DynamicVisualPayload {
  heroImage: string | null;
  coordinates: { lat: number; lon: number } | null;
  gallery: Array<{ url: string; caption: string }>;
  about: {
    overview: string[];
    heritageAndCraft: string;
    cuisine: string;
    etiquette: string[];
  };
  quickFacts: {
    cultureHighlight: string;
  };
}

export function SpotRoutePage() {
  const { regionSlug, spotSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [topSearch, setTopSearch] = useState('');
  const [dynamicBuses, setDynamicBuses] = useState<DynamicBusSchedule[]>([]);
  const [visualData, setVisualData] = useState<DynamicVisualPayload | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [suggestOpen, setSuggestOpen] = useState(false);

  const rawTab = searchParams.get('tab');
  const activeTab: RouteTab = rawTab === 'bus' ? 'bus' : 'train';
  const origin = searchParams.get('from') || '';

  const result = findRegionAndSpot(regionSlug, spotSlug);

  useEffect(() => {
    setHeroImgFailed(false);
    setFailedImages({});
    setLightboxIndex(null);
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

  useEffect(() => {
    if (!result) return;
    let active = true;
    setVisualData(null);

    const spotQuery = result.spot.name;
    const regionQuery = result.region.name;

    fetch(`/api/destination?q=${encodeURIComponent(spotQuery)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then(async (json) => {
        if (!active) return;
        const dest = json?.destination;
        if (dest && (dest.heroImage || (Array.isArray(dest.gallery) && dest.gallery.length > 0))) {
          setVisualData({
            heroImage: dest.heroImage || null,
            coordinates: dest.coordinates || null,
            gallery: Array.isArray(dest.gallery) ? dest.gallery : [],
            about: dest.about,
            quickFacts: dest.quickFacts,
          });
          return;
        }
        const regRes = await fetch(`/api/destination?q=${encodeURIComponent(regionQuery)}`);
        const regJson = regRes.ok ? await regRes.json() : null;
        if (active && regJson?.destination) {
          setVisualData({
            heroImage: regJson.destination.heroImage || null,
            coordinates: regJson.destination.coordinates || null,
            gallery: Array.isArray(regJson.destination.gallery) ? regJson.destination.gallery : [],
            about: regJson.destination.about,
            quickFacts: regJson.destination.quickFacts,
          });
        }
      })
      .catch(() => {
        if (active) setVisualData(null);
      });

    return () => {
      active = false;
    };
  }, [result?.region.name, result?.spot.name]);

  const validGallery = (visualData?.gallery || []).filter((g) => g.url && !failedImages[g.url]);

  useEffect(() => {
    if (lightboxIndex === null || validGallery.length === 0) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      else if (e.key === 'ArrowRight') setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % validGallery.length));
      else if (e.key === 'ArrowLeft')
        setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + validGallery.length) % validGallery.length));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, validGallery.length]);

  if (!result) {
    return (
      <div className="rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-6 sm:p-8 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Place not found</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          We couldn&rsquo;t find that destination route. Head back to explore places across India.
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
  const fromParam = origin ? `&from=${encodeURIComponent(origin)}` : '';

  const setTab = (tab: RouteTab) => {
    const next = new URLSearchParams(searchParams);
    next.set('tab', tab);
    setSearchParams(next, { replace: true });
  };

  const scrollToHowToGo = (target: 'map' | RouteTab) => {
    if (target === 'train' || target === 'bus') {
      setTab(target);
      document.getElementById('transport-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      document.getElementById('connectivity-hub')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleTopSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = topSearch.trim();
    if (!cleaned) return;
    navigate(`/destination/${encodeURIComponent(cleaned)}`);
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

  return (
    <div className="space-y-6 sm:space-y-8 anim-fade-up">
      {/* Top Action & Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-indigoNight-900 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-terracotta-500 transition"
          >
            <ArrowLeft className="w-4 h-4 text-terracotta-500" />
            <span>Back to Nomad</span>
          </Link>
          <Link
            to={`/destination/${encodeURIComponent(region.name)}`}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-indigoNight-900 text-xs font-semibold text-peacock-600 dark:text-teal-300 hover:border-peacock-500 transition"
          >
            <span>Explore Full {region.name} Guide</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <form onSubmit={handleTopSearchSubmit} className="flex items-center gap-2 w-full sm:w-auto sm:min-w-[300px]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={topSearch}
              onChange={(e) => setTopSearch(e.target.value)}
              placeholder="Search any place in India..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-indigoNight-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-terracotta-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs sm:text-sm font-semibold transition cursor-pointer shrink-0"
          >
            Go
          </button>
        </form>
      </div>

      {/* SECTION 1: FULL-BLEED CULTURAL HERO BANNER */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 min-h-[300px] sm:min-h-[380px] lg:min-h-[420px] flex flex-col justify-between shadow-md bg-gradient-to-br from-slate-900 via-terracotta-700 to-indigoNight-950">
        {visualData?.heroImage && !heroImgFailed && (
          <img
            src={visualData.heroImage}
            alt={`${spot.name}, ${region.state}`}
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/50 to-slate-950/30" />

        <div className="relative z-10 p-4 sm:p-7 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/65 backdrop-blur-md border border-white/20 font-semibold text-amber-200">
              <MapPin className="w-3.5 h-3.5 text-terracotta-400 shrink-0" />
              <span>
                {region.name}, {region.state} &bull; {region.zone} India
              </span>
            </span>
            <span
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full font-semibold ${
                isHidden ? 'bg-peacock-500 text-white' : 'bg-terracotta-500 text-white'
              }`}
            >
              {isHidden ? <Gem className="w-3.5 h-3.5" /> : <Star className="w-3.5 h-3.5" />}
              <span>{isHidden ? 'Hidden Gem' : 'Must Visit'}</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-slate-950/65 backdrop-blur-md border border-white/20 text-white font-medium">
              {spot.vibe}
            </span>
          </div>
        </div>

        <div className="relative z-10 p-4 sm:p-8 space-y-3.5 sm:space-y-4">
          <div className="max-w-3xl space-y-2">
            <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white drop-shadow-sm">
              {spot.name}
            </h1>
            <p className="text-xs sm:text-base text-slate-100/95 leading-relaxed max-w-2xl">{spot.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => scrollToHowToGo('map')}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              <Route className="w-4 h-4" />
              <span>How to Go &amp; Live Map</span>
            </button>
            <button
              type="button"
              onClick={() => scrollToHowToGo('train')}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-peacock-500 hover:bg-peacock-600 text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              <TrainFront className="w-4 h-4" />
              <span>Trains ({spot.train.stationCode})</span>
            </button>
            {validGallery.length > 0 && (
              <a
                href="#photo-gallery"
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white text-xs sm:text-sm font-semibold transition"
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
            {visualData?.quickFacts?.cultureHighlight || region.traditionHighlight}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">Regional tradition of {region.state}</div>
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
              {spot.train.stationCode}
            </span>
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
            {spot.train.nearestStation}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">{spot.distanceFromHub}</div>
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
          <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{spot.bus.nearestStand}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400">{spot.bus.officialPortalName}</div>
        </button>

        <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 space-y-1.5 shadow-sm">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400">
            <Calendar className="w-3.5 h-3.5" />
            <span>Best Time to Visit</span>
          </div>
          <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{spot.bestTime}</div>
          <div className="text-xs text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>Spend: {spot.idealTime}</span>
          </div>
        </div>
      </section>

      {/* SECTION 3: 2-COLUMN ABOUT, CULTURAL IDENTITY, CUISINE & ETIQUETTE */}
      <section className="rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7">
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
                History, Diversity &amp; Local Story
              </div>
              <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                About &amp; Culture of {spot.name}
              </h2>
            </div>

            <div className="space-y-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
              <p>{spot.summary}</p>
              <p>{region.description}</p>
            </div>

            <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Why it reflects India&rsquo;s diversity &amp; tradition</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{spot.culturalNote}</p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-terracotta-500/25 bg-gradient-to-br from-amber-50/80 to-sand-50 dark:from-slate-950 dark:to-slate-900 p-4 sm:p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
                <Utensils className="w-4 h-4" />
                <span>Local Cuisine &amp; Specialties ({region.state})</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {visualData?.about?.cuisine || region.traditionHighlight}
              </p>
            </div>

            <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400">
                <Info className="w-4 h-4" />
                <span>Cultural Etiquette &amp; Travel Customs</span>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {(visualData?.about?.etiquette?.length
                  ? visualData.about.etiquette
                  : [
                      'Carry drinking water and cash for village routes or local handicrafts.',
                      'Respect local heritage rules, photography signs, and quiet prayer spaces.',
                      spot.bus.localTip,
                    ]
                ).map((rule, idx) => (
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

      {/* SECTION 4: PHOTO GALLERY WITH LIGHTBOX */}
      {validGallery.length > 0 && (
        <section
          id="photo-gallery"
          className="scroll-mt-20 rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 sm:p-8 space-y-4 sm:space-y-5 shadow-sm"
        >
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400">
              <Camera className="w-3.5 h-3.5" />
              <span>Visual Showcase</span>
            </div>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Photo Gallery of {spot.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Real photographs from Wikimedia Commons &amp; Wikipedia. Tap any photo to enlarge.
            </p>
          </div>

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
        </section>
      )}

      {/* SECTION 5: HOW TO REACH + INTERACTIVE CURRENT LOCATION MAP + CONNECTIVITY */}
      <section
        id="connectivity-hub"
        className="scroll-mt-20 rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 sm:p-8 space-y-6 shadow-sm"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
              <Route className="w-3.5 h-3.5" />
              <span>Easy Step-by-Step Guide &amp; Route Map</span>
            </div>
            <h2 className="font-display text-xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              How to Reach {spot.name}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Plot a live route from your current location and read simple step-by-step directions below.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSuggestOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-sand-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-terracotta-500 transition cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5 text-terracotta-500" />
            <span>Suggest Bus Timing / Hidden Place</span>
          </button>
        </div>

        {/* Always-Visible Side-by-Side Live Route Map + Easy Step-by-Step Instructions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-6 flex flex-col">
            <RouteMapCard
              destinationName={`${spot.name}, ${region.state}`}
              destinationCoords={visualData?.coordinates || null}
              initialOrigin={origin}
              nearestStationCode={spot.train.stationCode}
            />
          </div>

          <div className="lg:col-span-6 space-y-3 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400 px-1">
                Easy Step-by-Step Guide ({origin || 'Your City'} &rarr; {spot.name})
              </div>
              {spot.steps.map((st, idx) => (
                <div
                  key={st.title}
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

            <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-3.5 flex items-start gap-2.5 text-xs">
              <Info className="w-4 h-4 text-terracotta-500 shrink-0 mt-0.5" />
              <span className="text-slate-700 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">Local Tip:</strong> {spot.bus.localTip}
              </span>
            </div>
          </div>
        </div>

        {/* Train & Bus Transport Tabs */}
        <div id="transport-tabs" className="scroll-mt-24 pt-4 border-t border-sand-200 dark:border-slate-800 space-y-5">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 whitespace-nowrap text-xs sm:text-sm no-scrollbar">
            <button
              type="button"
              onClick={() => setTab('train')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-semibold transition cursor-pointer shrink-0 ${
                activeTab === 'train'
                  ? 'bg-terracotta-500 text-white shadow-sm'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-terracotta-500'
              }`}
            >
              <TrainFront className="w-4 h-4" />
              <span className="sm:hidden">Trains</span>
              <span className="hidden sm:inline">Train Connectivity &amp; Live Status</span>
            </button>

            <button
              type="button"
              onClick={() => setTab('bus')}
              className={`inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl font-semibold transition cursor-pointer shrink-0 ${
                activeTab === 'bus'
                  ? 'bg-peacock-500 text-white shadow-sm'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-peacock-500'
              }`}
            >
              <Bus className="w-4 h-4" />
              <span className="sm:hidden">Buses</span>
              <span className="hidden sm:inline">Bus Connectivity</span>
            </button>
          </div>

          {activeTab === 'train' && (
            <div className="space-y-5 sm:space-y-6 anim-fade-up">
              <LiveTrainChecker
                key={`${region.slug}-${spot.slug}`}
                stationCodeRaw={spot.train.stationCode}
                spotName={spot.name}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-1">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Primary Nearest Railway Station
                  </div>
                  <div className="text-base font-bold text-slate-900 dark:text-white">
                    {spot.train.nearestStation} ({spot.train.stationCode})
                  </div>
                  <div className="text-xs text-terracotta-600 dark:text-amber-400 font-medium">{spot.distanceFromHub}</div>
                </div>

                <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-4 space-y-1">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Alternative / Nearby Major Junction
                  </div>
                  <div className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                    {spot.train.alternateHub}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <h2 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Verified Baseline Connecting Trains
                </h2>

                <div className="grid grid-cols-1 gap-2.5 md:hidden">
                  {spot.train.trains.map((t) => (
                    <div
                      key={`${t.number}-${t.name}-mob`}
                      className="rounded-xl border border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-slate-950 p-3.5 space-y-1.5 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900 dark:text-white">
                          {t.number} &bull; {t.name}
                        </span>
                        <span className="font-semibold text-terracotta-600 dark:text-amber-400 shrink-0">
                          {t.duration}
                        </span>
                      </div>
                      <div className="text-slate-700 dark:text-slate-300">{t.route}</div>
                      <div className="font-medium text-peacock-600 dark:text-teal-400">{t.frequency}</div>
                    </div>
                  ))}
                </div>

                <div className="hidden md:block overflow-x-auto rounded-2xl border border-sand-200 dark:border-slate-800">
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
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <a
                    href={OFFICIAL_RAIL_PORTALS.ntes.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-terracotta-500 text-xs font-semibold text-terracotta-600 dark:text-amber-300 hover:bg-terracotta-500 hover:text-white transition"
                  >
                    <span>Check Live Trains on NTES ({spot.train.stationCode})</span>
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

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Verify state bus schedules or book directly on official portals:
                </span>
                <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                  <a
                    href={spot.bus.officialPortalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-peacock-500 text-white text-xs font-semibold hover:bg-peacock-600 transition"
                  >
                    <span>Open {spot.bus.officialPortalName}</span>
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

      {/* SECTION 6: OTHER PLACES TO VISIT AROUND THIS REGION */}
      {otherPlaces.length > 0 && (
        <section className="rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-indigoNight-900 p-4 sm:p-8 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
                Must Visit &amp; Hidden Attractions
              </div>
              <h2 className="font-display text-lg sm:text-2xl font-bold text-slate-900 dark:text-white">
                Other places to visit around {region.name}
              </h2>
            </div>
            <Link
              to={`/destination/${encodeURIComponent(region.name)}`}
              className="text-xs font-semibold text-terracotta-600 dark:text-amber-400 hover:underline"
            >
              Open Full {region.name} Guide &rarr;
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
                {spot.name} Gallery &bull; {lightboxIndex + 1} / {validGallery.length}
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
                    onClick={() => setLightboxIndex((lightboxIndex - 1 + validGallery.length) % validGallery.length)}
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
        key={`${region.slug}-${spot.slug}`}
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
