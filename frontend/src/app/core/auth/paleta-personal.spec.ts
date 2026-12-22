import { paletaPersonal } from './paleta-personal';

describe('paletaPersonal', () => {
  it('sin color válido no cambia ningún token', () => {
    expect(paletaPersonal(null)).toEqual({});
    expect(paletaPersonal('rojo')).toEqual({});
  });
  it('mantiene la superficie en blanco puro y deriva el segundo tono y el borde fuerte del color elegido', () => {
    const paleta = paletaPersonal('#15803d');
    expect(paleta['--superficie']).toBe('#ffffff');
    expect(paleta['--color-elegido']).toBe('#15803d');
    expect(paleta['--acento-secundario']).toMatch(/^#[0-9a-f]{6}$/);
    expect(paleta['--borde-fuerte']).toMatch(/^#[0-9a-f]{6}$/);
    expect(paleta['--acento-secundario']).not.toBe(paleta['--acento']);
  });
  it('un color casi blanco sigue dando acentos legibles', () => {
    const paleta = paletaPersonal('#fffde7');
    expect(paleta['--acento']).not.toBe('#fffde7');
    expect(paleta['--acento-secundario']).not.toBe('#ffffff');
  });
});
