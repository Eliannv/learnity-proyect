-- 046 · Apariencia global de la plataforma (up)
-- Sustituye la personalización por estudiante (045) por una identidad única que solo el ADMIN modifica:
-- una fila singleton con el color atmosférico y el logotipo institucional. La 045 NO se elimina aquí:
-- queda intacta (sin uso desde la aplicación) para que el rollback no pierda datos.
-- Ejecutar con postgres.
SET client_encoding = 'UTF8';
BEGIN;
SET LOCAL lock_timeout = '10s';
DO $$ BEGIN
  IF (SELECT version FROM public.schema_migraciones ORDER BY orden DESC LIMIT 1) IS DISTINCT FROM '045' THEN
    RAISE EXCEPTION 'Aplica primero la migración 045.';
  END IF;
END $$;
SET LOCAL ROLE learnity_owner;

CREATE TABLE public.apariencia_plataforma (
  id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  color varchar(7) CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
  logo bytea,
  logo_mime text,
  actualizado_por integer REFERENCES public.usuario(id_usuario) ON DELETE SET NULL,
  actualizado_en timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT apariencia_plataforma_logo_valido CHECK (
    (logo IS NULL AND logo_mime IS NULL) OR
    (logo IS NOT NULL AND logo_mime IS NOT NULL AND logo_mime IN ('image/png','image/jpeg','image/webp')
     AND octet_length(logo) BETWEEN 1 AND 2097152)
  )
);
-- Un solo registro: sin color ni logotipo, la plataforma usa la identidad oficial MOOC - MMO.
INSERT INTO public.apariencia_plataforma (id) VALUES (1) ON CONFLICT DO NOTHING;

-- Cada cambio queda en la auditoría (020). Los bytes del logotipo no se copian: solo consta que la columna cambió.
CREATE TRIGGER auditoria AFTER INSERT OR UPDATE OR DELETE ON public.apariencia_plataforma
  FOR EACH ROW EXECUTE FUNCTION public.auditoria_registrar('logo');

REVOKE ALL ON public.apariencia_plataforma FROM PUBLIC;
DO $$ DECLARE rol name;
BEGIN
  FOR rol IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon','authenticated') LOOP
    EXECUTE format('REVOKE ALL ON public.apariencia_plataforma FROM %I', rol);
  END LOOP;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'learnity_lectura') THEN
    GRANT SELECT ON public.apariencia_plataforma TO learnity_lectura;
  END IF;
END $$;
GRANT SELECT, INSERT, UPDATE ON public.apariencia_plataforma TO learnity_app;
RESET ROLE;
INSERT INTO public.schema_migraciones(version, nombre) VALUES ('046', 'apariencia_plataforma');
COMMIT;
