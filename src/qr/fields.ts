import type { QrTipo } from '../types';

export type FieldKind = 'text' | 'url' | 'email' | 'tel' | 'textarea' | 'password' | 'select' | 'checkbox';

export interface FieldSpec {
  key: string;
  kind: FieldKind;
  required?: boolean;
  options?: string[];
  max?: number;
  wide?: boolean;
}

export const QR_TIPOS: QrTipo[] = ['url', 'texto', 'wifi', 'email', 'telefono', 'sms', 'whatsapp', 'contacto'];

export const QR_FIELDS: Record<QrTipo, FieldSpec[]> = {
  url: [{ key: 'url', kind: 'url', required: true, wide: true }],
  texto: [{ key: 'texto', kind: 'textarea', required: true, max: 1000, wide: true }],
  wifi: [
    { key: 'ssid', kind: 'text', required: true, max: 32 },
    { key: 'seguridad', kind: 'select', options: ['WPA', 'WEP', 'nopass'] },
    { key: 'clave', kind: 'password', max: 63, wide: true },
    { key: 'oculta', kind: 'checkbox', wide: true },
  ],
  email: [
    { key: 'correo', kind: 'email', required: true, wide: true },
    { key: 'asunto', kind: 'text', max: 120, wide: true },
    { key: 'mensaje', kind: 'textarea', max: 500, wide: true },
  ],
  telefono: [{ key: 'telefono', kind: 'tel', required: true, wide: true }],
  sms: [
    { key: 'telefono', kind: 'tel', required: true, wide: true },
    { key: 'mensaje', kind: 'textarea', max: 300, wide: true },
  ],
  whatsapp: [
    { key: 'telefono', kind: 'tel', required: true, wide: true },
    { key: 'mensaje', kind: 'textarea', max: 300, wide: true },
  ],
  contacto: [
    { key: 'nombre', kind: 'text', required: true, max: 80, wide: true },
    { key: 'telefono', kind: 'tel' },
    { key: 'correo', kind: 'email' },
    { key: 'empresa', kind: 'text', max: 80 },
    { key: 'cargo', kind: 'text', max: 80 },
    { key: 'web', kind: 'url', wide: true },
    { key: 'direccion', kind: 'text', max: 120, wide: true },
  ],
};

export const defaultFields = (tipo: QrTipo): Record<string, string> =>
  Object.fromEntries(QR_FIELDS[tipo].map((f) => [f.key, f.kind === 'select' ? (f.options?.[0] ?? '') : '']));
