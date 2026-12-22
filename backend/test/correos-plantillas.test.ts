import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { correoConfirmacionCambioCorreo, correoContrasenaCambiada, correoRecuperacion } from '../src/modules/identidad/identidad.correos.js';
import {
  correoCursoAprobado, correoCursoReactivado, correoCursoRechazado, correoCursoSuspendido,
} from '../src/modules/revision/revision.correos.js';
import {
  correoInvitacion, correoRolDocenteRevocado, correoSolicitudAprobada, correoSolicitudRechazada,
} from '../src/modules/usuarios/usuarios.correos.js';
import { construirMime } from '../src/shared/correo/gmail.js';
import { boton, cita, enlaceRespaldo, escapar, marco, nota, parrafo, textoPlano } from '../src/shared/correo/plantilla.js';
import type { Correo } from '../src/shared/correo/correo.js';

// Sin base de datos: solo construye los mensajes. Los valores llevan HTML hostil para comprobar el escapado.

const XSS = '<script>alert(1)</script>';
const ENLACE = 'https://mooc.example/ruta?a=1&b="2"';
const base = { para: 'ana@example.com', nombres: `Ana ${XSS}`, enlace: ENLACE };

const CORREOS: Record<string, Correo> = {
  recuperacion: correoRecuperacion({ ...base, minutos: 30 }),
  contrasenaCambiada: correoContrasenaCambiada({ para: base.para, nombres: base.nombres, enlaceRecuperar: ENLACE }),
  cambioCorreo: correoConfirmacionCambioCorreo({ ...base, nuevoCorreo: `x${XSS}@example.com`, horas: 24 }),
  cursoAprobado: correoCursoAprobado({ ...base, titulo: `Curso ${XSS}` }),
  cursoRechazado: correoCursoRechazado({ ...base, titulo: `Curso ${XSS}`, motivo: `Falta ${XSS}` }),
  cursoSuspendido: correoCursoSuspendido({ ...base, titulo: `Curso ${XSS}`, motivo: `Motivo ${XSS}` }),
  cursoReactivado: correoCursoReactivado({ ...base, titulo: `Curso ${XSS}` }),
  solicitudAprobada: correoSolicitudAprobada(base),
  solicitudRechazada: correoSolicitudRechazada({ ...base, observacion: `Observación ${XSS}` }),
  rolRevocado: correoRolDocenteRevocado({ ...base, motivo: `Motivo ${XSS}` }),
  invitacion: correoInvitacion({ ...base, horas: 72, roles: `Docente ${XSS}` }),
};

