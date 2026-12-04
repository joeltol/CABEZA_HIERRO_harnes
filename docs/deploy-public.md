# Publicar Jernhoder en Internet

Guía para poner el proyecto online y mantener `admin.html` privado.

> **Hosting compartido con MySQL y sin Node.js**: el sitio público es estático y no ejecuta Node
> en el servidor. Sigue [deploy-shared-hosting.md](deploy-shared-hosting.md) para el flujo FTP/SFTP,
> `.htaccess`, HTTPS y la parte de MySQL.

## Qué se publica y qué no

`scripts/prepare-public.mjs` genera una carpeta `public/` con:

| Se publica | No se publica |
|---|---|
| `index.html` (landing) | `admin.html` (estudio privado) |
| `app.html` + `app.css` (app móvil) | `supabase/**` (schema y funciones) |
| `web.html` (planificador) | `docs/**`, `designs/**`, `_backups/**` |
| `assets/**`, `vendor/**`, `data/trails.json` | configuraciones y tooling |

`robots.txt` bloquea `/admin.html` por si alguna vez se copia por error.

## Opción A — GitHub Pages (recomendada, gratis, HTTPS)

1. Crea el repositorio en <https://github.com/new> (privado o público; Pages funciona en ambos con cuenta Pro para privados).
2. En este proyecto, inicializa git y sube:
   ```bash
   git init
   git add .
   git commit -m "Jernhoder: web + app"
   git branch -M main
   git remote add origin https://github.com/<usuario>/jernhoder.git
   git push -u origin main
   ```
3. En GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. El workflow [`.github/workflows/pages.yml`](../.github/workflows/pages.yml) compila `public/` y despliega en:
   `https://<usuario>.github.io/jernhoder/`
5. Para dominio propio: crea `public/CNAME` con el dominio y configura el DNS (A/AAAA o CNAME según GitHub Pages).

Sin credenciales configuradas en esta máquina, el `git push` debe ejecutarlo el propietario del repositorio (o usar un token en `git remote`).

## Opción B — Vercel / Netlify / Cloudflare Pages

- **Build command:** `node scripts/prepare-public.mjs`
- **Output directory:** `public`
- **Sin variables de entorno** para el sitio público.
- Con CLI (requiere login/token del propietario):
  ```bash
  npx vercel --prod          # o: npx netlify deploy --prod --dir=public
  ```

## Opción C — Demo inmediata por túnel (temporal)

Para enseñar la app desde este PC sin desplegar:

```bash
python -m http.server 8080
# en otra terminal, con cloudflared instalado:
cloudflared tunnel --url http://localhost:8080
```

Devuelve una URL pública temporal. Requiere que el PC siga encendido y no sirve para producción.

## Backend (Supabase) para el estudio

`admin.html` no se publica, pero necesita Supabase:

1. Crea el proyecto en la región **UE** (`eu-west-1` / `eu-central-1`).
2. Ejecuta [`supabase/schema.sql`](../supabase/schema.sql).
3. Despliega las funciones:
   ```bash
   supabase functions deploy notify-new-head --no-verify-jwt
   supabase functions deploy publish-scheduled-heads --no-verify-jwt
   ```
4. Secretos: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `FCM_SERVICE_ACCOUNT` (y `APNS_*`).
5. Rellena `CONFIG` en `admin.html` con **Project URL** y **anon key** (la anon key es pública por diseño; la `service_role` **nunca** va al cliente).
6. Abre `admin.html` desde tu equipo o desde un host privado con login.

## Privacidad y GDPR

- El sitio público no usa cookies de terceros ni trackers.
- Los datos personales (cuenta, visitas, reseñas) viven en Supabase UE con RLS y borrado en cascada.
- Publica una política de privacidad antes de abrir el registro (ver `docs/database-plan.md`).
- No subas `.env`, tokens, claves `service_role` ni `_backups/` (ya están en `.gitignore`).
