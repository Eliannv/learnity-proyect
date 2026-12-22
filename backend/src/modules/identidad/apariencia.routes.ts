import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { autenticar, autorizar } from '../../shared/auth/middlewares.js';
import { limitarPorIp } from '../../shared/http/limite-peticiones.js';
import { validarCuerpo } from '../../shared/http/validar.js';
import { extensionDeImagen, recibirArchivoFoto } from '../../shared/archivos/fotos.js';
import { AppError } from '../../shared/http/app-error.js';
import { aparienciaRepository as repo, type Autor, type FilaApariencia } from './apariencia.repository.js';

const colorSchema = z.object({ color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable() }).strict();
const tipos = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as const;

function cuerpo(fila: FilaApariencia) {
  return {
    color: fila.color,
    logo: fila.logo && fila.logo_mime ? `data:${fila.logo_mime};base64,${fila.logo.toString('base64')}` : null,
    actualizadoEn: fila.actualizado_en.toISOString(),
  };
}
const autorDe = (req: Request): Autor => ({ idUsuario: req.usuario!.idUsuario, idPersona: req.usuario!.idPersona });
const confirmar = (res: Response, fila: FilaApariencia) => res.set('Cache-Control', 'no-store').json(cuerpo(fila));

/**
 * Lectura pública: la identidad de la plataforma la ven visitantes, login y cuentas por igual.
 * `no-cache` obliga a revalidar en cada carga (ETag de Express → 304 sin cuerpo si nada cambió), así que un
 * cambio del administrador se ve al recargar sin volver a descargar el logotipo cada vez.
 */
export const aparienciaPublicaRoutes = Router();
aparienciaPublicaRoutes.get('/', async (_req, res) => {
  res.set('Cache-Control', 'no-cache').json(cuerpo(await repo.obtener()));
});

/** Escritura exclusiva del ADMIN, montada en /api/admin/apariencia. */
export const aparienciaAdminRoutes = Router();
aparienciaAdminRoutes.use(autenticar, autorizar('ADMIN'));
aparienciaAdminRoutes.put('/color', limitarPorIp('apariencia-color', 60, 15), validarCuerpo(colorSchema), async (req, res) => {
  confirmar(res, await repo.guardarColor(autorDe(req), req.body.color?.toLowerCase() ?? null));
});
aparienciaAdminRoutes.put('/logo', limitarPorIp('apariencia-logo', 20, 15), recibirArchivoFoto, async (req, res) => {
  const bytes = req.file?.buffer;
  const extension = bytes && extensionDeImagen(bytes);
  if (!bytes || !extension) throw AppError.solicitudInvalida('Selecciona una imagen JPG, PNG o WebP válida.');
  confirmar(res, await repo.guardarLogo(autorDe(req), bytes, tipos[extension]));
});
aparienciaAdminRoutes.delete('/logo', async (req, res) => {
  confirmar(res, await repo.guardarLogo(autorDe(req), null, null));
});
aparienciaAdminRoutes.delete('/', async (req, res) => {
  confirmar(res, await repo.restablecer(autorDe(req)));
});
