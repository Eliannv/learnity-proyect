import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Logo } from '../../shared/ui/marca/logo';
import { InfoInstitucional, type SeccionInformativa } from './info-institucional';

/**
 * Footer MOOC - MMO (banda oscura plum-900 con logo oficial claro y el patrón floral del MMO muy tenue).
 *  - público (visitante): Cuenta → Iniciar sesión, Crear cuenta, Ayuda
 *  - autenticado (estudiante, docente y administrador): Cuenta → Ver mi perfil, Ayuda
 * Dirección, correo y redes verificados en mmoecuador.org (nunca la dirección de la Casa de Acogida).
 */
@Component({
  selector: 'app-footer-sitio',
  imports: [RouterLink, Logo, InfoInstitucional],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer>
      <img class="floral" src="/img/login-patron-floral.jpg" alt="" aria-hidden="true" loading="lazy" />
      <div class="contenedor interior">
        <div class="marca">
          <a class="marca-pie" routerLink="/" aria-label="MOOC - MMO, inicio">
            <app-logo [tamano]="30" [claro]="true" />
          </a>
          <p>
            Movimiento de Mujeres de El Oro · Av. Bolívar Madero Vargas, Machala, Ecuador.
            Caminamos hacia la equidad, unidas en la diversidad.
          </p>
          <a class="correo-pie" href="mailto:movimientodemujeresdeeloro@gmail.com">movimientodemujeresdeeloro@gmail.com</a>
        </div>
        <nav class="columnas" aria-label="Enlaces del pie de página">
          <div>
            <h4>Plataforma</h4>
            <a routerLink="/cursos">Explorar cursos</a>
            <a routerLink="/cursos">Categorías</a>
            <a routerLink="/" fragment="como-funciona" (click)="irAComoFunciona($event)">Cómo funciona</a>
          </div>
          <div>
            <h4>Cuenta</h4>
            @if (autenticado()) {
              <a [routerLink]="rutaPerfil()">Ver mi perfil</a>
            } @else {
              <a routerLink="/login">Iniciar sesión</a>
              <a routerLink="/registro">Crear cuenta</a>
            }
            <button type="button" class="enlace-pie" (click)="seccionActiva.set('ayuda')">Ayuda</button>
          </div>
          <div>
            <h4>Institucional</h4>
            <button type="button" class="enlace-pie" (click)="seccionActiva.set('sobre')">Sobre MOOC - MMO</button>
            <button type="button" class="enlace-pie" (click)="seccionActiva.set('privacidad')">Privacidad (LOPDP)</button>
            <button type="button" class="enlace-pie" (click)="seccionActiva.set('contacto')">Contacto</button>
            <a href="https://mmoecuador.org/inicio" target="_blank" rel="noopener noreferrer">Sitio oficial MMO <span aria-hidden="true">↗</span><span class="visualmente-oculto">(se abre en una pestaña nueva)</span></a>
            <a href="https://www.facebook.com/mmo.ec" target="_blank" rel="noopener noreferrer">Facebook <span aria-hidden="true">↗</span><span class="visualmente-oculto">(se abre en una pestaña nueva)</span></a>
            <a href="https://www.tiktok.com/@movimiento.de.muje" target="_blank" rel="noopener noreferrer">TikTok <span aria-hidden="true">↗</span><span class="visualmente-oculto">(se abre en una pestaña nueva)</span></a>
          </div>
        </nav>
      </div>
    </footer>

    @if (seccionActiva(); as seccion) {
      <app-info-institucional [seccion]="seccion" (cerrar)="seccionActiva.set(null)" />
    }
  `,
  styles: `
    /* Cierre del sitio sobre la banda oscura neutra (no azul marino). El patrón floral del MMO queda detrás, casi
       invisible. */
    footer {
      position: relative;
      overflow: hidden;
      background: var(--cabecera-oscura);
      color: var(--sobre-acento);
      padding: 56px 0 32px;
    }
    .floral {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0.1;
      mix-blend-mode: screen;
      pointer-events: none;
    }
    .interior {
      position: relative;
      display: flex;
      justify-content: space-between;
      gap: 48px;
    }
    .marca {
      max-width: 440px;
      p {
        margin-top: 16px;
        font-size: 14px;
        line-height: 1.6;
        color: var(--cabecera-oscura-2);
      }
    }
    .correo-pie {
      display: inline-block;
      margin-top: 8px;
      font-size: 14px;
      color: var(--sobre-acento);
      text-underline-offset: 4px;
      overflow-wrap: anywhere;
    }
    .columnas {
      display: grid;
      grid-template-columns: repeat(3, 180px);
      gap: 32px;
      div {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      h4 {
        font-size: 14px;
        font-weight: 600;
        color: var(--cabecera-oscura-2);
        margin-bottom: 2px;
      }
      a,
      .enlace-pie {
        color: var(--sobre-acento);
        font: inherit;
        font-size: 14px;
        text-align: left;
        background: none;
        border: 0;
        padding: 0;
        cursor: pointer;
        text-underline-offset: 4px;
        &:hover {
          text-decoration: underline;
        }
      }
    }
    .marca-pie {
      display: inline-flex;
      text-decoration: none;
    }
    @media (max-width: 900px) {
      footer {
        padding: 40px 0 24px;
      }
      .interior {
        flex-direction: column;
        gap: 28px;
      }
      .columnas {
        grid-template-columns: 1fr 1fr;
        gap: 24px;
        div {
          gap: 14px;
        }
      }
    }
  `,
})
export class FooterSitio {
  private readonly router = inject(Router);
  readonly autenticado = input(false);
  readonly rutaPerfil = input('/perfil');
  protected readonly seccionActiva = signal<SeccionInformativa | null>(null);

  protected irAComoFunciona(evento: Event): void {
    evento.preventDefault();
    const desplazar = () => {
      const el = document.getElementById('como-funciona');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    const existente = document.getElementById('como-funciona');
    if (existente) {
      desplazar();
      return;
    }
    void this.router.navigate(['/'], { fragment: 'como-funciona' }).then(() => {
      setTimeout(desplazar, 120);
    });
  }
}
