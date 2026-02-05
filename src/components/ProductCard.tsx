import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, CheckCircle, Eye } from 'lucide-react';
import TransitionLink from '@/components/TransitionLink';
import { useCurrency } from '@/contexts/CurrencyContext';
import { cn } from '@/lib/utils';

interface ProductFeature {
  id: string;
  feature: string;
}

interface ProductPlan {
  id: string;
  name: string;
  original_price: number;
  discounted_price: number;
  discount: number;
  period: string;
  popular: boolean | null;
}

interface ProductCardProps {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
  price: number;
  bestValue?: boolean;
  features?: ProductFeature[];
  plans?: ProductPlan[];
}

const ProductCard = ({
  id,
  name,
  description,
  image,
  category,
  price,
  bestValue = false,
  features = [],
  plans = [],
}: ProductCardProps) => {
  const { formatPrice } = useCurrency();
  
  // Get the first (or popular) plan for pricing display
  const displayPlan = plans.find(p => p.popular) || plans[0];
  const displayFeatures = features.slice(0, 3);
  
  // Calculate discount percentage if we have a plan
  const discountPercent = displayPlan?.discount || 0;
  const originalPrice = displayPlan?.original_price || price * 2;
  const currentPrice = displayPlan?.discounted_price || price;
  const period = displayPlan?.period || 'month';

  return (
    <TransitionLink to={`/product/${id}`} className="block h-full">
      <div className="group relative h-full rounded-xl sm:rounded-2xl overflow-hidden bg-card border border-border hover:border-primary/40 transition-all duration-500 flex flex-col shadow-card hover:shadow-primary">
        
        {/* Verified Badge - Top Right */}
        <div className="absolute top-3 sm:top-4 right-3 sm:right-4 z-20">
          <Badge className="bg-primary text-primary-foreground px-2.5 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs font-medium gap-1 sm:gap-1.5 shadow-lg rounded-full">
            <CheckCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            Verified
          </Badge>
        </div>

        {/* Top Image Section - Full Size */}
        <div className="relative h-40 sm:h-56 overflow-hidden flex-shrink-0 bg-secondary/20">
          <img
            src={image || '/placeholder.svg'}
            alt={`${name} - Premium ${category} tool available at Syne Digitals`}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>

        {/* Content Section */}
        <div className="p-4 sm:p-6 flex-1 flex flex-col">
          {/* Product Name */}
          <h3 className="text-base sm:text-xl font-bold text-foreground line-clamp-2 leading-tight mb-2 sm:mb-3">
            {name}
          </h3>

          {/* Description */}
          <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 leading-relaxed mb-3 sm:mb-4">
            {description}
          </p>

          {/* Rating + Category Row */}
          <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <Star className="h-4 w-4 sm:h-5 sm:w-5 fill-primary text-primary" />
              <span className="text-sm sm:text-base font-semibold text-foreground">4.9</span>
            </div>
            <Badge variant="secondary" className="text-[10px] sm:text-xs px-2 sm:px-3 py-0.5 sm:py-1 rounded-full">
              {category}
            </Badge>
          </div>

          {/* Pricing Section */}
          <div className="bg-secondary/60 rounded-lg sm:rounded-xl p-2.5 sm:p-4 space-y-1.5 sm:space-y-2 mb-3 sm:mb-4 ring-2 ring-primary/50 shadow-[0_0_15px_rgba(255,215,0,0.3)]">
            {/* Plan Name + Best Value Badge */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] sm:text-xs text-muted-foreground font-medium">
                {period} Price
              </span>
              {bestValue && (
                <Badge className="bg-primary text-primary-foreground text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full font-medium">
                  Best Value
                </Badge>
              )}
            </div>

            {/* Original Price + Discount Badge */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-[10px] sm:text-xs text-muted-foreground line-through">
                {formatPrice(originalPrice)}
              </span>
              {discountPercent > 0 && (
                <Badge className="bg-green-500/90 text-primary-foreground text-[9px] sm:text-[10px] px-1.5 sm:px-2 py-0.5 rounded-full">
                  Save {discountPercent}%
                </Badge>
              )}
            </div>

            {/* Current Price */}
            <div className="flex items-baseline gap-1">
              <span className="text-lg sm:text-2xl font-bold text-primary">
                {formatPrice(currentPrice)}
              </span>
              <span className="text-[10px] sm:text-xs text-muted-foreground font-medium">
                /{period}
              </span>
            </div>

            {/* Limited Time Offer */}
            <p className="text-[9px] sm:text-[10px] text-primary font-semibold">
              Limited Time Offer
            </p>
          </div>

          {/* Features List */}
          {displayFeatures.length > 0 && (
            <div className="space-y-2 sm:space-y-3 flex-1 mb-4 sm:mb-5">
              {displayFeatures.map((feature) => (
                <div key={feature.id} className="flex items-start gap-2 sm:gap-3">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-muted-foreground line-clamp-1">
                    {feature.feature}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* CTA Button */}
          <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-2.5 sm:py-4 rounded-xl sm:rounded-2xl transition-all duration-300 gap-2 sm:gap-2.5 mt-auto text-xs sm:text-base glow-gold">
            <Eye className="h-4 w-4 sm:h-5 sm:w-5" />
            View Details & Plans
          </Button>
        </div>
      </div>
    </TransitionLink>
  );
};

export default ProductCard;
