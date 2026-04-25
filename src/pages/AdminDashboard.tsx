import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { LogOut, Package, FolderOpen, Megaphone, Coins, LayoutDashboard, FileText, Star, Settings, Gift, GraduationCap, Zap, Menu, X, ChevronLeft, UserCog } from 'lucide-react';
import ProductsManager from '@/components/admin/ProductsManager';
import CategoriesManager from '@/components/admin/CategoriesManager';
import { PopupManager } from '@/components/admin/PopupManager';
import CurrencyManager from '@/components/admin/CurrencyManager';
import PagesManager from '@/components/admin/PagesManager';
import TestimonialsManager from '@/components/admin/TestimonialsManager';
import SiteSettingsManager from '@/components/admin/SiteSettingsManager';
import DigitalPacksManager from '@/components/admin/DigitalPacksManager';
import CoursesManager from '@/components/admin/CoursesManager';
import LiveToolsManager from '@/components/admin/LiveToolsManager';
import AccountManager from '@/components/admin/AccountManager';
import AnalyticsManager from '@/components/admin/AnalyticsManager';
import CouponsManager from '@/components/admin/CouponsManager';
import { cn } from '@/lib/utils';

type AdminSection = 'dashboard' | 'products' | 'packs' | 'courses' | 'categories' | 'currency' | 'popup' | 'pages' | 'reviews' | 'settings' | 'livetools' | 'coupons' | 'account';

const navItems: { id: AdminSection; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'packs', label: 'Digital Packs', icon: Gift },
  { id: 'courses', label: 'Courses', icon: GraduationCap },
  { id: 'livetools', label: 'Live Tools', icon: Zap },
  { id: 'coupons', label: 'Coupons', icon: Gift },
  { id: 'categories', label: 'Categories', icon: FolderOpen },
  { id: 'currency', label: 'Currency', icon: Coins },
  { id: 'popup', label: 'Popup', icon: Megaphone },
  { id: 'pages', label: 'Pages', icon: FileText },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'settings', label: 'Site Settings', icon: Settings },
  { id: 'account', label: 'My Account', icon: UserCog },
];

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/syneking/login');
  };

  const handleNavClick = (section: AdminSection) => {
    setActiveSection(section);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar - Desktop */}
      <aside
        className={cn(
          "hidden lg:flex flex-col bg-card border-r border-border transition-all duration-300 fixed left-0 top-0 h-full z-40",
          sidebarOpen ? "w-64" : "w-16"
        )}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          {sidebarOpen && (
            <h1 className="text-lg font-bold text-foreground">Admin Panel</h1>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="h-8 w-8"
          >
            <ChevronLeft className={cn("h-4 w-4 transition-transform", !sidebarOpen && "rotate-180")} />
          </Button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  activeSection === item.id
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                {sidebarOpen && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-2 border-t border-border">
          <Button
            variant="ghost"
            onClick={handleLogout}
            className={cn(
              "w-full justify-start gap-3 text-muted-foreground hover:text-foreground",
              !sidebarOpen && "justify-center px-0"
            )}
          >
            <LogOut className="h-5 w-5" />
            {sidebarOpen && <span>Logout</span>}
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-b border-border shadow-sm">
        <div className="flex items-center justify-between px-3 py-2.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="h-9 w-9 p-0"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <div className="flex items-center gap-2">
            <LayoutDashboard className="h-4 w-4 text-primary" />
            <h1 className="text-base font-semibold">Admin</h1>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="h-9 w-9 p-0">
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
        {/* Mobile Quick Nav - Shows current section */}
        <div className="px-3 pb-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>📍</span>
            <span className="capitalize font-medium text-foreground">
              {activeSection === 'livetools' ? 'Live Tools' : activeSection === 'account' ? 'My Account' : activeSection}
            </span>
          </div>
        </div>
      </header>

      {/* Mobile Menu Overlay - Improved */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-background/80 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <aside 
            className="w-72 h-full bg-card border-r border-border shadow-xl overflow-y-auto" 
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-border sticky top-0 bg-card z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                    <LayoutDashboard className="h-4 w-4 text-primary" />
                  </div>
                  <h1 className="text-lg font-bold">Admin Panel</h1>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setMobileMenuOpen(false)} className="h-8 w-8 p-0">
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <nav className="p-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavClick(item.id)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                      isActive
                        ? "bg-primary text-primary-foreground shadow-md"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary active:scale-[0.98]"
                    )}
                  >
                    <Icon className={cn("h-5 w-5", isActive && "animate-pulse")} />
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="ml-auto w-2 h-2 rounded-full bg-primary-foreground/50" />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Mobile Menu Footer */}
            <div className="p-3 border-t border-border mt-4 sticky bottom-0 bg-card">
              <Button
                variant="outline"
                onClick={handleLogout}
                className="w-full justify-center gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main
        className={cn(
          "flex-1 transition-all duration-300 pt-16 lg:pt-0",
          sidebarOpen ? "lg:ml-64" : "lg:ml-16"
        )}
      >
        <div className="p-4 lg:p-6">
          {/* Section Title */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold capitalize">{activeSection === 'livetools' ? 'Live Tools' : activeSection}</h2>
          </div>

          {/* Dashboard Section - Only graphs and stats */}
          {activeSection === 'dashboard' && (
            <div className="animate-fade-in">
              <AnalyticsManager />
            </div>
          )}

          {/* Products Section */}
          {activeSection === 'products' && (
            <div className="animate-fade-in">
              <ProductsManager onUpdate={() => undefined} />
            </div>
          )}

          {/* Digital Packs Section */}
          {activeSection === 'packs' && (
            <div className="animate-fade-in">
              <DigitalPacksManager onUpdate={() => undefined} />
            </div>
          )}

          {/* Courses Section */}
          {activeSection === 'courses' && (
            <div className="animate-fade-in">
              <CoursesManager onUpdate={() => undefined} />
            </div>
          )}

          {/* Live Tools Section */}
          {activeSection === 'livetools' && (
            <div className="animate-fade-in">
              <LiveToolsManager />
            </div>
          )}

          {/* Coupons Section */}
          {activeSection === 'coupons' && (
            <div className="animate-fade-in">
              <CouponsManager />
            </div>
          )}

          {/* Categories Section */}
          {activeSection === 'categories' && (
            <div className="animate-fade-in">
              <CategoriesManager onUpdate={() => undefined} />
            </div>
          )}

          {/* Currency Section */}
          {activeSection === 'currency' && (
            <div className="animate-fade-in">
              <CurrencyManager />
            </div>
          )}

          {/* Popup Section */}
          {activeSection === 'popup' && (
            <div className="animate-fade-in">
              <PopupManager />
            </div>
          )}

          {/* Pages Section */}
          {activeSection === 'pages' && (
            <div className="animate-fade-in">
              <PagesManager />
            </div>
          )}

          {/* Reviews Section */}
          {activeSection === 'reviews' && (
            <div className="animate-fade-in">
              <TestimonialsManager />
            </div>
          )}

          {/* Settings Section */}
          {activeSection === 'settings' && (
            <div className="animate-fade-in">
              <SiteSettingsManager />
            </div>
          )}

          {/* Account Section */}
          {activeSection === 'account' && (
            <div className="animate-fade-in">
              <AccountManager />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
