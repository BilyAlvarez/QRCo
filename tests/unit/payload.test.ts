import { describe, it, expect } from 'vitest';
import { buildPayload, validateFields, withScheme } from '../../src/qr/payload';
import { defaultFields } from '../../src/qr/fields';

describe('buildPayload', () => {
  it('añade https a los enlaces sin esquema', () => {
    expect(buildPayload('url', { url: 'www.ejemplo.com' })).toBe('https://www.ejemplo.com');
    expect(withScheme('http://ejemplo.com')).toBe('http://ejemplo.com');
  });

  it('genera el formato Wi-Fi escapando caracteres especiales', () => {
    expect(buildPayload('wifi', { ssid: 'Mi;Red', seguridad: 'WPA', clave: 'a:b,c"d', oculta: 'true' })).toBe('WIFI:T:WPA;S:Mi\\;Red;P:a\\:b\\,c\\"d;H:true;;');
    expect(buildPayload('wifi', { ssid: 'Abierta', seguridad: 'nopass', clave: 'x' })).toBe('WIFI:T:nopass;S:Abierta;;');
  });

  it('genera correo, teléfono, SMS y WhatsApp', () => {
    expect(buildPayload('email', { correo: 'correo@ejemplo.com', asunto: 'Hola mundo', mensaje: '' })).toBe('mailto:correo@ejemplo.com?subject=Hola%20mundo');
    expect(buildPayload('telefono', { telefono: '+1 000 000 0000' })).toBe('tel:+10000000000');
    expect(buildPayload('sms', { telefono: '000 000 0000', mensaje: 'Hola' })).toBe('SMSTO:0000000000:Hola');
    expect(buildPayload('whatsapp', { telefono: '+1 000 000 0000', mensaje: 'Hola, ¿qué tal?' })).toBe(
      'https://wa.me/10000000000?text=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F',
    );
  });

  it('genera una vCard con los campos completos', () => {
    const card = buildPayload('contacto', {
      nombre: 'Bily Álvarez',
      telefono: '000 000 0000',
      correo: 'correo@ejemplo.com',
      empresa: 'Empresa, S.A.',
      cargo: '',
      web: 'www.ejemplo.com',
      direccion: '',
    });
    expect(card.split('\n')).toEqual([
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Bily Álvarez;;;;',
      'FN:Bily Álvarez',
      'ORG:Empresa\\, S.A.',
      'TEL;TYPE=CELL:0000000000',
      'EMAIL:correo@ejemplo.com',
      'URL:https://www.ejemplo.com',
      'END:VCARD',
    ]);
  });
});

describe('validateFields', () => {
  it('marca obligatorios y formatos inválidos', () => {
    expect(validateFields('url', defaultFields('url'))).toEqual({ url: 'required' });
    expect(validateFields('url', { url: 'no es enlace' })).toEqual({ url: 'url' });
    expect(validateFields('email', { correo: 'correo@' })).toEqual({ correo: 'email' });
    expect(validateFields('telefono', { telefono: '12' })).toEqual({ telefono: 'phone' });
    expect(validateFields('contacto', { nombre: 'Bily Álvarez', correo: '' })).toEqual({});
  });

  it('exige una clave WPA de 8 a 63 caracteres salvo en redes abiertas', () => {
    expect(validateFields('wifi', { ssid: 'Red', seguridad: 'WPA', clave: '' })).toEqual({ clave: 'required' });
    expect(validateFields('wifi', { ssid: 'Red', seguridad: 'WPA', clave: 'corta' })).toEqual({ clave: 'wifiKey' });
    expect(validateFields('wifi', { ssid: 'Red', seguridad: 'WPA', clave: '12345678' })).toEqual({});
    expect(validateFields('wifi', { ssid: 'Red', seguridad: 'nopass', clave: '' })).toEqual({});
  });
});
