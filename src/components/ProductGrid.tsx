import ProductCard from './ProductCard';
import AnimatedSection from './AnimatedSection';
import { useProducts } from '@/hooks/use-products';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import TransitionLink from '@/components/TransitionLink';
interface ProductGridProps {
  limit?: number;
  showSeeAll?: boolean;
}
const ProductGrid = ({
  limit,
  showSeeAll = false
}: ProductGridProps) => {
  const {
    products,
    loading
  } = useProducts();
  const displayProducts = limit ? products.slice(0, limit) : products;
  return <section id="tools" className="py-6 sm:py-12 relative">
      {/* Top Gradient Blend */}
      <div className="absolute top-0 left-0 right-0 h-8 sm:h-10 bg-gradient-to-b from-background to-transparent pointer-events-none z-10" />
      
      <div className="container mx-auto px-3 sm:px-4 relative z-[5]">
        {/* Section Header */}
        <AnimatedSection>
          <div className="text-center mb-6 sm:mb-12">
            <p className="text-primary uppercase tracking-wider mb-1 sm:mb-2 sm:text-4xl text-base font-sans font-medium">
              Most Popular Tools
            </p>
            <h2 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-2 sm:mb-4">
              Premium Tools at Unbeatable Prices
            </h2>
            <p className="text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
              Access expensive AI and SEO tools for a fraction of the original cost. All tools are genuine and come with full support.
            </p>
          </div>
        </AnimatedSection>

        {/* Loading State */}
        {loading ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="rounded-xl sm:rounded-2xl border border-border overflow-hidden">
                <Skeleton className="h-40 sm:h-52 w-full" />
                <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                  <Skeleton className="h-5 sm:h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </div>)}
          </div> : (/* Product Grid */
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 max-w-7xl mx-auto">
            {displayProducts.map((product, index) => <AnimatedSection key={product.id} delay={index * 100}>
                <ProductCard id={product.id} name={product.name} description={product.description || ''} image={product.image || '/placeholder.svg'} category={product.category_name || 'Uncategorized'} price={product.price} bestValue={index === 0} features={product.features} plans={product.plans} />
              </AnimatedSection>)}
          </div>)}

        {/* No Products */}
        {!loading && products.length === 0 && <div className="text-center py-10 sm:py-16">
            <p className="text-lg sm:text-xl text-muted-foreground">No products available yet.</p>
          </div>}

        {/* See All Button */}
        {showSeeAll && !loading && products.length > (limit || 0) && <AnimatedSection delay={300}>
            <div className="text-center mt-6 sm:mt-12">
              <TransitionLink to="/tools">
                <Button size="lg" className="gap-2 text-sm sm:text-base px-4 sm:px-6">
                  See All Tools
                  <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
                </Button>
              </TransitionLink>
            </div>
          </AnimatedSection>}
      </div>
    </section>;
};
export default ProductGrid;