import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Save, Eye, EyeOff, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

interface PageContent {
  [key: string]: string;
}

interface Page {
  id: string;
  slug: string;
  title: string;
  content: PageContent;
  meta_title: string | null;
  meta_description: string | null;
  is_published: boolean;
  updated_at: string;
}

// Pages that are functional (no content fields, only visibility toggle)
const FUNCTIONAL_PAGES = ['tools', 'packs', 'courses'];

const PAGE_FIELDS: Record<string, { label: string; type: 'text' | 'textarea'; key: string }[]> = {
  'about': [
    { label: 'Hero Title', type: 'text', key: 'hero_title' },
    { label: 'Story Title', type: 'text', key: 'story_title' },
    { label: 'Story Content', type: 'textarea', key: 'story_content' },
    { label: 'Mission Title', type: 'text', key: 'mission_title' },
    { label: 'Mission Content', type: 'textarea', key: 'mission_content' },
    { label: 'Founder Name', type: 'text', key: 'founder_name' },
    { label: 'Founder Title', type: 'text', key: 'founder_title' },
    { label: 'Founder Bio', type: 'textarea', key: 'founder_bio' },
  ],
  'why-us': [
    { label: 'Hero Title', type: 'text', key: 'hero_title' },
    { label: 'Hero Subtitle', type: 'textarea', key: 'hero_subtitle' },
    { label: 'CTA Title', type: 'text', key: 'cta_title' },
    { label: 'CTA Subtitle', type: 'textarea', key: 'cta_subtitle' },
  ],
  'privacy-policy': [
    { label: 'Hero Title', type: 'text', key: 'hero_title' },
    { label: 'Introduction', type: 'textarea', key: 'intro' },
    { label: 'Data Collection Title', type: 'text', key: 'data_collection_title' },
    { label: 'Data Collection Content', type: 'textarea', key: 'data_collection_content' },
    { label: 'Data Usage Title', type: 'text', key: 'data_usage_title' },
    { label: 'Data Usage Content', type: 'textarea', key: 'data_usage_content' },
    { label: 'Contact Email', type: 'text', key: 'contact_email' },
  ],
  'terms-of-service': [
    { label: 'Hero Title', type: 'text', key: 'hero_title' },
    { label: 'Introduction', type: 'textarea', key: 'intro' },
    { label: 'Acceptable Use Title', type: 'text', key: 'usage_title' },
    { label: 'Acceptable Use Content', type: 'textarea', key: 'usage_content' },
    { label: 'Subscriptions Title', type: 'text', key: 'subscriptions_title' },
    { label: 'Subscriptions Content', type: 'textarea', key: 'subscriptions_content' },
    { label: 'Liability Title', type: 'text', key: 'liability_title' },
    { label: 'Liability Content', type: 'textarea', key: 'liability_content' },
  ],
  'refund-policy': [
    { label: 'Hero Title', type: 'text', key: 'hero_title' },
    { label: 'Introduction', type: 'textarea', key: 'intro' },
    { label: 'Eligibility Title', type: 'text', key: 'eligibility_title' },
    { label: 'Eligibility Content', type: 'textarea', key: 'eligibility_content' },
    { label: 'Process Title', type: 'text', key: 'process_title' },
    { label: 'Process Content', type: 'textarea', key: 'process_content' },
    { label: 'Exclusions Title', type: 'text', key: 'exclusions_title' },
    { label: 'Exclusions Content', type: 'textarea', key: 'exclusions_content' },
  ],
  'contact': [
    { label: 'Hero Title', type: 'text', key: 'hero_title' },
    { label: 'Introduction', type: 'textarea', key: 'intro' },
    { label: 'WhatsApp Number', type: 'text', key: 'whatsapp_number' },
    { label: 'Email Address', type: 'text', key: 'email' },
    { label: 'Response Time', type: 'text', key: 'response_time' },
    { label: 'Support Hours', type: 'text', key: 'support_hours' },
  ],
  // Functional pages - no content fields
  'tools': [],
  'packs': [],
  'courses': [],
};

