import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Bus, ArrowRight, Users, Navigation, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Badge } from "@/components/ui/badge.tsx";
import { useI18n } from "@/i18n/I18nProvider.tsx";
import Header from "@/components/Header.tsx";
import Footer from "@/components/Footer.tsx";
import HeroAnimatedBg from "@/components/HeroAnimatedBg.tsx";

const governorates = [
  { id: "tunis", nameKey: "gov.tunis", active: true },
  { id: "ariana", nameKey: "gov.ariana", active: true },
  { id: "ben_arous", nameKey: "gov.ben_arous", active: true },
  { id: "manouba", nameKey: "gov.manouba", active: true },
  { id: "nabeul", nameKey: "gov.nabeul", active: true },
  { id: "zaghouan", nameKey: "gov.zaghouan", active: true },
  { id: "bizerte", nameKey: "gov.bizerte", active: true },
  { id: "beja", nameKey: "gov.beja", active: true },
  { id: "jendouba", nameKey: "gov.jendouba", active: true },
  { id: "kef", nameKey: "gov.kef", active: true },
  { id: "siliana", nameKey: "gov.siliana", active: true },
  { id: "kairouan", nameKey: "gov.kairouan", active: true },
  { id: "kasserine", nameKey: "gov.kasserine", active: true },
  { id: "sidi_bouzid", nameKey: "gov.sidi_bouzid", active: true },
  { id: "sousse", nameKey: "gov.sousse", active: true },
  { id: "monastir", nameKey: "gov.monastir", active: true },
  { id: "mahdia", nameKey: "gov.mahdia", active: true },
  { id: "sfax", nameKey: "gov.sfax", active: true },
  { id: "gafsa", nameKey: "gov.gafsa", active: true },
  { id: "tozeur", nameKey: "gov.tozeur", active: true },
  { id: "kebili", nameKey: "gov.kebili", active: true },
  { id: "gabes", nameKey: "gov.gabes", active: true },
  { id: "medenine", nameKey: "gov.medenine", active: true },
  { id: "tataouine", nameKey: "gov.tataouine", active: true },
];

const Landing = () => {
  const { t, dir, lang } = useI18n();
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  // Sort governorates to feature Gabès and Sfax at the top
  const featuredIds = ["gabes", "sfax"];
  const sortedGovernorates = [...governorates].sort((a, b) => {
    const aFeatured = featuredIds.includes(a.id);
    const bFeatured = featuredIds.includes(b.id);
    if (aFeatured && !bFeatured) return -1;
    if (!aFeatured && bFeatured) return 1;
    return 0;
  });

  const filtered = sortedGovernorates.filter((g) => {
    const name = t(g.nameKey).toLowerCase();
    return name.includes(query.toLowerCase());
  });

  const handleNavigate = (govId: string) => {
    navigate(`/dashboard/${govId}`);
  };

  const handleNearestStation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(() => {
        // Logic for finding nearest station would go here
        navigate("/dashboard/sfax"); // Default for now
      });
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      
      <main className="flex-1" dir={dir}>
        {/* Hero Section */}
        <section className="relative overflow-hidden py-16 md:py-24 bg-gradient-hero text-white">
          <HeroAnimatedBg />

          <div className="absolute top-20 -start-20 w-72 h-72 rounded-full bg-accent/30 blur-3xl float" />
          <div className="absolute bottom-10 -end-20 w-80 h-80 rounded-full bg-primary-glow/40 blur-3xl float" style={{ animationDelay: "2s" }} />
          
          <div className="container mx-auto px-4 relative z-10 text-center">
            <h1 className="text-4xl md:text-6xl font-extrabold mb-6 fade-up">
              {t("landing.title")}
            </h1>
            <p className="text-lg md:text-xl text-white/85 mb-8 max-w-2xl mx-auto fade-up" style={{ animationDelay: "0.1s" }}>
              {t("landing.subtitle")}
            </p>

            {/* Live Stats */}
            <div className="flex flex-wrap justify-center gap-4 md:gap-8 mb-10 fade-up" style={{ animationDelay: "0.2s" }}>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full glass border-white/20">
                <Bus className="w-4 h-4 text-accent" />
                <span className="text-sm font-bold">{t("landing.stats.buses")}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full glass border-white/20">
                <Users className="w-4 h-4 text-accent" />
                <span className="text-sm font-bold">{t("landing.stats.active")}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full glass border-white/20">
                <Sparkles className="w-4 h-4 text-accent" />
                <span className="text-sm font-bold">{t("landing.stats.today")}</span>
              </div>
            </div>

            {/* Search + Nearest Station */}
            <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center gap-3 fade-up" style={{ animationDelay: "0.3s" }}>
              <div className="relative flex-1 w-full">
                <Search className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground ${dir === "rtl" ? "right-4" : "left-4"}`} />
                <Input
                  type="text"
                  placeholder={t("landing.search")}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className={`h-14 rounded-full text-base bg-white text-foreground shadow-elegant border-none ${dir === "rtl" ? "pr-12 pl-4 text-right" : "pl-12 pr-4"}`}
                />
              </div>
              <Button
                onClick={handleNearestStation}
                className="h-14 px-6 rounded-full glass border-white/30 text-white hover:bg-white/20 font-bold shrink-0 gap-2 w-full sm:w-auto"
              >
                <Navigation className="w-5 h-5" />
                {t("landing.nearest")}
              </Button>
            </div>
          </div>

          {/* Wave divider */}
          <div className="absolute bottom-0 left-0 w-full overflow-hidden leading-[0]">
            <svg viewBox="0 0 1440 80" className="relative block w-full h-[80px]" preserveAspectRatio="none">
              <path d="M0,40 C320,80 720,0 1440,40 L1440,80 L0,80 Z" fill="hsl(var(--background))" />
            </svg>
          </div>
        </section>

        {/* Governorates Grid */}
        <section className="py-16 container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((gov, i) => (
              <div
                key={gov.id}
                onClick={() => gov.active && handleNavigate(gov.id)}
                className={`group relative overflow-hidden rounded-3xl border p-6 transition-bounce fade-up ${
                  gov.active 
                    ? "bg-gradient-card border-primary/20 shadow-soft hover:shadow-elegant hover:-translate-y-1 cursor-pointer" 
                    : "bg-secondary/20 border-transparent opacity-70"
                }`}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-soft ${gov.active ? "bg-primary text-white" : "bg-muted text-muted-foreground"}`}>
                    {gov.active ? <Bus className="w-6 h-6" /> : <MapPin className="w-6 h-6" />}
                  </div>
                  {gov.active ? (
                    <Badge variant="outline" className="bg-success/10 text-success border-success/20 animate-pulse">
                      Live
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-[10px] font-bold">
                      {t("landing.comingSoon")}
                    </Badge>
                  )}
                </div>

                <h3 className="font-bold text-xl text-foreground mb-2">
                  {t(gov.nameKey)}
                </h3>
                
                {gov.active && (
                  <div className="flex items-center gap-2 text-sm text-primary font-semibold mt-4 group-hover:gap-3 transition-all">
                    {t("landing.select")}
                    <ArrowRight className={`w-4 h-4 ${dir === "rtl" ? "rotate-180" : ""}`} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Landing;
