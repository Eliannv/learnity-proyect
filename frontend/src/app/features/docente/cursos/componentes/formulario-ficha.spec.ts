import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { LUCIDE_ICONS, LucideIconProvider } from 'lucide-angular';
import { describe, expect, it, vi } from 'vitest';
import type { CursoDetalle } from '../../../../core/api/contrato';
import type { RecortadorFoto } from '../../../../shared/ui/recortador/recortador-foto';
import { ICONOS } from '../../../../shared/ui/marca/iconos';
import { DocenteCursosApi } from '../cursos.api';
import { FormularioFicha } from './formulario-ficha';

const URL_SUBIDA = '/api/fotos/00000000-0000-4000-8000-000000000000.jpg';

describe('ficha del curso · portada subida', () => {
  function crear(curso: CursoDetalle | null) {
    const subirPortada = vi.fn().mockResolvedValue(URL_SUBIDA);
    TestBed.configureTestingModule({
      providers: [
        { provide: DocenteCursosApi, useValue: { subirPortada } },
        { provide: LUCIDE_ICONS, multi: true, useValue: new LucideIconProvider(ICONOS) },
      ],
    });
    const form = new FormGroup({
      titulo: new FormControl('Curso'), subtitulo: new FormControl(''), descripcion: new FormControl(''),
      categoriaId: new FormControl(1), nivel: new FormControl('PRINCIPIANTE'), portadaUrl: new FormControl(''),
      objetivos: new FormControl(''), requisitos: new FormControl(''),
    });
    const f = TestBed.createComponent(FormularioFicha);
    f.componentRef.setInput('form', form);
    f.componentRef.setInput('curso', curso);
    f.componentRef.setInput('editable', true);
    const cambio = vi.fn();
    const portadaSubida = vi.fn();
    f.componentInstance.cambio.subscribe(cambio);
    f.componentInstance.portadaSubida.subscribe(portadaSubida);
    f.detectChanges();
    return { f, form, cambio, portadaSubida, subirPortada, el: f.nativeElement as HTMLElement };
  }

  const recortador = { recortar: async () => new File(['x'], 'portada-curso.jpg', { type: 'image/jpeg' }) } as RecortadorFoto;
  const guardarRecorte = (f: ReturnType<typeof crear>['f']) =>
    (f.componentInstance as unknown as { guardarRecortePortada(r: RecortadorFoto): Promise<void> }).guardarRecortePortada(recortador);

  it('en un curso ya creado avisa al editor para guardarla, sin dejar la ficha como cambio pendiente', async () => {
    const { f, form, cambio, portadaSubida } = crear({ id: 5 } as CursoDetalle);
    await guardarRecorte(f);
    expect(form.value.portadaUrl).toBe(URL_SUBIDA);
    expect(portadaSubida).toHaveBeenCalledTimes(1);
    expect(cambio).not.toHaveBeenCalled();
  });

  it('en un curso nuevo la deja en el formulario como cambio pendiente', async () => {
    const { f, form, cambio, portadaSubida } = crear(null);
    await guardarRecorte(f);
    expect(form.value.portadaUrl).toBe(URL_SUBIDA);
    expect(cambio).toHaveBeenCalledTimes(1);
    expect(portadaSubida).not.toHaveBeenCalled();
  });

  it('elegir un archivo no marca la ficha como modificada (se puede cancelar el recorte)', () => {
    const { cambio, el } = crear({ id: 5 } as CursoDetalle);
    const entrada = el.querySelector<HTMLInputElement>('input[type="file"]')!;
    entrada.dispatchEvent(new Event('change', { bubbles: true }));
    expect(cambio).not.toHaveBeenCalled();
  });
});

