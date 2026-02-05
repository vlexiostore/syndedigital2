import Header from '@/components/Header';
import Footer from '@/components/Footer';
import FloatingParticles from '@/components/FloatingParticles';
import WhatsAppWidget from '@/components/WhatsAppWidget';
import AnimatedSection from '@/components/AnimatedSection';
import { Button } from '@/components/ui/button';
import { usePageTracking } from '@/hooks/use-page-tracking';
import { usePageContent } from '@/hooks/use-page-content';
import { 
  Shield, 
  Zap, 
  RefreshCw, 
  MessageCircle, 
  AlertTriangle, 
  Clock, 
  XCircle, 
  HelpCircle,
  CheckCircle,
  DollarSign
} from 'lucide-react';

const WhyUs = () => {
  usePageTracking();
  const { getContent, loading } = usePageContent('why-us');

  const problems = [
    { icon: AlertTriangle, text: "Fake tools, ghost sellers" },
    { icon: Clock, text: "Tools stop working in 2 days" },
    { icon: XCircle, text: "No refund, no support" },
    { icon: HelpCircle, text: "Confusion & zero trust" },
  ];

  const solutions = [
    { icon: CheckCircle, text: "100% Official Licenses" },
    { icon: Zap, text: "Instant Delivery" },
    { icon: RefreshCw, text: "Refund or Replacement Guarantee" },
    { icon: MessageCircle, text: "Real-time WhatsApp Support" },
  ];

  const features = [
    {
      icon: Shield,
      title: "Official Tools Only",
      description: "No grey market. No cracked software.",
    },
    {
      icon: MessageCircle,
      title: "24/7 WhatsApp Support",
      description: "You'll always have help when you need it.",
    },
    {
      icon: DollarSign,
      title: "Affordable Bundles",
      description: "Tools starting from just PKR 99/month.",
    },
    {
      icon: RefreshCw,
      title: "Instant Replacement",
      description: "Something stopped? We fix or refund—fast.",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background bg-grid-pattern relative">
      <FloatingParticles />
      <Header />
      <main className="relative z-10 pt-24">
        {/* Hero Section */}
        <section className="py-20">
          <div className="container mx-auto px-4 text-center">
            <AnimatedSection>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 font-montserrat">
                <span className="text-gradient-primary italic">
                  {getContent('hero_title', 'Your Tools. Our Trust.')}
                </span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                {getContent('hero_subtitle', 'Official AI & SEO tools. Affordable prices. Real support.')}
              </p>
              <a href="https://wa.me/923147025402" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="rounded-full px-8">
                  Contact Us
                </Button>
              </a>
            </AnimatedSection>
          </div>
        </section>

        {/* Problem vs Solution Section */}
        <section className="py-16 bg-primary rounded-3xl mx-4 md:mx-8 lg:mx-16">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto">
              {/* The Problem */}
              <AnimatedSection delay={100}>
                <div>
                  <h2 className="text-2xl font-bold text-primary-foreground mb-6 font-montserrat">
                    The Problem
                  </h2>
                  <ul className="space-y-4">
                    {problems.map((item, index) => (
                      <li key={index} className="flex items-center gap-3 text-primary-foreground/80">
                        <item.icon className="h-5 w-5 text-primary-foreground/60 shrink-0" />
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </AnimatedSection>

              {/* Our Solution */}
              <AnimatedSection delay={200}>
                <div>
                  <h2 className="text-2xl font-bold text-primary-foreground mb-6 font-montserrat">
                    Our Solution
                  </h2>
                  <ul className="space-y-4">
                    {solutions.map((item, index) => (
                      <li key={index} className="flex items-center gap-3 text-primary-foreground/80">
                        <item.icon className="h-5 w-5 text-primary-foreground shrink-0" />
                        <span>{item.text}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <AnimatedSection>
              <h2 className="text-3xl sm:text-4xl font-bold text-center text-foreground mb-12 font-montserrat">
                What Sets Syne Digitals Apart?
              </h2>
            </AnimatedSection>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <AnimatedSection key={index} delay={index * 100}>
                  <div className="bg-card border border-border rounded-2xl p-6 text-center h-full hover:shadow-primary hover:border-primary/30 transition-all duration-300">
                    <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                      <feature.icon className="h-7 w-7 text-primary" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground mb-2 font-montserrat">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-secondary rounded-3xl mx-4 md:mx-8 lg:mx-16 mb-16">
          <div className="container mx-auto px-4 text-center">
            <AnimatedSection>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4 font-montserrat">
                {getContent('cta_title', 'Ready to Get Started?')}
              </h2>
              <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                {getContent('cta_subtitle', 'Join thousands of happy customers who trust Syne Digitals for their premium tools.')}
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a href="/tools">
                  <Button size="lg" className="rounded-full px-8">
                    Browse Tools
                  </Button>
                </a>
                <a href="https://wa.me/923147025402" target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="lg" className="rounded-full px-8 gap-2">
                    <MessageCircle className="h-5 w-5" />
                    Chat on WhatsApp
                  </Button>
                </a>
              </div>
            </AnimatedSection>
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppWidget />
    </div>
  );
};

export default WhyUs;