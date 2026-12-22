import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LUCIDE_ICONS, LucideIconProvider } from 'lucide-angular';
import { AuthService } from '../../../../../core/auth/auth.service';
import { PersonalizacionService, type PreferenciasVisuales } from '../../../../../core/auth/personalizacion.service';
import { ICONOS } from '../../../../../shared/ui/marca/iconos';
import { ConfirmacionService } from '../../../../../shared/ui/retroalimentacion/confirmacion.service';
import { AdminApariencia } from './apariencia';

function montar(inicial: PreferenciasVisuales = { color: null, logo: null }, opciones: { demo?: boolean; estado?: string } = {}) {
  const preferencias = signal(inicial);
  const servicio = {
    preferencias, logo: signal(inicial.logo), estadoCarga: signal(opciones.estado ?? 'listo'), guardando: signal(false),
    recargar: vi.fn(),
    guardarColor: vi.fn().mockResolvedValue(undefined), guardarLogo: vi.fn().mockResolvedValue(undefined),
    quitarLogo: vi.fn().mockResolvedValue(undefined), restablecer: vi.fn().mockResolvedValue(undefined),
  };
  const confirmacion = { confirmar: vi.fn().mockResolvedValue(true) };
  TestBed.configureTestingModule({
    providers: [
      { provide: PersonalizacionService, useValue: servicio },
      { provide: ConfirmacionService, useValue: confirmacion },
      { provide: AuthService, useValue: { esDemo: () => opciones.demo === true } },
      { provide: LUCIDE_ICONS, multi: true, useValue: new LucideIconProvider(ICONOS) },
    ],
  });
  const fixture = TestBed.createComponent(AdminApariencia);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
  const boton = (texto: string) =>
    [...el.querySelectorAll<HTMLButtonElement>('button')].find(b => b.textContent?.includes(texto))!;
  return { fixture, servicio, confirmacion, el, q, boton };
}

describe('AdminApariencia', () => {
  it('explica el alcance global y muestra el color vigente de la plataforma', () => {
    const { q, el } = montar({ color: '#15803d', logo: null });
    expect(q('h1').textContent).toContain('Apariencia y marca');
    expect(el.textContent).toContain('toda la plataforma MOOC - MMO');
    expect(q<HTMLInputElement>('.campo-hex input').value).toBe('#15803d');
    expect(q<HTMLElement>('.vista').style.getPropertyValue('--color-elegido')).toBe('#15803d');
  });

  it('el cambio de color actualiza la vista previa al instante y solo se guarda al aplicar', async () => {
    const { fixture, servicio, q, boton } = montar();
    const selector = q<HTMLInputElement>('input[type=color]');
    selector.value = '#0e7490';
    selector.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(q<HTMLElement>('.vista').style.getPropertyValue('--color-elegido')).toBe('#0e7490');
    expect(q<HTMLInputElement>('.campo-hex input').value).toBe('#0e7490');
    expect(servicio.guardarColor).not.toHaveBeenCalled();
    boton('Aplicar color').click();
    await fixture.whenStable(); fixture.detectChanges();
    expect(servicio.guardarColor).toHaveBeenCalledWith('#0e7490');
    expect(q('[role=status]').textContent).toContain('Color aplicado');
  });

  it('aplicar el color oficial lo guarda como «sin color» y un HEX inválido bloquea el botón', () => {
    const { fixture, servicio, q, boton } = montar({ color: '#15803d', logo: null });
    const hex = q<HTMLInputElement>('.campo-hex input');
    hex.value = '#12'; hex.dispatchEvent(new Event('input')); fixture.detectChanges();
    expect(boton('Aplicar color').disabled).toBe(true);
    expect(hex.getAttribute('aria-invalid')).toBe('true');
    q<HTMLButtonElement>('.muestra').click(); fixture.detectChanges();
    boton('Aplicar color').click();
    expect(servicio.guardarColor).toHaveBeenCalledWith(null);
  });

  it('rechaza un archivo que no es imagen o supera 2 MB y acepta un PNG válido', async () => {
    const { fixture, servicio, q, boton } = montar();
    const entrada = q<HTMLInputElement>('input[type=file]');
    const elegir = (archivo: File) => {
      Object.defineProperty(entrada, 'files', { value: [archivo], configurable: true });
      entrada.dispatchEvent(new Event('change')); fixture.detectChanges();
    };
    elegir(new File(['x'], 'nota.pdf', { type: 'application/pdf' }));
    expect(q('[role=alert]').textContent).toContain('PNG, JPG o WebP');
    expect(boton('Aplicar logotipo').disabled).toBe(true);
    elegir(new File([new Uint8Array(2 * 1024 * 1024 + 1)], 'grande.png', { type: 'image/png' }));
    expect(q('[role=alert]').textContent).toContain('hasta 2 MB');
    const bueno = new File([new Uint8Array([1])], 'logo.png', { type: 'image/png' });
    elegir(bueno);
    expect(fixture.nativeElement.querySelector('[role=alert]')).toBeNull();
    boton('Aplicar logotipo').click();
    await fixture.whenStable();
    expect(servicio.guardarLogo).toHaveBeenCalledWith(bueno);
  });

  it('restablecer pide confirmación: si se cancela no cambia nada y si se acepta vuelve a la identidad original', async () => {
    const { fixture, servicio, confirmacion, q, boton } = montar({ color: '#15803d', logo: null });
    confirmacion.confirmar.mockResolvedValueOnce(false);
    boton('Restaurar identidad original').click();
    await fixture.whenStable();
    expect(servicio.restablecer).not.toHaveBeenCalled();
    boton('Restaurar identidad original').click();
    await fixture.whenStable(); fixture.detectChanges();
    expect(confirmacion.confirmar).toHaveBeenCalledTimes(2);
    expect(servicio.restablecer).toHaveBeenCalledTimes(1);
    expect(q('[role=status]').textContent).toContain('Identidad original');
  });

  it('muestra el error del servidor con role=alert y sin permisos de escritura en modo demostración', async () => {
    const a = montar();
    a.servicio.guardarColor.mockRejectedValueOnce(new Error('falla'));
    a.boton('Aplicar color').click();
    await a.fixture.whenStable(); a.fixture.detectChanges();
    expect(a.q('[role=alert]').textContent).toBeTruthy();
    TestBed.resetTestingModule();
    const b = montar(undefined, { demo: true });
    expect(b.el.textContent).toContain('Inicia sesión con una cuenta real');
    expect(b.el.querySelector('.rejilla')).toBeNull();
  });
});
