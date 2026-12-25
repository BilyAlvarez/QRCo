import type { QrFields, QrType } from '../types';
import { QR_FIELDS } from './fields';
import { isValidEmail, isValidPhone, isValidUrl, phoneDigits } from '../utils/masks';

export type FieldError = 'required' | 'email' | 'url' | 'phone' | 'wifiKey';

const v = (fields: QrFields, key: string) => (fields[key] ?? '').trim();

const escWifi = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');

const escVcard = (s: string) =>
  s
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/([,;])/g, '\\$1');

export const withScheme = (url: string) => (/^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url}`);

export function buildPayload(qrType: QrType, fields: QrFields): string {
  switch (qrType) {
    case 'url':
      return v(fields, 'url') ? withScheme(v(fields, 'url')) : '';
    case 'text':
      return fields.text ?? '';
    case 'wifi': {
      const sec = v(fields, 'security') || 'WPA';
      const password = sec === 'nopass' ? '' : `P:${escWifi(fields.password ?? '')};`;
      const hidden = fields.hidden === 'true' ? 'H:true;' : '';
      return `WIFI:T:${sec};S:${escWifi(v(fields, 'ssid'))};${password}${hidden};`;
    }
    case 'email': {
      const params = [
        v(fields, 'subject') && `subject=${encodeURIComponent(v(fields, 'subject'))}`,
        v(fields, 'message') && `body=${encodeURIComponent(v(fields, 'message'))}`,
      ].filter(Boolean);
      return `mailto:${v(fields, 'email')}${params.length ? `?${params.join('&')}` : ''}`;
    }
    case 'phone':
      return `tel:${phoneDigits(v(fields, 'phone'))}`;
    case 'sms':
      return `SMSTO:${phoneDigits(v(fields, 'phone'))}:${v(fields, 'message')}`;
    case 'whatsapp': {
      const numero = phoneDigits(v(fields, 'phone')).replace(/^\+/, '');
      const text = v(fields, 'message');
      return `https://wa.me/${numero}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
    }
    case 'contact': {
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${escVcard(v(fields, 'name'))};;;;`,
        `FN:${escVcard(v(fields, 'name'))}`,
        v(fields, 'company') && `ORG:${escVcard(v(fields, 'company'))}`,
        v(fields, 'jobTitle') && `TITLE:${escVcard(v(fields, 'jobTitle'))}`,
        v(fields, 'phone') && `TEL;TYPE=CELL:${phoneDigits(v(fields, 'phone'))}`,
        v(fields, 'email') && `EMAIL:${v(fields, 'email')}`,
        v(fields, 'web') && `URL:${withScheme(v(fields, 'web'))}`,
        v(fields, 'address') && `ADR:;;${escVcard(v(fields, 'address'))};;;;`,
        'END:VCARD',
      ].filter(Boolean);
      return lines.join('\n');
    }
  }
}

export function validateFields(qrType: QrType, fields: QrFields): Record<string, FieldError> {
  const errors: Record<string, FieldError> = {};
  for (const spec of QR_FIELDS[qrType]) {
    const value = v(fields, spec.key);
    if (spec.required && !value) {
      errors[spec.key] = 'required';
      continue;
    }
    if (!value) continue;
    if (spec.kind === 'email' && !isValidEmail(value)) errors[spec.key] = 'email';
    if (spec.kind === 'url' && !isValidUrl(value)) errors[spec.key] = 'url';
    if (spec.kind === 'tel' && !isValidPhone(value)) errors[spec.key] = 'phone';
  }
  if (qrType === 'wifi' && fields.security !== 'nopass') {
    const password = fields.password ?? '';
    if (!password) errors.password = 'required';
    else if (fields.security === 'WPA' && (password.length < 8 || password.length > 63)) errors.password = 'wifiKey';
  }
  return errors;
}
