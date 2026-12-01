import './ayudas/guardia-bd.js';
import assert from 'node:assert/strict';
import { after, before, it } from 'node:test';
import { crearFixtures, type Fixtures } from './ayudas/bd-fixtures.js';
import { crearMarca } from './ayudas/datos.js';
import { iniciarServidor, type Servidor } from './ayudas/servidor.js';
import { fabricaCuentas, limpiarMarca, iniciarSesion, type Cuenta } from './ayudas/sesiones.js';

const marca = crearMarca('personalizacion');
const ruta = '/api/perfil/personalizacion';
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const original = { color: null, logo: null };
let f: Fixtures, srv: Servidor, ana: Cuenta, beto: Cuenta;
before(async () => {
  f = await crearFixtures(); srv = await iniciarServidor();
  const cuentas = fabricaCuentas(f, srv, marca);
  ana = await cuentas.crearCuenta(['ESTUDIANTE']);
  beto = await cuentas.crearCuenta(['ESTUDIANTE', 'ADMIN']);
});
after(async () => { await srv?.cerrar(); if (f) { await limpiarMarca(f, marca); await f.cerrar(); } });
const leer = (quien: Cuenta) => srv.pedir(ruta, { token: quien.token });
const color = (quien: Cuenta, cuerpo: unknown) => srv.pedir(ruta + '/color', { metodo: 'PUT', token: quien.token, cuerpo });
function subir(quien: Cuenta, bytes: Uint8Array, nombre: string) {
  const fd = new FormData(); fd.append('foto', new Blob([new Uint8Array(bytes)]), nombre);
  return srv.pedir(ruta + '/logo', { metodo: 'PUT', token: quien.token, crudo: fd });
}
it('personalización requiere sesión, valida formato y nunca acepta un id de otra cuenta', async () => {
  assert.equal((await srv.pedir(ruta)).status, 401);
  assert.equal((await srv.pedir(ruta + '/color', { metodo: 'PUT', cuerpo: { color: '#15803d' } })).status, 401);
  assert.deepEqual((await leer(ana)).json, original);
  assert.deepEqual((await leer(beto)).json, original);
  assert.equal((await color(ana, { color: '#15803d', idUsuario: beto.idUsuario })).status, 400);
  assert.equal((await color(ana, { color: 'red' })).status, 400);
  assert.equal((await subir(ana, Buffer.from('<svg/>'), 'falso.png')).status, 400);
  assert.equal((await subir(ana, Buffer.alloc(2097153), 'grande.png')).status, 413);
});
it('aísla cuentas, conserva los datos al volver a iniciar sesión y permite restaurarlos', async () => {
  const a = await color(ana, { color: '#15803d' }); assert.equal(a.status, 200, a.texto);
  const logo = await subir(ana, Buffer.from(png, 'base64'), 'logo.png'); assert.equal(logo.status, 200, logo.texto);
  const esperado = { color: '#15803d', logo: `data:image/png;base64,${png}` };
  assert.deepEqual(logo.json, esperado);
  assert.equal(logo.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual((await leer(beto)).json, original);
  assert.equal((await color(beto, { color: '#be123c' })).status, 200);
  ana.token = await iniciarSesion(srv, ana.correo);
  assert.deepEqual((await leer(ana)).json, esperado);
  assert.equal((await srv.pedir(ruta + '/logo', { metodo: 'DELETE', token: ana.token })).status, 200);
  assert.deepEqual((await leer(ana)).json, { color: '#15803d', logo: null });
  assert.equal((await srv.pedir(ruta, { metodo: 'DELETE', token: ana.token })).status, 200);
  assert.deepEqual((await leer(ana)).json, original);
  assert.deepEqual((await leer(beto)).json, { color: '#be123c', logo: null });
});
