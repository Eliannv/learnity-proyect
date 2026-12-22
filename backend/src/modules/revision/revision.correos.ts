import type { Correo } from '../../shared/correo/correo.js';
import { boton, cita, enlaceRespaldo, escapar, marco, nota, parrafo, textoPlano } from '../../shared/correo/plantilla.js';

// Plantillas del módulo Revisión: el docente conoce la decisión sobre su curso.

export function correoCursoAprobado(datos: { para: string; nombres: string; titulo: string; enlace: string }): Correo {
  const { para, nombres, titulo, enlace } = datos;
  return {
    para,
    asunto: `Tu curso «${titulo}» ya está publicado`,
    texto: textoPlano([
      `Hola, ${nombres}:`,
      '',
      `Aprobamos tu curso «${titulo}» y ya aparece en el catálogo de MOOC - MMO.`,
      'Míralo como lo verán tus estudiantes:',
      enlace,
      '',
      'Puedes seguir ampliándolo desde tu panel sin volver a revisión.',
    ]),
    html: marco(
      'Tu curso ya está publicado',
      parrafo(`Hola, ${escapar(nombres)}:`) +
        parrafo(`Aprobamos <strong>${escapar(titulo)}</strong> y ya aparece en el catálogo de MOOC - MMO. ¡Gracias por compartir lo que sabes!`) +
        boton('Ver el curso publicado', enlace) +
        enlaceRespaldo(enlace) +
        nota('Puedes seguir ampliándolo desde tu panel sin volver a revisión.'),
      `«${titulo}» ya está en el catálogo de MOOC - MMO.`,
    ),
  };
}

export function correoCursoRechazado(datos: {
  para: string; nombres: string; titulo: string; motivo: string; enlace: string;
}): Correo {
  const { para, nombres, titulo, motivo, enlace } = datos;
  return {
    para,
    asunto: `Tu curso «${titulo}» necesita cambios`,
    texto: textoPlano([
      `Hola, ${nombres}:`,
      '',
      `Revisamos tu curso «${titulo}» y necesita algunos cambios antes de publicarse:`,
      '',
      motivo,
      '',
      'Corrígelo y vuelve a enviarlo a revisión:',
      enlace,
    ]),
    html: marco(
      'Tu curso necesita cambios',
      parrafo(`Hola, ${escapar(nombres)}:`) +
        parrafo(`Revisamos <strong>${escapar(titulo)}</strong> y necesita algunos cambios antes de publicarse:`) +
        cita(motivo, 'alerta') +
        boton('Corregir el curso', enlace) +
        enlaceRespaldo(enlace) +
        nota('Cuando lo corrijas, vuelve a enviarlo a revisión desde el mismo editor.'),
      `Revisamos «${titulo}»: hay cambios por hacer antes de publicarlo.`,
    ),
  };
}

/** Un administrador suspendió el curso publicado: sale del catálogo y sus estudiantes no pueden abrirlo. */
export function correoCursoSuspendido(datos: {
  para: string; nombres: string; titulo: string; motivo: string; enlace: string;
}): Correo {
  const { para, nombres, titulo, motivo, enlace } = datos;
  return {
    para,
    asunto: `Suspendimos tu curso «${titulo}»`,
    texto: textoPlano([
      `Hola, ${nombres}:`,
      '',
      `Suspendimos tu curso «${titulo}». Este es el motivo:`,
      '',
      motivo,
      '',
      'Mientras esté suspendido no aparece en el catálogo y tus estudiantes no pueden abrirlo, aunque conservan su progreso.',
      'Tampoco puedes editarlo. Si quieres aclarar algo, responde a este correo.',
      '',
      'Tus cursos:',
      enlace,
    ]),
    html: marco(
      'Suspendimos tu curso',
      parrafo(`Hola, ${escapar(nombres)}:`) +
        parrafo(`Suspendimos <strong>${escapar(titulo)}</strong>. Este es el motivo:`) +
        cita(motivo, 'alerta') +
        parrafo(
          'Mientras esté suspendido no aparece en el catálogo y tus estudiantes no pueden abrirlo, aunque conservan su progreso. ' +
            'Tampoco puedes editarlo. Si quieres aclarar algo, responde a este correo.',
        ) +
        boton('Ver mis cursos', enlace) +
        enlaceRespaldo(enlace),
      `«${titulo}» salió del catálogo mientras dure la suspensión.`,
    ),
  };
}

/** El curso suspendido vuelve a estar publicado. */
export function correoCursoReactivado(datos: { para: string; nombres: string; titulo: string; enlace: string }): Correo {
  const { para, nombres, titulo, enlace } = datos;
  return {
    para,
    asunto: `Tu curso «${titulo}» vuelve a estar publicado`,
    texto: textoPlano([
      `Hola, ${nombres}:`,
      '',
      `Reactivamos tu curso «${titulo}». Vuelve a aparecer en el catálogo de MOOC - MMO y tus estudiantes pueden continuar donde lo dejaron.`,
      'Míralo aquí:',
      enlace,
    ]),
    html: marco(
      'Tu curso vuelve a estar publicado',
      parrafo(`Hola, ${escapar(nombres)}:`) +
        parrafo(
          `Reactivamos <strong>${escapar(titulo)}</strong>. Vuelve al catálogo de MOOC - MMO y tus estudiantes pueden continuar donde lo dejaron.`,
        ) +
        boton('Ver el curso', enlace) +
        enlaceRespaldo(enlace),
      `«${titulo}» vuelve a estar disponible para tus estudiantes.`,
    ),
  };
}
