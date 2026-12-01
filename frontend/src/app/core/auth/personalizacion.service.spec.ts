import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';
import { PersonalizacionService } from './personalizacion.service';

const url = `${environment.apiUrl}/perfil/personalizacion`;
const original = { color: null, logo: null };
const propia = { color: '#15803d', logo: 'data:image/png;base64,AAAA' };
describe('PersonalizacionService', () => {
  const usuario = signal<{ idUsuario: number } | null>(null);
  let servicio: PersonalizacionService;
  let http: HttpTestingController;
  beforeEach(() => {
    usuario.set(null);
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting(),
      { provide: AuthService, useValue: { usuario, esDemo: () => false } },
    ] });
    servicio = TestBed.inject(PersonalizacionService);
    http = TestBed.inject(HttpTestingController);
    TestBed.tick();
  });
  afterEach(() => http.verify());
  it('no solicita datos al visitante; carga y aísla color y logo al cambiar de cuenta', () => {
    http.expectNone(url);
    usuario.set({ idUsuario: 1 }); TestBed.tick();
    http.expectOne(url).flush(propia);
    expect(servicio.preferencias()).toEqual(propia);
    usuario.set({ idUsuario: 2 });
    expect(servicio.preferencias()).toEqual(original);
    TestBed.tick(); http.expectOne(url).flush(original);
    expect(servicio.logo()).toBeNull();
    usuario.set(null); TestBed.tick();
    expect(servicio.preferencias()).toEqual(original);
    http.expectNone(url);
  });
  it('aplica solo después de guardar y descarta la respuesta tardía de otra cuenta', async () => {
    usuario.set({ idUsuario: 1 }); TestBed.tick(); http.expectOne(url).flush(original);
    const pendiente = servicio.guardarColor('#15803d');
    const req = http.expectOne(url + '/color');
    expect(req.request.body).toEqual({ color: '#15803d' });
    expect(servicio.preferencias()).toEqual(original);
    usuario.set({ idUsuario: 2 }); TestBed.tick(); http.expectOne(url).flush(original);
    req.flush(propia); await pendiente;
    expect(servicio.preferencias()).toEqual(original);
  });
});
