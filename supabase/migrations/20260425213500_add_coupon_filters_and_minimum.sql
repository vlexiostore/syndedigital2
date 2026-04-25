ALTER TABLE public.coupons
ADD COLUMN applies_to text NOT NULL DEFAULT 'all',
ADD COLUMN min_order_amount numeric(12,2) NOT NULL DEFAULT 0;

ALTER TABLE public.coupons
ADD CONSTRAINT coupons_applies_to_valid CHECK (applies_to IN ('all', 'product', 'pack', 'course')),
ADD CONSTRAINT coupons_min_order_amount_non_negative CHECK (min_order_amount >= 0);

CREATE OR REPLACE FUNCTION public.redeem_coupon(
  p_code text,
  p_email text,
  p_target_type text DEFAULT NULL,
  p_target_id text DEFAULT NULL,
  p_order_amount numeric DEFAULT 0
) RETURNS TABLE (
  success boolean,
  message text,
  coupon_id uuid,
  code text,
  discount_percent integer,
  expires_at timestamp with time zone,
  max_redemptions integer,
  used_redemptions integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  normalized_code text := upper(trim(p_code));
  normalized_email text := lower(trim(p_email));
  coupon_row public.coupons%ROWTYPE;
  usage_count integer := 0;
  safe_order_amount numeric := COALESCE(p_order_amount, 0);
BEGIN
  IF normalized_code = '' THEN
    RETURN QUERY SELECT false, 'Please enter a coupon code', NULL::uuid, NULL::text, NULL::integer, NULL::timestamptz, NULL::integer, NULL::integer;
    RETURN;
  END IF;

  IF normalized_email = '' THEN
    RETURN QUERY SELECT false, 'Please enter an email address', NULL::uuid, NULL::text, NULL::integer, NULL::timestamptz, NULL::integer, NULL::integer;
    RETURN;
  END IF;

  SELECT * INTO coupon_row
  FROM public.coupons
  WHERE upper(code) = normalized_code
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 'Invalid coupon code', NULL::uuid, NULL::text, NULL::integer, NULL::timestamptz, NULL::integer, NULL::integer;
    RETURN;
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext(coupon_row.id::text));

  IF coupon_row.is_active = false THEN
    RETURN QUERY SELECT false, 'This coupon is not active', coupon_row.id, coupon_row.code, coupon_row.discount_percent, coupon_row.expires_at, coupon_row.max_redemptions, 0;
    RETURN;
  END IF;

  IF coupon_row.expires_at <= now() THEN
    RETURN QUERY SELECT false, 'This coupon has expired', coupon_row.id, coupon_row.code, coupon_row.discount_percent, coupon_row.expires_at, coupon_row.max_redemptions, 0;
    RETURN;
  END IF;

  IF coupon_row.applies_to <> 'all' AND coupon_row.applies_to <> COALESCE(p_target_type, '') THEN
    RETURN QUERY SELECT false, 'This coupon is not valid for this item type', coupon_row.id, coupon_row.code, coupon_row.discount_percent, coupon_row.expires_at, coupon_row.max_redemptions, 0;
    RETURN;
  END IF;

  IF safe_order_amount < COALESCE(coupon_row.min_order_amount, 0) THEN
    RETURN QUERY SELECT false, format('Minimum order amount for this coupon is %s', coupon_row.min_order_amount), coupon_row.id, coupon_row.code, coupon_row.discount_percent, coupon_row.expires_at, coupon_row.max_redemptions, 0;
    RETURN;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.coupon_redemptions
    WHERE coupon_id = coupon_row.id
      AND lower(email) = normalized_email
  ) THEN
    SELECT count(*)::integer INTO usage_count
    FROM public.coupon_redemptions
    WHERE coupon_id = coupon_row.id;

    RETURN QUERY SELECT false, 'This email has already redeemed this coupon', coupon_row.id, coupon_row.code, coupon_row.discount_percent, coupon_row.expires_at, coupon_row.max_redemptions, usage_count;
    RETURN;
  END IF;

  SELECT count(*)::integer INTO usage_count
  FROM public.coupon_redemptions
  WHERE coupon_id = coupon_row.id;

  IF usage_count >= coupon_row.max_redemptions THEN
    RETURN QUERY SELECT false, 'This coupon has already been redeemed by maximum users', coupon_row.id, coupon_row.code, coupon_row.discount_percent, coupon_row.expires_at, coupon_row.max_redemptions, usage_count;
    RETURN;
  END IF;

  INSERT INTO public.coupon_redemptions (coupon_id, email, target_type, target_id)
  VALUES (coupon_row.id, normalized_email, p_target_type, p_target_id);

  usage_count := usage_count + 1;

  RETURN QUERY
  SELECT true, 'Coupon redeemed successfully', coupon_row.id, coupon_row.code, coupon_row.discount_percent, coupon_row.expires_at, coupon_row.max_redemptions, usage_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.redeem_coupon(text, text, text, text, numeric) TO anon, authenticated;
