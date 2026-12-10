# Jernhoder · Flekkefjord

Web y app del proyecto artístico de **Christian Sunde**: 107 jernhoder (esculturas de hierro fundido) en el paisaje de Flekkefjord, con extensión a **Knaben** y **Åseral**.

📘 **Documento vivo de alineación (producto y alcance):** **[docs/PROSJEKTGRUNDLAG.md](docs/PROSJEKTGRUNDLAG.md)**

- **`index.html`** — landing original (intacta).
- **`app.html`** — app móvil interactiva (proximidad GPS 30 m / desbloqueo 5 m, mapa Kartverket, radar, reiseliste).
- **`web.html`** — planificador de escritorio con mapa a pantalla completa.
- **`admin.html`** — estudio privado del artista (login PHP/MySQL, fotos locales, calendario de publicación, modo campo offline y cola de propuestas de `helper`).
- **`designs/`** — propuestas de diseño pendientes (pantalla bloqueada, widgets).
- **`supabase/`** — esquema SQL, RLS y Edge Functions.

## Ejecutar en local

```bash
python -m http.server 8080
```

- Landing: <http://localhost:8080/index.html>
- App: <http://localhost:8080/app.html>
- Planificador: <http://localhost:8080/web.html>
- Estudio: <http://localhost:8080/admin.html> (login PHP/MySQL con una cuenta `artist`/`admin`)

## Editar la app

`app.html` es un **artefacto generado**. La fuente legible está en [`src/app.html`](src/app.html) (HTML + CSS inline + JS sin minificar):

```bash
npm run build:app   # minifica JS/CSS y genera app.html + app.css
```

La app ya usa **GPS real** con un adaptador único: `navigator.geolocation` en el navegador y
`@capacitor/geolocation` en la app nativa (permisos y estados de error incluidos). El slider
del inspector queda como simulador de respaldo y se oculta mientras el GPS está activo.
Compartir usa la hoja nativa (`@capacitor/share`) con `navigator.share` y portapapeles como
respaldo; las alertas de 30 m / 5 m combinan haptics y notificación local.

## Pruebas de la app

```bash
npm run test:app   # GPS, alertas, compartir, landing y persistencia (src/app.html + app.html)
```

Necesita Chrome o Edge (o `CHROME_PATH`) y Node ≥ 20. Si el `node` del PATH es más antiguo,
el runner se reejecuta solo con el Node que trae Harness.

## Backend local y API (F0)

Entorno portable PHP 8.4 + MariaDB 11.4 (se descarga solo la primera vez en `tools/`,
ignorado por git). Node no se usa en runtime:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\local-env.ps1 all
powershell -ExecutionPolicy Bypass -File .\scripts\local-env.ps1 stop   # parar
```

- App: <http://127.0.0.1:8081/app.html>
- API real: <http://127.0.0.1:8081/api/health> (`/api/heads`, `/api/heads/{slug}`)
- Verificación: `npm run test:api` (10 comprobaciones contra MySQL)

Detalle de la estructura, migración y seed: [`docs/F0-local.md`](docs/F0-local.md).
La app ya no depende de unpkg/Google Fonts: Leaflet e Inter se vendorizan en `vendor/`
y entran en el `SHELL` del service worker (`jernhoder-v18`).

## Entrada por QR y PWA

El QR de los carteles abre **[landing.html](landing.html)**, una página ligera que presenta el
proyecto, saluda con la ruta del cartel (`?trail=<id>`) y ofrece abrir la web/PWA al instante,
planificar en el mapa o descargar la app en iOS/Android (botones desactivados hasta que las
tiendas estén publicadas). **`app.html` no contiene ningún escáner ni lógica de entrada por URL.**

La web es instalable (`manifest.webmanifest` + `sw.js`): «Legg til på hjemskjermen» aparece solo
cuando el navegador ofrece la instalación, y el GPS y el registro funcionan igual en el navegador
sin instalar nada.

## OpenRouter (textos e IA)

Copia [`.env.example`](.env.example) a `.env` y pon tu clave de <https://openrouter.ai/keys>. `.env` está ignorado por git.

```bash
npm run llm -- "Escribe un hint de 12 palabras para un jernhode en el bosque"
node scripts/llm.mjs --system "Eres editor del brandbook" "Traduce al nynorsk: Oppdag historiene rundt deg."
```

- Modelo por defecto: `nvidia/llama-3.1-nemotron-70b-instruct:free` (cambia con `OPENROUTER_MODEL`).
- Base URL: `https://openrouter.ai/api/v1` (o `OPENROUTER_BASE_URL`).
- Alias aceptados: `OPENAI_API_KEY` / `OPENAI_BASE_URL`.

## Contexto para agentes / desarrollo

```bash
npm install
npm run context     # genera context-app.json, context-web.json y context-admin.json
```

## Publicar en Internet

El sitio público es **estático**: no necesita Node.js en el servidor. Dos caminos:

- **Hosting compartido (Apache + MySQL)**: [deploy-shared-hosting.md](docs/deploy-shared-hosting.md).
  Genera `public/` en local, súbelo por FTP/SFTP y activa HTTPS (la PWA lo exige).
  `public/.htaccess` ya configura MIME, compresión, caché y `sw.js`.
- **GitHub Pages**: [deploy-public.md](docs/deploy-public.md) y
  [`.github/workflows/pages.yml`](.github/workflows/pages.yml).

`admin.html` y el backend quedan fuera del sitio publicado.

## Stack

HTML/CSS/JS sin framework · Leaflet + teselas de Kartverket · Supabase (Postgres, Auth, Storage, RLS) ·
Capacitor para la futura app nativa (iOS/Android).

## Créditos

Kunst y fotografías: **Christian Sunde** · `#finnhodet`.
Con el apoyo de **Flekkefjord Sparebank**.
Mapas: [© Kartverket](https://www.kartverket.no/til-lands/kart/bygge-inn-kart-pa-nett).