describe('ficha del curso · objetivos y requisitos dinámicos', () => {
  function montar(objetivos = '', requisitos = '') {
    TestBed.configureTestingModule({
      providers: [
        { provide: DocenteCursosApi, useValue: {} },
        { provide: LUCIDE_ICONS, multi: true, useValue: new LucideIconProvider(ICONOS) },
      ],
    });
    const form = new FormGroup({
      titulo: new FormControl('Curso'), subtitulo: new FormControl(''), descripcion: new FormControl(''),
      categoriaId: new FormControl(1), nivel: new FormControl('PRINCIPIANTE'), portadaUrl: new FormControl(''),
      objetivos: new FormControl(objetivos), requisitos: new FormControl(requisitos),
    });
    const f = TestBed.createComponent(FormularioFicha);
    f.componentRef.setInput('form', form);
    f.componentRef.setInput('editable', true);
    const cambio = vi.fn();
    f.componentInstance.cambio.subscribe(cambio);
    f.detectChanges();
    const el = f.nativeElement as HTMLElement;
    const filas = (grupo: 'Objetivo' | 'Requisito') =>
      Array.from(el.querySelectorAll<HTMLInputElement>(`input[aria-label^="${grupo} "]`));
    const escribir = (campo: HTMLInputElement, texto: string) => {
      campo.value = texto;
      campo.dispatchEvent(new Event('input', { bubbles: true }));
      f.detectChanges();
    };
    const pulsar = (texto: string) => {
      Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) => (b.textContent + (b.getAttribute('aria-label') ?? '')).includes(texto))!.click();
      f.detectChanges();
    };
    return { f, form, el, cambio, filas, escribir, pulsar };
  }

  it('arranca con 3 filas de objetivos y sin requisitos, sin marcar la ficha como modificada', () => {
    const { el, filas, cambio, form } = montar();
    expect(filas('Objetivo')).toHaveLength(3);
    expect(filas('Requisito')).toHaveLength(0);
    expect(el.textContent).toContain('0 / mín. 3');
    expect(cambio).not.toHaveBeenCalled();
    expect(form.dirty).toBe(false);
  });

  it('carga los objetivos guardados en filas numeradas sin emitir cambio', () => {
    const { filas, cambio } = montar('Uno\nDos\nTres\nCuatro');
    expect(filas('Objetivo').map((i) => i.value)).toEqual(['Uno', 'Dos', 'Tres', 'Cuatro']);
    expect(cambio).not.toHaveBeenCalled();
  });

  it('escribir en una fila actualiza el control con una línea por objetivo y avisa el cambio', () => {
    const { filas, escribir, form, cambio, el } = montar();
    escribir(filas('Objetivo')[0], 'Aprender HTML');
    escribir(filas('Objetivo')[2], 'Publicar un sitio');
    expect(form.value.objetivos).toBe('Aprender HTML\nPublicar un sitio');
    expect(cambio).toHaveBeenCalled();
    expect(el.textContent).toContain('2 / mín. 3');
  });

  it('añade filas extra de objetivos que se pueden quitar y respeta el máximo de 10', () => {
    const { filas, pulsar, escribir, form, el } = montar();
    for (let i = 0; i < 7; i++) pulsar('Añadir objetivo');
    expect(filas('Objetivo')).toHaveLength(10);
    expect(el.textContent).not.toContain('Añadir objetivo');
    escribir(filas('Objetivo')[9], 'Último');
    pulsar('Quitar objetivo 10');
    expect(filas('Objetivo')).toHaveLength(9);
    expect(form.value.objetivos).toBe('');
  });

  it('los requisitos son un bloque plegado que se expande y se sincroniza con el control', () => {
    const { filas, pulsar, escribir, form } = montar();
    pulsar('Añadir requisito previo');
    expect(filas('Requisito')).toHaveLength(1);
    escribir(filas('Requisito')[0], 'Una computadora');
    expect(form.value.requisitos).toBe('Una computadora');
    pulsar('Quitar requisito 1');
    expect(filas('Requisito')).toHaveLength(0);
    expect(form.value.requisitos).toBe('');
  });

  it('reflejan los cambios externos del formulario (p. ej. al guardar el curso)', () => {
    const { form, f, filas } = montar();
    form.patchValue({ objetivos: 'A\nB\nC', requisitos: 'R1\nR2' });
    f.detectChanges();
    expect(filas('Objetivo').map((i) => i.value)).toEqual(['A', 'B', 'C']);
    expect(filas('Requisito').map((i) => i.value)).toEqual(['R1', 'R2']);
  });
});
