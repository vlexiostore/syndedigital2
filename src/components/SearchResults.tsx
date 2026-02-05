import { useSearch } from '@/contexts/SearchContext';
import { X } from 'lucide-react';
import TransitionLink from '@/components/TransitionLink';

const SearchResults = () => {
  const { searchQuery, searchResults, isSearchOpen, setIsSearchOpen, setSearchQuery } = useSearch();

  if (!isSearchOpen || !searchQuery.trim()) return null;

  const handleClose = () => {
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  const handleResultClick = () => {
    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={handleClose}
      />
      
      {/* Results Container */}
      <div className="relative w-full max-w-2xl bg-card border border-border rounded-2xl shadow-primary overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <p className="text-sm text-muted-foreground">
            {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} for "{searchQuery}"
          </p>
          <button onClick={handleClose} className="p-1 hover:bg-secondary rounded-lg transition-colors">
            <X className="h-5 w-5 text-muted-foreground" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto">
          {searchResults.length > 0 ? (
            <div className="divide-y divide-border">
              {searchResults.map((product) => (
                <TransitionLink
                  key={product.id}
                  to={`/product/${product.id}`}
                  onClick={handleResultClick}
                  className="flex items-center gap-4 p-4 hover:bg-secondary transition-colors"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-14 h-14 object-cover rounded-lg"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-foreground truncate">{product.name}</h4>
                    <p className="text-sm text-muted-foreground truncate">{product.description}</p>
                    <span className="text-xs text-primary font-medium">{product.category_name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">
                      PKR {product.price.toLocaleString()}
                    </p>
                  </div>
                </TransitionLink>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <p className="text-muted-foreground">No products found for "{searchQuery}"</p>
              <p className="text-sm text-muted-foreground mt-1">Try searching for ChatGPT, Canva, or CapCut</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchResults;
