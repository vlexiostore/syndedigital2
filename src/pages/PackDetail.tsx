import { useParams } from 'react-router-dom';
import TransitionLink from '@/components/TransitionLink';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  MessageCircle, 
  Shield, 
  Clock, 
  HeadphonesIcon,
  ExternalLink,
  Gift,
  Check,
  Sparkles
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useSiteSettings } from '@/hooks/use-site-settings';
import { useDigitalPack } from '@/hooks/use-digital-packs';
import PackRecommendations from '@/components/PackRecommendations';
import CouponRedeemDialog, { type AppliedCouponState } from '@/components/CouponRedeemDialog';
import { calculateDiscountedPrice } from '@/hooks/use-coupons';
import { useState } from 'react';

const PackDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { formatPrice } = useCurrency();
  const { settings } = useSiteSettings();
  const { data: pack, isLoading } = useDigitalPack(id || '');
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCouponState | null>(null);

  const generateWhatsAppLink = () => {
    const whatsappNumber = settings.whatsapp_number?.replace(/\D/g, '') || '923147025402';
    if (!pack) return `https://wa.me/${whatsappNumber}`;
    
    const finalPrice = appliedCoupon ? calculateDiscountedPrice(pack.price, appliedCoupon.discountPercent) : pack.price;
    const message = (pack.whatsapp_message || 
      `Hi! I want to order ${pack.name}. Price: ${formatPrice(finalPrice)}`) +
      (appliedCoupon ? ` Coupon: ${appliedCoupon.code} (${appliedCoupon.discountPercent}% off).` : '');
    const encodedMessage = encodeURIComponent(message).replace(/%20/g, '+');
    return `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
  };

  // Parse description into features (split by newlines or periods)
  const getFeatures = () => {
    if (!pack?.description) return [];
    const lines = pack.description.split(/[.\n]/).filter(line => line.trim().length > 0);
    return lines.slice(0, 6); // Max 6 features
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background">
          {/* Animated Background */}
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" />
          </div>

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground font-montserrat mb-2">
              Syne Digitals
            </h1>
            <p className="text-muted-foreground text-sm mb-8">Loading pack details...</p>

            {/* Progress Bar */}
            <div className="w-64 h-1.5 bg-secondary rounded-full overflow-hidden mb-4">
              <div 
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full animate-pulse"
                style={{ width: '60%' }}
              />
            </div>

            {/* Loading Dots */}
            <div className="flex items-center gap-2">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-sm text-muted-foreground">Loading</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!pack) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Gift className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-4">Pack not found</h1>
          <p className="text-muted-foreground mb-6">The digital pack you're looking for doesn't exist or has been removed.</p>
          <TransitionLink to="/packs">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Packs
            </Button>
          </TransitionLink>
        </div>
      </div>
    );
  }

  const features = getFeatures();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <div className="mb-8">
            <TransitionLink 
              to="/packs" 
              className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to All Packs
            </TransitionLink>
          </div>

          {/* Pack Header */}
          <div className="grid lg:grid-cols-2 gap-12 mb-16">
            {/* Image */}
            <div className="relative">
              <div className="rounded-2xl overflow-hidden border border-border bg-secondary">
                {pack.image ? (
                  <img
                    src={pack.image}
                    alt={pack.name}
                    className="w-full h-80 lg:h-96 object-cover"
                  />
                ) : (
                  <div className="w-full h-80 lg:h-96 flex items-center justify-center">
                    <Gift className="h-24 w-24 text-muted-foreground/30" />
                  </div>
                )}
              </div>
              
              {/* Badges */}
              <div className="absolute top-4 left-4">
                <Badge className="bg-[hsl(var(--green))] text-foreground">
                  <Sparkles className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              </div>
              <div className="absolute top-4 right-4">
                {pack.is_free ? (
                  <Badge className="bg-green-500 hover:bg-green-500 text-white font-bold px-4 py-1.5 text-sm">
                    FREE
                  </Badge>
                ) : (
                  <Badge className="bg-primary hover:bg-primary text-primary-foreground font-bold px-4 py-1.5 text-sm">
                    {formatPrice(pack.price)}
                  </Badge>
                )}
              </div>
            </div>

            {/* Info */}
            <div>
              {pack.category && (
                <Badge variant="secondary" className="mb-4">
                  {pack.category.name}
                </Badge>
              )}
              
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
                {pack.name}
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                {pack.description || 'Get instant access to this premium digital pack. High-quality content delivered directly to you.'}
              </p>

              {/* Trust Badges */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="flex flex-col items-center text-center p-4 bg-secondary rounded-xl">
                  <Shield className="h-6 w-6 text-primary mb-2" />
                  <span className="text-sm font-medium text-foreground">100% Secure</span>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-secondary rounded-xl">
                  <Clock className="h-6 w-6 text-primary mb-2" />
                  <span className="text-sm font-medium text-foreground">Instant Access</span>
                </div>
                <div className="flex flex-col items-center text-center p-4 bg-secondary rounded-xl">
                  <HeadphonesIcon className="h-6 w-6 text-primary mb-2" />
                  <span className="text-sm font-medium text-foreground">24/7 Support</span>
                </div>
              </div>

              {/* Price Display for Paid Packs */}
              {!pack.is_free && (
                <div className="bg-card border border-border rounded-xl p-6 mb-6">
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-bold text-primary">
                      {formatPrice(appliedCoupon ? calculateDiscountedPrice(pack.price, appliedCoupon.discountPercent) : pack.price)}
                    </span>
                    <span className="text-muted-foreground">one-time</span>
                  </div>
                  {appliedCoupon && (
                    <p className="text-xs text-green-500 mb-2">
                      Coupon {appliedCoupon.code} applied ({appliedCoupon.discountPercent}% off)
                    </p>
                  )}
                  <p className="text-sm text-muted-foreground">
                    Lifetime access • No recurring charges
                  </p>
                </div>
              )}

              {/* Action Button */}
              {pack.is_free ? (
                <a 
                  href={pack.claim_link || '#'} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="block"
                >
                  <Button className="w-full gap-2 bg-green-500 hover:bg-green-600 text-white" size="lg">
                    <ExternalLink className="h-5 w-5" />
                    Claim Free Now
                  </Button>
                </a>
              ) : (
                <div className="space-y-3">
                  <a 
                    href={generateWhatsAppLink()} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <Button className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground" size="lg">
                      <MessageCircle className="h-5 w-5" />
                      Order Now via WhatsApp
                    </Button>
                  </a>
                  <CouponRedeemDialog
                    targetType="pack"
                    targetId={pack.id}
                    orderAmount={pack.price}
                    onApplied={setAppliedCoupon}
                  />
                </div>
              )}
            </div>
          </div>

          {/* What's Included Section */}
          {features.length > 0 && (
            <section className="mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-8 text-center">
                What's Included
              </h2>
              <div className="max-w-2xl mx-auto bg-card border border-border rounded-2xl p-6 sm:p-8">
                <ul className="space-y-4">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-foreground">{feature.trim()}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Related Packs */}
          <PackRecommendations 
            currentPackId={pack.id} 
            categoryId={pack.category_id} 
          />

          {/* CTA Banner */}
          <section className="text-center bg-gradient-hero rounded-2xl p-8 sm:p-12 border border-border mt-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
              {pack.is_free 
                ? `Claim ${pack.name} for free and start using it right away!`
                : `Order ${pack.name} now and get instant access. Our team is available 24/7 to help you.`
              }
            </p>
            {pack.is_free ? (
              <a href={pack.claim_link || '#'} target="_blank" rel="noopener noreferrer">
                <Button className="gap-2 bg-green-500 hover:bg-green-600 text-white" size="lg">
                  <ExternalLink className="h-5 w-5" />
                  Claim Free Now
                </Button>
              </a>
            ) : (
              <a href={generateWhatsAppLink()} target="_blank" rel="noopener noreferrer">
                <Button className="gap-2 bg-[#25D366] hover:bg-[#20BA5C] text-white" size="lg">
                  <MessageCircle className="h-5 w-5" />
                  Order via WhatsApp
                </Button>
              </a>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PackDetail;
