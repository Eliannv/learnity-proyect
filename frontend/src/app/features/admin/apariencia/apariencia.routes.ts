import { Routes } from '@angular/router';

/** Apariencia y marca global (color atmosférico y logotipo). Se monta bajo `admin/apariencia`. */
export const rutasAdminApariencia: Routes = [
  {
    path: '',
    title: 'Apariencia y marca · MOOC - MMO',
    data: { seccion: 'Apariencia y marca' },
    loadComponent: () => import('./paginas/apariencia/apariencia').then((m) => m.AdminApariencia),
  },
];
