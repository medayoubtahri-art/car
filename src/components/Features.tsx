import { Radio, Clock, Layers, Coins } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider.tsx";

const Features = () => {
  const { t } = useI18n();

  const features = [
    { icon: Radio, key: "feature1", color: "from-primary to-primary-glow" },
    { icon: Clock, key: "feature2", color: "from-accent to-accent-glow" },
    { icon: Layers, key: "feature3", color: "from-success to-primary-glow" },
    { icon: Coins, key: "feature4", color: "from-accent to-primary" },
  ];

  return (
    <section id="about" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-extrabold text-foreground mb-3">{t("features.title")}</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">{t("features.subtitle")}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f, i) => (
            <div
              key={f.key}
              className="group relative p-6 rounded-3xl bg-gradient-card border border-border hover:border-primary/30 shadow-soft hover:shadow-elegant transition-bounce fade-up"
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-4 shadow-glow group-hover:scale-110 transition-bounce`}>
                <f.icon className="w-6 h-6 text-white" strokeWidth={2.5} />
              </div>
              <h3 className="font-bold text-lg mb-2 text-foreground">{t(`${f.key}.title`)}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{t(`${f.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;
