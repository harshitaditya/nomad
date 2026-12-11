import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Bike,
  Bus,
  Car,
  Clock,
  Compass,
  Footprints,
  Home,
  Info,
  Loader2,
  MapPin,
  Sparkles,
} from 'lucide-react';

type RideFilter = 'all' | 'vanBus' | 'scooty' | 'car' | 'walk';

interface StayGuide {
  recommendedStayArea: string;
  stayCoords: { lat: number; lon: number } | null;
  stayReason: string;
  distanceFromRail: string;
  distanceFromBus: string;
  reachStayModes: {
    localBus: string;
    sharedVan: string;
    privateCab: string;
    rentalTwoWheeler: string;
  };
}

interface PlannedStop {
  slug: string;
  name: string;
  category: 'must' | 'hidden';
  lat: number | null;
  lon: number | null;
  spendHours: number;
  travelPrevMin: number;
  distLabel: string;
  whenToVisit: string;
  summary: string;
  imageUrl: string | null;
  departStr: string;
  arriveStr: string;
  leaveStr: string;
  lunchNote: string | null;
  modes: {
    vanBus: string;
    scooty: string;
    car: string;
    walk: string;
  };
}

interface PlannedDay {
  day: number;
  dateLabel: string;
  title: string;
  startStay: string;
  startCoords: { lat: number; lon: number } | null;
  startClock: string;
  wrapClock: string;
  stops: PlannedStop[];
  endAdvice: {
    mode: 'return' | 'overnight' | 'depart';
    title: string;
    reason: string;
    toggleable?: boolean;
  };
}

interface TripItinerary {
  destinationTitle: string;
  state: string;
  stayGuide: StayGuide;
  daysCount: number;
  startHour: number;
  startClockLabel: string;
  overnightChoice: 'overnight' | 'stay';
  days: PlannedDay[];
}

export interface StayTourStudioProps {
  destination: {
    slug: string;
    query: string;
    title: string;
    state: string;
    coordinates: { lat: number; lon: number } | null;
    heroImage: string | null;
    stayGuide?: StayGuide;
    places: Array<{
      slug: string;
      name: string;
      category: 'must' | 'hidden';
      distanceLabel: string;
      summary: string;
      imageUrl: string | null;
      coordinates?: { lat: number; lon: number } | null;
    }>;
    connectivity: {
      primaryStationCode: string;
      primaryStationName: string;
      distanceLabel: string;
      busHub: string;
      busOperator: string;
    };
  };
  focusSpotName: string;
  arrivalDate: string;
  onArrivalDateChange: (nextDate: string) => void;
}

