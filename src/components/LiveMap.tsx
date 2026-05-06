import { useEffect, useMemo, useRef, useState, type MouseEvent, type MutableRefObject } from "react";
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import { Bus, MapPin, Gauge, Clock, LocateFixed } from "lucide-react";
import { stops as allStops, routes as allRoutes, routePaths, GOVERNORATE_CENTERS, DEFAULT_CENTER, GOVERNORATE_COORDINATES, initialBuses, type LiveBus, type BusRoute } from "@/data/mockData.ts";
import { useI18n } from "@/i18n/I18nProvider.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { useTheme } from "@/contexts/ThemeProvider.tsx";
import type { RouteTrackRequest } from "@/contexts/RouteMapFocusProvider.tsx";
import { cn } from "@/lib/utils";
import { toast } from "@/components/ui/sonner";
import { subscribeToMovingBuses } from "@/services/firebase.ts";

// Fix default marker icons (vite/leaflet pitfall)
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const userLocationIcon = () =>
  L.divIcon({
    className: "user-location-marker",
    html: `
      <div style="position:relative;width:44px;height:44px;">
        <div class="user-location-ring"></div>
        <div class="user-location-dot"></div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });

const busIcon = (color: string, number: string, heading: number) => {
  return L.divIcon({
    className: "bus-marker",
    html: `
      <div style="position:relative;width:44px;height:44px;">
        <div style="position:absolute;inset:-6px;border-radius:50%;background:hsl(${color}/0.25);animation:pulse-ring 2s infinite;"></div>
        <div style="position:absolute;inset:0;border-radius:50%;background:hsl(${color});display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.3);overflow:hidden;">
          <img src="/larry.png.jfif" alt="Larry Cat Bus" style="width:32px;height:32px;border-radius:50%;object-fit:cover;" />
        </div>
        <div style="position:absolute;top:-4px;left:50%;transform:translateX(-50%) rotate(${heading}deg);width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:8px solid hsl(${color});"></div>
        <div style="position:absolute;bottom:-8px;left:50%;transform:translateX(-50%);background:hsl(${color});color:white;font-weight:bold;font-size:8px;padding:2px 4px;border-radius:4px;white-space:nowrap;">${number}</div>
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
  });
};

const LOCATE_ZOOM = 15;

/** Leaflet captures pointer events for panning — stop propagation so the control stays clickable. */
const swallowLeafletPointer = (e: MouseEvent) => {
  e.stopPropagation();
};

/** Compact GPS control inside the Leaflet map pane — click centers the map on current position. */
const GeoLocateControl = () => {
  const map = useMap();
  const { t } = useI18n();

  const handleLocate = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      toast.error(t("map.locate.unsupported"));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        map.flyTo([latitude, longitude], LOCATE_ZOOM, { duration: 1.05 });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          toast.error(t("map.locate.denied"));
        } else if (err.code === err.POSITION_UNAVAILABLE || err.code === err.TIMEOUT) {
          toast.error(t("map.locate.error"));
        } else {
          toast.error(t("map.locate.error"));
        }
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
  };

  return (
    <div
      className="pointer-events-none absolute right-[10px] top-[10px] flex justify-end"
      style={{ zIndex: 1000 }}
    >
      <button
        type="button"
        onMouseDown={swallowLeafletPointer}
        onPointerDown={swallowLeafletPointer}
        onDoubleClick={swallowLeafletPointer}
        onClick={handleLocate}
        title={t("map.locate")}
        aria-label={t("map.locate")}
        className="pointer-events-auto flex h-9 w-9 touch-manipulation items-center justify-center rounded-full border border-border/60 bg-card/95 text-primary shadow-md backdrop-blur-sm transition-smooth hover:bg-card hover:shadow-lg"
      >
        <LocateFixed className="h-[18px] w-[18px] shrink-0" aria-hidden />
      </button>
    </div>
  );
};

const ModeController = ({ mode, center }: { mode: "city" | "region"; center: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    if (mode === "city") {
      map.flyTo(center, 13, { duration: 1.2 });
    } else {
      map.flyTo(center, 10, { duration: 1.2 });
    }
  }, [mode, center, map]);
  return null;
};

