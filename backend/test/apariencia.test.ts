import './ayudas/guardia-bd.js';
import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, it } from 'node:test';
import { crearFixtures, type Fixtures } from './ayudas/bd-fixtures.js';
import { crearMarca } from './ayudas/datos.js';
import { iniciarServidor, type Servidor } from './ayudas/servidor.js';
import { fabricaCuentas, limpiarMarca, type Cuenta } from './ayudas/sesiones.js';

// La apariencia es una identidad global (fila singleton, migración 046): la lee cualquiera y solo el ADMIN la cambia.
const marca = crearMarca('apariencia');
const publica = '/api/plataforma/apariencia';
const admin = '/api/admin/apariencia';
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const logoPng = `data:image/png;base64,${png}`;
let f: Fixtures, srv: Servidor, estudiante: Cuenta, docente: Cuenta, administrador: Cuenta;
before(async () => {
  f = await crearFixtures(); srv = await iniciarServidor();
  const cuentas = fabricaCuentas(f, srv, marca);
  estudiante = await cuentas.crearCuenta(['ESTUDIANTE']);
  docente = await cuentas.crearCuenta(['DOCENTE']);
  administrador = await cuentas.crearCuenta(['ADMIN']);
  assert.equal((await srv.pedir(admin, { metodo: 'DELETE', token: administrador.token })).status, 200);
});
after(async () => {
  if (srv && administrador) await srv.pedir(admin, { metodo: 'DELETE', token: administrador.token });
  await srv?.cerrar();
  if (f) { await limpiarMarca(f, marca); await f.cerrar(); }
});
const leer = (token?: string) => srv.pedir(publica, { token });
const color = (quien: Cuenta | null, cuerpo: unknown) =>
  srv.pedir(admin + '/color', { metodo: 'PUT', token: quien?.token, cuerpo });
function subir(quien: Cuenta | null, bytes: Uint8Array, nombre: string) {
  const fd = new FormData(); fd.append('foto', new Blob([new Uint8Array(bytes)]), nombre);
  return srv.pedir(admin + '/logo', { metodo: 'PUT', token: quien?.token, crudo: fd });
}

it('la lectura es pública, sin sesión, y se revalida en cada carga', async () => {
  const r = await leer();
  assert.equal(r.status, 200, r.texto);
  assert.deepEqual({ color: r.json.color, logo: r.json.logo }, { color: null, logo: null });
  assert.ok(!Number.isNaN(Date.parse(r.json.actualizadoEn)));
  assert.equal(r.headers.get('cache-control'), 'no-cache');
  const etag = r.headers.get('etag');
  assert.ok(etag);
  // fetch (undici) trata las peticiones condicionales por su cuenta: la revalidación se prueba con http puro.
  const condicional = await new Promise<number>(ok => {
    http.get(srv.base + publica, { headers: { 'if-none-match': etag } }, res => { res.resume(); ok(res.statusCode ?? 0); });
  });
  assert.equal(condicional, 304);
});

it('solo el ADMIN escribe: visitante 401; estudiante y docente 403 en todas las rutas', async () => {
  const intentos = (quien: Cuenta | null) => [
    color(quien, { color: '#15803d' }),
    subir(quien, Buffer.from(png, 'base64'), 'logo.png'),
    srv.pedir(admin + '/logo', { metodo: 'DELETE', token: quien?.token }),
    srv.pedir(admin, { metodo: 'DELETE', token: quien?.token }),
  ];
  for (const [quien, esperado] of [[null, 401], [estudiante, 403], [docente, 403]] as const) {
    const estados = (await Promise.all(intentos(quien))).map(r => r.status);
    assert.deepEqual(estados, [esperado, esperado, esperado, esperado], String(quien?.roles));
  }
  assert.deepEqual((await leer()).json.color, null);
});

it('valida el color y la imagen antes de guardar', async () => {
  assert.equal((await color(administrador, { color: 'red' })).status, 400);
  assert.equal((await color(administrador, { color: '#15803d', idUsuario: 1 })).status, 400);
  assert.equal((await subir(administrador, Buffer.from('<svg/>'), 'falso.png')).status, 400);
  assert.equal((await subir(administrador, Buffer.alloc(2097153), 'grande.png')).status, 413);
  assert.deepEqual({ ...(await leer()).json, actualizadoEn: 0 }, { color: null, logo: null, actualizadoEn: 0 });
});

it('el ADMIN cambia color y logotipo, todos lo ven y puede restablecerlos', async () => {
  const c = await color(administrador, { color: '#15803D' });
  assert.equal(c.status, 200, c.texto);
  assert.equal(c.json.color, '#15803d');
  const l = await subir(administrador, Buffer.from(png, 'base64'), 'logo.png');
  assert.equal(l.status, 200, l.texto);
  assert.equal(l.headers.get('cache-control'), 'no-store');
  for (const token of [undefined, estudiante.token, docente.token]) {
    const v = (await leer(token)).json;
    assert.deepEqual({ color: v.color, logo: v.logo }, { color: '#15803d', logo: logoPng });
  }
  assert.equal((await srv.pedir(admin + '/logo', { metodo: 'DELETE', token: administrador.token })).status, 200);
  assert.deepEqual({ color: (await leer()).json.color, logo: (await leer()).json.logo }, { color: '#15803d', logo: null });
  assert.equal((await color(administrador, { color: null })).json.color, null);
  await subir(administrador, Buffer.from(png, 'base64'), 'logo.png');
  await color(administrador, { color: '#be123c' });
  const r = await srv.pedir(admin, { metodo: 'DELETE', token: administrador.token });
  assert.equal(r.status, 200, r.texto);
  assert.deepEqual({ color: r.json.color, logo: r.json.logo }, { color: null, logo: null });
  assert.deepEqual({ color: (await leer()).json.color, logo: (await leer()).json.logo }, { color: null, logo: null });
});

it('cada cambio queda en la auditoría con su autor y sin copiar los bytes del logotipo', async () => {
  await subir(administrador, Buffer.from(png, 'base64'), 'logo.png');
  const { rows } = await f.query<{ id_persona_actor: number; columnas_cambiadas: string[]; despues: Record<string, unknown> }>(
    `SELECT id_persona_actor, columnas_cambiadas, despues FROM auditoria_cambio
      WHERE tabla = 'apariencia_plataforma' ORDER BY id_auditoria DESC LIMIT 1`);
  assert.equal(rows[0]?.id_persona_actor, administrador.idPersona);
  assert.ok(rows[0]?.columnas_cambiadas.includes('logo'));
  assert.ok(!('logo' in (rows[0]?.despues ?? {})));
  assert.equal(rows[0]?.despues['logo_mime'], 'image/png');
});
