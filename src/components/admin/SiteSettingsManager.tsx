import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Save, Upload, Building2, Mail, Phone, MapPin, Globe, Share2, Search, FileText, Loader2, ImageIcon, Sparkles } from 'lucide-react';
import { z } from 'zod';

const settingsSchema = z.object({
  site_name: z.string().min(1, 'Site name is required').max(100),
  tagline: z.string().max(200).nullable(),
  email: z.string().email('Invalid email').nullable().or(z.literal('')),
  phone: z.string().max(20).nullable(),
  whatsapp_number: z.string().max(20).nullable(),
  address: z.string().max(200).nullable(),
  city: z.string().max(100).nullable(),
  country: z.string().max(100).nullable(),
  facebook_url: z.string().url().nullable().or(z.literal('')),
  instagram_url: z.string().url().nullable().or(z.literal('')),
  twitter_url: z.string().url().nullable().or(z.literal('')),
  youtube_url: z.string().url().nullable().or(z.literal('')),
  tiktok_url: z.string().url().nullable().or(z.literal('')),
  linkedin_url: z.string().url().nullable().or(z.literal('')),
  whatsapp_channel_url: z.string().url().nullable().or(z.literal('')),
  meta_description: z.string().max(160).nullable(),
  meta_keywords: z.string().max(300).nullable(),
  footer_text: z.string().max(500).nullable(),
  copyright_text: z.string().max(200).nullable(),
  founder_name: z.string().max(100).nullable(),
  business_hours: z.string().max(200).nullable(),
});

interface SiteSettings {
  id: string;
  site_name: string;
  tagline: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  email: string | null;
  phone: string | null;
  whatsapp_number: string | null;
  whatsapp_channel_url: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  facebook_url: string | null;
  instagram_url: string | null;
  twitter_url: string | null;
  youtube_url: string | null;
  tiktok_url: string | null;
  linkedin_url: string | null;
  meta_title: string | null;
  meta_description: string | null;
  meta_keywords: string | null;
  footer_text: string | null;
  copyright_text: string | null;
  founder_name: string | null;
  business_hours: string | null;
  hero_stat_customers: string | null;
  hero_stat_customers_label: string | null;
  hero_stat_rating: string | null;
  hero_stat_rating_label: string | null;
  hero_stat_access: string | null;
  hero_stat_access_label: string | null;
}

