import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Plus, Pencil, Trash2, X, MessageCircle, List, HelpCircle, GripVertical } from 'lucide-react';
import { productSchema, productPlanSchema, productFeatureSchema, productFaqSchema } from '@/lib/validations/admin';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image: string | null;
  category_id: string | null;
  status: string;
  whatsapp_message: string | null;
  sort_order: number;
}

interface ProductPlan {
  id?: string;
  name: string;
  period: string;
  original_price: number;
  discounted_price: number;
  discount: number;
  popular: boolean;
}

interface ProductFeature {
  id?: string;
  feature: string;
  sort_order: number;
}

interface ProductFAQ {
  id?: string;
  question: string;
  answer: string;
  sort_order: number;
}

interface Category {
  id: string;
  name: string;
}

interface ProductsManagerProps {
  onUpdate: () => void;
}

const ProductsManager = ({ onUpdate }: ProductsManagerProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    image: '',
    category_id: '',
    status: 'active',
    whatsapp_message: '',
  });
  const [plans, setPlans] = useState<ProductPlan[]>([]);
  const [features, setFeatures] = useState<ProductFeature[]>([]);
  const [faqs, setFaqs] = useState<ProductFAQ[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { toast } = useToast();

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      setProducts(data || []);
    }
    setLoading(false);
  };

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;

    const oldIndex = products.findIndex((p) => p.id === active.id);
    const newIndex = products.findIndex((p) => p.id === over.id);

    const reorderedProducts = arrayMove(products, oldIndex, newIndex);
    
    // Optimistic update
    setProducts(reorderedProducts.map((p, i) => ({ ...p, sort_order: i })));

    // Update in database
    const updates = reorderedProducts.map((product, i) => ({
      id: product.id,
      sort_order: i,
    }));

    for (const update of updates) {
      await supabase
        .from('products')
        .update({ sort_order: update.sort_order })
        .eq('id', update.id);
    }

    toast({ title: 'Success', description: 'Product order updated.' });
    onUpdate();
  };

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('id, name');
    setCategories(data || []);
  };

  const fetchProductPlans = async (productId: string) => {
    const { data } = await supabase
      .from('product_plans')
      .select('*')
      .eq('product_id', productId)
      .order('created_at', { ascending: true });
    return data || [];
  };

  const fetchProductFeatures = async (productId: string) => {
    const { data } = await supabase
      .from('product_features')
      .select('*')
      .eq('product_id', productId)
      .order('sort_order', { ascending: true });
    return data || [];
  };

  const fetchProductFaqs = async (productId: string) => {
    const { data } = await supabase
      .from('product_faqs')
      .select('*')
      .eq('product_id', productId)
      .order('sort_order', { ascending: true });
    return data || [];
  };

  const validateForm = (): boolean => {
    const fieldErrors: Record<string, string> = {};

    // Validate product
    const productResult = productSchema.safeParse({
      name: formData.name,
      description: formData.description || null,
      price: parseFloat(formData.price) || 0,
      image: formData.image || null,
      category_id: formData.category_id || null,
      status: formData.status as 'active' | 'inactive',
      whatsapp_message: formData.whatsapp_message || null,
    });

    if (!productResult.success) {
      productResult.error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
    }

    // Validate plans
    plans.forEach((plan, index) => {
      const planResult = productPlanSchema.safeParse(plan);
      if (!planResult.success) {
        planResult.error.errors.forEach((err) => {
          fieldErrors[`plan_${index}_${err.path[0]}`] = err.message;
        });
      }
    });

    // Validate features
    features.forEach((feature, index) => {
      const featureResult = productFeatureSchema.safeParse({ ...feature, sort_order: index });
      if (!featureResult.success) {
        featureResult.error.errors.forEach((err) => {
          fieldErrors[`feature_${index}`] = err.message;
        });
      }
    });

    // Validate FAQs
    faqs.forEach((faq, index) => {
      const faqResult = productFaqSchema.safeParse({ ...faq, sort_order: index });
      if (!faqResult.success) {
        faqResult.error.errors.forEach((err) => {
          fieldErrors[`faq_${index}_${err.path[0]}`] = err.message;
        });
      }
    });

    setErrors(fieldErrors);
    return Object.keys(fieldErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({ title: 'Validation Error', description: 'Please fix the form errors.', variant: 'destructive' });
      return;
    }
    
    const productData = {
      name: formData.name.trim(),
      description: formData.description.trim() || null,
      price: parseFloat(formData.price) || 0,
      image: formData.image.trim() || null,
      category_id: formData.category_id || null,
      status: formData.status,
      whatsapp_message: formData.whatsapp_message.trim() || null,
    };

    if (editingProduct) {
      const { error } = await supabase
        .from('products')
        .update(productData)
        .eq('id', editingProduct.id);

      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
        return;
      }

      // Update plans - delete existing and insert new
      await supabase.from('product_plans').delete().eq('product_id', editingProduct.id);
      
      if (plans.length > 0) {
        const plansToInsert = plans.map(plan => ({
          product_id: editingProduct.id,
          name: plan.name,
          period: plan.period,
          original_price: plan.original_price,
          discounted_price: plan.discounted_price,
          discount: plan.discount,
          popular: plan.popular,
        }));
        await supabase.from('product_plans').insert(plansToInsert);
      }

      // Update features
      await supabase.from('product_features').delete().eq('product_id', editingProduct.id);
      if (features.length > 0) {
        const featuresToInsert = features.map((f, i) => ({
          product_id: editingProduct.id,
          feature: f.feature,
          sort_order: i,
        }));
        await supabase.from('product_features').insert(featuresToInsert);
      }

      // Update FAQs
      await supabase.from('product_faqs').delete().eq('product_id', editingProduct.id);
      if (faqs.length > 0) {
        const faqsToInsert = faqs.map((f, i) => ({
          product_id: editingProduct.id,
          question: f.question,
          answer: f.answer,
          sort_order: i,
        }));
        await supabase.from('product_faqs').insert(faqsToInsert);
      }

      toast({ title: 'Success', description: 'Product updated successfully.' });
    } else {
      const { data: newProduct, error } = await supabase
        .from('products')
        .insert([productData])
        .select()
        .single();

      if (error) {
        toast({ title: 'Error', description: error.message, variant: 'destructive' });
        return;
      }

      // Insert plans for new product
      if (plans.length > 0 && newProduct) {
        const plansToInsert = plans.map(plan => ({
          product_id: newProduct.id,
          name: plan.name,
          period: plan.period,
          original_price: plan.original_price,
          discounted_price: plan.discounted_price,
          discount: plan.discount,
          popular: plan.popular,
        }));
        await supabase.from('product_plans').insert(plansToInsert);
      }

      // Insert features for new product
      if (features.length > 0 && newProduct) {
        const featuresToInsert = features.map((f, i) => ({
          product_id: newProduct.id,
          feature: f.feature,
          sort_order: i,
        }));
        await supabase.from('product_features').insert(featuresToInsert);
      }

      // Insert FAQs for new product
      if (faqs.length > 0 && newProduct) {
        const faqsToInsert = faqs.map((f, i) => ({
          product_id: newProduct.id,
          question: f.question,
          answer: f.answer,
          sort_order: i,
        }));
        await supabase.from('product_faqs').insert(faqsToInsert);
      }

      toast({ title: 'Success', description: 'Product added successfully.' });
    }

    fetchProducts();
    onUpdate();
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Success', description: 'Product deleted successfully.' });
      fetchProducts();
      onUpdate();
    }
  };

  const handleEdit = async (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      image: product.image || '',
      category_id: product.category_id || '',
      status: product.status,
      whatsapp_message: product.whatsapp_message || '',
    });
    
    // Fetch existing plans
    const existingPlans = await fetchProductPlans(product.id);
    setPlans(existingPlans.map(p => ({
      id: p.id,
      name: p.name,
      period: p.period,
      original_price: p.original_price,
      discounted_price: p.discounted_price,
      discount: p.discount,
      popular: p.popular,
    })));

    // Fetch existing features
    const existingFeatures = await fetchProductFeatures(product.id);
    setFeatures(existingFeatures.map(f => ({
      id: f.id,
      feature: f.feature,
      sort_order: f.sort_order,
    })));

    // Fetch existing FAQs
    const existingFaqs = await fetchProductFaqs(product.id);
    setFaqs(existingFaqs.map(f => ({
      id: f.id,
      question: f.question,
      answer: f.answer,
      sort_order: f.sort_order,
    })));
    
    setDialogOpen(true);
  };

  const resetForm = () => {
    setEditingProduct(null);
    setFormData({ name: '', description: '', price: '', image: '', category_id: '', status: 'active', whatsapp_message: '' });
    setPlans([]);
    setFeatures([]);
    setFaqs([]);
    setErrors({});
    setDialogOpen(false);
  };

  const addPlan = () => {
    setPlans([...plans, {
      name: 'Monthly',
      period: 'month',
      original_price: 0,
      discounted_price: 0,
      discount: 0,
      popular: false,
    }]);
  };

  const updatePlan = (index: number, field: keyof ProductPlan, value: any) => {
    const updatedPlans = [...plans];
    updatedPlans[index] = { ...updatedPlans[index], [field]: value };
    
    // Auto-calculate discount
    if (field === 'original_price' || field === 'discounted_price') {
      const original = field === 'original_price' ? value : updatedPlans[index].original_price;
      const discounted = field === 'discounted_price' ? value : updatedPlans[index].discounted_price;
      if (original > 0) {
        updatedPlans[index].discount = Math.round(((original - discounted) / original) * 100);
      }
    }
    
    setPlans(updatedPlans);
  };

  const removePlan = (index: number) => {
    setPlans(plans.filter((_, i) => i !== index));
  };

  // Features management
  const addFeature = () => {
    setFeatures([...features, { feature: '', sort_order: features.length }]);
  };

  const updateFeature = (index: number, value: string) => {
    const updated = [...features];
    updated[index] = { ...updated[index], feature: value };
    setFeatures(updated);
  };

  const removeFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  // FAQ management
  const addFaq = () => {
    setFaqs([...faqs, { question: '', answer: '', sort_order: faqs.length }]);
  };

  const updateFaq = (index: number, field: 'question' | 'answer', value: string) => {
    const updated = [...faqs];
    updated[index] = { ...updated[index], [field]: value };
    setFaqs(updated);
  };

  const removeFaq = (index: number) => {
    setFaqs(faqs.filter((_, i) => i !== index));
  };

  const getCategoryName = (categoryId: string | null) => {
    if (!categoryId) return 'Uncategorized';
    return categories.find(c => c.id === categoryId)?.name || 'Unknown';
  };

  if (loading) {
    return <div className="flex justify-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>;
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Products Management</CardTitle>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Name * <span className="text-xs text-muted-foreground">(max 200)</span></Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    maxLength={200}
                    required
                    className={errors.name ? 'border-destructive' : ''}
                  />
                  {errors.name && <p className="text-xs text-destructive mt-1">{errors.name}</p>}
                </div>
                <div>
                  <Label htmlFor="price">Base Price (PKR) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    min="0"
                    max="10000000"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    className={errors.price ? 'border-destructive' : ''}
                  />
                  {errors.price && <p className="text-xs text-destructive mt-1">{errors.price}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description <span className="text-xs text-muted-foreground">(max 2000)</span></Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  maxLength={2000}
                  rows={2}
                  className={errors.description ? 'border-destructive' : ''}
                />
                {errors.description && <p className="text-xs text-destructive mt-1">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="image">Image URL <span className="text-xs text-muted-foreground">(max 500)</span></Label>
                  <Input
                    id="image"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    maxLength={500}
                    placeholder="https://..."
                    className={errors.image ? 'border-destructive' : ''}
                  />
                  {errors.image && <p className="text-xs text-destructive mt-1">{errors.image}</p>}
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category_id} onValueChange={(value) => setFormData({ ...formData, category_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* WhatsApp Message */}
              <div>
                <Label htmlFor="whatsapp_message" className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4" />
                  Pre-filled WhatsApp Message <span className="text-xs text-muted-foreground">(max 500)</span>
                </Label>
                <Textarea
                  id="whatsapp_message"
                  value={formData.whatsapp_message}
                  onChange={(e) => setFormData({ ...formData, whatsapp_message: e.target.value })}
                  maxLength={500}
                  placeholder="Hi! I'm interested in purchasing {product_name}..."
                  rows={2}
                  className={errors.whatsapp_message ? 'border-destructive' : ''}
                />
                {errors.whatsapp_message && <p className="text-xs text-destructive mt-1">{errors.whatsapp_message}</p>}
                <p className="text-xs text-muted-foreground mt-1">
                  This message will be pre-filled when customers click WhatsApp button
                </p>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="status">Active</Label>
                <Switch
                  id="status"
                  checked={formData.status === 'active'}
                  onCheckedChange={(checked) => setFormData({ ...formData, status: checked ? 'active' : 'inactive' })}
                />
              </div>

              {/* Pricing Plans Section */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-base font-semibold">Pricing Plans</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addPlan}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Plan
                  </Button>
                </div>

                {plans.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No plans added. Click "Add Plan" to create pricing options.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {plans.map((plan, index) => (
                      <div key={index} className="p-4 bg-muted/30 rounded-lg relative">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute top-2 right-2 h-6 w-6"
                          onClick={() => removePlan(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <div>
                            <Label className="text-xs">Plan Name (max 100)</Label>
                            <Input
                              value={plan.name}
                              onChange={(e) => updatePlan(index, 'name', e.target.value)}
                              maxLength={100}
                              placeholder="Monthly"
                              className={errors[`plan_${index}_name`] ? 'border-destructive' : ''}
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Period</Label>
                            <Select value={plan.period} onValueChange={(v) => updatePlan(index, 'period', v)}>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="month">Month</SelectItem>
                                <SelectItem value="year">Year</SelectItem>
                                <SelectItem value="lifetime">Lifetime</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label className="text-xs">Original Price</Label>
                            <Input
                              type="number"
                              min="0"
                              max="10000000"
                              value={plan.original_price}
                              onChange={(e) => updatePlan(index, 'original_price', parseFloat(e.target.value) || 0)}
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Discounted Price</Label>
                            <Input
                              type="number"
                              min="0"
                              max="10000000"
                              value={plan.discounted_price}
                              onChange={(e) => updatePlan(index, 'discounted_price', parseFloat(e.target.value) || 0)}
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-4 mt-3">
                          <span className="text-sm text-primary font-medium">
                            {plan.discount}% OFF
                          </span>
                          <label className="flex items-center gap-2 text-sm">
                            <Switch
                              checked={plan.popular}
                              onCheckedChange={(checked) => updatePlan(index, 'popular', checked)}
                            />
                            Popular
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Product Features Section */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <List className="w-4 h-4" />
                    Product Features
                  </Label>
                  <Button type="button" variant="outline" size="sm" onClick={addFeature}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add Feature
                  </Button>
                </div>

                {features.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No features added. Add feature bullets to highlight product benefits.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {features.map((feature, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <span className="text-primary text-sm mt-2">•</span>
                        <div className="flex-1">
                          <Input
                            value={feature.feature}
                            onChange={(e) => updateFeature(index, e.target.value)}
                            maxLength={200}
                            placeholder="e.g., Unlimited downloads (max 200 chars)"
                            className={errors[`feature_${index}`] ? 'border-destructive' : ''}
                          />
                          {errors[`feature_${index}`] && <p className="text-xs text-destructive mt-1">{errors[`feature_${index}`]}</p>}
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => removeFeature(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* FAQs Section */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between mb-3">
                  <Label className="text-base font-semibold flex items-center gap-2">
                    <HelpCircle className="w-4 h-4" />
                    FAQs
                  </Label>
                  <Button type="button" variant="outline" size="sm" onClick={addFaq}>
                    <Plus className="w-4 h-4 mr-1" />
                    Add FAQ
                  </Button>
                </div>

                {faqs.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No FAQs added. Add common questions and answers about this product.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {faqs.map((faq, index) => (
                      <div key={index} className="p-4 bg-muted/30 rounded-lg relative">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute top-2 right-2 h-6 w-6"
                          onClick={() => removeFaq(index)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                        <div className="space-y-2 pr-8">
                          <div>
                            <Label className="text-xs">Question (max 300)</Label>
                            <Input
                              value={faq.question}
                              onChange={(e) => updateFaq(index, 'question', e.target.value)}
                              maxLength={300}
                              placeholder="e.g., How do I activate my license?"
                              className={errors[`faq_${index}_question`] ? 'border-destructive' : ''}
                            />
                            {errors[`faq_${index}_question`] && <p className="text-xs text-destructive mt-1">{errors[`faq_${index}_question`]}</p>}
                          </div>
                          <div>
                            <Label className="text-xs">Answer (max 1000)</Label>
                            <Textarea
                              value={faq.answer}
                              onChange={(e) => updateFaq(index, 'answer', e.target.value)}
                              maxLength={1000}
                              placeholder="Provide a clear answer..."
                              rows={2}
                              className={errors[`faq_${index}_answer`] ? 'border-destructive' : ''}
                            />
                            {errors[`faq_${index}_answer`] && <p className="text-xs text-destructive mt-1">{errors[`faq_${index}_answer`]}</p>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4">
                <Button type="button" variant="outline" onClick={resetForm} className="flex-1">
                  Cancel
                </Button>
                <Button type="submit" className="flex-1">
                  {editingProduct ? 'Update' : 'Add'} Product
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {products.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No products yet. Add your first product!</p>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground mb-3 flex items-center gap-1">
              <GripVertical className="w-3 h-3" />
              Drag and drop to reorder products. Top products appear first on the website.
            </p>
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={products.map(p => p.id)}
                strategy={verticalListSortingStrategy}
              >
                {products.map((product, index) => (
                  <SortableProductItem
                    key={product.id}
                    product={product}
                    index={index}
                    getCategoryName={getCategoryName}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </SortableContext>
            </DndContext>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

// Sortable Product Item Component
interface SortableProductItemProps {
  product: Product;
  index: number;
  getCategoryName: (categoryId: string | null) => string;
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
}

const SortableProductItem = ({ product, index, getCategoryName, onEdit, onDelete }: SortableProductItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: product.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-3 bg-muted/30 rounded-lg border border-border/50 transition-all ${
        isDragging ? 'shadow-lg border-primary z-50 opacity-90' : 'hover:border-border'
      }`}
    >
      {/* Drag Handle */}
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded touch-none"
      >
        <GripVertical className="w-4 h-4 text-muted-foreground" />
      </button>

      {/* Position Badge */}
      <span className="text-xs font-medium text-muted-foreground w-6 text-center">
        #{index + 1}
      </span>

      {product.image && (
        <img
          src={product.image}
          alt={product.name}
          className="w-10 h-10 rounded object-cover flex-shrink-0"
        />
      )}
      <div className="flex-1 min-w-0">
        <h4 className="font-medium truncate text-sm">{product.name}</h4>
        <p className="text-xs text-muted-foreground">
          Rs. {product.price} • {getCategoryName(product.category_id)}
        </p>
      </div>
      {product.whatsapp_message && (
        <MessageCircle className="w-4 h-4 text-primary flex-shrink-0" />
      )}
      <span className={`px-2 py-1 rounded text-xs font-medium flex-shrink-0 ${
        product.status === 'active' 
          ? 'bg-primary/10 text-primary' 
          : 'bg-muted text-muted-foreground'
      }`}>
        {product.status}
      </span>
      <div className="flex gap-1 flex-shrink-0">
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => onEdit(product)}>
          <Pencil className="w-4 h-4" />
        </Button>
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => onDelete(product.id)}>
          <Trash2 className="w-4 h-4 text-destructive" />
        </Button>
      </div>
    </div>
  );
};

export default ProductsManager;