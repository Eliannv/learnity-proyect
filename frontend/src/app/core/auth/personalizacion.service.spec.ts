import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { PersonalizacionService } from './personalizacion.service';

const lectura = `${environment.apiUrl}/plataforma/apariencia`;
const admin = `${environment.apiUrl}/admin/apariencia`;
const fecha = '2026-12-22T00:00:00.000Z';
const original = { color: null, logo: null, actualizadoEn: fecha };
const global = { color: '#15803d', logo: 'data:image/png;base64,AAAA', actualizadoEn: fecha };

describe('PersonalizacionService', () => {
  let demo: boolean;
  let servicio: PersonalizacionService;
  let http: HttpTestingController;
  const crear = () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(),
      { provide: AuthService, useValue: { esDemo: () => demo } },
    ] });
    servicio = TestBed.inject(PersonalizacionService);
    http = TestBed.inject(HttpTestingController);
  };
  beforeEach(() => { demo = false; });
  afterEach(() => http.verify());

  it('carga la apariencia global al crearse, sin depender de ninguna sesión', () => {
    crear();
    expect(servicio.estadoCarga()).toBe('cargando');
    const req = http.expectOne(lectura);
    expect(req.request.method).toBe('GET');
    req.flush(global);
    expect(servicio.estadoCarga()).toBe('listo');
    expect(servicio.preferencias()).toEqual({ color: '#15803d', logo: global.logo });
    expect(servicio.logo()).toBe(global.logo);
  });

  it('si la API falla conserva la identidad oficial y permite reintentar', () => {
    crear();
    http.expectOne(lectura).flush('x', { status: 500, statusText: 'Error' });
    expect(servicio.estadoCarga()).toBe('error');
    expect(servicio.preferencias()).toEqual({ color: null, logo: null });
    servicio.recargar();
    http.expectOne(lectura).flush(original);
    expect(servicio.estadoCarga()).toBe('listo');
  });

  it('descarta un logo que no sea una imagen en data URI', () => {
    crear();
    http.expectOne(lectura).flush({ ...original, logo: 'https://externo.test/logo.png' });
    expect(servicio.logo()).toBeNull();
  });

  it('guarda color y logo en /admin/apariencia y aplica solo la respuesta del servidor', async () => {
    crear(); http.expectOne(lectura).flush(original);
    const color = servicio.guardarColor('#15803d');
    const req = http.expectOne(`${admin}/color`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ color: '#15803d' });
    expect(servicio.guardando()).toBe(true);
    expect(servicio.preferencias().color).toBeNull();
    req.flush({ ...original, color: '#15803d' }); await color;
    expect(servicio.preferencias().color).toBe('#15803d');
    expect(servicio.guardando()).toBe(false);

    const archivo = new File([new Uint8Array([1])], 'logo.png', { type: 'image/png' });
    const logo = servicio.guardarLogo(archivo);
    const subida = http.expectOne(`${admin}/logo`);
    expect(subida.request.method).toBe('PUT');
    expect((subida.request.body as FormData).get('foto')).toBeInstanceOf(File);
    subida.flush(global); await logo;
    expect(servicio.logo()).toBe(global.logo);
  });

  it('quita el logo y restablece toda la identidad con DELETE', async () => {
    crear(); http.expectOne(lectura).flush(global);
    const quitar = servicio.quitarLogo();
    const a = http.expectOne(`${admin}/logo`);
    expect(a.request.method).toBe('DELETE');
    a.flush({ ...global, logo: null }); await quitar;
    expect(servicio.logo()).toBeNull();
    const todo = servicio.restablecer();
    const b = http.expectOne(admin);
    expect(b.request.method).toBe('DELETE');
    b.flush(original); await todo;
    expect(servicio.preferencias()).toEqual({ color: null, logo: null });
  });

  it('no escribe en modo demostración ni mientras carga y propaga el error del servidor', async () => {
    demo = true; crear(); http.expectOne(lectura).flush(original);
    await expect(servicio.guardarColor('#15803d')).rejects.toThrow();
    http.expectNone(`${admin}/color`);
    demo = false;
    const fallo = servicio.guardarColor('#15803d');
    http.expectOne(`${admin}/color`).flush({ error: 'no' }, { status: 403, statusText: 'Forbidden' });
    await expect(fallo).rejects.toBeTruthy();
    expect(servicio.guardando()).toBe(false);
  });
});
