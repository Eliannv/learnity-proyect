import { ChangeDetectionStrategy, Component, computed, effect, inject, signal, untracked } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../../../../core/auth/auth.service';
import { paletaPersonal } from '../../../../../core/auth/paleta-personal';
import { COLOR_ORIGINAL, PersonalizacionService } from '../../../../../core/auth/personalizacion.service';
import { mensajeDeError } from '../../../../../core/http/error-api';
import { Logo } from '../../../../../shared/ui/marca/logo';
import { ConfirmacionService } from '../../../../../shared/ui/retroalimentacion/confirmacion.service';

const HEX = /^#[0-9a-f]{6}$/i;
const TIPOS_LOGO = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_LOGO = 2 * 1024 * 1024;
/** Muestras sugeridas: el color oficial de MOOC - MMO primero y tonos armónicos con buen contraste. */
const MUESTRAS = [COLOR_ORIGINAL, '#80498f', '#2f6b4a', '#b45309', '#b3261e', '#0e7490', '#374151'];

/**
 * Apariencia y marca de toda la plataforma. Lo que se aplica aquí lo ven visitantes, estudiantes, docentes y paneles
 * (migración 046). La vista previa pinta el color elegido con la misma paleta que usa la app, antes de aplicarlo.
 */
@Component({
  selector: 'app-admin-apariencia',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideAngularModule, Logo],
  templateUrl: './apariencia.html',
  styleUrl: './apariencia.scss',
})
export class AdminApariencia {
  protected readonly auth = inject(AuthService);
  protected readonly apariencia = inject(PersonalizacionService);
  private readonly confirmacion = inject(ConfirmacionService);

  protected readonly muestras = MUESTRAS;
  protected readonly color = signal(COLOR_ORIGINAL);
  protected readonly hexEscrito = signal(COLOR_ORIGINAL);
  protected readonly hexValido = computed(() => HEX.test(this.hexEscrito()));
  protected readonly archivo = signal<File | null>(null);
  protected readonly mensaje = signal('');
  protected readonly error = signal('');
  /** Tokens del color elegido, solo para la vista previa (no toca el tema de la página). */
  /** El color oficial no lleva paleta derivada: la vista previa usa los tokens oficiales tal cual. */
  protected readonly esOriginal = computed(() => this.color() === COLOR_ORIGINAL);
  protected readonly tema = computed(() => paletaPersonal(this.esOriginal() ? null : this.color()));
  protected readonly hayPersonalizacion = computed(() => !!this.apariencia.preferencias().color || !!this.apariencia.logo());

  constructor() {
    effect(() => {
      const vigente = this.apariencia.preferencias().color ?? COLOR_ORIGINAL;
      untracked(() => this.elegirColor(vigente));
    });
  }

  protected elegirColor(valor: string): void {
    this.color.set(valor.toLowerCase());
    this.hexEscrito.set(valor.toLowerCase());
  }
  protected escribirHex(evento: Event): void {
    const valor = (evento.target as HTMLInputElement).value.trim();
    this.hexEscrito.set(valor);
    if (HEX.test(valor)) this.color.set(valor.toLowerCase());
  }
  protected elegirArchivo(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const elegido = input.files?.[0];
    this.archivo.set(null);
    this.mensaje.set('');
    this.error.set('');
    if (elegido && (!TIPOS_LOGO.includes(elegido.type) || !elegido.size || elegido.size > MAX_LOGO)) {
      this.error.set('Selecciona un PNG, JPG o WebP de hasta 2 MB.');
    } else if (elegido) {
      this.archivo.set(elegido);
    }
    input.value = '';
  }

  protected aplicarColor(): void {
    // El color oficial se guarda como «sin color»: así la plataforma usa sus tokens originales.
    const color = this.color() === COLOR_ORIGINAL ? null : this.color();
    void this.ejecutar(() => this.apariencia.guardarColor(color), 'Color aplicado a toda la plataforma.');
  }
  protected colorOriginal(): void {
    void this.ejecutar(() => this.apariencia.guardarColor(null), 'Color original restaurado.');
  }
  protected aplicarLogo(): void {
    const archivo = this.archivo();
    if (!archivo) return;
    void this.ejecutar(async () => { await this.apariencia.guardarLogo(archivo); this.archivo.set(null); }, 'Logotipo aplicado a toda la plataforma.');
  }
  protected quitarLogo(): void {
    void this.ejecutar(() => this.apariencia.quitarLogo(), 'Logotipo oficial restaurado.');
  }
  protected async restablecer(): Promise<void> {
    const ok = await this.confirmacion.confirmar({
      titulo: 'Restaurar la identidad original',
      mensaje: 'El color y el logotipo de toda la plataforma volverán a la identidad oficial de MOOC - MMO para todas las personas.',
      accion: 'Restaurar identidad',
      icono: 'rotate-ccw',
    });
    if (ok) await this.ejecutar(async () => { await this.apariencia.restablecer(); this.archivo.set(null); }, 'Identidad original de MOOC - MMO restaurada.');
  }

  private async ejecutar(accion: () => Promise<void>, exito: string): Promise<void> {
    this.mensaje.set('');
    this.error.set('');
    try {
      await accion();
      this.mensaje.set(exito);
    } catch (fallo) {
      this.error.set(mensajeDeError(fallo, 'La apariencia'));
    }
  }
}
