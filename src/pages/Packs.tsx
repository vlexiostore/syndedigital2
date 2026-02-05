import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import WhatsAppWidget from '@/components/WhatsAppWidget';
import DigitalPackCard from '@/components/DigitalPackCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

import { Search, Package, Filter, Sparkles, ChevronDown, FolderOpen } from 'lucide-react';
import { useDigitalPacks } from '@/hooks/use-digital-packs';
import AnimatedSection from '@/components/AnimatedSection';
import { cn } from '@/lib/utils';

const Packs = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<'all' | 'free' | 'paid'>('all');
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);

  const { data: packs = [], isLoading } = useDigitalPacks();

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      if (error) throw error;
      return data;
    },
  });

  const filteredPacks = useMemo(() => {
    return packs.filter((pack) => {
      const matchesSearch = pack.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pack.description?.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesCategory = !selectedCategory || pack.category_id === selectedCategory;
      
      const matchesType = filterType === 'all' || 
        (filterType === 'free' && pack.is_free) || 
        (filterType === 'paid' && !pack.is_free);

      return matchesSearch && matchesCategory && matchesType;
    });
  }, [packs, searchQuery, selectedCategory, filterType]);

  const freePacks = packs.filter(p => p.is_free).length;
  const paidPacks = packs.filter(p => !p.is_free).length;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <AnimatedSection className="container mx-auto px-4 mb-12">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Digital Packs Collection</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Premium Digital <span className="text-primary">Packs</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              Explore our collection of free and premium digital products. Claim free packs instantly or order premium ones via WhatsApp.
            </p>
          </div>
        </AnimatedSection>

        {/* Stats */}
        <AnimatedSection delay={0.1} className="container mx-auto px-4 mb-8">
          <div className="flex justify-center gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">{packs.length}</div>
              <div className="text-sm text-muted-foreground">Total Packs</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-500">{freePacks}</div>
              <div className="text-sm text-muted-foreground">Free Packs</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{paidPacks}</div>
              <div className="text-sm text-muted-foreground">Premium Packs</div>
            </div>
          </div>
        </AnimatedSection>

        {/* Filters Section */}
        <AnimatedSection delay={0.2} className="container mx-auto px-4 mb-8">
          <div className="bg-card border border-border rounded-xl p-4 space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search packs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-background"
              />
            </div>

            {/* Type Filter */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={filterType === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('all')}
              >
                <Filter className="h-4 w-4 mr-1" />
                All
              </Button>
              <Button
                variant={filterType === 'free' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('free')}
                className={filterType === 'free' ? 'bg-green-500 hover:bg-green-600' : ''}
              >
                Free
              </Button>
              <Button
                variant={filterType === 'paid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilterType('paid')}
              >
                Premium
              </Button>
            </div>

            {/* Category Filters - Floating Dropdown Style */}
            <div className="relative">
              <Button 
                variant="outline" 
                className="w-full justify-between bg-background hover:bg-secondary"
                onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
              >
                <div className="flex items-center gap-2">
                  <FolderOpen className="h-4 w-4 text-primary" />
                  <span>
                    {selectedCategory 
                      ? categories.find(c => c.id === selectedCategory)?.name || 'Category'
                      : 'All Categories'}
                  </span>
                  {selectedCategory && (
                    <Badge variant="secondary" className="ml-2 text-xs">
                      1 selected
                    </Badge>
                  )}
                </div>
                <ChevronDown 
                  className={cn(
                    "h-4 w-4 text-muted-foreground transition-transform duration-300 ease-out",
                    isCategoriesOpen && "rotate-180"
                  )} 
                />
              </Button>
              
              {/* Floating Dropdown - Opens Upward with Blur */}
              <div 
                className={cn(
                  "absolute bottom-full left-0 right-0 mb-2 z-50 rounded-xl border border-border/50 shadow-xl backdrop-blur-xl bg-card/95 p-2 space-y-1",
                  "transition-all duration-300 ease-out origin-bottom",
                  isCategoriesOpen 
                    ? "opacity-100 scale-100 translate-y-0" 
                    : "opacity-0 scale-95 translate-y-2 pointer-events-none"
                )}
              >
                <button
                  onClick={() => {
                    setSelectedCategory(null);
                    setIsCategoriesOpen(false);
                  }}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200",
                    selectedCategory === null 
                      ? "bg-primary text-primary-foreground" 
                      : "hover:bg-secondary/80 text-foreground"
                  )}
                >
                  <div className={cn(
                    "w-2 h-2 rounded-full transition-colors duration-200",
                    selectedCategory === null ? "bg-primary-foreground" : "bg-muted-foreground/50"
                  )} />
                  All Categories
                  <Badge variant="outline" className="ml-auto text-xs bg-background/50">
                    {packs.length}
                  </Badge>
                </button>
                {categories.map((cat) => {
                  const categoryCount = packs.filter(p => p.category_id === cat.id).length;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setIsCategoriesOpen(false);
                      }}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200",
                        selectedCategory === cat.id 
                          ? "bg-primary text-primary-foreground" 
                          : "hover:bg-secondary/80 text-foreground"
                      )}
                    >
                      <div className={cn(
                        "w-2 h-2 rounded-full transition-colors duration-200",
                        selectedCategory === cat.id ? "bg-primary-foreground" : "bg-muted-foreground/50"
                      )} />
                      {cat.name}
                      <Badge variant="outline" className="ml-auto text-xs bg-background/50">
                        {categoryCount}
                      </Badge>
                    </button>
                  );
                })}
              </div>
              
              {/* Backdrop to close dropdown */}
              {isCategoriesOpen && (
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setIsCategoriesOpen(false)}
                />
              )}
            </div>
          </div>
        </AnimatedSection>

        {/* Packs Grid */}
        <AnimatedSection delay={0.3} className="container mx-auto px-4">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-80 bg-card border border-border rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filteredPacks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredPacks.map((pack) => (
                <DigitalPackCard key={pack.id} pack={pack} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <Package className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No packs found</h3>
              <p className="text-muted-foreground">
                {searchQuery || selectedCategory || filterType !== 'all' 
                  ? 'Try adjusting your filters' 
                  : 'Check back soon for new packs!'}
              </p>
            </div>
          )}
        </AnimatedSection>
      </main>

      <Footer />
      <WhatsAppWidget />
    </div>
  );
};

export default Packs;
