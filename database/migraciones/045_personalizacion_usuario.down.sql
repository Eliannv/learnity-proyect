BEGIN;
SET LOCAL lock_timeout = '10s';
DO $$ BEGIN
  IF (SELECT version FROM public.schema_migraciones ORDER BY orden DESC LIMIT 1) IS DISTINCT FROM '045' THEN
    RAISE EXCEPTION 'Solo se puede revertir la última migración aplicada.';
  END IF;
END $$;
SET LOCAL ROLE learnity_owner;
-- Revertir elimina las preferencias de apariencia guardadas. Realizar respaldo antes.
DROP TABLE public.personalizacion_usuario;
RESET ROLE;
DELETE FROM public.schema_migraciones WHERE version = '045';
COMMIT;
