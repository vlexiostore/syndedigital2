import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import RecommendationCard from './RecommendationCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import TransitionLink from '@/components/TransitionLink';

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  category_id: string | null;
  category_name: string | null;
}

interface ProductRecommendationsProps {
  currentProductId: string;
  categoryId: string | null;
}

const ProductRecommendations = ({ currentProductId, categoryId }: ProductRecommendationsProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, [currentProductId, categoryId]);

  const fetchRecommendations = async () => {
    setLoading(true);
    
    // First try to get products from the same category
    let query = supabase
      .from('products')
      .select(`
        id,
        name,
        description,
        price,
        image,
        category_id,
        categories (name)
      `)
      .eq('status', 'active')
      .neq('id', currentProductId)
      .order('sort_order', { ascending: true })
      .limit(4);

    // If we have a category, prioritize same category products
    if (categoryId) {
      query = query.eq('category_id', categoryId);
    }

    const { data: sameCategoryProducts, error } = await query;

    if (!error && sameCategoryProducts && sameCategoryProducts.length > 0) {
      const mapped = sameCategoryProducts.map((p: any) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: p.price,
        image: p.image,
        category_id: p.category_id,
        category_name: p.categories?.name || 'Uncategorized',
      }));
      setProducts(mapped);
      setLoading(false);
      return;
    }

    // Fallback: Get any other products if no same-category products found
    const { data: otherProducts } = await supabase
      .from('products')
      .select(`
        id,
        name,
        description,
        price,
        image,
        category_id,
        categories (name)
      `)
      .eq('status', 'active')
      .neq('id', currentProductId)
      .order('sort_order', { ascending: true })
      .limit(4);

    if (otherProducts) {
      const mapped = otherProducts.map((p: any) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: p.price,
        image: p.image,
        category_id: p.category_id,
        category_name: p.categories?.name || 'Uncategorized',
      }));
      setProducts(mapped);
    }
    
    setLoading(false);
  };

  if (loading) {
    return (
      <section className="mb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-primary">
            You May Also Like
          </h2>
          <Skeleton className="h-6 w-20" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden border border-border">
              <Skeleton className="h-40 w-full" />
              <div className="p-4 space-y-2">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-6 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mb-16">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-primary">
          You May Also Like
        </h2>
        <TransitionLink to="/tools">
          <Button variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground">
            View All
            <ArrowRight className="h-4 w-4" />
          </Button>
        </TransitionLink>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {products.map((product) => (
          <RecommendationCard
            key={product.id}
            id={product.id}
            name={product.name}
            image={product.image || '/placeholder.svg'}
            category={product.category_name || 'Uncategorized'}
            price={product.price}
          />
        ))}
      </div>
    </section>
  );
};

export default ProductRecommendations;
