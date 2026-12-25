# QRCo

Custom QR code and secure credentials generator. It runs entirely in the browser: there is no server and no data is sent anywhere.

## Demo

https://bilyalvarez.github.io/QRCo/

## Features

### QR code

- **Step-by-step wizard** (type, content and design) that will not move on with incomplete data; once finished, editing continues in **tabs**.
- **Eight content types:** link, text, Wi-Fi, email, phone, SMS, WhatsApp and contact (vCard).
- **Per-field validation** with required fields, phone, email and link masks, and toast notifications.
- **Live preview** with a character counter and a warning when the content does not fit in a QR code.
- **Design:** code and background colors (with a swap button), square, rounded or dot modules, margin, error correction level and a center logo.
- **Readability warning** when contrast is low or the code is lighter than the background.
- **Export** as PNG (256 to 2048 px) or SVG, or copy the image directly.
- UTF-8 encoded text, so accented characters scan correctly.

### Credentials

- On mobile and tablet, **tabs** for Password and Username; on desktop they are shown side by side.
- **Username suggestions** from the full name, accent-free and with an optional numeric suffix.
- **Passwords** generated with `crypto.getRandomValues`, 8 to 64 characters, with uppercase, lowercase, numbers and symbols, and an option to avoid look-alike characters.
- **Strength meter** with bits of entropy.
- **Wi-Fi QR** from the generated password in one click.
- Passwords are **never stored** anywhere.

### General

- Responsive layout for mobile, tablet and desktop, with a bottom bar on mobile and a footer on desktop only.
- Monochrome look with solid colors and Bootstrap Icons.
- English and Spanish (the browser language by default), plus light, dark or system theme, saved in the browser.
- Accessible: keyboard navigation, ARIA labels, visible focus and a skip-to-content link.
- Metadata for search engines and social networks, a web manifest and icons to install it on a phone.

## Structure

```
src/
  components/
    credentials/   credentials screen
    layout/        top bar, bottom bar and footer
    qr/            content type, design, preview, wizard, tabs and QR screen
    ui/            fields, icons and notifications
  credentials/     password and username generators
  i18n/            English and Spanish texts
  qr/              fields per type, QR content and SVG rendering
  state/           local storage and media queries
  styles/          design tokens and styles
  utils/           masks, contrast and files
tests/
  unit/            pure logic
  integration/     screens
```

## Requirements

- Node.js 20 or later.

## Usage

```bash
npm install
npm run dev
```

The app opens at http://localhost:5175.

## Scripts

| Script | Description |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Type check and build into `dist/` |
| `npm run preview` | Serve the build |
| `npm run typecheck` | Type check |
| `npm test` | Unit and integration tests |

## Deployment

The `.github/workflows/pages.yml` workflow tests, builds and publishes to GitHub Pages on every push to `main`. The base path is taken from the repository name through `VITE_BASE`. In **Settings → Pages**, the source must be **GitHub Actions**.

## Privacy

Only the language, theme, QR design and password options are saved in the browser. Neither QR content nor passwords are stored. Opening version 2 clears the history kept by the previous version.

## Credits

Developed by BMAS-DEV. QR codes with [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) and icons from [Bootstrap Icons](https://icons.getbootstrap.com/).
