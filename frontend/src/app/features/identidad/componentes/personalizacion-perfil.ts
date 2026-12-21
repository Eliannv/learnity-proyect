import { Component, effect, inject, signal } from '@angular/core';
import { AuthService } from '../../../core/auth/auth.service';
import { COLOR_ORIGINAL, PersonalizacionService } from '../../../core/auth/personalizacion.service';
import { mensajeDeError } from '../../../core/http/error-api';

@Component({
  selector: 'app-personalizacion-perfil',
  template: `
    <section class="tarjeta apariencia" aria-labelledby="t-apariencia">
      <h2 id="t-apariencia">Personaliza MOOC - MMO</h2>
      <p class="texto-suave">El color y el logotipo solo se aplican a tu cuenta, en todas tus vistas y dispositivos.</p>
      @if (auth.esDemo()) {
        <p>Inicia sesión con una cuenta real para guardar tus preferencias.</p>
      } @else if (personalizacion.estadoCarga() === 'cargando') {
        <p role="status">Cargando tus preferencias…</p>
      } @else if (personalizacion.estadoCarga() === 'error') {
        <p role="alert">No se pudo cargar tu personalización.</p>
        <button type="button" class="btn btn-suave" (click)="personalizacion.recargar()">Reintentar</button>
      } @else {
        <div class="bloque-apariencia">
          <h3>Color de la página</h3>
          <label for="color-personal">Elige tu color favorito</label>
          <div class="selector-color">
            <input id="color-personal" type="color" [value]="color()" (input)="elegirColor($event)" [disabled]="personalizacion.guardando()" />
            <span class="codigo">{{ color() }}</span>
            <button type="button" class="btn btn-primario" (click)="aplicarColor()" [disabled]="personalizacion.guardando()">Aplicar color</button>
          </div>
          <div class="muestras" aria-label="Colores sugeridos">
            @for (muestra of muestras; track muestra) {
              <button type="button" class="muestra" [style.background]="muestra" [attr.aria-label]="'Elegir color ' + muestra" [attr.aria-pressed]="color() === muestra" [disabled]="personalizacion.guardando()" (click)="color.set(muestra)"></button>
            }
          </div>
          <p class="texto-suave">La interfaz adapta los tonos claros y oscuros para mantener la legibilidad.</p>
          <button type="button" class="btn btn-suave" (click)="colorOriginal()" [disabled]="personalizacion.guardando() || !personalizacion.preferencias().color">Restaurar color original</button>
        </div>
        <div class="bloque-apariencia">
          <h3>Logotipo de la página</h3>
          <div class="vista-logo">
            @if (personalizacion.logo(); as logo) {
              <img [src]="logo" alt="Tu logotipo actual" />
            } @else { <span>MOOC - MMO · Logotipo original</span> }
          </div>
          <label for="logo-personal">Sube tu propio logotipo</label>
          <input id="logo-personal" type="file" accept="image/png,image/jpeg,image/webp" (change)="elegirArchivo($event)" [disabled]="personalizacion.guardando()" />
          <p class="texto-suave">PNG, JPG o WebP. Máximo 2 MB.</p>
          @if (archivo(); as seleccionado) { <p class="archivo">Seleccionado: {{ seleccionado.name }}</p> }
          <div class="acciones">
            <button type="button" class="btn btn-primario" (click)="aplicarLogo()" [disabled]="personalizacion.guardando() || !archivo()">Aplicar logotipo</button>
            <button type="button" class="btn btn-suave" (click)="quitarLogo()" [disabled]="personalizacion.guardando() || !personalizacion.logo()">Restaurar logotipo</button>
          </div>
        </div>
        <button type="button" class="btn btn-suave" (click)="restablecer()" [disabled]="personalizacion.guardando() || (!personalizacion.preferencias().color && !personalizacion.logo())">Restaurar toda la apariencia original</button>
        @if (personalizacion.guardando()) { <p role="status">Guardando…</p> }
        @if (mensaje()) { <p class="exito" role="status">{{ mensaje() }}</p> }
        @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      }
    </section>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .apariencia { display: grid; gap: 14px; padding: 22px; min-width: 0; overflow: hidden; }
    h2, h3, p { margin: 0; }
    h2 { font-size: 20px; } h3 { font-size: 16px; }
    .texto-suave { color: var(--tinta-2); font-size: 14px; }
    .bloque-apariencia { display: grid; gap: 10px; border-top: 1px solid var(--borde); padding-top: 16px; min-width: 0; }
    .selector-color, .acciones, .muestras { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    input[type=color] { width: 56px; height: 42px; padding: 3px; border: 1px solid var(--borde-control); border-radius: 8px; background: var(--superficie); cursor: pointer; }
    .codigo { font-family: monospace; font-size: 14px; }
    .muestra { width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--borde-control); cursor: pointer; }
    .muestra[aria-pressed=true] { outline: 2px solid var(--tinta); outline-offset: 3px; }
    .vista-logo { display: grid; place-items: center; min-height: 90px; border: 1px dashed var(--borde-control); border-radius: 8px; background: var(--superficie); padding: 12px; text-align: center; }
    .vista-logo img { max-width: 100%; max-height: 82px; object-fit: contain; }
    input[type=file] { width: 100%; max-width: 100%; min-width: 0; font-size: 13px; }
    .archivo { overflow-wrap: anywhere; font-size: 13px; }
    .exito { color: var(--positivo); } .error { color: var(--negativo); }
    .btn { justify-self: start; } .btn:disabled { cursor: not-allowed; }
  `,
})
export class PersonalizacionPerfil {
  protected readonly auth = inject(AuthService);
  protected readonly personalizacion = inject(PersonalizacionService);
  protected readonly color = signal(COLOR_ORIGINAL);
  protected readonly archivo = signal<File | null>(null);
  protected readonly mensaje = signal('');
  protected readonly error = signal('');
  protected readonly muestras = ['#55307e', '#80498f', '#2f6b4a', '#b45309', '#b3261e', '#0e7490', '#374151'];

