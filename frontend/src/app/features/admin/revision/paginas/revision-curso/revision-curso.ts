import { Esqueleto } from '../../../../../shared/ui/retroalimentacion/esqueleto';
import { DatePipe, TitleCasePipe } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import type { CursoDetalle } from '../../../../../core/cursos/gestion-cursos.model';
import { Peticion } from '../../../../../core/estado/peticion';
import { EstadoCursoBadge } from '../../../../../shared/ui/cursos/estado-curso';
import { PortadaCurso } from '../../../../../shared/ui/cursos/portada-curso';
import { Modal } from '../../../../../shared/ui/retroalimentacion/modal';
import { guardarBlob, tamanoLegible } from '../../../../../shared/util/descargar';
import { PrevisualizacionCurso } from '../../../../docente/cursos/componentes/previsualizacion-curso';
import { ContenidoApi } from '../../../../contenido/contenido.api';
import { ArbolTemario } from '../../../../docente/cursos/componentes/arbol-temario';
import { DocenteCursosApi } from '../../../../docente/cursos/cursos.api';
import { RevisionApi } from '../../revision.api';
import { ConfirmacionService } from '../../../../../shared/ui/retroalimentacion/confirmacion.service';
import { type Documento, type Pestana, datosPrevia, pestanasDe, plural, resumirCurso, verificacionTecnica } from './revision-resumen';

const PESTANAS: readonly Pestana[] = ['info', 'temario', 'recursos'];
const DESTINO_TECLA: Record<string, (i: number) => number> = {
  ArrowRight: (i) => i + 1,
  ArrowLeft: (i) => i - 1,
  Home: () => 0,
  End: () => PESTANAS.length - 1,
};

@Component({
  selector: 'app-revision-curso',
  imports: [Esqueleto, 
    FormsModule,
    RouterLink,
    TitleCasePipe,
    DatePipe,
    EstadoCursoBadge,
    ArbolTemario,
    LucideAngularModule,
    PortadaCurso,
    Modal,
    PrevisualizacionCurso,
  ],
  templateUrl: './revision-curso.html',
  styleUrl: './revision-curso.scss',
})
export class RevisionCurso {
  readonly id = input.required<string>();

  protected readonly carga = new Peticion();
  protected readonly p = new Peticion();

  protected readonly curso = signal<CursoDetalle | null>(null);
  protected readonly descargando = signal(false);
  protected readonly pestana = signal<Pestana>('info');
  protected readonly vistaPrevia = signal(false);

  protected readonly resumen = computed(() => {
    const c = this.curso();
    return c ? resumirCurso(c) : null;
  });
  protected readonly pestanas = computed(() => {
    const c = this.curso();
    const r = this.resumen();
    return c && r ? pestanasDe(c, r) : [];
  });
  protected readonly previa = computed(() => datosPrevia(this.curso()!));
  protected readonly verificacion = computed(() => {
    const c = this.curso();
    return c ? verificacionTecnica(c) : [];
  });
  protected readonly plural = plural;
  protected readonly tamano = tamanoLegible;

  protected motivo = '';
  /** Suspensión de un curso publicado: motivo y casilla «Confirmo». */
  protected motivoSuspension = '';
  protected confirmo = false;

  private readonly api = inject(RevisionApi);
  private readonly contenidoApi = inject(ContenidoApi);
  private readonly docenteApi = inject(DocenteCursosApi);
  private readonly confirmacion = inject(ConfirmacionService);
  private version = 0;

  protected readonly subirArchivoFn = (leccionId: number, archivo: File) =>
    this.contenidoApi.subirPdf(leccionId, archivo);

  protected readonly descargarArchivoFn = (archivoId: number) =>
    this.contenidoApi.descargarPdf(archivoId);

  /** El administrador consulta las preguntas (con su respuesta correcta) antes de decidir. */
  protected readonly cargarCuestionarioFn = (leccionId: number) =>
    this.docenteApi.cuestionario(leccionId);

  constructor() {
    effect(() => {
      this.id();
      untracked(() => {
        this.pestana.set('info');
        void this.cargar();
      });
    });
  }

  protected async cargar(): Promise<void> {
    const version = ++this.version;
    const id = Number(this.id());

    this.curso.set(null);
    this.motivo = '';
    this.motivoSuspension = '';
    this.confirmo = false;
    this.descargando.set(false);
    this.vistaPrevia.set(false);
    this.carga.limpiar();
    this.p.limpiar();
    this.carga.ocupada.set(true);

    try {
      if (!Number.isInteger(id) || id <= 0) {
        this.carga.error.set('El identificador del curso no es válido.');
        return;
      }

      const detalle = await this.api.detalleAdmin(id);
      if (version === this.version) {
        this.curso.set(detalle);
      }
    } catch (error) {
      if (version === this.version) {
        this.carga.fallar(error);
      }
    } finally {
      if (version === this.version) {
        this.carga.ocupada.set(false);
      }
    }
  }

