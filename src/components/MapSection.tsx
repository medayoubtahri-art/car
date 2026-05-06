import { useState } from "react";
import { Map as MapIcon, Building2, Mountain, Clock, Users } from "lucide-react";
import LiveMap from "./LiveMap.tsx";
import { useI18n } from "@/i18n/I18nProvider.tsx";
import { initialBuses, routes as allRoutes, BusRoute, GOVERNORATE_CENTERS, GOVERNORATE_COORDINATES } from "@/data/mockData.ts";
import { cn } from "@/lib/utils";
import { useRouteMapFocus } from "@/contexts/RouteMapFocusProvider.tsx";

interface MapSectionProps {
  filteredRoutes?: BusRoute[];
  governorateId?: string;
}

const MapSection = ({ filteredRoutes, governorateId }: MapSectionProps) => {
  const { t, lang, dir } = useI18n();
  const { trackRequest } = useRouteMapFocus();

  const routes = filteredRoutes || allRoutes;
  const filteredBuses = initialBuses.filter(bus => routes.some(r => r.id === bus.routeId));

  const [mode, setMode] = useState<"city" | "region">("city");
  const [focusedBusId, setFocusedBusId] = useState<string | null>(null);
  const scrollMapIntoView = () => {
    requestAnimationFrame(() => {
      document.getElementById("live-map-container")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  return (
    <section id="map" className="py-20 bg-background" dir={dir}>
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-bold mb-4">
            <MapIcon className="w-3.5 h-3.5" />
            {t("map.title")}
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-foreground mb-3">
            {t(`gov.${governorateId || "gabes"}`)} — {t("map.title")}
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">{t("map.subtitle")}</p>
        </div>

        {/* Dual-Mode toggle */}
        <div className="flex flex-col items-center gap-3 mb-6">
          <div className="inline-flex items-center bg-secondary rounded-full p-1.5 shadow-soft">
            <button
              onClick={() => setMode("city")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-smooth ${
                mode === "city"
                  ? "bg-gradient-hero text-white shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Building2 className="w-4 h-4" />
              {t("map.mode.city")}
            </button>
            <button
              onClick={() => setMode("region")}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-smooth ${
                mode === "region"
                  ? "bg-gradient-hero text-white shadow-glow"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Mountain className="w-4 h-4" />
              {t("map.mode.region")}
            </button>
          </div>
          <p className="text-xs text-muted-foreground italic">✨ {t("map.mode.hint")}</p>
        </div>

        <div className="max-w-5xl mx-auto mb-6">
          <p className="mb-3 text-start text-sm font-semibold text-foreground">{t("map.busList.title")}</p>
          <div className="w-full overflow-x-auto rounded-2xl border border-border/60 bg-card/50 py-3 px-2 shadow-soft [-webkit-overflow-scrolling:touch]">
            <div className={cn("flex w-max gap-2 pb-1 px-1", dir === "rtl" && "flex-row-reverse")}>
              {filteredBuses.map((bus) => {
                const route = routes.find((r) => r.id === bus.routeId);
                const selected = focusedBusId === bus.id;
                const routeLineLabel =
                  lang === "ar"
                    ? `${t("map.popup.line")}\u00A0${bus.routeNumber}`
                    : `${t("schedule.line")}\u00A0${bus.routeNumber}`;
                return (
                  <button
                    key={bus.id}
                    type="button"
                    dir={dir}
                    onClick={() => {
                      setFocusedBusId((prev) => (prev === bus.id ? null : bus.id));
                      scrollMapIntoView();
                    }}
                    className={cn(
                      "inline-flex min-w-[148px] shrink-0 flex-col gap-2 rounded-xl border px-4 py-3 transition-smooth",
                      lang === "ar" ? "items-end text-end font-ar" : "items-start text-start font-fr",
                      selected
                        ? "border-primary bg-primary/10 shadow-soft ring-2 ring-primary/25"
                        : "border-border/80 bg-background hover:bg-secondary/80 hover:border-primary/40",
                    )}
                  >
                    <span className="flex w-full items-center gap-2">
                      <span className="min-w-0 flex-1 text-sm font-bold leading-snug text-foreground">{routeLineLabel}</span>
                      <span
                        className="flex h-9 min-w-[2rem] shrink-0 items-center justify-center rounded-lg text-xs font-extrabold text-white shadow-soft"
                        style={{ background: route ? `hsl(${route.color})` : undefined }}
                      >
                        {bus.routeNumber}
                      </span>
                    </span>
                    <div className="flex w-full items-center justify-between gap-1.5 border-t border-border/40 pt-2 text-[10px] font-bold text-muted-foreground/80">
                      <span className="flex items-center gap-1 shrink-0">
                        <Clock className="size-2.5" />
                        {bus.etaMin} {t("map.popup.min")}
                      </span>
                      <span className="h-1 w-1 rounded-full bg-border/60 shrink-0" />
                      <span className="flex items-center gap-1 shrink-0 truncate">
                        <Users className="size-2.5" />
                        {bus.occupancy}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div id="live-map-container" className="max-w-5xl mx-auto">
          <LiveMap 
            mode={mode} 
            focusedBusId={focusedBusId} 
            trackRequest={trackRequest} 
            filteredRoutes={routes}
            governorateId={governorateId}
          />
        </div>
      </div>
    </section>
  );
};

export default MapSection;
