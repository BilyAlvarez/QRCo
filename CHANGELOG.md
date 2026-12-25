# Changelog

## 2.0.0

### Focus

- The app now focuses on generating QR codes and credentials. The ID card, history and welcome screen are removed.

### QR code

- Three-step wizard for creation and tabs for editing.
- Eight content types: link, text, Wi-Fi, email, phone, SMS, WhatsApp and contact.
- Live preview, per-field validation and masks.
- Square, rounded and dot module styles; color swap and readability warning.
- Export as PNG in several sizes and as SVG, plus image copy.
- UTF-8 encoding for accented characters.

### Credentials

- Passwords use `crypto.getRandomValues` instead of `Math.random`, with at least one character of each chosen type.
- Strength meter, option to avoid look-alike characters and length from 8 to 64.
- Several accent-free username suggestions.
- Passwords are no longer stored in the browser and the previous history is cleared.
- Password and Username tabs on small screens.
- Button to create a Wi-Fi QR with the generated password.

### Interface

- Responsive redesign with a bottom bar on mobile, system theme and toast notifications instead of `alert`.
- Monochrome palette with solid colors and Bootstrap Icons; the QR icon is the logo.
- Single-line footer on desktop, hidden on mobile.
- English as the base language, with Spanish available and the browser language used by default.

### Quality

- Rewritten with React, TypeScript and Vite.
- Unit and integration tests with Vitest.
- CI on every pull request and GitHub Pages deployment with tests first.
- Metadata for search engines and social networks, web manifest, robots.txt and sitemap.

## 1.0.0

- First version in HTML, CSS and JavaScript with no build step.