function createStudioPin(color: string, text: string, selected: boolean) {
  const safe = text.replace(/[<>&"']/g, '');
  const ring = selected ? 'box-shadow:0 0 0 6px rgba(224,114,70,0.35),0 2px 6px rgba(0,0,0,0.45);' : 'box-shadow:0 2px 6px rgba(0,0,0,0.4);';
  return L.divIcon({
    className: 'nomad-studio-pin',
    html: `<div style="width:26px;height:26px;border-radius:999px;background:${color};color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2.5px solid #fff;transform:translate(-50%,-50%);${ring}">${safe}</div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function StayTourStudio({
  destination,
  focusSpotName,
  arrivalDate,
  onArrivalDateChange,
}: StayTourStudioProps) {
  const [daysCount, setDaysCount] = useState<number>(3);
  const [startHour, setStartHour] = useState<number>(9.5);
  const [overnightChoice, setOvernightChoice] = useState<'overnight' | 'stay'>('overnight');
  const [rideFilter, setRideFilter] = useState<RideFilter>('all');
  const [activeDayNum, setActiveDayNum] = useState<number>(1);
  const [selectedStopIdx, setSelectedStopIdx] = useState<number>(0);
  const [loadingPlan, setLoadingPlan] = useState<boolean>(false);
  const [itinerary, setItinerary] = useState<TripItinerary | null>(null);
  const [brokenThumbs, setBrokenThumbs] = useState<Record<string, boolean>>({});

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingPlan(true);

    fetch('/api/trip-plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        destination,
        arrivalDate,
        days: daysCount,
        startHour,
        overnightChoice,
        focusSpot: focusSpotName,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json?.ok && json.itinerary) {
          setItinerary(json.itinerary);
          if (activeDayNum > json.itinerary.days.length) {
            setActiveDayNum(json.itinerary.days.length);
          }
        }
      })
      .catch(() => {
        // Keep existing state silently
      })
      .finally(() => {
        if (active) setLoadingPlan(false);
      });

    return () => {
      active = false;
    };
  }, [destination.slug, arrivalDate, daysCount, startHour, overnightChoice, focusSpotName, activeDayNum]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: [25.57, 91.88],
      zoom: 10,
      scrollWheelZoom: false,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map);
    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  const currentDay =
    itinerary?.days.find((d) => d.day === activeDayNum) || itinerary?.days[0] || null;

  // Render Stay Base + Sequential Stop Pins on Leaflet Map
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || !currentDay) return;

    group.clearLayers();
    const coordsList: Array<[number, number]> = [];

    if (currentDay.startCoords) {
      const startPt: [number, number] = [currentDay.startCoords.lat, currentDay.startCoords.lon];
      coordsList.push(startPt);
      L.marker(startPt, { icon: createStudioPin('#111827', 'H', false) })
        .bindPopup(`<strong>Stay Start:</strong> ${currentDay.startStay}`)
        .addTo(group);
    }

    currentDay.stops.forEach((st, idx) => {
      if (st.lat !== null && st.lon !== null) {
        const pt: [number, number] = [st.lat, st.lon];
        coordsList.push(pt);
        const color = st.category === 'hidden' ? '#0f766e' : '#d95d24';
        const marker = L.marker(pt, {
          icon: createStudioPin(color, String(idx + 1), idx === selectedStopIdx),
        })
          .bindPopup(`<strong>Stop ${idx + 1}: ${st.name}</strong><br/>${st.arriveStr} – ${st.leaveStr}`)
          .addTo(group);

        marker.on('click', () => {
          setSelectedStopIdx(idx);
        });
      }
    });

    if (coordsList.length >= 2) {
      const linePts =
        currentDay.endAdvice.mode === 'return' && currentDay.startCoords
          ? [...coordsList, [currentDay.startCoords.lat, currentDay.startCoords.lon] as [number, number]]
          : coordsList;
      L.polyline(linePts, {
        color: '#e07246',
        weight: 3.5,
        opacity: 0.9,
        dashArray: '6, 6',
      }).addTo(group);

      const bounds = L.latLngBounds(coordsList);
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
      }
    } else if (coordsList.length === 1) {
      map.setView(coordsList[0], 12);
    }
  }, [currentDay, selectedStopIdx]);

  const stayInfo = itinerary?.stayGuide || destination.stayGuide;
  const startLabel =
    startHour === 8 ? '8:00 AM' : startHour === 9.5 ? '9:30 AM' : startHour === 11 ? '11:00 AM' : `${startHour}:00`;

  return (
    <section
      id="tour-studio"
      className="scroll-mt-20 rounded-2xl sm:rounded-3xl overflow-hidden border border-[#2c2520] bg-[#141210] text-[#f5efe6] shadow-2xl grain-studio"
    >
      {/* HERO CONTROLS BAND */}
      <div className="p-5 sm:p-7 border-b border-white/10 bg-gradient-to-br from-[#14322e]/70 via-[#141210] to-[#361d15]/60 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-mono text-[#f3b089]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>STAY-FIRST + MULTI-MODAL GUIDED CIRCUIT</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#fbf8f3] text-balance">
              Plan Your {destination.title} Stay &amp; Day-by-Day Chain
            </h2>
            <p className="text-xs sm:text-sm text-[#f5efe6]/80 leading-relaxed text-pretty">
              First check into your recommended stay hub from the railway/bus station. Then pick your start time, days staying, and preferred ride (bus, shared van, rental scooty/bike, car, or walk).
            </p>
          </div>
          {loadingPlan && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/50 border border-white/15 text-xs text-[#8bd8ce]">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Updating schedule...</span>
            </span>
          )}
        </div>

        {/* Interactive Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 p-3.5 rounded-xl bg-black/45 backdrop-blur-md border border-white/15 text-xs">
          <div className="lg:col-span-3">
            <label htmlFor="studio-date" className="block font-mono text-[#f5efe6]/70 mb-1">
              ARRIVAL DATE
            </label>
            <input
              id="studio-date"
              type="date"
              value={arrivalDate}
              onChange={(e) => onArrivalDateChange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/15 text-[#fbf8f3] font-medium focus:outline-none focus:border-[#e07246]"
            />
          </div>

          <div className="lg:col-span-3">
            <div className="font-mono text-[#f5efe6]/70 mb-1">YOUR START TIME</div>
            <div className="flex gap-1.5">
              {[
                { label: '8:00 AM', val: 8 },
                { label: '9:30 AM', val: 9.5 },
                { label: '11 AM', val: 11 },
              ].map((opt) => (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setStartHour(opt.val)}
                  className={`tactile-btn flex-1 py-2 rounded-lg font-semibold cursor-pointer ${
                    startHour === opt.val
                      ? 'bg-[#e07246] text-white'
                      : 'border border-white/15 bg-white/5 text-[#f5efe6]/85 hover:bg-white/15'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="font-mono text-[#f5efe6]/70 mb-1">DAYS STAYING</div>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDaysCount(d)}
                  className={`tactile-btn flex-1 py-2 rounded-lg font-semibold cursor-pointer ${
                    daysCount === d
                      ? 'bg-[#0f766e] text-white'
                      : 'border border-white/15 bg-white/5 text-[#f5efe6]/85 hover:bg-white/15'
                  }`}
                >
                  {d}D
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="studio-ride" className="block font-mono text-[#f5efe6]/70 mb-1">
              LOCAL RIDE MODE
            </label>
            <select
              id="studio-ride"
              value={rideFilter}
              onChange={(e) => setRideFilter(e.target.value as RideFilter)}
              className="w-full px-2.5 py-2 rounded-lg bg-[#1d1a17] border border-white/20 text-[#fbf8f3] font-semibold focus:outline-none focus:border-[#e07246]"
            >
              <option value="all">Compare All Modes</option>
              <option value="scooty">Rental Bike / Scooty</option>
              <option value="vanBus">Local Bus / Shared Van</option>
              <option value="car">Booked Car / Private Cab</option>
              <option value="walk">On Foot / Walkable</option>
            </select>
          </div>
        </div>
      </div>

      {/* STEP 0: WHERE TO STAY FIRST + ALL MODES FROM STATION TO STAY */}
      {stayInfo && (
        <div className="px-5 sm:px-7 py-4 bg-[#1c1916] border-b border-white/10 space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#e07246]/20 border border-[#e07246]/50 text-[#f3b089] flex items-center justify-center shrink-0 mt-0.5">
                <Home className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-mono text-[#f3b089] font-semibold">
                  STEP 0 &bull; CHECK IN FIRST: {stayInfo.recommendedStayArea.toUpperCase()}
                </div>
                <p className="text-xs text-[#f5efe6]/80 mt-0.5 leading-relaxed">
                  {stayInfo.stayReason} ({stayInfo.distanceFromRail}; {stayInfo.distanceFromBus}). Day 1 sightseeing starts from your stay at{' '}
                  <strong className="text-white">{startLabel}</strong>.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
            <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 space-y-0.5">
              <div className="font-semibold text-[#8bd8ce] flex items-center gap-1.5">
                <Bus className="w-3.5 h-3.5" />
                <span>Local Bus</span>
              </div>
              <p className="text-[#f5efe6]/75 leading-relaxed">{stayInfo.reachStayModes.localBus}</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 space-y-0.5">
              <div className="font-semibold text-[#f3b089] flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                <span>Shared Van / Sumo</span>
              </div>
              <p className="text-[#f5efe6]/75 leading-relaxed">{stayInfo.reachStayModes.sharedVan}</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 space-y-0.5">
              <div className="font-semibold text-white flex items-center gap-1.5">
                <Car className="w-3.5 h-3.5" />
                <span>Booked Car / Cab</span>
              </div>
              <p className="text-[#f5efe6]/75 leading-relaxed">{stayInfo.reachStayModes.privateCab}</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 space-y-0.5">
              <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                <Bike className="w-3.5 h-3.5" />
                <span>Rent Bike / Scooty</span>
              </div>
              <p className="text-[#f5efe6]/75 leading-relaxed">{stayInfo.reachStayModes.rentalTwoWheeler}</p>
            </div>
          </div>
        </div>
      )}

      {/* DAY TABS */}
      {itinerary && (
        <>
          <div className="px-5 sm:px-7 py-3 bg-[#181512] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="snap-strip pb-1 sm:pb-0" role="tablist" aria-label="Trip days">
              {itinerary.days.map((d) => (
                <button
                  key={d.day}
                  type="button"
                  role="tab"
                  aria-selected={d.day === currentDay?.day}
                  onClick={() => {
                    setActiveDayNum(d.day);
                    setSelectedStopIdx(0);
                  }}
                  className={`snap-chip tactile-btn px-3.5 py-2 rounded-lg font-semibold cursor-pointer ${
                    d.day === currentDay?.day
                      ? 'bg-[#e07246] text-white shadow'
                      : 'bg-white/5 border border-white/10 text-[#f5efe6]/80 hover:bg-white/15'
                  }`}
                >
                  Day {d.day} &bull; {d.dateLabel}
                </button>
              ))}
            </div>
            {currentDay && (
              <span className="font-mono text-[#8bd8ce]">
                Starts from {currentDay.startStay.split(',')[0]} ({currentDay.startClock})
              </span>
            )}
          </div>

          {/* SPLIT WORKSPACE: LEFT INTERACTIVE LEAFLET MAP + NIGHT ADVICE | RIGHT PHOTO STORYBOARD */}
          {currentDay && (
            <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-3">
                <div className="relative z-0 isolate h-[290px] sm:h-[320px] w-full rounded-2xl overflow-hidden border border-white/15 bg-slate-900">
                  <div ref={mapContainerRef} className="w-full h-full" />
                  <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 z-[400] rounded-xl bg-black/80 backdrop-blur-md border border-white/15 px-3 py-2 text-xs text-white">
                    <span className="font-semibold text-[#f3b089]">H</span> = {currentDay.startStay.split(',')[0]} &bull;{' '}
                    <span className="font-semibold">1..{currentDay.stops.length}</span> = Click pin or card
                  </div>
                </div>

                {/* End of Day Decision / Overnight Switch */}
                <div className="rounded-2xl border border-white/15 bg-white/5 p-4 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#8bd8ce]">
                      END OF DAY {currentDay.day} (~{currentDay.wrapClock})
                    </span>
                    {currentDay.endAdvice.toggleable && (
                      <span className="px-2 py-0.5 rounded bg-[#e07246]/25 text-[#f3b089] font-semibold">
                        Overnight Choice
                      </span>
                    )}
                  </div>
                  <div className="font-display text-base font-bold text-white">{currentDay.endAdvice.title}</div>
                  <p className="text-[#f5efe6]/75 leading-relaxed">{currentDay.endAdvice.reason}</p>
                  {currentDay.endAdvice.toggleable && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setOvernightChoice('overnight')}
                        className={`tactile-btn py-2 px-2.5 rounded-lg font-semibold border cursor-pointer ${
                          overnightChoice === 'overnight'
                            ? 'bg-[#0f766e] border-[#0f766e] text-white'
                            : 'border-white/15 bg-white/5 text-[#f5efe6]/80'
                        }`}
                      >
                        Stay Overnight (Rec.)
                      </button>
                      <button
                        type="button"
                        onClick={() => setOvernightChoice('stay')}
                        className={`tactile-btn py-2 px-2.5 rounded-lg font-semibold border cursor-pointer ${
                          overnightChoice === 'stay'
                            ? 'bg-[#e07246] border-[#e07246] text-white'
                            : 'border-white/15 bg-white/5 text-[#f5efe6]/80'
                        }`}
                      >
                        Return to Main Stay
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-white/10">
                  <div>
                    <div className="text-xs font-mono text-[#8bd8ce] font-semibold">
                      MORNING START ({currentDay.startClock}): FROM {currentDay.startStay.toUpperCase()}
                    </div>
                    <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
                      Day {currentDay.day} &mdash; {currentDay.title}
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-[#f5efe6]/70 inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#f3b089]" />
                    <span>{currentDay.stops.length} Stops</span>
                  </span>
                </div>

                <div className="space-y-3.5">
                  {currentDay.stops.map((st, idx) => {
                    const isSel = idx === selectedStopIdx;
                    const showPhoto = Boolean(st.imageUrl && !brokenThumbs[st.imageUrl]);
                    const legStartLabel =
                      idx === 0
                        ? `Leave ${currentDay.startStay.split(',')[0]} (${st.departStr}) • ${st.distLabel}`
                        : `Next stop (${st.departStr}) • ${st.distLabel}`;

                    const modeRows = [
                      { k: 'vanBus' as const, label: 'Bus / Shared Van', text: st.modes.vanBus },
                      { k: 'scooty' as const, label: 'Bike / Scooty', text: st.modes.scooty },
                      { k: 'car' as const, label: 'Car / Cab', text: st.modes.car },
                      { k: 'walk' as const, label: 'Walk / Foot', text: st.modes.walk },
                    ].filter((m) => rideFilter === 'all' || m.k === rideFilter);

                    return (
                      <div key={`${currentDay.day}-${st.slug}-${idx}`} className="space-y-2">
                        <div className="text-xs font-mono text-[#f3b089] pl-2 flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 shrink-0" />
                          <span>{legStartLabel}</span>
                        </div>

                        <article
                          onClick={() => setSelectedStopIdx(idx)}
                          className={`cursor-pointer rounded-2xl border p-3.5 sm:p-4 space-y-2.5 transition-colors ${
                            isSel ? 'border-[#e07246] bg-[#1e1a17]' : 'border-white/10 bg-white/[0.04] hover:bg-white/[0.07]'
                          }`}
                        >
                          <div className="flex gap-3 items-start">
                            {showPhoto ? (
                              <img
                                src={st.imageUrl as string}
                                alt={st.name}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={() => setBrokenThumbs((prev) => ({ ...prev, [st.imageUrl as string]: true }))}
                                className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl object-cover shrink-0 border border-white/15 bg-slate-900"
                              />
                            ) : (
                              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl shrink-0 border border-white/15 bg-gradient-to-br from-[#1b4d47] to-[#4e291d] flex items-center justify-center font-display font-bold text-lg text-white/80">
                                {idx + 1}
                              </div>
                            )}

                            <div className="flex-1 min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span
                                  className={`px-2 py-0.5 rounded-md font-mono font-bold text-white ${
                                    st.category === 'hidden' ? 'bg-[#0f766e]' : 'bg-[#e07246]'
                                  }`}
                                >
                                  STOP {idx + 1} &bull; {st.category === 'hidden' ? 'HIDDEN PLACE' : 'MUST VISIT'}
                                </span>
                                <span className="font-mono font-semibold text-[#f3b089]">
                                  {st.arriveStr} &ndash; {st.leaveStr}
                                </span>
                              </div>

                              <h4 className="font-display text-lg font-bold text-white leading-snug">{st.name}</h4>
                              <p className="text-xs text-[#f5efe6]/75 leading-relaxed">{st.whenToVisit}</p>
                            </div>
                          </div>

                          <div
                            className={`grid gap-1.5 pt-1 text-xs ${
                              modeRows.length === 1 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                            }`}
                          >
                            {modeRows.map((m) => (
                              <div key={m.k} className="px-2.5 py-1.5 rounded-lg bg-black/35 border border-white/10">
                                <span className="font-semibold text-[#8bd8ce] inline-flex items-center gap-1">
                                  {m.k === 'walk' && <Footprints className="w-3 h-3" />}
                                  {m.k === 'scooty' && <Bike className="w-3 h-3" />}
                                  {m.k === 'car' && <Car className="w-3 h-3" />}
                                  {m.k === 'vanBus' && <Bus className="w-3 h-3" />}
                                  <span>{m.label}:</span>
                                </span>{' '}
                                <span className="text-[#f5efe6]/80">{m.text}</span>
                              </div>
                            ))}
                          </div>
                        </article>

                        {st.lunchNote && (
                          <div className="pl-4 text-xs font-mono text-amber-300/90 flex items-center gap-1.5">
                            <Info className="w-3.5 h-3.5 shrink-0" />
                            <span>{st.lunchNote}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
