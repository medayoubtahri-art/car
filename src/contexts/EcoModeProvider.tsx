import { createContext, useContext, useEffect, useState, ReactNode, useCallback } from "react";

interface EcoCtx {
  eco: boolean;
  toggle: () => void;
  /** Map refresh interval (ms): 2s normal, 10s eco */
  tickMs: number;
  /** Estimated kilobytes saved since session start */
  savedKB: number;
}

const EcoContext = createContext<EcoCtx | null>(null);

// Rough estimate: each map tick ~ 8KB (positions + tile prefetch hints).
// Eco saves 4 ticks out of every 5 → ~32KB saved per 10s window.
const SAVED_PER_TICK_KB = 6.4;

export const EcoModeProvider = ({ children }: { children: ReactNode }) => {
  const [eco, setEco] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("smartbus.eco") === "1";
  });
  const [savedKB, setSavedKB] = useState(0);

  useEffect(() => {
    localStorage.setItem("smartbus.eco", eco ? "1" : "0");
    if (eco) document.documentElement.classList.add("eco");
    else document.documentElement.classList.remove("eco");
  }, [eco]);

  // Accumulate saved bytes while eco is on
  useEffect(() => {
    if (!eco) return;
    const id = setInterval(() => {
      setSavedKB((s) => s + SAVED_PER_TICK_KB);
    }, 2000);
    return () => clearInterval(id);
  }, [eco]);

  const toggle = useCallback(() => setEco((v) => !v), []);
  const tickMs = eco ? 10_000 : 2_000;

  return (
    <EcoContext.Provider value={{ eco, toggle, tickMs, savedKB }}>{children}</EcoContext.Provider>
  );
};

export const useEcoMode = () => {
  const ctx = useContext(EcoContext);
  if (!ctx) throw new Error("useEcoMode must be used within EcoModeProvider");
  return ctx;
};
