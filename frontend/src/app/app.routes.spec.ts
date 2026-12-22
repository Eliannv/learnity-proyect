import { Route, Routes } from '@angular/router';
import { routes } from './app.routes';

/** Aplana el árbol de rutas (resolviendo loadChildren y loadComponent) en una línea por ruta. */
async function describir(rutas: Routes, prefijo = ''): Promise<string[]> {
  const lineas: string[] = [];
  for (const ruta of rutas) {
    const url = [prefijo, ruta.path ?? ''].filter(Boolean).join('/');
    if (!esContenedor(ruta)) lineas.push(await linea(ruta, url));
    if (ruta.children) lineas.push(...(await describir(ruta.children, url)));
    if (ruta.loadChildren) {
      const hijas = (await ruta.loadChildren()) as unknown as Routes | { default: Routes };
      lineas.push(...(await describir(Array.isArray(hijas) ? hijas : hijas.default, url)));
    }
  }
  return lineas;
}

/** Una ruta que solo agrupa con loadChildren no aporta nada propio: sus hijas llevan los atributos. */
function esContenedor(ruta: Route): boolean {
  return !!ruta.loadChildren && !ruta.component && !ruta.title && !ruta.data && !ruta.canActivate && !ruta.canMatch;
}

async function linea(ruta: Route, url: string): Promise<string> {
  const partes = [`/${url}`];
  if (ruta.pathMatch) partes.push(`match=${ruta.pathMatch}`);
  if (ruta.redirectTo !== undefined) partes.push(`redirige=${ruta.redirectTo}`);
  if (ruta.title) partes.push(`titulo=${ruta.title}`);
  if (ruta.data) partes.push(`data=${JSON.stringify(ruta.data)}`);
  if (ruta.canMatch) partes.push(`canMatch=${ruta.canMatch.length}`);
  if (ruta.canActivate) partes.push(`canActivate=${ruta.canActivate.map(nombreGuard).join('+')}`);
  if (ruta.component) partes.push(`layout=${limpiar(ruta.component.name)}`);
  if (ruta.loadComponent) {
    const componente = (await ruta.loadComponent()) as { name: string };
    partes.push(`pagina=${limpiar(componente.name)}`);
  }
  return partes.join(' | ');
}

// El empaquetado antepone "_" a los nombres de clase.
function limpiar(nombre: string): string {
  return nombre.replace(/^_/, '');
}

// rolGuard(rol) devuelve una función anónima: el rol queda fijado en data.rol de la misma ruta.
function nombreGuard(guard: unknown): string {
  return (guard as { name: string }).name || 'rolGuard';
}

