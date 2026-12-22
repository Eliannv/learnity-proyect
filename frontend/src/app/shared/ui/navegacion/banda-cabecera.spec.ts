import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BandaCabecera } from './banda-cabecera';

@Component({
  imports: [BandaCabecera],
  template: `
    <app-banda-cabecera [compacta]="compacta">
      <h1>Título</h1>
      <p bandaDerecha>Controles</p>
    </app-banda-cabecera>
  `,
})
class Anfitrion {
  compacta = true;
}

describe('BandaCabecera', () => {
  it('proyecta el titular a la izquierda y lo marcado a la derecha, con el patrón floral decorativo', () => {
    const fixture = TestBed.createComponent(Anfitrion);
    fixture.detectChanges();
    const banda = fixture.nativeElement.querySelector('app-banda-cabecera') as HTMLElement;
    expect(banda.querySelector('.izquierda h1')?.textContent).toBe('Título');
    expect(banda.querySelector('.derecha p')?.textContent).toBe('Controles');
    const floral = banda.querySelector('img.floral') as HTMLImageElement;
    expect(floral.getAttribute('alt')).toBe('');
    expect(floral.getAttribute('aria-hidden')).toBe('true');
    expect(banda.classList.contains('amplia')).toBe(false);
  });

  it('con compacta=false pasa a hero amplio', () => {
    const fixture = TestBed.createComponent(Anfitrion);
    fixture.componentInstance.compacta = false;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-banda-cabecera').classList.contains('amplia')).toBe(true);
  });
});
