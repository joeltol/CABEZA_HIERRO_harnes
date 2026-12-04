// Verified heads on the maps: 103 red markers in app, web and admin, radar + directions.
// Usage: node map.test.mjs <file-url-of-app> [port-offset]
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { dirname, extname, join, normalize, relative, resolve, sep } from 'path';
import { fileURLToPath } from 'url';
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..', '..');
const PORT = 9390 + (Number(process.argv[3]) || 0);
const appFile = process.argv[2] ? fileURLToPath(process.argv[2]) : join(repo, 'app.html');
const appPath = '/' + relative(repo, appFile).split(sep).join('/');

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

try {
  browser = await openBrowser({ url: `${base}${appPath}`, port: PORT });

  // 1. App map draws the verified heads.
  await browser.evaluate(`document.querySelector('[data-jump="kart"]').click()`);
  const appReady = await browser.waitFor(`document.querySelectorAll('.leaflet-interactive').length >= 103`, 12000);
  results.appMarkers = await countMarkers();
  results.appLabel = await countLabel();
  expect(appReady, 'app map should draw 103 verified heads, got ' + results.appMarkers);
  expect(/103\s*\/\s*107/.test(results.appLabel), 'app map should show 103 / 107, got ' + results.appLabel);

  // 2. A verified popup can start the radar on that exact head.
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
  expect(results.popup.hasRadar, 'popup should offer the radar action');
  expect(results.popup.hasDirections, 'popup should offer directions');
  expect(results.popup.name.length > 1, 'popup should name the head');

  await browser.evaluate(`document.querySelector('[data-open-head]').click()`);
  await sleep(400);
  results.radar = await browser.evaluate(`JSON.stringify({
    screen: document.getElementById('current-screen-label')?.textContent || '',
    headShown: document.body.textContent.includes(${JSON.stringify(results.popup.name)})
  })`).then(JSON.parse);
  expect(/07/.test(results.radar.screen), 'radar should open 07 Underveis, got ' + results.radar.screen);
  expect(results.radar.headShown, 'underveis should name the selected head');

  // 3. Detail screen offers directions to the trail head.
  await browser.evaluate(`document.querySelector('[data-jump="detaljer"]').click()`);
  await sleep(300);
  results.directions = await browser.evaluate(`JSON.stringify({
    href: document.querySelector('#detail-panel') ? (document.querySelector('a[href*="maps"]')?.getAttribute('href') || '') : '',
    label: (Array.from(document.querySelectorAll('a')).find(a => /Veibeskrivelse/.test(a.textContent))?.textContent || '').trim()
  })`).then(JSON.parse);
  expect(/destination=/.test(results.directions.href), 'directions link should carry the destination, got ' + results.directions.href);
  expect(/Veibeskrivelse til startpunkt/.test(results.directions.label), 'directions label should be Norwegian, got ' + results.directions.label);

  // 4. Planner map draws them too.
  await browser.goto(`${base}/web.html`);
  const webReady = await browser.waitFor(`document.querySelectorAll('.leaflet-interactive').length >= 103`, 12000);
  results.webMarkers = await countMarkers();
  results.webLabel = await countLabel();
  expect(webReady, 'web map should draw the verified heads, got ' + results.webMarkers);
  expect(/103\s*\/\s*107/.test(results.webLabel), 'web map should show 103 / 107, got ' + results.webLabel);

  // 5. Studio map draws them in demo mode.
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
