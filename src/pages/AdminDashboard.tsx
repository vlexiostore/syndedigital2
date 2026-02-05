import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, Package, FolderOpen, Users, TrendingUp, Eye, Megaphone, Coins, LayoutDashboard, FileText, Star, Settings, Gift, GraduationCap, Zap, Menu, X, ChevronLeft, UserCog } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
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
import { cn } from '@/lib/utils';

interface DailyVisitors {
  name: string;
  visitors: number;
}

interface TopProduct {
  name: string;
  views: number;
}

type AdminSection = 'dashboard' | 'products' | 'packs' | 'courses' | 'categories' | 'currency' | 'popup' | 'pages' | 'reviews' | 'settings' | 'livetools' | 'account';

const navItems: { id: AdminSection; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'packs', label: 'Digital Packs', icon: Gift },
  { id: 'courses', label: 'Courses', icon: GraduationCap },
  { id: 'livetools', label: 'Live Tools', icon: Zap },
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
  const [stats, setStats] = useState({ products: 0, categories: 0, activeProducts: 0, totalVisitors: 0, uniqueVisitors: 0 });
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [visitorData, setVisitorData] = useState<DailyVisitors[]>([]);
  const [retentionData, setRetentionData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    await Promise.all([
      fetchStats(),
      fetchTopProducts(),
      fetchVisitorData(),
      fetchRetentionData(),
    ]);
  };

  const fetchStats = async () => {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [productsRes, categoriesRes, activeRes, viewsRes, uniqueRes] = await Promise.all([
      supabase.from('products').select('id', { count: 'exact', head: true }),
      supabase.from('categories').select('id', { count: 'exact', head: true }),
      supabase.from('products').select('id', { count: 'exact', head: true }).eq('status', 'active'),
      supabase.from('page_views').select('id', { count: 'exact', head: true }).gte('created_at', sevenDaysAgo.toISOString()),
      supabase.from('page_views').select('visitor_id').gte('created_at', sevenDaysAgo.toISOString()),
    ]);

    const uniqueVisitors = uniqueRes.data ? new Set(uniqueRes.data.map(v => v.visitor_id)).size : 0;

    setStats({
      products: productsRes.count || 0,
      categories: categoriesRes.count || 0,
      activeProducts: activeRes.count || 0,
      totalVisitors: viewsRes.count || 0,
      uniqueVisitors,
    });
  };

  const fetchTopProducts = async () => {
    const { data } = await supabase
      .from('page_views')
      .select('product_id, products(name)')
      .not('product_id', 'is', null);

    if (data) {
      const productCounts: Record<string, { name: string; count: number }> = {};
      
      data.forEach((view: any) => {
        if (view.product_id && view.products?.name) {
          if (!productCounts[view.product_id]) {
            productCounts[view.product_id] = { name: view.products.name, count: 0 };
          }
          productCounts[view.product_id].count++;
        }
      });

      const sorted = Object.values(productCounts)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5)
        .map(p => ({
          name: p.name.length > 12 ? p.name.substring(0, 12) + '...' : p.name,
          views: p.count,
        }));

      setTopProducts(sorted);
    }
  };

  const fetchVisitorData = async () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dailyData: DailyVisitors[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const startOfDay = new Date(date.setHours(0, 0, 0, 0));
      const endOfDay = new Date(date.setHours(23, 59, 59, 999));

      const { count } = await supabase
        .from('page_views')
        .select('id', { count: 'exact', head: true })
        .gte('created_at', startOfDay.toISOString())
        .lte('created_at', endOfDay.toISOString());

      dailyData.push({
        name: days[startOfDay.getDay()],
        visitors: count || 0,
      });
    }

    setVisitorData(dailyData);
  };

  const fetchRetentionData = async () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data } = await supabase
      .from('page_views')
      .select('visitor_id, created_at')
      .gte('created_at', thirtyDaysAgo.toISOString());

    if (data) {
      const visitorCounts: Record<string, number> = {};
      
      data.forEach(view => {
        visitorCounts[view.visitor_id] = (visitorCounts[view.visitor_id] || 0) + 1;
      });

      let newVisitors = 0;
      let returning = 0;
      let loyal = 0;

      Object.values(visitorCounts).forEach(count => {
        if (count === 1) newVisitors++;
        else if (count <= 5) returning++;
        else loyal++;
      });

      const total = newVisitors + returning + loyal || 1;
      
      setRetentionData([
        { name: 'New', value: Math.round((newVisitors / total) * 100), color: 'hsl(var(--primary))' },
        { name: 'Returning', value: Math.round((returning / total) * 100), color: 'hsl(var(--accent))' },
        { name: 'Loyal', value: Math.round((loyal / total) * 100), color: 'hsl(var(--muted-foreground))' },
      ]);
    }
  };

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
            <div className="space-y-6 animate-fade-in">
              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Products
                    </CardTitle>
                    <Package className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.products}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Categories
                    </CardTitle>
                    <FolderOpen className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.categories}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Page Views (7d)
                    </CardTitle>
                    <Eye className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold text-primary">{stats.totalVisitors.toLocaleString()}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Unique Visitors
                    </CardTitle>
                    <Users className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.uniqueVisitors.toLocaleString()}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      Active Products
                    </CardTitle>
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.activeProducts}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Top Products Chart */}
                <Card className="lg:col-span-1">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      Top Products
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {topProducts.length > 0 ? (
                      <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={topProducts} layout="vertical">
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                          <XAxis type="number" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                          <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'hsl(var(--card))', 
                              border: '1px solid hsl(var(--border))',
                              borderRadius: '8px'
                            }}
                          />
                          <Bar dataKey="views" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-muted-foreground text-center py-8 text-sm">No product views yet</p>
                    )}
                  </CardContent>
                </Card>

                {/* Visitors Chart */}
                <Card className="lg:col-span-1">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Eye className="w-4 h-4" />
                      Weekly Visitors
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={visitorData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                        <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'hsl(var(--card))', 
                            border: '1px solid hsl(var(--border))',
                            borderRadius: '8px'
                          }}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="visitors" 
                          stroke="hsl(var(--primary))" 
                          strokeWidth={2}
                          dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Client Retention Chart */}
                <Card className="lg:col-span-1">
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Client Retention
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {retentionData.length > 0 && retentionData.some(d => d.value > 0) ? (
                      <>
                        <ResponsiveContainer width="100%" height={200}>
                          <PieChart>
                            <Pie
                              data={retentionData}
                              cx="50%"
                              cy="50%"
                              innerRadius={50}
                              outerRadius={80}
                              paddingAngle={2}
                              dataKey="value"
                              label={({ name, value }) => value > 0 ? `${name}: ${value}%` : ''}
                              labelLine={false}
                            >
                              {retentionData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip 
                              contentStyle={{ 
                                backgroundColor: 'hsl(var(--card))', 
                                border: '1px solid hsl(var(--border))',
                                borderRadius: '8px'
                              }}
                              formatter={(value) => [`${value}%`, 'Percentage']}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="flex justify-center gap-4 mt-2">
                          {retentionData.map((item) => (
                            <div key={item.name} className="flex items-center gap-1 text-xs">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                              <span className="text-muted-foreground">{item.name}</span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <p className="text-muted-foreground text-center py-8 text-sm">No visitor data yet</p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {/* Products Section */}
          {activeSection === 'products' && (
            <div className="animate-fade-in">
              <ProductsManager onUpdate={fetchAllData} />
            </div>
          )}

          {/* Digital Packs Section */}
          {activeSection === 'packs' && (
            <div className="animate-fade-in">
              <DigitalPacksManager onUpdate={fetchAllData} />
            </div>
          )}

          {/* Courses Section */}
          {activeSection === 'courses' && (
            <div className="animate-fade-in">
              <CoursesManager onUpdate={fetchAllData} />
            </div>
          )}

          {/* Live Tools Section */}
          {activeSection === 'livetools' && (
            <div className="animate-fade-in">
              <LiveToolsManager />
            </div>
          )}

          {/* Categories Section */}
          {activeSection === 'categories' && (
            <div className="animate-fade-in">
              <CategoriesManager onUpdate={fetchAllData} />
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
