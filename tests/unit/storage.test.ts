// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { DEFAULT_DESIGN, DESIGN_KEY, PREFS_KEY, clearLegacy, loadDesign, loadPasswordOptions, loadPrefs } from '../../src/state/storage';
import { scanIssue } from '../../src/utils/contrast';
import { maskPhone } from '../../src/utils/masks';

describe('storage', () => {
  beforeEach(() => localStorage.clear());

  it('valida el diseño guardado', () => {
    localStorage.setItem(DESIGN_KEY, JSON.stringify({ fg: 'red;}', bg: '#000000', modulo: 'otro', margen: 99, ecc: 'Q' }));
    expect(loadDesign()).toEqual({ ...DEFAULT_DESIGN, bg: '#000000', ecc: 'Q' });
  });

  it('toma idioma y tema del perfil antiguo y borra las claves antiguas', () => {
    localStorage.setItem('app_user', JSON.stringify({ name: 'x', lang: 'en', theme: 'dark' }));
    localStorage.setItem('cred_history', JSON.stringify([{ password: 'secreta' }]));
    expect(loadPrefs()).toEqual({ idioma: 'en', tema: 'dark' });
    clearLegacy();
    expect(localStorage.getItem('cred_history')).toBeNull();
    expect(localStorage.getItem('app_user')).toBeNull();
    localStorage.setItem(PREFS_KEY, JSON.stringify({ idioma: 'es', tema: 'light' }));
    expect(loadPrefs()).toEqual({ idioma: 'es', tema: 'light' });
  });

  it('valida las opciones de contraseña', () => {
    localStorage.setItem('qrco_password_options', JSON.stringify({ length: 3, symbols: false }));
    expect(loadPasswordOptions()).toMatchObject({ length: 16, symbols: false, upper: true });
  });
});

describe('utilidades', () => {
  it('detecta problemas de lectura por colores', () => {
    expect(scanIssue('#111827', '#ffffff')).toBeNull();
    expect(scanIssue('#cccccc', '#ffffff')).toBe('lowContrast');
    expect(scanIssue('#ffffff', '#000000')).toBe('inverted');
  });

  it('aplica la máscara de teléfono', () => {
    expect(maskPhone('+10000000000')).toBe('+1 000 000 0000');
    expect(maskPhone('0000000000')).toBe('000 000 0000');
  });
});
