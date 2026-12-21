import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LUCIDE_ICONS, LucideIconProvider } from 'lucide-angular';
import { ICONOS } from '../../../shared/ui/marca/iconos';
import { MarcoAcceso } from './marco-acceso';

function crear() {
  TestBed.configureTestingModule({ providers: [provideRouter([]), { provide: LUCIDE_ICONS, multi: true, useValue: new LucideIconProvider(ICONOS) }] });
  const f = TestBed.createComponent(MarcoAcceso);
  f.componentRef.setInput('tituloAntes', 'Aprende');
  f.componentRef.setInput('tituloResaltado', 'mejor');
  f.componentRef.setInput('descripcion', 'Texto');
  f.detectChanges();
  return f.nativeElement as HTMLElement;
}

describe('MarcoAcceso', () => {
  it('renderiza un único landmark main', () => {
    expect(crear().querySelectorAll('main').length).toBe(1);
  });

  it('muestra el titular editorial y la ilustración como decorativa', () => {
    const el = crear();
    expect(el.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('Aprende mejor');
    const arte = el.querySelectorAll<HTMLImageElement>('.floral, .ilustracion img');
    expect(arte.length).toBe(2);
    arte.forEach((img) => expect(img.getAttribute('alt')).toBe(''));
  });

  it('muestra la marca con su subtítulo y un único h1', () => {
    const el = crear();
    expect(el.querySelectorAll('h1').length).toBe(1);
    expect(el.querySelector('.marca-escritorio')?.textContent).toContain('Formación & Cursos');
  });
});
