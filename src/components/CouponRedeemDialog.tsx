import { useState } from 'react';
import { CheckCircle2, TicketPercent } from 'lucide-react';
import { redeemCouponCode } from '@/hooks/use-coupons';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export interface AppliedCouponState {
  couponId: string;
  code: string;
  discountPercent: number;
  email: string;
}

interface CouponRedeemDialogProps {
  targetType: 'product' | 'pack' | 'course';
  targetId: string;
  orderAmount: number;
  onApplied: (coupon: AppliedCouponState) => void;
}

const CouponRedeemDialog = ({ targetType, targetId, orderAmount, onApplied }: CouponRedeemDialogProps) => {
  const [open, setOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [appliedCode, setAppliedCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<number | null>(null);

  const handleRedeem = async () => {
    try {
      setSubmitting(true);
      const result = await redeemCouponCode({
        code: couponCode,
        email,
        targetType,
        targetId,
        orderAmount,
      });

      if (!result.success || !result.couponId || !result.code || !result.discountPercent) {
        toast.error(result.message || 'Failed to redeem coupon');
        return;
      }

      onApplied({
        couponId: result.couponId,
        code: result.code,
        discountPercent: result.discountPercent,
        email: email.trim().toLowerCase(),
      });

      setAppliedCode(result.code);
      setAppliedDiscount(result.discountPercent);
      setOpen(false);
      setSuccessOpen(true);
      toast.success(result.message || 'Coupon applied');
    } catch (error) {
      console.error(error);
      toast.error('Failed to redeem coupon');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="gap-2">
            <TicketPercent className="w-4 h-4" />
            Apply Coupon
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Redeem Coupon</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Coupon Code</Label>
              <Input
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
              />
            </div>
            <div className="space-y-2">
              <Label>Email (required to claim)</Label>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                type="email"
              />
            </div>
            <Button onClick={() => void handleRedeem()} disabled={submitting} className="w-full">
              {submitting ? 'Redeeming...' : 'Redeem Coupon'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={successOpen} onOpenChange={setSuccessOpen}>
        <DialogContent>
          <div className="py-4 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
            <h3 className="text-xl font-bold">Congratulations!</h3>
            <p className="text-muted-foreground">
              Coupon <span className="font-semibold text-foreground">{appliedCode}</span> redeemed successfully.
            </p>
            <p className="text-sm text-primary font-medium">
              {appliedDiscount ? `${appliedDiscount}% discount applied.` : ''}
            </p>
            <Button onClick={() => setSuccessOpen(false)} className="w-full">
              Continue
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CouponRedeemDialog;
