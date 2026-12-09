// Vendoriza Leaflet e Inter en local para que la app funcione sin CDN.
// Uso: node scripts/vendor-assets.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const vendorDir = path.join(root, 'vendor');
const fontsDir = path.join(vendorDir, 'fonts');
const LEAFLET_VERSION = '1.9.4';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

fs.mkdirSync(fontsDir, { recursive: true });

function copyRecursive(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const source = path.join(from, entry.name);
    const target = path.join(to, entry.name);
    if (entry.isDirectory()) copyRecursive(source, target);
    else fs.copyFileSync(source, target);
  }
}

async function fetchText(url) {
  const response = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!response.ok) throw new Error(`${url} -> ${response.status}`);
  return response.text();
}

async function fetchBuffer(url) {
  const response = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!response.ok) throw new Error(`${url} -> ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

// 1. Leaflet 1.9.4 (JS + CSS).
const leafletJs = await fetchText(`https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.js`);
const leafletCss = await fetchText(`https://unpkg.com/leaflet@${LEAFLET_VERSION}/dist/leaflet.css`);
fs.writeFileSync(path.join(vendorDir, 'leaflet.js'), leafletJs);
fs.writeFileSync(path.join(vendorDir, 'leaflet.css'), leafletCss);
console.log('leaflet', LEAFLET_VERSION, leafletJs.length, leafletCss.length);

// 2. Inter desde Google Fonts: se descarga el CSS con UA moderno (woff2) y se
//    reescriben las URLs a ./fonts/<archivo>.woff2.
const weights = [400, 500, 600, 700, 800, 900];
const googleCss = await fetchText(
  `https://fonts.googleapis.com/css2?family=Inter:wght@${weights.join(';')}&display=swap`
);

const downloaded = new Map();
let css = googleCss;
const urlRegex = /url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g;
const urls = [...googleCss.matchAll(urlRegex)].map((match) => match[1]);
for (const [index, url] of [...new Set(urls)].entries()) {
  const buffer = await fetchBuffer(url);
  const fileName = `inter-${index}.woff2`;
  fs.writeFileSync(path.join(fontsDir, fileName), buffer);
  downloaded.set(url, fileName);
}
for (const [url, fileName] of downloaded) {
  css = css.split(url).join(`./fonts/${fileName}`);
}
css = css.replace(/\/\*[^*]*\*+([^/*][^*]*\*+)*\//g, '').trim();
fs.writeFileSync(path.join(vendorDir, 'inter.css'), css + '\n');
console.log('inter woff2:', downloaded.size, 'archivo(s)');

// 3. Copia para el test de src/app.html (file:// resuelve ./vendor desde src/).
//    Solo lo que carga la app; lucide/Satoshi son de index.html y ya viven en vendor/.
const srcVendor = path.join(root, 'src', 'vendor');
fs.mkdirSync(srcVendor, { recursive: true });
for (const file of ['leaflet.js', 'leaflet.css', 'inter.css']) {
  fs.copyFileSync(path.join(vendorDir, file), path.join(srcVendor, file));
}
copyRecursive(fontsDir, path.join(srcVendor, 'fonts'));
const publicVendor = path.join(root, 'public', 'vendor');
if (fs.existsSync(path.join(root, 'public'))) {
  copyRecursive(vendorDir, publicVendor);
}
console.log('copiado a src/vendor' + (fs.existsSync(path.join(root, 'public')) ? ' y public/vendor' : ''));