  constructor() {
    effect(() => this.color.set(this.personalizacion.preferencias().color ?? COLOR_ORIGINAL));
  }
  protected elegirColor(evento: Event): void { this.color.set((evento.target as HTMLInputElement).value); }
  protected elegirArchivo(evento: Event): void {
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    this.archivo.set(null);
    this.mensaje.set('');
    this.error.set('');
    if (archivo) {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(archivo.type) || archivo.size > 2 * 1024 * 1024 || !archivo.size) {
        this.error.set('Selecciona un PNG, JPG o WebP de hasta 2 MB.');
      } else this.archivo.set(archivo);
    }
    input.value = '';
  }
  protected aplicarColor(): void { void this.ejecutar(() => this.personalizacion.guardarColor(this.color()), 'Color aplicado.'); }
  protected colorOriginal(): void { void this.ejecutar(() => this.personalizacion.guardarColor(null), 'Color original restaurado.'); }
  protected aplicarLogo(): void {
    const archivo = this.archivo();
    if (archivo) void this.ejecutar(async () => { await this.personalizacion.guardarLogo(archivo); this.archivo.set(null); }, 'Logotipo aplicado.');
  }
  protected quitarLogo(): void { void this.ejecutar(() => this.personalizacion.quitarLogo(), 'Logotipo original restaurado.'); }
  protected restablecer(): void {
    void this.ejecutar(async () => { await this.personalizacion.restablecer(); this.archivo.set(null); }, 'Apariencia original restaurada.');
  }
  private async ejecutar(accion: () => Promise<void>, exito: string): Promise<void> {
    this.mensaje.set(''); this.error.set('');
    try { await accion(); this.mensaje.set(exito); }
    catch (error) { this.error.set(mensajeDeError(error, 'La personalización')); }
  }
}