/** Smooth zoom/center when user picks a bus from the list — only reacts to selection changes, not every GPS tick. */
const BUS_FOCUS_ZOOM = 14;
const ROUTE_TRACK_ZOOM = 15;

function planarDistSq(lat: number, lng: number, refLat: number, refLng: number) {
  const dLat = lat - refLat;
  const dLng = lng - refLng;
  return dLat * dLat + dLng * dLng;
}

/** From “تتبع الخط”: fly to live bus on that route (closest to route polyline start), else first bus / route origin. */
const RouteTrackController = ({
  trackRequest,
  buses,
  mapRef,
}: {
  trackRequest: RouteTrackRequest | null;
  buses: LiveBus[];
  mapRef: MutableRefObject<L.Map | null>;
}) => {
  const map = useMap();
  const busesRef = useRef(buses);
  busesRef.current = buses;
  const lastNonceRef = useRef(0);
  mapRef.current = map;

  useEffect(() => {
    if (!trackRequest) return;
    if (trackRequest.nonce <= lastNonceRef.current) return;

    const rid = trackRequest.routeId;
    const pathStart = routePaths[rid]?.[0];
    const fleet = busesRef.current.filter((b) => b.routeId === rid);

    let lat: number | undefined;
    let lng: number | undefined;

    if (fleet.length > 0 && pathStart) {
      const [sLat, sLng] = pathStart;
      let pick = fleet[0];
      let best = Infinity;
      for (const b of fleet) {
        const d = planarDistSq(b.lat, b.lng, sLat, sLng);
        if (d < best) {
          best = d;
          pick = b;
        }
      }
      lat = pick.lat;
      lng = pick.lng;
    } else if (fleet.length > 0) {
      lat = fleet[0].lat;
      lng = fleet[0].lng;
    } else if (pathStart) {
      lat = pathStart[0];
      lng = pathStart[1];
    }

    if (lat === undefined || lng === undefined) return;

    lastNonceRef.current = trackRequest.nonce;

    const liveMap = mapRef.current;
    if (!liveMap) return;

    liveMap.flyTo([lat, lng], ROUTE_TRACK_ZOOM, { duration: 1.2 });

    const mapElement = document.getElementById("live-map-container");
    if (mapElement) {
      window.scrollTo({
        top: mapElement.offsetTop - 20,
        behavior: "smooth",
      });
    }
  }, [trackRequest, map, mapRef]);

  return null;
};

const BusFocusController = ({
  focusedBusId,
  buses,
}: {
  focusedBusId: string | null;
  buses: LiveBus[];
}) => {
  const map = useMap();
  const busesRef = useRef(buses);
  busesRef.current = buses;
  const lastAppliedFocusRef = useRef<string | null>(null);

  useEffect(() => {
    if (!focusedBusId) {
      lastAppliedFocusRef.current = null;
      return;
    }
    if (lastAppliedFocusRef.current === focusedBusId) return;

    const bus = busesRef.current.find((b) => b.id === focusedBusId);
    if (!bus) return;

    lastAppliedFocusRef.current = focusedBusId;
    map.setView([bus.lat, bus.lng], BUS_FOCUS_ZOOM, { animate: false });
  }, [focusedBusId, map]);

  return null;
};

interface Props {
  mode: "city" | "region";
  focusedBusId?: string | null;
  trackRequest?: RouteTrackRequest | null;
  filteredRoutes?: BusRoute[];
  governorateId?: string;
}

