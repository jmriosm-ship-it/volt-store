# VOLT STORE CO

Página web y panel de administración de una tienda de celulares, accesorios y servicio técnico en Convención, Norte de Santander.

**Vista previa:** https://jmriosm-ship-it.github.io/volt-store/

## Qué incluye

- Catálogo por categorías, página de cada producto, carrito y compra por WhatsApp.
- Panel de administración en `/admin/`: productos, categorías, fotos y textos.
- Políticas de garantía, cambios, envíos y tratamiento de datos.

## Tecnología

React 19 y Vite en el frente. PHP 8.1+ con SQLite en el servidor (sin dependencias; requiere `pdo_sqlite`, `gd`, `mbstring` y `fileinfo`).

## Desarrollo

```bash
npm install
npm run dev
```

`npm run dev` también enciende el servidor PHP del panel. La página queda en `http://localhost:5173` y el panel en `http://localhost:5173/admin/`. La primera vez, la clave para crear la cuenta está en `volt-data/clave-instalacion.txt`.

```bash
npm run lint
npm run build
```

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `src/` | La página (`App.jsx`) y el panel (`admin/`) |
| `public/api/` | API en PHP |
| `src/fotos/` | Fotos por producto ([guía](src/fotos/COMO-PONER-FOTOS.md)) |
| `scripts/` | Publicación de la vista previa |

## Publicación

- **Producción (Hostinger):** subir el contenido de `dist/` a `public_html`. Los datos se guardan en `volt-data/`, al lado de `public_html`. Al actualizar, no borrar `volt-data` ni `public_html/uploads`.
- **Vista previa (GitHub Pages):** `npm run pages`. No incluye el panel, porque Pages no ejecuta PHP.
