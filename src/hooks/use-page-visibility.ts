import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface PageVisibility {
  slug: string;
  is_published: boolean;
}

export const usePageVisibility = () => {
  const { data: pages, isLoading } = useQuery({
    queryKey: ['page-visibility'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('pages')
        .select('slug, is_published');
      
      if (error) {
        console.error('Error fetching page visibility:', error);
        return [];
      }
      
      return data as PageVisibility[];
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });

  const isPageEnabled = (slug: string): boolean => {
    if (isLoading || !pages) return true; // Default to visible during loading
    const page = pages.find(p => p.slug === slug);
    return page ? page.is_published : true; // Default to visible if not in DB
  };

  return { isPageEnabled, loading: isLoading, pages };
};
