import { Smartphone, Globe, Bus } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { useI18n } from "@/i18n/I18nProvider.tsx";

const CTA = () => {
  const { t } = useI18n();

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-hero p-10 md:p-16 text-center text-white shadow-elegant">
          <div className="absolute -top-20 -end-20 w-64 h-64 rounded-full bg-accent/30 blur-3xl" />
          <div className="absolute -bottom-20 -start-20 w-72 h-72 rounded-full bg-primary-glow/40 blur-3xl" />

          <div className="relative">
            <div className="inline-flex w-16 h-16 rounded-2xl glass items-center justify-center mb-5 float">
              <Bus className="w-8 h-8 text-white" strokeWidth={2.5} />
            </div>
            <h2 className="text-3xl md:text-5xl font-extrabold mb-4">{t("cta.title")}</h2>
            <p className="text-lg text-white/85 mb-8 max-w-xl mx-auto">{t("cta.subtitle")}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="bg-white text-primary hover:bg-white/90 rounded-full px-8 h-12 font-bold shadow-elegant">
                <Smartphone className="w-5 h-5" />
                {t("cta.download")}
              </Button>
              <Button size="lg" variant="outline" className="border-white/40 bg-white/10 hover:bg-white/20 text-white backdrop-blur rounded-full px-8 h-12 font-bold">
                <Globe className="w-5 h-5" />
                {t("cta.web")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTA;
