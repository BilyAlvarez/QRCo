import { describe, it, expect } from 'vitest';
import { CHARSETS, cryptoRng, entropyBits, generatePassword, pools, strength } from '../../src/credentials/password';
import { usernameSuggestions } from '../../src/credentials/username';
import { DEFAULT_PASSWORD } from '../../src/state/storage';

describe('generatePassword', () => {
  it('respects the length and includes every chosen type', () => {
    for (let i = 0; i < 50; i++) {
      const p = generatePassword({ ...DEFAULT_PASSWORD, length: 12 });
      expect(p).toHaveLength(12);
      expect(p).toMatch(/[A-Z]/);
      expect(p).toMatch(/[a-z]/);
      expect(p).toMatch(/\d/);
      expect([...p].some((ch) => CHARSETS.symbols.includes(ch))).toBe(true);
    }
  });

  it('clamps the length and avoids look-alike characters', () => {
    expect(generatePassword({ ...DEFAULT_PASSWORD, length: 2 })).toHaveLength(8);
    expect(generatePassword({ ...DEFAULT_PASSWORD, length: 500 })).toHaveLength(64);
    const p = generatePassword({ ...DEFAULT_PASSWORD, length: 64, noAmbiguous: true });
    expect(p).not.toMatch(/[Il1O0o]/);
  });

  it('falls back to lowercase when no type is chosen', () => {
    const opts = { ...DEFAULT_PASSWORD, upper: false, lower: false, digits: false, symbols: false };
    expect(pools(opts)).toEqual([CHARSETS.lower]);
    expect(generatePassword(opts)).toMatch(/^[a-z]+$/);
  });

  it('keeps the random generator within range', () => {
    for (let i = 0; i < 200; i++) {
      const n = cryptoRng(7);
      expect(n).toBeGreaterThanOrEqual(0);
      expect(n).toBeLessThan(7);
    }
  });

  it('computes entropy and strength', () => {
    expect(entropyBits({ ...DEFAULT_PASSWORD, length: 16 })).toBe(Math.round(16 * Math.log2(26 + 26 + 10 + CHARSETS.symbols.length)));
    expect(strength(40)).toBe('weak');
    expect(strength(60)).toBe('fair');
    expect(strength(80)).toBe('strong');
    expect(strength(120)).toBe('veryStrong');
  });
});

describe('usernameSuggestions', () => {
  it('suggests accent-free usernames from the first name and surname', () => {
    const list = usernameSuggestions('Bily Manuel Álvarez Sánchez');
    expect(list[0]).toBe('bily.alvarez');
    expect(list).toContain('balvarez');
    expect(list).toContain('balvarezs');
    expect(list.every((u) => /^[a-z0-9._]+$/.test(u))).toBe(true);
  });

  it('works with two, one or no words and adds a suffix', () => {
    expect(usernameSuggestions('Bily Álvarez')).toContain('alvarezb');
    expect(usernameSuggestions('Bily')).toEqual(['bily']);
    expect(usernameSuggestions('   ')).toEqual([]);
    expect(usernameSuggestions('Bily Álvarez', '42')[0]).toBe('bily.alvarez42');
  });
});