  /** Pestañas con flechas, Inicio y Fin (patrón ARIA tablist): mueven la selección y el foco. */
  protected teclas(evento: KeyboardEvent): void {
    const destino = DESTINO_TECLA[evento.key];
    if (!destino) return;
    evento.preventDefault();
    const nueva = PESTANAS[(destino(PESTANAS.indexOf(this.pestana())) + PESTANAS.length) % PESTANAS.length];
    this.pestana.set(nueva);
    (evento.currentTarget as HTMLElement).querySelector<HTMLElement>(`#tab-${nueva}`)?.focus();
  }

  protected async descargarDocumento(documento: Documento): Promise<void> {
    if (this.p.ocupada() || this.descargando() || this.p.requiereRecarga()) return;
    this.descargando.set(true);
    await this.p.ejecutar(
      () => this.descargarArchivoFn(documento.archivoId),
      (blob) => guardarBlob(blob, documento.nombre),
    );
    this.descargando.set(false);
  }

  protected imprimir(): void {
    window.print();
  }

  protected async decidir(decision: 'APROBAR' | 'RECHAZAR'): Promise<void> {
    const c = this.curso();
    if (!c || this.p.ocupada() || this.descargando()) return;

    const motivo = this.motivo.trim();

    if (decision === 'RECHAZAR' && !motivo) {
      this.p.campos.set({
        motivo: 'Escribe el motivo del rechazo.',
      });
      return;
    }

    const confirmado = await this.confirmacion.confirmar(decision === 'APROBAR'
      ? {
          titulo: '¿Aprobar y publicar este curso?',
          mensaje: 'Aparecerá en el catálogo y el docente recibirá un correo con la noticia.',
          accion: 'Aprobar y publicar', icono: 'shield-check',
        }
      : {
          titulo: '¿Rechazar este curso?',
          mensaje: 'El docente recibirá un correo con el motivo y podrá corregirlo y reenviarlo.',
          accion: 'Rechazar curso', peligro: true,
        });
    if (!confirmado) return;

    await this.p.ejecutar(
      () =>
        this.api.decidir(
          c.id,
          decision === 'APROBAR'
            ? { decision: 'APROBAR' }
            : { decision: 'RECHAZAR', motivo },
        ),
      (actualizado) => {
        this.curso.set(actualizado);
        this.motivo = '';
      },
      decision === 'APROBAR'
        ? 'Curso publicado en el catálogo.'
        : 'Curso devuelto al docente con el motivo indicado.',
    );
  }

  /** PUBLICADO → SUSPENDIDO: exige motivo y la casilla «Confirmo» (también la exige el servidor). */
  protected async suspender(): Promise<void> {
    const c = this.curso();
    if (!c || this.p.ocupada()) return;
    const motivo = this.motivoSuspension.trim();
    const errores: Record<string, string> = {};
    if (!motivo) errores['motivoSuspension'] = 'Escribe el motivo de la suspensión.';
    if (!this.confirmo) errores['confirmo'] = 'Marca «Confirmo» para suspender el curso.';
    if (Object.keys(errores).length) {
      this.p.campos.set(errores);
      return;
    }
    await this.p.ejecutar(
      () => this.api.suspender(c.id, motivo),
      (actualizado) => {
        this.curso.set(actualizado);
        this.motivoSuspension = '';
        this.confirmo = false;
      },
      'Curso suspendido. Ya no aparece en el catálogo y avisamos al docente por correo.',
    );
  }

  /** SUSPENDIDO → PUBLICADO, tras confirmar. */
  protected async reactivar(): Promise<void> {
    const c = this.curso();
    if (!c || this.p.ocupada()) return;
    const confirmado = await this.confirmacion.confirmar({
      titulo: '¿Reactivar este curso?',
      mensaje: 'Volverá al catálogo, sus estudiantes podrán continuar donde lo dejaron y el docente recibirá un correo.',
      accion: 'Reactivar curso',
      icono: 'circle-play',
    });
    if (!confirmado) return;
    await this.p.ejecutar(
      () => this.api.reactivar(c.id),
      (actualizado) => this.curso.set(actualizado),
      'Curso reactivado: vuelve a estar publicado.',
    );
  }
}
