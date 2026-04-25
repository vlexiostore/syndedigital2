CREATE TABLE public.coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  discount_percent integer NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  max_redemptions integer NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT coupons_discount_percent_range CHECK (discount_percent > 0 AND discount_percent <= 100),
  CONSTRAINT coupons_max_redemptions_positive CHECK (max_redemptions > 0),
  CONSTRAINT coupons_code_length CHECK (char_length(trim(code)) BETWEEN 3 AND 50)
);

CREATE UNIQUE INDEX coupons_code_upper_unique_idx ON public.coupons (upper(code));
CREATE INDEX coupons_expires_at_idx ON public.coupons (expires_at);
CREATE INDEX coupons_is_active_idx ON public.coupons (is_active);

CREATE TABLE public.coupon_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  coupon_id uuid NOT NULL REFERENCES public.coupons(id) ON DELETE CASCADE,
  email text NOT NULL,
  target_type text,
  target_id text,
  redeemed_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT coupon_redemptions_email_length CHECK (char_length(trim(email)) BETWEEN 5 AND 254),
  CONSTRAINT coupon_redemptions_target_type_valid CHECK (
    target_type IS NULL OR target_type IN ('product', 'pack', 'course')
  )
);

CREATE UNIQUE INDEX coupon_redemptions_unique_coupon_email_idx
ON public.coupon_redemptions (coupon_id, lower(email));
CREATE INDEX coupon_redemptions_coupon_id_idx ON public.coupon_redemptions (coupon_id);
CREATE INDEX coupon_redemptions_redeemed_at_idx ON public.coupon_redemptions (redeemed_at DESC);
CREATE INDEX coupon_redemptions_email_idx ON public.coupon_redemptions (lower(email));

ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupon_redemptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active coupons"
ON public.coupons
FOR SELECT
USING (is_active = true);

CREATE POLICY "Admins can manage coupons"
ON public.coupons
FOR ALL
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Anyone can insert coupon redemptions"
ON public.coupon_redemptions
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Admins can view coupon redemptions"
ON public.coupon_redemptions
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE POLICY "Admins can delete coupon redemptions"
ON public.coupon_redemptions
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));

CREATE TRIGGER update_coupons_updated_at
BEFORE UPDATE ON public.coupons
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE OR REPLACE FUNCTION public.redeem_coupon(
  p_code text,
  p_email text,
  p_target_type text DEFAULT NULL,
  p_target_id text DEFAULT NULL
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

GRANT EXECUTE ON FUNCTION public.redeem_coupon(text, text, text, text) TO anon, authenticated;
