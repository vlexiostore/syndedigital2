import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { MessageCircle, Menu, X, Search } from 'lucide-react';
import { useSearch } from '@/contexts/SearchContext';
import TransitionLink from '@/components/TransitionLink';
import { useSiteSettings } from '@/hooks/use-site-settings';
import { usePageVisibility } from '@/hooks/use-page-visibility';
import logo from '@/assets/syne-digitals-logo.png';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const { searchQuery, setSearchQuery, setIsSearchOpen } = useSearch();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { settings, getWhatsAppUrl } = useSiteSettings();
  const { isPageEnabled } = usePageVisibility();
  const location = useLocation();

  const allNavLinks = [
    { name: 'Home', href: '/', slug: 'home' },
    { name: 'Tools', href: '/tools', slug: 'tools' },
    { name: 'Bundles', href: '/packs', slug: 'packs' },
    { name: 'Courses', href: '/courses', slug: 'courses' },
    { name: 'Why Us', href: '/why-us', slug: 'why-us' },
    { name: 'About', href: '/about', slug: 'about' },
    { name: 'Contact', href: '/contact', slug: 'contact' },
  ];

  // Filter nav links based on page visibility (except Home which is always visible)
  const navLinks = allNavLinks.filter(link => link.slug === 'home' || isPageEnabled(link.slug));

  const handleSearchClick = () => {
    setIsSearchVisible(true);
    setTimeout(() => searchInputRef.current?.focus(), 100);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (value.trim()) {
      setIsSearchOpen(true);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsSearchVisible(false);
      setSearchQuery('');
      setIsSearchOpen(false);
    }
    if (e.key === 'Enter' && searchQuery.trim()) {
      setIsSearchOpen(true);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchInputRef.current && !searchInputRef.current.contains(e.target as Node)) {
        if (!searchQuery.trim()) {
          setIsSearchVisible(false);
        }
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [searchQuery]);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 py-3 px-4 sm:px-6 lg:px-10 bg-background/80 backdrop-blur-xl border-b border-border/20">
      <div className="w-full">
        <div className="flex items-center justify-between">
          {/* Logo - Far Left Edge */}
          <TransitionLink to="/" className="flex items-center gap-2 shrink-0">
            {settings.logo_url ? (
              <img src={settings.logo_url} alt={settings.site_name} className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg object-cover" />
            ) : (
              <img src={logo} alt={settings.site_name} className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg object-cover" />
            )}
            <span className="text-base sm:text-xl font-bold font-montserrat">
              <span className="text-foreground">Syne </span>
              <span className="text-primary">Di</span>
              <span className="text-foreground">g</span>
              <span className="text-primary">itals</span>
            </span>
          </TransitionLink>

          {/* Center Navigation Pill - Desktop Only */}
          <nav className="hidden lg:flex items-center absolute left-1/2 -translate-x-1/2">
            <div className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-secondary/40 backdrop-blur-xl border border-border/30 shadow-lg">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href;
                return (
                  <TransitionLink
                    key={link.name}
                    to={link.href}
                    className={`relative px-4 py-2 transition-colors duration-200 text-sm font-medium rounded-full hover:bg-secondary/60 ${isActive ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    {link.name}
                    {isActive && (
                      <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary" />
                    )}
                  </TransitionLink>
                );
              })}
            </div>
          </nav>

          {/* Right Side Actions - Far Right */}
          <div className="hidden md:flex items-center gap-2">
            {/* Search */}
            {isSearchVisible ? (
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search..."
                  className="w-40 h-9 pl-9 pr-3 rounded-full bg-secondary/40 backdrop-blur-xl border border-border/30 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all"
                />
              </div>
            ) : (
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleSearchClick}
                className="h-9 w-9 rounded-full hover:bg-secondary/40"
              >
                <Search className="h-4 w-4" />
              </Button>
            )}

            {/* WhatsApp Button */}
            <a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
              <Button className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-4 h-9 text-sm font-medium">
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </Button>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="lg:hidden p-2 text-foreground rounded-full hover:bg-secondary/40 transition-colors"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden mt-3 p-4 rounded-2xl bg-secondary/40 backdrop-blur-xl border border-border/30">
            <nav className="flex flex-col gap-2">
              {/* Mobile Search */}
              <div className="relative mb-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={handleSearchChange}
                  onKeyDown={handleSearchKeyDown}
                  placeholder="Search..."
                  className="w-full h-10 pl-9 pr-3 rounded-full bg-secondary/60 border border-border/30 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent"
                />
              </div>
              {navLinks.map((link) => (
                <TransitionLink
                  key={link.name}
                  to={link.href}
                  className="text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors duration-200 text-sm font-medium py-2.5 px-4 rounded-full"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.name}
                </TransitionLink>
              ))}
              <a href={getWhatsAppUrl()} target="_blank" rel="noopener noreferrer" className="mt-2">
                <Button className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full">
                  <MessageCircle className="h-4 w-4" />
                  Order via WhatsApp
                </Button>
              </a>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
