import { useEffect, useState } from 'react';
import { ArrowRight, Compass, Pause, Play, TrainFront } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { ImageTrail, type TrailDestination } from '../components/ImageTrail';
import { NomadLogo } from '../components/NomadLogo';

interface StudioScene extends TrailDestination {
  lat: string;
  railSummary: string;
  tagline: string;
}

const STUDIO_SCENES: StudioScene[] = [
  {
    name: 'Jaipur',
    code: 'JP JN',
    region: 'Rajasthan',
    lat: '26.92°N',
    railSummary: 'Ajmer Shatabdi + Sindhi Camp ISBT',
    tagline: 'Pink-sandstone stepwells, weavers & Amer hill forts',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled',
  },
  {
    name: 'Spiti Valley',
    code: 'SML → KAZA',
    region: 'Himachal',
    lat: '32.24°N',
    railSummary: 'Kalka Shatabdi + HRTC Kaza Bus',
    tagline: 'High-altitude mud monasteries & fossil plateaus',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Spiti_River_Kaza_Himachal_Jun18_D72_7232.jpg/3840px-Spiti_River_Kaza_Himachal_Jun18_D72_7232.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
  },
  {
    name: 'Meghalaya',
    code: 'GHY JN',
    region: 'Northeast',
    lat: '25.18°N',
    railSummary: 'Guwahati Railhead + MTC Sohra Cabs',
    tagline: 'Living double-decker root bridges & emerald rivers',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Dawki_River%2C_Meghalaya%2C_India.jpg/3840px-Dawki_River%2C_Meghalaya%2C_India.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
  },
  {
    name: 'Hampi',
    code: 'HPT JN',
    region: 'Karnataka',
    lat: '15.33°N',
    railSummary: '16592 Hampi Express + KSRTC Shuttle',
    tagline: 'Granite boulder ruins & Tungabhadra river coracles',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Wide_angle_of_Galigopuram_of_Virupaksha_Temple%2C_Hampi_%2804%29_%28cropped%29.jpg/3840px-Wide_angle_of_Galigopuram_of_Virupaksha_Temple%2C_Hampi_%2804%29_%28cropped%29.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
  },
  {
    name: 'Munnar',
    code: 'AWY JN',
    region: 'Kerala',
    lat: '10.08°N',
    railSummary: 'Aluva Railhead + KSRTC Ghat Coaches',
    tagline: 'Mist-draped tea terraces & shola cloud forests',
    imageUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Munnar_Overview.jpg/3840px-Munnar_Overview.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail',
  },
  {
    name: 'Udaipur',
    code: 'UDZ JN',
    region: 'Rajasthan',
    lat: '24.58°N',
    railSummary: 'Mewar Express + RSRTC Udaipur Depot',
    tagline: 'Lake Pichola marble ghats & Aravalli passes',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/6/6f/Evening_view%2C_City_Palace%2C_Udaipur.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled',
  },
  {
    name: 'Varkala',
    code: 'VAK JN',
    region: 'Kerala',
    lat: '8.73°N',
    railSummary: 'Varkala Sivagiri Rail + Coastal Auto',
    tagline: 'Red laterite sea cliffs & quiet fishing coves',
    imageUrl:
      'https://upload.wikimedia.org/wikipedia/commons/4/49/Varkala_Beach%2C_Varkala%2C_Kerala.jpg?utm_source=en.wikipedia.org&utm_campaign=api&utm_content=thumbnail_unscaled',
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!isPlaying) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % STUDIO_SCENES.length);
    }, 3600);

    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const activeScene = STUDIO_SCENES[activeIndex];

  return (
    <ImageTrail
      items={STUDIO_SCENES}
      threshold={88}
      intensity={0.35}
      className="min-h-[calc(100dvh-4rem)] w-full bg-[#141210] text-[#f5efe6] flex flex-col justify-between select-none cursor-crosshair"
    >
      {/* 1-by-1 Rotating Real Indian Photography Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#141210]">
        {STUDIO_SCENES.map((scene, idx) => {
          const active = idx === activeIndex;
          const broken = failedSlides[idx];
          return (
            <div
              key={scene.name}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                active ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {!broken && (
                <img
                  src={scene.imageUrl}
                  alt={active ? `${scene.name}, ${scene.region}` : ''}
                  referrerPolicy="no-referrer"
                  onError={() => setFailedSlides((prev) => ({ ...prev, [idx]: true }))}
                  className={`w-full h-full object-cover object-center ${
                    active ? 'anim-ken-burns' : ''
                  }`}
                />
              )}
            </div>
          );
        })}

        {/* Deep Studio Scrim + Film Grain for crisp foreground legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#11100e]/80 via-[#141210]/65 to-[#0f0d0c]/92" />
        <div className="absolute inset-0 grain-studio opacity-40" />
      </div>

      {/* Top Studio Header Strip inside canvas */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="sm:hidden">
            <NomadLogo compact onDark />
          </div>
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-xs font-mono tracking-wide text-[#f5efe6]/90">
            <span className="w-1.5 h-1.5 rounded-full bg-[#e07246]" />
            <span>
              {String(activeIndex + 1).padStart(2, '0')} / {activeScene.name.toUpperCase()} &bull;{' '}
              {activeScene.lat}
            </span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? 'Pause scenic slideshow' : 'Play scenic slideshow'}
            className="tactile-btn inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-black/45 hover:bg-black/65 backdrop-blur-md border border-white/20 text-xs font-semibold text-[#f5efe6] cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <Link
            to="/explore"
            className="tactile-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-xs font-semibold text-white"
          >
            <Compass className="w-3.5 h-3.5 text-[#f0a57c]" />
            <span>All Places</span>
          </Link>
        </div>
      </div>

      {/* Center Discovery Canvas Copy + Primary CTA */}
      <div className="relative z-20 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col items-center text-center space-y-5 pointer-events-none">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/20 bg-black/45 backdrop-blur-md text-xs font-mono text-[#f0a57c]">
          <span className="hidden sm:inline">MOVE CURSOR OR CLICK ANYWHERE TO DROP DESTINATION TRAILS</span>
          <span className="sm:hidden">TAP CANVAS TO DROP TRAILS &bull; SWIPE DOCK BELOW</span>
        </div>

        <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.15rem] font-bold leading-[1.06] tracking-tight text-[#fbf8f3] text-balance drop-shadow-sm">
          Where India&rsquo;s trains end,{' '}
          <span className="italic font-normal text-[#f5b48f]">the real trails begin.</span>
        </h1>

        <p className="text-sm sm:text-lg text-[#f5efe6]/85 max-w-xl leading-relaxed text-pretty">
          Enter any town or valley in India to uncover cultural heritage, hidden trails, and verified railway and state bus connections.
        </p>

        {/* Action Strip (Interactive Foreground) */}
        <div className="pointer-events-auto pt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/explore"
            className="tactile-btn inline-flex items-center gap-2 px-6 py-3 rounded-full bg-terracotta-500 hover:bg-terracotta-600 text-white text-sm sm:text-base font-semibold shadow-xl"
          >
            <span>Start Exploring India</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <button
            type="button"
            onClick={() => navigate(`/destination/${encodeURIComponent(activeScene.name)}`)}
            className="tactile-btn inline-flex items-center gap-2 px-4 py-3 rounded-full bg-black/50 hover:bg-black/75 backdrop-blur-md border border-white/20 text-xs sm:text-sm font-mono text-[#f5efe6] cursor-pointer"
          >
            <TrainFront className="w-4 h-4 text-[#f0a57c] shrink-0" />
            <span>
              Open {activeScene.name} &bull; {activeScene.code}
            </span>
            <ArrowRight className="w-3.5 h-3.5 opacity-80" />
          </button>
        </div>

        <p className="text-xs text-[#f5efe6]/65 max-w-md">
          Now showing: <strong className="text-[#f5efe6]/90 font-medium">{activeScene.tagline}</strong> ({activeScene.railSummary})
        </p>
      </div>

      {/* Floating Bottom Region Dock (motion-primitives Dock + Modern Web Guidance scroll-snap) */}
      <div className="relative z-20 w-full border-t border-white/15 bg-black/50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-3 sm:py-4 space-y-2">
          <div
            className="snap-strip justify-start md:justify-center"
            role="tablist"
            aria-label="Preview and open featured Indian destinations"
          >
            {STUDIO_SCENES.map((scene, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={scene.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  onClick={() => {
                    if (isSelected) {
                      navigate(`/destination/${encodeURIComponent(scene.name)}`);
                    } else {
                      setActiveIndex(idx);
                    }
                  }}
                  className={`snap-chip tactile-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium border transition-all duration-200 cursor-pointer md:hover:-translate-y-1 ${
                    isSelected
                      ? 'bg-[#e07246]/25 border-[#e07246]/70 text-[#ffcfba] font-semibold shadow-md'
                      : 'bg-white/10 border-white/10 text-[#f5efe6]/85 hover:bg-white/20'
                  }`}
                >
                  <span>{scene.name}</span>
                  <span className="text-[11px] font-mono opacity-75">{scene.code}</span>
                </button>
              );
            })}
          </div>
          <div className="text-center text-[11px] font-mono text-white/55">
            HOVER OR TAP A DESTINATION TO PREVIEW &bull; TAP SELECTED CHIP AGAIN TO OPEN FULL GUIDE
          </div>
        </div>
      </div>
    </ImageTrail>
  );
}
