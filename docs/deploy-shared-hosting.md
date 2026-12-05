# Publicar en hosting compartido (Apache + MySQL, sin Node.js)

Guía para el servidor real: un webserver estándar (FTP/SFTP, PHP/MySQL opcional) donde **no se
puede instalar Node.js ni ejecutar build**. Nada del sitio público necesita Node en runtime: son
archivos estáticos.

## Qué necesita el servidor

| Necesita | No necesita |
|---|---|
| Servir HTML, CSS, JS, imágenes y `.webmanifest` | Node.js, npm, pnpm |
| HTTPS (Let's Encrypt del panel) para la PWA | Compilar nada en el servidor |
| Opcional: `.htaccess` si es Apache | Base de datos para el sitio público |

El sitio público pesa ~3,2 MB. MySQL **no se usa todavía**: la app guarda en `localStorage` y la
sincronización de cuenta sigue pendiente (ver más abajo).

## 1. Generar la carpeta `public/` en tu PC

Node solo hace falta aquí, en local:

```bash
npm run build:app     # src/app.html -> app.html + app.css (requiere Node >= 18)
npm run build:public  # ensambla public/ (funciona desde Node 12)
```

`app.html` y `app.css` ya están commiteados: si no tocaste `src/app.html`, salta `build:app` y
ejecuta solo `build:public`.

`public/` queda con `index.html`, `landing.html`, `app.html`, `app.css`, `web.html`, `manifest.webmanifest`,
`sw.js`, `assets/`, `vendor/`, `data/`, `robots.txt` y `.htaccess`.

## 2. Subir por FTP/SFTP

1. Conecta al panel del hosting y abre la raíz web (`public_html/`, `www/` o `htdocs/`).
2. Sube **el contenido** de `public/` (no la carpeta), conservando subcarpetas.
3. No subas `admin.html`, `supabase/`, `docs/`, `designs/`, `scripts/`, `node_modules/`,
   `_backups/` ni `.harness-sync/`: el estudio y el tooling quedan fuera del sitio.

`.htaccess` viaja dentro de `public/` y configura MIME, compresión, caché y la revalidación de
`sw.js`. Si el servidor es nginx, ignóralo y añade el MIME equivalente (abajo).

## 3. HTTPS (obligatorio para PWA)

La instalación y el service worker solo funcionan en `https://` (o `localhost`). Activa Let's
Encrypt desde el panel y, cuando el certificado esté emitido, descomenta el bloque de redirección
del final de `public/.htaccess`.

## 4. MIME para el manifest (solo si no usas `.htaccess`)

Si el servidor no lee `.htaccess`, en nginx:

```nginx
types { application/manifest+json webmanifest; }
```

Sin esto, Chrome puede ignorar el manifest y la app no será instalable.

## 5. Actualizar el sitio

1. `npm run build:app && npm run build:public` en local.
2. Sube los archivos cambiados (`app.html`, `app.css`, `landing.html`, `sw.js`…).
3. El service worker `jernhoder-v3` pide **CSS y JS a la red primero**, así que el cambio se ve en
   la siguiente carga; el HTML también va a la red y solo usa caché sin conexión.
4. Si un visitante tiene una versión vieja, una recarga normal basta. No hace falta borrar cachés
   del servidor: el HTML y el manifest se sirven sin caché. Al subir `sw.js` con una `CACHE` nueva,
   el SW se reinstala, toma el control y la página se recarga sola una vez (`controllerchange`).

## 6. Verificación después de subir

- `https://tudominio/landing.html` carga y muestra el proyecto.
- `https://tudominio/app.html` abre la app y el GPS funciona.
- `https://tudominio/manifest.webmanifest` responde 200 con tipo `application/manifest+json`.
- `https://tudominio/sw.js` responde 200 y con `Cache-Control: no-cache`.
- En Chrome móvil aparece «Instalar aplicación» / «Legg til på hjemskjermen».
- `https://tudominio/admin.html` responde 404 o está fuera de la raíz web.

## 7. MySQL y el backend pendiente

Hoy el sitio es estático y **no escribe en base de datos**. Lo que podría necesitarla más adelante:

| Función | Estado | Camino con este hosting |
|---|---|---|
| Sincronización de cuenta (hallazgos, revisor) | Pendiente | PHP + MySQL (`api/*.php` + tablas `users`, `finds`) |
| Estudio del artista (`admin.html`) | Hoy usa Supabase | Migrar a PHP + MySQL o dejar Supabase como servicio externo |

Supabase es un servicio externo por HTTPS: funciona desde este servidor sin instalar nada, pero
si el requisito es «todo en MySQL», el estudio y la sincronización necesitan endpoints PHP.
Nada de eso cambia los archivos estáticos que ya están en `public/`.

## 8. Copias y despliegue reproducible

- La fuente de verdad es el repositorio: `public/` se regenera, no se edita a mano.
- `app.html`/`app.css` se commitean ya construidos, así que puedes subir el repo clonado sin
  ejecutar el build si solo cambió contenido estático.
- Antes de subir, `npm run test:app` en local (necesita Chrome/Edge; no en el servidor).
