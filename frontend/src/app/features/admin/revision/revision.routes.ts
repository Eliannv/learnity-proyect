import { Routes } from '@angular/router';

export const rutasRevision: Routes = [
  {
    path: '',
    title: 'Revisión de cursos · MOOC - MMO',
    data: { seccion: 'Revisión de cursos' },
    loadComponent: () =>
      import('./paginas/revision-cursos/revision-cursos').then((m) => m.RevisionCursos),
  },
  {
    path: ':id',
    title: 'Revisión de curso · MOOC - MMO',
    data: { seccion: 'Revisión de cursos' },
    loadComponent: () =>
      import('./paginas/revision-curso/revision-curso').then((m) => m.RevisionCurso),
  },
];

export const revisionRoutes = rutasRevision;
