import { useMemo, useState } from 'react';
import { ArrowRight, Compass, Gem, Layers, MapPin, Search, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ALL_SPOTS, INDIA_REGIONS } from '../data/indiaPlaces';
import { POPULAR_INDIA_DESTINATIONS } from '../data/popularIndiaDestinations';
import type { SpotCategory, TravelVibe } from '../types/travel';
import { PlaceCard } from './PlaceCard';

const VIBES: Array<'all' | TravelVibe> = [
  'all',
  'Heritage & Craft',
  'Mountains & Canyons',
  'Nature & Water',
  'Spiritual & Cultural',
];

export function PlaceExplorer() {
  const navigate = useNavigate();
  const [origin, setOrigin] = useState('New Delhi');
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [browseAllMode, setBrowseAllMode] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | SpotCategory>('all');
  const [vibeFilter, setVibeFilter] = useState<'all' | TravelVibe>('all');

  const trimmedQuery = query.trim();
  const lowerQuery = trimmedQuery.toLowerCase();

  const buildDestinationHref = (placeName: string) => {
    const cleanOrigin = origin.trim();
    const qs = cleanOrigin ? `?from=${encodeURIComponent(cleanOrigin)}` : '';
    return `/destination/${encodeURIComponent(placeName.trim())}${qs}`;
  };

  const openPlaceOnNewPage = (placeName: string) => {
    const clean = placeName.trim();
    if (!clean) return;
    setShowDropdown(false);
    navigate(buildDestinationHref(clean));
  };

  const handleOpenDestination = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedQuery) return;
    openPlaceOnNewPage(trimmedQuery);
  };

  // Interactive dropdown matches across pan-India destinations (opens directly on another page)
  const dropdownMatches = useMemo(() => {
    if (!lowerQuery) return [];
    return POPULAR_INDIA_DESTINATIONS.filter(
      (item) =>
        item.name.toLowerCase().includes(lowerQuery) || item.state.toLowerCase().includes(lowerQuery),
    ).slice(0, 7);
  }, [lowerQuery]);

  // Curated showcase list below on the homepage (every card also opens its dedicated page)
  const showcaseSpots = useMemo(() => {
    const baseList =
      browseAllMode || categoryFilter !== 'all' || vibeFilter !== 'all'
        ? ALL_SPOTS
        : INDIA_REGIONS.map((region) => ({ region, spot: region.places[0] }));

    return baseList.filter(({ spot }) => {
      const catOk = categoryFilter === 'all' || spot.category === categoryFilter;
      const vibeOk = vibeFilter === 'all' || spot.vibe === vibeFilter;
      return catOk && vibeOk;
    });
  }, [browseAllMode, categoryFilter, vibeFilter]);

  return (
    <section id="explore-india" className="scroll-mt-20 space-y-5 sm:space-y-6">
      {/* Search Card */}
      <div className="rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-white/95 dark:bg-indigoNight-900/95 p-4 sm:p-8 space-y-5 sm:space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400">
              <Search className="w-3.5 h-3.5" />
              <span>Interactive India Explorer</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Choose Any Place in India
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Search or click any destination pill below&mdash;it immediately opens on a dedicated page with its cultural hero banner, cuisine &amp; etiquette, photo gallery, nearby attractions, and live trains/buses.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setBrowseAllMode((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer shrink-0 self-start ${
              browseAllMode
                ? 'border-terracotta-500 bg-terracotta-500 text-white'
                : 'border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-terracotta-500'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>
              {browseAllMode ? `Showing All ${ALL_SPOTS.length} Places` : `Browse All ${ALL_SPOTS.length} Places`}
            </span>
          </button>
        </div>

        {/* Inputs with Click-to-Open Dropdown */}
        <form onSubmit={handleOpenDestination} className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-4">
            <label htmlFor="originCity" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              Starting From (Optional)
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="originCity"
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g. New Delhi, Mumbai, Bengaluru"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
              />
            </div>
          </div>

          <div className="lg:col-span-8 relative">
            <label htmlFor="placeSearch" className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
              Enter Any Indian Place, City, Hill Town, or Attraction
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="placeSearch"
                  type="text"
                  value={query}
                  onFocus={() => setShowDropdown(true)}
                  onBlur={() => setTimeout(() => setShowDropdown(false), 160)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setShowDropdown(true);
                  }}
                  placeholder="Try: Jaipur, Manali, Hampi, Munnar, Varanasi, Goa, Ooty..."
                  className="w-full pl-10 pr-16 py-2.5 text-sm rounded-xl border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      setShowDropdown(false);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-terracotta-500 cursor-pointer"
                  >
                    Clear
                  </button>
                )}

                {showDropdown && lowerQuery.length >= 1 && (
                  <div className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-2xl border border-sand-200 dark:border-slate-700 bg-white dark:bg-slate-950 shadow-xl overflow-hidden max-h-64 overflow-y-auto">
                    {dropdownMatches.map((item) => (
                      <button
                        key={`${item.name}-${item.state}`}
                        type="button"
                        onMouseDown={() => openPlaceOnNewPage(item.name)}
                        className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-2 hover:bg-sand-100 dark:hover:bg-slate-900 transition cursor-pointer text-xs sm:text-sm border-b border-sand-100 dark:border-slate-900 last:border-b-0"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <MapPin className="w-3.5 h-3.5 text-terracotta-500 shrink-0" />
                          <span className="font-semibold text-slate-900 dark:text-white truncate">{item.name}</span>
                          <span className="text-slate-500 dark:text-slate-400 truncate">&bull; {item.state}</span>
                        </div>
                        <span className="text-[11px] font-semibold text-terracotta-600 dark:text-amber-400 shrink-0 inline-flex items-center gap-1">
                          <span>Open Page</span>
                          <ArrowRight className="w-3 h-3" />
                        </span>
                      </button>
                    ))}
                    <button
                      type="button"
                      onMouseDown={() => openPlaceOnNewPage(trimmedQuery)}
                      className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-2 bg-amber-50/70 dark:bg-slate-900 hover:bg-amber-100/80 dark:hover:bg-slate-800 transition cursor-pointer text-xs sm:text-sm font-semibold text-terracotta-700 dark:text-amber-300"
                    >
                      <span>Open dedicated page for &ldquo;{trimmedQuery}&rdquo;</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={!trimmedQuery}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer shrink-0 w-full sm:w-auto"
              >
                <span>Open Full Page</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>

        {/* Direct-Link Indian Regions Pills (Every click opens its dedicated page!) */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Choose a Verified Indian Region (Opens dedicated destination page):
          </div>
          <div className="flex overflow-x-auto pb-1.5 -mx-1 px-1 sm:mx-0 sm:px-0 sm:pb-0 sm:flex-wrap gap-2 no-scrollbar">
            {INDIA_REGIONS.map((region) => (
              <Link
                key={region.slug}
                to={buildDestinationHref(region.name)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-terracotta-500 hover:bg-terracotta-500 hover:text-white dark:hover:bg-terracotta-500 transition shrink-0"
              >
                <span>
                  {region.name} &bull; {region.state}
                </span>
                <ArrowRight className="w-3 h-3 opacity-70" />
              </Link>
            ))}
          </div>
        </div>

        {/* Category + Vibe Filters for Curated Spotlights */}
        <div className="pt-3 border-t border-sand-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                categoryFilter === 'all'
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-terracotta-500'
              }`}
            >
              All Places
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('must')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                categoryFilter === 'must'
                  ? 'bg-terracotta-500 text-white'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-terracotta-500'
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              <span>Must Visit</span>
            </button>
            <button
              type="button"
              onClick={() => setCategoryFilter('hidden')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-semibold transition cursor-pointer ${
                categoryFilter === 'hidden'
                  ? 'bg-peacock-500 text-white'
                  : 'border border-sand-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-peacock-500'
              }`}
            >
              <Gem className="w-3.5 h-3.5" />
              <span>Hidden Places</span>
            </button>
          </div>

          <div className="flex overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap items-center gap-1.5 text-xs no-scrollbar">
            {VIBES.map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVibeFilter(v)}
                className={`px-2.5 py-1 rounded-full border transition cursor-pointer shrink-0 ${
                  vibeFilter === v
                    ? 'border-terracotta-500 bg-terracotta-500/10 text-terracotta-700 dark:text-amber-300 font-semibold'
                    : 'border-sand-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:border-sand-300'
                }`}
              >
                {v === 'all' ? 'All Vibes' : v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Curated Showcase Grid (Every card opens its own dedicated page) */}
      {showcaseSpots.length > 0 ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
            <span>
              {browseAllMode || categoryFilter !== 'all' || vibeFilter !== 'all'
                ? `Showing ${showcaseSpots.length} curated places (click any card to open its dedicated page)`
                : `Featured across ${INDIA_REGIONS.length} regions of India (click any place to open its full page)`}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {showcaseSpots.map(({ region, spot }, index) => (
              <PlaceCard
                key={`${region.slug}-${spot.slug}`}
                regionSlug={region.slug}
                regionLabel={`${region.name}, ${region.state}`}
                spot={spot}
                origin={origin}
                index={index}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/60 p-8 text-center space-y-3">
          <Compass className="w-8 h-8 text-terracotta-500 mx-auto" />
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            No curated spot matched this filter combination.
          </div>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter('all');
              setVibeFilter('all');
              setBrowseAllMode(false);
            }}
            className="px-4 py-2 rounded-xl bg-terracotta-500 text-white text-xs font-semibold hover:bg-terracotta-600 transition cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </section>
  );
}
