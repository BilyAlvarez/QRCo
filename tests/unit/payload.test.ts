import { describe, it, expect } from 'vitest';
import { buildPayload, validateFields, withScheme } from '../../src/qr/payload';
import { defaultFields } from '../../src/qr/fields';

describe('buildPayload', () => {
  it('adds https to links without a scheme', () => {
    expect(buildPayload('url', { url: 'www.example.com' })).toBe('https://www.example.com');
    expect(withScheme('http://example.com')).toBe('http://example.com');
  });

  it('builds the Wi-Fi format escaping special characters', () => {
    expect(buildPayload('wifi', { ssid: 'Mi;Red', security: 'WPA', password: 'a:b,c"d', hidden: 'true' })).toBe(
      'WIFI:T:WPA;S:Mi\\;Red;P:a\\:b\\,c\\"d;H:true;;',
    );
    expect(buildPayload('wifi', { ssid: 'Abierta', security: 'nopass', password: 'x' })).toBe('WIFI:T:nopass;S:Abierta;;');
  });

  it('builds email, phone, SMS and WhatsApp', () => {
    expect(buildPayload('email', { email: 'email@example.com', subject: 'Hello world', message: '' })).toBe('mailto:email@example.com?subject=Hello%20world');
    expect(buildPayload('phone', { phone: '+1 000 000 0000' })).toBe('tel:+10000000000');
    expect(buildPayload('sms', { phone: '000 000 0000', message: 'Hello' })).toBe('SMSTO:0000000000:Hello');
    expect(buildPayload('whatsapp', { phone: '+1 000 000 0000', message: 'Hello, café?' })).toBe('https://wa.me/10000000000?text=Hello%2C%20caf%C3%A9%3F');
  });

  it('builds a vCard with every field', () => {
    const card = buildPayload('contact', {
      name: 'Bily Álvarez',
      phone: '000 000 0000',
      email: 'email@example.com',
      company: 'Company, S.A.',
      jobTitle: '',
      web: 'www.example.com',
      address: '',
    });
    expect(card.split('\n')).toEqual([
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Bily Álvarez;;;;',
      'FN:Bily Álvarez',
      'ORG:Company\\, S.A.',
      'TEL;TYPE=CELL:0000000000',
      'EMAIL:email@example.com',
      'URL:https://www.example.com',
      'END:VCARD',
    ]);
  });
});

describe('validateFields', () => {
  it('flags required fields and invalid formats', () => {
    expect(validateFields('url', defaultFields('url'))).toEqual({ url: 'required' });
    expect(validateFields('url', { url: 'no es enlace' })).toEqual({ url: 'url' });
    expect(validateFields('email', { email: 'email@' })).toEqual({ email: 'email' });
    expect(validateFields('phone', { phone: '12' })).toEqual({ phone: 'phone' });
    expect(validateFields('contact', { name: 'Bily Álvarez', email: '' })).toEqual({});
  });

  it('requires an 8 to 63 character WPA key except on open networks', () => {
    expect(validateFields('wifi', { ssid: 'Red', security: 'WPA', password: '' })).toEqual({ password: 'required' });
    expect(validateFields('wifi', { ssid: 'Red', security: 'WPA', password: 'corta' })).toEqual({ password: 'wifiKey' });
    expect(validateFields('wifi', { ssid: 'Red', security: 'WPA', password: '12345678' })).toEqual({});
    expect(validateFields('wifi', { ssid: 'Red', security: 'nopass', password: '' })).toEqual({});
  });
});
