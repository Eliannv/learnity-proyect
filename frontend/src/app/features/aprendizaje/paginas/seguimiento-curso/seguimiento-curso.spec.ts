import { importProvidersFrom } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { describe, expect, it, vi } from 'vitest';
import type { DetalleAprendizaje } from '../../../../core/api/contrato';
import { ICONOS } from '../../../../shared/ui/marca/iconos';
import { CatalogoApi } from '../../../catalogo/catalogo.api';
import { ContenidoApi } from '../../../contenido/contenido.api';
import { AprendizajeApi } from '../../aprendizaje.api';
import { SeguimientoCurso } from './seguimiento-curso';

const recurso = { id: 5, titulo: 'Guía de ejercicios', archivoId: 77, tipo: 'PDF', nombreOriginal: 'guia.pdf', tamanoBytes: 2048 };

function detalle(leccion: Record<string, unknown>): DetalleAprendizaje {
  return {
    curso: { id: 1, titulo: 'Derechos de las mujeres', subtitulo: null, docente: 'Rosa Vera', nivel: 'PRINCIPIANTE', categoria: { nombre: 'Derechos' } },
    inscripcion: { progresoPct: 50, estado: 'ACTIVA', ultimaLeccionId: 10 },
    totalLecciones: 2,
    leccionesCompletadas: 1,
    suspendido: false,
    modulos: [{
      id: 1, orden: 1, titulo: 'Introducción',
      lecciones: [{
        id: 10, orden: 1, titulo: 'Bienvenida', tipo: 'DOCUMENTO', archivoId: null, youtubeVideoId: null,
        evaluacionId: null, recursos: [], progreso: { segundosVistos: 0, completada: false }, ...leccion,
      }],
    }],
  } as unknown as DetalleAprendizaje;
}

async function montar(datos: DetalleAprendizaje, pestana?: string) {
  TestBed.configureTestingModule({
    imports: [SeguimientoCurso],
    providers: [
      provideRouter([]),
      importProvidersFrom(LucideAngularModule.pick(ICONOS)),
      { provide: AprendizajeApi, useValue: { detalle: vi.fn().mockResolvedValue(datos) } },
      { provide: CatalogoApi, useValue: {} },
      { provide: ContenidoApi, useValue: { descargarPdf: vi.fn().mockRejectedValue(new Error('sin red')) } },
    ],
  });
  const fixture = TestBed.createComponent(SeguimientoCurso);
  fixture.componentRef.setInput('cursoId', '1');
  fixture.componentRef.setInput('leccionId', '10');
  if (pestana) fixture.componentRef.setInput('pestana', pestana);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  return fixture;
}

describe('Aula: seguimiento del curso', () => {
  it('muestra la barra superior con «Volver al curso» y el progreso real', async () => {
    const el = (await montar(detalle({}))).nativeElement as HTMLElement;
    const volver = el.querySelector('.barra-aula a.volver') as HTMLAnchorElement;
    expect(volver.getAttribute('href')).toBe('/cursos/1');
    expect(el.querySelector('.barra-aula .progreso')?.textContent).toContain('Progreso: 50% completado (1 de 2 lecciones)');
  });

  it('tiene tres pestañas y «Descripción general» es la de por defecto', async () => {
    const el = (await montar(detalle({}))).nativeElement as HTMLElement;
    const pestanas = [...el.querySelectorAll('[role="tab"]')];
    expect(pestanas.map((p) => p.textContent?.trim())).toEqual(['Descripción general', 'Materiales', 'Reseñas']);
    expect(pestanas[0].getAttribute('aria-selected')).toBe('true');
    expect(el.textContent).toContain('Sobre este curso');
  });

  it('Materiales lista los recursos y el PDF de la lección cuando existen', async () => {
    const el = (await montar(detalle({ archivoId: 77, recursos: [recurso] }), 'materiales')).nativeElement as HTMLElement;
    expect(el.querySelector('app-recursos-estudiante')?.textContent).toContain('Guía de ejercicios');
    expect(el.querySelector('.descargar-pdf')?.textContent).toContain('Descargar PDF de la lección');
    expect(el.querySelector('.sin-materiales')).toBeNull();
  });

  it('Materiales avisa con claridad cuando la lección no tiene nada que descargar', async () => {
    const el = (await montar(detalle({}), 'materiales')).nativeElement as HTMLElement;
    expect(el.querySelector('.sin-materiales')?.textContent).toContain('no tiene materiales');
    expect(el.querySelector('app-recursos-estudiante')).toBeNull();
    expect(el.querySelector('.descargar-pdf')).toBeNull();
  });

  it('las flechas del teclado recorren las pestañas y actualizan ?pestana=', async () => {
    const fixture = await montar(detalle({}));
    const navegar = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const tablist = (fixture.nativeElement as HTMLElement).querySelector('[role="tablist"]')!;
    tablist.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(navegar.mock.calls.at(-1)![1]).toMatchObject({ queryParams: { pestana: 'materiales' } });
    tablist.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    expect(navegar.mock.calls.at(-1)![1]).toMatchObject({ queryParams: { pestana: 'resenas' } });
  });

  it('las migas llegan hasta el módulo y la lección', async () => {
    const el = (await montar(detalle({}))).nativeElement as HTMLElement;
    const migas = [...el.querySelectorAll('nav.migas > a, nav.migas > span')].map((n) => n.textContent?.trim());
    expect(migas).toEqual(['Mi aprendizaje', 'Derechos de las mujeres', 'Módulo 1', 'Lección 1']);
  });

  it('«Compartir» abre el modal de compartir con la URL pública del curso', async () => {
    const fixture = await montar(detalle({}));
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('app-modal-compartir')).toBeNull();
    (el.querySelector('.acciones-aula button') as HTMLButtonElement).click();
    fixture.detectChanges();
    const enlace = el.querySelector('app-modal-compartir input') as HTMLInputElement;
    expect(enlace.value).toBe(`${window.location.origin}/cursos/1`);
  });
});
