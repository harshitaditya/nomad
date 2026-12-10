import { Compass, Database, Radio, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { INDIA_REGIONS, OFFICIAL_RAIL_PORTALS } from '../data/indiaPlaces';

interface HealthStatus {
  supabase?: {
    connected?: boolean;
    tablesInitialized?: boolean;
  };
  railApi?: {
    configured?: boolean;
    provider?: string;
  };
}

export function Footer() {
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    let mounted = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (mounted && json?.ok) setHealth(json);
      })
      .catch(() => {
        // Ignore if running in static-only preview
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <footer className="mt-12 sm:mt-16 border-t border-sand-200 dark:border-slate-800 bg-white/70 dark:bg-indigoNight-900/60">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-8 sm:py-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-7 sm:gap-8 text-xs sm:text-sm">
        <div className="sm:col-span-2 lg:col-span-5 space-y-2.5">
          <div className="flex items-center gap-2 font-display font-bold text-lg text-slate-900 dark:text-white">
            <Compass className="w-5 h-5 text-terracotta-500" />
            <span>Nomad</span>
          </div>
          <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
            Built to celebrate India&rsquo;s diversity and connect every traveler&mdash;from bustling railway junctions to quiet heritage craft villages and mountain valleys.
          </p>
          <div className="inline-flex items-center gap-1.5 text-xs text-peacock-600 dark:text-teal-400 font-medium pt-1">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Verified railhead codes, live RailCore API &amp; official State RTC links</span>
          </div>

          {health && (
            <div className="flex flex-wrap gap-2 pt-2 text-[11px]">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-sand-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <Radio className={`w-3 h-3 ${health.railApi?.configured ? 'text-emerald-500' : 'text-amber-500'}`} />
                <span>
                  Rail API: {health.railApi?.configured ? `Live (${health.railApi.provider})` : 'Baseline Only'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-sand-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <Database
                  className={`w-3 h-3 ${
                    health.supabase?.connected && health.supabase?.tablesInitialized
                      ? 'text-emerald-500'
                      : 'text-amber-500'
                  }`}
                />
                <span>
                  Supabase:{' '}
                  {health.supabase?.connected
                    ? health.supabase.tablesInitialized
                      ? 'Connected'
                      : 'Connected (Run schema.sql)'
                    : 'Not Connected'}
                </span>
              </span>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-2.5">
          <div className="font-semibold text-slate-900 dark:text-white">Explore Regions</div>
          <div className="flex flex-wrap gap-2">
            {INDIA_REGIONS.map((region) => (
              <Link
                key={region.slug}
                to={`/destination/${encodeURIComponent(region.name)}`}
                className="text-xs px-2.5 py-1 rounded-full border border-sand-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-terracotta-500 transition"
              >
                {region.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 space-y-2.5">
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
