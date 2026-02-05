import { Shield, Award, HeadphonesIcon, XCircle, CheckCircle } from 'lucide-react';
import AnimatedSection from './AnimatedSection';

const TrustSection = () => {
  const features = [
    {
      icon: Shield,
      title: '100% Genuine Tools',
      description: 'All accounts are verified and sourced from official channels. No fake or cracked software.',
    },
    {
      icon: Award,
      title: 'Quality Guaranteed',
      description: 'Every purchase is backed by our money-back guarantee. Your satisfaction is our priority.',
    },
    {
      icon: HeadphonesIcon,
      title: '24/7 Support',
      description: 'Our dedicated support team is available around the clock to assist you with any issues.',
    },
  ];

  const comparisons = [
    { bad: 'Shared passwords that stop working', good: 'Private accounts with full access' },
    { bad: 'No support when issues arise', good: '24/7 WhatsApp support' },
    { bad: 'Hidden fees and unclear pricing', good: 'Transparent pricing, no surprises' },
    { bad: 'Slow or no delivery', good: 'Instant delivery guaranteed' },
  ];

  return (
    <section id="why-us" className="py-10 sm:py-20 relative">
      {/* Top Gradient Blend */}
      <div className="absolute top-0 left-0 right-0 h-12 sm:h-16 bg-gradient-to-b from-background to-transparent pointer-events-none z-10" />
      
      {/* Bottom Gradient Blend */}
      <div className="absolute bottom-0 left-0 right-0 h-12 sm:h-16 bg-gradient-to-b from-transparent to-background pointer-events-none z-10" />
      
      <div className="container mx-auto px-3 sm:px-4 relative z-[5]">
        {/* Section Header */}
        <AnimatedSection>
          <div className="text-center mb-8 sm:mb-16">
            <p className="text-primary text-xs sm:text-sm font-medium uppercase tracking-wider mb-1 sm:mb-2">
              Why Choose Us
            </p>
            <h2 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-2 sm:mb-4">
              The Syne Digitals Difference
            </h2>
            <p className="text-sm sm:text-lg text-muted-foreground max-w-2xl mx-auto px-2">
              We're not like other resellers. Here's what sets us apart.
            </p>
          </div>
        </AnimatedSection>

        {/* Trust Features */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8 mb-8 sm:mb-16">
          {features.map((feature, index) => (
            <AnimatedSection key={index} delay={index * 150}>
              <div className="bg-card border border-border rounded-xl sm:rounded-2xl p-4 sm:p-8 text-center transition-all duration-300 hover:border-primary/50 hover:shadow-primary h-full">
                <div className="inline-flex items-center justify-center w-10 h-10 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-primary/10 mb-3 sm:mb-6">
                  <feature.icon className="h-5 w-5 sm:h-8 sm:w-8 text-primary" />
                </div>
                <h3 className="text-base sm:text-xl font-semibold text-foreground mb-2 sm:mb-3">{feature.title}</h3>
                <p className="text-xs sm:text-base text-muted-foreground">{feature.description}</p>
              </div>
            </AnimatedSection>
          ))}
        </div>

        {/* Comparison */}
        <AnimatedSection>
          <div className="max-w-3xl mx-auto">
            <h3 className="text-lg sm:text-2xl font-bold text-foreground text-center mb-4 sm:mb-8">
              Scammer Tactics vs. Syne Digitals
            </h3>
            <div className="space-y-2 sm:space-y-4">
              {comparisons.map((item, index) => (
                <AnimatedSection key={index} delay={index * 100} direction="left">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-4">
                    <div className="flex items-center gap-2 sm:gap-3 bg-destructive/10 border border-destructive/20 rounded-lg sm:rounded-xl p-2.5 sm:p-4">
                      <XCircle className="h-4 w-4 sm:h-5 sm:w-5 text-destructive shrink-0" />
                      <span className="text-xs sm:text-sm text-muted-foreground">{item.bad}</span>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3 bg-[hsl(var(--green))]/10 border border-[hsl(var(--green))]/20 rounded-lg sm:rounded-xl p-2.5 sm:p-4">
                      <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-[hsl(var(--green))] shrink-0" />
                      <span className="text-xs sm:text-sm text-foreground">{item.good}</span>
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
};

export default TrustSection;
