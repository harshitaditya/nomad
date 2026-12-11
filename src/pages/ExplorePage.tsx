import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PlaceExplorer } from '../components/PlaceExplorer';
import { WhyNomad } from '../components/WhyNomad';

export function ExplorePage() {
  return (
    <div className="space-y-10 sm:space-y-14 anim-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="text-xs font-mono uppercase tracking-wider text-terracotta-600 dark:text-amber-400">
            Nomad &bull; India Route Studio
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            Explore Places, Railheads &amp; Hidden Trails
          </h1>
        </div>

        <Link
          to="/"
          className="tactile-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-indigoNight-900 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-terracotta-500 transition"
        >
          <ArrowLeft className="w-4 h-4 text-terracotta-500" />
          <span>Studio Cover</span>
        </Link>
      </div>

      <PlaceExplorer />
      <WhyNomad />
    </div>
  );
}
