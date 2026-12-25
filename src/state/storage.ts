import type { Ecc, Modulo, PasswordOptions, Prefs, QrDesign } from '../types';

export const PREFS_KEY = 'qrco_prefs';
export const DESIGN_KEY = 'qrco_design';
export const PASSWORD_KEY = 'qrco_password_options';
const LEGACY_USER = 'app_user';
const LEGACY_KEYS = ['qr_history', 'cred_history', 'carnet_history', LEGACY_USER];

export const DEFAULT_PREFS: Prefs = { idioma: 'es', tema: 'system' };
export const DEFAULT_DESIGN: QrDesign = { fg: '#111827', bg: '#ffffff', modulo: 'cuadrado', margen: 4, ecc: 'M' };
export const DEFAULT_PASSWORD: PasswordOptions = { length: 16, upper: true, lower: true, digits: true, symbols: true, noAmbiguous: false };

const HEX = /^#[0-9a-f]{6}$/i;

function read(key: string): Record<string, unknown> {
  try {
    const raw = localStorage.getItem(key);
    const v = raw ? JSON.parse(raw) : null;
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}

export function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

export function clearLegacy(): void {
  try {
    LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
  } catch {
    return;
  }
}

export function loadPrefs(): Prefs {
  const saved = read(PREFS_KEY);
  const legacy = read(LEGACY_USER);
  const r = Object.keys(saved).length ? saved : { idioma: legacy.lang, tema: legacy.theme };
  return {
    idioma: r.idioma === 'en' ? 'en' : 'es',
    tema: r.tema === 'light' || r.tema === 'dark' ? r.tema : 'system',
  };
}

export function loadDesign(): QrDesign {
  const r = read(DESIGN_KEY);
  const modulos: Modulo[] = ['cuadrado', 'redondeado', 'puntos'];
  const eccs: Ecc[] = ['L', 'M', 'Q', 'H'];
  const margen = Number(r.margen);
  return {
    fg: typeof r.fg === 'string' && HEX.test(r.fg) ? r.fg : DEFAULT_DESIGN.fg,
    bg: typeof r.bg === 'string' && HEX.test(r.bg) ? r.bg : DEFAULT_DESIGN.bg,
    modulo: modulos.includes(r.modulo as Modulo) ? (r.modulo as Modulo) : DEFAULT_DESIGN.modulo,
    margen: Number.isInteger(margen) && margen >= 0 && margen <= 8 ? margen : DEFAULT_DESIGN.margen,
    ecc: eccs.includes(r.ecc as Ecc) ? (r.ecc as Ecc) : DEFAULT_DESIGN.ecc,
  };
}

export function loadPasswordOptions(): PasswordOptions {
  const r = read(PASSWORD_KEY);
  const bool = (k: keyof PasswordOptions) => (typeof r[k] === 'boolean' ? (r[k] as boolean) : (DEFAULT_PASSWORD[k] as boolean));
  const length = Number(r.length);
  return {
    length: Number.isInteger(length) && length >= 8 && length <= 64 ? length : DEFAULT_PASSWORD.length,
    upper: bool('upper'),
    lower: bool('lower'),
    digits: bool('digits'),
    symbols: bool('symbols'),
    noAmbiguous: bool('noAmbiguous'),
  };
}
