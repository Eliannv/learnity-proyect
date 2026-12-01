import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';
import { PersonalizacionService, type PreferenciasVisuales } from './core/auth/personalizacion.service';
import { paletaPersonal } from './core/auth/paleta-personal';

@Component({ template: '' })
class PantallaDePrueba {}

describe('App · apariencia personal, independiente de la ruta', () => {
  const preferencias = signal<PreferenciasVisuales>({ color: null, logo: null });
  const acento = () => document.documentElement.style.getPropertyValue('--acento');
  beforeEach(async () => {
    preferencias.set({ color: null, logo: null });
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: PersonalizacionService, useValue: { preferencias } },
        provideRouter([
          { path: 'perfil', component: PantallaDePrueba },
          { path: 'docente/perfil', component: PantallaDePrueba },
          { path: 'admin/perfil', component: PantallaDePrueba },
        ]),
      ],
    }).compileComponents();
  });
  it('conserva el aspecto original sin preferencias, en todos los paneles', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    for (const ruta of ['/perfil', '/docente/perfil', '/admin/perfil']) {
      await TestBed.inject(Router).navigateByUrl(ruta);
      await fixture.whenStable();
      expect(acento()).toBe('');
      expect(document.documentElement.dataset['tema']).toBeUndefined();
    }
  });
  it('aplica y retira los tokens sin dejar el color anterior al cerrar sesión', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    preferencias.set({ color: '#15803d', logo: null });
    await fixture.whenStable();
    expect(acento()).toBe(paletaPersonal('#15803d')['--acento']);
    await TestBed.inject(Router).navigateByUrl('/admin/perfil');
    await fixture.whenStable();
    expect(acento()).toBe(paletaPersonal('#15803d')['--acento']);
    preferencias.set({ color: null, logo: null });
    await fixture.whenStable();
    expect(acento()).toBe('');
    expect(document.documentElement.style.getPropertyValue('--suelo')).toBe('');
  });
});
