import React, { createContext, useContext, useEffect, useState } from "react";
import { subscribeToSiteSettings, updateSiteSettings as updateSettings } from "@/services/firebase";
import type { SiteSettings } from "@/data/mockData";

interface SiteSettingsContextType {
  settings: SiteSettings | null;
  loading: boolean;
  updateSiteSettings: (data: Partial<SiteSettings>) => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextType | undefined>(undefined);

export const SiteSettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      console.warn("SiteSettingsProvider timeout reached - setting loading to false");
      setLoading(false);
    }, 2000);

    const unsubscribe = subscribeToSiteSettings(
      (siteSettings) => {
        clearTimeout(timeoutId);
        setSettings(siteSettings);
        setLoading(false);
      },
      (error) => {
        clearTimeout(timeoutId);
        console.error("Site settings error:", error);
        setLoading(false);
      }
    );

    return () => {
      clearTimeout(timeoutId);
      unsubscribe();
    };
  }, []);

  const updateSiteSettings = async (data: Partial<SiteSettings>) => {
    await updateSettings(data);
  };

  return (
    <SiteSettingsContext.Provider value={{ settings, loading, updateSiteSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => {
  const context = useContext(SiteSettingsContext);
  if (context === undefined) {
    throw new Error("useSiteSettings must be used within a SiteSettingsProvider");
  }
  return context;
};
