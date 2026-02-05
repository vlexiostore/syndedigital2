-- Add sort_order column to products table for custom ordering
ALTER TABLE public.products
ADD COLUMN sort_order integer NOT NULL DEFAULT 0;

-- Set initial sort_order based on created_at (newest = 0, oldest = highest)
WITH ranked AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at DESC) - 1 as new_order
  FROM public.products
)
UPDATE public.products
SET sort_order = ranked.new_order
FROM ranked
WHERE public.products.id = ranked.id;

-- Create index for faster ordering queries
CREATE INDEX idx_products_sort_order ON public.products(sort_order);