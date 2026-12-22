import { registrarEvento } from '../log/registro.js';
import { enviarCorreo, type Correo } from './correo.js';

// Única fuente visual de los correos de MOOC - MMO (ADR-001). Compatible con Gmail, Outlook, Apple Mail y móviles:
// tablas role="presentation", estilos en línea, sin CSS externo ni SVG. Nunca incluyen contraseñas, tokens de sesión
// ni datos de terceros.

const PALETA = {
  suelo: '#F4F0F7', // violet-050
  superficie: '#FFFFFF',
  borde: '#E4DEEA', // violet-025
  cabecera: '#250935', // plum-900
  cabeceraSubtitulo: '#D5B8DC', // violet-200
  acento: '#55307E', // violet-700
  acentoSecundario: '#80498F', // violet-600
  marigold: '#ED932C', // marigold-500: solo filete decorativo. Si lleva texto encima, SIEMPRE plum-900, nunca blanco
  tinta: '#250935', // plum-900
  tintaSuave: '#5E5566',
  alerta: '#B3261E', // red-700
  alertaFondo: '#FCEAE9',
} as const;

const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const MARCA = 'MOOC - MMO';
const INSTITUCION = 'Movimiento de Mujeres de El Oro';

export const escapar = (texto: string) =>
  texto.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Marco común de todos los correos. `preheader` es el resumen que la bandeja de entrada muestra junto al asunto. */
export function marco(titulo: string, cuerpo: string, preheader?: string): string {
  const resumen = preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${PALETA.suelo}">${escapar(preheader)}</div>\n`
    : '';
  return `<!doctype html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="color-scheme" content="light"><title>${escapar(titulo)}</title></head>
<body style="margin:0;padding:0;background:${PALETA.suelo};font-family:${SANS};color:${PALETA.tinta}">
${resumen}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PALETA.suelo}"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PALETA.superficie}" style="max-width:560px;background:${PALETA.superficie};border:1px solid ${PALETA.borde};border-radius:12px;overflow:hidden">
<tr><td bgcolor="${PALETA.cabecera}" style="padding:24px 32px;background:${PALETA.cabecera};border-bottom:3px solid ${PALETA.marigold}">
<p style="margin:0;font-family:${SERIF};font-size:20px;letter-spacing:0.02em;color:${PALETA.superficie}">${MARCA}</p>
<p style="margin:4px 0 0;font-family:${SANS};font-size:12px;color:${PALETA.cabeceraSubtitulo}">${INSTITUCION} · Formación en línea</p>
</td></tr>
<tr><td style="padding:32px;font-family:${SANS};font-size:15px;line-height:1.6;color:${PALETA.tinta}">
<h1 style="margin:0 0 16px;font-family:${SERIF};font-size:22px;line-height:1.25;font-weight:bold;color:${PALETA.tinta}">${escapar(titulo)}</h1>
${cuerpo}
</td></tr>
<tr><td bgcolor="${PALETA.suelo}" style="padding:20px 32px;background:${PALETA.suelo};border-top:1px solid ${PALETA.borde};font-family:${SANS};font-size:12px;line-height:1.5;color:${PALETA.tintaSuave}">
<p style="margin:0 0 4px"><strong>${MARCA}</strong> · ${INSTITUCION}</p>
<p style="margin:0 0 8px">Machala, El Oro, Ecuador · Plataforma gratuita de formación en línea</p>
<p style="margin:0">Mensaje automático del sistema. Nunca compartas enlaces personales de acceso o recuperación con terceros.</p>
</td></tr></table></td></tr></table></body></html>`;
}

export const parrafo = (html: string) => `<p style="margin:0 0 16px;line-height:1.6">${html}</p>`;

/** Botón primario. Va en una celda con color de fondo: Outlook de escritorio no respeta el relleno de un enlace suelto. */
export const boton = (texto: string, enlace: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px"><tr><td bgcolor="${PALETA.acento}" style="background:${PALETA.acento};border-radius:8px"><a href="${escapar(enlace)}" style="display:inline-block;padding:13px 24px;font-family:${SANS};font-size:15px;font-weight:600;line-height:1.2;color:${PALETA.superficie};text-decoration:none;border-radius:8px">${escapar(texto)}</a></td></tr></table>`;

/** Motivo u observación de quien revisó. `alerta` para decisiones que bloquean algo; `neutro` para el resto. */
export const cita = (texto: string, tono: 'neutro' | 'alerta' = 'neutro') => {
  const [fondo, filete] = tono === 'alerta' ? [PALETA.alertaFondo, PALETA.alerta] : [PALETA.suelo, PALETA.acentoSecundario];
  return `<blockquote style="margin:0 0 20px;padding:12px 16px;background:${fondo};border-left:4px solid ${filete};line-height:1.6;white-space:pre-line">${escapar(texto)}</blockquote>`;
};

export const nota = (html: string) =>
  `<p style="margin:0 0 12px;font-size:13px;line-height:1.55;color:${PALETA.tintaSuave}">${html}</p>`;

/** Enlace visible bajo el botón: para clientes corporativos que lo bloquean o no lo pintan. */
export const enlaceRespaldo = (enlace: string) =>
  nota(
    `Si el botón no funciona, copia y pega este enlace en tu navegador:<br><a href="${escapar(enlace)}" style="color:${PALETA.acento};word-break:break-all">${escapar(enlace)}</a>`,
  );

/** Versión de texto plano: las líneas del mensaje y la firma institucional. */
export const textoPlano = (lineas: string[]) => [...lineas, '', '—', `${MARCA} · ${INSTITUCION}`].join('\n');

const pendientes = new Set<Promise<void>>();

/**
 * Envía un aviso después de confirmar la operación, sin hacer esperar a quien la pidió.
 * Un fallo del transporte no deshace nada: queda en el registro como `correo_<nombre>_fallo`.
 */
export function notificar(nombre: string, correo: Correo): void {
  const tarea = enviarCorreo(correo)
    .catch((error: unknown) => registrarEvento(`correo_${nombre}_fallo`, { motivo: (error as Error).message }, 'error'))
    .finally(() => pendientes.delete(tarea));
  pendientes.add(tarea);
}

/** Para las pruebas y el cierre ordenado: espera a que salgan los avisos en curso. */
export async function esperarNotificaciones(): Promise<void> {
  await Promise.all([...pendientes]);
}
