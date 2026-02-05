-- Add unique constraint on slug if not exists
ALTER TABLE public.pages ADD CONSTRAINT pages_slug_unique UNIQUE (slug);

-- Insert functional pages (only if they don't exist)
INSERT INTO public.pages (slug, title, content, is_published) VALUES
  ('tools', 'Premium Tools', '{}', true),
  ('packs', 'Digital Packs', '{}', true),
  ('courses', 'Courses', '{}', true)
ON CONFLICT (slug) DO NOTHING;