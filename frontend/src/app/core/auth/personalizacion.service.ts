import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

export interface PreferenciasVisuales { color: string | null; logo: string | null; }
type RespuestaApariencia = PreferenciasVisuales & { actualizadoEn: string };
const DEFAULT: PreferenciasVisuales = { color: null, logo: null };
export const COLOR_ORIGINAL = '#55307e';

/**
 * Identidad visual global de MOOC - MMO (color atmosférico y logotipo). La define solo el ADMIN y la ven todos:
 * se consulta al arrancar, también para visitantes sin sesión (`GET /plataforma/apariencia`, pública).
 * Si la API no responde, la plataforma conserva la identidad oficial.
 */
@Injectable({ providedIn: 'root' })
export class PersonalizacionService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly lectura = `${environment.apiUrl}/plataforma/apariencia`;
  private readonly escritura = `${environment.apiUrl}/admin/apariencia`;
  private readonly datos = signal<PreferenciasVisuales>(DEFAULT);
  private readonly estado = signal<'cargando' | 'listo' | 'error'>('cargando');
  private readonly ocupada = signal(false);

  readonly preferencias = this.datos.asReadonly();
  readonly logo = computed(() => {
    const logo = this.datos().logo;
    return logo && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(logo) ? logo : null;
  });
  readonly estadoCarga = this.estado.asReadonly();
  readonly guardando = this.ocupada.asReadonly();

  constructor() {
    // En modo mantenimiento (producción) la app no hace ninguna petición de red, tampoco la de la apariencia.
    if (!environment.enMantenimiento) this.recargar();
  }

  recargar(): void {
    this.estado.set('cargando');
    this.http.get<RespuestaApariencia>(this.lectura).subscribe({
      next: respuesta => this.aplicar(respuesta),
      error: () => this.estado.set('error'),
    });
  }
  guardarColor(color: string | null): Promise<void> {
    return this.modificar(http => http.put<RespuestaApariencia>(`${this.escritura}/color`, { color }));
  }
  guardarLogo(archivo: File): Promise<void> {
    const datos = new FormData();
    datos.append('foto', archivo, archivo.name);
    return this.modificar(http => http.put<RespuestaApariencia>(`${this.escritura}/logo`, datos));
  }
  quitarLogo(): Promise<void> {
    return this.modificar(http => http.delete<RespuestaApariencia>(`${this.escritura}/logo`));
  }
  restablecer(): Promise<void> {
    return this.modificar(http => http.delete<RespuestaApariencia>(this.escritura));
  }

  private aplicar({ color, logo }: PreferenciasVisuales): void {
    this.datos.set({ color, logo });
    this.estado.set('listo');
  }
  private async modificar(peticion: (http: HttpClient) => Observable<RespuestaApariencia>): Promise<void> {
    if (this.auth.esDemo() || this.estado() !== 'listo' || this.ocupada()) throw new Error('Apariencia no disponible.');
    this.ocupada.set(true);
    try {
      this.aplicar(await firstValueFrom(peticion(this.http)));
    } finally {
      this.ocupada.set(false);
    }
  }
}
