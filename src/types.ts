export type Lang = 'en' | 'es';
export type Theme = 'system' | 'light' | 'dark';
export type View = 'qr' | 'credentials';
export type QrType = 'url' | 'text' | 'wifi' | 'email' | 'phone' | 'sms' | 'whatsapp' | 'contact';
export type Ecc = 'L' | 'M' | 'Q' | 'H';
export type ModuleStyle = 'square' | 'rounded' | 'dots';
export type QrFields = Record<string, string>;

export interface QrDesign {
  fg: string;
  bg: string;
  style: ModuleStyle;
  margin: number;
  ecc: Ecc;
}

export interface PasswordOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  noAmbiguous: boolean;
}

export interface Prefs {
  lang: Lang;
  theme: Theme;
}
