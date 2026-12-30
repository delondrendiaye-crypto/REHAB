-- ENV 360 REHAB: execute in YOUR private Supabase project's SQL editor.
-- RLS restricts all records to their authenticated owner. No public reports or passwords.
BEGIN;
CREATE TABLE IF NOT EXISTS public.env_rehab_records_v1 (
 owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 record_key text NOT NULL CHECK (length(record_key) <= 160),
 revision bigint NOT NULL CHECK(revision > 0),
 payload jsonb,
 updated_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY(owner_id,record_key)
);
ALTER TABLE public.env_rehab_records_v1 ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.env_rehab_records_v1 FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE ON TABLE public.env_rehab_records_v1 TO authenticated;
DROP POLICY IF EXISTS env_read_own ON public.env_rehab_records_v1;
CREATE POLICY env_read_own ON public.env_rehab_records_v1 FOR SELECT TO authenticated USING ((SELECT auth.uid())=owner_id);
DROP POLICY IF EXISTS env_insert_own ON public.env_rehab_records_v1;
CREATE POLICY env_insert_own ON public.env_rehab_records_v1 FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid())=owner_id);
DROP POLICY IF EXISTS env_update_own ON public.env_rehab_records_v1;
CREATE POLICY env_update_own ON public.env_rehab_records_v1 FOR UPDATE TO authenticated USING ((SELECT auth.uid())=owner_id) WITH CHECK ((SELECT auth.uid())=owner_id);
CREATE OR REPLACE FUNCTION public.env_rehab_sync_read_v1() RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$
 SELECT jsonb_build_object('rows',COALESCE(jsonb_agg(jsonb_build_object('key',record_key,'rev',revision,'value',payload,'updatedAt',updated_at) ORDER BY record_key),'[]'::jsonb)) FROM public.env_rehab_records_v1 WHERE owner_id=(SELECT auth.uid());
$$;
CREATE OR REPLACE FUNCTION public.env_rehab_sync_write_v1(p_ops jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE op jsonb; k text; r bigint; v jsonb; n integer; res jsonb:='[]'::jsonb; uid uuid:=auth.uid(); tm timestamptz:=now();
BEGIN
 IF uid IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
 IF jsonb_typeof(p_ops) <> 'array' OR jsonb_array_length(p_ops)>40 OR octet_length(p_ops::text)>1000000 THEN RAISE EXCEPTION 'Invalid operations'; END IF;
 FOR op IN SELECT value FROM jsonb_array_elements(p_ops) LOOP
  k:=op->>'key';r:=(op->>'rev')::bigint;v:=NULLIF(op->'value','null'::jsonb);
  IF k IS NULL OR r IS NULL OR r<0 OR NOT(k ~ '^report:[0-9]{4}-[0-9]{2}-[0-9]{2}:(rehabilitation|monitoring|conformity)$' OR k ~ '^action:[a-zA-Z0-9_.:-]{1,130}$') OR (v IS NOT NULL AND (jsonb_typeof(v)<>'object' OR octet_length(v::text)>150000)) THEN RAISE EXCEPTION 'Invalid record'; END IF;
  IF r=0 THEN INSERT INTO public.env_rehab_records_v1(owner_id,record_key,revision,payload,updated_at) VALUES(uid,k,1,v,tm) ON CONFLICT DO NOTHING;
  ELSE UPDATE public.env_rehab_records_v1 SET revision=revision+1,payload=v,updated_at=tm WHERE owner_id=uid AND record_key=k AND revision=r; END IF;
  GET DIAGNOSTICS n=ROW_COUNT;
  res:=res||jsonb_build_array(jsonb_build_object('key',k,'applied',n=1,'rev',r+1,'updatedAt',tm));
 END LOOP;
 RETURN jsonb_build_object('results',res);
END;
$$;
REVOKE ALL ON FUNCTION public.env_rehab_sync_read_v1() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.env_rehab_sync_write_v1(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.env_rehab_sync_read_v1() TO authenticated;
GRANT EXECUTE ON FUNCTION public.env_rehab_sync_write_v1(jsonb) TO authenticated;
COMMIT;
