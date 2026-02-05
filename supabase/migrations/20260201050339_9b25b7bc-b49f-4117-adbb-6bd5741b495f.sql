-- Create live_tools table for managing the tool strip cards
CREATE TABLE public.live_tools (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  logo TEXT NOT NULL DEFAULT '🔧',
  discount TEXT NOT NULL DEFAULT '-50%',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.live_tools ENABLE ROW LEVEL SECURITY;

-- Anyone can view active tools
CREATE POLICY "Anyone can view active live tools"
ON public.live_tools
FOR SELECT
USING (is_active = true OR has_role(auth.uid(), 'admin'::app_role));

-- Admins can insert tools
CREATE POLICY "Admins can insert live tools"
ON public.live_tools
FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Admins can update tools
CREATE POLICY "Admins can update live tools"
ON public.live_tools
FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Admins can delete tools
CREATE POLICY "Admins can delete live tools"
ON public.live_tools
FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add trigger for updated_at
CREATE TRIGGER update_live_tools_updated_at
BEFORE UPDATE ON public.live_tools
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default tools
INSERT INTO public.live_tools (name, logo, discount, sort_order) VALUES
('ChatGPT Plus', '🤖', '-70%', 0),
('Canva Pro', '🎨', '-75%', 1),
('Adobe CC', '🅰️', '-80%', 2),
('Cursor', '⚡', '-65%', 3),
('Envato', '🌿', '-70%', 4),
('Coursera', '📚', '-85%', 5),
('Veo3', '🎬', '-60%', 6),
('SEMRush', '📊', '-75%', 7),
('Grammarly', '✍️', '-70%', 8),
('Notion', '📝', '-65%', 9);