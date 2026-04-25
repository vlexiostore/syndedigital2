import { supabase } from '@/integrations/supabase/client';
import type { Tables, TablesInsert, TablesUpdate } from '@/integrations/supabase/types';

export interface CouponValidationResult {
  success: boolean;
  message: string;
  couponId: string | null;
  code: string | null;
  discountPercent: number | null;
  expiresAt: string | null;
  maxRedemptions: number | null;
  usedRedemptions: number | null;
}

export interface CouponWithUsage extends Tables<'coupons'> {
  used_redemptions: number;
  remaining_redemptions: number;
  is_expired: boolean;
}

export interface CouponRedemptionRow extends Tables<'coupon_redemptions'> {
  coupon_code?: string;
}

const COUPON_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const normalizeCouponCode = (value: string) => value.trim().toUpperCase();

export const isValidCouponEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim().toLowerCase());

export const generateCouponCode = (length = 8) => {
  const targetLength = Math.max(4, Math.min(20, length));
  let result = '';
  for (let index = 0; index < targetLength; index += 1) {
    const next = Math.floor(Math.random() * COUPON_ALPHABET.length);
    result += COUPON_ALPHABET[next];
  }
  return result;
};

export const calculateDiscountedPrice = (amount: number, discountPercent: number) => {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const safeDiscount = Math.max(0, Math.min(100, discountPercent));
  const discounted = safeAmount * (1 - safeDiscount / 100);
  return Math.max(0, Number(discounted.toFixed(2)));
};

export const redeemCouponCode = async (params: {
  code: string;
  email: string;
  targetType?: 'product' | 'pack' | 'course';
  targetId?: string;
  orderAmount?: number;
}): Promise<CouponValidationResult> => {
  const normalizedCode = normalizeCouponCode(params.code);
  const normalizedEmail = params.email.trim().toLowerCase();

  if (!normalizedCode) {
    return {
      success: false,
      message: 'Please enter coupon code',
      couponId: null,
      code: null,
      discountPercent: null,
      expiresAt: null,
      maxRedemptions: null,
      usedRedemptions: null,
    };
  }

  if (!isValidCouponEmail(normalizedEmail)) {
    return {
      success: false,
      message: 'Please enter a valid email address',
      couponId: null,
      code: null,
      discountPercent: null,
      expiresAt: null,
      maxRedemptions: null,
      usedRedemptions: null,
    };
  }

  const { data, error } = await supabase.rpc('redeem_coupon', {
    p_code: normalizedCode,
    p_email: normalizedEmail,
    p_target_type: params.targetType ?? null,
    p_target_id: params.targetId ?? null,
    p_order_amount: params.orderAmount ?? 0,
  });

  if (error) {
    return {
      success: false,
      message: error.message || 'Failed to redeem coupon',
      couponId: null,
      code: null,
      discountPercent: null,
      expiresAt: null,
      maxRedemptions: null,
      usedRedemptions: null,
    };
  }

  const row = data?.[0];
  if (!row) {
    return {
      success: false,
      message: 'Coupon validation failed',
      couponId: null,
      code: null,
      discountPercent: null,
      expiresAt: null,
      maxRedemptions: null,
      usedRedemptions: null,
    };
  }

  return {
    success: row.success,
    message: row.message,
    couponId: row.coupon_id,
    code: row.code,
    discountPercent: row.discount_percent,
    expiresAt: row.expires_at,
    maxRedemptions: row.max_redemptions,
    usedRedemptions: row.used_redemptions,
  };
};

export const createCoupon = async (payload: TablesInsert<'coupons'>) => {
  const normalizedCode = normalizeCouponCode(payload.code);
  const dataToInsert: TablesInsert<'coupons'> = {
    ...payload,
    code: normalizedCode,
  };

  const { data, error } = await supabase.from('coupons').insert(dataToInsert).select('*').single();
  if (error) throw error;
  return data;
};

export const updateCoupon = async (id: string, payload: TablesUpdate<'coupons'>) => {
  const dataToUpdate: TablesUpdate<'coupons'> = {
    ...payload,
    code: payload.code ? normalizeCouponCode(payload.code) : payload.code,
  };
  const { data, error } = await supabase.from('coupons').update(dataToUpdate).eq('id', id).select('*').single();
  if (error) throw error;
  return data;
};

export const deleteCoupon = async (id: string) => {
  const { error } = await supabase.from('coupons').delete().eq('id', id);
  if (error) throw error;
};

export const fetchCouponRedemptions = async (couponId?: string): Promise<CouponRedemptionRow[]> => {
  let query = supabase
    .from('coupon_redemptions')
    .select('id, coupon_id, email, target_type, target_id, redeemed_at')
    .order('redeemed_at', { ascending: false });

  if (couponId) {
    query = query.eq('coupon_id', couponId);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
};

export const fetchCouponsWithUsage = async (): Promise<CouponWithUsage[]> => {
  const [{ data: coupons, error: couponsError }, { data: redemptions, error: redemptionsError }] = await Promise.all([
    supabase
      .from('coupons')
      .select('id, code, discount_percent, expires_at, max_redemptions, is_active, applies_to, min_order_amount, created_at, updated_at, created_by')
      .order('created_at', { ascending: false }),
    supabase.from('coupon_redemptions').select('id, coupon_id'),
  ]);

  if (couponsError) throw couponsError;
  if (redemptionsError) throw redemptionsError;

  const usageByCoupon: Record<string, number> = {};
  for (const redemption of redemptions ?? []) {
    usageByCoupon[redemption.coupon_id] = (usageByCoupon[redemption.coupon_id] ?? 0) + 1;
  }

  return (coupons ?? []).map((coupon) => {
    const used = usageByCoupon[coupon.id] ?? 0;
    const remaining = Math.max(0, coupon.max_redemptions - used);
    return {
      ...coupon,
      used_redemptions: used,
      remaining_redemptions: remaining,
      is_expired: new Date(coupon.expires_at).getTime() <= Date.now(),
    };
  });
};
