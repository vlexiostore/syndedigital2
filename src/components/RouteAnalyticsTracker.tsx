import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { trackPageView } from '@/hooks/use-page-tracking';

const DEDUPE_WINDOW_MS = 1500;

export const RouteAnalyticsTracker = () => {
  const location = useLocation();

  useEffect(() => {
    const pathname = location.pathname;
    if (pathname.startsWith('/syneking')) return;

    const now = Date.now();
    const key = 'analytics_last_route_track';
    const raw = sessionStorage.getItem(key);

    if (raw) {
      try {
        const previous = JSON.parse(raw) as { path?: string; at?: number };
        if (previous.path === pathname && typeof previous.at === 'number' && now - previous.at < DEDUPE_WINDOW_MS) {
          return;
        }
      } catch {
        // Ignore malformed value and continue tracking.
      }
    }

    sessionStorage.setItem(key, JSON.stringify({ path: pathname, at: now }));
    void trackPageView(pathname);
  }, [location.pathname]);

  return null;
};

export default RouteAnalyticsTracker;
