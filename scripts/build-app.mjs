// Build the production app from the readable sources in src/:
// - minifies src/app.css      -> app.css
// - minifies src/app-runtime.js -> app-runtime.js
// - assembles app.html from src/app.html, which already links ./app.css and
//   ./app-runtime.js at the same place the inline blocks used to be
//   (target: each file, and the three together, small)
//
// Usage: npm run build:app

import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { minify: terserMinify } = require('terser');
const { minify: cssoMinify } = require('csso');

const SRC_HTML = 'src/app.html';
const SRC_CSS = 'src/app.css';
const SRC_JS = 'src/app-runtime.js';
const OUT_HTML = 'app.html';
const OUT_CSS = 'app.css';
const OUT_JS = 'app-runtime.js';

// F14: en src/ el diccionario se referencia como ../assets/i18n/en.js (para que
// funcione también con file:// en los tests); en el app.html compilado, que vive
// en la raíz junto a assets/, la ruta pasa a ./assets/i18n/en.js.
const htmlSrc = fs.readFileSync(SRC_HTML, 'utf8');
const html = htmlSrc
  .replace('src="../assets/i18n/en.js"', 'src="./assets/i18n/en.js"')
  .replace('src="./../assets/i18n/en.js"', 'src="./assets/i18n/en.js"');
if (!html.includes('src="./assets/i18n/en.js"')) {
  throw new Error('src/app.html must load the EN dictionary (assets/i18n/en.js) before app-runtime.js');
}
const cssRaw = fs.readFileSync(SRC_CSS, 'utf8');
const jsRaw = fs.readFileSync(SRC_JS, 'utf8');

// La fuente debe estar ya extraída: si vuelve a aparecer CSS o JS inline,
// alguien editó el HTML por el camino equivocado.
if (!html.includes('href="./app.css"')) throw new Error('src/app.html does not link ./app.css');
if (!html.includes('src="./app-runtime.js"')) throw new Error('src/app.html does not load ./app-runtime.js');
if (/<style[\s>]/i.test(html)) throw new Error('inline <style> found in src/app.html');
if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(html)) throw new Error('inline <script> found in src/app.html');

const cssMin = cssoMinify(cssRaw).css;
const jsMin = await terserMinify(jsRaw, {
  compress: { passes: 3 },
  mangle: { toplevel: true },
  format: { comments: false }
});
if (jsMin.error) throw jsMin.error;

const cssOut = '/* Jernhoder app — generado por scripts/build-app.mjs desde src/app.css */\n' + cssMin + '\n';
const jsOut = '/* Jernhoder app runtime — generado por scripts/build-app.mjs desde src/app-runtime.js */\n' + jsMin.code + '\n';

fs.writeFileSync(OUT_CSS, cssOut, 'utf8');
fs.writeFileSync(OUT_JS, jsOut, 'utf8');
fs.writeFileSync(OUT_HTML, html, 'utf8');

