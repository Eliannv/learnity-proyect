import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { BarraProgreso } from '../../../shared/ui/datos/barra-progreso';

/** Barra superior compacta del aula: volver al curso, título del curso y el avance real del estudiante. */
@Component({
  selector: 'app-barra-aula',
  imports: [RouterLink, LucideAngularModule, BarraProgreso],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="volver" [routerLink]="['/cursos', cursoId()]">
      <lucide-icon name="chevron-left" [size]="18" aria-hidden="true" />
      <span>Volver al curso</span>
    </a>
    <p class="titulo" [title]="titulo()">{{ titulo() }}</p>
    <div class="progreso">
      <span class="num">Progreso: {{ progresoPct() }}% completado ({{ completadas() }} de {{ total() }} lecciones)</span>
      <app-barra-progreso [valor]="progresoPct()" />
    </div>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center;
      gap: 24px;
      min-height: 56px;
      padding: 8px 24px;
      background: var(--cabecera-oscura);
      color: var(--sobre-acento);
      border-bottom: 1px solid rgb(255 255 255 / 12%);
      /* Sobre la banda oscura la barra de progreso (compartida) se pinta con Marigold; solo su pista, no hay texto encima. */
      --acento: var(--marigold);
      --acento-pista: rgb(255 255 255 / 22%);
    }
    .volver {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 6px 10px 6px 4px;
      border-radius: var(--radio-sm);
      color: var(--detalle-en-banda);
      font-size: 14px;
      font-weight: 600;
      white-space: nowrap;
      &:hover { background: rgb(255 255 255 / 12%); color: var(--sobre-acento); }
    }
    .titulo {
      margin: 0;
      overflow: hidden;
      font-size: 15px;
      font-weight: 600;
      color: var(--sobre-acento);
      text-align: center;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .progreso {
      display: flex;
      align-items: center;
      gap: 12px;
      font-size: 13px;
      color: var(--cabecera-oscura-2);
    }
    app-barra-progreso { width: 140px; }
    @media (max-width: 900px) {
      :host { grid-template-columns: auto minmax(0, 1fr); gap: 4px 12px; padding: 8px 12px; }
      .titulo { text-align: left; }
      .progreso { grid-column: 1 / -1; padding-left: 4px; }
      app-barra-progreso { flex: 1; width: auto; }
    }
  `,
})
export class BarraAula {
  readonly cursoId = input.required<number>();
  readonly titulo = input.required<string>();
  readonly progresoPct = input.required<number>();
  readonly completadas = input.required<number>();
  readonly total = input.required<number>();
}
