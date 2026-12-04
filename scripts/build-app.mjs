// Build the production app.html from the readable source in src/app.html:
// - extracts and minifies the inline CSS into app.css
// - minifies the inline JS with terser
// - links app.css and keeps the HTML small (target: < 120 KB)
//
// Usage: npm run build:app

import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { minify: terserMinify } = require('terser');
const { minify: cssoMinify } = require('csso');

const SRC = 'src/app.html';
const OUT_HTML = 'app.html';
const OUT_CSS = 'app.css';

const source = fs.readFileSync(SRC, 'utf8');

const styleOpen = source.indexOf('<style>');
const styleClose = source.indexOf('</style>');
const scriptOpen = source.lastIndexOf('<script>');
const scriptClose = source.lastIndexOf('</script>');

if (styleOpen === -1 || styleClose === -1) throw new Error('no <style> block in source');
if (scriptOpen === -1 || scriptClose === -1) throw new Error('no inline <script> block in source');

const cssRaw = source.slice(styleOpen + 7, styleClose);
const jsRaw = source.slice(scriptOpen + 8, scriptClose);

const cssMin = cssoMinify(cssRaw).css;
const jsMin = await terserMinify(jsRaw, {
  compress: { passes: 3 },
  mangle: { toplevel: true },
  format: { comments: false }
});
if (jsMin.error) throw jsMin.error;

const head = source.slice(0, styleOpen);
const between = source.slice(styleClose + 8, scriptOpen + 8);
const tail = source.slice(scriptClose);

const html = head + '<link rel="stylesheet" href="./app.css">' + between + jsMin.code + tail;

fs.writeFileSync(OUT_CSS, '/* Jernhoder app — generado por scripts/build-app.mjs desde src/app.html */\n' + cssMin + '\n', 'utf8');
fs.writeFileSync(OUT_HTML, html, 'utf8');

const dataUris = (html.match(/data:image\//g) || []).length;
const size = Buffer.byteLength(html);
const cssSize = Buffer.byteLength(cssMin);

console.log(JSON.stringify({
  'app.html': `${(size / 1024).toFixed(1)} KB`,
  'app.css': `${(cssSize / 1024).toFixed(1)} KB`,
  under120KB: size < 120 * 1024,
  dataUris,
  gpsPresent: html.includes('gps-toggle') || html.includes('watchPosition'),
  cssLinked: html.includes('href="./app.css"')
}, null, 2));

if (dataUris > 0) {
  throw new Error('data URIs found in build output');
}