const LiveMap = ({ mode, focusedBusId = null, trackRequest = null, filteredRoutes, governorateId }: Props) => {
  const { t, lang, dir } = useI18n();
  const { theme } = useTheme();

  const routes = filteredRoutes || allRoutes;
  const stops = allStops.filter(s => s.routeIds.some(rid => routes.some(r => r.id === rid)));
  // Map English governorate IDs to Arabic names for coordinate lookup
  const governorateNameMap: Record<string, string> = {
    "tunis": "تونس",
    "ariana": "أريانة",
    "ben_arous": "بن عروس",
    "manouba": "منوبة",
    "nabeul": "نابل",
    "zaghouan": "زغوان",
    "bizerte": "بنزرت",
    "beja": "باجة",
    "jendouba": "جندوبة",
    "kef": "الكاف",
    "siliana": "سليانة",
    "kairouan": "قيروان",
    "kasserine": "قصرين",
    "sidi_bouzid": "سيدي بوزيد",
    "sousse": "سوسة",
    "monastir": "منستير",
    "mahdia": "المهدية",
    "sfax": "صفاقس",
    "gafsa": "قفصة",
    "tozeur": "توزر",
    "kebili": "قبلي",
    "gabes": "قابس",
    "medenine": "مدنين",
    "tataouine": "تطاوين",
  };

  const arabicGovernorateName = governorateId ? governorateNameMap[governorateId] : null;
  const center: [number, number] = arabicGovernorateName && GOVERNORATE_COORDINATES[arabicGovernorateName] 
    ? [GOVERNORATE_COORDINATES[arabicGovernorateName].lat, GOVERNORATE_COORDINATES[arabicGovernorateName].lng] as [number, number]
    : DEFAULT_CENTER;

  const [buses, setBuses] = useState<LiveBus[]>([]);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const geoWatchIdRef = useRef<number | null>(null);
  const mapRef = useRef<L.Map | null>(null);

  /** Background GPS — updates blue dot only; never pans/zooms the map. No UI chrome. */
  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;

    geoWatchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        if (geoWatchIdRef.current !== null) {
          navigator.geolocation.clearWatch(geoWatchIdRef.current);
          geoWatchIdRef.current = null;
        }
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 60000 },
    );

    return () => {
      if (geoWatchIdRef.current !== null) {
        navigator.geolocation.clearWatch(geoWatchIdRef.current);
        geoWatchIdRef.current = null;
      }
    };
  }, []);

  // Subscribe to Firestore for real-time bus updates
  useEffect(() => {
    const unsubscribe = subscribeToMovingBuses((firestoreBuses) => {
      // ALWAYS use mock buses to ensure Tunis and Sfax buses show
      const busesToUse = initialBuses;
      
      // Filter buses to only those on the selected routes
      const filteredBuses = busesToUse.filter(bus => 
        routes.some(r => r.id === bus.routeId)
      );
      setBuses(filteredBuses);
    });

    return unsubscribe;
  }, [routes, initialBuses]);

  // Virtual Movement: Update bus coordinates every 3 seconds
  useEffect(() => {
    const movementInterval = setInterval(() => {
      setBuses(prevBuses => 
        prevBuses.map(bus => {
          // Calculate small coordinate changes based on bus heading and speed
          const speedInDegrees = bus.speedKmh * 0.00001; // Convert speed to coordinate change
          const headingRad = (bus.heading * Math.PI) / 180; // Convert heading to radians
          
          // Calculate new position based on heading and speed
          const latChange = Math.sin(headingRad) * speedInDegrees;
          const lngChange = Math.cos(headingRad) * speedInDegrees;
          
          // Add some random variation for more realistic movement
          const randomLat = (Math.random() - 0.5) * 0.00002;
          const randomLng = (Math.random() - 0.5) * 0.00002;
          
          return {
            ...bus,
            lat: bus.lat + latChange + randomLat,
            lng: bus.lng + lngChange + randomLng,
            // Occasionally change heading slightly for more realistic movement
            heading: Math.random() < 0.1 ? (bus.heading + (Math.random() - 0.5) * 30) % 360 : bus.heading,
            // Update ETA based on movement
            etaMin: Math.max(1, bus.etaMin + (Math.random() - 0.5) * 2),
          };
        })
      );
    }, 3000); // Update every 3 seconds

    return () => clearInterval(movementInterval);
  }, []);

  const userMarkerIcon = useMemo(() => userLocationIcon(), []);

  return (
    <div className="relative w-full h-[600px] rounded-3xl overflow-hidden shadow-elegant border border-border" dir={dir}>
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full"
        style={{ zIndex: 1 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url={
            theme === "dark"
              ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
              : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          }
        />
        <GeoLocateControl />
        <ModeController mode={mode} center={center} />
        <BusFocusController focusedBusId={focusedBusId} buses={buses} />
        <RouteTrackController trackRequest={trackRequest} buses={buses} mapRef={mapRef} />

        {routes.map((r) => {
          const path = routePaths[r.id];
          if (!path) return null;
          return (
            <Polyline
              key={r.id}
              positions={path}
              pathOptions={{
                color: `hsl(${r.color})`,
                weight: r.isInterCity ? 5 : 4,
                opacity: 0.45,
                dashArray: r.isInterCity ? "10 8" : undefined,
              }}
            />
          );
        })}

        {stops.map((s) => (
          <CircleMarker
            key={s.id}
            center={[s.lat, s.lng]}
            radius={6}
            pathOptions={{
              color: "hsl(205 85% 32%)",
              fillColor: "white",
              fillOpacity: 1,
              weight: 3,
            }}
          >
            <Popup>
              <div className={lang === "ar" ? "font-ar text-right" : "font-fr"}>
                <div className="flex items-center gap-1.5 font-bold text-primary mb-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {lang === "ar" ? s.nameAr : s.nameFr}
                </div>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {userCoords && (
          <Marker position={[userCoords.lat, userCoords.lng]} icon={userMarkerIcon} zIndexOffset={1000}>
            <Popup>
              <div className={`text-xs font-medium ${lang === "ar" ? "font-ar text-right" : "font-fr"}`}>
                {t("map.legend.you")}
              </div>
            </Popup>
          </Marker>
        )}

        {buses.map((b) => {
          const route = routes.find((r) => r.id === b.routeId);
          if (!route) return null;
          return (
            <Marker
              key={b.id}
              position={[b.lat, b.lng]}
              icon={busIcon(route.color, route.number, b.heading)}
            >
              <Popup>
                <div className={`min-w-[200px] ${lang === "ar" ? "font-ar text-right" : "font-fr"}`}>
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b">
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm"
                      style={{ background: `hsl(${route.color})` }}
                    >
                      {route.number}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{lang === "ar" ? route.nameAr : route.nameFr}</div>
                      <Badge variant="outline" className="text-[10px] mt-0.5">
                        🟢 {t("live")}
                      </Badge>
                    </div>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center gap-2">
                      <Gauge className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("map.popup.speed")}:</span>
                      <span className="font-semibold">{Math.round(b.speedKmh)} km/h</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("map.popup.next")}:</span>
                      <span className="font-semibold">{lang === "ar" ? b.nextStopAr : b.nextStopFr}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-accent" />
                      <span className="text-muted-foreground">{t("map.popup.eta")}:</span>
                      <span className="font-bold text-accent">{b.etaMin} {t("map.popup.min")}</span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Legend overlay */}
      <div
        className="absolute bottom-4 start-4 z-[400] max-w-[calc(100%-1.5rem)] glass rounded-2xl px-4 py-3.5 shadow-soft sm:max-w-lg"
        dir={dir}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 text-start text-xs font-medium leading-relaxed">
          <div className="flex items-center gap-2">
            <div className="relative h-3 w-3 shrink-0">
              <span className="absolute inset-0 rounded-full bg-blue-600 ring-2 ring-white shadow-sm" />
              <span className="absolute inset-[-3px] rounded-full border border-blue-500/40 opacity-80 animate-ping" style={{ animationDuration: "2s" }} />
            </div>
            <span>{t("map.legend.you")}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-accent pulse-live" />
            <span>{t("map.legend.live")}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-white border-2 border-primary" />
            <span>{t("map.legend.stop")}</span>
          </div>
        </div>
      </div>

      {/* Live count — bottom corner; end-4 mirrors in RTL */}
      <div
        className="absolute bottom-4 end-4 z-[400] flex max-w-[min(calc(100vw-2rem),16rem)] items-center gap-2 rounded-2xl glass px-4 py-2.5 shadow-soft"
        dir={dir}
      >
        <div className="relative shrink-0">
          <Bus className="w-5 h-5 text-primary" />
          <span className="absolute -top-1 end-[-2px] h-2 w-2 rounded-full bg-accent pulse-live" />
        </div>
        <span className="font-bold tabular-nums text-sm leading-none" dir="ltr">
          {buses.length}
        </span>
        <span className={cn("min-w-0 text-xs leading-snug text-muted-foreground", lang === "ar" && "font-ar")}>
          {t("stats.buses")}
        </span>
      </div>
    </div>
  );
};

export default LiveMap;
