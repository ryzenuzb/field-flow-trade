CREATE OR REPLACE FUNCTION public.assign_farmer_role(user_id_param uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF auth.uid() IS NULL OR NOT (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'sub_admin')) THEN
  RAISE EXCEPTION 'Faqat administrator fermer vakolatini bera oladi' USING ERRCODE='42501';
 END IF;
 IF NOT EXISTS (SELECT 1 FROM public.seller_verifications WHERE user_id=user_id_param AND status='approved') THEN
  RAISE EXCEPTION 'Avval fermer arizasi tasdiqlanishi kerak' USING ERRCODE='42501';
 END IF;
 INSERT INTO public.user_roles(user_id,role) VALUES(user_id_param,'farmer') ON CONFLICT(user_id,role) DO NOTHING;
END; $$;
REVOKE EXECUTE ON FUNCTION public.assign_farmer_role(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.assign_farmer_role(uuid) TO authenticated,service_role;
DROP POLICY "Users can create own verification" ON public.seller_verifications;
CREATE POLICY "Users can create own verification" ON public.seller_verifications FOR INSERT TO authenticated WITH CHECK (user_id=(select auth.uid()) AND status='pending' AND verified_at IS NULL AND verified_by IS NULL);
CREATE POLICY "Owners upload verification documents" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='verification-documents' AND (storage.foldername(name))[1]=(select auth.uid())::text);
CREATE POLICY "Owners and reviewers read verification documents" ON storage.objects FOR SELECT TO authenticated USING (bucket_id='verification-documents' AND ((storage.foldername(name))[1]=(select auth.uid())::text OR (select public.has_role((select auth.uid()),'admin')) OR (select public.has_role((select auth.uid()),'sub_admin'))));