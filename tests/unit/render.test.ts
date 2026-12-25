import { describe, it, expect } from 'vitest';
import { makeMatrix, renderSvg } from '../../src/qr/render';
import { DEFAULT_DESIGN } from '../../src/state/storage';

describe('makeMatrix', () => {
  it('crea una matriz cuadrada con los patrones de posición', () => {
    const m = makeMatrix('https://www.ejemplo.com', 'M');
    expect(m).not.toBeNull();
    const n = m!.length;
    expect(m!.every((row) => row.length === n)).toBe(true);
    expect(m![0].slice(0, 7).every(Boolean)).toBe(true);
    expect(m![0][n - 1]).toBe(true);
  });

  it('codifica acentos en UTF-8 y devuelve null si no cabe', () => {
    const ascii = makeMatrix('a'.repeat(40), 'L')!;
    const utf8 = makeMatrix('ñ'.repeat(40), 'L')!;
    expect(utf8.length).toBeGreaterThan(ascii.length);
    expect(makeMatrix('x'.repeat(3000), 'H')).toBeNull();
    expect(makeMatrix('', 'M')).toBeNull();
  });
});

describe('renderSvg', () => {
  const m = makeMatrix('QRCo', 'M')!;

  it('usa los colores y el margen indicados', () => {
    const svg = renderSvg(m, { ...DEFAULT_DESIGN, fg: '#ff0000', bg: '#00ff00', margen: 2 });
    const total = m.length + 4;
    expect(svg).toContain(`viewBox="0 0 ${total} ${total}"`);
    expect(svg).toContain('fill="#ff0000"');
    expect(svg).toContain('fill="#00ff00"');
  });

  it('dibuja puntos o módulos redondeados según el estilo', () => {
    expect(renderSvg(m, { ...DEFAULT_DESIGN, modulo: 'puntos' })).toContain('<circle');
    expect(renderSvg(m, { ...DEFAULT_DESIGN, modulo: 'redondeado' })).toContain('rx="0.3"');
    expect(renderSvg(m, DEFAULT_DESIGN)).not.toContain('<circle');
  });

  it('incluye el logo en el centro', () => {
    const svg = renderSvg(makeMatrix('QRCo', 'H')!, DEFAULT_DESIGN, 'data:image/png;base64,AAAA');
    expect(svg).toContain('<image href="data:image/png;base64,AAAA"');
  });
});
