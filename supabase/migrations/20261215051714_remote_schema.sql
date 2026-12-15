SET local check_function_bodies = off;

CREATE TABLE "public"."contacts" (
  "id"          uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "first_name"  text                     NOT NULL,
  "last_name"   text                     NOT NULL,
  "middle_name" text,
  "street"      text,
  "city"        text,
  "state"       text,
  "zip_code"    text,
  "created_at"  timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "contacts_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."contacts"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."emails" (
  "id"         uuid NOT NULL DEFAULT gen_random_uuid(),
  "contact_id" uuid NOT NULL,
  "email"      text NOT NULL,
  CONSTRAINT "emails_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."emails"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."phone_numbers" (
  "id"           uuid NOT NULL DEFAULT gen_random_uuid(),
  "contact_id"   uuid NOT NULL,
  "phone_number" text NOT NULL,
  "type"         text NOT NULL,
  CONSTRAINT "phone_numbers_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."phone_numbers"
  ENABLE ROW LEVEL SECURITY;

CREATE TABLE "public"."residents" (
  "id"              uuid                     NOT NULL DEFAULT gen_random_uuid(),
  "first_name"      text                     NOT NULL,
  "last_name"       text                     NOT NULL,
  "middle_name"     text,
  "middle_initial"  text,
  "care_start_date" date,
  "care_end_date"   date,
  "memo"            text,
  "contact_id"      uuid                     NOT NULL,
  "created_at"      timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "residents_pkey" PRIMARY KEY (id)
);

ALTER TABLE "public"."residents"
  ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.rls_auto_enable()
  RETURNS event_trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path TO 'pg_catalog'
  AS $function$
DECLARE
  cmd record;
  tbl name;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        SELECT c.relname INTO tbl FROM pg_catalog.pg_class c WHERE c.oid = cmd.objid;
        EXECUTE format('alter table if exists %I.%I enable row level security', cmd.schema_name, tbl);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$function$;

ALTER TABLE "public"."emails"
  ADD CONSTRAINT "emails_contact_id_fkey" FOREIGN KEY (contact_id) REFERENCES public.contacts(id);

ALTER TABLE "public"."phone_numbers"
  ADD CONSTRAINT "phone_numbers_contact_id_fkey" FOREIGN KEY (contact_id) REFERENCES public.contacts(id);

ALTER TABLE "public"."residents"
  ADD CONSTRAINT "residents_contact_id_fkey" FOREIGN KEY (contact_id) REFERENCES public.contacts(id);

CREATE INDEX emails_contact_id_idx ON public.emails USING btree (contact_id);

CREATE INDEX phone_numbers_contact_id_idx ON public.phone_numbers USING btree (contact_id);

CREATE INDEX residents_contact_id_idx ON public.residents USING btree (contact_id);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."contacts"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (true);

CREATE POLICY "Enable read access for authenticated users" ON "public"."contacts"
  FOR SELECT
  TO "authenticated"
  USING (true);

CREATE POLICY "Enable delete for authenticated users" ON "public"."emails"
  FOR DELETE
  TO "authenticated"
  USING (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."emails"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (true);

CREATE POLICY "Enable read access for authenticated users" ON "public"."emails"
  FOR SELECT
  TO "authenticated"
  USING (true);

CREATE POLICY "Enable delete for authenticated users" ON "public"."phone_numbers"
  FOR DELETE
  TO "authenticated"
  USING (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."phone_numbers"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (true);

CREATE POLICY "Enable read access for authenticated users" ON "public"."phone_numbers"
  FOR SELECT
  TO "authenticated"
  USING (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."residents"
  FOR INSERT
  TO "authenticated"
  WITH CHECK (true);

CREATE POLICY "Enable read access for authenticated users" ON "public"."residents"
  FOR SELECT
  TO "authenticated"
  USING (true);

CREATE EVENT TRIGGER "ensure_rls"
  ON ddl_command_end
  WHEN TAG IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
  EXECUTE FUNCTION "public"."rls_auto_enable"();

GRANT EXECUTE ON FUNCTION "public"."rls_auto_enable"() TO PUBLIC, "anon", "authenticated";

REVOKE ALL ON FUNCTION "public"."rls_auto_enable"() FROM "postgres";

GRANT EXECUTE ON FUNCTION "public"."rls_auto_enable"() TO "postgres";

GRANT EXECUTE ON FUNCTION "public"."rls_auto_enable"() TO "service_role";

REVOKE ALL ON TABLE "public"."contacts" FROM "anon";

GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE "public"."contacts" TO "anon";

REVOKE ALL ON TABLE "public"."contacts" FROM "authenticated";

GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE "public"."contacts" TO "authenticated";

REVOKE ALL ON TABLE "public"."contacts" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."contacts" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."contacts" TO "service_role";

REVOKE ALL ON TABLE "public"."emails" FROM "anon";

GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE "public"."emails" TO "anon";

REVOKE ALL ON TABLE "public"."emails" FROM "authenticated";

GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE "public"."emails" TO "authenticated";

REVOKE ALL ON TABLE "public"."emails" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."emails" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."emails" TO "service_role";

REVOKE ALL ON TABLE "public"."phone_numbers" FROM "anon";

GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE "public"."phone_numbers" TO "anon";

REVOKE ALL ON TABLE "public"."phone_numbers" FROM "authenticated";

GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE "public"."phone_numbers" TO "authenticated";

REVOKE ALL ON TABLE "public"."phone_numbers" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."phone_numbers" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."phone_numbers" TO "service_role";

REVOKE ALL ON TABLE "public"."residents" FROM "anon";

GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE "public"."residents" TO "anon";

REVOKE ALL ON TABLE "public"."residents" FROM "authenticated";

GRANT DELETE, INSERT, SELECT, UPDATE ON TABLE "public"."residents" TO "authenticated";

REVOKE ALL ON TABLE "public"."residents" FROM "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."residents" TO "postgres";

GRANT DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE ON TABLE "public"."residents" TO "service_role";

