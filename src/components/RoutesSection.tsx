import { useState, type MouseEvent } from "react";
import { Search, Bus, ArrowRight, Clock, Users, CalendarClock } from "lucide-react";
import { Input } from "@/components/ui/input.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs.tsx";
import { routes as allRoutes, BusRoute } from "@/data/mockData.ts";
import { useI18n } from "@/i18n/I18nProvider.tsx";
import { useRouteMapFocus } from "@/contexts/RouteMapFocusProvider.tsx";
import ScheduleTable from "@/components/ScheduleTable.tsx";

interface RoutesSectionProps {
  filteredRoutes?: BusRoute[];
}

const RoutesSection = ({ filteredRoutes }: RoutesSectionProps) => {
  const { t, lang, dir } = useI18n();
  const { requestTrackRoute } = useRouteMapFocus();
  const [query, setQuery] = useState("");

  const routes = filteredRoutes || allRoutes;

  const handleTrackRouteClick = (event: MouseEvent<HTMLButtonElement>, routeId: string) => {
    event.preventDefault();
    requestTrackRoute(routeId);
  };

  const filtered = routes.filter((r) => {
    const q = query.toLowerCase();
    return (
      r.number.includes(q) ||
      r.nameAr.toLowerCase().includes(q) ||
      r.nameFr.toLowerCase().includes(q) ||
      r.fromFr.toLowerCase().includes(q) ||
      r.toFr.toLowerCase().includes(q)
    );
  });

  return (
    <section id="routes" className="py-20 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/15 text-accent text-xs font-bold mb-4">
            <Bus className="w-3.5 h-3.5" />
            {t("routes.title")}
          </div>
          <h2 className="text-3xl md:text-5xl font-extrabold text-foreground mb-3">{t("routes.title")}</h2>
          <p className="text-muted-foreground text-lg">{t("routes.subtitle")}</p>
        </div>

        <Tabs defaultValue="lines" className="w-full">
          <TabsList className="mx-auto mb-8 flex w-fit rounded-full bg-secondary p-1 h-auto">
            <TabsTrigger value="lines" className="rounded-full px-5 py-2 text-sm font-semibold gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-soft">
              <Bus className="w-4 h-4" />
              {t("routes.tab.lines")}
            </TabsTrigger>
            <TabsTrigger value="schedule" className="rounded-full px-5 py-2 text-sm font-semibold gap-2 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-soft">
              <CalendarClock className="w-4 h-4" />
              {t("routes.tab.schedule")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="lines">
            {/* Search */}
            <div className="max-w-xl mx-auto mb-10 relative">
              <Search className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground ${dir === "rtl" ? "right-4" : "left-4"}`} />
              <Input
                type="text"
                placeholder={t("routes.search")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={`h-14 rounded-full text-base bg-card shadow-soft border-border/60 ${dir === "rtl" ? "pr-12 pl-4 text-right" : "pl-12 pr-4"}`}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((r, i) => (
                <div
                  key={r.id}
                  className="group relative overflow-hidden rounded-3xl bg-gradient-card border border-border p-6 shadow-soft hover:shadow-elegant hover:-translate-y-1 transition-bounce fade-up"
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <div className="absolute top-0 inset-x-0 h-1.5" style={{ background: `hsl(${r.color})` }} />

                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl shadow-soft"
                      style={{ background: `hsl(${r.color})` }}
                    >
                      {r.number}
                    </div>
                    {r.isInterCity && (
                      <Badge variant="outline" className="text-[10px] font-bold border-accent/40 text-accent bg-accent/10">
                        🌍 Inter-cités
                      </Badge>
                    )}
                  </div>

                  <h3 className="font-bold text-lg text-foreground mb-1">
                    {lang === "ar" ? r.nameAr : r.nameFr}
                  </h3>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                    <span>{lang === "ar" ? r.fromAr : r.fromFr}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 rtl:rotate-180" />
                    <span className="truncate">{lang === "ar" ? r.toAr : r.toFr}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs mb-5 pb-5 border-b border-border/60">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-success" />
                      <span className="font-bold text-success">{r.activeBuses}</span>
                      <span className="text-muted-foreground">{t("routes.activeBuses")}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                      <span className="text-muted-foreground">{t("routes.frequency")}</span>
                      <span className="font-bold text-foreground">{r.frequencyMin} min</span>
                    </div>
                  </div>

                  <Button
                    type="button"
                    className="w-full rounded-full font-semibold"
                    variant="secondary"
                    onClick={(event) => handleTrackRouteClick(event, r.id)}
                  >
                    {t("routes.track")}
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="schedule">
            <ScheduleTable filteredRoutes={filtered} />
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
};

export default RoutesSection;
