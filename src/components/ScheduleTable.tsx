import { Clock, ArrowRight } from "lucide-react";
import { routes as allRoutes, type BusRoute } from "@/data/mockData.ts";
import { useI18n } from "@/i18n/I18nProvider.tsx";
import { Badge } from "@/components/ui/badge.tsx";

const SERVICE_START_MIN = 6 * 60; // 06:00
const SERVICE_END_MIN = 22 * 60; // 22:00

const formatTime = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

const generateDepartures = (frequencyMin: number) => {
  const out: string[] = [];
  for (let t = SERVICE_START_MIN; t <= SERVICE_END_MIN; t += frequencyMin) {
    out.push(formatTime(t));
  }
  return out;
};

interface ScheduleTableProps {
  filteredRoutes?: BusRoute[];
}

const ScheduleTable = ({ filteredRoutes }: ScheduleTableProps) => {
  const { t, lang } = useI18n();
  const routes = filteredRoutes || allRoutes;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {routes.map((r, i) => {
        const departures = generateDepartures(r.frequencyMin);
        return (
          <div
            key={r.id}
            className="rounded-3xl bg-card border border-border p-6 shadow-soft fade-up"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border/60">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-extrabold text-lg shadow-soft shrink-0"
                style={{ background: `hsl(${r.color})` }}
              >
                {r.number}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-bold text-base text-foreground truncate">
                  {lang === "ar" ? r.nameAr : r.nameFr}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                  <span className="truncate">{lang === "ar" ? r.fromAr : r.fromFr}</span>
                  <ArrowRight className="w-3 h-3 shrink-0 rtl:rotate-180" />
                  <span className="truncate">{lang === "ar" ? r.toAr : r.toFr}</span>
                </div>
              </div>
              {r.isInterCity && (
                <Badge variant="outline" className="text-[10px] font-bold border-accent/40 text-accent bg-accent/10 shrink-0">
                  🌍
                </Badge>
              )}
            </div>

            {/* Meta row */}
            <div className="grid grid-cols-3 gap-2 mb-4 text-xs">
              <div className="rounded-xl bg-secondary/60 p-2.5">
                <div className="text-muted-foreground mb-0.5">{t("schedule.first")}</div>
                <div className="font-bold text-foreground tabular-nums" dir="ltr">
                  {departures[0]}
                </div>
              </div>
              <div className="rounded-xl bg-secondary/60 p-2.5">
                <div className="text-muted-foreground mb-0.5">{t("schedule.last")}</div>
                <div className="font-bold text-foreground tabular-nums" dir="ltr">
                  {departures[departures.length - 1]}
                </div>
              </div>
              <div className="rounded-xl bg-secondary/60 p-2.5">
                <div className="text-muted-foreground mb-0.5">{t("schedule.frequency")}</div>
                <div className="font-bold text-primary flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {r.frequencyMin}m
                </div>
              </div>
            </div>

            {/* Departure times grid */}
            <div className="text-xs text-muted-foreground mb-2 font-semibold">
              {t("schedule.departures")}
            </div>
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5 max-h-48 overflow-y-auto pr-1">
              {departures.map((time) => (
                <div
                  key={time}
                  className="text-center py-1.5 rounded-lg bg-secondary/50 text-xs font-semibold tabular-nums text-foreground hover:bg-primary hover:text-primary-foreground transition-smooth cursor-default"
                  dir="ltr"
                >
                  {time}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ScheduleTable;
