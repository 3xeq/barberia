# Barbería Urbana - Sitio Web

Sitio web sencillo y elegante para Barbería Urbana con diseño urbano y paleta de colores tierra.

## Estructura de archivos

- `index.html` — Página principal completa
- `styles.css` — Estilos adicionales
- `script.js` — Lógica de reservas (bloqueo de horarios + simulación de correos)
- `videofondo.mp4` — **(Colócalo aquí)** Video de fondo para el hero
- `images/` — Fotos de cortes de cabello generadas

## Cómo usar

1. Coloca tu video `videofondo.mp4` en la carpeta raíz (`barberia/`)
2. Abre `index.html` en cualquier navegador
3. Las reservas se guardan en el navegador (localStorage)
4. Al confirmar una cita:
   - Se bloquea la hora para otros clientes
   - Se abre tu cliente de correo con el mensaje prellenado para el dueño
   - Botón adicional para enviar confirmación al cliente

## Emails

- Dueño: ezelabstide@gmail.com
- El cliente recibe confirmación vía `mailto` (abre su cliente de correo)

## Ubicación

Megamall - al lado del Cine Cinema Royale (Calle 7, Panamá)

## Notas importantes

- Este es un sitio estático. Los emails usan `mailto:` (simulación).
- Para enviar emails reales se necesitaría un backend (Node.js, PHP, etc.).
- Los horarios bloqueados persisten mientras no borres el caché/localStorage del navegador.
- Diseño 100% responsive y moderno con paleta tierra (marrón, beige, siena).

¡Listo para usar y personalizar!

---
Barbería Urbana • 2026