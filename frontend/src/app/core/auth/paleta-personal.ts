/**
 * Paleta derivada del color global elegido por el ADMIN. Los fondos suaves se tiñen sin perder contraste;
 * `--superficie` (tarjetas, aula, formularios) se mantiene en blanco puro para conservar la legibilidad.
 */
type RGB = [number, number, number];
const blanco: RGB = [255, 255, 255];
const negro: RGB = [0, 0, 0];
const mezcla = (a: RGB, b: RGB, p: number): RGB => a.map((v, i) => Math.round(v * (1 - p) + b[i] * p)) as RGB;
const hex = (rgb: RGB) => '#' + rgb.map(v => v.toString(16).padStart(2, '0')).join('');
function luminancia(rgb: RGB): number {
  const [r, g, b] = rgb.map(v => { const x = v / 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; });
  return .2126 * r + .7152 * g + .0722 * b;
}
function contraste(a: RGB, b: RGB): number {
  const x = luminancia(a), y = luminancia(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
function oscurecer(color: RGB, fondo: RGB, minimo: number): RGB {
  let resultado = color;
  for (let i = 1; i <= 20 && contraste(resultado, fondo) < minimo; i++) resultado = mezcla(color, negro, i / 20);
  return resultado;
}
export function paletaPersonal(color: string | null): Record<string, string> {
  if (!color || !/^#[0-9a-f]{6}$/i.test(color)) return {};
  const rgb = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)) as RGB;
  const suelo = mezcla(rgb, blanco, .96);
  const suave = mezcla(rgb, blanco, .90);
  // Acento legible incluso si se selecciona blanco o amarillo muy claro. Se conserva el matiz.
  const acento = oscurecer(rgb, suelo, 4.5);
  const hover = mezcla(acento, negro, .16);
  const tinta = oscurecer(rgb, suave, 7);
  const banda = mezcla(rgb, negro, .80);
  // Segundo tono del degradado atmosférico (banda, acceso, panel): más claro que el acento y aún legible sobre blanco.
  const secundario = oscurecer(mezcla(rgb, blanco, .18), blanco, 4.5);
  return {
    '--color-elegido': hex(rgb), '--acento': hex(acento), '--acento-hover': hex(hover),
    '--acento-suave': hex(suave), '--acento-pista': hex(mezcla(rgb, blanco, .78)),
    '--acento-tinta': hex(tinta), '--sobre-acento': '#ffffff',
    '--suelo': hex(suelo), '--superficie': '#ffffff',
    '--elevado': hex(mezcla(rgb, blanco, .94)), '--activo': hex(mezcla(rgb, blanco, .88)),
    '--borde': hex(mezcla(rgb, blanco, .80)), '--regla': hex(mezcla(rgb, blanco, .92)),
    '--borde-control': hex(oscurecer(rgb, suelo, 3)), '--cabecera-oscura': hex(banda),
    '--cabecera-oscura-2': hex(mezcla(rgb, blanco, .84)), '--detalle-en-banda': hex(mezcla(rgb, blanco, .75)),
    '--acento-secundario': hex(secundario), '--borde-fuerte': hex(mezcla(rgb, blanco, .62)),
    '--azul-300': hex(mezcla(rgb, blanco, .55)), '--secundario': hex(tinta), '--secundario-suave': hex(suave),
    '--halo-foco': `rgba(${rgb.join(',')},.22)`, '--burbuja-acceso': hex(mezcla(rgb, blanco, .78)),
    '--presentacion-acceso': hex(suelo), '--fondo-toast': hex(banda),
    '--pill-neutro-fondo': hex(mezcla(rgb, blanco, .94)), '--pill-neutro-tinta': hex(tinta),
  };
}
