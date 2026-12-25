import qrcode from 'qrcode-generator';
import type { Ecc, QrDesign } from '../types';

qrcode.stringToBytes = qrcode.stringToBytesFuncs['UTF-8'];

export type Matrix = boolean[][];

export function makeMatrix(text: string, ecc: Ecc): Matrix | null {
  if (!text) return null;
  try {
    const qr = qrcode(0, ecc);
    qr.addData(text, 'Byte');
    qr.make();
    const n = qr.getModuleCount();
    return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)));
  } catch {
    return null;
  }
}

const isFinder = (r: number, c: number, n: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);

export const LOGO_RATIO = 0.22;

function finder(x: number, y: number, round: number): string {
  const outer = round
    ? `M${x + round},${y}h${7 - 2 * round}a${round},${round} 0 0 1 ${round},${round}v${7 - 2 * round}a${round},${round} 0 0 1 -${round},${round}h-${7 - 2 * round}a${round},${round} 0 0 1 -${round},-${round}v-${7 - 2 * round}a${round},${round} 0 0 1 ${round},-${round}z`
    : `M${x},${y}h7v7h-7z`;
  const r2 = round ? round * 0.6 : 0;
  const hole = r2
    ? `M${x + 1 + r2},${y + 1}h${5 - 2 * r2}a${r2},${r2} 0 0 1 ${r2},${r2}v${5 - 2 * r2}a${r2},${r2} 0 0 1 -${r2},${r2}h-${5 - 2 * r2}a${r2},${r2} 0 0 1 -${r2},-${r2}v-${5 - 2 * r2}a${r2},${r2} 0 0 1 ${r2},-${r2}z`
    : `M${x + 1},${y + 1}h5v5h-5z`;
  const r3 = round ? round * 0.5 : 0;
  const center = r3
    ? `M${x + 2 + r3},${y + 2}h${3 - 2 * r3}a${r3},${r3} 0 0 1 ${r3},${r3}v${3 - 2 * r3}a${r3},${r3} 0 0 1 -${r3},${r3}h-${3 - 2 * r3}a${r3},${r3} 0 0 1 -${r3},-${r3}v-${3 - 2 * r3}a${r3},${r3} 0 0 1 ${r3},-${r3}z`
    : `M${x + 2},${y + 2}h3v3h-3z`;
  return `${outer}${hole}${center}`;
}

export function renderSvg(matrix: Matrix, design: QrDesign, logo?: string | null): string {
  const n = matrix.length;
  const m = design.margen;
  const total = n + m * 2;
  const logoSize = logo ? Math.ceil(n * LOGO_RATIO) | 1 : 0;
  const logoStart = (n - logoSize) / 2;
  const inLogo = (r: number, c: number) => logo && r >= logoStart - 1 && r < logoStart + logoSize + 1 && c >= logoStart - 1 && c < logoStart + logoSize + 1;
  const styled = design.modulo !== 'cuadrado';

  let path = '';
  let dots = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (!matrix[r][c] || inLogo(r, c)) continue;
      if (styled && isFinder(r, c, n)) continue;
      const x = c + m;
      const y = r + m;
      if (design.modulo === 'puntos') dots += `<circle cx="${x + 0.5}" cy="${y + 0.5}" r="0.42"/>`;
      else if (design.modulo === 'redondeado') dots += `<rect x="${x + 0.05}" y="${y + 0.05}" width="0.9" height="0.9" rx="0.3"/>`;
      else path += `M${x},${y}h1v1h-1z`;
    }
  }
  if (styled) {
    const round = design.modulo === 'puntos' ? 2 : 1.2;
    path += finder(m, m, round) + finder(m + n - 7, m, round) + finder(m, m + n - 7, round);
  }

  const logoMarkup = logo
    ? `<rect x="${m + logoStart - 0.5}" y="${m + logoStart - 0.5}" width="${logoSize + 1}" height="${logoSize + 1}" rx="1" fill="${design.bg}"/><image href="${logo}" x="${m + logoStart}" y="${m + logoStart}" width="${logoSize}" height="${logoSize}" preserveAspectRatio="xMidYMid meet"/>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${total * 10}" height="${total * 10}"${styled ? '' : ' shape-rendering="crispEdges"'}><rect width="${total}" height="${total}" fill="${design.bg}"/><g fill="${design.fg}"><path fill-rule="evenodd" d="${path}"/>${dots}</g>${logoMarkup}</svg>`;
}
