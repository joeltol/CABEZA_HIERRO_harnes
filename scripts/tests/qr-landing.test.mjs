// QR landing: the physical sign opens the web app at a trail with a welcome card.
// No in-app scanner is involved; this suite exercises the URL entry and the optional PWA install.
// Usage: node qr-landing.test.mjs <file-url-of-app> [port-offset]
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { dirname, extname, join, normalize, relative, resolve, sep } from 'path';
import { fileURLToPath } from 'url';
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..', '..');
const PORT = 9370 + (Number(process.argv[3]) || 0);
const appFile = process.argv[2] ? fileURLToPath(process.argv[2]) : join(repo, 'app.html');
const appPath = '/' + relative(repo, appFile).split(sep).join('/');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml'
};

// The QR flow is an HTTP(S) entry, so the suite serves the repo and tests real query strings.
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

const read = () => browser.evaluate(`JSON.stringify({
  screen: document.getElementById('current-screen-label')?.textContent || '',
  title: document.querySelector('.screen-title')?.textContent || '',
  card: !!document.getElementById('welcome-card'),
  cardText: (document.getElementById('welcome-card')?.textContent || '').replace(/\\s+/g, ' ').trim(),
  installHidden: document.getElementById('install-app')?.hidden ?? null,
  startButton: !!document.querySelector('#welcome-card [data-nav="underveis"]'),
  search: location.search,
  hash: location.hash,
  prompted: window.__installPrompted || 0,
  toast: document.getElementById('toast-pill')?.textContent || ''
})`).then(JSON.parse);

try {
  browser = await openBrowser({ url: `${base}${appPath}?trail=svaberg-fjord&source=qr`, port: PORT });

  // 1. A sign QR opens 05 Detaljer for the sign's trail, with the welcome card.
  results.landing = await read();
  expect(/05/.test(results.landing.screen), 'QR entry should land on 05 Detaljer, got ' + results.landing.screen);
  expect(results.landing.title === 'Skulptur ved vannkanten', 'QR entry should open the requested trail, got ' + results.landing.title);
  expect(results.landing.card === true, 'QR entry should show the welcome card');
  expect(/Velkommen til Jernhoder/.test(results.landing.cardText), 'welcome card should greet the visitor, got ' + results.landing.cardText);
  expect(/107 kunstverk av Christian Sunde i Flekkefjord/.test(results.landing.cardText), 'welcome card should explain the project');
  expect(/uten nedlasting/.test(results.landing.cardText), 'welcome card should say it works without installing');
  expect(results.landing.startButton === true, 'welcome card should offer to start the tour');
  expect(results.landing.search === '', 'the launch query must be cleaned from the URL, got ' + results.landing.search);
  expect(results.landing.hash === '', 'the launch hash must be cleaned from the URL, got ' + results.landing.hash);
  // En src/app.html el manifest y el service worker no existen (404), así que Chrome no
  // ofrece instalar; en app.html sí, y puede ofrecerlo antes de esta comprobación.
  expect(results.landing.installHidden !== null, 'welcome card should contain the install action');

  // 2. The browser offers installation: a discreet action appears and works once.
  await browser.evaluate(`(() => {
    window.__installPrompted = 0;
    const event = new Event('beforeinstallprompt');
    event.prompt = function () { window.__installPrompted += 1; return Promise.resolve(); };
    event.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(event);
  })()`);
  await sleep(150);
  results.installable = await read();
  expect(results.installable.installHidden === false, 'install action should appear when the browser offers it');

  // The browser already considers the built app installable and may fire its own
  // beforeinstallprompt; dispatch ours and click in the same task so the synthetic
  // prompt is the one consumed.
  await browser.evaluate(`(() => {
    window.__installPrompted = 0;
    const event = new Event('beforeinstallprompt');
    event.prompt = function () { window.__installPrompted += 1; return Promise.resolve(); };
    event.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(event);
    document.getElementById('install-app').click();
  })()`);
  await sleep(250);
  results.installed = await read();
  expect(results.installed.prompted === 1, 'install action should call the browser prompt once, got ' + results.installed.prompted);
  expect(results.installed.installHidden === true, 'install action should hide after prompting');
  expect(/hjemskjermen/.test(results.installed.toast), 'accepting installation should confirm it, got ' + results.installed.toast);

  // 3. GPS and registering stay available in the browser, right from the card.
  await browser.evaluate(`document.querySelector('#welcome-card [data-nav="underveis"]').click()`);
  await sleep(350);
  results.started = await read();
  expect(/07/.test(results.started.screen), 'start button should open 07 Underveis, got ' + results.started.screen);
  const gpsReady = await browser.evaluate(`!!document.getElementById('gps-toggle')`);
  expect(gpsReady === true, 'GPS must be usable in the browser without installing');

  // 4. Dismissing the card keeps it dismissed while navigating around.
  await browser.evaluate(`document.querySelector('[data-jump="detaljer"]').click()`);
  await sleep(250);
  await browser.evaluate(`document.getElementById('dismiss-welcome').click()`);
  await sleep(150);
  results.dismissed = await read();
  expect(results.dismissed.card === false, 'dismiss should remove the card');
  await browser.evaluate(`document.querySelector('[data-jump="underveis"]').click()`);
  await sleep(200);
  await browser.evaluate(`document.querySelector('[data-jump="detaljer"]').click()`);
  await sleep(250);
  results.afterDismiss = await read();
  expect(results.afterDismiss.card === false, 'dismissed card should not come back');

  // 5. A deep link can also arrive as a hash, without reloading.
  await browser.goto(`${base}${appPath}#trail=hoyde-utsikt&source=qr`);
  await sleep(300);
  results.hashLink = await read();
  expect(/05/.test(results.hashLink.screen), 'hash deep link should land on 05, got ' + results.hashLink.screen);
  expect(results.hashLink.title === 'Vokter i høyden', 'hash deep link should open the requested trail, got ' + results.hashLink.title);
  expect(results.hashLink.card === true, 'hash deep link should show the welcome card');
  expect(results.hashLink.hash === '', 'hash must be cleaned after use, got ' + results.hashLink.hash);

  // 6. An unknown trail never breaks the entry and still cleans the URL.
  await browser.goto(`${base}${appPath}?trail=finnes-ikke&source=qr`);
  await sleep(300);
  results.unknown = await read();
  expect(results.unknown.card === false, 'unknown trail should not show the welcome card');
  expect(results.unknown.search === '', 'unknown trail should still clean the URL, got ' + results.unknown.search);

  // 7. A plain visit stays plain.
  await browser.goto(`${base}${appPath}`);
  await sleep(300);
  results.plain = await read();
  expect(results.plain.card === false, 'a plain visit should not show the welcome card');
  expect(results.plain.installHidden === null, 'a plain visit should not render the install action');

  const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
  results.exceptions = exceptions.length;
  expect(exceptions.length === 0, 'page threw ' + exceptions.length + ' exception(s)');
} finally {
  if (browser) browser.close();
  server.close();
}

process.exit(checks.finish(results) ? 0 : 1);
