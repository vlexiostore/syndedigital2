-- Create testimonials table
CREATE TABLE public.testimonials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  text TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Anyone can view active testimonials" 
ON public.testimonials 
FOR SELECT 
USING (is_active = true OR has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can insert testimonials" 
ON public.testimonials 
FOR INSERT 
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update testimonials" 
ON public.testimonials 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete testimonials" 
ON public.testimonials 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_testimonials_updated_at
BEFORE UPDATE ON public.testimonials
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default testimonials
INSERT INTO public.testimonials (name, role, rating, text, sort_order) VALUES
('Ayesha Khan', 'Content Creator', 5, 'Syne Digitals saved me hundreds of dollars! I got ChatGPT Plus and Canva Pro for a fraction of the original price. The tools work perfectly and their WhatsApp support is amazing. Highly recommended!', 1),
('Ahmed Hassan', 'Digital Marketer', 5, 'Best decision I made for my business. Got SEMRush and Ahrefs at unbelievable prices. The accounts work flawlessly and support is always there when needed.', 2),
('Fatima Malik', 'Graphic Designer', 5, 'I was skeptical at first, but Canva Pro and Envato Elements have been working flawlessly for months. The quality is exactly like the original. Highly recommended!', 3),
('Hassan Ali', 'Video Editor', 5, 'CapCut Pro has transformed my video editing workflow. Instant delivery and the price is unbeatable. Customer service responds within minutes!', 4),
('Sara Ahmed', 'SEO Specialist', 5, 'SEMRush at this price is a steal! Syne Digitals delivers what they promise. Customer service is responsive and helpful. Been using for 8 months now.', 5),
('Ali Raza', 'Freelancer', 5, 'Premium tools at budget prices. Their WhatsApp support is super fast! Got multiple subscriptions and all are working perfectly.', 6);