const SiteSettingsManager = () => {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const faviconInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (error) {
      toast.error('Failed to load settings');
      console.error(error);
    } else if (data) {
      setSettings(data as SiteSettings);
    }
    setLoading(false);
  };

  const handleChange = (field: keyof SiteSettings, value: string) => {
    if (!settings) return;
    setSettings({ ...settings, [field]: value || null });
  };

  const handleSave = async () => {
    if (!settings) return;

    // Validate
    const validationResult = settingsSchema.safeParse(settings);
    if (!validationResult.success) {
      const firstError = validationResult.error.errors[0];
      toast.error(`Validation error: ${firstError.message}`);
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from('site_settings')
      .update({
        site_name: settings.site_name,
        tagline: settings.tagline,
        email: settings.email || null,
        phone: settings.phone,
        whatsapp_number: settings.whatsapp_number,
        whatsapp_channel_url: settings.whatsapp_channel_url || null,
        address: settings.address,
        city: settings.city,
        country: settings.country,
        facebook_url: settings.facebook_url || null,
        instagram_url: settings.instagram_url || null,
        twitter_url: settings.twitter_url || null,
        youtube_url: settings.youtube_url || null,
        tiktok_url: settings.tiktok_url || null,
        linkedin_url: settings.linkedin_url || null,
        meta_description: settings.meta_description,
        meta_keywords: settings.meta_keywords,
        footer_text: settings.footer_text,
        copyright_text: settings.copyright_text,
        founder_name: settings.founder_name,
        business_hours: settings.business_hours,
        hero_stat_customers: settings.hero_stat_customers,
        hero_stat_customers_label: settings.hero_stat_customers_label,
        hero_stat_rating: settings.hero_stat_rating,
        hero_stat_rating_label: settings.hero_stat_rating_label,
        hero_stat_access: settings.hero_stat_access,
        hero_stat_access_label: settings.hero_stat_access_label,
      })
      .eq('id', settings.id);

    setSaving(false);

    if (error) {
      toast.error('Failed to save settings');
      console.error(error);
    } else {
      toast.success('Settings saved successfully');
    }
  };

  const handleImageUpload = async (file: File, type: 'logo' | 'favicon') => {
    if (!settings) return;

    const setUploading = type === 'logo' ? setUploadingLogo : setUploadingFavicon;
    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${type}-${Date.now()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('site-assets')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('site-assets')
        .getPublicUrl(filePath);

      const field = type === 'logo' ? 'logo_url' : 'favicon_url';
      
      const { error: updateError } = await supabase
        .from('site_settings')
        .update({ [field]: publicUrl })
        .eq('id', settings.id);

      if (updateError) throw updateError;

      setSettings({ ...settings, [field]: publicUrl });
      toast.success(`${type === 'logo' ? 'Logo' : 'Favicon'} uploaded successfully`);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(`Failed to upload ${type}`);
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="text-center p-12 text-muted-foreground">
        No settings found. Please contact support.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Site Settings</h2>
          <p className="text-muted-foreground">Manage your website configuration</p>
        </div>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Save Changes
        </Button>
      </div>

      <Tabs defaultValue="branding" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
          <TabsTrigger value="branding" className="gap-2">
            <Building2 className="w-4 h-4" />
            <span className="hidden sm:inline">Branding</span>
          </TabsTrigger>
          <TabsTrigger value="hero" className="gap-2">
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">Hero</span>
          </TabsTrigger>
          <TabsTrigger value="contact" className="gap-2">
            <Phone className="w-4 h-4" />
            <span className="hidden sm:inline">Contact</span>
          </TabsTrigger>
          <TabsTrigger value="social" className="gap-2">
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Social</span>
          </TabsTrigger>
          <TabsTrigger value="seo" className="gap-2">
            <Search className="w-4 h-4" />
            <span className="hidden sm:inline">SEO</span>
          </TabsTrigger>
          <TabsTrigger value="footer" className="gap-2">
            <FileText className="w-4 h-4" />
            <span className="hidden sm:inline">Footer</span>
          </TabsTrigger>
        </TabsList>

        {/* Branding Tab */}
        <TabsContent value="branding">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Brand Identity
              </CardTitle>
              <CardDescription>Configure your site name, logo, and tagline</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="site_name">Site Name *</Label>
                  <Input
                    id="site_name"
                    value={settings.site_name}
                    onChange={(e) => handleChange('site_name', e.target.value)}
                    placeholder="My Website"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tagline">Tagline</Label>
                  <Input
                    id="tagline"
                    value={settings.tagline || ''}
                    onChange={(e) => handleChange('tagline', e.target.value)}
                    placeholder="Your catchy tagline"
                  />
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {/* Logo Upload */}
                <div className="space-y-3">
                  <Label>Logo</Label>
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 rounded-lg border border-dashed border-border flex items-center justify-center bg-muted/50 overflow-hidden">
                      {settings.logo_url ? (
                        <img src={settings.logo_url} alt="Logo" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file, 'logo');
                        }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => logoInputRef.current?.click()}
                        disabled={uploadingLogo}
                      >
                        {uploadingLogo ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4 mr-2" />
                        )}
                        Upload Logo
                      </Button>
                      <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 2MB</p>
                    </div>
                  </div>
                </div>

                {/* Favicon Upload */}
                <div className="space-y-3">
                  <Label>Favicon</Label>
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-lg border border-dashed border-border flex items-center justify-center bg-muted/50 overflow-hidden">
                      {settings.favicon_url ? (
                        <img src={settings.favicon_url} alt="Favicon" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-muted-foreground" />
                      )}
                    </div>
                    <div>
                      <input
                        ref={faviconInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file, 'favicon');
                        }}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => faviconInputRef.current?.click()}
                        disabled={uploadingFavicon}
                      >
                        {uploadingFavicon ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4 mr-2" />
                        )}
                        Upload Favicon
                      </Button>
                      <p className="text-xs text-muted-foreground mt-1">32x32 or 64x64 recommended</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="founder_name">Founder Name</Label>
                  <Input
                    id="founder_name"
                    value={settings.founder_name || ''}
                    onChange={(e) => handleChange('founder_name', e.target.value)}
                    placeholder="John Doe"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="business_hours">Business Hours</Label>
                  <Input
                    id="business_hours"
                    value={settings.business_hours || ''}
                    onChange={(e) => handleChange('business_hours', e.target.value)}
                    placeholder="Mon-Fri 9AM-5PM"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hero Tab */}
        <TabsContent value="hero">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Hero Section Stats
              </CardTitle>
              <CardDescription>Edit the statistics shown in the hero section</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Stat 1 - Customers */}
              <div className="p-4 rounded-lg border border-border bg-muted/30">
                <h4 className="font-medium mb-3">Stat 1: Customers</h4>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="hero_stat_customers">Value</Label>
                    <Input
                      id="hero_stat_customers"
                      value={settings.hero_stat_customers || ''}
                      onChange={(e) => handleChange('hero_stat_customers', e.target.value)}
                      placeholder="2k+"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hero_stat_customers_label">Label</Label>
                    <Input
                      id="hero_stat_customers_label"
                      value={settings.hero_stat_customers_label || ''}
                      onChange={(e) => handleChange('hero_stat_customers_label', e.target.value)}
                      placeholder="Happy Customers"
                    />
                  </div>
                </div>
              </div>

              {/* Stat 2 - Rating */}
              <div className="p-4 rounded-lg border border-border bg-muted/30">
                <h4 className="font-medium mb-3">Stat 2: Rating</h4>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="hero_stat_rating">Value</Label>
                    <Input
                      id="hero_stat_rating"
                      value={settings.hero_stat_rating || ''}
                      onChange={(e) => handleChange('hero_stat_rating', e.target.value)}
                      placeholder="4.9/5"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hero_stat_rating_label">Label</Label>
                    <Input
                      id="hero_stat_rating_label"
                      value={settings.hero_stat_rating_label || ''}
                      onChange={(e) => handleChange('hero_stat_rating_label', e.target.value)}
                      placeholder="Rating"
                    />
                  </div>
                </div>
              </div>

              {/* Stat 3 - Access */}
              <div className="p-4 rounded-lg border border-border bg-muted/30">
                <h4 className="font-medium mb-3">Stat 3: Access</h4>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="hero_stat_access">Value</Label>
                    <Input
                      id="hero_stat_access"
                      value={settings.hero_stat_access || ''}
                      onChange={(e) => handleChange('hero_stat_access', e.target.value)}
                      placeholder="Instant"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="hero_stat_access_label">Label</Label>
                    <Input
                      id="hero_stat_access_label"
                      value={settings.hero_stat_access_label || ''}
                      onChange={(e) => handleChange('hero_stat_access_label', e.target.value)}
                      placeholder="Access"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Contact Tab */}
        <TabsContent value="contact">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="w-5 h-5" />
                Contact Information
              </CardTitle>
              <CardDescription>How customers can reach you</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={settings.email || ''}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="support@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    Phone
                  </Label>
                  <Input
                    id="phone"
                    value={settings.phone || ''}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    placeholder="+1 234 567 8900"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsapp_number" className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-green-500" />
                  WhatsApp Number
                </Label>
                <Input
                  id="whatsapp_number"
                  value={settings.whatsapp_number || ''}
                  onChange={(e) => handleChange('whatsapp_number', e.target.value)}
                  placeholder="+923001234567"
                />
                <p className="text-xs text-muted-foreground">Include country code without spaces</p>
              </div>

              <div className="border-t pt-4 mt-4">
                <h4 className="font-medium mb-4 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Location
                </h4>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="address">Address</Label>
                    <Input
                      id="address"
                      value={settings.address || ''}
                      onChange={(e) => handleChange('address', e.target.value)}
                      placeholder="123 Main Street"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={settings.city || ''}
                      onChange={(e) => handleChange('city', e.target.value)}
                      placeholder="Lahore"
                    />
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    value={settings.country || ''}
                    onChange={(e) => handleChange('country', e.target.value)}
                    placeholder="Pakistan"
                  />
                </div>
              </div>

              <div className="border-t pt-4 mt-4">
                <h4 className="font-medium mb-4">Business Hours</h4>
                <div className="space-y-2">
                  <Label htmlFor="business_hours_contact">Operating Hours</Label>
                  <Input
                    id="business_hours_contact"
                    value={settings.business_hours || ''}
                    onChange={(e) => handleChange('business_hours', e.target.value)}
                    placeholder="Monday - Saturday: 10AM - 8PM PKT"
                  />
                  <p className="text-xs text-muted-foreground">This will be shown on the Contact page</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Social Tab */}
        <TabsContent value="social">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share2 className="w-5 h-5" />
                Social Media Links
              </CardTitle>
              <CardDescription>Connect your social media profiles</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* WhatsApp Channel */}
              <div className="space-y-2 pb-4 border-b">
                <Label htmlFor="whatsapp_channel_url" className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-green-500" />
                  WhatsApp Channel URL (Hero Section)
                </Label>
                <Input
                  id="whatsapp_channel_url"
                  value={settings.whatsapp_channel_url || ''}
                  onChange={(e) => handleChange('whatsapp_channel_url', e.target.value)}
                  placeholder="https://whatsapp.com/channel/your-channel-id"
                />
                <p className="text-xs text-muted-foreground">This link is used for the "Join Our WhatsApp Channel" button in the hero section</p>
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="facebook_url">Facebook</Label>
                  <Input
                    id="facebook_url"
                    value={settings.facebook_url || ''}
                    onChange={(e) => handleChange('facebook_url', e.target.value)}
                    placeholder="https://facebook.com/yourpage"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="instagram_url">Instagram</Label>
                  <Input
                    id="instagram_url"
                    value={settings.instagram_url || ''}
                    onChange={(e) => handleChange('instagram_url', e.target.value)}
                    placeholder="https://instagram.com/yourprofile"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="twitter_url">Twitter / X</Label>
                  <Input
                    id="twitter_url"
                    value={settings.twitter_url || ''}
                    onChange={(e) => handleChange('twitter_url', e.target.value)}
                    placeholder="https://twitter.com/yourhandle"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="youtube_url">YouTube</Label>
                  <Input
                    id="youtube_url"
                    value={settings.youtube_url || ''}
                    onChange={(e) => handleChange('youtube_url', e.target.value)}
                    placeholder="https://youtube.com/@yourchannel"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tiktok_url">TikTok</Label>
                  <Input
                    id="tiktok_url"
                    value={settings.tiktok_url || ''}
                    onChange={(e) => handleChange('tiktok_url', e.target.value)}
                    placeholder="https://tiktok.com/@yourhandle"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="linkedin_url">LinkedIn</Label>
                  <Input
                    id="linkedin_url"
                    value={settings.linkedin_url || ''}
                    onChange={(e) => handleChange('linkedin_url', e.target.value)}
                    placeholder="https://linkedin.com/company/yourcompany"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SEO Tab */}
        <TabsContent value="seo">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="w-5 h-5" />
                SEO Settings
              </CardTitle>
              <CardDescription>Optimize your site for search engines</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="meta_title">
                  Meta Title
                  <span className="text-muted-foreground text-xs ml-2">
                    ({(settings.meta_title?.length || 0)}/70 characters)
                  </span>
                </Label>
                <Input
                  id="meta_title"
                  value={settings.meta_title || ''}
                  onChange={(e) => handleChange('meta_title', e.target.value)}
                  placeholder="Your Website - Tagline"
                  maxLength={70}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="meta_description">
                  Meta Description
                  <span className="text-muted-foreground text-xs ml-2">
                    ({(settings.meta_description?.length || 0)}/160 characters)
                  </span>
                </Label>
                <Textarea
                  id="meta_description"
                  value={settings.meta_description || ''}
                  onChange={(e) => handleChange('meta_description', e.target.value)}
                  placeholder="A brief description of your website for search engines..."
                  rows={3}
                  maxLength={160}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="meta_keywords">Meta Keywords</Label>
                <Input
                  id="meta_keywords"
                  value={settings.meta_keywords || ''}
                  onChange={(e) => handleChange('meta_keywords', e.target.value)}
                  placeholder="keyword1, keyword2, keyword3"
                />
                <p className="text-xs text-muted-foreground">Separate keywords with commas</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Footer Tab */}
        <TabsContent value="footer">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Footer Settings
              </CardTitle>
              <CardDescription>Customize your website footer</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="footer_text">Footer Description</Label>
                <Textarea
                  id="footer_text"
                  value={settings.footer_text || ''}
                  onChange={(e) => handleChange('footer_text', e.target.value)}
                  placeholder="A short description about your company that appears in the footer..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="copyright_text">Copyright Text</Label>
                <Input
                  id="copyright_text"
                  value={settings.copyright_text || ''}
                  onChange={(e) => handleChange('copyright_text', e.target.value)}
                  placeholder="© 2024 Your Company. All rights reserved."
                />
                <p className="text-xs text-muted-foreground">Leave empty to use default format</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SiteSettingsManager;