const PagesManager = () => {
  const [pages, setPages] = useState<Page[]>([]);
  const [selectedPage, setSelectedPage] = useState<Page | null>(null);
  const [editedContent, setEditedContent] = useState<PageContent>({});
  const [metaTitle, setMetaTitle] = useState('');
  const [metaDescription, setMetaDescription] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('pages')
      .select('*')
      .order('title');

    if (error) {
      toast.error('Failed to fetch pages');
      console.error(error);
    } else if (data) {
      setPages(data as Page[]);
      if (data.length > 0 && !selectedPage) {
        selectPage(data[0] as Page);
      }
    }
    setLoading(false);
  };

  const selectPage = (page: Page) => {
    setSelectedPage(page);
    setEditedContent(page.content || {});
    setMetaTitle(page.meta_title || '');
    setMetaDescription(page.meta_description || '');
    setIsPublished(page.is_published);
  };

  const handleContentChange = (key: string, value: string) => {
    setEditedContent(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (!selectedPage) return;

    setSaving(true);
    const { error } = await supabase
      .from('pages')
      .update({
        content: editedContent,
        meta_title: metaTitle || null,
        meta_description: metaDescription || null,
        is_published: isPublished,
      })
      .eq('id', selectedPage.id);

    if (error) {
      toast.error('Failed to save page');
      console.error(error);
    } else {
      toast.success('Page saved successfully');
      fetchPages();
    }
    setSaving(false);
  };

  const getPageUrl = (slug: string) => {
    const routes: Record<string, string> = {
      'about': '/about',
      'why-us': '/why-us',
      'privacy-policy': '/privacy-policy',
      'terms-of-service': '/terms-of-service',
      'refund-policy': '/refund-policy',
      'contact': '/contact',
    };
    return routes[slug] || `/${slug}`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
          <FileText className="w-6 h-6" />
          Pages Manager
        </h2>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Page List Sidebar */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">All Pages</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {pages.map((page) => (
              <button
                key={page.id}
                onClick={() => selectPage(page)}
                className={`w-full text-left p-3 rounded-lg transition-colors flex items-center justify-between ${
                  selectedPage?.id === page.id
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-secondary'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span className="font-medium text-sm">{page.title}</span>
                </div>
                {page.is_published ? (
                  <Eye className="w-4 h-4 opacity-60" />
                ) : (
                  <EyeOff className="w-4 h-4 opacity-60" />
                )}
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Page Editor */}
        <Card className="lg:col-span-3">
          {selectedPage ? (
            <>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg">{selectedPage.title}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    Last updated: {new Date(selectedPage.updated_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <a
                    href={getPageUrl(selectedPage.slug)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <ExternalLink className="w-5 h-5" />
                  </a>
                  <Button onClick={handleSave} disabled={saving}>
                    <Save className="w-4 h-4 mr-2" />
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {/* Page Visibility Toggle - Always visible at top */}
                <div className="flex items-center justify-between p-4 bg-secondary rounded-lg mb-6">
                  <div className="flex items-center gap-3">
                    {isPublished ? (
                      <Eye className="w-5 h-5 text-green-500" />
                    ) : (
                      <EyeOff className="w-5 h-5 text-destructive" />
                    )}
                    <div>
                      <Label htmlFor="is_published_main" className="font-medium">
                        Page Visibility
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {isPublished 
                          ? 'Visible in navigation and accessible via URL' 
                          : 'Hidden from navigation and shows 404 when accessed'}
                      </p>
                    </div>
                  </div>
                  <Switch
                    id="is_published_main"
                    checked={isPublished}
                    onCheckedChange={setIsPublished}
                  />
                </div>

                {FUNCTIONAL_PAGES.includes(selectedPage.slug) ? (
                  // Functional pages - only visibility toggle (shown above)
                  <p className="text-muted-foreground text-sm">
                    This is a functional page. Content is managed through its respective section (Products, Digital Packs, or Courses).
                  </p>
                ) : (
                  // CMS pages - show content editor
                  <Tabs defaultValue="content" className="w-full">
                    <TabsList className="mb-4">
                      <TabsTrigger value="content">Content</TabsTrigger>
                      <TabsTrigger value="seo">SEO Settings</TabsTrigger>
                    </TabsList>

                    <TabsContent value="content" className="space-y-4">
                      {PAGE_FIELDS[selectedPage.slug]?.map((field) => (
                        <div key={field.key} className="space-y-2">
                          <Label htmlFor={field.key}>{field.label}</Label>
                          {field.type === 'textarea' ? (
                            <Textarea
                              id={field.key}
                              value={editedContent[field.key] || ''}
                              onChange={(e) => handleContentChange(field.key, e.target.value)}
                              rows={4}
                              className="resize-none"
                            />
                          ) : (
                            <Input
                              id={field.key}
                              value={editedContent[field.key] || ''}
                              onChange={(e) => handleContentChange(field.key, e.target.value)}
                            />
                          )}
                        </div>
                      ))}

                      {(!PAGE_FIELDS[selectedPage.slug] || PAGE_FIELDS[selectedPage.slug].length === 0) && (
                        <p className="text-muted-foreground text-center py-8">
                          No editable fields defined for this page yet.
                        </p>
                      )}
                    </TabsContent>

                    <TabsContent value="seo" className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="meta_title">Meta Title</Label>
                        <Input
                          id="meta_title"
                          value={metaTitle}
                          onChange={(e) => setMetaTitle(e.target.value)}
                          placeholder="SEO title for search engines"
                        />
                        <p className="text-xs text-muted-foreground">
                          Recommended: 50-60 characters
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="meta_description">Meta Description</Label>
                        <Textarea
                          id="meta_description"
                          value={metaDescription}
                          onChange={(e) => setMetaDescription(e.target.value)}
                          placeholder="Brief description for search results"
                          rows={3}
                        />
                        <p className="text-xs text-muted-foreground">
                          Recommended: 150-160 characters
                        </p>
                      </div>
                    </TabsContent>
                  </Tabs>
                )}
              </CardContent>
            </>
          ) : (
            <CardContent className="py-12 text-center text-muted-foreground">
              Select a page to edit
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
};

export default PagesManager;