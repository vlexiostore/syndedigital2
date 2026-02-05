import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface DigitalPack {
  id: string;
  name: string;
  description: string | null;
  image: string | null;
  category_id: string | null;
  is_free: boolean;
  price: number;
  claim_link: string | null;
  whatsapp_message: string | null;
  status: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
  category?: {
    id: string;
    name: string;
  } | null;
}

export const useDigitalPacks = () => {
  return useQuery({
    queryKey: ['digital-packs'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('digital_packs')
        .select(`
          *,
          category:categories(id, name)
        `)
        .eq('status', 'active')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return data as DigitalPack[];
    },
  });
};

export const useDigitalPack = (id: string) => {
  return useQuery({
    queryKey: ['digital-pack', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('digital_packs')
        .select(`
          *,
          category:categories(id, name)
        `)
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      return data as DigitalPack | null;
    },
    enabled: !!id,
  });
};

export const useAllDigitalPacks = () => {
  return useQuery({
    queryKey: ['digital-packs-all'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('digital_packs')
        .select(`
          *,
          category:categories(id, name)
        `)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return data as DigitalPack[];
    },
  });
};
