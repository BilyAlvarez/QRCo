export type Idioma = 'es' | 'en';
export type Tema = 'system' | 'light' | 'dark';
export type Vista = 'qr' | 'credenciales';
export type QrTipo = 'url' | 'texto' | 'wifi' | 'email' | 'telefono' | 'sms' | 'whatsapp' | 'contacto';
export type Ecc = 'L' | 'M' | 'Q' | 'H';
export type Modulo = 'cuadrado' | 'redondeado' | 'puntos';
export type QrFields = Record<string, string>;

export interface QrDesign {
  fg: string;
  bg: string;
  modulo: Modulo;
  margen: number;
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
  idioma: Idioma;
  tema: Tema;
}
