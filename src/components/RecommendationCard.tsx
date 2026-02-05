import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShoppingCart } from 'lucide-react';
import TransitionLink from '@/components/TransitionLink';
import { useCurrency } from '@/contexts/CurrencyContext';

interface RecommendationCardProps {
  id: string;
  name: string;
  image: string;
  category: string;
  price: number;
}

const RecommendationCard = ({
  id,
  name,
  image,
  category,
  price,
}: RecommendationCardProps) => {
  const { formatPrice } = useCurrency();

  return (
    <TransitionLink to={`/product/${id}`} className="block h-full">
      <div className="group relative h-full rounded-2xl overflow-hidden bg-card border border-border hover:border-primary/40 transition-all duration-300 flex flex-col">
        {/* Category Badge - Top Left */}
        <div className="absolute top-3 left-3 z-10">
          <Badge variant="secondary" className="text-xs px-2 py-1 bg-secondary/90">
            {category}
          </Badge>
        </div>

        {/* Image Section */}
        <div className="relative h-40 overflow-hidden bg-secondary/30">
          <img
            src={image || '/placeholder.svg'}
            alt={name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </div>

        {/* Content Section */}
        <div className="p-4 flex-1 flex flex-col gap-2">
          {/* Product Name */}
          <h3 className="text-base font-semibold text-foreground line-clamp-1">
            {name}
          </h3>

          {/* Price Row */}
          <div className="flex items-center justify-between mt-auto">
            <div>
              <p className="text-xs text-muted-foreground">Starting from</p>
              <p className="text-lg font-bold text-primary">{formatPrice(price)}</p>
            </div>
            <Button 
              size="icon" 
              variant="outline" 
              className="h-10 w-10 rounded-xl border-border hover:bg-primary hover:text-primary-foreground hover:border-primary"
            >
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </TransitionLink>
  );
};

export default RecommendationCard;
