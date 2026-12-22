// Contrato de la apariencia global de la plataforma (migración 046). Mantener en paridad con identidad/apariencia.routes.ts.
import { error, errorInterno, erroresCuerpoJson, json, ref, seguridad } from './openapi-comun.js';

const comunes = {
  401: error('Sin sesión, token inválido o sesión revocada'),
  403: error('Sin rol ADMIN u origen no permitido'),
};

export const esquemasApariencia = {
  AparienciaPlataforma: {
    type: 'object', required: ['color', 'logo', 'actualizadoEn'],
    properties: {
      color: { type: 'string', nullable: true, pattern: '^#[0-9a-fA-F]{6}$', example: '#55307e', description: 'null: color oficial MOOC - MMO.' },
      logo: { type: 'string', nullable: true, description: 'Logotipo institucional como data URI (PNG, JPG o WebP, máx. 2 MiB); null: logotipo oficial.' },
      actualizadoEn: { type: 'string', format: 'date-time' },
    },
  },
};

const tag = 'Apariencia de la plataforma';
const resultado = json(ref('AparienciaPlataforma'));

export const rutasApariencia = {
  '/plataforma/apariencia': {
    get: {
      tags: [tag], summary: 'Identidad visual vigente (pública, sin sesión)',
      description: 'La consumen visitantes, login y todas las cuentas. `Cache-Control: no-cache`: se revalida en cada carga (ETag).',
      responses: { 200: resultado, 500: errorInterno },
    },
  },
  '/admin/apariencia': {
    delete: {
      tags: [tag], summary: 'Restablecer la identidad original MOOC - MMO (color y logotipo)', security: seguridad,
      responses: { 200: resultado, ...comunes, 500: errorInterno },
    },
  },
  '/admin/apariencia/color': {
    put: {
      tags: [tag], summary: 'Fijar el color atmosférico global (null restaura el original)', security: seguridad,
      requestBody: { required: true, content: { 'application/json': { schema: {
        type: 'object', required: ['color'], additionalProperties: false,
        properties: { color: { type: 'string', nullable: true, pattern: '^#[0-9a-fA-F]{6}$' } },
      } } } },
      responses: { 200: resultado, ...erroresCuerpoJson('Color inválido'), ...comunes, 429: error('Demasiadas peticiones desde esta IP'), 500: errorInterno },
    },
  },
  '/admin/apariencia/logo': {
    put: {
      tags: [tag], summary: 'Subir el logotipo institucional (PNG, JPG o WebP, máximo 2 MiB)', security: seguridad,
      requestBody: { required: true, content: { 'multipart/form-data': { schema: {
        type: 'object', required: ['foto'], additionalProperties: false,
        properties: { foto: { type: 'string', format: 'binary' } },
      } } } },
      responses: {
        200: resultado, 400: error('Imagen inválida'), ...comunes, 413: error('Archivo demasiado grande'),
        415: error('Tipo de contenido inválido'), 429: error('Demasiadas peticiones desde esta IP'), 500: errorInterno,
      },
    },
    delete: {
      tags: [tag], summary: 'Restaurar el logotipo oficial', security: seguridad,
      responses: { 200: resultado, ...comunes, 500: errorInterno },
    },
  },
};
