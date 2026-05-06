import { Bus } from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider.tsx";

const Footer = () => {
  const { t } = useI18n();
  return (
    <footer className="bg-foreground text-background py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center">
              <Bus className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-bold">{t("app.name")}</div>
              <div className="text-xs text-background/60">{t("footer.tagline")}</div>
            </div>
          </div>
          <div className="text-xs text-background/60">
            © 2026 SmartCar Tunis — {t("footer.rights")}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
