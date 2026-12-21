import { Location, NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { Logo } from '../../../shared/ui/marca/logo';

/**
 * Marco de las pantallas de acceso (Login, Registro, Recuperar y Restablecer contraseña, Confirmar correo).
 * Escritorio: pantalla dividida 55/45 — panel editorial MMO a la izquierda y formulario centrado a la derecha.
 * Teléfono: banda editorial compacta (volver, logo, titular y chips) y el formulario debajo.
 */
@Component({
  selector: 'app-marco-acceso',
  imports: [RouterLink, NgTemplateOutlet, LucideAngularModule, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #marca let-claro>
      <a routerLink="/" class="marca" [class.claro]="claro" aria-label="MOOC - MMO, ir al inicio">
        <app-logo [tamano]="claro ? 26 : 40" [claro]="claro" [soloIcono]="true" />
        <span>Formación &amp; Cursos</span>
      </a>
    </ng-template>

    <div class="pagina">
      <aside class="editorial">
        <img class="floral" src="/img/login-patron-floral.jpg" alt="" width="2000" height="1125" decoding="async" />

        <div class="editorial-contenido">
          <div class="barra-movil solo-movil">
            <button type="button" class="volver" (click)="volver()" aria-label="Volver">
              <lucide-icon name="arrow-left" [size]="22" />
            </button>
            <ng-container *ngTemplateOutlet="marca; context: { $implicit: true }" />
          </div>

          <figure class="ilustracion oculto-movil">
            <img src="/img/login-ilustracion-mmo.jpg" alt="" width="2000" height="1500" loading="eager" />
          </figure>

          <div class="titular">
            <h1>
              {{ tituloAntes() }} <span>{{ tituloResaltado() }}</span>
            </h1>
            <p class="descripcion">{{ descripcion() }}</p>
            <ul class="chips solo-movil">
              <li>Cursos gratis</li>
              <li>Tu ritmo</li>
              <li>Con constancia</li>
            </ul>
            <ul class="franja oculto-movil">
              <li>Cursos gratis</li>
              <li>Tu ritmo</li>
              <li>Con constancia</li>
            </ul>
          </div>

          <p class="pie-institucional oculto-movil">
            Movimiento de Mujeres de El Oro · Transformando vidas desde el aprendizaje
          </p>
        </div>

        <svg class="onda-movil solo-movil" viewBox="0 0 390 36" preserveAspectRatio="none" aria-hidden="true">
          <path class="onda-fondo" d="M0 12C70 30 130 0 200 14S330 30 390 8V36H0Z" />
          <path class="onda-frente" d="M0 24C60 8 140 34 215 22S340 8 390 22V36H0Z" />
        </svg>
      </aside>

      <main class="acceso">
        <div class="columna">
          <div class="marca-escritorio oculto-movil">
            <ng-container *ngTemplateOutlet="marca; context: { $implicit: false }" />
          </div>
          <ng-content />
        </div>
      </main>
    </div>
  `,
  styleUrl: './marco-acceso.scss',
})
export class MarcoAcceso {
  private readonly location = inject(Location);
  readonly tituloAntes = input.required<string>();
  readonly tituloResaltado = input.required<string>();
  readonly descripcion = input.required<string>();

  protected volver() {
    this.location.back();
  }
}
