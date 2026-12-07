// Verified heads on the maps: state colours, legend, zone filter, radar and directions.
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
// Las zonas de búsqueda llevan la clase propia del contorno orgánico (también
// las encontradas, pero esas son interactive:false y no cuentan aquí).
const countZones = () => browser.evaluate(`document.querySelectorAll('.leaflet-interactive.search-zone-ring').length`);
// Un hode encontrado es el único punto con opacidad plena y borde color papel
// (el punto de GPS usa borde blanco): no depende del literal de color.
const countFound = () => browser.evaluate(`document.querySelectorAll('.leaflet-interactive[fill-opacity="1"][stroke="#f5f3ed"]').length`);

try {
  browser = await openBrowser({ url: `${base}${appPath}`, port: PORT });

  // 1. App map: 103 verified heads, all drawing the search outline, with the legend.
  await browser.evaluate(`document.querySelector('[data-jump="kart"]').click()`);
  const appReady = await browser.waitFor(`document.querySelectorAll('.leaflet-interactive').length >= 103`, 12000);
  results.appMarkers = await countMarkers();
  results.appLabel = await countLabel();
  results.appBadge = await browser.evaluate(`document.getElementById('nav-badge')?.textContent || ''`);
  results.initialZones = await countZones();
  results.initialFound = await countFound();
  results.legend = await browser.evaluate(`(document.querySelector('.map-legend')?.textContent || '').replace(/\\s+/g, ' ').trim()`);
  expect(appReady, 'app map should draw 103 verified heads, got ' + results.appMarkers);
  // El contador del mapa es el de cabezas encontradas, igual que la insignia de Samling.
  expect(/^\d+\s*\/\s*107$/.test(results.appLabel.trim()), 'app map counter should read findCount / 107, got ' + results.appLabel);
  expect(results.appLabel.trim().startsWith(results.appBadge.trim()), 'app map counter should match the Samling badge (' + results.appBadge + '), got ' + results.appLabel);
  expect(/Funnet/.test(results.legend) && /Ikke funnet/.test(results.legend), 'map legend should name both states, got ' + results.legend);
  expect(results.initialZones === 103, 'unfound heads should draw search areas, got ' + results.initialZones);
  expect(results.initialFound === 0, 'nothing should be marked found before registering');

  // 2. Zone filter narrows the markers and Alle restores them.
  await browser.evaluate(`document.querySelector('[data-map-zone="Gyland"]').click()`);
  const filtered = await browser.waitFor(`document.querySelectorAll('.leaflet-interactive').length === ${gylandCount}`, 6000);
  results.zoneFilter = await countMarkers();
  expect(filtered && results.zoneFilter === gylandCount, 'Gyland filter should show ' + gylandCount + ' heads, got ' + results.zoneFilter);
  await browser.evaluate(`document.querySelector('[data-map-zone="Alle"]').click()`);
  await browser.waitFor(`document.querySelectorAll('.leaflet-interactive').length === 103`, 6000);

  // 3. Radar from a popup, then register to turn that head green.
  await browser.evaluate(`(() => {
    const marker = document.querySelector('.leaflet-interactive');
    marker.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
  })()`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-open-head]')`, 5000);
  results.popup = await browser.evaluate(`JSON.stringify({
    name: document.querySelector('.leaflet-popup-content b')?.textContent || '',
    hasRadar: !!document.querySelector('[data-open-head]'),
    hasDirections: !!document.querySelector('.leaflet-popup-content a[href*="maps"]')
  })`).then(JSON.parse);
  expect(results.popup.hasRadar, 'popup should offer the main action (Let her)');
  // «Kjør dit» sólo aparece con GPS activo y a más de 1.500 m; sin sesión no se ofrece.
  expect(!results.popup.hasDirections, 'popup should hide directions without an active GPS session');
  expect(results.popup.name.length > 1, 'popup should name the head');

  await browser.evaluate(`document.querySelector('[data-open-head]').click()`);
  await sleep(400);
  results.radar = await browser.evaluate(`document.getElementById('current-screen-label')?.textContent || ''`);
  expect(/07/.test(results.radar), 'radar should open 07 Underveis, got ' + results.radar);

  await browser.evaluate(`(() => { const s = document.getElementById('distance-sim-slider'); s.value = 3; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await sleep(200);
  await browser.evaluate(`document.getElementById('quick-checkin-btn').click()`);
  await sleep(400);
  results.registered = await browser.evaluate(`document.getElementById('current-screen-label')?.textContent || ''`);
  expect(/08/.test(results.registered), 'registering should open 08 Funnet, got ' + results.registered);

  await browser.evaluate(`document.querySelector('[data-jump="kart"]').click()`);
  await browser.waitFor(`document.querySelectorAll('.leaflet-interactive').length === 103`, 8000);
  results.afterZones = await countZones();
  results.afterFound = await countFound();
  expect(results.afterFound === 1, 'the registered head should turn green, got ' + results.afterFound);
  expect(results.afterZones === 102, 'the rest should stay as search areas, got ' + results.afterZones);

  // 4. The popup and the collection both show the found state.
  await browser.evaluate(`(() => {
    const green = document.querySelector('.leaflet-interactive[fill-opacity="1"][stroke="#f5f3ed"]');
    green.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
  })()`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content')`, 5000);
  results.foundPopup = await browser.evaluate(`(document.querySelector('.leaflet-popup-content')?.textContent || '').replace(/\\s+/g, ' ').trim()`);
  expect(/Funnet/.test(results.foundPopup), 'found popup should say Funnet, got ' + results.foundPopup);

  await browser.evaluate(`document.querySelector('[data-jump="samling"]').click()`);
  await sleep(300);
  results.collection = await browser.evaluate(`document.body.textContent.includes(${JSON.stringify(results.popup.name)}) && document.body.textContent.includes('✓')`);
  expect(results.collection, 'collection should list the found head with a check');

  // 5. Planner map draws them and mirrors the found colour from localStorage.
  await browser.goto(`${base}/web.html`);
  const webReady = await browser.waitFor(`document.querySelectorAll('.leaflet-interactive').length >= 103`, 12000);
  results.webMarkers = await countMarkers();
  results.webFound = await browser.evaluate(`Array.from(document.querySelectorAll('.leaflet-interactive'))
    .filter(p => (p.getAttribute('fill') || '').toLowerCase() === '#243d31').length`);
  results.webLabel = await countLabel();
  expect(webReady, 'web map should draw the verified heads, got ' + results.webMarkers);
  expect(/103\s*\/\s*107/.test(results.webLabel), 'web map should show 103 / 107, got ' + results.webLabel);
  expect(results.webFound >= 1, 'web map should paint the found head green, got ' + results.webFound);

  // 6. Studio map still draws them in demo mode.
  await browser.goto(`${base}/admin.html`);
  await browser.evaluate(`document.getElementById('demo-btn')?.click()`);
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
