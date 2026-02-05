import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { 
  Loader2, 
  Megaphone, 
  Save, 
  Sparkles, 
  Gift, 
  Bell, 
  Zap, 
  PartyPopper, 
  AlertTriangle,
  Eye,
  Palette,
  Layout,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PopupSettings {
  id: string;
  enabled: boolean;
  title: string;
  message: string;
  cta_text: string;
  cta_link: string;
  delay_seconds: number;
  template: string;
  bg_color: string | null;
  text_color: string | null;
  button_color: string | null;
  button_text_color: string | null;
  icon: string;
  show_confetti: boolean;
  animation: string;
  position: string;
  overlay_blur: boolean;
}

const templates = [
  { id: 'default', name: 'Default', description: 'Clean dark theme', colors: ['bg-card'] },
  { id: 'sale', name: 'Sale', description: 'Red-orange gradient for promotions', colors: ['bg-red-600', 'bg-orange-500'] },
  { id: 'welcome', name: 'Welcome', description: 'Blue-purple gradient for greetings', colors: ['bg-blue-600', 'bg-purple-600'] },
  { id: 'announcement', name: 'Announcement', description: 'Green-teal gradient for news', colors: ['bg-emerald-600', 'bg-teal-500'] },
  { id: 'minimal', name: 'Minimal', description: 'Simple bordered style', colors: ['bg-background'] },
  { id: 'festive', name: 'Festive', description: 'Colorful multi-gradient for celebrations', colors: ['bg-amber-500', 'bg-pink-500', 'bg-purple-600'] },
  { id: 'urgent', name: 'Urgent', description: 'Dark red for time-sensitive offers', colors: ['bg-red-700', 'bg-red-900'] },
  { id: 'custom', name: 'Custom', description: 'Choose your own colors', colors: ['bg-primary'] },
];

// Prebuilt content templates
const contentTemplates = [
  {
    id: 'flash-sale',
    name: '🔥 Flash Sale',
    title: '🔥 Flash Sale - 50% OFF!',
    message: 'Limited time offer! Get 50% off on all premium tools. Hurry, offer ends soon!',
    cta_text: 'Shop Now',
    icon: 'gift',
    template: 'sale',
    show_confetti: true,
  },
  {
    id: 'new-arrival',
    name: '✨ New Arrival',
    title: '✨ New Tools Just Arrived!',
    message: 'Check out our latest premium AI & SEO tools. Be the first to get them!',
    cta_text: 'Explore Now',
    icon: 'sparkle',
    template: 'welcome',
    show_confetti: false,
  },
  {
    id: 'limited-offer',
    name: '⏰ Limited Offer',
    title: '⏰ Last Chance - Ends Tonight!',
    message: 'This exclusive offer expires at midnight. Don\'t miss out on incredible savings!',
    cta_text: 'Grab It Now',
    icon: 'alert',
    template: 'urgent',
    show_confetti: false,
  },
  {
    id: 'welcome-discount',
    name: '👋 Welcome Discount',
    title: '👋 Welcome! Get 20% OFF',
    message: 'Thanks for visiting! Use code WELCOME20 for 20% off your first purchase.',
    cta_text: 'Start Shopping',
    icon: 'party',
    template: 'welcome',
    show_confetti: true,
  },
  {
    id: 'free-course',
    name: '🎓 Free Course',
    title: '🎓 Free Course Available!',
    message: 'Learn digital marketing for FREE! Limited seats available. Enroll now!',
    cta_text: 'Enroll Free',
    icon: 'zap',
    template: 'announcement',
    show_confetti: false,
  },
  {
    id: 'bundle-deal',
    name: '📦 Bundle Deal',
    title: '📦 Ultimate Bundle - 70% OFF!',
    message: 'Get our complete toolkit bundle at an unbeatable price. Save Rs. 15,000!',
    cta_text: 'Get Bundle',
    icon: 'gift',
    template: 'festive',
    show_confetti: true,
  },
  {
    id: 'whatsapp-order',
    name: '💬 WhatsApp Order',
    title: '💬 Order on WhatsApp!',
    message: 'Get instant support and quick delivery. Chat with us now!',
    cta_text: 'Chat on WhatsApp',
    icon: 'megaphone',
    template: 'default',
    show_confetti: false,
  },
  {
    id: 'festive-sale',
    name: '🎉 Festive Sale',
    title: '🎉 Festival Special - Up to 60% OFF!',
    message: 'Celebrate with massive discounts on all products. Limited time only!',
    cta_text: 'Celebrate & Save',
    icon: 'party',
    template: 'festive',
    show_confetti: true,
  },
];

const icons = [
  { id: 'sparkle', name: 'Sparkle', icon: Sparkles },
  { id: 'gift', name: 'Gift', icon: Gift },
  { id: 'bell', name: 'Bell', icon: Bell },
  { id: 'megaphone', name: 'Megaphone', icon: Megaphone },
  { id: 'zap', name: 'Zap', icon: Zap },
  { id: 'party', name: 'Party', icon: PartyPopper },
  { id: 'alert', name: 'Alert', icon: AlertTriangle },
];

const animations = [
  { id: 'zoom', name: 'Zoom In' },
  { id: 'slide-up', name: 'Slide Up' },
  { id: 'slide-down', name: 'Slide Down' },
  { id: 'fade', name: 'Fade In' },
  { id: 'bounce', name: 'Bounce' },
];

const positions = [
  { id: 'center', name: 'Center' },
  { id: 'top', name: 'Top' },
  { id: 'bottom', name: 'Bottom' },
  { id: 'bottom-right', name: 'Bottom Right' },
  { id: 'bottom-left', name: 'Bottom Left' },
];

export const PopupManager = () => {
  const [settings, setSettings] = useState<PopupSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('popup_settings')
        .select('*')
        .maybeSingle();

      if (error) throw error;
      
      if (!data) {
        const { data: newData, error: insertError } = await supabase
          .from('popup_settings')
          .insert({
            enabled: false,
            title: 'Welcome to Syne Digitals!',
            message: 'Get premium AI & SEO tools at unbeatable prices.',
            cta_text: 'Order Now',
            cta_link: 'https://wa.me/923147025402',
            delay_seconds: 3,
            template: 'default',
            icon: 'sparkle',
            animation: 'zoom',
            position: 'center',
            overlay_blur: true,
            show_confetti: false,
          })
          .select()
          .single();
        
        if (insertError) throw insertError;
        setSettings(newData);
      } else {
        setSettings(data);
      }
    } catch (error) {
      console.error('Error fetching popup settings:', error);
      toast.error('Failed to load popup settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from('popup_settings')
        .update({
          enabled: settings.enabled,
          title: settings.title,
          message: settings.message,
          cta_text: settings.cta_text,
          cta_link: settings.cta_link,
          delay_seconds: settings.delay_seconds,
          template: settings.template,
          bg_color: settings.bg_color,
          text_color: settings.text_color,
          button_color: settings.button_color,
          button_text_color: settings.button_text_color,
          icon: settings.icon,
          show_confetti: settings.show_confetti,
          animation: settings.animation,
          position: settings.position,
          overlay_blur: settings.overlay_blur,
        })
        .eq('id', settings.id);

      if (error) throw error;
      toast.success('Popup settings saved successfully');
    } catch (error) {
      console.error('Error saving popup settings:', error);
      toast.error('Failed to save popup settings');
    } finally {
      setSaving(false);
    }
  };

  const applyTemplate = (templateId: string) => {
    if (!settings) return;
    
    const templatePresets: Record<string, Partial<PopupSettings>> = {
      sale: { icon: 'gift', animation: 'zoom', show_confetti: true },
      welcome: { icon: 'sparkle', animation: 'fade', show_confetti: false },
      announcement: { icon: 'megaphone', animation: 'slide-up', show_confetti: false },
      minimal: { icon: 'bell', animation: 'fade', show_confetti: false },
      festive: { icon: 'party', animation: 'bounce', show_confetti: true },
      urgent: { icon: 'alert', animation: 'zoom', show_confetti: false },
    };

    const preset = templatePresets[templateId] || {};
    setSettings({ 
      ...settings, 
      template: templateId,
      ...preset,
      bg_color: null,
      text_color: null,
      button_color: null,
      button_text_color: null,
    });
  };

  const applyContentTemplate = (contentTemplateId: string) => {
    if (!settings) return;
    
    const contentTemplate = contentTemplates.find(t => t.id === contentTemplateId);
    if (!contentTemplate) return;

    // Apply both content and style from the content template
    const styleTemplateId = contentTemplate.template;
    const templatePresets: Record<string, Partial<PopupSettings>> = {
      sale: { animation: 'zoom' },
      welcome: { animation: 'fade' },
      announcement: { animation: 'slide-up' },
      minimal: { animation: 'fade' },
      festive: { animation: 'bounce' },
      urgent: { animation: 'zoom' },
      default: { animation: 'zoom' },
    };

    const preset = templatePresets[styleTemplateId] || {};
    
    setSettings({ 
      ...settings, 
      title: contentTemplate.title,
      message: contentTemplate.message,
      cta_text: contentTemplate.cta_text,
      icon: contentTemplate.icon,
      template: styleTemplateId,
      show_confetti: contentTemplate.show_confetti,
      ...preset,
      bg_color: null,
      text_color: null,
      button_color: null,
      button_text_color: null,
    });

    toast.success(`Applied "${contentTemplate.name}" template`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!settings) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground">Failed to load popup settings</p>
        </CardContent>
      </Card>
    );
  }

  const SelectedIcon = icons.find(i => i.id === settings.icon)?.icon || Sparkles;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-primary" />
            <CardTitle>Popup Announcement</CardTitle>
          </div>
          <CardDescription>
            Configure the announcement popup with templates and custom styling.
          </CardDescription>
          <CardDescription>
            Configure the announcement popup with templates and custom styling.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="content" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="content">Content</TabsTrigger>
              <TabsTrigger value="style" className="flex items-center gap-1">
                <Palette className="h-3 w-3" />
                Style
              </TabsTrigger>
              <TabsTrigger value="behavior" className="flex items-center gap-1">
                <Layout className="h-3 w-3" />
                Behavior
              </TabsTrigger>
            </TabsList>

            {/* Content Tab */}
            <TabsContent value="content" className="space-y-6">
              {/* Enable/Disable Toggle */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <Label htmlFor="popup-enabled" className="text-base font-medium">
                    Enable Popup
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Show popup to visitors on site load
                  </p>
                </div>
                <Switch
                  id="popup-enabled"
                  checked={settings.enabled}
                  onCheckedChange={(checked) => 
                    setSettings({ ...settings, enabled: checked })
                  }
                />
              </div>

              {/* Prebuilt Content Templates */}
              <div className="space-y-3">
                <Label className="text-base font-medium">Quick Templates</Label>
                <p className="text-sm text-muted-foreground">
                  Select a prebuilt template to auto-fill content, style, and settings
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {contentTemplates.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => applyContentTemplate(template.id)}
                      className={cn(
                        "p-3 rounded-lg border text-left transition-all hover:border-primary hover:bg-primary/5",
                        "border-border"
                      )}
                    >
                      <p className="text-sm font-medium">{template.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1 mt-1">
                        {template.title.replace(/^[^\s]+\s/, '')}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div className="space-y-2">
                <Label htmlFor="popup-title">Title</Label>
                <Input
                  id="popup-title"
                  value={settings.title}
                  onChange={(e) => setSettings({ ...settings, title: e.target.value })}
                  placeholder="e.g., Special Offer!"
                />
              </div>

              {/* Message */}
              <div className="space-y-2">
                <Label htmlFor="popup-message">Message</Label>
                <Textarea
                  id="popup-message"
                  value={settings.message}
                  onChange={(e) => setSettings({ ...settings, message: e.target.value })}
                  placeholder="e.g., Get 20% off on all products this week!"
                  rows={3}
                />
              </div>

              {/* CTA Text */}
              <div className="space-y-2">
                <Label htmlFor="popup-cta-text">Button Text</Label>
                <Input
                  id="popup-cta-text"
                  value={settings.cta_text}
                  onChange={(e) => setSettings({ ...settings, cta_text: e.target.value })}
                  placeholder="e.g., Shop Now, Order on WhatsApp"
                />
              </div>

              {/* CTA Link */}
              <div className="space-y-2">
                <Label htmlFor="popup-cta-link">Button Link</Label>
                <Input
                  id="popup-cta-link"
                  value={settings.cta_link}
                  onChange={(e) => setSettings({ ...settings, cta_link: e.target.value })}
                  placeholder="e.g., /products/netflix or https://wa.me/923..."
                />
              </div>
            </TabsContent>

            {/* Style Tab */}
            <TabsContent value="style" className="space-y-6">
              {/* Templates */}
              <div className="space-y-3">
                <Label>Template</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {templates.map((template) => (
                    <button
                      key={template.id}
                      onClick={() => applyTemplate(template.id)}
                      className={cn(
                        "p-3 rounded-lg border-2 text-left transition-all",
                        settings.template === template.id
                          ? "border-primary bg-primary/10"
                          : "border-border hover:border-primary/50"
                      )}
                    >
                      <div className="flex gap-1 mb-2">
                        {template.colors.map((color, i) => (
                          <div key={i} className={cn("w-4 h-4 rounded", color)} />
                        ))}
                      </div>
                      <p className="text-sm font-medium">{template.name}</p>
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {template.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Colors (only show for custom template) */}
              {settings.template === 'custom' && (
                <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
                  <Label className="text-base font-medium">Custom Colors</Label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="bg-color">Background</Label>
                      <div className="flex gap-2">
                        <Input
                          id="bg-color"
                          type="color"
                          value={settings.bg_color || '#1a1a1a'}
                          onChange={(e) => setSettings({ ...settings, bg_color: e.target.value })}
                          className="w-12 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={settings.bg_color || '#1a1a1a'}
                          onChange={(e) => setSettings({ ...settings, bg_color: e.target.value })}
                          placeholder="#1a1a1a"
                          className="flex-1"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="text-color">Text</Label>
                      <div className="flex gap-2">
                        <Input
                          id="text-color"
                          type="color"
                          value={settings.text_color || '#ffffff'}
                          onChange={(e) => setSettings({ ...settings, text_color: e.target.value })}
                          className="w-12 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={settings.text_color || '#ffffff'}
                          onChange={(e) => setSettings({ ...settings, text_color: e.target.value })}
                          placeholder="#ffffff"
                          className="flex-1"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="button-color">Button</Label>
                      <div className="flex gap-2">
                        <Input
                          id="button-color"
                          type="color"
                          value={settings.button_color || '#FFD700'}
                          onChange={(e) => setSettings({ ...settings, button_color: e.target.value })}
                          className="w-12 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={settings.button_color || '#FFD700'}
                          onChange={(e) => setSettings({ ...settings, button_color: e.target.value })}
                          placeholder="#FFD700"
                          className="flex-1"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="button-text-color">Button Text</Label>
                      <div className="flex gap-2">
                        <Input
                          id="button-text-color"
                          type="color"
                          value={settings.button_text_color || '#000000'}
                          onChange={(e) => setSettings({ ...settings, button_text_color: e.target.value })}
                          className="w-12 h-10 p-1 cursor-pointer"
                        />
                        <Input
                          value={settings.button_text_color || '#000000'}
                          onChange={(e) => setSettings({ ...settings, button_text_color: e.target.value })}
                          placeholder="#000000"
                          className="flex-1"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Icon Selection */}
              <div className="space-y-3">
                <Label>Icon</Label>
                <div className="flex flex-wrap gap-2">
                  {icons.map((icon) => {
                    const IconComp = icon.icon;
                    return (
                      <button
                        key={icon.id}
                        onClick={() => setSettings({ ...settings, icon: icon.id })}
                        className={cn(
                          "p-3 rounded-lg border-2 transition-all",
                          settings.icon === icon.id
                            ? "border-primary bg-primary/10"
                            : "border-border hover:border-primary/50"
                        )}
                        title={icon.name}
                      >
                        <IconComp className="h-5 w-5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Confetti Toggle */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <Label htmlFor="show-confetti" className="text-base font-medium">
                    Show Confetti
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Add celebratory confetti animation
                  </p>
                </div>
                <Switch
                  id="show-confetti"
                  checked={settings.show_confetti}
                  onCheckedChange={(checked) => 
                    setSettings({ ...settings, show_confetti: checked })
                  }
                />
              </div>
            </TabsContent>

            {/* Behavior Tab */}
            <TabsContent value="behavior" className="space-y-6">
              {/* Animation */}
              <div className="space-y-2">
                <Label>Animation</Label>
                <Select
                  value={settings.animation}
                  onValueChange={(value) => setSettings({ ...settings, animation: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {animations.map((anim) => (
                      <SelectItem key={anim.id} value={anim.id}>
                        {anim.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Position */}
              <div className="space-y-2">
                <Label>Position</Label>
                <Select
                  value={settings.position}
                  onValueChange={(value) => setSettings({ ...settings, position: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {positions.map((pos) => (
                      <SelectItem key={pos.id} value={pos.id}>
                        {pos.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Delay */}
              <div className="space-y-2">
                <Label htmlFor="popup-delay">Delay (seconds)</Label>
                <Input
                  id="popup-delay"
                  type="number"
                  min={0}
                  max={30}
                  value={settings.delay_seconds}
                  onChange={(e) => 
                    setSettings({ ...settings, delay_seconds: parseInt(e.target.value) || 0 })
                  }
                />
                <p className="text-xs text-muted-foreground">
                  How many seconds to wait before showing the popup (0 = immediately)
                </p>
              </div>

              {/* Overlay Blur */}
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                <div>
                  <Label htmlFor="overlay-blur" className="text-base font-medium">
                    Blur Background
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Apply blur effect to the background
                  </p>
                </div>
                <Switch
                  id="overlay-blur"
                  checked={settings.overlay_blur}
                  onCheckedChange={(checked) => 
                    setSettings({ ...settings, overlay_blur: checked })
                  }
                />
              </div>
            </TabsContent>
          </Tabs>

          {/* Save Button */}
          <Button onClick={handleSave} disabled={saving} className="w-full mt-6">
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>

          {/* Status Info */}
          {settings.enabled && (
            <div className="p-4 bg-primary/10 rounded-lg mt-4">
              <p className="text-sm text-primary font-medium">
                ✓ Popup is currently enabled
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Template: {templates.find(t => t.id === settings.template)?.name} • 
                Position: {positions.find(p => p.id === settings.position)?.name} • 
                Delay: {settings.delay_seconds}s
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Live Preview - Always Visible */}
      <Card className="sticky top-4">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Eye className="h-4 w-4 text-primary" />
              Live Preview
            </CardTitle>
            <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
              Updates in real-time
            </span>
          </div>
          <CardDescription>
            This is exactly how the popup will appear to your visitors
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div 
            className={cn(
              "relative rounded-lg p-6 min-h-[400px] flex transition-all duration-300",
              settings.overlay_blur ? "bg-background/80" : "bg-muted/50",
              // Position preview
              settings.position === 'center' && "items-center justify-center",
              settings.position === 'top' && "items-start justify-center pt-8",
              settings.position === 'bottom' && "items-end justify-center pb-8",
              settings.position === 'bottom-right' && "items-end justify-end",
              settings.position === 'bottom-left' && "items-end justify-start",
            )}
          >
            {/* Show confetti indicator */}
            {settings.show_confetti && (
              <div className="absolute top-2 left-2 text-xs bg-primary/10 text-primary px-2 py-1 rounded flex items-center gap-1">
                <PartyPopper className="h-3 w-3" />
                Confetti enabled
              </div>
            )}
            
            {/* Show delay indicator */}
            <div className="absolute top-2 right-2 text-xs text-muted-foreground">
              {settings.delay_seconds}s delay
            </div>

            <LivePreviewPopup settings={settings} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

// Live Preview component that matches the actual popup exactly
const LivePreviewPopup = ({ settings }: { settings: PopupSettings }) => {
  const templateStyles: Record<string, {
    bg: string;
    text: string;
    button: string;
    buttonText: string;
    gradient?: string;
  }> = {
    default: {
      bg: 'bg-card',
      text: 'text-foreground',
      button: 'bg-primary hover:bg-primary/90',
      buttonText: 'text-primary-foreground',
    },
    sale: {
      bg: 'bg-gradient-to-br from-red-600 to-orange-500',
      text: 'text-white',
      button: 'bg-white hover:bg-white/90',
      buttonText: 'text-red-600',
      gradient: 'from-red-600 to-orange-500',
    },
    welcome: {
      bg: 'bg-gradient-to-br from-blue-600 to-purple-600',
      text: 'text-white',
      button: 'bg-white hover:bg-white/90',
      buttonText: 'text-blue-600',
      gradient: 'from-blue-600 to-purple-600',
    },
    announcement: {
      bg: 'bg-gradient-to-br from-emerald-600 to-teal-500',
      text: 'text-white',
      button: 'bg-white hover:bg-white/90',
      buttonText: 'text-emerald-600',
      gradient: 'from-emerald-600 to-teal-500',
    },
    minimal: {
      bg: 'bg-background border-2 border-border',
      text: 'text-foreground',
      button: 'bg-foreground hover:bg-foreground/90',
      buttonText: 'text-background',
    },
    festive: {
      bg: 'bg-gradient-to-br from-amber-500 via-pink-500 to-purple-600',
      text: 'text-white',
      button: 'bg-white hover:bg-white/90',
      buttonText: 'text-purple-600',
      gradient: 'from-amber-500 via-pink-500 to-purple-600',
    },
    urgent: {
      bg: 'bg-gradient-to-br from-red-700 to-red-900',
      text: 'text-white',
      button: 'bg-yellow-400 hover:bg-yellow-300',
      buttonText: 'text-red-900',
      gradient: 'from-red-700 to-red-900',
    },
    custom: {
      bg: 'bg-card',
      text: 'text-foreground',
      button: 'bg-primary hover:bg-primary/90',
      buttonText: 'text-primary-foreground',
    },
  };

  const template = templateStyles[settings.template] || templateStyles.default;
  const SelectedIcon = icons.find(i => i.id === settings.icon)?.icon || Sparkles;

  // Custom styles
  const customBg = settings.template === 'custom' && settings.bg_color 
    ? { backgroundColor: settings.bg_color } 
    : {};
  const customText = settings.template === 'custom' && settings.text_color 
    ? { color: settings.text_color } 
    : {};
  const customButton = settings.template === 'custom' && settings.button_color 
    ? { backgroundColor: settings.button_color } 
    : {};
  const customButtonText = settings.template === 'custom' && settings.button_text_color 
    ? { color: settings.button_text_color } 
    : {};

  // Animation class based on selection
  const animationClasses: Record<string, string> = {
    zoom: 'scale-100',
    'slide-up': 'translate-y-0',
    'slide-down': 'translate-y-0',
    fade: 'opacity-100',
    bounce: 'scale-100',
  };

  return (
    <div 
      className={cn(
        "relative w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden transition-all duration-300",
        settings.template !== 'custom' && template.bg,
        animationClasses[settings.animation]
      )}
      style={customBg}
    >
      {/* Decorative background elements for gradient templates */}
      {template.gradient && (
        <>
          <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        </>
      )}

      {/* Close button preview */}
      <button
        className={cn(
          "absolute top-3 right-3 p-1.5 rounded-full transition-colors z-10",
          template.gradient ? "hover:bg-white/20 text-white" : "hover:bg-muted text-muted-foreground"
        )}
      >
        <X className="h-4 w-4" />
      </button>

      {/* Content */}
      <div className="relative p-5 pt-6 text-center">
        {/* Icon */}
        <div className={cn(
          "mx-auto mb-3 w-12 h-12 rounded-full flex items-center justify-center",
          template.gradient ? "bg-white/20" : "bg-primary/10"
        )}>
          <SelectedIcon className={cn(
            "h-6 w-6",
            template.gradient ? "text-white" : "text-primary"
          )} />
        </div>

        <h2 
          className={cn(
            "text-xl font-bold mb-2",
            settings.template !== 'custom' && template.text
          )}
          style={customText}
        >
          {settings.title || 'Popup Title'}
        </h2>
        
        <p 
          className={cn(
            "mb-5 text-sm leading-relaxed opacity-90",
            settings.template !== 'custom' && template.text
          )}
          style={customText}
        >
          {settings.message || 'Your message here'}
        </p>

        <div className="flex flex-col gap-2">
          <Button
            className={cn(
              "w-full font-semibold",
              settings.template !== 'custom' && template.button,
              settings.template !== 'custom' && template.buttonText
            )}
            style={{...customButton, ...customButtonText}}
            size="default"
          >
            {settings.cta_text || 'Click Here'}
          </Button>
          
          <button
            className={cn(
              "text-xs transition-colors",
              template.gradient ? "text-white/70 hover:text-white" : "text-muted-foreground hover:text-foreground"
            )}
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
};
