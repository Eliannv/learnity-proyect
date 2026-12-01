import { enTransaccion, type Ejecutor } from '../../shared/database/pool.js';

interface FilaPersonalizacion {
  color: string | null;
  logo: Buffer | null;
  logo_mime: string | null;
}

async function propia<T>(idUsuario: number, operacion: (db: Ejecutor) => Promise<T>): Promise<T> {
  return enTransaccion(async db => {
    await db.query("SELECT set_config('learnity.id_usuario', $1, true)", [String(idUsuario)]);
    return operacion(db);
  });
}

export const personalizacionRepository = {
  obtener(idUsuario: number) {
    return propia(idUsuario, async db => {
      const r = await db.query<FilaPersonalizacion>(
        'SELECT color, logo, logo_mime FROM public.personalizacion_usuario WHERE id_usuario = $1', [idUsuario],
      );
      return r.rows[0] ?? { color: null, logo: null, logo_mime: null };
    });
  },
  guardarColor(idUsuario: number, color: string | null) {
    return propia(idUsuario, async db => {
      const r = await db.query<FilaPersonalizacion>(`
        INSERT INTO public.personalizacion_usuario (id_usuario, color) VALUES ($1, $2)
        ON CONFLICT (id_usuario) DO UPDATE SET color = EXCLUDED.color
        RETURNING color, logo, logo_mime`, [idUsuario, color]);
      return r.rows[0];
    });
  },
  guardarLogo(idUsuario: number, logo: Buffer | null, mime: string | null) {
    return propia(idUsuario, async db => {
      const r = await db.query<FilaPersonalizacion>(`
        INSERT INTO public.personalizacion_usuario (id_usuario, logo, logo_mime) VALUES ($1, $2, $3)
        ON CONFLICT (id_usuario) DO UPDATE SET logo = EXCLUDED.logo, logo_mime = EXCLUDED.logo_mime
        RETURNING color, logo, logo_mime`, [idUsuario, logo, mime]);
      return r.rows[0];
    });
  },
  restablecer(idUsuario: number) {
    return propia(idUsuario, async db => {
      await db.query('DELETE FROM public.personalizacion_usuario WHERE id_usuario = $1', [idUsuario]);
      return { color: null, logo: null, logo_mime: null };
    });
  },
};
