# QRCo

Generador de códigos QR personalizados y de credenciales seguras. Funciona por completo en el navegador: no hay servidor y no se envía ningún dato.

## Demo

https://bilyalvarez.github.io/QRCo/

## Funciones

### Código QR

- **Asistente paso a paso** (tipo, contenido y diseño) que no deja avanzar con datos incompletos; al terminar se edita por **pestañas**.
- **Ocho tipos de contenido:** enlace, texto, Wi-Fi, correo, teléfono, SMS, WhatsApp y contacto (vCard).
- **Validación por campo** con obligatorios, máscaras de teléfono, correo y enlaces, y avisos en notificaciones.
- **Vista previa en vivo** con contador de caracteres y aviso si el contenido no cabe en un QR.
- **Diseño:** color del código y del fondo (con botón para invertirlos), estilo cuadrado, redondeado o de puntos, margen, nivel de corrección de errores y logo central.
- **Aviso de legibilidad** cuando el contraste es bajo o el código es más claro que el fondo.
- **Exportación** en PNG (256 a 2048 px) o SVG, o copia directa de la imagen.
- Texto codificado en UTF-8, de modo que acentos y eñes se leen bien.

### Credenciales

- En móvil y tablet, **pestañas** para Contraseña y Usuario; en escritorio se ven juntas.
- **Sugerencias de usuario** a partir del nombre completo, sin acentos y con sufijo numérico opcional.
- **Contraseñas** generadas con `crypto.getRandomValues`, de 8 a 64 caracteres, con mayúsculas, minúsculas, números y símbolos, y opción para evitar caracteres parecidos.
- **Medidor de fortaleza** con los bits de entropía.
- **QR de Wi-Fi** a partir de la contraseña generada, en un clic.
- Las contraseñas **no se guardan** en ningún sitio.

### General

- Diseño adaptable a móvil, tablet y escritorio, con barra inferior en móvil y pie de página solo en escritorio.
- Estética monocromática con colores sólidos e iconos de Bootstrap Icons.
- Español e inglés, tema claro, oscuro o del sistema, guardados en el navegador.
- Accesible: navegación por teclado, etiquetas ARIA, foco visible y enlace para saltar al contenido.
- Metadatos para buscadores y redes sociales, manifiesto web e iconos para instalarla en el móvil.

## Estructura

```
src/
  components/
    credentials/   pantalla de credenciales
    layout/        barra superior, barra inferior y pie de página
    qr/            tipo de contenido, diseño, vista previa y pantalla de QR
    ui/            campos, iconos y notificaciones
  credentials/     generador de contraseñas y usuarios
  i18n/            textos en español e inglés
  qr/              campos por tipo, contenido del QR y dibujo en SVG
  state/           almacenamiento local y media queries
  styles/          tokens de diseño y estilos
  utils/           máscaras, contraste y archivos
tests/
  unit/            lógica pura
  integration/     pantallas
```

## Requisitos

- Node.js 20 o superior.

## Uso

```bash
npm install
npm run dev
```

La aplicación se abre en http://localhost:5175.

## Scripts

| Script | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Comprobación de tipos y compilación en `dist/` |
| `npm run preview` | Sirve la compilación |
| `npm run typecheck` | Comprobación de tipos |
| `npm test` | Pruebas unitarias y de integración |

## Despliegue

El workflow `.github/workflows/pages.yml` prueba, compila y publica en GitHub Pages en cada push a `main`. La ruta base se toma del nombre del repositorio mediante `VITE_BASE`. En **Settings → Pages**, la fuente debe ser **GitHub Actions**.

## Privacidad

En el navegador solo se guardan el idioma, el tema, el diseño del QR y las opciones de contraseña. Ni el contenido de los QR ni las contraseñas se almacenan. Al abrir la versión 2 se borran los historiales de la versión anterior.

## Créditos

Desarrollado por BMAS-DEV. Códigos QR con [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) e iconos de [Bootstrap Icons](https://icons.getbootstrap.com/).
