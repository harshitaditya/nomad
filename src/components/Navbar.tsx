import { useState, type FormEvent } from 'react';
import { Menu, Moon, Search, Sun, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { NomadLogo } from './NomadLogo';

interface NavbarProps {
  darkMode: boolean;
  onToggleTheme: () => void;
}

export function Navbar({ darkMode, onToggleTheme }: NavbarProps) {
  const [quickPlace, setQuickPlace] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isLanding = location.pathname === '/';

  const goExploreSection = (sectionId?: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/explore') {
      navigate('/explore');
      if (sectionId) {
        window.setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 90);
      }
      return;
    }
    if (sectionId) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleQuickSearch = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = quickPlace.trim();
    if (!cleaned) return;
    setQuickPlace('');
    setMobileOpen(false);
    navigate(`/destination/${encodeURIComponent(cleaned)}`);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-300 ${
        isLanding
          ? 'border-white/10 bg-[#141210]/90 text-[#f5efe6]'
          : 'border-sand-200/80 dark:border-slate-800 bg-sand-50/90 dark:bg-indigoNight-950/90'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <Link to="/" onClick={() => setMobileOpen(false)} className="group shrink-0">
          <NomadLogo onDark={isLanding} />
        </Link>

        {/* Tablet & Desktop Quick Jump Search */}
        <form onSubmit={handleQuickSearch} className="hidden md:flex items-center flex-1 max-w-xs lg:max-w-sm mx-2">
          <div className="relative w-full">
            <Search
              className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 ${
                isLanding ? 'text-[#f5efe6]/55' : 'text-slate-400'
              }`}
            />
            <input
              type="text"
              value={quickPlace}
              onChange={(e) => setQuickPlace(e.target.value)}
              placeholder="Jump to any place (e.g. Jaipur)..."
              aria-label="Jump to any Indian destination"
              className={`w-full pl-8 pr-3 py-1.5 text-xs sm:text-sm rounded-full border focus:outline-none focus:ring-2 focus:ring-terracotta-500 ${
                isLanding
                  ? 'border-white/15 bg-white/10 text-[#f5efe6] placeholder:text-[#f5efe6]/50'
                  : 'border-sand-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white placeholder:text-slate-400'
              }`}
            />
          </div>
        </form>

        {/* Navigation Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <nav className="hidden sm:flex items-center gap-1.5 lg:gap-2.5 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => goExploreSection('why-nomad')}
              className={`tactile-btn px-3 py-2 rounded-full transition cursor-pointer whitespace-nowrap ${
                isLanding
                  ? 'text-[#f5efe6]/85 hover:bg-white/10'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-sand-200/70 dark:hover:bg-slate-800'
              }`}
            >
              Why Nomad
            </button>
            <button
              type="button"
              onClick={() => goExploreSection('explore-india')}
              className={`tactile-btn px-3 py-2 rounded-full transition cursor-pointer whitespace-nowrap ${
                isLanding
                  ? 'text-[#f5efe6]/85 hover:bg-white/10'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-sand-200/70 dark:hover:bg-slate-800'
              }`}
            >
              Explore Places
            </button>
            <Link
              to="/explore"
              className="tactile-btn hidden lg:inline-flex items-center px-4 py-2 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-semibold shadow-sm transition whitespace-nowrap"
            >
              Start Exploring
            </Link>
          </nav>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={darkMode ? 'Switch to day mode' : 'Switch to dusk mode'}
            className={`tactile-btn p-2.5 rounded-full border transition cursor-pointer ${
              isLanding
                ? 'border-white/20 bg-white/10 text-[#f5efe6] hover:border-terracotta-500'
                : 'border-sand-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-terracotta-500'
            }`}
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open search and navigation menu'}
            className={`tactile-btn md:hidden p-2.5 rounded-full border transition cursor-pointer ${
              isLanding
                ? 'border-white/20 bg-white/10 text-[#f5efe6] hover:border-terracotta-500'
                : 'border-sand-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-terracotta-500'
            }`}
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Small-Tablet Drawer */}
      {mobileOpen && (
        <div
          className={`md:hidden border-t px-3.5 py-4 space-y-3 shadow-md anim-fade-up ${
            isLanding
              ? 'border-white/15 bg-[#141210] text-[#f5efe6]'
              : 'border-sand-200 dark:border-slate-800 bg-sand-50 dark:bg-indigoNight-950'
          }`}
        >
          <form onSubmit={handleQuickSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={quickPlace}
                onChange={(e) => setQuickPlace(e.target.value)}
                placeholder="Search any Indian place (Jaipur, Ooty...)"
                aria-label="Search any place in India"
                className={`w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 focus:ring-terracotta-500 ${
                  isLanding
                    ? 'border-white/20 bg-white/10 text-white placeholder:text-white/50'
                    : 'border-sand-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white'
                }`}
              />
            </div>
            <button
              type="submit"
              className="tactile-btn px-4 py-2.5 rounded-xl bg-terracotta-500 text-white text-sm font-semibold shrink-0 cursor-pointer"
            >
              Go
            </button>
          </form>

          <div className="grid grid-cols-2 sm:hidden gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => goExploreSection('why-nomad')}
              className={`tactile-btn py-2.5 px-3 rounded-xl border cursor-pointer ${
                isLanding
                  ? 'border-white/20 bg-white/10 text-white'
                  : 'border-sand-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200'
              }`}
            >
              Why Nomad
            </button>
            <button
              type="button"
              onClick={() => goExploreSection('explore-india')}
              className="tactile-btn py-2.5 px-3 rounded-xl bg-terracotta-500 text-white cursor-pointer"
            >
              Explore Places
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
