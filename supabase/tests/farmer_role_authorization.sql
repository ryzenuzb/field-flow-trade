-- Regression tests: denied calls must never create a role. No real account is changed.
DO $$
DECLARE
 untrusted_id uuid := gen_random_uuid();
 target_id uuid := gen_random_uuid();
 admin_id uuid;
 original_sub text := current_setting('request.jwt.claim.sub',true);
 rejected boolean := false;
BEGIN
 PERFORM set_config('request.jwt.claim.sub',untrusted_id::text,true);
 BEGIN
  PERFORM public.assign_farmer_role(untrusted_id);
 EXCEPTION WHEN insufficient_privilege THEN rejected := true;
 END;
 IF NOT rejected OR EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=untrusted_id) THEN
  RAISE EXCEPTION 'Self-assignment must be rejected';
 END IF;
 SELECT user_id INTO admin_id FROM public.user_roles WHERE role='admin' LIMIT 1;
 IF admin_id IS NOT NULL THEN
  rejected := false;
  PERFORM set_config('request.jwt.claim.sub',admin_id::text,true);
  BEGIN
   PERFORM public.assign_farmer_role(target_id);
  EXCEPTION WHEN insufficient_privilege THEN rejected := true;
  END;
  IF NOT rejected OR EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=target_id) THEN
   RAISE EXCEPTION 'Admin assignment without approved verification must be rejected';
  END IF;
 END IF;
 PERFORM set_config('request.jwt.claim.sub',coalesce(original_sub,''),true);
END; $$;
