import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Banda atmosférica de las cabeceras del sitio público y de la vista Estudiante: degradado plum → violeta del MMO con
 * el patrón floral encima. Dos zonas: lo proyectado por defecto va a la izquierda (titular, texto) y lo marcado con
 * `bandaDerecha` a la derecha (controles, tarjeta). `compacta` (por defecto) es la cabecera de página; `false`, el hero.
 */
@Component({
  selector: 'app-banda-cabecera',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.amplia]': '!compacta()' },
  template: `
    <img class="floral" src="/img/login-patron-floral.jpg" alt="" aria-hidden="true" />
    <div class="contenedor interior">
      <div class="izquierda"><ng-content /></div>
      <div class="derecha"><ng-content select="[bandaDerecha]" /></div>
    </div>
  `,
  styleUrl: './banda-cabecera.scss',
})
export class BandaCabecera {
  readonly compacta = input(true);
}
