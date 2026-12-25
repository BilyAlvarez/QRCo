// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import App from '../../src/App';

describe('QR code', () => {
  beforeEach(() => {
    localStorage.clear();
    location.hash = '';
  });
  afterEach(() => cleanup());

  it('shows the preview when a valid link is typed', () => {
    render(<App />);
    expect(screen.getByText('Fill in the content to see your code.')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: /Link/ }));
    fireEvent.change(screen.getByLabelText(/^Link/), { target: { value: 'www.example.com' } });
    expect(document.querySelector('.qr-image svg')).toBeTruthy();
    expect(screen.getByText('23 characters')).toBeTruthy();
  });

  it('shows a toast and flags the fields when downloading without data', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Download SVG/ }));
    expect(screen.getByText('Check the highlighted fields')).toBeTruthy();
    expect(screen.getByText('This field is required')).toBeTruthy();
  });

  it('changes type and applies the phone mask', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('radio', { name: /WhatsApp/ }));
    const tel = screen.getByLabelText(/^Phone/) as HTMLInputElement;
    fireEvent.change(tel, { target: { value: '+10000000000' } });
    expect(tel.value).toBe('+1 000 000 0000');
    expect(document.querySelector('.qr-image svg')).toBeTruthy();
  });

  it('hides the Wi-Fi password on open networks', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('radio', { name: /Wi-Fi/ }));
    expect(screen.getByLabelText(/^Network password/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/^Security/), { target: { value: 'nopass' } });
    expect(screen.queryByLabelText(/^Network password/)).toBeNull();
  });

  it('saves the design and warns about low contrast', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Go to tabs/ }));
    fireEvent.click(screen.getByRole('tab', { name: /Design/ }));
    fireEvent.change(screen.getByLabelText('Code color'), { target: { value: '#dddddd' } });
    expect(screen.getByRole('alert').textContent).toMatch(/Low contrast/);
    fireEvent.click(screen.getByRole('button', { name: 'Dots' }));
    expect(JSON.parse(localStorage.getItem('qrco_design') ?? '{}')).toMatchObject({ fg: '#dddddd', style: 'dots' });
    fireEvent.click(screen.getByRole('button', { name: /Reset design/ }));
    expect(JSON.parse(localStorage.getItem('qrco_design') ?? '{}')).toMatchObject({ fg: '#111827', style: 'square' });
  });
});

describe('Wizard and tabs', () => {
  beforeEach(() => {
    localStorage.clear();
    location.hash = '';
  });
  afterEach(() => cleanup());

  it('blocks moving on with incomplete content and ends in tabs', () => {
    render(<App />);
    expect(screen.getByText(/Step 1 of 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Next/ }));
    expect(screen.getByText(/Step 2 of 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Next/ }));
    expect(screen.getByText('Check the highlighted fields')).toBeTruthy();
    expect(screen.getByText(/Step 2 of 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Design/ }));
    expect(screen.getByText(/Step 2 of 3/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/^Link/), { target: { value: 'www.example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Next/ }));
    expect(screen.getByText(/Step 3 of 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Finish/ }));
    expect(screen.getByRole('tablist')).toBeTruthy();
    expect(screen.getByText('Your code is ready. Download it from the preview.')).toBeTruthy();
  });

  it('flags invalid content in the tabs and supports keyboard navigation', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Go to tabs/ }));
    const content = screen.getByRole('tab', { name: /Content/ });
    expect(content.getAttribute('aria-selected')).toBe('true');
    expect(content.querySelector('.bi-exclamation-circle')).toBeTruthy();
    fireEvent.keyDown(content, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: /Design/ }).getAttribute('aria-selected')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /New QR/ }));
    expect(screen.getByText(/Step 1 of 3/)).toBeTruthy();
  });
});

describe('Credentials', () => {
  beforeEach(() => {
    localStorage.clear();
    location.hash = '#credentials';
  });
  afterEach(() => cleanup());

  it('suggests usernames and generates passwords without storing them', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Bily Manuel Álvarez Sánchez' } });
    expect(screen.getByText('bily.alvarez')).toBeTruthy();
    const out = document.querySelector('.password-value') as HTMLElement;
    expect(out.textContent).toHaveLength(16);
    fireEvent.change(screen.getByLabelText(/Length/), { target: { value: '24' } });
    expect(out.textContent).toHaveLength(24);
    expect(JSON.stringify(localStorage)).not.toContain(out.textContent);
  });

  it('does not allow unchecking every character type', () => {
    render(<App />);
    for (const name of [/Uppercase/, /Numbers/, /Symbols/, /Lowercase/]) fireEvent.click(screen.getByLabelText(name));
    expect((screen.getByLabelText(/Lowercase/) as HTMLInputElement).checked).toBe(true);
    expect((document.querySelector('.password-value') as HTMLElement).textContent).toMatch(/^[a-z]+$/);
  });

  it('creates a Wi-Fi QR with the generated password', () => {
    render(<App />);
    const pass = (document.querySelector('.password-value') as HTMLElement).textContent ?? '';
    fireEvent.click(screen.getByRole('button', { name: /Create a Wi-Fi QR/ }));
    expect(screen.getByRole('tab', { name: /Content/ }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByLabelText(/^Network name/)).toBeTruthy();
    expect((screen.getByLabelText(/^Network password/) as HTMLInputElement).value).toBe(pass);
  });
});

describe('Preferences', () => {
  beforeEach(() => {
    localStorage.clear();
    location.hash = '';
  });
  afterEach(() => cleanup());

  it('changes language and theme and remembers them', () => {
    render(<App />);
    expect(document.documentElement.lang).toBe('en');
    fireEvent.click(screen.getByRole('button', { name: 'Change language' }));
    expect(screen.getByText('Crea tu código QR')).toBeTruthy();
    expect(document.documentElement.lang).toBe('es');
    fireEvent.click(screen.getByRole('button', { name: /Cambiar tema/ }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(JSON.parse(localStorage.getItem('qrco_prefs') ?? '{}')).toEqual({ lang: 'es', theme: 'light' });
    const nav = screen.getByRole('navigation');
    expect(within(nav).getByText('Credenciales')).toBeTruthy();
  });
});
