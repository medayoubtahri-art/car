import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type RouteTrackRequest = { routeId: string; nonce: number };

type Ctx = {
  /** Signals LiveMap to focus tracked route. */
  requestTrackRoute: (routeId: string) => void;
  trackRequest: RouteTrackRequest | null;
};

const RouteMapFocusContext = createContext<Ctx | null>(null);

export function RouteMapFocusProvider({ children }: { children: ReactNode }) {
  const [trackRequest, setTrackRequest] = useState<RouteTrackRequest | null>(null);

  const requestTrackRoute = useCallback((routeId: string) => {
    setTrackRequest((prev) => ({
      routeId,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  }, []);

  const value = useMemo(
    () => ({
      requestTrackRoute,
      trackRequest,
    }),
    [requestTrackRoute, trackRequest],
  );

  return <RouteMapFocusContext.Provider value={value}>{children}</RouteMapFocusContext.Provider>;
}

export function useRouteMapFocus() {
  const ctx = useContext(RouteMapFocusContext);
  if (!ctx) throw new Error("useRouteMapFocus must be used within RouteMapFocusProvider");
  return ctx;
}
