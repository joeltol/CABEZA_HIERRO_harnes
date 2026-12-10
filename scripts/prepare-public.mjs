// Assemble a public, deployable folder ("public/") with only the visitor-facing site.
// Excludes admin.html, supabase/, docs/, _backups/ and tooling files.
// Used by GitHub Pages workflow and by any static host (Apache/PHP+MySQL shared hosting,
// Vercel, Netlify, Cloudflare Pages). The result needs no Node.js at runtime.
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const out = path.join(root, 'public');

// ConfiguraciÃ³n para hosting compartido tipo Apache (respeta .htaccess; otros hosts lo ignoran).
const HTACCESS = `# Jernhoder - hosting compartido (Apache)
AddDefaultCharset utf-8
Options -Indexes
DirectoryIndex index.html

<IfModule mod_mime.c>
  AddType application/manifest+json .webmanifest
  AddType image/webp .webp
  AddType image/svg+xml .svg
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript text/javascript application/json image/svg+xml application/manifest+json
</IfModule>

<IfModule mod_expires.c>
  ExpiresActive On
  # HTML y manifest siempre frescos; CSS/JS una hora; imÃ¡genes un mes.
  ExpiresByType text/html "access plus 0 seconds"
  ExpiresByType application/manifest+json "access plus 0 seconds"
  ExpiresByType text/css "access plus 1 hours"
  ExpiresByType application/javascript "access plus 1 hours"
  ExpiresByType text/javascript "access plus 1 hours"
  ExpiresByType image/webp "access plus 30 days"
  ExpiresByType image/png "access plus 30 days"
  ExpiresByType image/svg+xml "access plus 30 days"
</IfModule>

<IfModule mod_headers.c>
  Header set X-Content-Type-Options "nosniff"
  Header set Referrer-Policy "strict-origin-when-cross-origin"
  Header set X-Frame-Options "SAMEORIGIN"
</IfModule>

# El service worker debe revalidarse siempre: si el navegador se queda con una copia
# de sw.js, la versiÃ³n nueva nunca se instala y el mÃ³vil sigue con la app vieja.
<Files "sw.js">
  <IfModule mod_headers.c>
    Header set Cache-Control "no-cache, no-store, must-revalidate"
  </IfModule>
</Files>

# Todas las pÃ¡ginas HTML del sitio (index.html, landing.html, app.html, web.html) con
# la misma polÃ­tica: cada visita revalida contra el servidor y una versiÃ³n nueva se ve
# sin que el usuario tenga que limpiar la cachÃ© del navegador.
<FilesMatch "[.]html$">
  <IfModule mod_headers.c>
    Header set Cache-Control "no-cache, no-store, must-revalidate"
  </IfModule>
</FilesMatch>

# HTTPS: descomenta cuando el certificado del panel estÃ© activo (lo exige la PWA).
# <IfModule mod_rewrite.c>
#   RewriteEngine On
#   RewriteCond %{HTTPS} !=on
#   RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
# </IfModule>
`;

const FILES = ['index.html', 'landing.html', 'app.html', 'app.css', 'app-runtime.js', 'app.js', 'web.html', 'base.css', 'style.css', 'manifest.webmanifest', 'sw.js'];
// `api/` viaja al hosting: la API PHP (F0) se sirve junto al sitio estático.
const DIRS = ['assets', 'vendor', 'data', 'api'];
// F14: assets/i18n/en.js es el diccionario EN síncrono (lo carga app.html con
// <script>). Viaja dentro de `assets/`; debe existir antes de publicar.
if (!fs.existsSync(path.join(root, 'assets', 'i18n', 'en.js'))) {
  throw new Error('assets/i18n/en.js missing — run npm run build:app first');
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(source, target);
    else fs.copyFileSync(source, target);
  }
}

// Node 12 en Windows: rmSync/cpSync no existen; se usa el equivalente disponible.
if (typeof fs.rmSync === 'function') {
  fs.rmSync(out, { recursive: true, force: true });
} else if (fs.existsSync(out)) {
  fs.rmdirSync(out, { recursive: true });
}
fs.mkdirSync(out, { recursive: true });

for (const file of FILES) {
  const from = path.join(root, file);
  if (!fs.existsSync(from)) {
    console.warn('skip missing file:', file);
    continue;
  }
  fs.copyFileSync(from, path.join(out, file));
}

for (const dir of DIRS) {
  const from = path.join(root, dir);
  if (!fs.existsSync(from)) {
    console.warn('skip missing dir:', dir);
    continue;
  }
  copyDir(from, path.join(out, dir));
}

// The studio page is intentionally NOT published.
fs.writeFileSync(
  path.join(out, 'robots.txt'),
  'User-agent: *\nAllow: /\nDisallow: /admin.html\n',
  'utf8'
);

// Apache shared hosting: `deploy/.htaccess` es la fuente versionada (HTTPS,
// enrutado /api, seguridad y caché); si falta, se usa el inline de respaldo.
const deployHtaccess = path.join(root, 'deploy', '.htaccess');
fs.writeFileSync(
  path.join(out, '.htaccess'),
  fs.existsSync(deployHtaccess) ? fs.readFileSync(deployHtaccess, 'utf8') : HTACCESS,
  'utf8'
);

const size = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).reduce((acc, entry) => {
    const full = path.join(dir, entry.name);
    return acc + (entry.isDirectory() ? size(full) : fs.statSync(full).size);
  }, 0);

console.log(`public/ ready â€” ${(size(out) / 1024 / 1024).toFixed(2)} MB`);

