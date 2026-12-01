import { HttpClient } from '@angular/common/http';
import { Injectable, Injector, computed, effect, inject, signal, untracked } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

export interface PreferenciasVisuales { color: string | null; logo: string | null; }
const DEFAULT: PreferenciasVisuales = { color: null, logo: null };
export const COLOR_ORIGINAL = '#1d4ed8';

@Injectable({ providedIn: 'root' })
export class PersonalizacionService {
  private readonly auth = inject(AuthService);
  private readonly injector = inject(Injector);
  private readonly api = `${environment.apiUrl}/perfil/personalizacion`;
  private readonly cuenta = computed(() => this.auth.usuario()?.idUsuario ?? null);
  private readonly estado = signal<{ id: number; datos: PreferenciasVisuales } | null>(null);
  private readonly carga = signal<{ id: number; estado: 'cargando' | 'listo' | 'error' } | null>(null);
  private readonly intento = signal(0);
  private readonly ocupada = signal(false);
  private generacion = 0;

  readonly preferencias = computed(() => {
    const valor = this.estado();
    return valor && valor.id === this.cuenta() ? valor.datos : DEFAULT;
  });
  readonly logo = computed(() => {
    const logo = this.preferencias().logo;
    return logo && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(logo) ? logo : null;
  });
  readonly estadoCarga = computed(() => {
    const carga = this.carga();
    return carga && carga.id === this.cuenta() ? carga.estado : 'cargando';
  });
  readonly guardando = this.ocupada.asReadonly();

  constructor() {
    effect(onCleanup => {
      const id = this.cuenta();
      this.intento();
      const gen = ++this.generacion;
      this.estado.set(null);
      this.ocupada.set(false);
      this.carga.set(id === null ? null : { id, estado: 'cargando' });
      if (id === null) return;
      if (untracked(() => this.auth.esDemo())) {
        this.carga.set({ id, estado: 'error' });
        return;
      }
      const sub = untracked(() => this.injector.get(HttpClient).get<PreferenciasVisuales>(this.api).subscribe({
        next: datos => {
          if (this.generacion !== gen || this.cuenta() !== id) return;
          this.estado.set({ id, datos });
          this.carga.set({ id, estado: 'listo' });
        },
        error: () => {
          if (this.generacion === gen && this.cuenta() === id) this.carga.set({ id, estado: 'error' });
        },
      }));
      onCleanup(() => sub.unsubscribe());
    });
  }

  recargar(): void { this.intento.update(n => n + 1); }
  guardarColor(color: string | null): Promise<void> {
    return this.modificar(http => firstValueFrom(http.put<PreferenciasVisuales>(`${this.api}/color`, { color })));
  }
  guardarLogo(archivo: File): Promise<void> {
    const datos = new FormData();
    datos.append('foto', archivo, archivo.name);
    return this.modificar(http => firstValueFrom(http.put<PreferenciasVisuales>(`${this.api}/logo`, datos)));
  }
  quitarLogo(): Promise<void> {
    return this.modificar(http => firstValueFrom(http.delete<PreferenciasVisuales>(`${this.api}/logo`)));
  }
  restablecer(): Promise<void> {
    return this.modificar(http => firstValueFrom(http.delete<PreferenciasVisuales>(this.api)));
  }
  private async modificar(peticion: (http: HttpClient) => Promise<PreferenciasVisuales>): Promise<void> {
    const id = this.cuenta();
    const gen = this.generacion;
    if (id === null || this.estadoCarga() !== 'listo' || this.ocupada()) throw new Error('Personalización no disponible.');
    this.ocupada.set(true);
    try {
      const datos = await peticion(this.injector.get(HttpClient));
      if (this.generacion === gen && this.cuenta() === id) this.estado.set({ id, datos });
    } finally {
      if (this.generacion === gen && this.cuenta() === id) this.ocupada.set(false);
    }
  }
}
