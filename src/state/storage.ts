import type { Ecc, Lang, ModuleStyle, PasswordOptions, Prefs, QrDesign } from '../types';

export const PREFS_KEY = 'qrco_prefs';
export const DESIGN_KEY = 'qrco_design';
export const PASSWORD_KEY = 'qrco_password_options';
const LEGACY_USER = 'app_user';
const LEGACY_KEYS = ['qr_history', 'cred_history', 'carnet_history', LEGACY_USER];

export const DEFAULT_PREFS: Prefs = { lang: 'en', theme: 'system' };

export function browserLang(): Lang {
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es') ? 'es' : 'en';
}
export const DEFAULT_DESIGN: QrDesign = { fg: '#111827', bg: '#ffffff', style: 'square', margin: 4, ecc: 'M' };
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
  const r = Object.keys(saved).length ? saved : { lang: legacy.lang, theme: legacy.theme };
  return {
    lang: r.lang === 'en' || r.lang === 'es' ? r.lang : browserLang(),
    theme: r.theme === 'light' || r.theme === 'dark' ? r.theme : 'system',
  };
}

export function loadDesign(): QrDesign {
  const r = read(DESIGN_KEY);
  const styles: ModuleStyle[] = ['square', 'rounded', 'dots'];
  const eccs: Ecc[] = ['L', 'M', 'Q', 'H'];
  const margin = Number(r.margin);
  return {
    fg: typeof r.fg === 'string' && HEX.test(r.fg) ? r.fg : DEFAULT_DESIGN.fg,
    bg: typeof r.bg === 'string' && HEX.test(r.bg) ? r.bg : DEFAULT_DESIGN.bg,
    style: styles.includes(r.style as ModuleStyle) ? (r.style as ModuleStyle) : DEFAULT_DESIGN.style,
    margin: Number.isInteger(margin) && margin >= 0 && margin <= 8 ? margin : DEFAULT_DESIGN.margin,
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
