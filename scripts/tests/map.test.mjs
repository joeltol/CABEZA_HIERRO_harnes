// Verified heads on the maps: LOD (glifos / manchas), state colours, legend,
// zone filter, radar, directions and the optional Hidden heads preview.
// Usage: node map.test.mjs <file-url-of-app> [port-offset]
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { readFileSync as readFileSyncNode } from 'fs';
import { dirname, extname, join, normalize, relative, resolve, sep } from 'path';
import { fileURLToPath } from 'url';
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..', '..');
const PORT = 9390 + (Number(process.argv[3]) || 0);
const appFile = process.argv[2] ? fileURLToPath(process.argv[2]) : join(repo, 'app.html');
const appPath = '/' + relative(repo, appFile).split(sep).join('/');

const data = JSON.parse(readFileSyncNode(join(repo, 'data', 'jernhoder-verified.json'), 'utf8'));
const gylandCount = data.points.filter(point => point.zone === 'Gyland').length;
const totalHeads = data.points.length;
const previewData = JSON.parse(readFileSyncNode(join(repo, 'data', 'hidden-heads-preview.json'), 'utf8'));
const previewCount = previewData.points.filter(point => point.collection === 'hidden_head').length;
// El LOD del mapa: por debajo del corte, glifos de px; a partir de ahí, manchas.
const BLOB_MIN_ZOOM = 15;
const BLOB_FILL = { min: 0.16, max: 0.2 };

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const target = normalize(join(repo, pathname));
    if (!target.startsWith(repo + sep) && target !== repo) {
      response.writeHead(403).end('forbidden');
      return;
    }
    const body = await readFile(target);
    response.writeHead(200, { 'content-type': MIME[extname(target)] || 'application/octet-stream' });
    response.end(body);
  } catch {
    response.writeHead(404).end('not found');
  }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}`;

const checks = createChecks();
const { expect } = checks;
const results = {};
let browser;

const countMarkers = () => browser.evaluate(`document.querySelectorAll('.leaflet-interactive').length`);
const countLabel = () => browser.evaluate(`document.getElementById('verified-count')?.textContent || ''`);
// LOD lejano: glifos de tamaño fijo en px CSS.
const countGlyphs = () => browser.evaluate(`document.querySelectorAll('.leaflet-interactive.search-zone-glyph').length`);
// LOD cercano: manchas orgánicas translúcidas.
const countBlobs = () => browser.evaluate(`document.querySelectorAll('.leaflet-interactive.search-zone-blob').length`);
const countFoundGlyphs = () => browser.evaluate(`document.querySelectorAll('.search-zone-glyph.is-found').length`);
const countFoundBlobs = () => browser.evaluate(`document.querySelectorAll('.search-zone-blob.is-found').length`);
const countHiddenGlyphs = () => browser.evaluate(`document.querySelectorAll('.search-zone-glyph.is-hidden-head').length`);
// Diámetro real del glifo en px CSS (Leaflet dibuja el círculo como path y deja
// d="M0 0" en los que quedan fuera del viewport: se mide uno dibujado).
const glyphDiameter = () => browser.evaluate(`(() => {
  const p = Array.from(document.querySelectorAll('.search-zone-glyph'))
    .find(el => (el.getAttribute('d') || '') !== 'M0 0');
  if (!p || !p.getBBox) return null;
  const box = p.getBBox();
  return { w: Math.round(box.width * 10) / 10, h: Math.round(box.height * 10) / 10 };
})()`);
// Rango real de fill-opacity de todas las manchas dibujadas.
const blobFillRange = () => browser.evaluate(`(() => {
  const values = Array.from(document.querySelectorAll('.search-zone-blob'))
    .map(p => Number(p.getAttribute('fill-opacity')))
    .filter(v => isFinite(v));
  return values.length ? { count: values.length, min: Math.min(...values), max: Math.max(...values) } : null;
})()`);
// Mancha sin bolígrafo: trazo del mismo color con opacidad baja.
const blobStroke = () => browser.evaluate(`(() => {
  const p = document.querySelector('.search-zone-blob');
  if (!p) return null;
  return {
    stroke: (p.getAttribute('stroke') || '').toLowerCase(),
    fill: (p.getAttribute('fill') || '').toLowerCase(),
    strokeOpacity: Number(p.getAttribute('stroke-opacity'))
  };
})()`);
const glyphFill = (selector) => browser.evaluate(`(document.querySelector(${JSON.stringify(selector)})?.getAttribute('fill') || '').toLowerCase()`);

// El mapa vive dentro del IIFE de la app: se envuelve L.map una sola vez para
// poder cambiar de zoom desde el test sin exponer estado en producción.
async function patchLeaflet() {
  if (!(await browser.waitFor(`!!window.L`, 15000))) return false;
  return browser.evaluate(`(() => {
    if (window.__testMap) return true;
    const real = window.L.map;
    window.L.map = function (...args) {
      const map = real.apply(this, args);
      window.__testMap = map;
      return map;
    };
    return true;
  })()`);
}

async function openMapScreen() {
  await browser.evaluate(`document.querySelector('[data-jump="kart"]').click(), true`);
  return browser.waitFor(`!!document.querySelector('#app-leaflet-map .leaflet-pane')`, 12000);
}

// Cambio de zoom robusto: el filtro de zona reajusta los límites con animación,
// y un setZoom durante esa animación se ignora. Se reintenta hasta que cuaja.
async function setMapZoom(zoom) {
  for (let attempt = 0; attempt < 25; attempt++) {
    const current = await browser.evaluate(`window.__testMap.getZoom()`);
    if (current === zoom) return true;
    await browser.evaluate(`window.__testMap.setZoom(${zoom}, { animate: false }); true`);
    await sleep(200);
  }
  return false;
}

try {
  browser = await openBrowser({ url: `${base}${appPath}`, port: PORT });

  // 0. El mapa se puede controlar desde el test (zoom LOD).
  expect(await patchLeaflet(), 'app should expose Leaflet before mounting the map');

  // 1. LOD lejano (zoom 14): 103 glifos, ninguna mancha, leyenda y contador.
  expect(await openMapScreen(), 'app map screen should mount Leaflet');
  const appReady = await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length >= ${totalHeads}`, 12000);
  results.appMarkers = await countMarkers();
  results.appLabel = await countLabel();
  results.appBadge = await browser.evaluate(`document.getElementById('nav-badge')?.textContent || ''`);
  results.initialGlyphs = await countGlyphs();
  results.initialBlobs = await countBlobs();
  results.initialFound = await countFoundGlyphs();
  results.glyphDiameter = await glyphDiameter();
  results.legend = await browser.evaluate(`(document.querySelector('.map-legend')?.textContent || '').replace(/\\s+/g, ' ').trim()`);
  results.layerLabel = await browser.evaluate(`document.getElementById('map-layer-label')?.textContent || ''`);
  expect(appReady, 'app map should draw 103 verified glyphs at zoom < 15, got ' + results.initialGlyphs);
  // El contador del mapa es el de cabezas encontradas, igual que la insignia de Samling.
  expect(/^\d+\s*\/\s*107$/.test(results.appLabel.trim()), 'app map counter should read findCount / 107, got ' + results.appLabel);
  expect(results.appLabel.trim().startsWith(results.appBadge.trim()), 'app map counter should match the Samling badge (' + results.appBadge + '), got ' + results.appLabel);
  expect(/Funnet/.test(results.legend) && /Ikke funnet/.test(results.legend), 'map legend should name both states, got ' + results.legend);
  expect(results.initialGlyphs === totalHeads, 'zoom < 15 should draw one glyph per head (' + totalHeads + '), got ' + results.initialGlyphs);
  expect(results.initialBlobs === 0, 'zoom < 15 should not draw search blobs, got ' + results.initialBlobs);
  expect(results.initialFound === 0, 'nothing should be marked found before registering');
  // Glifo de 15-18 px CSS de diámetro (radio 7,5-9 px).
  expect(results.glyphDiameter && results.glyphDiameter.w >= 15 && results.glyphDiameter.w <= 18,
    'glyph diameter should be 15-18 CSS px, got ' + JSON.stringify(results.glyphDiameter));
  // Capa base por defecto: la más neutra (topograatone -> Gråtone).
  expect(results.layerLabel === 'Gråtone', 'default base layer should be topograatone, got label ' + results.layerLabel);

  // 2. Zone filter narrows the glyphs and Alle restores them.
  await browser.evaluate(`document.querySelector('[data-map-zone="Gyland"]').click(), true`);
  const filtered = await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${gylandCount}`, 6000);
  results.zoneFilter = await countGlyphs();
  expect(filtered && results.zoneFilter === gylandCount, 'Gyland filter should show ' + gylandCount + ' glyphs, got ' + results.zoneFilter);
  await browser.evaluate(`document.querySelector('[data-map-zone="Alle"]').click(), true`);
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${totalHeads}`, 6000);

  // 3. LOD cercano (zoom >= 15): 103 manchas orgánicas translúcidas, sin bolígrafo.
  expect(await setMapZoom(BLOB_MIN_ZOOM + 1), 'test should be able to set the map to zoom ' + (BLOB_MIN_ZOOM + 1));
  const blobReady = await browser.waitFor(`document.querySelectorAll('.search-zone-blob').length === ${totalHeads}`, 8000);
  results.zoomBlobs = await countBlobs();
  results.zoomGlyphs = await countGlyphs();
  results.blobFill = await blobFillRange();
  results.blobStroke = await blobStroke();
  expect(blobReady && results.zoomBlobs === totalHeads, 'zoom >= 15 should draw ' + totalHeads + ' organic blobs, got ' + results.zoomBlobs);
  expect(results.zoomGlyphs === 0, 'zoom >= 15 should not draw fixed glyphs, got ' + results.zoomGlyphs);
  expect(results.blobFill && results.blobFill.min >= BLOB_FILL.min && results.blobFill.max <= BLOB_FILL.max,
    'blobs should use fill-opacity ' + BLOB_FILL.min + '-' + BLOB_FILL.max + ', got ' + JSON.stringify(results.blobFill));
  expect(results.blobStroke && results.blobStroke.stroke === results.blobStroke.fill,
    'blob stroke should be the fill colour, got ' + JSON.stringify(results.blobStroke));
  expect(results.blobStroke && results.blobStroke.strokeOpacity <= 0.5,
    'blob stroke should be very light (stroke-opacity <= 0.5), got ' + JSON.stringify(results.blobStroke));

  // Back to the far LOD: redraw is clean, no duplicated markers.
  expect(await setMapZoom(14), 'test should be able to set the map back to zoom 14');
  const backReady = await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${totalHeads}`, 8000);
  results.backGlyphs = await countGlyphs();
  results.backBlobs = await countBlobs();
  expect(backReady && results.backGlyphs === totalHeads && results.backBlobs === 0,
    'zooming out should redraw exactly ' + totalHeads + ' glyphs, got ' + results.backGlyphs + '/' + results.backBlobs);

  // 4. The ficha (popup): name, coordinates, placeholder photo, radar action.
  await browser.evaluate(`(() => {
    const marker = document.querySelector('.leaflet-interactive.search-zone-glyph');
    marker.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
  })()`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-open-head]')`, 5000);
  results.popup = await browser.evaluate(`JSON.stringify({
    name: document.querySelector('.leaflet-popup-content b')?.textContent || '',
    hasRadar: !!document.querySelector('[data-open-head]'),
    hasDirections: !!document.querySelector('.leaflet-popup-content a[href*="maps"]'),
    missingPhoto: (document.querySelector('.leaflet-popup-content .photo-missing')?.textContent || '').trim(),
    photoHeight: document.querySelector('.leaflet-popup-content .head-photo')?.getBoundingClientRect().height || 0,
    coordinates: (document.querySelector('.leaflet-popup-content .tabular')?.textContent || '').trim()
  })`).then(JSON.parse);
  expect(results.popup.hasRadar, 'popup should offer the main action (Let her)');
  // «Kjør dit» sólo aparece con GPS activo y a más de 1.500 m; sin sesión no se ofrece.
  expect(!results.popup.hasDirections, 'popup should hide directions without an active GPS session');
  expect(results.popup.name.length > 1, 'popup should name the head');
  // Sin foto real: foto de proyecto + marca legible «Mangler foto».
  expect(results.popup.missingPhoto === 'Mangler foto', 'popup should overlay Mangler foto, got "' + results.popup.missingPhoto + '"');
  expect(results.popup.photoHeight >= 80, 'popup should show the photo block, got ' + results.popup.photoHeight + 'px');
  expect(/\d+\.\d{4}° N, \d+\.\d{4}° Ø/.test(results.popup.coordinates), 'popup should show name coordinates, got "' + results.popup.coordinates + '"');

  await browser.evaluate(`document.querySelector('[data-open-head]').click(), true`);
  await sleep(400);
  results.radar = await browser.evaluate(`document.getElementById('current-screen-label')?.textContent || ''`);
  expect(/07/.test(results.radar), 'radar should open 07 Underveis, got ' + results.radar);

  await browser.evaluate(`(() => { const s = document.getElementById('distance-sim-slider'); s.value = 3; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await sleep(200);
  await browser.evaluate(`document.getElementById('quick-checkin-btn').click(), true`);
  await sleep(400);
  results.registered = await browser.evaluate(`document.getElementById('current-screen-label')?.textContent || ''`);
  expect(/08/.test(results.registered), 'registering should open 08 Funnet, got ' + results.registered);

  await openMapScreen();
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${totalHeads}`, 8000);
  results.afterGlyphs = await countGlyphs();
  results.afterFound = await countFoundGlyphs();
  expect(results.afterFound === 1, 'the registered head should turn moss in glyph mode, got ' + results.afterFound);
  expect(results.afterGlyphs === totalHeads, 'all heads should stay drawn as glyphs, got ' + results.afterGlyphs);
  results.foundGlyphFill = await glyphFill('.search-zone-glyph.is-found');
  expect(results.foundGlyphFill === '#5c7a67', 'found glyph should use the calm moss colour, got ' + results.foundGlyphFill);

  // 5. Found state also holds in the near LOD (blob mode).
  expect(await setMapZoom(BLOB_MIN_ZOOM + 1), 'the second map should also reach zoom ' + (BLOB_MIN_ZOOM + 1));
  await browser.waitFor(`document.querySelectorAll('.search-zone-blob').length === ${totalHeads}`, 8000);
  results.foundBlobs = await countFoundBlobs();
  results.blobFoundFill = await glyphFill('.search-zone-blob.is-found');
  expect(results.foundBlobs === 1, 'the registered head should be a found blob at zoom >= 15, got ' + results.foundBlobs);
  expect(results.blobFoundFill === '#5c7a67', 'found blob should keep the moss colour, got ' + results.blobFoundFill);

  await browser.evaluate(`(() => {
    const found = document.querySelector('.search-zone-blob.is-found');
    found.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
  })()`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content')`, 5000);
  results.foundPopup = await browser.evaluate(`(document.querySelector('.leaflet-popup-content')?.textContent || '').replace(/\\s+/g, ' ').trim()`);
  expect(/Funnet/.test(results.foundPopup), 'found blob popup should say Funnet, got ' + results.foundPopup);

  // 6. Collection list: found head with check + «Mangler foto» in the list.
  await browser.evaluate(`document.querySelector('[data-jump="samling"]').click(), true`);
  const nameShown = await browser.waitFor(`document.body.textContent.includes(${JSON.stringify(results.popup.name)})`, 5000);
  results.collection = nameShown && await browser.evaluate(`document.body.textContent.includes(${JSON.stringify(String.fromCharCode(10003))})`);
  results.listMissingPhoto = await browser.evaluate(`(document.querySelector('.catalog-row .photo-missing')?.textContent || '').trim()`);
  expect(results.collection, 'collection should list the found head with a check');
  expect(results.listMissingPhoto === 'Mangler foto', 'collection list should mark Mangler foto, got "' + results.listMissingPhoto + '"');

  // 7. ?preview=1 adds the Hidden heads dataset without touching the counters.
  // (Que el preview esté apagado por defecto ya lo cubre el arranque: 103 glifos
  // sin flag y ninguna clase is-hidden-head.)
  await browser.goto(`${base}${appPath}?preview=1`);
  expect(await patchLeaflet(), 'preview page should expose Leaflet before mounting the map');
  expect(await openMapScreen(), 'preview map screen should mount Leaflet');
  const previewReady = await browser.waitFor(`document.querySelectorAll('.search-zone-glyph.is-hidden-head').length === ${previewCount}`, 12000);
  results.previewGlyphs = await countGlyphs();
  results.previewHidden = await countHiddenGlyphs();
  results.previewLabel = await countLabel();
  results.previewLegend = await browser.evaluate(`(document.querySelector('.map-legend')?.textContent || '').replace(/\\s+/g, ' ').trim()`);
  expect(previewReady, 'preview should draw ' + previewCount + ' Hidden head ring glyphs, got ' + results.previewHidden);
  expect(results.previewGlyphs === totalHeads + previewCount, 'preview glyphs should be ' + totalHeads + '+' + previewCount + ', got ' + results.previewGlyphs);
  expect(/\/\s*107$/.test(results.previewLabel.trim()), 'preview must not change the Jernhoder counter, got ' + results.previewLabel);
  expect(/Hidden heads/.test(results.previewLegend), 'preview legend should name Hidden heads, got ' + results.previewLegend);

  await browser.evaluate(`(() => {
    const ring = document.querySelector('.leaflet-interactive.search-zone-glyph.is-hidden-head');
    ring.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
  })()`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-collection]')`, 5000);
  results.previewPopup = await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-collection]')?.getAttribute('data-collection') || ''`);
  expect(results.previewPopup === 'hidden_head', 'Hidden head popup should be labelled hidden_head, got ' + results.previewPopup);

  // 8. Planner map draws them and mirrors the found colour from localStorage.
  await browser.goto(`${base}/web.html`);
  const webReady = await browser.waitFor(`document.querySelectorAll('.leaflet-interactive').length >= 103`, 12000);
  results.webMarkers = await countMarkers();
  results.webFound = await browser.evaluate(`Array.from(document.querySelectorAll('.leaflet-interactive'))
    .filter(p => (p.getAttribute('fill') || '').toLowerCase() === '#243d31').length`);
  results.webLabel = await countLabel();
  expect(webReady, 'web map should draw the verified heads, got ' + results.webMarkers);
  expect(/103\s*\/\s*107/.test(results.webLabel), 'web map should show 103 / 107, got ' + results.webLabel);
  expect(results.webFound >= 1, 'web map should paint the found head green, got ' + results.webFound);

  // 9. Studio map still draws them in demo mode.
  await browser.goto(`${base}/admin.html`);
  await browser.evaluate(`document.getElementById('demo-btn')?.click(), true`);
  const adminReady = await browser.waitFor(`document.querySelectorAll('#map .leaflet-interactive').length >= 103`, 12000);
  results.adminMarkers = await browser.evaluate(`document.querySelectorAll('#map .leaflet-interactive').length`);
  results.adminLabel = await countLabel();
  expect(adminReady, 'admin map should draw the verified heads, got ' + results.adminMarkers);
  expect(/103\s*\/\s*107/.test(results.adminLabel), 'admin map should show 103 / 107, got ' + results.adminLabel);

  const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
  results.exceptions = exceptions.length;
  expect(exceptions.length === 0, 'page threw ' + exceptions.length + ' exception(s)');
} finally {
  if (browser) browser.close();
  server.close();
}

process.exit(checks.finish(results) ? 0 : 1);
