import { computed, signal } from '@angular/core';

export const MAX_FILAS = 10;

export const lineasLimpias = (texto: unknown): string[] =>
  typeof texto === 'string' ? texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean) : [];

/**
 * Filas editables de una lista (objetivos, requisitos). El FormControl sigue guardando un texto con una línea
 * por ítem; esta clase solo mantiene las filas visibles, incluidas las que aún están vacías.
 */
export class ListaFilas {
  readonly filas = signal<string[]>([]);
  readonly total = computed(() => lineasLimpias(this.filas().join('\n')).length);

  constructor(private readonly minimas: number) {
    this.filas.set(this.rellenar([]));
  }

  /** Texto del FormControl: una línea por fila con contenido. */
  texto(): string {
    return lineasLimpias(this.filas().join('\n')).join('\n');
  }

  /** Adopta un texto llegado desde fuera del formulario (carga, guardado); ignora el que ya refleja las filas. */
  adoptar(texto: unknown): void {
    if (this.texto() === lineasLimpias(texto).join('\n')) return;
    this.filas.set(this.rellenar(lineasLimpias(texto)));
  }

  editar(indice: number, valor: string): void {
    this.filas.update((f) => f.map((v, i) => (i === indice ? valor : v)));
  }

  anadir(): void {
    this.filas.update((f) => (f.length < MAX_FILAS ? [...f, ''] : f));
  }

  quitar(indice: number): void {
    this.filas.update((f) => f.filter((_, i) => i !== indice));
  }

  private rellenar(filas: string[]): string[] {
    return filas.concat(Array<string>(Math.max(0, this.minimas - filas.length)).fill(''));
  }
}
