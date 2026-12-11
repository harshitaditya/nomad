import { useEffect, useRef, type MouseEvent } from 'react';
import { ArrowRight, Bus, Gem, MapPin, Route, Star, TrainFront } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { PlaceSpot } from '../types/travel';

interface PlaceCardProps {
  regionSlug: string;
  regionLabel: string;
  spot: PlaceSpot;
  origin: string;
  index: number;
}

export function PlaceCard({ regionSlug, regionLabel, spot, origin, index }: PlaceCardProps) {
  const cardRef = useRef<HTMLElement>(null);
  const canTiltRef = useRef(false);

  const isHidden = spot.category === 'hidden';
  const originQuery = origin.trim() ? `&from=${encodeURIComponent(origin.trim())}` : '';
  const baseUrl = `/places/${regionSlug}/${spot.slug}`;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    canTiltRef.current = !reduced && finePointer;
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (!canTiltRef.current || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    cardRef.current.style.transform = `perspective(1000px) rotateX(${(-y * 4.5).toFixed(2)}deg) rotateY(${(x * 4.5).toFixed(2)}deg) translateY(-2px)`;
  };

  const handleMouseLeave = () => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
  };

  return (
    <article
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ animationDelay: `${Math.min(index * 60, 360)}ms` }}
      className="anim-fade-up group rounded-2xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-slate-950/85 p-5 flex flex-col justify-between gap-4 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:border-terracotta-500 shadow-sm will-change-transform"
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-semibold ${
                isHidden
                  ? 'bg-peacock-500/15 text-peacock-600 dark:text-teal-300'
                  : 'bg-terracotta-500/15 text-terracotta-700 dark:text-amber-300'
              }`}
            >
              {isHidden ? <Gem className="w-3 h-3" /> : <Star className="w-3 h-3" />}
              <span>{isHidden ? 'Hidden Gem' : 'Must Visit'}</span>
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full border border-sand-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
              {spot.vibe}
            </span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{regionLabel}</span>
        </div>

        <div>
          <Link
            to={`${baseUrl}?tab=train${originQuery}`}
            className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-white group-hover:text-terracotta-600 dark:group-hover:text-amber-400 transition block"
          >
            {spot.name}
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1">
            <MapPin className="w-3.5 h-3.5 text-terracotta-500 shrink-0" />
            <span>{spot.distanceFromHub}</span>
            <span>&bull;</span>
            <span>Best: {spot.bestTime}</span>
          </div>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed text-pretty">{spot.summary}</p>

        <div className="rounded-xl bg-sand-50 dark:bg-slate-900/90 border border-sand-200/80 dark:border-slate-800 px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
          <strong className="text-slate-800 dark:text-slate-100">Tradition &amp; Culture:</strong> {spot.culturalNote}
        </div>
      </div>

      {/* Every Place Card Redirects Directly to Train, Bus, and Step-by-Step */}
      <div className="pt-3 border-t border-sand-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <Link
            to={`${baseUrl}?tab=train${originQuery}`}
            className="tactile-btn inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-terracotta-500 hover:text-terracotta-600 dark:hover:text-amber-300 font-medium transition"
          >
            <TrainFront className="w-3.5 h-3.5" />
            <span>Train</span>
          </Link>
          <Link
            to={`${baseUrl}?tab=bus${originQuery}`}
            className="tactile-btn inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-peacock-500 hover:text-peacock-600 dark:hover:text-teal-300 font-medium transition"
          >
            <Bus className="w-3.5 h-3.5" />
            <span>Bus</span>
          </Link>
          <Link
            to={`${baseUrl}?tab=steps${originQuery}`}
            className="tactile-btn inline-flex items-center gap-1.5 px-2.5 py-2 rounded-lg border border-sand-300 dark:border-slate-700 bg-sand-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-sky-300 font-medium transition"
          >
            <Route className="w-3.5 h-3.5" />
            <span>Step-by-Step</span>
          </Link>
        </div>

        <Link
          to={`${baseUrl}?tab=train${originQuery}`}
          className="tactile-btn inline-flex items-center gap-1 text-xs font-bold text-terracotta-600 dark:text-amber-400 hover:underline py-1"
        >
          <span>Full Route</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  );
}
