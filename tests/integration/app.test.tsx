// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import App from '../../src/App';

describe('Código QR', () => {
  beforeEach(() => {
    localStorage.clear();
    location.hash = '';
  });
  afterEach(() => cleanup());

  it('muestra la vista previa al escribir un enlace válido', () => {
    render(<App />);
    expect(screen.getByText('Completa el contenido para ver tu código.')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: /Enlace/ }));
    fireEvent.change(screen.getByLabelText(/^Enlace/), { target: { value: 'www.ejemplo.com' } });
    expect(document.querySelector('.qr-image svg')).toBeTruthy();
    expect(screen.getByText('23 caracteres')).toBeTruthy();
  });

  it('avisa con un toast y marca los campos al descargar sin datos', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Descargar SVG/ }));
    expect(screen.getByText('Revisa los campos marcados')).toBeTruthy();
    expect(screen.getByText('Este campo es obligatorio')).toBeTruthy();
  });

  it('cambia de tipo y aplica la máscara de teléfono', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('radio', { name: /WhatsApp/ }));
    const tel = screen.getByLabelText(/^Teléfono/) as HTMLInputElement;
    fireEvent.change(tel, { target: { value: '+10000000000' } });
    expect(tel.value).toBe('+1 000 000 0000');
    expect(document.querySelector('.qr-image svg')).toBeTruthy();
  });

  it('oculta la contraseña del Wi-Fi en redes abiertas', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('radio', { name: /Wi-Fi/ }));
    expect(screen.getByLabelText(/^Contraseña de la red/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/^Seguridad/), { target: { value: 'nopass' } });
    expect(screen.queryByLabelText(/^Contraseña de la red/)).toBeNull();
  });

  it('guarda el diseño y avisa de poco contraste', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Ir a las pestañas/ }));
    fireEvent.click(screen.getByRole('tab', { name: /Diseño/ }));
    fireEvent.change(screen.getByLabelText('Color del código'), { target: { value: '#dddddd' } });
    expect(screen.getByRole('alert').textContent).toMatch(/Poco contraste/);
    fireEvent.click(screen.getByRole('button', { name: 'Puntos' }));
    expect(JSON.parse(localStorage.getItem('qrco_design') ?? '{}')).toMatchObject({ fg: '#dddddd', modulo: 'puntos' });
    fireEvent.click(screen.getByRole('button', { name: /Restablecer diseño/ }));
    expect(JSON.parse(localStorage.getItem('qrco_design') ?? '{}')).toMatchObject({ fg: '#111827', modulo: 'cuadrado' });
  });
});

describe('Asistente y pestañas', () => {
  beforeEach(() => {
    localStorage.clear();
    location.hash = '';
  });
  afterEach(() => cleanup());

  it('no deja avanzar con el contenido incompleto y termina en pestañas', () => {
    render(<App />);
    expect(screen.getByText(/Paso 1 de 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Siguiente/ }));
    expect(screen.getByText(/Paso 2 de 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Siguiente/ }));
    expect(screen.getByText('Revisa los campos marcados')).toBeTruthy();
    expect(screen.getByText(/Paso 2 de 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Diseño/ }));
    expect(screen.getByText(/Paso 2 de 3/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText(/^Enlace/), { target: { value: 'www.ejemplo.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Siguiente/ }));
    expect(screen.getByText(/Paso 3 de 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Terminar/ }));
    expect(screen.getByRole('tablist')).toBeTruthy();
    expect(screen.getByText('Tu código está listo. Descárgalo desde la vista previa.')).toBeTruthy();
  });

  it('las pestañas marcan el contenido inválido y se recorren con el teclado', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Ir a las pestañas/ }));
    const contenido = screen.getByRole('tab', { name: /Contenido/ });
    expect(contenido.getAttribute('aria-selected')).toBe('true');
    expect(contenido.querySelector('.bi-exclamation-circle')).toBeTruthy();
    fireEvent.keyDown(contenido, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: /Diseño/ }).getAttribute('aria-selected')).toBe('true');
    fireEvent.click(screen.getByRole('button', { name: /Nuevo QR/ }));
    expect(screen.getByText(/Paso 1 de 3/)).toBeTruthy();
  });
});

describe('Credenciales', () => {
  beforeEach(() => {
    localStorage.clear();
    location.hash = '#credenciales';
  });
  afterEach(() => cleanup());

  it('sugiere usuarios y genera contraseñas sin guardarlas', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Nombre completo'), { target: { value: 'Bily Manuel Álvarez Sánchez' } });
    expect(screen.getByText('bily.alvarez')).toBeTruthy();
    const out = document.querySelector('.password-value') as HTMLElement;
    expect(out.textContent).toHaveLength(16);
    fireEvent.change(screen.getByLabelText(/Longitud/), { target: { value: '24' } });
    expect(out.textContent).toHaveLength(24);
    expect(JSON.stringify(localStorage)).not.toContain(out.textContent);
  });

  it('no permite desmarcar todos los tipos de caracteres', () => {
    render(<App />);
    for (const name of [/Mayúsculas/, /Números/, /Símbolos/, /Minúsculas/]) fireEvent.click(screen.getByLabelText(name));
    expect((screen.getByLabelText(/Minúsculas/) as HTMLInputElement).checked).toBe(true);
    expect((document.querySelector('.password-value') as HTMLElement).textContent).toMatch(/^[a-z]+$/);
  });

  it('crea un QR de Wi-Fi con la contraseña generada', () => {
    render(<App />);
    const pass = (document.querySelector('.password-value') as HTMLElement).textContent ?? '';
    fireEvent.click(screen.getByRole('button', { name: /Crear QR de Wi-Fi/ }));
    expect(screen.getByRole('tab', { name: /Contenido/ }).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByLabelText(/^Nombre de la red/)).toBeTruthy();
    expect((screen.getByLabelText(/^Contraseña de la red/) as HTMLInputElement).value).toBe(pass);
  });
});

describe('Preferencias', () => {
  beforeEach(() => {
    localStorage.clear();
    location.hash = '';
  });
  afterEach(() => cleanup());

  it('cambia idioma y tema y los recuerda', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Cambiar idioma' }));
    expect(screen.getByText('Create your QR code')).toBeTruthy();
    expect(document.documentElement.lang).toBe('en');
    fireEvent.click(screen.getByRole('button', { name: /Change theme/ }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(JSON.parse(localStorage.getItem('qrco_prefs') ?? '{}')).toEqual({ idioma: 'en', tema: 'light' });
    const nav = screen.getByRole('navigation');
    expect(within(nav).getByText('Credentials')).toBeTruthy();
  });
});
