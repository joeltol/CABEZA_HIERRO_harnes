# Despliegue en Domeneshop (PHP 8.4 + MariaDB) — Jernhoder

Guía corta y portable. Todo el código vive en el repo; **los secretos viven
fuera del webroot** y nunca se versionan.

## 1. Estructura de carpetas

Domeneshop sirve `www/` como raíz del dominio. La propuesta:

```
/home/<usuario>/
├── hiddenheads-config.php      <- secretos (FUERA de www/, permisos 600)
├── backups/                    <- volcados de bin/backup-cron.php
└── www/                        <- raíz del dominio
    ├── index.html, app.html, landing.html, web.html, sw.js, manifest.webmanifest
    ├── app.css, app-runtime.js, base.css, style.css
    ├── .htaccess               <- salida de `npm run build:public` (deploy/.htaccess)
    ├── robots.txt
    ├── assets/  vendor/  data/
    └── api/
        ├── index.php
        ├── lib/       (nunca se sirve: el .htaccess lo bloquea)
        ├── migrations/
        └── config.php  (opcional; se ignora si existe ../hiddenheads-config.php)
```

1. Sube el contenido de `public/` a `www/` (lo genera `npm run build:public`).
2. Sube `bin/push-cron.php`, `bin/stats-cron.php` y `bin/backup-cron.php` a
   `www/bin/` (o donde los invoque el cron; deben poder hacer `require` de
   `../api/lib/`).
3. Crea `../hiddenheads-config.php` **fuera** de `www/` con permisos `600`.

## 2. `../hiddenheads-config.php`

```php
<?php
return [
    'env' => 'production',
    'db' => [
        'host' => 'localhost',
        'port' => 3306,
        'name' => 'TU_BASE_DE_DATOS',
        'user' => 'TU_USUARIO',
        'password' => 'TU_PASSWORD',
    ],
    'allowed_origins' => ['https://TU_DOMINIO'],
    'vapid' => [
        'public_key' => '...',
        'private_key' => '-----BEGIN EC PRIVATE KEY-----...',
        'subject' => 'mailto:tu@correo',
    ],
    'push' => ['mock' => false, 'ttl' => 2419200],
    'reviews' => ['allow_text' => false],
];
```

El loader (`api/lib/config.php`) busca primero `../hiddenheads-config.php` y,
si no existe, cae a `config.local.php` (desarrollo) o a variables de entorno
`APP_DB_*`. Genera las claves VAPID con `php bin/gen-vapid-keys.php` y pégalas
en ese fichero.

## 3. Base de datos: importación inicial

1. Crea la base y el usuario en el panel de Domeneshop.
2. Aplica las migraciones en orden (todas idempotentes):

```bash
for f in api/migrations/*.sql; do mysql -h HOST -u USER -p BASE < "$f"; done
```

3. Siembra el catálogo y los hitos desde el servidor (PHP CLI):

```bash
php api/migrations/seed_heads.php
php api/migrations/seed_achievements.php
php api/migrations/seed_admin.php   # crea el admin inicial (cambia la clave)
```

4. Importa el volcado de un entorno existente si lo hubiera:

```bash
gunzip -c backups/jernhoder-XXXXXXXX-XXXXXX.sql.gz | mysql -h HOST -u USER -p BASE
```

## 4. Configuración del panel «Moduler & Pilot»

En `admin.html` ( solo rol `admin`) → **Moduler & Pilot**:

- **Lukket pilot** activa la puerta: todas las respuestas de la API añaden
  `X-Robots-Tag: noindex, nofollow` y el contenido público exige la cookie
  `hh_pilot` (30 días) o una sesión `admin`/`artist`.
- El **código de acceso** se cambia en el mismo panel; el desbloqueo se hace en
  la PWA con `POST /api/pilot/unlock`.
- Los 5 módulos (`reviews`, `achievements`, `push`, `stats`, `i18n`) se activan
  o desactivan sin desplegar código.

## 5. Cron en Domeneshop (3 líneas)

En el panel de Domeneshop → **Cronjobs** (rutas absolutas, PHP 8.4):

```cron
*/5 * * * * /usr/local/bin/php /home/USUARIO/www/bin/push-cron.php >> /home/USUARIO/backups/cron.log 2>&1
*/15 * * * * /usr/local/bin/php /home/USUARIO/www/bin/stats-cron.php >> /home/USUARIO/backups/cron.log 2>&1
15 3 * * * /usr/local/bin/php /home/USUARIO/www/bin/backup-cron.php >> /home/USUARIO/backups/cron.log 2>&1
```

- `push-cron.php`: envía las notificaciones de cabezas publicadas (cada 5 min).
- `stats-cron.php`: agrega `analytics_events` + `visits` + `reviews_agg` en
  `head_metrics` (cada 15 min).
- `backup-cron.php`: volcado comprimido con rotación de 14 días (diario 03:15).

Prueba rápida antes de confiar en el cron:

```bash
php bin/push-cron.php --mock --dry-run
php bin/stats-cron.php --dry-run
php bin/backup-cron.php --dry-run
```

## 6. Comprobaciones finales

- `https://TU_DOMINIO/api/health` → `ok: true`, MySQL y nº de cabezas.
- `https://TU_DOMINIO/app.html` → la PWA carga, `sw.js` se instala y el offline
  funciona tras la primera visita.
- `https://TU_DOMINIO/api/config` → `pilot_gate_enabled` y `features`.
- Con el piloto cerrado, `GET /api/heads` responde `403 pilot_locked` sin cookie
  y `200` tras `POST /api/pilot/unlock` con el código correcto.
- `backups/` contiene `jernhoder-YYYYmmdd-HHMMSS.sql.gz` y se rota solo.
