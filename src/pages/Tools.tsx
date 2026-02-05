import { useState, useMemo } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import FloatingParticles from '@/components/FloatingParticles';
import AnimatedSection from '@/components/AnimatedSection';
import WhatsAppWidget from '@/components/WhatsAppWidget';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useProducts, useCategories } from '@/hooks/use-products';
import { usePageTracking } from '@/hooks/use-page-tracking';
import { Search, X } from 'lucide-react';

const Tools = () => {
  usePageTracking();
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const { products, loading: productsLoading } = useProducts();
  const { categories, loading: categoriesLoading } = useCategories();

  // Get unique category names
  const categoryNames = ['All', ...categories.map((c) => c.name)];

  // Filter products based on active category and search query
  const filteredProducts = useMemo(() => {
    let result = products;
    
    // Filter by category
    if (activeCategory !== 'All') {
      result = result.filter((product) => product.category_name === activeCategory);
    }
    
    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter((product) =>
        product.name.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query) ||
        product.category_name?.toLowerCase().includes(query)
      );
    }
    
    return result;
  }, [products, activeCategory, searchQuery]);

  const loading = productsLoading || categoriesLoading;

  return (
    <div className="min-h-screen bg-background bg-grid-pattern relative">
      <FloatingParticles />
      <Header />
      <main className="relative z-10 pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Page Header */}
          <AnimatedSection>
            <div className="text-center mb-8">
              <p className="text-primary text-sm font-medium uppercase tracking-wider mb-2">
                Our Collection
              </p>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4 font-montserrat">
                All Premium Tools
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Browse our complete collection of premium AI, SEO, and creative tools at unbeatable prices.
              </p>
            </div>
          </AnimatedSection>

          {/* Search Bar */}
          <AnimatedSection delay={100}>
            <div className="max-w-md mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search tools..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-10 h-12 rounded-full bg-card border-border text-foreground placeholder:text-muted-foreground"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <X className="h-5 w-5" />
                  </button>
                )}
              </div>
            </div>
          </AnimatedSection>

          {/* Category Filters */}
          <AnimatedSection delay={150}>
            <div className="flex flex-wrap justify-center gap-3 mb-10">
              {loading ? (
                <>
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-9 w-20 rounded-full" />
                  ))}
                </>
              ) : (
                categoryNames.map((category) => (
                  <Button
                    key={category}
                    variant={activeCategory === category ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-full px-5 py-2 font-medium transition-all duration-300 ${
                      activeCategory === category
                        ? 'bg-primary text-primary-foreground shadow-lg'
                        : 'bg-card hover:bg-secondary border-border'
                    }`}
                  >
                    {category}
                  </Button>
                ))
              )}
            </div>
          </AnimatedSection>

          {/* Results Count */}
          <AnimatedSection delay={150}>
            <p className="text-center text-muted-foreground mb-8">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'tool' : 'tools'}
              {activeCategory !== 'All' && ` in ${activeCategory}`}
              {searchQuery && ` matching "${searchQuery}"`}
            </p>
          </AnimatedSection>

          {/* Tools Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="rounded-2xl border border-border overflow-hidden">
                  <Skeleton className="h-52 w-full" />
                  <div className="p-6 space-y-4">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product, index) => (
                <AnimatedSection key={product.id} delay={index * 100}>
                  <ProductCard
                    id={product.id}
                    name={product.name}
                    description={product.description || ''}
                    image={product.image || '/placeholder.svg'}
                    category={product.category_name || 'Uncategorized'}
                    price={product.price}
                    bestValue={index === 0}
                  />
                </AnimatedSection>
              ))}
            </div>
          )}

          {/* No Results */}
          {!loading && filteredProducts.length === 0 && (
            <div className="text-center py-16">
              <p className="text-xl text-muted-foreground">
                {searchQuery ? `No tools found matching "${searchQuery}"` : 'No tools found in this category.'}
              </p>
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setActiveCategory('All');
                  setSearchQuery('');
                }}
              >
                View All Tools
              </Button>
            </div>
          )}
        </div>
      </main>
      <Footer />
      <WhatsAppWidget />
    </div>
  );
};

export default Tools;