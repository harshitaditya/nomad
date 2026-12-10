import { useState } from 'react';
import { Compass, Moon, Search, Sun } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

interface NavbarProps {
  darkMode: boolean;
  onToggleTheme: () => void;
}

export function Navbar({ darkMode, onToggleTheme }: NavbarProps) {
  const [quickPlace, setQuickPlace] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const jumpToSection = (sectionId: string) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickPlace.trim();
    if (!cleaned) return;
    setQuickPlace('');
    navigate(`/destination/${encodeURIComponent(cleaned)}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200/80 dark:border-slate-800 bg-sand-50/90 dark:bg-indigoNight-950/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-terracotta-500 to-amber-500 text-white flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
            <Compass className="w-5 h-5" />
          </div>
          <div>
            <div className="font-display font-bold text-lg sm:text-xl leading-none tracking-tight text-slate-900 dark:text-white">
              Nomad
            </div>
            <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mt-0.5 hidden sm:block">
              India&rsquo;s Diversity &bull; Hidden Gems &bull; Real Routes
            </div>
          </div>
        </Link>

        <form onSubmit={handleQuickSearch} className="hidden lg:flex items-center flex-1 max-w-xs mx-2">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={quickPlace}
              onChange={(e) => setQuickPlace(e.target.value)}
              placeholder="Jump to any place (e.g. Jaipur)..."
              aria-label="Jump to any Indian destination"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-full border border-sand-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
            />
          </div>
        </form>

        <nav className="flex items-center gap-1.5 sm:gap-2.5 text-xs sm:text-sm shrink-0">
          <button
            type="button"
            onClick={() => jumpToSection('why-nomad')}
            className="px-3 py-1.5 rounded-full text-slate-700 dark:text-slate-300 hover:bg-sand-200/70 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Why Nomad
          </button>
          <button
            type="button"
            onClick={() => jumpToSection('explore-india')}
            className="px-3 py-1.5 rounded-full text-slate-700 dark:text-slate-300 hover:bg-sand-200/70 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            Explore Places
          </button>
          <button
            type="button"
            onClick={() => jumpToSection('explore-india')}
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-semibold shadow-sm transition cursor-pointer"
          >
            Plan a Route
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={darkMode ? 'Switch to day mode' : 'Switch to dusk mode'}
            className="p-2 rounded-full border border-sand-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 text-slate-700 dark:text-slate-200 hover:border-terracotta-500 transition cursor-pointer"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
