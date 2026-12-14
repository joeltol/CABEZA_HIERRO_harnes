// Persistence: the local collection survives a reinstall through a portable backup code.
// Usage: node persistence.test.mjs <file-url> [port-offset]
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const APP = process.argv[2];
if (!APP) throw new Error('usage: node persistence.test.mjs <file-url> [port-offset]');
const PORT = 9380 + (Number(process.argv[3]) || 0);

const STUB = `
window.__copied = '';
Object.defineProperty(navigator, 'clipboard', {
  configurable: true,
  value: { writeText: function (text) { window.__copied = text; return Promise.resolve(); } }
});
`;

const checks = createChecks();
const { expect } = checks;
const results = { app: APP };

const browser = await openBrowser({ url: APP, port: PORT, stub: STUB });

await browser.evaluate(`document.querySelector('[data-jump="innstillinger"]').click()`);
await sleep(300);

// 1. Export produces a portable, versioned document.
await browser.evaluate(`document.getElementById('backup-export').click()`);
await sleep(250);
const copied = await browser.evaluate(`window.__copied`);
results.exportedBytes = copied ? copied.length : 0;
let backup = null;
try { backup = JSON.parse(copied); } catch {}
expect(!!backup, 'export should copy a JSON document');
expect(backup && backup.app === 'jernhoder', 'backup should identify the app, got ' + (backup && backup.app));
expect(backup && backup.version === 1, 'backup should be version 1');
expect(backup && Array.isArray(backup.data && backup.data.trails) && backup.data.trails.length >= 4, 'backup should carry the trails');
expect(backup && typeof backup.data.foundCount === 'number', 'backup should carry the found count');

// 2. Restore applies a different collection without reloading the page.
const restored = backup ? JSON.parse(JSON.stringify(backup)) : null;
if (restored) {
  restored.data.foundCount = 99;
  restored.data.selectedTrailId = 'hoyde-utsikt';
  await browser.evaluate(`window.prompt = function () { return ${JSON.stringify(JSON.stringify(restored))}; }`);
  await browser.evaluate(`document.getElementById('backup-import').click()`);
  await sleep(400);
  // El contador vive en Min profil (Mer → Min profil); se consulta ahí.
  await browser.evaluate(`document.querySelector('[data-jump="profil"]').click()`);
  await sleep(400);
}
results.restored = await browser.evaluate(`JSON.stringify({
  header: (document.body.textContent.match(/(\\d+)\\s*(?:av|\\/)\\s*107/g) || []).slice(0, 4),
  toast: document.getElementById('toast-pill')?.textContent || ''
})`).then(JSON.parse);
const restoredCounts = results.restored.header.map(line => line.replace(/\s+/g, ' ').trim());
expect(restoredCounts.some(line => /^99 /.test(line)), 'restore should apply the saved count, got ' + restoredCounts.join('|'));
expect(/gjenopprettet/.test(results.restored.toast), 'restore should confirm, got ' + results.restored.toast);

// 3. A bad document is rejected and nothing changes.
await browser.evaluate(`window.prompt = function () { return 'no es json'; }`);
await browser.evaluate(`document.querySelector('[data-jump="innstillinger"]').click()`);
await sleep(350);
await browser.evaluate(`document.getElementById('backup-import').click()`);
await sleep(300);
await browser.evaluate(`document.querySelector('[data-jump="profil"]').click()`);
await sleep(350);
results.invalid = await browser.evaluate(`JSON.stringify({
  count: ((document.body.textContent.match(/(\\d+)\\s*(?:av|\\/)\\s*107/g) || [])[0] || '').replace(/\\s+/g, ' ').trim(),
  toast: document.getElementById('toast-pill')?.textContent || ''
})`).then(JSON.parse);
expect(/^99 /.test(results.invalid.count), 'invalid restore must not change the count, got ' + results.invalid.count);
expect(/Ugyldig format/.test(results.invalid.toast), 'invalid restore should explain the format, got ' + results.invalid.toast);

const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
results.exceptions = exceptions.length;
expect(exceptions.length === 0, 'page threw ' + exceptions.length + ' exception(s)');

browser.close();
process.exit(checks.finish(results) ? 0 : 1);