// Rutas activas de Sprint 2 y Sprint 3; evaluaciones y administración futura siguen ocultas.
const ESPERADO: string[] = [
  '/login | titulo=Iniciar sesión · MOOC - MMO | canActivate=invitadoGuard | pagina=Login',
  '/registro | titulo=Crear cuenta · MOOC - MMO | canActivate=invitadoGuard | pagina=Registro',
  '/recuperar-contrasena | titulo=Recuperar contraseña · MOOC - MMO | canActivate=invitadoGuard | pagina=Recuperar',
  '/restablecer-contrasena | titulo=Crear nueva contraseña · MOOC - MMO | pagina=Restablecer',
  '/confirmar-correo | titulo=Confirmar nuevo correo · MOOC - MMO | pagina=ConfirmarCorreo',
  '/ | layout=LayoutSitio',
  '/ | match=full | titulo=Inicio · MOOC - MMO | canMatch=1 | pagina=InicioEstudiante',
  '/ | match=full | titulo=MOOC - MMO · Cursos en línea | pagina=Inicio',
  '/cursos | titulo=Catálogo de cursos · MOOC - MMO | pagina=Catalogo',
  '/cursos/:id | titulo=Detalle del curso · MOOC - MMO | pagina=DetalleCurso',
  '/mi-aprendizaje | titulo=Mi aprendizaje · MOOC - MMO | canActivate=rolGuard | pagina=MiAprendizaje',
  '/aprender/:cursoId/:leccionId | titulo=Lección · MOOC - MMO | canActivate=rolGuard | pagina=SeguimientoCurso',
  '/perfil | titulo=Mi perfil · MOOC - MMO | data={"marco":"pagina"} | canActivate=enlaceCorreoLegadoGuard+autenticadoGuard+perfilEstudianteGuard | pagina=AjustesPerfil',
  '/docente | data={\"rol\":\"DOCENTE\"} | canActivate=rolGuard | layout=LayoutPanel',
  '/docente | match=full | redirige=cursos',
  '/docente/cursos | titulo=Mis cursos · MOOC - MMO | data={\"seccion\":\"Mis cursos\"} | pagina=MisCursosDocente',
  '/docente/cursos/:id/editar | titulo=Editar curso · MOOC - MMO | data={\"seccion\":\"Constructor de curso\"} | pagina=EditorCurso',
  '/docente/estudiantes | titulo=Estudiantes del curso · MOOC - MMO | data={\"seccion\":\"Estudiantes\"} | pagina=EstudiantesCurso',
  '/docente/resenas | titulo=Reseñas · MOOC - MMO | data={\"seccion\":\"Reseñas\"} | pagina=ResenasDocente',
  '/docente/analiticas | titulo=Analíticas · MOOC - MMO | data={\"seccion\":\"Analíticas\"} | pagina=AnaliticasDocente',
  '/docente/perfil | titulo=Mi perfil · MOOC - MMO | data={\"seccion\":\"Mi perfil\"} | pagina=AjustesPerfil',
  '/admin | data={\"rol\":\"ADMIN\"} | canActivate=rolGuard | layout=LayoutPanel',
  '/admin | match=full | redirige=resumen',
  '/admin/resumen | titulo=Resumen · MOOC - MMO | data={"seccion":"Resumen"} | pagina=AdminResumen',
  '/admin/usuarios | titulo=Usuarios · MOOC - MMO | data={"seccion":"Usuarios"} | pagina=AdminUsuarios',
  '/admin/solicitudes | titulo=Solicitudes de docente · MOOC - MMO | data={\"seccion\":\"Solicitudes de docente\"} | pagina=Solicitudes',
  '/admin/revision | titulo=Revisión de cursos · MOOC - MMO | data={\"seccion\":\"Revisión de cursos\"} | pagina=RevisionCursos',
  '/admin/revision/:id | titulo=Revisión de curso · MOOC - MMO | data={\"seccion\":\"Revisión de cursos\"} | pagina=RevisionCurso',
  '/admin/categorias | titulo=Categorías · MOOC - MMO | data={\"seccion\":\"Categorías\"} | pagina=Categorias',
  '/admin/resenas | titulo=Reseñas · MOOC - MMO | data={\"seccion\":\"Reseñas\"} | pagina=ModeracionResenas',
  '/admin/apariencia | titulo=Apariencia y marca · MOOC - MMO | data={"seccion":"Apariencia y marca"} | pagina=AdminApariencia',
  '/admin/accesos | titulo=Accesos · MOOC - MMO | data={"seccion":"Accesos"} | pagina=AdminAccesos',
  '/admin/auditoria | titulo=Auditoría · MOOC - MMO | data={"seccion":"Auditoría"} | pagina=AdminAuditoria',
  '/admin/alertas | titulo=Alertas de seguridad · MOOC - MMO | data={"seccion":"Alertas de seguridad"} | pagina=AdminAlertas',
  '/admin/sesiones | titulo=Sesiones y base de datos · MOOC - MMO | data={"seccion":"Sesiones y base de datos"} | pagina=AdminSesiones',
  '/admin/perfil | titulo=Mi perfil · MOOC - MMO | data={\"seccion\":\"Mi perfil\"} | pagina=AjustesPerfil',
  '/acceso-denegado | layout=LayoutSitio',
  '/acceso-denegado | titulo=Acceso denegado · MOOC - MMO | data={"tipo":"403"} | pagina=PaginaError',
  '/** | layout=LayoutSitio',
  '/** | titulo=Página no encontrada · MOOC - MMO | data={"tipo":"404"} | pagina=PaginaError',
];

describe('árbol de rutas', () => {
  // Importa todos los componentes perezosos de la app: tarda 4-5 s y el límite por defecto (5 s) lo volvía intermitente.
  it('conserva URLs, guards, títulos, data y redirecciones', async () => {
    const actual = await describir(routes);
    expect(actual).toEqual(ESPERADO);
  }, 20_000);
});
