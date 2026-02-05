import { MessageCircle, Mail, Phone, MapPin, Instagram, Facebook, Twitter, Youtube, Linkedin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TransitionLink from '@/components/TransitionLink';
import { useSiteSettings } from '@/hooks/use-site-settings';
import { usePageVisibility } from '@/hooks/use-page-visibility';
import logo from '@/assets/syne-digitals-logo.png';

const Footer = () => {
  const { settings, getWhatsAppUrl } = useSiteSettings();
  const { isPageEnabled } = usePageVisibility();
  const currentYear = new Date().getFullYear();

  const allQuickLinks = [
    { name: 'All Tools', href: '/tools', slug: 'tools' },
    { name: 'Testimonials', href: '/#testimonials', slug: null },
    { name: 'Why Choose Us', href: '/why-us', slug: 'why-us' },
    { name: 'About Us', href: '/about', slug: 'about' },
  ];

  // Filter quick links based on page visibility
  const quickLinks = allQuickLinks.filter(link => !link.slug || isPageEnabled(link.slug));

  const popularTools = [
    { name: 'ChatGPT Plus', href: '/tools' },
    { name: 'CapCut Pro', href: '/tools' },
    { name: 'Canva Pro', href: '/tools' },
    { name: 'SEMRush', href: '/tools' },
  ];

  const allPolicyLinks = [
    { name: 'Privacy Policy', href: '/privacy-policy', slug: 'privacy-policy' },
    { name: 'Refund Policy', href: '/refund-policy', slug: 'refund-policy' },
    { name: 'Terms of Service', href: '/terms-of-service', slug: 'terms-of-service' },
  ];

  // Filter policy links based on page visibility
  const policyLinks = allPolicyLinks.filter(link => isPageEnabled(link.slug));

  // Build social links from settings
  const socialLinks = [
    { url: settings.instagram_url, icon: Instagram, label: 'Instagram' },
    { url: settings.facebook_url, icon: Facebook, label: 'Facebook' },
    { url: settings.twitter_url, icon: Twitter, label: 'Twitter' },
    { url: settings.youtube_url, icon: Youtube, label: 'YouTube' },
    { url: settings.linkedin_url, icon: Linkedin, label: 'LinkedIn' },
  ].filter(link => link.url);

  const copyrightText = settings.copyright_text || `© ${currentYear} ${settings.site_name}. All rights reserved.`;

  return (
    <footer className="bg-background relative">
      {/* Top Gradient Blend - Receives from Testimonials */}
      <div className="absolute top-0 left-0 right-0 h-16 sm:h-24 bg-gradient-to-b from-secondary/50 to-transparent pointer-events-none z-10" />
      
      {/* CTA Section */}
      <div className="bg-secondary/50 py-8 sm:py-16 relative z-[5]">
        <div className="container mx-auto px-3 sm:px-4 text-center">
          <h2 className="text-lg sm:text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-2 sm:mb-4 font-montserrat">
            Ready to Save Money on Premium Tools?
          </h2>
          <p className="text-xs sm:text-base text-muted-foreground mb-4 sm:mb-8 max-w-2xl mx-auto px-2">
            Join 8k+ satisfied customers who are saving up to 75% on premium AI and SEO tools
          </p>
          <div className="flex flex-wrap justify-center gap-2 sm:gap-4">
            <a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
              <Button className="gap-1.5 sm:gap-2 bg-primary hover:bg-primary/90 text-primary-foreground px-4 sm:px-8 text-xs sm:text-sm py-2 sm:py-2.5">
                <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                Contact on WhatsApp
              </Button>
            </a>
            <TransitionLink to="/tools">
              <Button variant="outline" className="px-4 sm:px-8 text-xs sm:text-sm py-2 sm:py-2.5">
                Browse All Tools
              </Button>
            </TransitionLink>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="border-t border-border py-8 sm:py-12">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-12">
            {/* Brand Section */}
            <div className="col-span-2 sm:col-span-1">
              <TransitionLink to="/" className="flex items-center gap-1.5 sm:gap-2 mb-3 sm:mb-4">
                {settings.logo_url ? (
                  <img src={settings.logo_url} alt={settings.site_name} className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg object-cover" />
                ) : (
                  <img src={logo} alt={settings.site_name} className="h-8 w-8 sm:h-10 sm:w-10 rounded-lg object-cover" />
                )}
                <span className="text-base sm:text-xl font-bold font-montserrat">
                  <span className="text-foreground">Syne </span>
                  <span className="text-primary">Di</span>
                  <span className="text-foreground">g</span>
                  <span className="text-primary">itals</span>
                </span>
              </TransitionLink>
              <p className="text-xs sm:text-sm text-muted-foreground mb-4 sm:mb-6">
                {settings.footer_text || 'Your trusted partner for premium AI and SEO tools at unbeatable prices.'}
              </p>
              {/* Social Icons */}
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                {socialLinks.length > 0 ? (
                  socialLinks.map((social) => {
                    const Icon = social.icon;
                    return (
                      <a 
                        key={social.label}
                        href={social.url!} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                        aria-label={social.label}
                      >
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                      </a>
                    );
                  })
                ) : (
                  <>
                    <a 
                      href="https://instagram.com" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                    >
                      <Instagram className="h-4 w-4 sm:h-5 sm:w-5" />
                    </a>
                  </>
                )}
                <a 
                  href={getWhatsAppUrl()} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                >
                  <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                </a>
                {settings.email && (
                  <a 
                    href={`mailto:${settings.email}`}
                    className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg border border-border flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary transition-colors"
                  >
                    <Mail className="h-4 w-4 sm:h-5 sm:w-5" />
                  </a>
                )}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="font-semibold text-foreground mb-3 sm:mb-4 text-sm sm:text-base">Quick Links</h3>
              <ul className="space-y-2 sm:space-y-3">
                {quickLinks.map((link) => (
                  <li key={link.name}>
                    <TransitionLink
                      to={link.href}
                      className="text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {link.name}
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </div>

            {/* Popular Tools */}
            <div>
              <h3 className="font-semibold text-foreground mb-3 sm:mb-4 text-sm sm:text-base">Popular Tools</h3>
              <ul className="space-y-2 sm:space-y-3">
                {popularTools.map((tool) => (
                  <li key={tool.name}>
                    <TransitionLink
                      to={tool.href}
                      className="text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      {tool.name}
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Us */}
            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-semibold text-foreground mb-3 sm:mb-4 text-sm sm:text-base">Contact Us</h3>
              <ul className="space-y-3 sm:space-y-4">
                {settings.whatsapp_number && (
                  <li>
                    <a 
                      href={getWhatsAppUrl()} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-start gap-2 sm:gap-3 text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[10px] sm:text-xs text-muted-foreground/70">Primary</p>
                        <p>{settings.whatsapp_number}</p>
                      </div>
                    </a>
                  </li>
                )}
                {settings.email && (
                  <li>
                    <a 
                      href={`mailto:${settings.email}`}
                      className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm text-primary hover:text-primary/80 transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                      <span className="break-all">{settings.email}</span>
                    </a>
                  </li>
                )}
                {(settings.address || settings.city || settings.country) && (
                  <li className="flex items-start gap-2 sm:gap-3 text-xs sm:text-sm text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 mt-0.5" />
                    <span>
                      {[settings.address, settings.city, settings.country].filter(Boolean).join(', ')}
                    </span>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border py-4 sm:py-6">
        <div className="container mx-auto px-3 sm:px-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
            <p className="text-xs sm:text-sm text-muted-foreground text-center sm:text-left">
              {copyrightText}
            </p>
            <nav className="flex flex-wrap justify-center gap-3 sm:gap-6">
              {policyLinks.map((link) => (
                <TransitionLink
                  key={link.name}
                  to={link.href}
                  className="text-xs sm:text-sm text-muted-foreground hover:text-primary transition-colors"
                >
                  {link.name}
                </TransitionLink>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
