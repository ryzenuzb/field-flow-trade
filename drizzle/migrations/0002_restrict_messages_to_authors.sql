DROP POLICY IF EXISTS "Anyone can view messages" ON public.messages;

CREATE POLICY "Users can view their own messages"
ON public.messages
FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = sender_id);

DO $$
DECLARE
  user_ids uuid[];
  sender_a uuid;
  sender_b uuid;
  message_a CONSTANT uuid := 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1';
  message_b CONSTANT uuid := 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2';
  visible_count integer;
BEGIN
  SELECT array_agg(id ORDER BY created_at)
  INTO user_ids
  FROM (
    SELECT id, created_at
    FROM auth.users
    ORDER BY created_at
    LIMIT 2
  ) existing_users;

  IF array_length(user_ids, 1) < 2 THEN
    RAISE EXCEPTION 'Message privacy regression test requires at least two existing users';
  END IF;

  sender_a := user_ids[1];
  sender_b := user_ids[2];

  INSERT INTO public.messages (id, sender_id, content)
  VALUES
    (message_a, sender_a, 'RLS author visibility test A'),
    (message_b, sender_b, 'RLS author visibility test B');

  SET LOCAL ROLE authenticated;

  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object('sub', sender_a)::text,
    true
  );
  SELECT count(*) INTO visible_count
  FROM public.messages
  WHERE id IN (message_a, message_b);
  IF visible_count <> 1 THEN
    RAISE EXCEPTION 'Message privacy regression: first author expected only their test message, got %', visible_count;
  END IF;

  PERFORM set_config(
    'request.jwt.claims',
    jsonb_build_object('sub', sender_b)::text,
    true
  );
  SELECT count(*) INTO visible_count
  FROM public.messages
  WHERE id IN (message_a, message_b);
  IF visible_count <> 1 THEN
    RAISE EXCEPTION 'Message privacy regression: second author expected only their test message, got %', visible_count;
  END IF;

  RESET ROLE;

  DELETE FROM public.messages WHERE id IN (message_a, message_b);
END;
$$;