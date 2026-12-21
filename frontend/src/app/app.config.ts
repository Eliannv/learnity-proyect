import { registerLocaleData } from '@angular/common';
import localeEs from '@angular/common/locales/es';
import {
  ApplicationConfig,
  LOCALE_ID,
  importProvidersFrom,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withInterceptors, withXsrfConfiguration } from '@angular/common/http';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling, withNavigationErrorHandler } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';

import { MODO_MANTENIMIENTO } from './app';
import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth.interceptor';
import { AuthService } from './core/auth/auth.service';
import { ErrorCargaService, esErrorDeCarga } from './core/navegacion/error-carga';
import { ICONOS } from './shared/ui/marca/iconos';

// Fechas («28 oct 2026») y decimales («4,5») en español en todos los pipes.
registerLocaleData(localeEs);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'es' },
    provideRouter(
      routes,
      withComponentInputBinding(),
      withInMemoryScrolling({ scrollPositionRestoration: 'top', anchorScrolling: 'enabled' }),
      // Si una sección no se puede descargar, se avisa en vez de dejar la página en blanco.
      withNavigationErrorHandler((evento) => {
        if (esErrorDeCarga(evento.error)) inject(ErrorCargaService).fallo(evento.url);
      }),
    ),
    provideHttpClient(
      withInterceptors([authInterceptor]),
      // Protección CSRF: copia la cookie XSRF-TOKEN del backend en el encabezado X-XSRF-TOKEN (POST/PUT/DELETE).
      withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }),
    ),
    // Antes de la primera navegación: recupera la sesión con la cookie (en mantenimiento no toca la API).
    provideAppInitializer(() => (inject(MODO_MANTENIMIENTO) ? undefined : inject(AuthService).restaurarSesion())),
    importProvidersFrom(LucideAngularModule.pick(ICONOS)),
  ],
};
