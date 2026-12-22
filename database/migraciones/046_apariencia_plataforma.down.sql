BEGIN;
SET LOCAL lock_timeout = '10s';
DO $$ BEGIN
  IF (SELECT version FROM public.schema_migraciones ORDER BY orden DESC LIMIT 1) IS DISTINCT FROM '046' THEN
    RAISE EXCEPTION 'Solo se puede revertir la última migración aplicada.';
  END IF;
END $$;
SET LOCAL ROLE learnity_owner;
-- Revertir elimina el color y el logotipo globales guardados. Realizar respaldo antes.
-- personalizacion_usuario (045) sigue intacta.
DROP TABLE public.apariencia_plataforma;
RESET ROLE;
DELETE FROM public.schema_migraciones WHERE version = '046';
COMMIT;
