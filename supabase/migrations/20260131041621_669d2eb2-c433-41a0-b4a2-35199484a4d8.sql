-- Add hero stats columns to site_settings
ALTER TABLE public.site_settings 
ADD COLUMN hero_stat_customers TEXT DEFAULT '2k+',
ADD COLUMN hero_stat_customers_label TEXT DEFAULT 'Happy Customers',
ADD COLUMN hero_stat_rating TEXT DEFAULT '4.9/5',
ADD COLUMN hero_stat_rating_label TEXT DEFAULT 'Rating',
ADD COLUMN hero_stat_access TEXT DEFAULT 'Instant',
ADD COLUMN hero_stat_access_label TEXT DEFAULT 'Access';