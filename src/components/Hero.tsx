import { Bus, MapPin, Clock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { useI18n } from "@/i18n/I18nProvider.tsx";

interface HeroProps {
  governorateId?: string;
}

const Hero = ({ governorateId }: HeroProps) => {
  const { t } = useI18n();
  const govName = t(`gov.${governorateId || "gabes"}`);

  return (
    <section id="top" className="relative overflow-hidden">
      {/* Background gradient + decorative blobs */}
      <div className="absolute inset-0 bg-gradient-hero" />
      <div className="absolute top-20 -start-20 w-72 h-72 rounded-full bg-accent/30 blur-3xl float" />
      <div className="absolute bottom-10 -end-20 w-80 h-80 rounded-full bg-primary-glow/40 blur-3xl float" style={{ animationDelay: "2s" }} />

      <div className="relative container mx-auto px-4 pt-16 pb-24 md:pt-24 md:pb-32">
        <div className="max-w-3xl mx-auto text-center text-white">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border-white/30 text-xs font-semibold mb-6 fade-up">
            <span className="w-2 h-2 rounded-full bg-accent pulse-live" />
            {t("live")} {t("hero.badge").replace("🚌 ", "").replace(" Gabès", "")} {govName}
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold leading-[1.1] mb-6 fade-up" style={{ animationDelay: "0.1s" }}>
            {t("hero.title1")} {govName}
            <br />
            <span
              className="inline-block"
              style={{
                background: "var(--gradient-accent)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                WebkitTextFillColor: "transparent",
                color: "transparent",
              }}
            >
              {t("hero.title2")}
            </span>
          </h1>

          <p className="text-lg md:text-xl text-white/85 mb-10 max-w-2xl mx-auto fade-up" style={{ animationDelay: "0.2s" }}>
            {t("hero.subtitle")}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center fade-up" style={{ animationDelay: "0.3s" }}>
            <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 shadow-elegant text-base px-8 h-12 rounded-full font-bold">
              <a href="#map">
                <MapPin className="w-5 h-5" />
                {t("hero.cta1")}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20 backdrop-blur text-base px-8 h-12 rounded-full font-bold">
              <a href="#routes">
                <Bus className="w-5 h-5" />
                {t("hero.cta2")}
              </a>
            </Button>
          </div>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 max-w-4xl mx-auto mt-16 fade-up" style={{ animationDelay: "0.4s" }}>
          {[
            { icon: Bus, value: "27", label: t("stats.buses") },
            { icon: MapPin, value: "6", label: t("stats.routes") },
            { icon: Sparkles, value: "12K+", label: t("stats.passengers") },
            { icon: Clock, value: "98%", label: t("stats.accuracy") },
          ].map((s, i) => (
            <div key={i} className="glass rounded-2xl p-4 md:p-5 text-white">
              <s.icon className="w-5 h-5 mb-2 text-accent-glow" />
              <div className="text-2xl md:text-3xl font-extrabold">{s.value}</div>
              <div className="text-xs md:text-sm text-white/80 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Wave divider */}
      <svg viewBox="0 0 1440 80" className="w-full block" preserveAspectRatio="none">
        <path d="M0,40 C320,80 720,0 1440,40 L1440,80 L0,80 Z" fill="hsl(var(--background))" />
      </svg>
    </section>
  );
};

export default Hero;
