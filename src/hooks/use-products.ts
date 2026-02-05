import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface DBProductFeature {
  id: string;
  feature: string;
  sort_order: number;
}

export interface DBProductPlan {
  id: string;
  name: string;
  original_price: number;
  discounted_price: number;
  discount: number;
  period: string;
  popular: boolean | null;
}

export interface DBProduct {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  category_id: string | null;
  category_name: string | null;
  status: string;
  features: DBProductFeature[];
  plans: DBProductPlan[];
}

export interface DBCategory {
  id: string;
  name: string;
  description: string | null;
}

export const useProducts = () => {
  const [products, setProducts] = useState<DBProduct[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select(`
        id,
        name,
        description,
        price,
        image,
        category_id,
        status,
        sort_order,
        categories (name),
        product_features (id, feature, sort_order),
        product_plans (id, name, original_price, discounted_price, discount, period, popular)
      `)
      .eq('status', 'active')
      .order('sort_order', { ascending: true });

    if (!error && data) {
      const mapped = data.map((p: any) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: p.price,
        image: p.image,
        category_id: p.category_id,
        category_name: p.categories?.name || 'Uncategorized',
        status: p.status,
        features: (p.product_features || []).sort((a: any, b: any) => a.sort_order - b.sort_order),
        plans: p.product_plans || [],
      }));
      setProducts(mapped);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProducts();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('products-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => fetchProducts()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { products, loading, refetch: fetchProducts };
};

export const useCategories = () => {
  const [categories, setCategories] = useState<DBCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name', { ascending: true });

    if (!error && data) {
      setCategories(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();

    const channel = supabase
      .channel('categories-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categories' },
        () => fetchCategories()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { categories, loading, refetch: fetchCategories };
};