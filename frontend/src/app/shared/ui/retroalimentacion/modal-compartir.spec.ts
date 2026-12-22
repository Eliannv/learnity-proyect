import { importProvidersFrom } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LucideAngularModule } from 'lucide-angular';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ICONOS } from '../marca/iconos';
import { ModalCompartir } from './modal-compartir';
import { ToastService } from './toast.service';

const URL_CURSO = 'https://mmo.example/cursos/7?a=1&b=2';
const TITULO = 'Derechos & ciudadanía';
const MENSAJE = `Mira este curso gratuito en MOOC - MMO: ${TITULO}`;

function montar() {
  TestBed.configureTestingModule({ providers: [importProvidersFrom(LucideAngularModule.pick(ICONOS))] });
  const fixture = TestBed.createComponent(ModalCompartir);
  fixture.componentRef.setInput('titulo', TITULO);
  fixture.componentRef.setInput('url', URL_CURSO);
  fixture.detectChanges();
  const el = fixture.nativeElement as HTMLElement;
  const enlace = (nombre: string) =>
    [...el.querySelectorAll('a.canal')].find((a) => a.textContent?.includes(nombre)) as HTMLAnchorElement;
  return { fixture, el, enlace };
}

describe('Modal de compartir', () => {
  afterEach(() => {
    delete (navigator as Partial<Navigator>).share;
    vi.useRealTimers();
  });

  it('prellena cada canal con la URL y el mensaje codificados', () => {
    const { enlace } = montar();
    const u = encodeURIComponent(URL_CURSO);
    const t = encodeURIComponent(MENSAJE);
    expect(enlace('WhatsApp').getAttribute('href')).toBe(`https://wa.me/?text=${encodeURIComponent(`${MENSAJE} ${URL_CURSO}`)}`);
    expect(enlace('Facebook').getAttribute('href')).toBe(`https://www.facebook.com/sharer/sharer.php?u=${u}`);
    expect(enlace('Telegram').getAttribute('href')).toBe(`https://t.me/share/url?url=${u}&text=${t}`);
    expect(enlace('X').getAttribute('href')).toBe(`https://twitter.com/intent/tweet?url=${u}&text=${t}`);
    expect(enlace('Correo').getAttribute('href')).toBe(
      `mailto:?subject=${encodeURIComponent('Curso gratuito en MOOC - MMO')}&body=${encodeURIComponent(`${MENSAJE}\n${URL_CURSO}`)}`);
  });

  it('los enlaces web abren en otra pestaña con rel seguro; el correo no', () => {
    const { enlace } = montar();
    for (const nombre of ['WhatsApp', 'Facebook', 'Telegram', 'X']) {
      expect(enlace(nombre).target).toBe('_blank');
      expect(enlace(nombre).rel).toBe('noopener noreferrer');
    }
    expect(enlace('Correo').hasAttribute('target')).toBe(false);
  });

  it('«Más opciones» solo aparece si el navegador ofrece navigator.share y lo invoca', async () => {
    expect(montar().el.textContent).not.toContain('Más opciones');
    TestBed.resetTestingModule();
    const compartir = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: compartir, configurable: true });
    const { el } = montar();
    const boton = [...el.querySelectorAll('button')].find((b) => b.textContent?.includes('Más opciones'))!;
    boton.click();
    expect(compartir).toHaveBeenCalledWith({ title: TITULO, text: MENSAJE, url: URL_CURSO });
  });

  it('Copiar enlace escribe la URL, cambia a «¡Copiado!» con check 2,5 s y avisa con un toast', async () => {
    vi.useFakeTimers();
    const escribir = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: escribir }, configurable: true });
    const { fixture, el } = montar();
    const toast = vi.spyOn(TestBed.inject(ToastService), 'exito');
    expect((el.querySelector('input') as HTMLInputElement).value).toBe(URL_CURSO);
    const copiar = el.querySelector('.copiar button') as HTMLButtonElement;
    expect(copiar.textContent).toContain('Copiar enlace');
    copiar.click();
    await vi.advanceTimersByTimeAsync(0);
    fixture.detectChanges();
    expect(escribir).toHaveBeenCalledWith(URL_CURSO);
    expect(toast).toHaveBeenCalled();
    expect(copiar.textContent).toContain('¡Copiado!');
    await vi.advanceTimersByTimeAsync(2500);
    fixture.detectChanges();
    expect(copiar.textContent).toContain('Copiar enlace');
  });
});
