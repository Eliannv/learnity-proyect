import { Router, type Response } from 'express';
import { z } from 'zod';
import { autenticar } from '../../shared/auth/middlewares.js';
import { limitarPorIp } from '../../shared/http/limite-peticiones.js';
import { validarCuerpo } from '../../shared/http/validar.js';
import { extensionDeImagen, recibirArchivoFoto } from '../../shared/archivos/fotos.js';
import { AppError } from '../../shared/http/app-error.js';
import { personalizacionRepository as repo } from './personalizacion.repository.js';

const colorSchema = z.object({ color: z.string().regex(/^#[0-9a-fA-F]{6}$/).nullable() }).strict();
const tipos = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as const;
function responder(res: Response, fila: { color: string | null; logo: Buffer | null; logo_mime: string | null }) {
  // No se crea una URL pública para el logo. Solo la cuenta autenticada recibe los bytes.
  res.set('Cache-Control', 'private, no-store').json({
    color: fila.color,
    logo: fila.logo && fila.logo_mime ? `data:${fila.logo_mime};base64,${fila.logo.toString('base64')}` : null,
  });
}

export const personalizacionRoutes = Router();
personalizacionRoutes.use(autenticar);
personalizacionRoutes.get('/', async (req, res) => {
  responder(res, await repo.obtener(req.usuario!.idUsuario));
});
personalizacionRoutes.put('/color', limitarPorIp('personalizacion-color', 60, 15), validarCuerpo(colorSchema), async (req, res) => {
  responder(res, await repo.guardarColor(req.usuario!.idUsuario, req.body.color?.toLowerCase() ?? null));
});
personalizacionRoutes.put('/logo', limitarPorIp('personalizacion-logo', 20, 15), recibirArchivoFoto, async (req, res) => {
  const bytes = req.file?.buffer;
  const extension = bytes && extensionDeImagen(bytes);
  if (!bytes || !extension) throw AppError.solicitudInvalida('Selecciona una imagen JPG, PNG o WebP válida.');
  responder(res, await repo.guardarLogo(req.usuario!.idUsuario, bytes, tipos[extension]));
});
personalizacionRoutes.delete('/logo', async (req, res) => {
  responder(res, await repo.guardarLogo(req.usuario!.idUsuario, null, null));
});
personalizacionRoutes.delete('/', async (req, res) => {
  responder(res, await repo.restablecer(req.usuario!.idUsuario));
});
