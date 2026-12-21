import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import type { CursoDetalle, ProblemaCampo } from '../../../../core/api/contrato';

const CAMPOS_FICHA = ['titulo', 'subtitulo', 'descripcion', 'categoriaId', 'nivel', 'portadaUrl', 'requisitos'];

interface GrupoRevision {
  etiqueta: string;
  pendientes: ProblemaCampo[];
}

@Component({
  selector: 'app-panel-publicacion',
  imports: [RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './panel-publicacion.html',
  styleUrl: './panel-publicacion.scss',
})
export class PanelPublicacion {
  readonly curso = input.required<CursoDetalle>();
  readonly deshabilitado = input(false);
  readonly enviar = output<void>();
  readonly irAPaso = output<1 | 2>();

  /** Publicado: se edita sin volver a revisión, así que no hay nada que enviar. */
  protected readonly publicado = computed(() => this.curso().estado === 'PUBLICADO');
  protected readonly problemas = computed(() => this.curso().validacion.problemas);
  private readonly lecciones = computed(() => this.curso().modulos.flatMap((m) => m.lecciones));
  protected readonly totalVideos = computed(() => this.lecciones().filter((l) => l.tipo === 'VIDEO').length);
  /** PDF subidos: el de cada documento y el material de apoyo de los vídeos. */
  protected readonly totalPdf = computed(() => this.lecciones().filter((l) => l.archivo !== null).length);
  protected readonly totalEvaluaciones = computed(() => this.lecciones().filter((l) => l.tipo === 'EVALUACION').length);

  /** Lista de comprobación: tres áreas, cada una con sus pendientes reales según la validación del servidor. */
  protected readonly grupos = computed<GrupoRevision[]>(() => {
    const c = this.curso();
    const de = (filtro: (campo: string) => boolean) => this.problemas().filter((p) => filtro(p.campo));
    const modulos = de((campo) => campo.startsWith('modulos'));
    return [
      { etiqueta: 'Información básica y portada', pendientes: de((campo) => CAMPOS_FICHA.includes(campo)) },
      {
        etiqueta: `${c.objetivos.length} objetivos de aprendizaje`,
        pendientes: de((campo) => campo === 'objetivos'),
      },
      {
        etiqueta: c.modulos.length ? `Contenido de ${c.modulos.length === 1 ? 'el módulo' : `los ${c.modulos.length} módulos`} completo` : 'Contenido de los módulos',
        pendientes: modulos,
      },
    ];
  });

  protected pasoDe(problema: ProblemaCampo): 1 | 2 {
    return problema.campo.startsWith('modulos') ? 2 : 1;
  }
}
