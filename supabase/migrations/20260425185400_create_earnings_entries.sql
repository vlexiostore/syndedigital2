-- Manual earnings records for lifetime analytics and reporting
CREATE TABLE public.earnings_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  sale_date timestamp with time zone NOT NULL DEFAULT now(),
  amount numeric(12,2) NOT NULL,
  currency text NOT NULL DEFAULT 'PKR',
  source text NOT NULL DEFAULT 'manual',
  product_type text,
  product_id uuid,
  notes text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT earnings_entries_amount_positive CHECK (amount >= 0),
  CONSTRAINT earnings_entries_currency_len CHECK (char_length(currency) BETWEEN 2 AND 10),
  CONSTRAINT earnings_entries_source_valid CHECK (source IN ('manual', 'whatsapp')),
  CONSTRAINT earnings_entries_product_type_valid CHECK (
    product_type IS NULL OR product_type IN ('tool', 'pack', 'course', 'other')
  ),
  CONSTRAINT earnings_entries_notes_len CHECK (notes IS NULL OR char_length(notes) <= 1000)
);

CREATE INDEX idx_earnings_entries_sale_date ON public.earnings_entries (sale_date DESC);
CREATE INDEX idx_earnings_entries_created_at ON public.earnings_entries (created_at DESC);
CREATE INDEX idx_earnings_entries_product_type ON public.earnings_entries (product_type);
CREATE INDEX idx_earnings_entries_source ON public.earnings_entries (source);

ALTER TABLE public.earnings_entries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view earnings entries"
ON public.earnings_entries
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can insert earnings entries"
ON public.earnings_entries
FOR INSERT
TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'admin'::public.app_role)
  AND (created_by IS NULL OR created_by = auth.uid())
);

CREATE POLICY "Admins can update earnings entries"
ON public.earnings_entries
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can delete earnings entries"
ON public.earnings_entries
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TRIGGER update_earnings_entries_updated_at
BEFORE UPDATE ON public.earnings_entries
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
