-- Create currency rates table
CREATE TABLE public.currency_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  currency_code text NOT NULL UNIQUE,
  currency_name text NOT NULL,
  symbol text NOT NULL,
  rate_to_pkr numeric NOT NULL DEFAULT 1,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.currency_rates ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Anyone can view currency rates"
ON public.currency_rates
FOR SELECT
USING (true);

CREATE POLICY "Admins can insert currency rates"
ON public.currency_rates
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update currency rates"
ON public.currency_rates
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete currency rates"
ON public.currency_rates
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add trigger for updated_at
CREATE TRIGGER update_currency_rates_updated_at
BEFORE UPDATE ON public.currency_rates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default currencies (PKR is base with rate 1, others are how much PKR = 1 unit)
INSERT INTO public.currency_rates (currency_code, currency_name, symbol, rate_to_pkr, is_default) VALUES
('PKR', 'Pakistani Rupee', 'Rs', 1, true),
('USDT', 'Tether USD', '$', 278.50, false),
('INR', 'Indian Rupee', '₹', 3.35, false);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.currency_rates;