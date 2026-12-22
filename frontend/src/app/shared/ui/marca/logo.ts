import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { PersonalizacionService } from '../../../core/auth/personalizacion.service';

/**
 * Marca oficial MOOC - MMO (Movimiento de Mujeres de El Oro).
 * Respeta el logotipo institucional que el administrador configuró para toda la plataforma (migración 046);
 * por defecto muestra el isotipo vectorial oficial exportado de Pencil (`logo-mmo.svg` / `logo-mmo-claro.svg`).
 */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="logo" [class.claro]="claro()" [style.--logo-alto.px]="altoImagen()">
      @if (personalizacion.logo(); as logo) {
        <img class="logo-personalizado" [class.solo-icono]="soloIcono()" [src]="logo" alt="Logotipo personalizado" />
      } @else {
        <img
          class="marca-svg"
          [src]="claro() ? '/img/logo-mmo-claro.svg' : '/img/logo-mmo.svg'"
          alt=""
          aria-hidden="true"
          width="114"
          height="48"
          decoding="async"
        />
        @if (!soloIcono()) {
          <span class="separador" aria-hidden="true"></span>
          <span class="nombre">MOOC - MMO</span>
        }
      }
      @if (etiqueta()) {
        <span class="rol">{{ etiqueta() }}</span>
      }
    </span>
  `,
  styles: `
    .logo {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      color: var(--tinta);
      font-family: var(--fuente);
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1;
      white-space: nowrap;
    }
    .logo-personalizado {
      display: block;
      max-width: 120px;
      width: auto;
      height: calc(var(--logo-alto, 28px) * 1.15);
      object-fit: contain;
    }
    .logo-personalizado.solo-icono {
      width: var(--logo-alto, 28px);
      height: var(--logo-alto, 28px);
    }
    .marca-svg {
      display: block;
      height: var(--logo-alto, 28px);
      width: auto;
      max-width: none;
      flex-shrink: 0;
    }
    .separador {
      width: 1px;
      height: calc(var(--logo-alto, 28px) * 0.68);
      background: var(--borde-fuerte, var(--borde));
      flex-shrink: 0;
    }
    .nombre {
      font-size: clamp(13px, calc(var(--logo-alto, 28px) * 0.56), 18px);
      font-weight: 700;
      letter-spacing: -0.015em;
      color: var(--tinta);
    }
    .claro {
      color: var(--superficie);
      .separador {
        background: rgb(255 255 255 / 26%);
      }
      .nombre {
        color: var(--superficie);
      }
    }
    .rol {
      margin-left: 2px;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      opacity: 0.85;
    }
  `,
})
export class Logo {
  protected readonly personalizacion = inject(PersonalizacionService);
  readonly tamano = input(24);
  readonly claro = input(false);
  readonly etiqueta = input<string>();
  /** Solo el isotipo MMO (riel cerrado del panel o compacto). */
  readonly soloIcono = input(false);

  protected readonly altoImagen = computed(() => Math.round(this.tamano() * 1.18));
}
