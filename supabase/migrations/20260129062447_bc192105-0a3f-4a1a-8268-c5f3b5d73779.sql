-- Create site_settings table for managing site-wide configuration
CREATE TABLE public.site_settings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    -- Branding
    site_name text NOT NULL DEFAULT 'Syne Digitals',
    tagline text DEFAULT 'Your Gateway to Premium Digital Tools',
    logo_url text DEFAULT NULL,
    favicon_url text DEFAULT NULL,
    
    -- Contact Information
    email text DEFAULT 'support@synedigitals.com',
    phone text DEFAULT NULL,
    whatsapp_number text DEFAULT '+923147025402',
    
    -- Location
    address text DEFAULT NULL,
    city text DEFAULT NULL,
    country text DEFAULT 'Pakistan',
    
    -- Social Media Links
    facebook_url text DEFAULT NULL,
    instagram_url text DEFAULT NULL,
    twitter_url text DEFAULT NULL,
    youtube_url text DEFAULT NULL,
    tiktok_url text DEFAULT NULL,
    linkedin_url text DEFAULT NULL,
    
    -- SEO & Meta
    meta_title text DEFAULT NULL,
    meta_description text DEFAULT NULL,
    meta_keywords text DEFAULT NULL,
    
    -- Footer
    footer_text text DEFAULT NULL,
    copyright_text text DEFAULT NULL,
    
    -- Business Info
    founder_name text DEFAULT 'Faizan Khan',
    business_hours text DEFAULT NULL,
    
    -- Timestamps
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Policies: Anyone can view, only admins can modify
CREATE POLICY "Anyone can view site settings"
ON public.site_settings FOR SELECT
USING (true);

CREATE POLICY "Admins can insert site settings"
ON public.site_settings FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update site settings"
ON public.site_settings FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Insert default settings
INSERT INTO public.site_settings (
    site_name,
    tagline,
    email,
    whatsapp_number,
    country,
    founder_name
) VALUES (
    'Syne Digitals',
    'Your Gateway to Premium Digital Tools',
    'support@synedigitals.com',
    '+923147025402',
    'Pakistan',
    'Faizan Khan'
);

-- Create trigger for updated_at
CREATE TRIGGER update_site_settings_updated_at
BEFORE UPDATE ON public.site_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for site assets
INSERT INTO storage.buckets (id, name, public) VALUES ('site-assets', 'site-assets', true);

-- Storage policies for site assets
CREATE POLICY "Site assets are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'site-assets');

CREATE POLICY "Admins can upload site assets"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'site-assets' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update site assets"
ON storage.objects FOR UPDATE
USING (bucket_id = 'site-assets' AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete site assets"
ON storage.objects FOR DELETE
USING (bucket_id = 'site-assets' AND has_role(auth.uid(), 'admin'::app_role));