# Cambios

## 2.0.0

### Enfoque

- La aplicación se centra en generar códigos QR y credenciales. Se retiran el carnet, el historial y la pantalla de bienvenida.

### Código QR

- Creación con asistente de tres pasos y edición por pestañas.
- Ocho tipos de contenido: enlace, texto, Wi-Fi, correo, teléfono, SMS, WhatsApp y contacto.
- Vista previa en vivo, validación por campo y máscaras.
- Estilos de módulo cuadrado, redondeado y de puntos; inversión de colores y aviso de legibilidad.
- Exportación en PNG de varios tamaños y en SVG, y copia de la imagen.
- Codificación UTF-8 para acentos y eñes.

### Credenciales

- Contraseñas con `crypto.getRandomValues` en lugar de `Math.random`, con al menos un carácter de cada tipo elegido.
- Medidor de fortaleza, opción para evitar caracteres parecidos y longitud de 8 a 64.
- Varias sugerencias de usuario sin acentos.
- Las contraseñas ya no se guardan en el navegador y se borra el historial anterior.
- Pestañas de Contraseña y Usuario en pantallas pequeñas.
- Botón para crear un QR de Wi-Fi con la contraseña generada.

### Interfaz

- Rediseño adaptable con barra inferior en móvil, tema del sistema y avisos en notificaciones en lugar de `alert`.
- Paleta monocromática con colores sólidos e iconos de Bootstrap Icons; el icono de QR es el logo.
- Pie de página de una sola línea en escritorio, oculto en móvil.

### Calidad

- Reescrita con React, TypeScript y Vite.
- Pruebas unitarias y de integración con Vitest.
- CI en cada pull request y despliegue en GitHub Pages con pruebas previas.
- Metadatos para buscadores y redes sociales, manifiesto web, robots.txt y sitemap.

## 1.0.0

- Primera versión en HTML, CSS y JavaScript sin dependencias de compilación.
