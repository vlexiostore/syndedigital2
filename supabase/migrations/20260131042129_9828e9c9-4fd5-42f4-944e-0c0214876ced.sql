-- Create digital_packs table
CREATE TABLE public.digital_packs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  image TEXT,
  category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  is_free BOOLEAN NOT NULL DEFAULT false,
  price NUMERIC NOT NULL DEFAULT 0,
  claim_link TEXT,
  whatsapp_message TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.digital_packs ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can view active digital packs"
ON public.digital_packs
FOR SELECT
USING ((status = 'active') OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert digital packs"
ON public.digital_packs
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update digital packs"
ON public.digital_packs
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete digital packs"
ON public.digital_packs
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_digital_packs_updated_at
BEFORE UPDATE ON public.digital_packs
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();