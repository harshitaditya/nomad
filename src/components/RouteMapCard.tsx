import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertCircle,
  Bus,
  Crosshair,
  ExternalLink,
  Loader2,
  MapPin,
  Navigation,
  Search,
  TrainFront,
} from 'lucide-react';

interface RouteMapCardProps {
  destinationName: string;
  destinationCoords: { lat: number; lon: number } | null;
  initialOrigin?: string;
  nearestStationCode?: string;
}

interface ComputedRoute {
  from: { name: string; lat: number; lon: number };
  to: { name: string; lat: number; lon: number };
  distanceKm: number;
  durationText: string;
  estTrainText: string;
  mode: string;
  path: Array<[number, number]>;
}

function createPinIcon(color: string, labelText: string) {
  const safeLabel = labelText.replace(/[<>&"']/g, '');
  return L.divIcon({
    className: 'nomad-map-pin',
    html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-85%);">
      <div style="background:${color};color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:999px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.3);border:2px solid #fff;">${safeLabel}</div>
      <div style="width:12px;height:12px;background:${color};border:2.5px solid #fff;border-radius:50%;margin-top:2px;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

export function RouteMapCard({
  destinationName,
  destinationCoords,
  initialOrigin,
  nearestStationCode,
}: RouteMapCardProps) {
  const shortDest = destinationName.split(',')[0].trim();
  const fallbackOrigin =
    initialOrigin && initialOrigin.toLowerCase() !== shortDest.toLowerCase()
      ? initialOrigin
      : shortDest.toLowerCase() === 'delhi' || shortDest.toLowerCase() === 'new delhi'
        ? 'Jaipur'
        : 'New Delhi';

  const [originInput, setOriginInput] = useState(fallbackOrigin);
  const [usingGps, setUsingGps] = useState(false);
  const [locating, setLocating] = useState(false);
  const [loadingRoute, setLoadingRoute] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [routeData, setRouteData] = useState<ComputedRoute | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const reqCounterRef = useRef(0);

  const fetchRoute = async (params: { fromLat?: number; fromLon?: number; fromName?: string }) => {
    const reqId = ++reqCounterRef.current;
    setLoadingRoute(true);
    setRouteError(null);

    try {
      const qs = new URLSearchParams();
      if (params.fromLat !== undefined && params.fromLon !== undefined) {
        qs.set('fromLat', String(params.fromLat));
        qs.set('fromLon', String(params.fromLon));
      } else if (params.fromName) {
        qs.set('fromName', params.fromName);
      }

      if (destinationCoords) {
        qs.set('toLat', String(destinationCoords.lat));
        qs.set('toLon', String(destinationCoords.lon));
      }
      qs.set('toName', destinationName);

      const res = await fetch(`/api/route?${qs.toString()}`);
      const json = await res.json();

      if (reqId !== reqCounterRef.current) return;

      if (!res.ok || !json.ok || !json.route) {
        setRouteError(json.error || 'Could not calculate route right now.');
        return;
      }

      setRouteData(json.route);
    } catch {
      if (reqId === reqCounterRef.current) {
        setRouteError('Network error while plotting map route.');
      }
    } finally {
      if (reqId === reqCounterRef.current) {
        setLoadingRoute(false);
      }
    }
  };

  // Auto-plot initial route once destination changes
  useEffect(() => {
    setUsingGps(false);
    setOriginInput(fallbackOrigin);
    fetchRoute({ fromName: fallbackOrigin });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [destinationName, destinationCoords?.lat, destinationCoords?.lon]);

  // Initialize Leaflet Map once on mount
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [22.9734, 78.6569],
      zoom: 5,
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

  // Draw route line and start/end markers whenever routeData updates
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group || !routeData) return;

    group.clearLayers();

    const startLatLng: [number, number] = [routeData.from.lat, routeData.from.lon];
    const endLatLng: [number, number] = [routeData.to.lat, routeData.to.lon];
    const polylinePoints = routeData.path.length >= 2 ? routeData.path : [startLatLng, endLatLng];

    const line = L.polyline(polylinePoints, {
      color: '#d95d24',
      weight: 4,
      opacity: 0.9,
      dashArray: routeData.mode === 'estimated' ? '8, 8' : undefined,
    }).addTo(group);

    L.marker(startLatLng, {
      icon: createPinIcon('#d95d24', usingGps ? 'Your Location' : routeData.from.name.split(',')[0]),
    }).addTo(group);

    L.marker(endLatLng, {
      icon: createPinIcon('#0f766e', shortDest),
    }).addTo(group);

    const bounds = line.getBounds();
    bounds.extend(startLatLng);
    bounds.extend(endLatLng);
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [46, 46], maxZoom: 12 });
    }
  }, [routeData, shortDest, usingGps]);

  const handleUseCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setRouteError('GPS geolocation is not supported in this browser. Enter your city above.');
      return;
    }

    setLocating(true);
    setRouteError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setUsingGps(true);
        setOriginInput('My Current Location (GPS)');
        fetchRoute({
          fromLat: pos.coords.latitude,
          fromLon: pos.coords.longitude,
        });
      },
      (err) => {
        setLocating(false);
        if (err.code === err.PERMISSION_DENIED) {
          setRouteError('Location permission denied. Please allow location access or enter your starting city below.');
        } else {
          setRouteError('Could not detect current GPS location. Please type your starting city.');
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  const handleCityRouteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = originInput.trim();
    if (!clean) return;
    setUsingGps(false);
    fetchRoute({ fromName: clean });
  };

  const googleMapsUrl = routeData
    ? `https://www.google.com/maps/dir/?api=1&origin=${routeData.from.lat},${routeData.from.lon}&destination=${routeData.to.lat},${routeData.to.lon}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destinationName + ', India')}`;

  return (
    <div className="rounded-2xl border border-sand-200 dark:border-slate-800 bg-sand-50/70 dark:bg-slate-950/90 p-4 sm:p-5 space-y-4 flex flex-col justify-between">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-peacock-600 dark:text-teal-400">
            <Navigation className="w-3.5 h-3.5" />
            <span>Live Route Map From Your Location</span>
          </div>

          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={locating || loadingRoute}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition cursor-pointer disabled:opacity-60 ${
              usingGps
                ? 'border-peacock-500 bg-peacock-500 text-white'
                : 'border-terracotta-500/40 bg-white dark:bg-slate-900 text-terracotta-700 dark:text-amber-300 hover:border-terracotta-500'
            }`}
          >
            {locating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Crosshair className="w-3.5 h-3.5" />}
            <span>{locating ? 'Locating...' : 'Use My Current Location'}</span>
          </button>
        </div>

        {/* Starting City Input */}
        <form onSubmit={handleCityRouteSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={originInput}
              onChange={(e) => {
                setUsingGps(false);
                setOriginInput(e.target.value);
              }}
              placeholder="Or enter starting city (e.g. Delhi, Mumbai)..."
              aria-label="Enter starting city for route map"
              className="w-full pl-8 pr-3 py-2 text-xs sm:text-sm rounded-xl border border-sand-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-peacock-500"
            />
          </div>
          <button
            type="submit"
            disabled={loadingRoute || !originInput.trim()}
            className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-peacock-600 dark:hover:bg-teal-300 disabled:opacity-50 text-xs font-semibold transition cursor-pointer shrink-0"
          >
            {loadingRoute ? 'Plotting...' : 'Show Route'}
          </button>
        </form>

        {routeError && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 flex items-start gap-2 text-xs text-amber-800 dark:text-amber-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{routeError}</span>
          </div>
        )}

        {/* Interactive OpenStreetMap Canvas (isolated z-index so Leaflet controls never overlap Navbar/Modals) */}
        <div className="relative z-0 isolate h-[260px] sm:h-[310px] w-full rounded-2xl overflow-hidden border border-sand-300 dark:border-slate-700 bg-sand-100 dark:bg-slate-900">
          <div ref={mapContainerRef} className="w-full h-full" />
          {loadingRoute && (
            <div className="absolute inset-0 bg-slate-950/30 backdrop-blur-[1px] flex items-center justify-center pointer-events-none">
              <div className="px-3.5 py-2 rounded-full bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-white shadow-md inline-flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-terracotta-500" />
                <span>Calculating route to {shortDest}...</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Distance, Duration & Google Maps Directions Bar */}
      {routeData && (
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="rounded-xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-terracotta-500" />
                <span>Distance</span>
              </div>
              <div className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{routeData.distanceKm} km</div>
            </div>

            <div className="rounded-xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Bus className="w-3 h-3 text-peacock-500" />
                <span>By Road / Bus</span>
              </div>
              <div className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">~{routeData.durationText}</div>
            </div>

            <div className="rounded-xl border border-sand-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <TrainFront className="w-3 h-3 text-terracotta-500" />
                <span>Rail Est.{nearestStationCode ? ` (${nearestStationCode})` : ''}</span>
              </div>
              <div className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">~{routeData.estTrainText}</div>
            </div>
          </div>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-peacock-500 text-peacock-600 dark:text-teal-300 hover:bg-peacock-500 hover:text-white text-xs font-semibold transition"
          >
            <span>Open Turn-by-Turn GPS Navigation in Google Maps</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}
    </div>
  );
}
