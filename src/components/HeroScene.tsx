import { useState } from 'react';
import { ArrowDown, ArrowRight, Compass, MapPin, Search, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { POPULAR_INDIA_DESTINATIONS } from '../data/popularIndiaDestinations';

interface HeroSceneProps {
  onExploreClick: () => void;
  onWhyClick: () => void;
}

const CULTURAL_RIBBON = [
  'Vijayanagara Stone Chariots',
  'Khasi Living Root Bridges',
  'Spiti Himalayan Gompas',
  'Banarasi Silk & Ganga Ghats',
  'White Rann & Harappan Ruins',
  'Chandela Sandstone Temples',
  'Raghurajpur Pattachitra Craft',
  'Chilika Dolphin Lagoons',
];

const QUICK_DESTINATIONS = [
  'Jaipur',
  'Hampi',
  'Varanasi',
  'Manali',
  'Munnar',
  'Udaipur',
  'Rishikesh',
  'Darjeeling',
  'Puri',
];

export function HeroScene({ onExploreClick, onWhyClick }: HeroSceneProps) {
  const [placeInput, setPlaceInput] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  const cleanedInput = placeInput.trim();
  const matchingSuggestions =
    cleanedInput.length >= 1
      ? POPULAR_INDIA_DESTINATIONS.filter(
          (item) =>
            item.name.toLowerCase().includes(cleanedInput.toLowerCase()) ||
            item.state.toLowerCase().includes(cleanedInput.toLowerCase()),
        ).slice(0, 6)
      : [];

  const goToPlacePage = (placeName: string) => {
    const clean = placeName.trim();
    if (!clean) {
      onExploreClick();
      return;
    }
    setShowDropdown(false);
    navigate(`/destination/${encodeURIComponent(clean)}`);
  };

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    goToPlacePage(placeInput);
  };

  return (
    <section className="relative rounded-2xl sm:rounded-3xl border border-sand-200 dark:border-slate-800 bg-gradient-to-br from-amber-50/90 via-sand-50 to-teal-50/70 dark:from-indigoNight-900 dark:via-slate-900 dark:to-teal-950/40 shadow-sm">
      {/* Contained Ambient Glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl sm:rounded-3xl">
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-terracotta-500/15 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-peacock-500/15 blur-3xl" />
      </div>

      <div className="relative p-4 sm:p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        {/* Left Copy & Direct Place Launcher */}
        <div className="lg:col-span-7 space-y-4 sm:space-y-5 anim-fade-up">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-terracotta-500/30 bg-white/80 dark:bg-slate-900/75 text-[11px] sm:text-xs font-semibold text-terracotta-700 dark:text-amber-300 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>Rooted in India&rsquo;s Diversity &bull; Built for Today&rsquo;s Traveler</span>
          </div>

          <h1 className="font-display text-[1.7rem] leading-[1.15] sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
            Explore India&rsquo;s{' '}
            <span className="text-terracotta-600 dark:text-amber-400">Living Culture</span>,{' '}
            <span className="text-peacock-600 dark:text-teal-400">Real Galleries</span> &amp; Verified Rail/Bus Routes.
          </h1>

          <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl">
            Type or choose any city, hill station, heritage town, or hidden village in India.{' '}
            <strong className="text-slate-900 dark:text-white">Nomad</strong> opens it on a dedicated destination page with a cultural hero story, real photos, local cuisine &amp; traditions, nearby gems, and live railway &amp; state bus connectivity.
          </p>

          {/* Direct Destination Search Form with Interactive Page-Opening Dropdown */}
          <form onSubmit={handleHeroSearch} className="space-y-2.5 max-w-xl">
            <div className="relative">
              <div className="flex flex-col sm:flex-row gap-2 p-1.5 rounded-2xl border border-sand-300 dark:border-slate-700 bg-white/95 dark:bg-slate-950/90 shadow-sm">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-terracotta-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={placeInput}
                    onFocus={() => setShowDropdown(true)}
                    onBlur={() => setTimeout(() => setShowDropdown(false), 160)}
                    onChange={(e) => {
                      setPlaceInput(e.target.value);
                      setShowDropdown(true);
                    }}
                    placeholder="Enter any place (Jaipur, Manali, Munnar, Leh)..."
                    aria-label="Enter any place in India"
                    className="w-full pl-10 pr-3 py-2.5 text-sm bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-sm font-semibold shadow-sm transition cursor-pointer shrink-0 w-full sm:w-auto"
                >
                  <span>Open Destination</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {showDropdown && cleanedInput.length >= 1 && (
                <div className="absolute left-0 right-0 top-full mt-1.5 z-30 rounded-2xl border border-sand-200 dark:border-slate-700 bg-white dark:bg-slate-950 shadow-xl overflow-hidden max-h-64 overflow-y-auto">
                  {matchingSuggestions.map((item) => (
                    <button
                      key={`${item.name}-${item.state}`}
                      type="button"
                      onMouseDown={() => goToPlacePage(item.name)}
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
                    onMouseDown={() => goToPlacePage(cleanedInput)}
                    className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-2 bg-amber-50/70 dark:bg-slate-900 hover:bg-amber-100/80 dark:hover:bg-slate-800 transition cursor-pointer text-xs sm:text-sm font-semibold text-terracotta-700 dark:text-amber-300"
                  >
                    <span>Search &amp; open &ldquo;{cleanedInput}&rdquo; on dedicated page</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 no-scrollbar">
              <span className="text-slate-500 dark:text-slate-400 font-medium mr-1 shrink-0">Try:</span>
              {QUICK_DESTINATIONS.map((place) => (
                <Link
                  key={place}
                  to={`/destination/${encodeURIComponent(place)}`}
                  className="px-3 py-1 rounded-full border border-sand-300 dark:border-slate-700 bg-white/75 dark:bg-slate-900/75 text-slate-700 dark:text-slate-200 hover:border-terracotta-500 hover:text-terracotta-600 dark:hover:text-amber-300 font-medium transition shrink-0"
                >
                  {place}
                </Link>
              ))}
            </div>
          </form>

          <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            <button
              type="button"
              onClick={onExploreClick}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-sand-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200 hover:border-terracotta-500 text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              <span>Browse Curated Regions</span>
              <ArrowDown className="w-4 h-4 text-terracotta-500" />
            </button>
            <button
              type="button"
              onClick={onWhyClick}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-sand-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200 hover:border-terracotta-500 text-xs sm:text-sm font-semibold transition cursor-pointer"
            >
              <Compass className="w-4 h-4 text-terracotta-500" />
              <span>Why We Built Nomad</span>
            </button>
          </div>
        </div>

        {/* Right Animated Travel Scene */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-white/85 dark:bg-slate-950/75 p-3.5 sm:p-5 space-y-3.5 sm:space-y-4 shadow-sm backdrop-blur">
            <svg viewBox="0 0 400 220" className="w-full h-auto rounded-xl" aria-label="Animated Indian landscape and rail journey">
              <defs>
                <linearGradient id="nomadSky" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d95d24" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="#0f766e" stopOpacity="0.06" />
                </linearGradient>
              </defs>
              <rect width="400" height="220" rx="14" fill="url(#nomadSky)" />

              {/* Rising Sun */}
              <g className="anim-float">
                <circle cx="320" cy="48" r="21" fill="#f59e0b" opacity="0.85" />
                <circle cx="320" cy="48" r="34" fill="#f59e0b" opacity="0.18" />
              </g>

              {/* Drifting Clouds */}
              <g className="anim-drift" opacity="0.65">
                <rect x="38" y="34" width="60" height="14" rx="7" fill="#94a3b8" opacity="0.35" />
                <rect x="165" y="24" width="74" height="14" rx="7" fill="#94a3b8" opacity="0.28" />
              </g>

              {/* Mountains & Heritage Shikhara Silhouette */}
              <path d="M0 165 L78 88 L152 165 Z" fill="#0f766e" opacity="0.4" />
              <path d="M98 165 L196 58 L296 165 Z" fill="#d95d24" opacity="0.42" />
              <path d="M230 165 L324 94 L400 165 Z" fill="#0f766e" opacity="0.35" />

              {/* Animated Dashed Route */}
              <path d="M24 186 Q 132 142, 212 178 T 376 168" fill="none" stroke="#d95d24" strokeWidth="3" className="anim-dash" />

              {/* Origin & Destination Markers */}
              <circle cx="24" cy="186" r="6" fill="#d95d24" />
              <circle cx="376" cy="168" r="7" fill="#0f766e" />

              {/* Gliding Train Capsule */}
              <g className="anim-train">
                <rect x="168" y="158" width="64" height="22" rx="7" fill="#ffffff" stroke="#d95d24" strokeWidth="2" />
                <text x="200" y="173" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0f172a">
                  TRAIN
                </text>
              </g>

              <text x="16" y="209" fontSize="12" fontWeight="600" fill="#64748b">
                Your City
              </text>
              <text x="304" y="209" fontSize="12" fontWeight="700" fill="#0f766e">
                Hidden Gem
              </text>
            </svg>

            {/* Interactive Floating Spotlight Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <Link
                to="/places/hampi/anegundi-village?tab=train"
                className="anim-float rounded-xl border border-sand-200 dark:border-slate-800 bg-sand-50/90 dark:bg-slate-900/90 p-3 flex items-center justify-between gap-2 hover:border-peacock-500 transition"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 dark:text-white truncate">Anegundi Village</div>
                  <div className="text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 shrink-0 text-peacock-500" />
                    <span className="truncate">Hampi &bull; HPT (18 km)</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-peacock-500/15 text-peacock-600 dark:text-teal-300 font-semibold shrink-0">
                  Hidden
                </span>
              </Link>

              <Link
                to="/places/puri/raghurajpur-crafts-village?tab=steps"
                className="anim-float-delay rounded-xl border border-sand-200 dark:border-slate-800 bg-sand-50/90 dark:bg-slate-900/90 p-3 flex items-center justify-between gap-2 hover:border-terracotta-500 transition"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-slate-900 dark:text-white truncate">Raghurajpur Crafts</div>
                  <div className="text-slate-600 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 shrink-0 text-terracotta-500" />
                    <span className="truncate">Puri &bull; PURI (12 km)</span>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-terracotta-500/15 text-terracotta-700 dark:text-amber-300 font-semibold shrink-0">
                  Craft
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Diversity & Tradition Moving Marquee */}
      <div className="border-t border-sand-200 dark:border-slate-800 bg-white/60 dark:bg-slate-950/50 py-2.5 overflow-hidden rounded-b-2xl sm:rounded-b-3xl">
        <div className="anim-marquee text-xs font-medium text-slate-600 dark:text-slate-300">
          {[...CULTURAL_RIBBON, ...CULTURAL_RIBBON].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-3 px-4 whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-terracotta-500" />
              <span>{item}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
