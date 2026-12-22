import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { Modal } from './modal';
import { ToastService } from './toast.service';

/** Tiempo que «¡Copiado!» permanece en el botón. */
const COPIADO_MS = 2500;

interface Canal {
  nombre: string;
  icono: string;
  href: string;
  /** Los enlaces web abren en otra pestaña; `mailto:` no. */
  externo: boolean;
}

/**
 * Compartir un curso. Solo enlaces: no carga SDKs ni píxeles de redes sociales (LOPDP). Si el dispositivo lo ofrece,
 * «Más opciones» abre el menú nativo (Instagram, TikTok…).
 */
@Component({
  selector: 'app-modal-compartir',
  imports: [Modal, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal titulo="Compartir curso" icono="share-2" [ancho]="460" (cerrar)="cerrar.emit()">
      <div class="cuerpo">
        <p class="curso">{{ titulo() }}</p>
        <ul class="canales">
          @for (c of canales(); track c.nombre) {
            <li>
              <a class="canal" [href]="c.href" [attr.target]="c.externo ? '_blank' : null"
                [attr.rel]="c.externo ? 'noopener noreferrer' : null">
                <lucide-icon [name]="c.icono" [size]="22" aria-hidden="true" />
                <span>{{ c.nombre }}</span>
              </a>
            </li>
          }
          @if (puedeCompartir) {
            <li>
              <button type="button" class="canal" (click)="compartirNativo()">
                <lucide-icon name="share-2" [size]="22" aria-hidden="true" />
                <span>Más opciones</span>
              </button>
            </li>
          }
        </ul>
        <div class="copiar">
          <input class="control" type="text" readonly [value]="url()" aria-label="Enlace del curso" (focus)="seleccionar($event)" />
          <button type="button" class="btn btn-primario" (click)="copiar()">
            <lucide-icon [name]="copiado() ? 'check' : 'copy'" [size]="18" aria-hidden="true" />
            {{ copiado() ? '¡Copiado!' : 'Copiar enlace' }}
          </button>
        </div>
      </div>
    </app-modal>
  `,
  styles: `
    .cuerpo { display: grid; gap: 16px; padding: 4px 24px 24px; }
    .curso { margin: 0; color: var(--tinta-2); font-size: 14px; overflow-wrap: anywhere; }
    .canales {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
      gap: 10px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .canal {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      width: 100%;
      min-height: 72px;
      padding: 8px;
      border: 1px solid var(--borde);
      border-radius: var(--radio);
      background: var(--superficie);
      color: var(--tinta);
      font: inherit;
      font-size: 13px;
      font-weight: 600;
      text-decoration: none;
      transition: background-color var(--t-micro) var(--curva-salida), border-color var(--t-micro) var(--curva-salida);
      &:hover { background: var(--acento-suave); border-color: var(--acento); }
      lucide-icon { color: var(--acento); }
    }
    .copiar { display: flex; flex-wrap: wrap; gap: 10px; }
    .control { flex: 1 1 200px; min-width: 0; min-height: 44px; }
    .btn { min-height: 44px; }
  `,
})
export class ModalCompartir {
  readonly titulo = input.required<string>();
  readonly url = input.required<string>();
  readonly cerrar = output<void>();

  private readonly toast = inject(ToastService);
  private temporizador?: ReturnType<typeof setTimeout>;

  protected readonly copiado = signal(false);
  protected readonly puedeCompartir = typeof navigator !== 'undefined' && typeof navigator.share === 'function';
  private readonly mensaje = computed(() => `Mira este curso gratuito en MOOC - MMO: ${this.titulo()}`);

  protected readonly canales = computed<Canal[]>(() => {
    const enlace = encodeURIComponent(this.url());
    const texto = encodeURIComponent(this.mensaje());
    const conEnlace = encodeURIComponent(`${this.mensaje()} ${this.url()}`);
    const asunto = encodeURIComponent('Curso gratuito en MOOC - MMO');
    const cuerpo = encodeURIComponent(`${this.mensaje()}\n${this.url()}`);
    return [
      { nombre: 'WhatsApp', icono: 'message-circle', externo: true, href: `https://wa.me/?text=${conEnlace}` },
      { nombre: 'Facebook', icono: 'users', externo: true, href: `https://www.facebook.com/sharer/sharer.php?u=${enlace}` },
      { nombre: 'Telegram', icono: 'send', externo: true, href: `https://t.me/share/url?url=${enlace}&text=${texto}` },
      { nombre: 'X', icono: 'x', externo: true, href: `https://twitter.com/intent/tweet?url=${enlace}&text=${texto}` },
      { nombre: 'Correo', icono: 'mail', externo: false, href: `mailto:?subject=${asunto}&body=${cuerpo}` },
    ];
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.temporizador));
  }

  protected async copiar(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.url());
    } catch {
      this.toast.info(`Copia el enlace: ${this.url()}`);
      return;
    }
    this.copiado.set(true);
    this.toast.exito('Enlace del curso copiado.');
    clearTimeout(this.temporizador);
    this.temporizador = setTimeout(() => this.copiado.set(false), COPIADO_MS);
  }

  protected async compartirNativo(): Promise<void> {
    try {
      await navigator.share({ title: this.titulo(), text: this.mensaje(), url: this.url() });
    } catch {
      // El usuario cerró el menú nativo: no es un error.
    }
  }

  protected seleccionar(evento: Event): void {
    (evento.target as HTMLInputElement).select();
  }
}
