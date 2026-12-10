import { useMemo, useState } from 'react';
import { ArrowRight, Camera, Compass, Gem, Layers, MapPin, Search, Sparkles, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ALL_SPOTS, INDIA_REGIONS, type FlattenedSpot } from '../data/indiaPlaces';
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
  const [selectedRegionSlug, setSelectedRegionSlug] = useState<string>('hampi');
  const [browseAllMode, setBrowseAllMode] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<'all' | SpotCategory>('all');
  const [vibeFilter, setVibeFilter] = useState<'all' | TravelVibe>('all');

  const trimmedQuery = query.trim().toLowerCase();

  const activeRegion = useMemo(
    () => INDIA_REGIONS.find((r) => r.slug === selectedRegionSlug) ?? INDIA_REGIONS[0],
    [selectedRegionSlug],
  );

  const buildDestinationHref = (placeName: string) => {
    const cleanOrigin = origin.trim();
    const qs = cleanOrigin ? `?from=${encodeURIComponent(cleanOrigin)}` : '';
    return `/destination/${encodeURIComponent(placeName.trim())}${qs}`;
  };

  const handleOpenDestination = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(buildDestinationHref(query));
  };

  const searchResults = useMemo(() => {
    const applyCategoryAndVibe = (items: FlattenedSpot[]): FlattenedSpot[] =>
      items.filter(({ spot }) => {
        const catOk = categoryFilter === 'all' || spot.category === categoryFilter;
        const vibeOk = vibeFilter === 'all' || spot.vibe === vibeFilter;
        return catOk && vibeOk;
      });

    if (browseAllMode && !trimmedQuery) {
      return {
        mode: 'all' as const,
        items: applyCategoryAndVibe(ALL_SPOTS),
      };
    }

    if (!trimmedQuery) {
      return {
        mode: 'region' as const,
        items: applyCategoryAndVibe(activeRegion.places.map((spot) => ({ region: activeRegion, spot }))),
      };
    }

    const matchedRegion =
      trimmedQuery.length >= 3
        ? INDIA_REGIONS.find(
            (r) =>
              r.name.toLowerCase().includes(trimmedQuery) ||
              r.state.toLowerCase().includes(trimmedQuery) ||
              r.slug.toLowerCase() === trimmedQuery ||
              r.keywords.some((kw) => kw.includes(trimmedQuery) || trimmedQuery.includes(kw)),
          )
        : undefined;

    if (matchedRegion && !browseAllMode) {
      return {
        mode: 'matched-region' as const,
        matchedRegion,
        items: applyCategoryAndVibe(matchedRegion.places.map((spot) => ({ region: matchedRegion, spot }))),
      };
    }

    const spotMatches = ALL_SPOTS.filter(({ region, spot }) => {
      const haystack = [
        region.name,
        region.state,
        region.tagline,
        ...region.keywords,
        spot.name,
        spot.summary,
        spot.culturalNote,
        spot.vibe,
        spot.train.nearestStation,
        spot.train.stationCode,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(trimmedQuery);
    });

    return {
      mode: 'search' as const,
      items: applyCategoryAndVibe(spotMatches),
    };
  }, [activeRegion, browseAllMode, categoryFilter, trimmedQuery, vibeFilter]);

  const displayedRegion =
    searchResults.mode === 'matched-region'
      ? searchResults.matchedRegion
      : searchResults.mode === 'region'
        ? activeRegion
        : null;

  const handleRegionSelect = (slug: string) => {
    setBrowseAllMode(false);
    setQuery('');
    setSelectedRegionSlug(slug);
  };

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
              Enter Any Place in India
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Type any destination (like Jaipur, Manali, Tawang, Munnar, Hampi) and press{' '}
              <strong className="text-slate-800 dark:text-slate-100">Open Full Page</strong> for cultural hero visuals, local cuisine, photo gallery &amp; live rail/bus connectivity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setQuery('');
              setBrowseAllMode((prev) => !prev);
            }}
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

        {/* Inputs */}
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

          <div className="lg:col-span-8">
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
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setBrowseAllMode(false);
                  }}
                  placeholder="Try: Jaipur, Manali, Hampi, Munnar, Varanasi, Coorg..."
                  className="w-full pl-10 pr-16 py-2.5 text-sm rounded-xl border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 hover:text-terracotta-500 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={!query.trim()}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold shadow-sm transition cursor-pointer shrink-0 w-full sm:w-auto"
              >
                <span>Open Full Page</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>

        {/* 8 Region Quick-Pick Pills */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Explore Verified Indian Regions ({INDIA_REGIONS.length} regions across India):
          </div>
          <div className="flex overflow-x-auto pb-1.5 -mx-1 px-1 sm:mx-0 sm:px-0 sm:pb-0 sm:flex-wrap gap-2 no-scrollbar">
            {INDIA_REGIONS.map((region) => {
              const isSelected = !browseAllMode && !trimmedQuery && region.slug === selectedRegionSlug;
              const isMatched =
                searchResults.mode === 'matched-region' && searchResults.matchedRegion.slug === region.slug;
              const active = isSelected || isMatched;
              return (
                <button
                  key={region.slug}
                  type="button"
                  onClick={() => handleRegionSelect(region.slug)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer shrink-0 ${
                    active
                      ? 'border-terracotta-500 bg-terracotta-500 text-white shadow-sm'
                      : 'border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-terracotta-500'
                  }`}
                >
                  {region.name} &bull; {region.state}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category + Vibe Filters */}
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

      {/* Live Search Banner when query matches */}
      {trimmedQuery.length >= 2 && searchResults.items.length > 0 && (
        <div className="rounded-2xl border border-peacock-500/30 bg-peacock-500/5 dark:bg-teal-950/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
            Want a dedicated cultural guide, photo gallery, and live rail lookup specifically for{' '}
            <strong className="text-slate-900 dark:text-white">&ldquo;{query.trim()}&rdquo;</strong>?
          </div>
          <Link
            to={buildDestinationHref(query)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-peacock-500 hover:bg-peacock-600 text-white text-xs font-semibold transition shrink-0"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Open Dynamic Page for {query.trim()}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Regional Tradition Banner */}
      {displayedRegion && (
        <div
          className={`rounded-2xl border border-sand-200 dark:border-slate-800 bg-gradient-to-r ${displayedRegion.accentGradient} p-4 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4`}
        >
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-terracotta-500" />
              <span>
                {displayedRegion.zone} India &bull; {displayedRegion.state}
              </span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
              {displayedRegion.name} &mdash; {displayedRegion.tagline}
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{displayedRegion.description}</p>
            <p className="text-xs text-slate-600 dark:text-slate-300 pt-1">
              <strong>Roots &amp; Diversity:</strong> {displayedRegion.traditionHighlight}
            </p>
          </div>
          <div className="shrink-0 flex flex-col items-stretch sm:items-end gap-2">
            <Link
              to={buildDestinationHref(displayedRegion.name)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-terracotta-600 dark:hover:bg-amber-300 text-xs font-bold shadow-sm transition"
            >
              <Camera className="w-4 h-4" />
              <span>Open Culture &amp; Photo Gallery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <div className="text-[11px] text-slate-600 dark:text-slate-300 text-center sm:text-right">
              {searchResults.items.length} curated {searchResults.items.length === 1 ? 'spot' : 'spots'} listed below
            </div>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {searchResults.items.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {searchResults.items.map(({ region, spot }, index) => (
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
      ) : (
        <div className="rounded-2xl sm:rounded-3xl border border-dashed border-terracotta-500/40 bg-gradient-to-br from-amber-50/60 via-white to-teal-50/40 dark:from-slate-900 dark:via-slate-950 dark:to-indigoNight-900 p-6 sm:p-8 text-center space-y-4">
          <Compass className="w-9 h-9 text-terracotta-500 mx-auto" />
          <div className="space-y-1.5">
            <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              {query.trim()
                ? `Discover "${query.trim()}" with Live Cultural Data & Photos`
                : 'No curated spots matched these filters'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
              {query.trim()
                ? `Nomad can fetch cultural heritage, local cuisine, photo gallery, nearby attractions, and real Indian Railways connectivity for "${query.trim()}" in a dedicated destination page.`
                : 'Reset the filters or search for any city, town, hill station, or monument in India above.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {query.trim() && (
              <Link
                to={buildDestinationHref(query)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-xs sm:text-sm font-semibold shadow-sm transition"
              >
                <Camera className="w-4 h-4" />
                <span>Open {query.trim()} Cultural Page &amp; Gallery</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCategoryFilter('all');
                setVibeFilter('all');
                setBrowseAllMode(false);
              }}
              className="px-4 py-2.5 rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:border-terracotta-500 transition cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
