import type { Correo } from '../../shared/correo/correo.js';
import { boton, cita, enlaceRespaldo, escapar, marco, nota, parrafo, textoPlano } from '../../shared/correo/plantilla.js';

// Plantillas del módulo Usuarios: resultado de una solicitud para ser docente, retiro del rol e invitaciones.

export function correoSolicitudAprobada(datos: { para: string; nombres: string; enlace: string }): Correo {
  const { para, nombres, enlace } = datos;
  return {
    para,
    asunto: 'Ya eres docente en MOOC - MMO',
    texto: textoPlano([
      `Hola, ${nombres}:`,
      '',
      'Aprobamos tu solicitud. Ya puedes crear tu primer curso y enviarlo a revisión.',
      'Empieza aquí:',
      enlace,
      '',
      'Si ya tenías la sesión abierta, vuelve a iniciarla para ver el panel de docente.',
    ]),
    html: marco(
      'Ya eres docente',
      parrafo(`Hola, ${escapar(nombres)}:`) +
        parrafo('Aprobamos tu solicitud. ¡Bienvenida al equipo docente de <strong>MOOC - MMO</strong>! Ya puedes crear tu primer curso y enviarlo a revisión.') +
        boton('Crear mi primer curso', enlace) +
        enlaceRespaldo(enlace) +
        nota('Si ya tenías la sesión abierta, vuelve a iniciarla para ver el panel de docente.'),
      'Aprobamos tu solicitud: ya puedes crear tu primer curso.',
    ),
  };
}

export function correoSolicitudRechazada(datos: {
  para: string; nombres: string; observacion: string; enlace: string;
}): Correo {
  const { para, nombres, observacion, enlace } = datos;
  return {
    para,
    asunto: 'Tu solicitud para ser docente en MOOC - MMO',
    texto: textoPlano([
      `Hola, ${nombres}:`,
      '',
      'Revisamos tu solicitud para ser docente y por ahora no la aprobamos. Esta es la observación del equipo:',
      '',
      observacion,
      '',
      'Puedes ajustarla y enviar una nueva desde tu perfil:',
      enlace,
    ]),
    html: marco(
      'Revisamos tu solicitud',
      parrafo(`Hola, ${escapar(nombres)}:`) +
        parrafo('Por ahora no aprobamos tu solicitud para ser docente. Esta es la observación del equipo:') +
        cita(observacion, 'neutro') +
        parrafo('Puedes ajustarla y enviar una nueva desde tu perfil.') +
        boton('Ir a mi perfil', enlace) +
        enlaceRespaldo(enlace),
      'Revisamos tu solicitud. Te dejamos la observación del equipo.',
    ),
  };
}

/** D3 · Un administrador retiró el rol docente: la persona sigue siendo estudiante y puede volver a solicitarlo. */
export function correoRolDocenteRevocado(datos: { para: string; nombres: string; motivo: string; enlace: string }): Correo {
  const { para, nombres, motivo, enlace } = datos;
  return {
    para,
    asunto: 'Tu rol de docente en MOOC - MMO',
    texto: textoPlano([
      `Hola, ${nombres}:`,
      '',
      'El equipo de MOOC - MMO retiró tu rol de docente. Este es el motivo:',
      '',
      motivo,
      '',
      'Sigues teniendo tu cuenta de estudiante. Tus cursos publicados siguen visibles, pero ya no puedes editarlos.',
      'Si quieres, puedes enviar una nueva solicitud desde tu perfil:',
      enlace,
    ]),
    html: marco(
      'Retiramos tu rol de docente',
      parrafo(`Hola, ${escapar(nombres)}:`) +
        parrafo('El equipo de <strong>MOOC - MMO</strong> retiró tu rol de docente. Este es el motivo:') +
        cita(motivo, 'alerta') +
        parrafo('Sigues teniendo tu cuenta de estudiante. Tus cursos publicados siguen visibles, pero ya no puedes editarlos.') +
        boton('Ir a mi perfil', enlace) +
        enlaceRespaldo(enlace) +
        nota('Puedes enviar una nueva solicitud para ser docente desde tu perfil cuando quieras.'),
      'Retiramos tu rol de docente. Sigues teniendo tu cuenta de estudiante.',
    ),
  };
}

/** Alta por un administrador (D1): enlace de un solo uso para crear la contraseña. */
export function correoInvitacion(datos: { para: string; nombres: string; enlace: string; horas: number; roles: string }): Correo {
  const { para, nombres, enlace, horas, roles } = datos;
  return {
    para,
    asunto: 'Te invitamos a MOOC - MMO',
    texto: textoPlano([
      `Hola, ${nombres}:`,
      '',
      `El equipo de MOOC - MMO creó tu cuenta con este correo (${roles}).`,
      `Para entrar, crea tu contraseña con este enlace. Funciona una sola vez y vence en ${horas} horas:`,
      '',
      enlace,
      '',
      'Si vence, usa "¿Olvidaste tu contraseña?" en la página de inicio de sesión con este mismo correo.',
    ]),
    html: marco(
      'Te invitamos a MOOC - MMO',
      parrafo(`Hola, ${escapar(nombres)}:`) +
        parrafo(
          `El equipo de <strong>MOOC - MMO</strong> creó tu cuenta con este correo (${escapar(roles)}). Para entrar, crea tu contraseña.`,
        ) +
        boton('Crear mi contraseña', enlace) +
        enlaceRespaldo(enlace) +
        nota(
          `El enlace funciona una sola vez y vence en ${horas} horas. ` +
            'Si vence, usa «¿Olvidaste tu contraseña?» en la página de inicio de sesión con este mismo correo.',
        ),
      `Creamos tu cuenta. Crea tu contraseña en las próximas ${horas} horas.`,
    ),
  };
}
