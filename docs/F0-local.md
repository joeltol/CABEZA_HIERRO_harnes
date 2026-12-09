# F0 · Backend local (PHP 8.4 + MariaDB 11.4) — arranque exacto

Entorno **portable y sin instaladores**: todo se descarga en `tools/` (ignorado por
git) la primera vez. Node no se usa en runtime: solo si hay que regenerar `public/`.

## Comando único

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\local-env.ps1 all
```

Eso hace, en orden: descarga/extrae PHP 8.4 + MariaDB 11.4 → crea `config.local.php`
→ inicializa el datadir → crea la base `jernhoder` y el usuario `jernhoder` →
aplica `api/migrations/001_init.sql` → siembra las 103 cabezas reales →
arranca MariaDB (127.0.0.1:3307) y el PHP embebido (127.0.0.1:8081).

| URL | Qué es |
|---|---|
| <http://127.0.0.1:8081/app.html> | App (public/, la misma que se sube a Domeneshop) |
| <http://127.0.0.1:8081/api/health> | API PHP + MySQL real (versión PHP/MySQL y nº de cabezas) |
| <http://127.0.0.1:8081/api/heads> | Cabezas publicadas desde MySQL |
| <http://127.0.0.1:8081/api/heads/red-001> | Ficha de una cabeza por slug |

## Otros comandos

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\local-env.ps1 status   # puertos + salud
powershell -ExecutionPolicy Bypass -File .\scripts\local-env.ps1 stop     # para todo
powershell -ExecutionPolicy Bypass -File .\scripts\local-env.ps1 migrate  # re-aplica el esquema
powershell -ExecutionPolicy Bypass -File .\scripts\local-env.ps1 seed     # re-siembra (idempotente)
```

Credenciales locales: usuario `jernhoder`, contraseña `jernhoder-local`, puerto `3307`.
Se escriben en `config.local.php` (git-ignored). En Domeneshop, ese contenido va como
`config.php` **fuera del webroot**.

## Estructura portátil a Domeneshop

```text
api/index.php                 front controller (rutas /api/*)
api/lib/{config,db,json}.php  PDO con prepared statements, JSON, CORS y seguridad
api/migrations/001_init.sql   20 tablas del contrato
api/migrations/seed_heads.php seed idempotente desde data/jernhoder-verified.json
api/.htaccess                 rewrite a index.php + deny de lib/ y migrations/
config.example.php            plantilla versionada (sin secretos)
config.local.php              configuración real (ignorada por git)
scripts/local-router.php      router solo para `php -S` local
scripts/vendor-assets.mjs     vendoriza Leaflet + Inter (offline real)
```

`npm run build:public` copia `api/` dentro de `public/`, así que el paquete que se
sube por FTP/SFTP ya incluye el backend con la misma estructura.

## PWA sin CDN

`app.html` ya no carga Leaflet ni Inter desde unpkg/Google Fonts: ambos viven en
`vendor/` y forman parte del `SHELL` del service worker (`jernhoder-v18`). La app
funciona sin conexión desde la primera instalación.

Regenerar los assets vendorizados (solo si se sube de versión):

```powershell
node scripts/vendor-assets.mjs   # descarga Leaflet 1.9.4 + Inter y copia a src/vendor y public/vendor
```

## Verificación de esta fase

```powershell
node --check src/app-runtime.js
npm run build:app
npm run build:public
npm run test:app                  # 12/12 suites
```

## Lo que NO entra todavía (siguientes fases)

- F1: registro/login, sesiones, `POST /api/sync` y sincronización de progreso.
- F2: API de contenido completa + migrar `admin.html` de Supabase a PHP.
- F3: Web Push con VAPID (suscripciones, `sw.js` push, enviador PHP y cron).
- F4–F9: reseñas/moderación, hitos/gamificación, estadísticas, QR/DQRS, i18n, experiencias.
