import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LUCIDE_ICONS, LucideIconProvider } from 'lucide-angular';
import { App, MODO_MANTENIMIENTO } from './app';
import { ICONOS } from './shared/ui/marca/iconos';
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
        { provide: MODO_MANTENIMIENTO, useValue: false },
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

describe('App · modo mantenimiento', () => {
  async function montar(enMantenimiento: boolean) {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        { provide: MODO_MANTENIMIENTO, useValue: enMantenimiento },
        { provide: PersonalizacionService, useValue: { preferencias: signal<PreferenciasVisuales>({ color: null, logo: null }), logo: signal(null) } },
        { provide: LUCIDE_ICONS, multi: true, useValue: new LucideIconProvider(ICONOS) },
        provideRouter([]),
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('con la bandera activa solo muestra la pantalla de mantenimiento', async () => {
    const el = await montar(true);
    expect(el.querySelector('app-pantalla-mantenimiento h1')?.textContent).toContain('Estamos realizando mejoras');
    expect(el.querySelector('router-outlet')).toBeNull();
    expect(el.querySelector('app-toasts')).toBeNull();
  });

  it('con la bandera apagada la aplicación funciona con normalidad', async () => {
    const el = await montar(false);
    expect(el.querySelector('app-pantalla-mantenimiento')).toBeNull();
    expect(el.querySelector('router-outlet')).not.toBeNull();
  });
});
