import type { PasswordOptions } from '../types';

export const CHARSETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.?',
} as const;

const AMBIGUOUS = /[Il1O0o]/g;

export const MIN_LENGTH = 8;
export const MAX_LENGTH = 64;

export type Rng = (max: number) => number;

export const cryptoRng: Rng = (max) => {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let x: number;
  do {
    crypto.getRandomValues(buf);
    x = buf[0];
  } while (x >= limit);
  return x % max;
};

export function pools(opts: PasswordOptions): string[] {
  const keys = (['upper', 'lower', 'digits', 'symbols'] as const).filter((k) => opts[k]);
  const list = (keys.length ? keys : (['lower'] as const)).map((k) => CHARSETS[k] as string);
  return opts.noAmbiguous ? list.map((s) => s.replace(AMBIGUOUS, '')) : list;
}

export function generatePassword(opts: PasswordOptions, rng: Rng = cryptoRng): string {
  const length = Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, Math.round(opts.length)));
  const sets = pools(opts);
  const all = sets.join('');
  const chars = sets.map((s) => s[rng(s.length)]);
  while (chars.length < length) chars.push(all[rng(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = rng(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

export function entropyBits(opts: PasswordOptions): number {
  const size = pools(opts).join('').length;
  return Math.round(opts.length * Math.log2(size));
}

export type Strength = 'weak' | 'fair' | 'strong' | 'veryStrong';

export function strength(bits: number): Strength {
  if (bits < 50) return 'weak';
  if (bits < 70) return 'fair';
  if (bits < 100) return 'strong';
  return 'veryStrong';
}
