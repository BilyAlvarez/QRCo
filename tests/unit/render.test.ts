import { describe, it, expect } from 'vitest';
import { makeMatrix, renderSvg } from '../../src/qr/render';
import { DEFAULT_DESIGN } from '../../src/state/storage';

describe('makeMatrix', () => {
  it('creates a square matrix with the finder patterns', () => {
    const m = makeMatrix('https://www.example.com', 'M');
    expect(m).not.toBeNull();
    const n = m!.length;
    expect(m!.every((row) => row.length === n)).toBe(true);
    expect(m![0].slice(0, 7).every(Boolean)).toBe(true);
    expect(m![0][n - 1]).toBe(true);
  });

  it('encodes accents as UTF-8 and returns null when it does not fit', () => {
    const ascii = makeMatrix('a'.repeat(40), 'L')!;
    const utf8 = makeMatrix('ñ'.repeat(40), 'L')!;
    expect(utf8.length).toBeGreaterThan(ascii.length);
    expect(makeMatrix('x'.repeat(3000), 'H')).toBeNull();
    expect(makeMatrix('', 'M')).toBeNull();
  });
});

describe('renderSvg', () => {
  const m = makeMatrix('QRCo', 'M')!;

  it('uses the given colors and margin', () => {
    const svg = renderSvg(m, { ...DEFAULT_DESIGN, fg: '#ff0000', bg: '#00ff00', margin: 2 });
    const total = m.length + 4;
    expect(svg).toContain(`viewBox="0 0 ${total} ${total}"`);
    expect(svg).toContain('fill="#ff0000"');
    expect(svg).toContain('fill="#00ff00"');
  });

  it('draws dots or rounded modules depending on the style', () => {
    expect(renderSvg(m, { ...DEFAULT_DESIGN, style: 'dots' })).toContain('<circle');
    expect(renderSvg(m, { ...DEFAULT_DESIGN, style: 'rounded' })).toContain('rx="0.3"');
    expect(renderSvg(m, DEFAULT_DESIGN)).not.toContain('<circle');
  });

  it('places the logo in the center', () => {
    const svg = renderSvg(makeMatrix('QRCo', 'H')!, DEFAULT_DESIGN, 'data:image/png;base64,AAAA');
    expect(svg).toContain('<image href="data:image/png;base64,AAAA"');
  });
});
