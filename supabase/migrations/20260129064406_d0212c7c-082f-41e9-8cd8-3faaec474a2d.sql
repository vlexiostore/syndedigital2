-- Add WhatsApp channel URL field to site_settings
ALTER TABLE public.site_settings 
ADD COLUMN whatsapp_channel_url text DEFAULT NULL;