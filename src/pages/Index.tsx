import { useParams } from "react-router-dom";
import Header from "@/components/Header.tsx";
import Hero from "@/components/Hero.tsx";
import MapSection from "@/components/MapSection.tsx";
import RoutesSection from "@/components/RoutesSection.tsx";
import Features from "@/components/Features.tsx";
import CTA from "@/components/CTA.tsx";
import Footer from "@/components/Footer.tsx";
import { useI18n } from "@/i18n/I18nProvider.tsx";
import { routes } from "@/data/mockData.ts";

const Index = () => {
  const { dir } = useI18n();
  const { governorateId } = useParams();
  
  // Filter routes based on governorateId
  // Support all 24 governorates with their specific route patterns
  const filteredRoutes = routes.filter(r => {
    if (!governorateId) return true; // Show all routes if no governorate specified
    
    // Map governorate IDs to route patterns
    const routePatterns: Record<string, string[]> = {
      "gabes": ["L"], // Gabès routes start with 'L'
      "sfax": ["S"], // Sfax routes start with 'S'
      "tunis": ["T"], // Tunis routes start with 'T'
      "ariana": ["A"], // Ariana routes start with 'A'
      "ben_arous": ["B"], // Ben Arous routes start with 'B'
      "manouba": ["M"], // Manouba routes start with 'M'
      "nabeul": ["N"], // Nabeul routes start with 'N'
      "zaghouan": ["Z"], // Zaghouan routes start with 'Z'
      "bizerte": ["BZ"], // Bizerte routes start with 'BZ'
      "beja": ["BJ"], // Béja routes start with 'BJ'
      "jendouba": ["J"], // Jendouba routes start with 'J'
      "kef": ["K"], // Le Kef routes start with 'K'
      "siliana": ["SL"], // Siliana routes start with 'SL'
      "kairouan": ["KR"], // Kairouan routes start with 'KR'
      "kasserine": ["KS"], // Kasserine routes start with 'KS'
      "sidi_bouzid": ["SB"], // Sidi Bouzid routes start with 'SB'
      "sousse": ["SO"], // Sousse routes start with 'SO'
      "monastir": ["MO"], // Monastir routes start with 'MO'
      "mahdia": ["MH"], // Mahdia routes start with 'MH'
      "gafsa": ["GF"], // Gafsa routes start with 'GF'
      "tozeur": ["TZ"], // Tozeur routes start with 'TZ'
      "kebili": ["KB"], // Kebili routes start with 'KB'
      "medenine": ["MD"], // Medenine routes start with 'MD'
      "tataouine": ["TT"], // Tataouine routes start with 'TT'
    };
    
    const patterns = routePatterns[governorateId];
    if (!patterns) return false; // No routes for this governorate
    
    return patterns.some(pattern => r.id.startsWith(pattern));
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main dir={dir}>
        <Hero governorateId={governorateId} />
        <MapSection filteredRoutes={filteredRoutes} governorateId={governorateId} />
        <RoutesSection filteredRoutes={filteredRoutes} />
        <Features />
        <CTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
