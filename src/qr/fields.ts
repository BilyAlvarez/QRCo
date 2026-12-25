import type { QrType } from '../types';

export type FieldKind = 'text' | 'url' | 'email' | 'tel' | 'textarea' | 'password' | 'select' | 'checkbox';

export interface FieldSpec {
  key: string;
  kind: FieldKind;
  required?: boolean;
  options?: string[];
  max?: number;
  wide?: boolean;
}

export const QR_TYPES: QrType[] = ['url', 'text', 'wifi', 'email', 'phone', 'sms', 'whatsapp', 'contact'];

export const QR_FIELDS: Record<QrType, FieldSpec[]> = {
  url: [{ key: 'url', kind: 'url', required: true, wide: true }],
  text: [{ key: 'text', kind: 'textarea', required: true, max: 1000, wide: true }],
  wifi: [
    { key: 'ssid', kind: 'text', required: true, max: 32 },
    { key: 'security', kind: 'select', options: ['WPA', 'WEP', 'nopass'] },
    { key: 'password', kind: 'password', max: 63, wide: true },
    { key: 'hidden', kind: 'checkbox', wide: true },
  ],
  email: [
    { key: 'email', kind: 'email', required: true, wide: true },
    { key: 'subject', kind: 'text', max: 120, wide: true },
    { key: 'message', kind: 'textarea', max: 500, wide: true },
  ],
  phone: [{ key: 'phone', kind: 'tel', required: true, wide: true }],
  sms: [
    { key: 'phone', kind: 'tel', required: true, wide: true },
    { key: 'message', kind: 'textarea', max: 300, wide: true },
  ],
  whatsapp: [
    { key: 'phone', kind: 'tel', required: true, wide: true },
    { key: 'message', kind: 'textarea', max: 300, wide: true },
  ],
  contact: [
    { key: 'name', kind: 'text', required: true, max: 80, wide: true },
    { key: 'phone', kind: 'tel' },
    { key: 'email', kind: 'email' },
    { key: 'company', kind: 'text', max: 80 },
    { key: 'jobTitle', kind: 'text', max: 80 },
    { key: 'web', kind: 'url', wide: true },
    { key: 'address', kind: 'text', max: 120, wide: true },
  ],
};

export const defaultFields = (qrType: QrType): Record<string, string> =>
  Object.fromEntries(QR_FIELDS[qrType].map((f) => [f.key, f.kind === 'select' ? (f.options?.[0] ?? '') : '']));
