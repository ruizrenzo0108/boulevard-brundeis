# Boulevard Brundeis — sitio web

Sitio estático (HTML + CSS + JS), sin instalación ni compilación. Vercel lo publica tal cual.

## Archivos
- `index.html` — contenido de la página
- `styles.css` — diseño
- `main.js` — **horarios** (objeto `HORARIOS` al inicio), menú móvil, galería, estado "abierto/cerrado"
- `img/` — logo, fotos y favicons (ya optimizados)
- `fonts/` — tipografías alojadas en el mismo sitio
- `vercel.json`, `robots.txt`, `sitemap.xml`, `site.webmanifest` — configuración y SEO

## Cambios frecuentes
- **Horarios:** edita `HORARIOS` en `main.js`. Se actualizan solos en la portada, en cada concepto y en la tabla.
- **Fotos:** sube la foto a `img/` (una grande y una "-sm" chica) y cambia el `src` y `data-full` en `index.html`.
- **Açaí abre:** cambia "Muy pronto" en `index.html` y agrega su horario en `HORARIOS`.
