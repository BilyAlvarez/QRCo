import type { QrFields, QrTipo } from '../types';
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

export function buildPayload(tipo: QrTipo, fields: QrFields): string {
  switch (tipo) {
    case 'url':
      return v(fields, 'url') ? withScheme(v(fields, 'url')) : '';
    case 'texto':
      return fields.texto ?? '';
    case 'wifi': {
      const sec = v(fields, 'seguridad') || 'WPA';
      const clave = sec === 'nopass' ? '' : `P:${escWifi(fields.clave ?? '')};`;
      const oculta = fields.oculta === 'true' ? 'H:true;' : '';
      return `WIFI:T:${sec};S:${escWifi(v(fields, 'ssid'))};${clave}${oculta};`;
    }
    case 'email': {
      const params = [
        v(fields, 'asunto') && `subject=${encodeURIComponent(v(fields, 'asunto'))}`,
        v(fields, 'mensaje') && `body=${encodeURIComponent(v(fields, 'mensaje'))}`,
      ].filter(Boolean);
      return `mailto:${v(fields, 'correo')}${params.length ? `?${params.join('&')}` : ''}`;
    }
    case 'telefono':
      return `tel:${phoneDigits(v(fields, 'telefono'))}`;
    case 'sms':
      return `SMSTO:${phoneDigits(v(fields, 'telefono'))}:${v(fields, 'mensaje')}`;
    case 'whatsapp': {
      const numero = phoneDigits(v(fields, 'telefono')).replace(/^\+/, '');
      const texto = v(fields, 'mensaje');
      return `https://wa.me/${numero}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;
    }
    case 'contacto': {
      const lines = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:${escVcard(v(fields, 'nombre'))};;;;`,
        `FN:${escVcard(v(fields, 'nombre'))}`,
        v(fields, 'empresa') && `ORG:${escVcard(v(fields, 'empresa'))}`,
        v(fields, 'cargo') && `TITLE:${escVcard(v(fields, 'cargo'))}`,
        v(fields, 'telefono') && `TEL;TYPE=CELL:${phoneDigits(v(fields, 'telefono'))}`,
        v(fields, 'correo') && `EMAIL:${v(fields, 'correo')}`,
        v(fields, 'web') && `URL:${withScheme(v(fields, 'web'))}`,
        v(fields, 'direccion') && `ADR:;;${escVcard(v(fields, 'direccion'))};;;;`,
        'END:VCARD',
      ].filter(Boolean);
      return lines.join('\n');
    }
  }
}

export function validateFields(tipo: QrTipo, fields: QrFields): Record<string, FieldError> {
  const errors: Record<string, FieldError> = {};
  for (const spec of QR_FIELDS[tipo]) {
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
  if (tipo === 'wifi' && fields.seguridad !== 'nopass') {
    const clave = fields.clave ?? '';
    if (!clave) errors.clave = 'required';
    else if (fields.seguridad === 'WPA' && (clave.length < 8 || clave.length > 63)) errors.clave = 'wifiKey';
  }
  return errors;
}
