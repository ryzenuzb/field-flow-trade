CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles requested_role
    WHERE requested_role.user_id = _user_id
      AND requested_role.role = _role
      AND (
        (SELECT auth.uid()) = _user_id
        OR (SELECT auth.role()) = 'service_role'
        OR EXISTS (
          SELECT 1
          FROM public.user_roles caller_role
          WHERE caller_role.user_id = (SELECT auth.uid())
            AND caller_role.role IN ('admin', 'sub_admin')
        )
      )
  );
$$;

CREATE OR REPLACE FUNCTION public.is_main_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM auth.users account
    JOIN public.user_roles role_row ON role_row.user_id = account.id
    WHERE account.id = _user_id
      AND role_row.role = 'admin'
      AND lower(account.email) = 'admin@gmail.com'
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_main_admin(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_main_admin(uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.log_error(
  p_function text,
  p_severity text,
  p_message text,
  p_stack text DEFAULT NULL,
  p_context jsonb DEFAULT '{}'::jsonb,
  p_user uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
  v_user uuid;
BEGIN
  v_user := COALESCE((SELECT auth.uid()), p_user);
  INSERT INTO public.error_logs(function_name, severity, message, stack, context, user_id)
  VALUES (
    left(p_function, 100),
    COALESCE(p_severity, 'error'),
    left(COALESCE(p_message, 'unknown'), 5000),
    p_stack,
    COALESCE(p_context, '{}'::jsonb),
    v_user
  )
  RETURNING id INTO v_id;
  RETURN v_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.log_error(text, text, text, text, jsonb, uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.log_error(text, text, text, text, jsonb, uuid) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.check_rate_limit(
  p_user_id uuid,
  p_action text,
  p_max_requests integer,
  p_window_seconds integer
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
  v_user uuid;
BEGIN
  v_user := COALESCE((SELECT auth.uid()), p_user_id);
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.rate_limits
  WHERE window_start < now() - (p_window_seconds || ' seconds')::interval;

  SELECT COALESCE(SUM(count), 0) INTO v_count
  FROM public.rate_limits
  WHERE user_id = v_user
    AND action = p_action
    AND window_start > now() - (p_window_seconds || ' seconds')::interval;

  IF v_count >= p_max_requests THEN
    RETURN false;
  END IF;

  INSERT INTO public.rate_limits (user_id, action, count, window_start)
  VALUES (v_user, p_action, 1, now())
  ON CONFLICT (id) DO UPDATE SET count = public.rate_limits.count + 1;

  RETURN true;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.check_rate_limit(uuid, text, integer, integer) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.check_rate_limit(uuid, text, integer, integer) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.create_or_get_direct_chat(other_user_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room_id uuid;
  v_current_user uuid;
BEGIN
  v_current_user := (SELECT auth.uid());
  IF v_current_user IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;
  IF other_user_id IS NULL OR other_user_id = v_current_user THEN
    RAISE EXCEPTION 'Invalid chat participant' USING ERRCODE = '22023';
  END IF;

  IF NOT public.has_role(v_current_user, 'admin') AND NOT EXISTS (
    SELECT 1
    FROM public.orders o
    WHERE (o.buyer_id = v_current_user AND o.seller_id = other_user_id)
       OR (o.buyer_id = other_user_id AND o.seller_id = v_current_user)
  ) THEN
    RAISE EXCEPTION 'Direct chat requires a shared order' USING ERRCODE = '42501';
  END IF;

  SELECT cr.id INTO v_room_id
  FROM public.chat_rooms cr
  WHERE cr.type = 'direct'
    AND EXISTS (SELECT 1 FROM public.chat_participants WHERE room_id = cr.id AND user_id = v_current_user)
    AND EXISTS (SELECT 1 FROM public.chat_participants WHERE room_id = cr.id AND user_id = other_user_id)
    AND (SELECT count(*) FROM public.chat_participants WHERE room_id = cr.id) = 2;

  IF v_room_id IS NOT NULL THEN
    RETURN v_room_id;
  END IF;

  INSERT INTO public.chat_rooms (type) VALUES ('direct') RETURNING id INTO v_room_id;
  INSERT INTO public.chat_participants (room_id, user_id) VALUES (v_room_id, v_current_user);
  INSERT INTO public.chat_participants (room_id, user_id) VALUES (v_room_id, other_user_id);
  RETURN v_room_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_or_get_direct_chat(uuid) FROM public, anon, service_role;
GRANT EXECUTE ON FUNCTION public.create_or_get_direct_chat(uuid) TO authenticated;

CREATE OR REPLACE FUNCTION public.create_order_chat(p_order_id uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_room_id uuid;
  v_buyer_id uuid;
  v_seller_id uuid;
  v_caller uuid;
BEGIN
  v_caller := (SELECT auth.uid());

  SELECT o.buyer_id, COALESCE(o.seller_id, p.seller_id)
  INTO v_buyer_id, v_seller_id
  FROM public.orders o
  JOIN public.products p ON p.id = o.product_id
  WHERE o.id = p_order_id;

  IF v_buyer_id IS NULL OR v_seller_id IS NULL THEN
    RAISE EXCEPTION 'Order not found' USING ERRCODE = 'P0002';
  END IF;

  IF COALESCE((SELECT auth.role()), '') <> 'service_role' THEN
    IF v_caller IS NULL THEN
      RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
    END IF;
    IF v_caller <> v_buyer_id AND v_caller <> v_seller_id AND NOT public.has_role(v_caller, 'admin') THEN
      RAISE EXCEPTION 'Only order participants can create this chat' USING ERRCODE = '42501';
    END IF;
  END IF;

  SELECT id INTO v_room_id FROM public.chat_rooms WHERE order_id = p_order_id AND type = 'order';
  IF v_room_id IS NOT NULL THEN
    RETURN v_room_id;
  END IF;

  INSERT INTO public.chat_rooms (type, order_id) VALUES ('order', p_order_id) RETURNING id INTO v_room_id;
  INSERT INTO public.chat_participants (room_id, user_id) VALUES (v_room_id, v_buyer_id);
  INSERT INTO public.chat_participants (room_id, user_id) VALUES (v_room_id, v_seller_id);
  INSERT INTO public.private_messages (room_id, sender_id, content, content_type)
  VALUES (v_room_id, v_buyer_id, 'Buyurtma bo''yicha suhbat boshlandi', 'system');
  RETURN v_room_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.create_order_chat(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_order_chat(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "Users can create chat rooms" ON public.chat_rooms;

DROP POLICY IF EXISTS "Admins can manage commissions" ON public.commissions;
DROP POLICY IF EXISTS "Admins can manage escrow" ON public.escrow_transactions;
DROP POLICY IF EXISTS "Admins can manage subscriptions" ON public.user_subscriptions;
DROP POLICY IF EXISTS "Admins can insert balances" ON public.seller_balances;
DROP POLICY IF EXISTS "System can update balances" ON public.seller_balances;

CREATE OR REPLACE FUNCTION public.protect_profile_block_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF COALESCE((SELECT auth.role()), '') = 'service_role'
     OR public.has_role((SELECT auth.uid()), 'admin') THEN
    RETURN NEW;
  END IF;

  IF NEW.is_blocked IS DISTINCT FROM OLD.is_blocked
     OR NEW.blocked_at IS DISTINCT FROM OLD.blocked_at
     OR NEW.blocked_by IS DISTINCT FROM OLD.blocked_by
     OR NEW.block_reason IS DISTINCT FROM OLD.block_reason THEN
    RAISE EXCEPTION 'Only administrators can change account blocking' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_block_fields_trigger ON public.profiles;
CREATE TRIGGER protect_profile_block_fields_trigger
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.protect_profile_block_fields();

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users and admins can update profiles"
ON public.profiles FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = user_id OR (SELECT public.has_role((SELECT auth.uid()), 'admin')))
WITH CHECK ((SELECT auth.uid()) = user_id OR (SELECT public.has_role((SELECT auth.uid()), 'admin')));

DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
CREATE POLICY "Active users can view own orders"
ON public.orders FOR SELECT TO authenticated
USING (
  NOT COALESCE((SELECT p.is_blocked FROM public.profiles p WHERE p.user_id = (SELECT auth.uid())), false)
  AND (
    (SELECT auth.uid()) = buyer_id
    OR (SELECT auth.uid()) = seller_id
    OR (SELECT auth.uid()) IN (SELECT products.seller_id FROM public.products WHERE products.id = orders.product_id)
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'))
  )
);

DROP POLICY IF EXISTS "Buyers can create orders" ON public.orders;
CREATE POLICY "Active buyers can create orders"
ON public.orders FOR INSERT TO authenticated
WITH CHECK (
  (SELECT auth.uid()) = buyer_id
  AND NOT COALESCE((SELECT p.is_blocked FROM public.profiles p WHERE p.user_id = (SELECT auth.uid())), false)
);

DROP POLICY IF EXISTS "Sellers and admins can update orders" ON public.orders;
CREATE POLICY "Active sellers and admins can update orders"
ON public.orders FOR UPDATE TO authenticated
USING (
  NOT COALESCE((SELECT p.is_blocked FROM public.profiles p WHERE p.user_id = (SELECT auth.uid())), false)
  AND (
    (SELECT auth.uid()) IN (SELECT products.seller_id FROM public.products WHERE products.id = orders.product_id)
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'))
  )
);

DROP POLICY IF EXISTS "Users can create own payment requests" ON public.payment_requests;
CREATE POLICY "Users can create pending payment requests"
ON public.payment_requests FOR INSERT TO authenticated
WITH CHECK (
  user_id = (SELECT auth.uid())
  AND status = 'pending'
  AND admin_note IS NULL
);

DROP POLICY IF EXISTS "Users can update own reviews" ON public.reviews;
CREATE POLICY "Users can update reviews for delivered orders"
ON public.reviews FOR UPDATE TO authenticated
USING (reviewer_id = (SELECT auth.uid()))
WITH CHECK (
  reviewer_id = (SELECT auth.uid())
  AND EXISTS (
    SELECT 1 FROM public.orders o
    WHERE o.id = reviews.order_id
      AND o.buyer_id = (SELECT auth.uid())
      AND o.status = 'delivered'
  )
);