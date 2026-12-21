import { Component, DOCUMENT, effect, inject, InjectionToken } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PersonalizacionService } from './core/auth/personalizacion.service';
import { paletaPersonal } from './core/auth/paleta-personal';
import { Confirmacion } from './shared/ui/retroalimentacion/confirmacion';
import { Toasts } from './shared/ui/retroalimentacion/toasts';
import { ErrorCarga } from './shared/ui/retroalimentacion/error-carga';
import { PantallaMantenimiento } from './features/errores/pantalla-mantenimiento';
import { environment } from '../environments/environment';

/** true: la aplicación entera se reemplaza por la pantalla de mantenimiento (se sustituye en las pruebas). */
export const MODO_MANTENIMIENTO = new InjectionToken<boolean>('MODO_MANTENIMIENTO', {
  providedIn: 'root',
  factory: () => environment.enMantenimiento,
});

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Toasts, Confirmacion, ErrorCarga, PantallaMantenimiento],
  host: { '(window:load)': 'actualizarColorDelNavegador()' },
  template: `
    @if (enMantenimiento) {
      <app-pantalla-mantenimiento />
    } @else {
      <router-outlet /><app-toasts /><app-confirmacion /><app-error-carga />
    }
  `,
})
export class App {
  protected readonly enMantenimiento = inject(MODO_MANTENIMIENTO);
  private readonly documento = inject(DOCUMENT);
  private readonly personalizacion = inject(PersonalizacionService);

  constructor() {
    effect(onCleanup => {
      const raiz = this.documento.documentElement;
      const paleta = paletaPersonal(this.personalizacion.preferencias().color);
      delete raiz.dataset['tema'];
      for (const [token, valor] of Object.entries(paleta)) raiz.style.setProperty(token, valor);
      this.actualizarColorDelNavegador();
      onCleanup(() => { for (const token of Object.keys(paleta)) raiz.style.removeProperty(token); });
    });
  }

  protected actualizarColorDelNavegador(): void {
    const raiz = this.documento.documentElement;
    const fondo = this.documento.defaultView?.getComputedStyle(raiz).getPropertyValue('--superficie').trim();
    if (fondo) this.documento.querySelector('meta[name="theme-color"]')?.setAttribute('content', fondo);
  }
}
