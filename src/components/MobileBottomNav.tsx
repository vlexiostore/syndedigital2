import { Home, Wrench, GraduationCap, Package, HelpCircle, Mail } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import TransitionLink from './TransitionLink';
import { cn } from '@/lib/utils';
import { usePageVisibility } from '@/hooks/use-page-visibility';

interface NavItem {
  icon: typeof Home;
  label: string;
  path: string;
  slug: string;
  isCenter?: boolean;
}

const MobileBottomNav = () => {
  const location = useLocation();
  const { isPageEnabled } = usePageVisibility();

  // Hide on admin pages
  const isAdminPage = location.pathname.startsWith('/syneking');
  
  if (isAdminPage) {
    return null;
  }

  // Define all possible nav items with their alternatives
  const allNavItems: NavItem[] = [
    { icon: HelpCircle, label: 'Why Us', path: '/why-us', slug: 'why-us' },
    { icon: Wrench, label: 'Tools', path: '/tools', slug: 'tools' },
    { icon: Home, label: 'Home', path: '/', slug: 'home', isCenter: true },
    { icon: GraduationCap, label: 'Courses', path: '/courses', slug: 'courses' },
    { icon: Package, label: 'Bundles', path: '/packs', slug: 'packs' },
  ];

  // Alternative items when main items are disabled
  const alternativeItems: NavItem[] = [
    { icon: Mail, label: 'Contact', path: '/contact', slug: 'contact' },
  ];

  // Build the final nav items based on visibility
  const getVisibleNavItems = (): NavItem[] => {
    const visibleItems: NavItem[] = [];
    let alternativeIndex = 0;

    for (const item of allNavItems) {
      // Home is always visible
      if (item.slug === 'home') {
        visibleItems.push(item);
        continue;
      }

      // Check if the page is enabled
      if (isPageEnabled(item.slug)) {
        visibleItems.push(item);
      } else {
        // Use an alternative if available
        if (alternativeIndex < alternativeItems.length) {
          visibleItems.push(alternativeItems[alternativeIndex]);
          alternativeIndex++;
        }
      }
    }

    return visibleItems;
  };

  const navItems = getVisibleNavItems();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
      {/* Background with glassmorphism */}
      <div className="bg-card/95 backdrop-blur-lg border-t border-border shadow-lg">
        <div className="flex items-end justify-around px-2 py-2 max-w-md mx-auto">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            if (item.isCenter) {
              // Center Home button with raised design
              return (
                <TransitionLink
                  key={item.path}
                  to={item.path}
                  className="flex flex-col items-center -mt-6 relative"
                >
                  <div
                    className={cn(
                      "w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all duration-300",
                      "bg-primary hover:bg-primary/90",
                      isActive && "scale-110 shadow-xl shadow-primary/30"
                    )}
                  >
                    <Icon className="h-6 w-6 text-primary-foreground" />
                  </div>
                  <span
                    className={cn(
                      "text-[10px] mt-1 font-medium transition-colors duration-200",
                      isActive ? "text-primary" : "text-muted-foreground"
                    )}
                  >
                    {item.label}
                  </span>
                </TransitionLink>
              );
            }

            return (
              <TransitionLink
                key={item.path}
                to={item.path}
                className="flex flex-col items-center py-2 px-3 group"
              >
                <div
                  className={cn(
                    "p-2 rounded-xl transition-all duration-300",
                    isActive
                      ? "bg-primary/10"
                      : "group-hover:bg-secondary"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-5 w-5 transition-all duration-300",
                      isActive
                        ? "text-primary scale-110"
                        : "text-muted-foreground group-hover:text-foreground"
                    )}
                  />
                </div>
                <span
                  className={cn(
                    "text-[10px] mt-1 font-medium transition-colors duration-200",
                    isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                  )}
                >
                  {item.label}
                </span>
              </TransitionLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export default MobileBottomNav;
