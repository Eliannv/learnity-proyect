import { TestBed } from '@angular/core/testing';
import { LUCIDE_ICONS, LucideIconProvider } from 'lucide-angular';
import { describe, expect, it } from 'vitest';
import type { CursoDetalle } from '../../../../core/api/contrato';
import { ICONOS } from '../../../../shared/ui/marca/iconos';
import { PrevisualizacionCurso } from './previsualizacion-curso';

const CURSO = {
  modulos: [
    {
      id: 1, titulo: 'Fundamentos', orden: 1,
      lecciones: [
        { id: 10, titulo: 'Bienvenida', orden: 1, tipo: 'VIDEO' },
        { id: 11, titulo: 'Guía de apoyo', orden: 2, tipo: 'DOCUMENTO' },
      ],
    },
  ],
} as unknown as CursoDetalle;

function crear(entradas: Record<string, unknown> = {}) {
  TestBed.configureTestingModule({
    providers: [{ provide: LUCIDE_ICONS, multi: true, useValue: new LucideIconProvider(ICONOS) }],
  });
  const f = TestBed.createComponent(PrevisualizacionCurso);
  for (const [k, v] of Object.entries(entradas)) f.componentRef.setInput(k, v);
  f.detectChanges();
  return { f, el: f.nativeElement as HTMLElement };
}

describe('previsualización del curso', () => {
  it('sin datos muestra los textos de reemplazo y el aviso del Paso 2', () => {
    const { el } = crear();
    expect(el.querySelector('.hero h3')?.textContent).toContain('Título de tu curso');
    expect(el.textContent).toContain('Se generará en el Paso 2');
    expect(el.textContent).not.toContain('Requisitos previos');
  });

  it('refleja título, objetivos, requisitos y docente escritos en el formulario', () => {
    const { el } = crear({
      titulo: 'Excel práctico', objetivos: ['Usar fórmulas'], requisitos: ['Una computadora'], docenteNombre: 'Ana Pérez',
    });
    expect(el.querySelector('.hero h3')?.textContent).toContain('Excel práctico');
    expect(el.querySelector('.objetivos')?.textContent).toContain('Usar fórmulas');
    expect(el.querySelector('.requisitos')?.textContent).toContain('Una computadora');
    expect(el.textContent).toContain('Por Ana Pérez');
  });

  it('lista los módulos reales del curso en la ficha pública', () => {
    const { el } = crear({ curso: CURSO });
    expect(el.querySelector('.contenido')?.textContent).toContain('Fundamentos');
    expect(el.textContent).toContain('1 módulo');
  });

  it('la vista interna sigue la lección elegida y vuelve a la pestaña inicial al cambiar de paso', () => {
    const { f, el } = crear({ curso: CURSO, pestanaInicial: 'clases' });
    expect(el.querySelector('.leccion-actual h3')?.textContent).toContain('Bienvenida');
    expect(el.querySelector('.progreso small')?.textContent).toContain('Módulo 1 · 1 de 2');
    el.querySelectorAll<HTMLButtonElement>('.modulo-lista button')[1].click();
    f.detectChanges();
    expect(el.querySelector('.leccion-actual h3')?.textContent).toContain('Guía de apoyo');
    f.componentRef.setInput('pestanaInicial', 'publica');
    f.detectChanges();
    expect(el.querySelector('.hero')).not.toBeNull();
  });

  it('la vista interna sin módulos muestra un estado vacío limpio', () => {
    const { el } = crear({ pestanaInicial: 'clases' });
    expect(el.querySelector('.vacia-clases')).not.toBeNull();
    expect(el.querySelector('.reproductor')).toBeNull();
  });

  it('los botones ilustrativos no se pueden pulsar', () => {
    const { el } = crear();
    const botones = [...el.querySelectorAll<HTMLButtonElement>('.boton-hero, .hero-inscripcion .btn')];
    expect(botones).toHaveLength(3);
    expect(botones.every((b) => b.disabled)).toBe(true);
  });
});
