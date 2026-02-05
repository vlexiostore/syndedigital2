import { Button } from '@/components/ui/button';
import { Search, Star, Users, Zap, MessageCircle } from 'lucide-react';
import { useSearch } from '@/contexts/SearchContext';
import AnimatedSection from './AnimatedSection';
import { useSiteSettings } from '@/hooks/use-site-settings';
import TypewriterText from './TypewriterText';
import LiveToolStrip from './LiveToolStrip';

const Hero = () => {
  const { searchQuery, setSearchQuery, setIsSearchOpen } = useSearch();
  const { settings } = useSiteSettings();
  const tags = ['ChatGPT Plus', 'SEMRush', 'Canva Pro', 'Adobe Creative Cloud'];
  
  const stats = [
    { icon: Users, value: settings.hero_stat_customers || '2k+', label: settings.hero_stat_customers_label || 'Happy Customers' },
    { icon: Star, value: settings.hero_stat_rating || '4.9/5', label: settings.hero_stat_rating_label || 'Rating' },
    { icon: Zap, value: settings.hero_stat_access || 'Instant', label: settings.hero_stat_access_label || 'Access' },
  ];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (value.trim()) {
      setIsSearchOpen(true);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setIsSearchOpen(true);
    }
    if (e.key === 'Escape') {
      setSearchQuery('');
      setIsSearchOpen(false);
    }
  };

  return (
    <section className="relative flex items-center justify-center pt-20 sm:pt-24 pb-6 sm:pb-10 overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-gradient-hero" />
      <div className="absolute top-1/4 left-1/4 w-48 sm:w-96 h-48 sm:h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-48 sm:w-96 h-48 sm:h-96 bg-accent/10 rounded-full blur-3xl animate-pulse delay-1000" />
      
      {/* Bottom Gradient Blend - Fades to next section */}
      <div className="absolute bottom-0 left-0 right-0 h-24 sm:h-32 bg-gradient-to-b from-transparent to-background pointer-events-none z-20" />
      
      <div className="container mx-auto px-3 sm:px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Quick Tags */}
          <AnimatedSection delay={0}>
            <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 mb-8 sm:mb-14">
              {tags.map((tag) => (
                <Button key={tag} variant="tag" size="sm" className="text-xs px-2 py-1 sm:px-3 sm:py-1.5">
                  {tag}
                </Button>
              ))}
            </div>
          </AnimatedSection>

          {/* Main Headline */}
          <AnimatedSection delay={100}>
            <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-7xl font-bold mb-7 sm:mb-12 leading-tight font-montserrat">
              <span className="text-foreground">Your Trusted Source for </span>
              <span className="text-primary">Digital Subscriptions</span>
            </h1>
          </AnimatedSection>

          {/* Subheadline */}
          <AnimatedSection delay={200}>
            <p className="text-sm sm:text-lg md:text-xl text-muted-foreground mb-8 sm:mb-14 max-w-2xl mx-auto leading-relaxed px-2">
              <TypewriterText 
                text="AI, SEO & Creative subscriptions — delivered instantly, backed by support."
                speed={40}
                delay={800}
              />
            </p>
          </AnimatedSection>

          {/* Search Bar */}
          <AnimatedSection delay={300}>
            <div className="relative max-w-xl mx-auto mb-8 sm:mb-14 px-2 sm:px-0">
              <Search className="absolute left-5 sm:left-4 top-1/2 -translate-y-1/2 h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchChange}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search for tools..."
                className="w-full h-11 sm:h-14 pl-10 sm:pl-12 pr-4 rounded-xl bg-secondary border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all text-sm sm:text-base"
              />
            </div>
          </AnimatedSection>

          {/* CTA Button */}
          <AnimatedSection delay={400}>
            <a 
              href={(settings as any)?.whatsapp_channel_url || 'https://whatsapp.com/channel/0029VbBUUlJKgsNoEnx2bk1V'} 
              target="_blank" 
              rel="noopener noreferrer"
            >
              <Button variant="whatsappChannel" size="xl" className="mb-6 sm:mb-8 text-sm sm:text-base px-5 sm:px-8 py-2.5 sm:py-3 gap-2">
                <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                Join Our WhatsApp Channel
              </Button>
            </a>
            <p className="text-xs sm:text-sm text-muted-foreground">
              No setup fees • Instant delivery
            </p>
          </AnimatedSection>

          {/* Stats */}
          <AnimatedSection delay={500}>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-8 mt-10 sm:mt-16">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col items-center">
                  <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
                    <stat.icon className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                    <span className="text-lg sm:text-2xl md:text-3xl font-bold text-foreground font-montserrat">{stat.value}</span>
                  </div>
                  <span className="text-xs sm:text-sm text-muted-foreground">{stat.label}</span>
                </div>
              ))}
            </div>
          </AnimatedSection>
        </div>

        {/* Live Tool Strip - Now inside Hero */}
        <AnimatedSection delay={600}>
          <div className="mt-6 sm:mt-10">
            <LiveToolStrip />
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
};

export default Hero;
