import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface SiteSettings {
  id: string;
  // Branding
  site_name: string;
  tagline: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  
  // Contact
  email: string | null;
  phone: string | null;
  whatsapp_number: string | null;
  whatsapp_channel_url: string | null;
  
  // Location
  address: string | null;
  city: string | null;
  country: string | null;
  
  // Social Media
  facebook_url: string | null;
  instagram_url: string | null;
  twitter_url: string | null;
  youtube_url: string | null;
  tiktok_url: string | null;
  linkedin_url: string | null;
  
  // SEO
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  
  // Footer
  footer_text: string | null;
  copyright_text: string | null;
  
  // Business
  founder_name: string | null;
  business_hours: string | null;
  
  // Hero Stats
  hero_stat_customers: string | null;
  hero_stat_customers_label: string | null;
  hero_stat_rating: string | null;
  hero_stat_rating_label: string | null;
  hero_stat_access: string | null;
  hero_stat_access_label: string | null;
  
  created_at: string;
  updated_at: string;
}

const defaultSettings: SiteSettings = {
  id: '',
  site_name: 'Syne Digitals',
  tagline: 'Your Gateway to Premium Digital Tools',
  logo_url: null,
  favicon_url: null,
  email: 'support@synedigitals.com',
  phone: null,
  whatsapp_number: '+923147025402',
  whatsapp_channel_url: null,
  address: null,
  city: null,
  country: 'Pakistan',
  facebook_url: null,
  instagram_url: null,
  twitter_url: null,
  youtube_url: null,
  tiktok_url: null,
  linkedin_url: null,
  meta_title: null,
  meta_description: null,
  meta_keywords: null,
  footer_text: null,
  copyright_text: null,
  founder_name: 'Faizan Khan',
  business_hours: null,
  hero_stat_customers: '2k+',
  hero_stat_customers_label: 'Happy Customers',
  hero_stat_rating: '4.9/5',
  hero_stat_rating_label: 'Rating',
  hero_stat_access: 'Instant',
  hero_stat_access_label: 'Access',
  created_at: '',
  updated_at: '',
};

export const useSiteSettings = () => {
  const [settings, setSettings] = useState<SiteSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSettings = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('site_settings')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (fetchError) {
        throw fetchError;
      }

      if (data) {
        setSettings(data as SiteSettings);
      }
    } catch (err) {
      console.error('Error fetching site settings:', err);
      setError('Failed to load site settings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Helper to get a value with fallback
  const get = <K extends keyof SiteSettings>(key: K, fallback?: SiteSettings[K]): SiteSettings[K] => {
    return settings[key] ?? fallback ?? defaultSettings[key];
  };

  // Format WhatsApp URL
  const getWhatsAppUrl = () => {
    const number = settings.whatsapp_number?.replace(/\D/g, '') || '923147025402';
    return `https://wa.me/${number}`;
  };

  return {
    settings,
    loading,
    error,
    get,
    getWhatsAppUrl,
    refetch: fetchSettings,
  };
};
