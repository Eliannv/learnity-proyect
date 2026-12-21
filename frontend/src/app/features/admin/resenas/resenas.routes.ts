import { Routes } from '@angular/router';

/** Reseñas y moderación del administrador. Se monta bajo `admin/resenas`. */
export const rutasAdminResenas: Routes = [
  {
    path: '',
    title: 'Reseñas · MOOC - MMO',
    data: { seccion: 'Reseñas' },
    loadComponent: () => import('./paginas/moderacion/moderacion').then((m) => m.ModeracionResenas),
  },
];