const PROHIBIDOS = [/learnity/i, /#1d4ed8/i, /#2563eb/i];
const PREHEADER = 'display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all';

describe('correos transaccionales de MOOC - MMO', () => {
  for (const [nombre, correo] of Object.entries(CORREOS)) {
    describe(nombre, () => {
      it('no conserva la marca anterior ni los azules de Learnity', () => {
        for (const parte of [correo.asunto, correo.texto, correo.html]) {
          for (const prohibido of PROHIBIDOS) assert.doesNotMatch(parte, prohibido);
        }
      });

      it('lleva la marca, el preheader y el enlace de respaldo', () => {
        assert.match(correo.html, /MOOC - MMO/);
        assert.match(correo.html, /Movimiento de Mujeres de El Oro/);
        assert.ok(correo.html.includes(PREHEADER), 'preheader oculto');
        assert.match(correo.html, /Si el botón no funciona, copia y pega este enlace/);
        assert.match(correo.texto, /MOOC - MMO · Movimiento de Mujeres de El Oro$/);
      });

      it('escapa el HTML recibido y no usa SVG', () => {
        assert.ok(!correo.html.includes('<script>'), 'el <script> debe ir escapado');
        assert.ok(correo.html.includes('&lt;script&gt;'));
        assert.ok(!/<svg/i.test(correo.html));
      });

      it('mantiene el enlace en una línea propia del texto plano', () => {
        assert.ok(correo.texto.split('\n').some((linea) => linea.trim() === ENLACE), 'enlace sin texto alrededor');
      });
    });
  }

  it('los asuntos de identidad y usuarios nombran MOOC - MMO', () => {
    for (const nombre of ['recuperacion', 'contrasenaCambiada', 'cambioCorreo', 'solicitudAprobada', 'solicitudRechazada', 'rolRevocado', 'invitacion']) {
      assert.match(CORREOS[nombre]!.asunto, /MOOC - MMO/, nombre);
    }
  });

  it('los motivos de rechazo y suspensión usan el tono de alerta; la observación de solicitud, el neutro', () => {
    assert.match(CORREOS['cursoRechazado']!.html, /border-left:4px solid #B3261E/);
    assert.match(CORREOS['cursoSuspendido']!.html, /border-left:4px solid #B3261E/);
    assert.match(CORREOS['rolRevocado']!.html, /border-left:4px solid #B3261E/);
    assert.match(CORREOS['solicitudRechazada']!.html, /border-left:4px solid #80498F/);
  });
});

describe('plantilla.ts', () => {
  it('marco: metadatos, contenedor, cabecera con filete marigold y pie institucional', () => {
    const html = marco('Título', parrafo('Cuerpo'), 'Resumen');
    assert.match(html, /<meta charset="UTF-8">/);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1.0">/);
    assert.match(html, /max-width:560px/);
    assert.match(html, /border-radius:12px;overflow:hidden/);
    assert.match(html, /border-bottom:3px solid #ED932C/);
    assert.equal(html.split('#ED932C').length - 1, 1, 'el marigold solo es el filete decorativo');
    assert.match(html, /Movimiento de Mujeres de El Oro · Formación en línea/);
    assert.match(html, /Machala, El Oro, Ecuador · Plataforma gratuita de formación en línea/);
    assert.match(html, /Nunca compartas enlaces personales de acceso o recuperación con terceros/);
    assert.ok(html.includes(`${PREHEADER}`) && html.includes('>Resumen</div>'));
  });

  it('marco: sin preheader no inserta el bloque oculto; el título y el resumen se escapan', () => {
    assert.ok(!marco('Título', '').includes(PREHEADER));
    const html = marco(XSS, '', XSS);
    assert.ok(!html.includes('<script>'));
  });

  it('boton: primario violeta con texto blanco, y escapa texto y enlace', () => {
    const html = boton(XSS, 'https://x.test/?a="1"');
    assert.match(html, /background:#55307E/);
    assert.match(html, /color:#FFFFFF/);
    assert.match(html, /padding:13px 24px/);
    assert.match(html, /border-radius:8px/);
    assert.match(html, /font-weight:600/);
    assert.ok(!html.includes('<script>') && !html.includes('href="https://x.test/?a="1""'));
  });

  it('cita: tono neutro por defecto y tono alerta, ambos con el texto escapado', () => {
    assert.match(cita('a'), /background:#F4F0F7;border-left:4px solid #80498F/);
    assert.match(cita('a', 'alerta'), /background:#FCEAE9;border-left:4px solid #B3261E/);
    assert.ok(!cita(XSS).includes('<script>'));
  });

  it('nota, parrafo y enlaceRespaldo', () => {
    assert.match(nota('x'), /font-size:13px;line-height:1.55;color:#5E5566/);
    assert.match(parrafo('x'), /^<p /);
    const respaldo = enlaceRespaldo(ENLACE);
    assert.match(respaldo, /word-break:break-all/);
    assert.match(respaldo, /color:#55307E/);
    assert.ok(respaldo.includes('a=1&amp;b=&quot;2&quot;'));
  });

  it('escapar y textoPlano', () => {
    assert.equal(escapar(`&<>"'`), '&amp;&lt;&gt;&quot;&#39;');
    assert.equal(textoPlano(['Hola']).split('\n').at(-1), 'MOOC - MMO · Movimiento de Mujeres de El Oro');
  });
});

describe('construirMime', () => {
  const decodificar = (b64: string) => Buffer.from(b64.replace(/\r\n/g, ''), 'base64').toString('utf8');
  const correo: Correo = { para: 'ana@example.com', asunto: 'Contraseña · ñandú', texto: 'Texto ñ', html: '<p>Cuerpo áéíóú ñ</p>' };

  it('usa el límite mooc-mmo- y codifica el asunto y los cuerpos en UTF-8', () => {
    const mime = construirMime(correo, 'envia@example.com', 'MOOC - MMO');
    const limite = /boundary="(mooc-mmo-[0-9a-f]{24})"/.exec(mime)?.[1];
    assert.ok(limite, 'boundary mooc-mmo-…');
    assert.ok(!/learnity/i.test(mime));
    const asunto = /^Subject: =\?UTF-8\?B\?(.+)\?=$/m.exec(mime)?.[1];
    assert.equal(decodificar(asunto!), correo.asunto);
    const nombre = /^From: =\?UTF-8\?B\?(.+)\?= <envia@example\.com>$/m.exec(mime)?.[1];
    assert.equal(decodificar(nombre!), 'MOOC - MMO');
    const [, texto, html] = mime.split(`--${limite}`).map((p) => p.split('\r\n\r\n')[1] ?? '');
    assert.equal(decodificar(texto!), correo.texto);
    assert.equal(decodificar(html!), correo.html);
    assert.match(mime, /charset="UTF-8"/);
  });

  it('no permite inyectar encabezados con saltos de línea', () => {
    const mime = construirMime(
      { ...correo, para: 'ana@example.com\r\nBcc: espia@example.com', asunto: 'Hola\r\nBcc: espia@example.com' },
      'envia@example.com\r\nBcc: espia@example.com',
      'Nombre\r\nBcc: espia@example.com',
    );
    const encabezados = mime.split('\r\n\r\n')[0]!.split('\r\n');
    assert.ok(!encabezados.some((linea) => /^Bcc:/i.test(linea)), 'ningún encabezado Bcc nuevo');
    assert.equal(encabezados.filter((linea) => /^(From|To|Subject):/.test(linea)).length, 3);
  });
});
