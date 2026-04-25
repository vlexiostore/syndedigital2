import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

// Generate or retrieve a unique visitor ID
const getVisitorId = (): string => {
  let visitorId = localStorage.getItem('visitor_id');
  if (!visitorId) {
    visitorId = crypto.randomUUID();
    localStorage.setItem('visitor_id', visitorId);
  }
  return visitorId;
};

export const usePageTracking = (productId?: string) => {
  const location = useLocation();

  useEffect(() => {
    const trackPageView = async () => {
      // Don't track admin pages
      if (location.pathname.startsWith('/syneking')) return;

      try {
        await supabase.from('page_views').insert({
          page_path: location.pathname,
          product_id: productId || null,
          visitor_id: getVisitorId(),
          user_agent: navigator.userAgent,
          referrer: document.referrer || null,
        });
      } catch (error) {
        // Silently fail - don't interrupt user experience
        console.error('Failed to track page view:', error);
      }
    };

    trackPageView();
  }, [location.pathname, productId]);
};

export const trackPageView = async (pagePath: string, productId?: string) => {
  try {
    await supabase.from('page_views').insert({
      page_path: pagePath,
      product_id: productId || null,
      visitor_id: getVisitorId(),
      user_agent: navigator.userAgent,
      referrer: document.referrer || null,
    });
  } catch (error) {
    console.error('Failed to track page view:', error);
  }
};

export const trackProductView = async (productId: string) => {
  try {
    await trackPageView(`/product/${productId}`, productId);
  } catch (error) {
    console.error('Failed to track product view:', error);
  }
};