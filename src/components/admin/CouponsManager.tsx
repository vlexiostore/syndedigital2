import { useEffect, useMemo, useState } from 'react';
import { Calendar, Eye, Pencil, Plus, Shuffle, Trash2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { createCoupon, deleteCoupon, fetchCouponRedemptions, fetchCouponsWithUsage, generateCouponCode, updateCoupon } from '@/hooks/use-coupons';
import type { CouponRedemptionRow, CouponWithUsage } from '@/hooks/use-coupons';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { toast } from 'sonner';

interface CouponFormState {
  code: string;
  discountPercent: string;
  expiresAt: string;
  maxRedemptions: string;
  appliesTo: 'all' | 'product' | 'pack' | 'course';
  minOrderAmount: string;
  isActive: boolean;
}

const initialFormState: CouponFormState = {
  code: '',
  discountPercent: '10',
  expiresAt: '',
  maxRedemptions: '5',
  appliesTo: 'all',
  minOrderAmount: '0',
  isActive: true,
};

const CouponsManager = () => {
  const [coupons, setCoupons] = useState<CouponWithUsage[]>([]);
  const [redemptions, setRedemptions] = useState<CouponRedemptionRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [redemptionDialogOpen, setRedemptionDialogOpen] = useState(false);
  const [form, setForm] = useState<CouponFormState>(initialFormState);
  const [editingCoupon, setEditingCoupon] = useState<CouponWithUsage | null>(null);
  const [selectedCouponForRedemptions, setSelectedCouponForRedemptions] = useState<CouponWithUsage | null>(null);

  const nowInputValue = useMemo(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 60);
    return now.toISOString().slice(0, 16);
  }, []);

  const loadCoupons = async () => {
    try {
      setLoading(true);
      const data = await fetchCouponsWithUsage();
      setCoupons(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadCoupons();
  }, []);

  const resetForm = () => {
    setForm({ ...initialFormState, expiresAt: nowInputValue });
    setEditingCoupon(null);
  };

  useEffect(() => {
    if (dialogOpen && !editingCoupon && !form.expiresAt) {
      setForm((prev) => ({ ...prev, expiresAt: nowInputValue }));
    }
  }, [dialogOpen, editingCoupon, form.expiresAt, nowInputValue]);

  const handleGenerateCode = () => {
    setForm((prev) => ({ ...prev, code: generateCouponCode(8) }));
  };

  const handleCreateOrUpdate = async (event: React.FormEvent) => {
    event.preventDefault();

    const discount = Number(form.discountPercent);
    const maxRedemptions = Number(form.maxRedemptions);
    const minOrderAmount = Number(form.minOrderAmount);
    const expiresAt = new Date(form.expiresAt);

    if (!form.code.trim()) {
      toast.error('Coupon code is required');
      return;
    }
    if (!discount || discount <= 0 || discount > 100) {
      toast.error('Discount must be between 1 and 100');
      return;
    }
    if (!maxRedemptions || maxRedemptions <= 0) {
      toast.error('Max users must be greater than 0');
      return;
    }
    if (Number.isNaN(minOrderAmount) || minOrderAmount < 0) {
      toast.error('Minimum order must be 0 or greater');
      return;
    }
    if (Number.isNaN(expiresAt.getTime())) {
      toast.error('Please set a valid expiry date');
      return;
    }

    try {
      const userRes = await supabase.auth.getUser();
      const payload = {
        code: form.code,
        discount_percent: discount,
        expires_at: expiresAt.toISOString(),
        max_redemptions: maxRedemptions,
        applies_to: form.appliesTo,
        min_order_amount: minOrderAmount,
        is_active: form.isActive,
        created_by: userRes.data.user?.id ?? null,
      };

      if (editingCoupon) {
        await updateCoupon(editingCoupon.id, payload);
        toast.success('Coupon updated');
      } else {
        await createCoupon(payload);
        toast.success('Coupon created');
      }

      setDialogOpen(false);
      resetForm();
      await loadCoupons();
    } catch (error) {
      console.error(error);
      toast.error('Failed to save coupon');
    }
  };

  const handleEdit = (coupon: CouponWithUsage) => {
    setEditingCoupon(coupon);
    setForm({
      code: coupon.code,
      discountPercent: String(coupon.discount_percent),
      expiresAt: coupon.expires_at.slice(0, 16),
      maxRedemptions: String(coupon.max_redemptions),
      appliesTo: (coupon.applies_to as CouponFormState['appliesTo']) ?? 'all',
      minOrderAmount: String(coupon.min_order_amount ?? 0),
      isActive: coupon.is_active,
    });
    setDialogOpen(true);
  };

  const handleDelete = async (couponId: string) => {
    if (!window.confirm('Delete this coupon?')) return;
    try {
      await deleteCoupon(couponId);
      toast.success('Coupon deleted');
      await loadCoupons();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete coupon');
    }
  };

  const handleViewRedemptions = async (coupon: CouponWithUsage) => {
    try {
      const rows = await fetchCouponRedemptions(coupon.id);
      setSelectedCouponForRedemptions(coupon);
      setRedemptions(rows);
      setRedemptionDialogOpen(true);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load redemptions');
    }
  };

  const formatStatus = (coupon: CouponWithUsage) => {
    if (!coupon.is_active) return 'Inactive';
    if (coupon.is_expired) return 'Expired';
    if (coupon.remaining_redemptions <= 0) return 'Used Up';
    return 'Active';
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Coupons Management</CardTitle>
        <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button size="sm" className="gap-2">
              <Plus className="w-4 h-4" />
              Add Coupon
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingCoupon ? 'Edit Coupon' : 'Create Coupon'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateOrUpdate} className="space-y-4">
              <div className="space-y-2">
                <Label>Coupon Code</Label>
                <div className="flex gap-2">
                  <Input
                    value={form.code}
                    onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
                    placeholder="e.g. SALE25"
                    maxLength={50}
                    required
                  />
                  <Button type="button" variant="outline" onClick={handleGenerateCode} className="gap-1">
                    <Shuffle className="w-4 h-4" />
                    Random
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Discount (%)</Label>
                  <Input
                    type="number"
                    min="1"
                    max="100"
                    value={form.discountPercent}
                    onChange={(e) => setForm((prev) => ({ ...prev, discountPercent: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Users</Label>
                  <Input
                    type="number"
                    min="1"
                    value={form.maxRedemptions}
                    onChange={(e) => setForm((prev) => ({ ...prev, maxRedemptions: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Applies To</Label>
                  <Select
                    value={form.appliesTo}
                    onValueChange={(value: CouponFormState['appliesTo']) => setForm((prev) => ({ ...prev, appliesTo: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Items</SelectItem>
                      <SelectItem value="product">Products Only</SelectItem>
                      <SelectItem value="pack">Packs Only</SelectItem>
                      <SelectItem value="course">Courses Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Minimum Order Amount</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.minOrderAmount}
                    onChange={(e) => setForm((prev) => ({ ...prev, minOrderAmount: e.target.value }))}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Expiry Date</Label>
                <Input
                  type="datetime-local"
                  value={form.expiresAt}
                  onChange={(e) => setForm((prev) => ({ ...prev, expiresAt: e.target.value }))}
                  required
                />
              </div>

              <div className="flex items-center justify-between rounded-md border p-3">
                <Label>Active Coupon</Label>
                <Switch
                  checked={form.isActive}
                  onCheckedChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
                />
              </div>

              <Button type="submit" className="w-full">
                {editingCoupon ? 'Update Coupon' : 'Create Coupon'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {loading ? (
          <p className="text-muted-foreground text-sm">Loading coupons...</p>
        ) : coupons.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No coupons created yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Code</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Applies To</TableHead>
                <TableHead>Min Order</TableHead>
                <TableHead>Usage</TableHead>
                <TableHead>Expiry</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {coupons.map((coupon) => (
                <TableRow key={coupon.id}>
                  <TableCell className="font-medium">{coupon.code}</TableCell>
                  <TableCell>{coupon.discount_percent}%</TableCell>
                  <TableCell className="capitalize">{coupon.applies_to}</TableCell>
                  <TableCell>{coupon.min_order_amount}</TableCell>
                  <TableCell>
                    {coupon.used_redemptions}/{coupon.max_redemptions}
                  </TableCell>
                  <TableCell className="text-sm">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(coupon.expires_at).toLocaleString()}
                    </div>
                  </TableCell>
                  <TableCell>{formatStatus(coupon)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => void handleViewRedemptions(coupon)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleEdit(coupon)}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => void handleDelete(coupon.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>

      <Dialog open={redemptionDialogOpen} onOpenChange={setRedemptionDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Redeemed Emails {selectedCouponForRedemptions ? `- ${selectedCouponForRedemptions.code}` : ''}
            </DialogTitle>
          </DialogHeader>
          {redemptions.length === 0 ? (
            <p className="text-muted-foreground py-4 text-sm">No redemptions yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Redeemed At</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {redemptions.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.email}</TableCell>
                    <TableCell>{row.target_type ? `${row.target_type} (${row.target_id ?? '-'})` : '-'}</TableCell>
                    <TableCell>{new Date(row.redeemed_at).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
};

export default CouponsManager;
