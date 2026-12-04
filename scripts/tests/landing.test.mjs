// Sign landing: the physical QR opens a light page (landing.html), never a scanner in the app.
// Also guards that app.html stays free of QR entry logic.
// Usage: node landing.test.mjs <file-url-of-app> [port-offset]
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

const read = () => browser.evaluate(`JSON.stringify({
  title: document.title,
  heading: document.querySelector('h1')?.textContent || '',
  chipHidden: document.getElementById('trail-chip')?.hidden ?? null,
  chipText: (document.getElementById('trail-name')?.textContent || ''),
  appLink: document.querySelector('a[href="./app.html"]')?.getAttribute('href') || '',
  webLink: document.querySelector('a[href="./web.html"]')?.getAttribute('href') || '',
  iosDisabled: document.getElementById('store-ios')?.getAttribute('aria-disabled') || '',
  installHidden: document.getElementById('install-app')?.hidden ?? null,
  appCard: !!document.getElementById('welcome-card'),
  screen: document.getElementById('current-screen-label')?.textContent || ''
})`).then(JSON.parse);

try {
  browser = await openBrowser({ url: `${base}/landing.html?trail=svaberg-fjord&source=qr`, port: PORT, readySelector: '#install-app' });

  // 1. The sign opens the light landing with the project and clear ways in.
  results.landing = await read();
  expect(/Jernhoder/.test(results.landing.title), 'landing should be titled Jernhoder, got ' + results.landing.title);
  expect(/107 jernhoder i landskapet/.test(results.landing.heading), 'landing should present the project, got ' + results.landing.heading);
  expect(results.landing.chipHidden === false, 'a scanned trail should be greeted by name');
  expect(/Langs fjorden og svaberg/.test(results.landing.chipText), 'trail chip should name the trail, got ' + results.landing.chipText);
  expect(results.landing.appLink === './app.html', 'landing should link to the web app');
  expect(results.landing.webLink === './web.html', 'landing should link to the planner');
  expect(results.landing.iosDisabled === 'true', 'store links must stay disabled until published');
  expect(results.landing.installHidden === true, 'install action waits for the browser offer');

  // 2. The install action appears only when the browser offers it, and works.
  await browser.evaluate(`(() => {
    window.__installPrompted = 0;
    const event = new Event('beforeinstallprompt');
    event.prompt = function () { window.__installPrompted += 1; return Promise.resolve(); };
    event.userChoice = Promise.resolve({ outcome: 'accepted' });
    window.dispatchEvent(event);
    document.getElementById('install-app').click();
  })()`);
  await sleep(200);
  results.installed = await browser.evaluate(`JSON.stringify({
    prompted: window.__installPrompted,
    hidden: document.getElementById('install-app').hidden
  })`).then(JSON.parse);
  expect(results.installed.prompted === 1, 'install should call the browser prompt once, got ' + results.installed.prompted);
  expect(results.installed.hidden === true, 'install action should hide after prompting');

  // 3. Without a trail param there is no trail greeting.
  await browser.goto(`${base}/landing.html`);
  results.plain = await read();
  expect(results.plain.chipHidden === true, 'a plain landing visit should not show a trail chip');

  // 4. An unknown trail is ignored without breaking the page.
  await browser.goto(`${base}/landing.html?trail=finnes-ikke`);
  results.unknown = await read();
  expect(results.unknown.chipHidden === true, 'unknown trail should not show a chip');

  // 5. app.html stays free of QR entry logic, even when opened with a sign URL.
  await browser.goto(`${base}${appPath}?trail=svaberg-fjord&source=qr`);
  await sleep(300);
  results.appEntry = await read();
  expect(results.appEntry.appCard === false, 'app.html must not render a QR welcome card');
  expect(/01|02|05/.test(results.appEntry.screen), 'app.html should boot on its own default screen, got ' + results.appEntry.screen);

  const appSource = await readFile(appFile, 'utf8');
  expect(!/source=qr/.test(appSource), 'app source must not handle the QR source parameter');
  expect(!/welcome-card/.test(appSource), 'app source must not contain the landing welcome card');
  expect(!/readLaunchLink|applyLaunchLink/.test(appSource), 'app source must not contain launch-link parsing');

  const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
  results.exceptions = exceptions.length;
  expect(exceptions.length === 0, 'page threw ' + exceptions.length + ' exception(s)');
} finally {
  if (browser) browser.close();
  server.close();
}

process.exit(checks.finish(results) ? 0 : 1);
