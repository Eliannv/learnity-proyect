import { consultar, enTransaccion } from '../../shared/database/pool.js';

export interface FilaApariencia {
  color: string | null;
  logo: Buffer | null;
  logo_mime: string | null;
  actualizado_en: Date;
}

/** Quién modifica la identidad global: `idUsuario` queda en la fila y `idPersona` como autor en la auditoría (020). */
export interface Autor {
  idUsuario: number;
  idPersona: number;
}

const COLUMNAS = 'color, logo, logo_mime, actualizado_en';

/** Tabla singleton (id = 1, migración 046): toda escritura es un UPDATE de esa única fila. */
function escribir(autor: Autor, asignacion: string, valores: unknown[]): Promise<FilaApariencia> {
  return enTransaccion(async db => {
    const r = await db.query<FilaApariencia>(
      `UPDATE public.apariencia_plataforma SET ${asignacion}, actualizado_por = $1, actualizado_en = now()
       WHERE id = 1 RETURNING ${COLUMNAS}`,
      [autor.idUsuario, ...valores],
    );
    return r.rows[0]!;
  }, { actor: autor.idPersona });
}

export const aparienciaRepository = {
  async obtener(): Promise<FilaApariencia> {
    const r = await consultar<FilaApariencia>(`SELECT ${COLUMNAS} FROM public.apariencia_plataforma WHERE id = 1`);
    return r.rows[0]!;
  },
  guardarColor(autor: Autor, color: string | null) {
    return escribir(autor, 'color = $2', [color]);
  },
  guardarLogo(autor: Autor, logo: Buffer | null, mime: string | null) {
    return escribir(autor, 'logo = $2, logo_mime = $3', [logo, mime]);
  },
  restablecer(autor: Autor) {
    return escribir(autor, 'color = NULL, logo = NULL, logo_mime = NULL', []);
  },
};
