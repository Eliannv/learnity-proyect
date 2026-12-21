import { ChangeDetectionStrategy, Component, computed, input, linkedSignal, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import type { CursoDetalle } from '../../../../core/api/contrato';
import { Avatar } from '../../../../shared/ui/marca/avatar';

type Pestana = 'publica' | 'clases';
type TipoLeccion = CursoDetalle['modulos'][number]['lecciones'][number]['tipo'];

const NIVELES: Record<string, string> = { PRINCIPIANTE: 'Principiante', INTERMEDIO: 'Intermedio', AVANZADO: 'Avanzado' };
const ICONOS_TIPO: Record<TipoLeccion, string> = { VIDEO: 'video', DOCUMENTO: 'file-text', EVALUACION: 'list-checks' };

/**
 * Previsualización en vivo del curso mientras se edita: la ficha pública tal como la verán las estudiantes
 * y la vista interna de clases. Solo lee: no guarda nada ni navega (los botones son ilustrativos).
 */
@Component({
  selector: 'app-previsualizacion-curso',
  imports: [LucideAngularModule, Avatar],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './previsualizacion-curso.html',
  styleUrl: './previsualizacion-curso.scss',
})
export class PrevisualizacionCurso {
  readonly titulo = input('');
  readonly subtitulo = input('');
  readonly descripcion = input('');
  readonly categoriaNombre = input('');
  readonly nivel = input('PRINCIPIANTE');
  readonly portadaUrl = input('');
  readonly objetivos = input<string[]>([]);
  readonly requisitos = input<string[]>([]);
  readonly docenteNombre = input('');
  readonly docenteFoto = input<string | null>(null);
  readonly curso = input<CursoDetalle | null>(null);
  readonly pestanaInicial = input<Pestana>('publica');

  /** Pestaña visible: arranca en `pestanaInicial` y vuelve a ella cuando el editor cambia de paso. */
  protected readonly pestana = linkedSignal<Pestana>(() => this.pestanaInicial());
  protected readonly leccionElegidaId = signal<number | null>(null);
  protected readonly portadaFallida = linkedSignal(() => {
    this.portadaUrl();
    return false;
  });

  protected readonly modulos = computed(() => this.curso()?.modulos ?? []);
  protected readonly nivelTexto = computed(() => NIVELES[this.nivel()] ?? 'Principiante');
  protected readonly docente = computed(() => this.docenteNombre().trim() || 'tu nombre');
  protected readonly inicial = computed(() => this.docenteNombre().trim().charAt(0).toUpperCase() || 'D');
  protected readonly parrafos = computed(() => this.descripcion().split(/\r?\n/).map((p) => p.trim()).filter(Boolean));

  /** Lección que se «reproduce»: la elegida en la lista o, si no hay, la primera del curso. */
  protected readonly actual = computed(() => {
    const buscar = (id: number | null) => {
      for (const modulo of this.modulos()) {
        const indice = modulo.lecciones.findIndex((l) => id === null || l.id === id);
        if (indice >= 0) return { modulo, leccion: modulo.lecciones[indice], posicion: indice + 1 };
      }
      return null;
    };
    return buscar(this.leccionElegidaId()) ?? buscar(null);
  });
  protected readonly progreso = computed(() => {
    const a = this.actual();
    return a ? Math.round((a.posicion / a.modulo.lecciones.length) * 100) : 0;
  });

  protected icono(tipo: TipoLeccion): string {
    return ICONOS_TIPO[tipo];
  }
}
