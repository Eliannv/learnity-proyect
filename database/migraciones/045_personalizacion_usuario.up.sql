SET client_encoding = 'UTF8';
BEGIN;
SET LOCAL lock_timeout = '10s';
DO $$ BEGIN
  IF (SELECT version FROM public.schema_migraciones ORDER BY orden DESC LIMIT 1) IS DISTINCT FROM '044' THEN
    RAISE EXCEPTION 'Aplica primero la migración 044.';
  END IF;
END $$;
SET LOCAL ROLE learnity_owner;

CREATE TABLE public.personalizacion_usuario (
  id_usuario integer PRIMARY KEY REFERENCES public.usuario(id_usuario) ON DELETE CASCADE,
  color varchar(7) CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
  logo bytea,
  logo_mime text,
  CONSTRAINT personalizacion_logo_valido CHECK (
    (logo IS NULL AND logo_mime IS NULL) OR
    (logo IS NOT NULL AND logo_mime IS NOT NULL AND logo_mime IN ('image/png','image/jpeg','image/webp')
     AND octet_length(logo) BETWEEN 1 AND 2097152)
  )
);
-- El identificador se fija por transacción desde el JWT verificado por la API.
ALTER TABLE public.personalizacion_usuario ENABLE ROW LEVEL SECURITY;
CREATE POLICY personalizacion_propia ON public.personalizacion_usuario TO learnity_app
  USING (id_usuario = nullif(current_setting('learnity.id_usuario', true), '')::integer)
  WITH CHECK (id_usuario = nullif(current_setting('learnity.id_usuario', true), '')::integer);
REVOKE ALL ON public.personalizacion_usuario FROM PUBLIC;
DO $$ DECLARE rol name;
BEGIN
  FOR rol IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon','authenticated') LOOP
    EXECUTE format('REVOKE ALL ON public.personalizacion_usuario FROM %I', rol);
  END LOOP;
END $$;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.personalizacion_usuario TO learnity_app;
RESET ROLE;
INSERT INTO public.schema_migraciones(version, nombre) VALUES ('045', 'personalizacion_usuario');
COMMIT;
