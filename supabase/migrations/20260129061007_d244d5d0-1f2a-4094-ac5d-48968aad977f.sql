-- Create pages table for managing static page content
CREATE TABLE public.pages (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  content jsonb NOT NULL DEFAULT '{}',
  meta_title text,
  meta_description text,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Add constraint for slug length
ALTER TABLE public.pages ADD CONSTRAINT pages_slug_length CHECK (char_length(slug) <= 50);
ALTER TABLE public.pages ADD CONSTRAINT pages_title_length CHECK (char_length(title) <= 100);

-- Enable RLS
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view published pages" ON public.pages
FOR SELECT USING (is_published = true OR has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert pages" ON public.pages
FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update pages" ON public.pages
FOR UPDATE USING (has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete pages" ON public.pages
FOR DELETE USING (has_role(auth.uid(), 'admin'));

-- Trigger for updated_at
CREATE TRIGGER update_pages_updated_at
BEFORE UPDATE ON public.pages
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default pages
INSERT INTO public.pages (slug, title, content) VALUES
('about', 'About Us', '{
  "hero_title": "About Syne Digitals",
  "story_title": "Our Story",
  "story_content": "Syne Digitals was created with one clear goal: to make premium digital tools accessible and affordable for everyone.",
  "mission_title": "Our Mission",
  "mission_content": "Our mission is to empower creators, freelancers, students, and agencies by giving them access to the tools they need to succeed.",
  "founder_name": "Faizan Khan",
  "founder_title": "Founder — Syne Digitals",
  "founder_bio": "Syne Digitals is founded by Faizan Khan, a passionate digital entrepreneur with a strong interest in web development, digital tools, and online business solutions."
}'::jsonb),
('why-us', 'Why Choose Us', '{
  "hero_title": "Your Tools. Our Trust.",
  "hero_subtitle": "Official AI & SEO tools. Affordable prices. Real support.",
  "cta_title": "Ready to Get Started?",
  "cta_subtitle": "Join thousands of happy customers who trust Syne Digitals for their premium tools."
}'::jsonb);