// El HTML ya no lleva CSS ni JS inline: las tres salidas forman el payload real.
const everything = html + cssOut + jsOut;
const dataUris = (everything.match(/data:image\//g) || []).length;
const htmlSize = Buffer.byteLength(html);
const cssSize = Buffer.byteLength(cssOut);
const jsSize = Buffer.byteLength(jsOut);
const totalSize = htmlSize + cssSize + jsSize;
const gzipTotal = require('node:zlib').gzipSync(Buffer.from(everything)).length;

// Presupuestos por fichero. El techo histórico de 120 KB era del app.html monolítico
// (CSS y JS inline); tras el split se vigila cada salida y el total no debe crecer
// sobre el payload previo al split (150.646 B) con un margen del 3 %.
// v15: el catálogo real de piezas de Utforsk (tarjetas, filtros y navegación
// interna) añade ~3,2 KB; el techo sube a 160.000 B sin recortar cobertura y
// manteniendo los presupuestos por fichero intactos.
// v16: el flujo lineal de hallazgo (hoja plegada, protagonista de Utforsk, barra
// de proximidad, revelación a pantalla completa, postal 1080×1920 en canvas y
// diccionario i18n) añade ~20 KB reales. El techo sube a 200.000 B y los topes
// por fichero acompañan: 120 KB HTML, 44 KB CSS y 160 KB JS, sin recortar
// funcionalidad ni cobertura de tests.
// F1: la cuenta opcional + sincronización offline-first + traspaso web→app
// (auth, sync, transfer y su sección en Min profil) añade ~8 KB reales. El
// techo total sube a 210.000 B sin tocar los topes por fichero (HTML 120 KB,
// CSS 44 KB y JS 160 KB siguen con holgura).
// F3+F4: Web Push real (VAPID + suscripción desde el perfil) y reseñas con
// moderación (ficha de cabeza + formulario) añaden ~4 KB reales. El techo total
// sube a 225.000 B; los topes por fichero se mantienen (JS 160 KB con holgura).
// F5+F6: hitos sobrios (Milepæler + progreso por område) y estadística anónima
// (eventos en segundo plano + panel) añaden ~10 KB reales. Topes: JS 175 KB,
// CSS 48 KB y total 245.000 B, sin recortar funcionalidad ni cobertura.
// F8: puerta de piloto (pantalla de desbloqueo) + configuración de módulos
// (`GET /api/config` con caché offline) añaden ~3 KB reales. El tope de JS
// sube a 182 KB y el total a 252.000 B; CSS se mantiene en 48 KB.
// F10: onboarding (auto-idioma, selector NO|EN en bienvenida, CTA de instalar
// en pantalla de inicio y CTA de cuenta) añade ~6 KB reales. Topes: JS 196 KB,
// CSS 52 KB y total 265.000 B; las traducciones largas viven en en.json.
// F14: el diccionario EN completo vive en assets/i18n/en.js (script síncrono
// antes del runtime) y app-runtime.js ya no lo duplica. build:app valida que
// existe y está enlazado, y regenera assets/i18n/en.json desde esa única
// fuente para no mantener dos copias a mano.
const I18N_EN = 'assets/i18n/en.js';
if (!fs.existsSync(I18N_EN)) throw new Error(`${I18N_EN} is missing`);
if (!html.includes('assets/i18n/en.js')) throw new Error('src/app.html does not load assets/i18n/en.js');
const vm = require('node:vm');
const i18nSandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(I18N_EN, 'utf8'), i18nSandbox);
const enTable = i18nSandbox.window.__HH_I18N_EN || {};
fs.writeFileSync('assets/i18n/en.json', JSON.stringify(enTable, null, 2) + '\n', 'utf8');

// F16: encuadre móvil medido + guardia de escala geográfica (HiddenHeads
// multi-región) suben el runtime ~5 KB reales. Topes: JS 204 KB y total
// 272.000 B; CSS se mantiene en 52 KB.
// F17: buscador del mapa (local + Nominatim) y salto limpio desde Utforsk
// suman ~8-10 KB reales. Topes: JS 216 KB, CSS 56 KB y total 288.000 B.
const BUDGET = {
  html: 120 * 1024,
  css: 56 * 1024,
  js: 216 * 1024,
  total: 288000
};

console.log(JSON.stringify({
  'app.html': `${(htmlSize / 1024).toFixed(1)} KB`,
  'app.css': `${(cssSize / 1024).toFixed(1)} KB`,
  'app-runtime.js': `${(jsSize / 1024).toFixed(1)} KB`,
  total: `${(totalSize / 1024).toFixed(1)} KB`,
  totalBytes: totalSize,
  totalGzip: `${(gzipTotal / 1024).toFixed(1)} KB`,
  budget: BUDGET,
  under120KB: htmlSize < BUDGET.html,
  jsLinked: html.includes('src="./app-runtime.js"'),
  cssLinked: html.includes('href="./app.css"'),
  dataUris,
  i18nKeys: Object.keys(enTable).length,
  i18nBytes: Buffer.byteLength(fs.readFileSync(I18N_EN, 'utf8')),
  gpsPresent: everything.includes('gps-toggle') || everything.includes('watchPosition')
}, null, 2));

if (dataUris > 0) {
  throw new Error('data URIs found in build output');
}
if (!html.includes('src="./app-runtime.js"')) {
  throw new Error('app-runtime.js is not linked from app.html');
}
if (htmlSize > BUDGET.html) throw new Error(`app.html ${htmlSize} B exceeds ${BUDGET.html} B`);
if (cssSize > BUDGET.css) throw new Error(`app.css ${cssSize} B exceeds ${BUDGET.css} B`);
if (jsSize > BUDGET.js) throw new Error(`app-runtime.js ${jsSize} B exceeds ${BUDGET.js} B`);
if (totalSize > BUDGET.total) throw new Error(`total payload ${totalSize} B exceeds ${BUDGET.total} B`);
