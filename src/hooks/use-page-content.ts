import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface PageContent {
  [key: string]: string;
}

interface PageData {
  id: string;
  slug: string;
  title: string;
  content: PageContent;
  meta_title: string | null;
  meta_description: string | null;
  is_published: boolean;
}

export const usePageContent = (slug: string) => {
  const [pageData, setPageData] = useState<PageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPageContent = async () => {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('pages')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching page content:', fetchError);
        setError(fetchError.message);
      } else if (data) {
        setPageData(data as PageData);
      }

      setLoading(false);
    };

    fetchPageContent();
  }, [slug]);

  const getContent = (key: string, fallback: string = ''): string => {
    return pageData?.content?.[key] || fallback;
  };

  return { pageData, loading, error, getContent };
};