import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Lang = "ar" | "fr";

type Translations = Record<string, { ar: string; fr: string }>;

const translations: Translations = {
  // Header
  "app.name": { ar: "سمارت كار تونس", fr: "SmartCar Tunis" },
  "app.tagline": { ar: "نقل ذكي • مدينة ذكية", fr: "Transport intelligent • Ville intelligente" },
  "nav.live": { ar: "البث المباشر", fr: "En direct" },
  "nav.routes": { ar: "الخطوط", fr: "Lignes" },
  "nav.about": { ar: "حول", fr: "À propos" },
  "nav.signin": { ar: "حسابي", fr: "Mon compte" },
  "nav.back": { ar: "رجوع", fr: "Retour" },

  // Hero
  "hero.badge": { ar: "🚌 الآن مباشر في قابس", fr: "🚌 En direct à Gabès" },
  "hero.title1": { ar: "تتبع باصك", fr: "Suivez votre bus" },
  "hero.title2": { ar: "في الزمن الحقيقي", fr: "en temps réel" },
  "hero.subtitle": {
    ar: "نظام GPS متكامل يعرض موقع كل باص لحظة بلحظة. ودّع الانتظار في المحطات.",
    fr: "Un système GPS intégré qui affiche la position de chaque bus à la seconde près. Fini l'attente aux arrêts.",
  },
  "hero.cta1": { ar: "افتح الخريطة المباشرة", fr: "Ouvrir la carte en direct" },
  "hero.cta2": { ar: "اكتشف الخطوط", fr: "Découvrir les lignes" },

  // Stats
  "stats.buses": { ar: "حافلات نشطة", fr: "Bus actifs" },
  "stats.routes": { ar: "خط مغطى", fr: "Lignes couvertes" },
  "stats.passengers": { ar: "راكب يومياً", fr: "Voyageurs/jour" },
  "stats.accuracy": { ar: "دقة GPS", fr: "Précision GPS" },

  // Map section
  "map.title": { ar: "الخريطة المباشرة", fr: "Carte en direct" },
  "map.subtitle": { ar: "موقع الباصات يتحدث كل ثانيتين", fr: "Position des bus mise à jour toutes les 2 secondes" },
  "map.mode.city": { ar: "وضع المدينة", fr: "Mode urbain" },
  "map.mode.region": { ar: "الوضع الإقليمي", fr: "Mode régional" },
  "map.mode.hint": {
    ar: "Dual-Mode: تكبير تلقائي حسب نوع المسار",
    fr: "Dual-Mode : zoom auto selon le trajet",
  },
  "map.legend.live": { ar: "حافلات نشطة", fr: "Bus en direct" },
  "map.legend.stop": { ar: "محطة", fr: "Arrêt" },
  "map.busList.title": { ar: "اختر باصاً لتمركز الخريطة", fr: "Choisissez un bus pour centrer la carte" },
  "map.locate": { ar: "موقعي", fr: "Ma position" },
  "map.locate.loading": { ar: "جاري تحديد الموقع…", fr: "Localisation…" },
  "map.locate.denied": { ar: "تم رفض الإذن للوصول إلى الموقع", fr: "Accès à la position refusé" },
  "map.locate.error": { ar: "تعذّر تحديد الموقع", fr: "Impossible de vous localiser" },
  "map.locate.unsupported": { ar: "المتصفح لا يدعم تحديد الموقع", fr: "La géolocalisation n’est pas disponible" },
  "map.legend.you": { ar: "موقعك", fr: "Votre position" },
  "map.popup.line": { ar: "الخط", fr: "Ligne" },
  "map.popup.speed": { ar: "السرعة", fr: "Vitesse" },
  "map.popup.next": { ar: "المحطة التالية", fr: "Prochain arrêt" },
  "map.popup.eta": { ar: "الوصول خلال", fr: "Arrivée dans" },
  "map.popup.min": { ar: "دقيقة", fr: "min" },

  // Routes section
  "routes.title": { ar: "خطوط النقل العمومي", fr: "Lignes de transport" },
  "routes.subtitle": { ar: "اختر خطك واتبع باصاتك", fr: "Choisissez votre ligne et suivez vos bus" },
  "routes.activeBuses": { ar: "باص نشط", fr: "bus actifs" },
  "routes.frequency": { ar: "كل", fr: "Toutes les" },
  "routes.track": { ar: "تتبع الخط", fr: "Suivre la ligne" },
  "routes.search": { ar: "ابحث عن خط أو محطة...", fr: "Rechercher une ligne ou un arrêt..." },
  "routes.tab.lines": { ar: "الخطوط", fr: "Lignes" },
  "routes.tab.schedule": { ar: "مواعيد الخروج", fr: "Horaires de départ" },
  "schedule.line": { ar: "الخط", fr: "Ligne" },
  "schedule.first": { ar: "أول رحلة", fr: "Premier départ" },
  "schedule.last": { ar: "آخر رحلة", fr: "Dernier départ" },
  "schedule.frequency": { ar: "التواتر", fr: "Fréquence" },
  "schedule.departures": { ar: "أوقات الخروج", fr: "Heures de départ" },
  "schedule.everyMin": { ar: "كل {n} دقيقة", fr: "Toutes les {n} min" },
  "schedule.from": { ar: "من", fr: "De" },
  "schedule.to": { ar: "إلى", fr: "Vers" },

  // Features
  "features.title": { ar: "لماذا سمارت باص؟", fr: "Pourquoi SmartBus ?" },
  "features.subtitle": {
    ar: "تكنولوجيا IoT متطورة لتحسين تجربة النقل العمومي",
    fr: "Technologie IoT avancée pour une meilleure expérience du transport public",
  },
  "feature1.title": { ar: "تتبع لحظي", fr: "Suivi en temps réel" },
  "feature1.desc": { ar: "موقع كل باص يصلك بدقة GPS متناهية", fr: "Position de chaque bus avec une précision GPS extrême" },
  "feature2.title": { ar: "وقت وصول دقيق", fr: "ETA précis" },
  "feature2.desc": { ar: "احسب وقت وصول الباص لمحطتك بدقة", fr: "Calculez l'arrivée du bus à votre arrêt avec précision" },
  "feature3.title": { ar: "Dual-Mode ذكي", fr: "Dual-Mode intelligent" },
  "feature3.desc": { ar: "عرض مكيف بين المدينة والمسارات بين الولايات", fr: "Affichage adapté entre ville et trajets inter-gouvernorats" },
  "feature4.title": { ar: "دفع مستدام", fr: "Paiement durable" },
  "feature4.desc": { ar: "50 مليم إضافية فقط لخدمة متطورة", fr: "Seulement 50 millimes en plus pour un service avancé" },

  // CTA
  "cta.title": { ar: "جاهز لتجربة نقل أفضل؟", fr: "Prêt pour une meilleure expérience ?" },
  "cta.subtitle": {
    ar: "حمّل التطبيق وابدأ بتتبع باصك الآن",
    fr: "Téléchargez l'app et commencez à suivre votre bus",
  },
  "cta.download": { ar: "حمّل التطبيق", fr: "Télécharger l'app" },
  "cta.web": { ar: "استخدم نسخة الويب", fr: "Utiliser la version web" },

  // Footer
  "footer.rights": { ar: "جميع الحقوق محفوظة", fr: "Tous droits réservés" },

  // Landing Page
  "landing.title": { ar: "اختر ولايتك", fr: "Choisissez votre gouvernorat" },
  "landing.subtitle": { ar: "خدمات سمارت باص متوفرة في مختلف ولايات تونس", fr: "Les services SmartBus sont disponibles dans divers gouvernorats de Tunisie" },
  "landing.search": { ar: "ابحث عن ولايتك...", fr: "Recherchez votre gouvernorat..." },
  "landing.stats.buses": { ar: "45 حافلة مباشرة", fr: "45 Bus en direct" },
  "landing.stats.active": { ar: "150 مستخدم حاليا", fr: "150 Actifs" },
  "landing.stats.today": { ar: "3.5k مستخدم اليوم", fr: "3.5k Aujourd'hui" },
  "landing.nearest": { ar: "أقرب محطة", fr: "Station proche" },
  "landing.comingSoon": { ar: "قريباً", fr: "Bientôt" },
  "landing.select": { ar: "دخول", fr: "Entrer" },

  "login.title": { ar: "مرحباً بكم في سمارت باص", fr: "Bienvenue sur SmartBus" },
  "login.subtitle": { ar: "سجل الدخول للوصول إلى الحافلات المباشرة والجداول الزمنية", fr: "Connectez-vous pour accéder aux bus en direct et aux horaires" },
  "login.google": { ar: "تسجيل الدخول عبر جوجل", fr: "Se connecter avec Google" },
  "login.footer": { ar: "بمتابعة تسجيل الدخول، أنت توافق على شروط الخدمة", fr: "En continuant, vous acceptez nos conditions d'utilisation" },

  // User Menu
  "menu.profile": { ar: "معلومات الحساب", fr: "Profil" },
  "menu.favorites": { ar: "المفضلات", fr: "Mes Favoris" },
  "menu.logout": { ar: "تسجيل الخروج", fr: "Déconnexion" },

  // Governorates
  "gov.tunis": { ar: "تونس", fr: "Tunis" },
  "gov.ariana": { ar: "أريانة", fr: "Ariana" },
  "gov.ben_arous": { ar: "بن عروس", fr: "Ben Arous" },
  "gov.manouba": { ar: "منوبة", fr: "Manouba" },
  "gov.nabeul": { ar: "نابل", fr: "Nabeul" },
  "gov.zaghouan": { ar: "زغوان", fr: "Zaghouan" },
  "gov.bizerte": { ar: "بنزرت", fr: "Bizerte" },
  "gov.beja": { ar: "باجة", fr: "Béja" },
  "gov.jendouba": { ar: "جندوبة", fr: "Jendouba" },
  "gov.kef": { ar: "الكاف", fr: "Le Kef" },
  "gov.siliana": { ar: "سليانة", fr: "Siliana" },
  "gov.kairouan": { ar: "القيروان", fr: "Kairouan" },
  "gov.kasserine": { ar: "القصرين", fr: "Kasserine" },
  "gov.sidi_bouzid": { ar: "سيدي بوزيد", fr: "Sidi Bouzid" },
  "gov.sousse": { ar: "سوسة", fr: "Sousse" },
  "gov.monastir": { ar: "المنستير", fr: "Monastir" },
  "gov.mahdia": { ar: "المهدية", fr: "Mahdia" },
  "gov.sfax": { ar: "صفاقس", fr: "Sfax" },
  "gov.gafsa": { ar: "قفصة", fr: "Gafsa" },
  "gov.tozeur": { ar: "توزر", fr: "Tozeur" },
  "gov.kebili": { ar: "قبلي", fr: "Kébili" },
  "gov.gabes": { ar: "قابس", fr: "Gabès" },
  "gov.medenine": { ar: "مدنين", fr: "Médenine" },
  "gov.tataouine": { ar: "تطاوين", fr: "Tataouine" },

  "footer.tagline": { ar: "نحو بنية تحتية ذكية في تونس", fr: "Vers une infrastructure intelligente en Tunisie" },

  // Live indicator
  "live": { ar: "مباشر", fr: "EN DIRECT" },

  // Geofence alerts
  "alert.deviation.title": { ar: "🚨 انحراف عن المسار", fr: "🚨 Déviation détectée" },
  "alert.deviation.desc": {
    ar: "الباص رقم {bus} ({routeName} — خط {route}) خرج عن الممر بـ {meters} متر",
    fr: "Bus N° {bus} ({routeName} — ligne {route}) hors couloir de {meters} m",
  },
  "alert.offroute.badge": { ar: "خارج المسار", fr: "Hors itinéraire" },

  // Eco mode
  "eco.toggle": { ar: "وضع توفير البيانات", fr: "Mode éco-données" },
  "eco.on": { ar: "مفعّل", fr: "Activé" },
  "eco.off": { ar: "موقوف", fr: "Désactivé" },
  "eco.saved": { ar: "وفّرت", fr: "Économisé" },
};

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string) => string;
  dir: "rtl" | "ltr";
}

const I18nContext = createContext<I18nCtx | null>(null);

export const I18nProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "ar";
    return (localStorage.getItem("smartbus.lang") as Lang) || "ar";
  });

  const dir: "rtl" | "ltr" = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    localStorage.setItem("smartbus.lang", lang);
  }, [lang, dir]);

  const setLang = (l: Lang) => setLangState(l);
  const t = (key: string) => translations[key]?.[lang] ?? key;

  return <I18nContext.Provider value={{ lang, setLang, t, dir }}>{children}</I18nContext.Provider>;
};

export const useI18n = () => {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
};
