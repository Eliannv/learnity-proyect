import type { CursoDetalle } from '../../../../../core/cursos/gestion-cursos.model';

/** Archivo descargable de una lección: el PDF de la lección o un recurso (PDF, PPT o ZIP). */
export interface Documento {
  archivoId: number;
  nombre: string;
  tipo: string;
  tamanoBytes: number;
  modulo: string;
  leccion: string;
}

export interface Evaluacion {
  leccionId: number;
  titulo: string;
  modulo: string;
  preguntas: number;
}

export interface ResumenCurso {
  modulos: number;
  contenidos: number;
  documentos: Documento[];
  evaluaciones: Evaluacion[];
}

export interface ItemVerificacion {
  etiqueta: string;
  ok: boolean;
  detalle: string;
}

export type Pestana = 'info' | 'temario' | 'recursos';

export interface DatosPestana {
  id: Pestana;
  titulo: string;
  conteo: string;
}

const MIN_OBJETIVOS = 3;

/** El servidor puede devolver `null` en los textos de un borrador: se tratan como vacíos. */
const tieneTexto = (t: string | null | undefined): boolean => (t ?? '').trim().length > 0;

export function plural(n: number, uno: string, varios: string): string {
  return `${n} ${n === 1 ? uno : varios}`;
}

/** Datos de la vista previa con los textos y listas nulos de un borrador convertidos en vacíos. */
export function datosPrevia(c: CursoDetalle) {
  return {
    titulo: c.titulo ?? '',
    subtitulo: c.subtitulo ?? '',
    descripcion: c.descripcion ?? '',
    portadaUrl: c.portadaUrl ?? '',
    objetivos: c.objetivos ?? [],
    requisitos: c.requisitos ?? [],
  };
}

/** Las tres pestañas con su conteo real (objetivos y requisitos, módulos y contenidos, recursos y evaluaciones). */
export function pestanasDe(c: CursoDetalle, r: ResumenCurso): DatosPestana[] {
  const objetivos = (c.objetivos ?? []).length;
  const requisitos = (c.requisitos ?? []).length;
  return [
    { id: 'info', titulo: 'Información general', conteo: `${plural(objetivos, 'objetivo', 'objetivos')}, ${plural(requisitos, 'requisito', 'requisitos')}` },
    { id: 'temario', titulo: 'Módulos y lecciones', conteo: `${plural(r.modulos, 'módulo', 'módulos')}, ${plural(r.contenidos, 'contenido', 'contenidos')}` },
    { id: 'recursos', titulo: 'Recursos y evaluación', conteo: `${plural(r.documentos.length, 'recurso', 'recursos')}, ${plural(r.evaluaciones.length, 'evaluación', 'evaluaciones')}` },
  ];
}

/** Cuenta solo lo que el servidor devolvió: módulos, contenidos, archivos descargables y evaluaciones. */
export function resumirCurso(c: CursoDetalle): ResumenCurso {
  const modulos = c.modulos ?? [];
  const resumen: ResumenCurso = { modulos: modulos.length, contenidos: 0, documentos: [], evaluaciones: [] };
  for (const m of modulos) {
    for (const l of m.lecciones ?? []) {
      resumen.contenidos++;
      const origen = { modulo: m.titulo, leccion: l.titulo };
      if (l.archivo) {
        resumen.documentos.push({ ...origen, archivoId: l.archivo.id, nombre: l.archivo.nombreOriginal, tipo: l.archivo.tipo, tamanoBytes: l.archivo.tamanoBytes });
      }
      for (const r of l.recursos ?? []) {
        resumen.documentos.push({ ...origen, archivoId: r.archivoId, nombre: r.nombreOriginal, tipo: r.tipo, tamanoBytes: r.tamanoBytes });
      }
      if (l.tipo === 'EVALUACION') {
        resumen.evaluaciones.push({ leccionId: l.id, titulo: l.titulo, modulo: m.titulo, preguntas: l.preguntas });
      }
    }
  }
  return resumen;
}

/** Lista de verificación técnica calculada con los datos reales del curso y la validación del servidor. */
export function verificacionTecnica(c: CursoDetalle): ItemVerificacion[] {
  const fichaCompleta = [c.titulo, c.subtitulo, c.descripcion].every(tieneTexto);
  const objetivos = (c.objetivos ?? []).length;
  const modulos = c.modulos ?? [];
  const sinContenido = modulos.filter((m) => (m.lecciones ?? []).length === 0).length;
  const contenidoOk = modulos.length > 0 && sinContenido === 0;
  const conPortada = tieneTexto(c.portadaUrl);
  return [
    { etiqueta: 'Título, subtítulo y descripción completos', ok: fichaCompleta, detalle: fichaCompleta ? '' : 'Falta al menos uno de los tres.' },
    {
      etiqueta: 'Objetivos de aprendizaje',
      ok: objetivos >= MIN_OBJETIVOS,
      detalle: `${plural(objetivos, 'objetivo', 'objetivos')} (mínimo ${MIN_OBJETIVOS}).`,
    },
    { etiqueta: 'Portada del curso cargada', ok: conPortada, detalle: conPortada ? '' : 'El curso no tiene portada.' },
    {
      etiqueta: 'Módulos y lecciones con contenido',
      ok: contenidoOk,
      detalle: modulos.length === 0 ? 'No tiene módulos.' : sinContenido ? `${plural(sinContenido, 'módulo sin lecciones', 'módulos sin lecciones')}.` : '',
    },
    {
      etiqueta: 'Validación del servidor',
      ok: c.validacion?.completo ?? false,
      detalle: c.validacion?.completo ? 'El curso cumple la validación de contenido.' : 'Hay problemas por corregir (abajo).',
    },
  ];
}
