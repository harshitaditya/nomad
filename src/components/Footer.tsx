import { Compass, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { INDIA_REGIONS, OFFICIAL_RAIL_PORTALS } from '../data/indiaPlaces';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-sand-200 dark:border-slate-800 bg-white/70 dark:bg-indigoNight-900/60">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-12 gap-8 text-xs sm:text-sm">
        <div className="md:col-span-5 space-y-2.5">
          <div className="flex items-center gap-2 font-display font-bold text-lg text-slate-900 dark:text-white">
            <Compass className="w-5 h-5 text-terracotta-500" />
            <span>Nomad</span>
          </div>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Built to celebrate India&rsquo;s diversity and connect every traveler&mdash;from bustling railway junctions to quiet heritage craft villages and mountain valleys.
          </p>
          <div className="inline-flex items-center gap-1.5 text-xs text-peacock-600 dark:text-teal-400 font-medium pt-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Verified railhead codes, distances &amp; official State RTC links</span>
          </div>
        </div>

        <div className="md:col-span-4 space-y-2">
          <div className="font-semibold text-slate-900 dark:text-white">Explore Regions</div>
          <div className="flex flex-wrap gap-2">
            {INDIA_REGIONS.map((region) => (
              <Link
                key={region.slug}
                to={`/places/${region.slug}/${region.places[0].slug}?tab=train`}
                className="text-xs px-2.5 py-1 rounded-full border border-sand-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-terracotta-500 transition"
              >
                {region.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="md:col-span-3 space-y-2">
          <div className="font-semibold text-slate-900 dark:text-white">Official Portals</div>
          <ul className="space-y-1.5 text-xs">
            <li>
              <a
                href={OFFICIAL_RAIL_PORTALS.ntes.url}
                target="_blank"
                rel="noreferrer"
                className="text-terracotta-600 dark:text-amber-400 hover:underline"
              >
                {OFFICIAL_RAIL_PORTALS.ntes.name}
              </a>
            </li>
            <li>
              <a
                href={OFFICIAL_RAIL_PORTALS.irctc.url}
                target="_blank"
                rel="noreferrer"
                className="text-terracotta-600 dark:text-amber-400 hover:underline"
              >
                {OFFICIAL_RAIL_PORTALS.irctc.name}
              </a>
            </li>
            <li>
              <a
                href={OFFICIAL_RAIL_PORTALS.irctcBus.url}
                target="_blank"
                rel="noreferrer"
                className="text-terracotta-600 dark:text-amber-400 hover:underline"
              >
                {OFFICIAL_RAIL_PORTALS.irctcBus.name}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
