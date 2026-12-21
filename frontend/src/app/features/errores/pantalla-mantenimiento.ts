import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { Logo } from '../../shared/ui/marca/logo';

/** Pantalla única que sustituye a toda la aplicación mientras `environment.enMantenimiento` es true. */
@Component({
  selector: 'app-pantalla-mantenimiento',
  imports: [LucideAngularModule, Logo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <main class="fondo">
      <img class="floral" src="/img/login-patron-floral.jpg" alt="" aria-hidden="true" />
      <section class="tarjeta" aria-labelledby="titulo-mantenimiento">
        <div class="marca">
          <app-logo [tamano]="36" [soloIcono]="true" />
          <span>MOOC - MMO</span>
        </div>
        <p class="pildora" role="status"><lucide-icon name="wrench" [size]="16" aria-hidden="true" /> Plataforma en mantenimiento</p>
        <h1 id="titulo-mantenimiento">Estamos realizando mejoras en la plataforma</h1>
        <p>
          Estamos actualizando los cursos y preparando la nueva versión oficial de MOOC - MMO. Tu cuenta y tu progreso
          están seguros; muy pronto volveremos a estar disponibles.
        </p>
        <footer>Movimiento de Mujeres de El Oro · Machala, Ecuador</footer>
      </section>
    </main>
  `,
  styles: `
    :host { display: block; }
    .fondo {
      position: relative;
      display: grid;
      place-items: center;
      min-height: 100dvh;
      padding: 24px 16px;
      overflow: clip;
      background: linear-gradient(135deg, var(--cabecera-oscura), var(--acento));
    }
    .floral {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.25;
      mix-blend-mode: screen;
      pointer-events: none;
    }
    .tarjeta {
      position: relative;
      display: grid;
      gap: 16px;
      justify-items: start;
      width: 100%;
      max-width: 520px;
      padding: 32px;
      border: 1px solid var(--borde);
      border-radius: var(--radio-lg);
      background: var(--superficie);
      color: var(--tinta);
      font-family: var(--fuente);
      animation: entrada 400ms var(--curva-salida);
    }
    .marca { display: flex; align-items: center; gap: 10px; font-weight: 700; color: var(--acento); }
    .pildora {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin: 0;
      padding: 4px 12px;
      border-radius: 999px;
      background: var(--pill-aviso-fondo);
      color: var(--pill-aviso-tinta);
      font-size: 14px;
      font-weight: 600;
    }
    h1 { margin: 0; font-family: var(--fuente-display); font-size: clamp(26px, 5vw, 34px); line-height: 1.2; }
    p { margin: 0; line-height: 1.6; color: var(--tinta-2); }
    footer { width: 100%; padding-top: 16px; border-top: 1px solid var(--borde); font-size: 14px; color: var(--tinta-3); }
    @keyframes entrada { from { opacity: 0; transform: translateY(12px); } }
    @media (prefers-reduced-motion: reduce) { .tarjeta { animation: none; } }
    @media (max-width: 480px) { .tarjeta { padding: 24px 20px; } }
  `,
})
export class PantallaMantenimiento {}
