-- Add styling columns to popup_settings
ALTER TABLE public.popup_settings
ADD COLUMN template text NOT NULL DEFAULT 'default',
ADD COLUMN bg_color text DEFAULT NULL,
ADD COLUMN text_color text DEFAULT NULL,
ADD COLUMN button_color text DEFAULT NULL,
ADD COLUMN button_text_color text DEFAULT NULL,
ADD COLUMN icon text DEFAULT 'sparkle',
ADD COLUMN show_confetti boolean DEFAULT false,
ADD COLUMN animation text DEFAULT 'zoom',
ADD COLUMN position text DEFAULT 'center',
ADD COLUMN overlay_blur boolean DEFAULT true;

-- Add constraint for valid templates
ALTER TABLE public.popup_settings
ADD CONSTRAINT valid_template CHECK (template IN ('default', 'sale', 'welcome', 'announcement', 'minimal', 'festive', 'urgent', 'custom'));

-- Add constraint for valid animations
ALTER TABLE public.popup_settings
ADD CONSTRAINT valid_animation CHECK (animation IN ('zoom', 'slide-up', 'slide-down', 'fade', 'bounce'));

-- Add constraint for valid positions
ALTER TABLE public.popup_settings
ADD CONSTRAINT valid_position CHECK (position IN ('center', 'top', 'bottom', 'bottom-right', 'bottom-left'));