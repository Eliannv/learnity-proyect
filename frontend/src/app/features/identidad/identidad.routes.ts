import { Routes } from '@angular/router';

import { autenticadoGuard, enlaceCorreoLegadoGuard, invitadoGuard, perfilEstudianteGuard } from '../../core/auth/guards';

/** Cada export se monta en app.routes.ts bajo su URL; las rutas hijas usan path vacío. */

export const rutasLogin: Routes = [
  {
    path: '',
    canActivate: [invitadoGuard],
    title: 'Iniciar sesión · MOOC - MMO',
    loadComponent: () => import('./paginas/login/login').then((m) => m.Login),
  },
];

export const rutasRegistro: Routes = [
  {
    path: '',
    canActivate: [invitadoGuard],
    title: 'Crear cuenta · MOOC - MMO',
    loadComponent: () => import('./paginas/registro/registro').then((m) => m.Registro),
  },
];

export const rutasRecuperar: Routes = [
  {
    path: '',
    canActivate: [invitadoGuard],
    title: 'Recuperar contraseña · MOOC - MMO',
    loadComponent: () => import('./paginas/recuperar/recuperar').then((m) => m.Recuperar),
  },
];

export const rutasRestablecer: Routes = [
  {
    path: '',
    title: 'Crear nueva contraseña · MOOC - MMO',
    loadComponent: () =>
      import('./paginas/restablecer/restablecer').then((m) => m.Restablecer),
  },
];

/** Confirmación del cambio de correo: pública, con o sin sesión y para cualquier rol (/confirmar-correo#token=…). */
export const rutasConfirmarCorreo: Routes = [
  {
    path: '',
    title: 'Confirmar nuevo correo · MOOC - MMO',
    loadComponent: () =>
      import('./paginas/confirmar-correo/confirmar-correo').then((m) => m.ConfirmarCorreo),
  },
];

/** Perfil del Estudiante (/perfil). */
export const rutasPerfilEstudiante: Routes = [
  {
    path: '',
    // El enlace antiguo (/perfil?confirmarCorreo=…) se lleva a /confirmar-correo antes de exigir sesión o rol.
    canActivate: [enlaceCorreoLegadoGuard, autenticadoGuard, perfilEstudianteGuard],
    title: 'Mi perfil · MOOC - MMO',
    data: { marco: 'pagina' },
    loadComponent: () =>
      import('./paginas/ajustes-perfil/ajustes-perfil').then((m) => m.AjustesPerfil),
  },
];

/** Mi perfil de Docente y Administrador, dentro de su panel (docente/perfil y admin/perfil). */
export const rutasAjustesPerfil: Routes = [
  {
    path: '',
    title: 'Mi perfil · MOOC - MMO',
    data: { seccion: 'Mi perfil' },
    loadComponent: () =>
      import('./paginas/ajustes-perfil/ajustes-perfil').then((m) => m.AjustesPerfil),
  },
];
