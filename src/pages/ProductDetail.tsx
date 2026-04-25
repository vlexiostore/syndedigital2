import { useParams } from 'react-router-dom';
import TransitionLink from '@/components/TransitionLink';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { 
  Star, 
  Check, 
  ArrowLeft, 
  MessageCircle, 
  Shield, 
  Clock, 
  HeadphonesIcon,
  Sparkles
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { trackProductView } from '@/hooks/use-page-tracking';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrency } from '@/contexts/CurrencyContext';
import { useSiteSettings } from '@/hooks/use-site-settings';
import ProductRecommendations from '@/components/ProductRecommendations';
import CouponRedeemDialog, { type AppliedCouponState } from '@/components/CouponRedeemDialog';
import { calculateDiscountedPrice } from '@/hooks/use-coupons';
interface ProductPlan {
  id: string;
  name: string;
  period: string;
  original_price: number;
  discounted_price: number;
  discount: number;
  popular: boolean;
}

interface ProductFeature {
  id: string;
  feature: string;
}

interface ProductFAQ {
  id: string;
  question: string;
  answer: string;
}

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  category_id: string | null;
  category_name: string | null;
  status: string;
  whatsapp_message: string | null;
}

const ProductDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { formatPrice, selectedCurrency } = useCurrency();
  const { settings } = useSiteSettings();
  const [product, setProduct] = useState<Product | null>(null);
  const [plans, setPlans] = useState<ProductPlan[]>([]);
  const [features, setFeatures] = useState<ProductFeature[]>([]);
  const [faqs, setFaqs] = useState<ProductFAQ[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<ProductPlan | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCouponState | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (slug) {
      fetchProduct(slug);
      trackProductView(slug);
    }
  }, [slug]);

  const fetchProduct = async (productId: string) => {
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
        whatsapp_message,
        categories (name)
      `)
      .eq('id', productId)
      .maybeSingle();

    if (error || !data) {
      setLoading(false);
      return;
    }

    setProduct({
      id: data.id,
      name: data.name,
      description: data.description,
      price: data.price,
      image: data.image,
      category_id: data.category_id,
      category_name: (data.categories as any)?.name || 'Uncategorized',
      status: data.status,
      whatsapp_message: data.whatsapp_message,
    });

    // Fetch plans, features, and FAQs in parallel
    const [plansRes, featuresRes, faqsRes] = await Promise.all([
      supabase.from('product_plans').select('*').eq('product_id', productId).order('discounted_price', { ascending: true }),
      supabase.from('product_features').select('*').eq('product_id', productId).order('sort_order', { ascending: true }),
      supabase.from('product_faqs').select('*').eq('product_id', productId).order('sort_order', { ascending: true }),
    ]);

    setPlans(plansRes.data || []);
    setFeatures(featuresRes.data || []);
    setFaqs(faqsRes.data || []);
    setLoading(false);
  };

  const generateWhatsAppLink = (plan?: ProductPlan) => {
    const whatsappNumber = settings.whatsapp_number?.replace(/\D/g, '') || '923147025402';
    if (!product) return `https://wa.me/${whatsappNumber}`;
    
    const baseMessage = product.whatsapp_message || `Hi! I'm interested in purchasing ${product.name}. Please share the details and payment options.`;
    const currencyInfo = selectedCurrency ? ` (Currency: ${selectedCurrency.currency_code})` : '';
    const finalPlanPrice = plan && appliedCoupon
      ? calculateDiscountedPrice(plan.discounted_price, appliedCoupon.discountPercent)
      : plan?.discounted_price;
    const planText = plan 
      ? ` - Plan: ${plan.name} (${formatPrice(finalPlanPrice ?? plan.discounted_price)}/${plan.period})${currencyInfo}${
          appliedCoupon ? ` - Coupon: ${appliedCoupon.code} (${appliedCoupon.discountPercent}% off)` : ''
        }`
      : currencyInfo;
    const message = `${baseMessage}${planText}`;
    // Use proper encoding for WhatsApp URL
    const encodedMessage = encodeURIComponent(message).replace(/%20/g, '+');
    return `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
  };

  if (loading) {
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
            <p className="text-muted-foreground text-sm mb-8">Loading product details...</p>

            {/* Progress Bar */}
            <div className="w-64 h-1.5 bg-secondary rounded-full overflow-hidden mb-4">
              <div 
                className="h-full bg-gradient-to-r from-primary to-accent rounded-full animate-pulse"
                style={{ width: '60%' }}
              />
            </div>

            {/* Loading Text */}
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

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Product not found</h1>
          <TransitionLink to="/">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Button>
          </TransitionLink>
        </div>
      </div>
    );
  }

  const couponOrderAmount = selectedPlan?.discounted_price ?? plans[0]?.discounted_price ?? product.price;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <div className="mb-8">
            <TransitionLink 
              to="/tools" 
              className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to All Tools
            </TransitionLink>
          </div>

          {/* Product Header */}
          <div className="grid lg:grid-cols-2 gap-12 mb-16">
            {/* Image */}
            <div className="relative">
              <div className="rounded-2xl overflow-hidden border border-border">
                <img
                  src={product.image || '/placeholder.svg'}
                  alt={product.name}
                  className="w-full h-48 sm:h-56 lg:h-64 object-cover"
                />
              </div>
              <Badge className="absolute top-4 right-4 bg-[hsl(var(--green))] text-foreground">
                Verified
              </Badge>
            </div>

            {/* Info */}
            <div>
              <Badge variant="secondary" className="mb-4">
                {product.category_name}
              </Badge>
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
                {product.name}
              </h1>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-5 w-5 ${i < 4 ? 'fill-primary text-primary' : 'text-muted-foreground'}`} 
                    />
                  ))}
                </div>
                <span className="text-lg font-medium text-foreground">4.8</span>
                <span className="text-muted-foreground">(500+ reviews)</span>
              </div>
              <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
                {product.description}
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

            </div>
          </div>

          {/* Pricing Plans */}
          {plans.length > 0 && (
            <section className="mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-8 text-center">
                Choose Your Plan
              </h2>
              <div className="grid sm:grid-cols-2 gap-6 max-w-3xl mx-auto">
                {plans.map((plan) => (
                  (() => {
                    const finalPrice = appliedCoupon
                      ? calculateDiscountedPrice(plan.discounted_price, appliedCoupon.discountPercent)
                      : plan.discounted_price;
                    return (
                  <div 
                    key={plan.id}
                    className={`relative bg-card border rounded-2xl p-6 transition-all cursor-pointer ${
                      selectedPlan?.id === plan.id 
                        ? 'border-primary shadow-primary' 
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => setSelectedPlan(plan)}
                  >
                    {plan.popular && (
                      <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground">
                        Most Popular
                      </Badge>
                    )}
                    
                    <h3 className="text-xl font-bold text-foreground mb-2">{plan.name}</h3>
                    
                    <div className="mb-4">
                      <span className="text-sm text-muted-foreground line-through">
                        {formatPrice(plan.original_price)}
                      </span>
                      <Badge className="ml-2 bg-destructive/20 text-destructive border-destructive/30 text-xs">
                        Save {plan.discount}%
                      </Badge>
                    </div>
                    
                    <div className="flex items-baseline gap-1 mb-6">
                      <span className="text-3xl font-bold text-primary">{formatPrice(finalPrice)}</span>
                      <span className="text-muted-foreground">/{plan.period}</span>
                    </div>
                    {appliedCoupon && (
                      <p className="text-xs text-green-500 mb-4">
                        Coupon {appliedCoupon.code} applied ({appliedCoupon.discountPercent}% off)
                      </p>
                    )}
                    
                    <a href={generateWhatsAppLink(plan)} target="_blank" rel="noopener noreferrer">
                      <Button 
                        variant="hero"
                        className="w-full gap-2"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Order This Plan
                      </Button>
                    </a>
                  </div>
                    );
                  })()
                ))}
              </div>
            </section>
          )}

          {/* Simple price display if no plans */}
          {plans.length === 0 && (
            <section className="mb-16 text-center">
              <div className="inline-block bg-card border border-border rounded-2xl p-8">
                <p className="text-sm text-muted-foreground mb-2">Starting from</p>
                <p className="text-4xl font-bold text-primary mb-2">
                  {formatPrice(appliedCoupon ? calculateDiscountedPrice(product.price, appliedCoupon.discountPercent) : product.price)}
                </p>
                {appliedCoupon && (
                  <p className="text-xs text-green-500 mb-4">
                    Coupon {appliedCoupon.code} applied ({appliedCoupon.discountPercent}% off)
                  </p>
                )}
                <a href={generateWhatsAppLink()} target="_blank" rel="noopener noreferrer">
                  <Button className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground" size="lg">
                    <MessageCircle className="h-5 w-5" />
                    Order via WhatsApp
                  </Button>
                </a>
              </div>
            </section>
          )}

          {/* Product Features */}
          {features.length > 0 && (
            <section className="mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-8 text-center">
                What's Included
              </h2>
              <div className="max-w-2xl mx-auto bg-card border border-border rounded-2xl p-6 sm:p-8">
                <ul className="space-y-4">
                  {features.map((feature) => (
                    <li key={feature.id} className="flex items-start gap-3">
                      <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <Check className="h-4 w-4 text-primary" />
                      </div>
                      <span className="text-foreground">{feature.feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* FAQs */}
          {faqs.length > 0 && (
            <section className="mb-16">
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-8 text-center">
                Frequently Asked Questions
              </h2>
              <div className="max-w-2xl mx-auto">
                <Accordion type="single" collapsible className="space-y-4">
                  {faqs.map((faq, index) => (
                    <AccordionItem 
                      key={faq.id} 
                      value={`faq-${index}`}
                      className="bg-card border border-border rounded-xl px-6"
                    >
                      <AccordionTrigger className="text-left text-foreground hover:no-underline py-4">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground pb-4">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </section>
          )}

          {/* Product Recommendations */}
          <ProductRecommendations 
            currentProductId={product.id} 
            categoryId={product.category_id} 
          />

          {/* CTA */}
          <section className="text-center bg-gradient-hero rounded-2xl p-8 sm:p-12 border border-border">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
              Order now and get instant access to {product.name}. Our team is available 24/7 to help you.
            </p>
            <a href={generateWhatsAppLink(selectedPlan || undefined)} target="_blank" rel="noopener noreferrer">
              <Button className="gap-2 bg-[#25D366] hover:bg-[#20BA5C] text-white" size="lg">
                <MessageCircle className="h-5 w-5" />
                Order via WhatsApp
              </Button>
            </a>
            <div className="mt-4 flex justify-center">
              <CouponRedeemDialog
                targetType="product"
                targetId={product.id}
                orderAmount={couponOrderAmount}
                onApplied={setAppliedCoupon}
              />
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetail;