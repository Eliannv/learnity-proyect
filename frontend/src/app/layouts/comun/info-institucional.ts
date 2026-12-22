import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { Modal } from '../../shared/ui/retroalimentacion/modal';

export type SeccionInformativa = 'ayuda' | 'sobre' | 'privacidad' | 'contacto';

const TITULOS: Record<SeccionInformativa, string> = {
  sobre: 'Sobre MOOC - MMO',
  ayuda: 'Centro de ayuda',
  privacidad: 'Privacidad y protección de datos (LOPDP)',
  contacto: 'Contacto',
};

/** Ventanas informativas del pie. Datos verificados en mmoecuador.org; no incluyen números de emergencia. */
@Component({
  selector: 'app-info-institucional',
  imports: [Modal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-modal [titulo]="titulos[seccion()]" (cerrar)="cerrar.emit()">
      <div class="contenido-informativo">
        @switch (seccion()) {
          @case ('sobre') {
            <p>
              <strong>MOOC - MMO</strong> es el campus virtual del <strong>Movimiento de Mujeres de El Oro</strong>:
              capacitación gratuita en línea, a tu ritmo y sin requisitos previos, con cursos en módulos breves,
              lecturas descargables y evaluaciones.
            </p>
            <p>
              El MMO es una organización con sede en Machala dedicada a la defensa y promoción de los derechos de las
              mujeres. Apoya a mujeres que enfrentan la violencia y la exclusión para que construyan un futuro digno y
              seguro, y camina bajo su lema: «Caminamos hacia la equidad, unidas en la diversidad».
            </p>
            <p>
              Sus proyectos, informes y servicios presenciales están en
              <a href="https://mmoecuador.org/inicio" target="_blank" rel="noopener noreferrer">mmoecuador.org ↗</a>.
            </p>
          }
          @case ('ayuda') {
            <p><strong>Preguntas frecuentes y guía rápida:</strong></p>
            <ul class="lista-info">
              <li><strong>Inscripción y avance:</strong> Inscríbete gratis en cualquier curso publicado, retoma tus videos donde los dejaste y descarga el material de apoyo en cada lección.</li>
              <li><strong>Evaluaciones:</strong> Cada módulo incluye una evaluación para comprobar tu aprendizaje y actualizar tu porcentaje de progreso.</li>
              <li><strong>Enseñar en MOOC - MMO:</strong> Si deseas compartir tus conocimientos, pulsa «Enseña en MOOC - MMO» en el encabezado o desde tu perfil para postular como docente en tu especialidad.</li>
            </ul>
          }
          @case ('privacidad') {
            <p>
              Tratamos tus datos conforme a la <strong>Ley Orgánica de Protección de Datos Personales (LOPDP) del Ecuador</strong>.
            </p>
            <ul class="lista-info">
              <li>
                <strong>Tus derechos:</strong> puedes pedir el acceso, la rectificación o la eliminación de tus datos y retirar tu
                consentimiento cuando quieras, escribiendo a
                <a href="mailto:movimientodemujeresdeeloro@gmail.com">movimientodemujeresdeeloro@gmail.com</a>.
              </li>
              <li><strong>Uso limitado:</strong> tus datos de perfil y académicos solo sirven para gestionar tu cuenta y tu progreso; nunca se comparten con fines comerciales.</li>
              <li><strong>Sin rastreo:</strong> MOOC - MMO no usa cookies publicitarias ni rastreadores de terceros. La sesión usa cookies seguras HttpOnly con protección CSRF y los videos se incrustan con el modo de privacidad ampliada de YouTube.</li>
              <li><strong>Cuenta protegida:</strong> tu contraseña se guarda cifrada y los cambios sensibles (correo o contraseña) se confirman con un enlace único enviado a tu bandeja.</li>
            </ul>
            <p>
              La política completa del MMO está en
              <a href="https://mmoecuador.org/politicas" target="_blank" rel="noopener noreferrer">mmoecuador.org/politicas ↗</a>.
            </p>
          }
          @case ('contacto') {
            <p>¿Tienes dudas, sugerencias o necesitas ayuda con tu cuenta o algún curso?</p>
            <div class="tarjeta-contacto">
              <p><strong>Movimiento de Mujeres de El Oro</strong></p>
              <p>Correo: <a href="mailto:movimientodemujeresdeeloro@gmail.com">movimientodemujeresdeeloro@gmail.com</a></p>
              <p>Dirección: Av. Bolívar Madero Vargas, Machala, El Oro</p>
              <p><a href="https://mmoecuador.org/contacto" target="_blank" rel="noopener noreferrer">Contacto en mmoecuador.org ↗</a></p>
            </div>
          }
        }
        <div class="acciones-info">
          <button type="button" class="btn btn-primario" (click)="cerrar.emit()">Entendido</button>
        </div>
      </div>
    </app-modal>
  `,
  styles: `
    .contenido-informativo {
      display: flex;
      flex-direction: column;
      gap: 12px;
      font-size: 15px;
      line-height: 1.6;
      color: var(--tinta-2);
      p {
        margin: 0;
      }
      strong {
        color: var(--tinta);
      }
      a {
        color: var(--acento);
        font-weight: 600;
        text-decoration: underline;
        overflow-wrap: anywhere;
      }
    }
    .lista-info {
      margin: 0;
      padding-left: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .tarjeta-contacto {
      padding: 14px 16px;
      border-radius: var(--radio);
      background: var(--secundario-suave);
      border: 1px solid var(--borde);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .acciones-info {
      display: flex;
      justify-content: flex-end;
      margin-top: 8px;
    }
  `,
})
export class InfoInstitucional {
  readonly seccion = input.required<SeccionInformativa>();
  readonly cerrar = output<void>();
  protected readonly titulos = TITULOS;
}
