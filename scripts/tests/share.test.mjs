// Share flow: native sheet, Web Share API, clipboard fallback and cancellation.
// Covers 05 Detaljer (#share-trail) and 08 Funnet (#share-card-btn).
// Usage: node share.test.mjs <file-url> [port-offset]
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const APP = process.argv[2];
if (!APP) throw new Error('usage: node share.test.mjs <file-url> [port-offset]');
const PORT = 9360 + (Number(process.argv[3]) || 0);

const STUB = `
window.__shareCalls = { native: [], web: [], clipboard: [] };
(function () {
  var mode = localStorage.getItem('__shareMode') || 'native';
  function defineClipboard() {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: function (text) { window.__shareCalls.clipboard.push(text); return Promise.resolve(); } }
    });
  }
  function defineWebShare(impl) {
    Object.defineProperty(navigator, 'share', { configurable: true, value: impl });
  }
  if (mode === 'native') {
    window.Capacitor = {
      isNativePlatform: function () { return true; },
      Plugins: { Share: { share: function (payload) { window.__shareCalls.native.push(payload); return Promise.resolve(); } } }
    };
  } else if (mode === 'web') {
    defineWebShare(function (payload) { window.__shareCalls.web.push(payload); return Promise.resolve(); });
  } else if (mode === 'web-error') {
    defineWebShare(function (payload) {
      window.__shareCalls.web.push(payload);
      return Promise.reject(new Error('share failed'));
    });
    defineClipboard();
  } else if (mode === 'web-abort') {
    defineWebShare(function (payload) {
      window.__shareCalls.web.push(payload);
      var error = new Error('Share canceled by user');
      error.name = 'AbortError';
      return Promise.reject(error);
    });
    defineClipboard();
  } else {
    defineWebShare(undefined);
    defineClipboard();
  }
})();
`;

const checks = createChecks();
const { expect } = checks;
const results = { app: APP };

const browser = await openBrowser({ url: APP, port: PORT, stub: STUB });

const readState = () => browser.evaluate(`JSON.stringify({
  calls: window.__shareCalls,
  toast: document.getElementById('toast-pill')?.textContent || '',
  screen: document.getElementById('current-screen-label')?.textContent || ''
})`).then(JSON.parse);

async function withMode(mode) {
  await browser.evaluate(`localStorage.setItem('__shareMode', ${JSON.stringify(mode)})`);
  await browser.reload();
  await browser.waitFor(`!!document.querySelector('[data-jump="detaljer"]')`);
}

async function shareTrail() {
  await browser.evaluate(`document.querySelector('[data-jump="detaljer"]').click()`);
  await sleep(250);
  await browser.evaluate(`document.getElementById('share-trail').click()`);
  await sleep(250);
  return readState();
}

async function shareFoundCard() {
  await browser.evaluate(`document.querySelector('[data-jump="funnet"]').click()`);
  await sleep(250);
  await browser.evaluate(`document.getElementById('share-card-btn').click()`);
  await sleep(250);
  return readState();
}

// 1. Native sheet
await withMode('native');
results.nativeTrail = await shareTrail();
const nativeTrail = results.nativeTrail.calls.native[0];
expect(results.nativeTrail.calls.native.length === 1, 'native trail share should call @capacitor/share once, got ' + results.nativeTrail.calls.native.length);
expect(nativeTrail && nativeTrail.title === 'Jernhoder · Flekkefjord', 'native share title, got ' + JSON.stringify(nativeTrail && nativeTrail.title));
expect(nativeTrail && /Blant stein og skog/.test(nativeTrail.text), 'trail share text should name the trail, got ' + (nativeTrail && nativeTrail.text));
expect(nativeTrail && /#finnhodet/.test(nativeTrail.text), 'trail share text should carry #finnhodet');
expect(nativeTrail && nativeTrail.url === 'https://christiansunde.no/finnhodet', 'trail share url, got ' + (nativeTrail && nativeTrail.url));
expect(results.nativeTrail.toast === 'Delt', 'toast after native share should be "Delt", got ' + results.nativeTrail.toast);
expect(results.nativeTrail.calls.clipboard.length === 0, 'native share must not touch the clipboard');

results.nativeCard = await shareFoundCard();
const nativeCard = results.nativeCard.calls.native[1];
expect(results.nativeCard.calls.native.length === 2, 'native found-card share should call @capacitor/share, got ' + results.nativeCard.calls.native.length);
expect(nativeCard && /Et ansikt i fjellet/.test(nativeCard.text), 'found card text should name the head, got ' + (nativeCard && nativeCard.text));
expect(nativeCard && /#finnhodet/.test(nativeCard.text), 'found card text should carry #finnhodet');
expect(results.nativeCard.calls.clipboard.length === 0, 'native found-card share must not touch the clipboard');

// 2. Web Share API
await withMode('web');
results.webTrail = await shareTrail();
expect(results.webTrail.calls.web.length === 1, 'web trail share should call navigator.share once, got ' + results.webTrail.calls.web.length);
expect(/Blant stein og skog/.test(results.webTrail.calls.web[0].text), 'web trail text should name the trail');
expect(results.webTrail.calls.clipboard.length === 0, 'web share must not fall back to clipboard');
expect(results.webTrail.toast === 'Delt', 'web share toast should be "Delt", got ' + results.webTrail.toast);

results.webCard = await shareFoundCard();
expect(results.webCard.calls.web.length === 2, 'web found-card share should call navigator.share, got ' + results.webCard.calls.web.length);
expect(/Et ansikt i fjellet/.test(results.webCard.calls.web[1].text), 'web found-card text should name the head');

// 3. Share sheet fails -> clipboard fallback
await withMode('web-error');
results.webError = await shareTrail();
expect(results.webError.calls.web.length === 1, 'failing share should have been attempted, got ' + results.webError.calls.web.length);
expect(results.webError.calls.clipboard.length === 1, 'failing share should fall back to clipboard, got ' + results.webError.calls.clipboard.length);
expect(/https:\/\/christiansunde.no\/finnhodet/.test(results.webError.calls.clipboard[0] || ''), 'clipboard text should include the url');
expect(results.webError.toast === 'Delingstekst kopiert (#finnhodet #hiddenheads)', 'toast after fallback, got ' + results.webError.toast);

// 4. User cancels the sheet -> no clipboard, no misleading toast
await withMode('web-abort');
results.abort = await shareTrail();
expect(results.abort.calls.web.length === 1, 'cancelled share should have been attempted, got ' + results.abort.calls.web.length);
expect(results.abort.calls.clipboard.length === 0, 'cancelling must not copy to the clipboard');
expect(results.abort.toast === '', 'cancelling must not show a toast, got ' + results.abort.toast);

// 5. No share API at all -> clipboard only
await withMode('clipboard');
results.clipboardOnly = await shareTrail();
expect(results.clipboardOnly.calls.clipboard.length === 1, 'without a share API the clipboard should be used, got ' + results.clipboardOnly.calls.clipboard.length);
expect(/Blant stein og skog/.test(results.clipboardOnly.calls.clipboard[0] || ''), 'clipboard text should name the trail');
expect(results.clipboardOnly.toast === 'Delingstekst kopiert (#finnhodet #hiddenheads)', 'clipboard toast, got ' + results.clipboardOnly.toast);

const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
results.exceptions = exceptions.length;
expect(exceptions.length === 0, 'page threw ' + exceptions.length + ' exception(s)');

browser.close();
process.exit(checks.finish(results) ? 0 : 1);
