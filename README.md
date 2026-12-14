# Jernhoder · Flekkefjord

Web y app del proyecto artístico de **Christian Sunde**: 107 *jernhoder* (esculturas de
hierro fundido) en el paisaje de Flekkefjord, con extensión a **Knaben** y **Åseral**.
El principio del producto: **la escultura es la meta, no el paseo** (hodejakt, verk, funn,
samling).

📘 **Documento vivo de alineación (producto y alcance):** **[docs/PROSJEKTGRUNNLAG.md](docs/PROSJEKTGRUNNLAG.md)**

## Piezas del proyecto

- **`index.html`** — landing original (intacta).
- **`app.html`** — app móvil generada desde `src/app.html`: GPS real, mapa Kartverket,
  búsqueda de proximidad, revelación y postal compartible.
- **`web.html`** — planificador de escritorio con mapa a pantalla completa.
- **`landing.html`** — entrada por QR de los carteles; PWA vía manifest + service worker.
- **`admin.html`** — estudio del artista: login PHP/MySQL, archivo maestro, fotos,
  publicación programada, **modo campo offline** (IndexedDB) y cola de propuestas de
  `helper`. Se sirve solo en local (`local-router.php`); el deploy público lo excluye.
- **`api/`** — backend PHP 8.4 + MySQL: salud, catálogo público, cuentas/sync, panel,
  colecciones abiertas/cerradas, propuestas de helper y export CSV/GeoJSON.
- **`designs/`** — propuestas de diseño pendientes (pantalla bloqueada, widgets).
- **`docs/`** — documentación de producto, despliegue y **PROSJEKTGRUNNLAG.md**.

## Ejecutar en local

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\local-env.ps1 all
```

- App: <http://127.0.0.1:8081/app.html>
- Estudio: <http://127.0.0.1:8081/admin.html>
- API: <http://127.0.0.1:8081/api/health>

Cuentas locales (creadas por `seed_admin.php`):

| Rol | Cuenta | Contraseña |
|---|---|---|
| `superadmin` | `admin@jernhoder.local` | `jernhoder-admin` |
| `artist` | `artist@jernhoder.local` | `jernhoder-artist` |
| `helper` | `helper@jernhoder.local` | `jernhoder-helper` |
| `pilot` | `pilot@jernhoder.local` | `jernhoder-pilot` |
| `user` | `user@jernhoder.local` | `jernhoder-user` |

Jerarquía F19: `superadmin` (admin total) · `artist` (catálogo/fotos oficiales) ·
`helper` (Modo Campo, propuestas) · `pilot` (app con bypass de `pilot_gate`) ·
`user` (público, bloqueado por `pilot_gate` salvo código). El antiguo `admin` pasa a
`superadmin` y `visitor` a `user` en la migración `009_roles_and_telemetry.sql`.

Detalle del entorno y estructura portable a Domeneshop: [`docs/F0-local.md`](docs/F0-local.md).

## Editar la app

`app.html` es un **artefacto generado**. La fuente legible está en `src/app.html`
(HTML + CSS inline + JS sin minificar):

```bash
npm run build:app     # minifica JS/CSS y genera app.html + app.css + app-runtime.js
npm run build:public   # arma public/ (incluye api/ y vendor/)
```

La app no depende de CDN en runtime: Leaflet e Inter están vendorizados en `vendor/`
y entran en el shell del service worker (`jernhoder-v22`).

## Pruebas

```bash
npm run test:app    # 6 suites × 2 targets (src/app.html + app.html) = 12/12
npm run test:api    # API PHP+MySQL real: salud, auth, sync, admin, helpers, export
```

Necesita Chrome o Edge (o `CHROME_PATH`) y Node ≥ 20 para los tests; el runtime de la
web/API no usa Node.

## Backend (F0–F2.5)

- `api/index.php` — front controller único; cabeceras de seguridad y CORS acotado.
- `api/lib/` — PDO con prepared statements, auth por sesión, panel, propuestas, export.
- `api/migrations/001…004.sql` — esquema idempotente (MySQL 8 y MariaDB) + seeds.
- `config.local.php` — configuración real (ignorada por git); en Domeneshop va **fuera
  del webroot** como `config.php`.
