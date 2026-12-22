import type { Correo } from '../../shared/correo/correo.js';
import { boton, cita, enlaceRespaldo, escapar, marco, nota, parrafo, textoPlano } from '../../shared/correo/plantilla.js';

// Plantillas de los correos del módulo Identidad. Nunca incluyen contraseñas ni datos de sesión.

export function correoRecuperacion(datos: { para: string; nombres: string; enlace: string; minutos: number }): Correo {
  const { para, nombres, enlace, minutos } = datos;
  return {
    para,
    asunto: 'Restablece tu contraseña · MOOC - MMO',
    texto: textoPlano([
      `Hola, ${nombres}:`,
      '',
      'Recibimos una solicitud para restablecer la contraseña de tu cuenta de MOOC - MMO.',
      `Abre este enlace para crear una nueva (vence en ${minutos} minutos y solo funciona una vez):`,
      '',
      enlace,
      '',
      'Si no lo pediste, ignora este correo: tu contraseña no cambiará.',
    ]),
    html: marco(
      'Restablece tu contraseña',
      parrafo(`Hola, ${escapar(nombres)}:`) +
        parrafo(
          `Recibimos una solicitud para restablecer la contraseña de tu cuenta de <strong>MOOC - MMO</strong>. ` +
            `El enlace vence en <strong>${minutos} minutos</strong> y solo funciona una vez.`,
        ) +
        boton('Crear nueva contraseña', enlace) +
        enlaceRespaldo(enlace) +
        nota('Si no lo pediste, ignora este correo: tu contraseña no cambiará.'),
      `Crea una nueva contraseña. El enlace vence en ${minutos} minutos.`,
    ),
  };
}

export function correoContrasenaCambiada(datos: { para: string; nombres: string; enlaceRecuperar: string }): Correo {
  const { para, nombres, enlaceRecuperar } = datos;
  return {
    para,
    asunto: 'Tu contraseña de MOOC - MMO cambió',
    texto: textoPlano([
      `Hola, ${nombres}:`,
      '',
      'La contraseña de tu cuenta de MOOC - MMO acaba de cambiar y cerramos tus otras sesiones.',
      '',
      'Si no fuiste tú, recupera tu cuenta ahora:',
      enlaceRecuperar,
    ]),
    html: marco(
      'Tu contraseña cambió',
      parrafo(`Hola, ${escapar(nombres)}:`) +
        parrafo('La contraseña de tu cuenta acaba de cambiar y cerramos tus otras sesiones.') +
        cita('Si no fuiste tú, alguien más pudo haber entrado a tu cuenta. Recupérala ahora.', 'alerta') +
        boton('Recuperar mi cuenta', enlaceRecuperar) +
        enlaceRespaldo(enlaceRecuperar) +
        nota('Si fuiste tú, no tienes que hacer nada más.'),
      'La contraseña de tu cuenta cambió. Si no fuiste tú, recupérala ahora.',
    ),
  };
}

export function correoConfirmacionCambioCorreo(datos: {
  para: string;
  nombres: string;
  nuevoCorreo: string;
  enlace: string;
  horas: number;
}): Correo {
  const { para, nombres, nuevoCorreo, enlace, horas } = datos;
  return {
    para,
    asunto: 'Confirma tu nuevo correo · MOOC - MMO',
    texto: textoPlano([
      `Hola, ${nombres}:`,
      '',
      `Solicitaste cambiar el correo electrónico de tu cuenta de MOOC - MMO a ${nuevoCorreo}.`,
      `Abre este enlace para confirmar el cambio (vence en ${horas} horas y solo funciona una vez):`,
      '',
      enlace,
      '',
      'Si no solicitaste este cambio, ignora este mensaje.',
    ]),
    html: marco(
      'Confirma tu nuevo correo',
      parrafo(`Hola, ${escapar(nombres)}:`) +
        parrafo(
          `Recibimos una solicitud para actualizar el correo de tu cuenta a <strong>${escapar(nuevoCorreo)}</strong>. ` +
            `El enlace vence en <strong>${horas} horas</strong> y solo funciona una vez.`,
        ) +
        boton('Confirmar nuevo correo', enlace) +
        enlaceRespaldo(enlace) +
        nota('Si no solicitaste este cambio, ignora este correo.'),
      `Confirma ${nuevoCorreo} como el correo de tu cuenta. El enlace vence en ${horas} horas.`,
    ),
  };
}
