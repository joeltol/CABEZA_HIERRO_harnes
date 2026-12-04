// GPS flow: real fixes, accuracy, persistence, simulator handover.
// Usage: node gps.test.mjs <file-url> [port-offset]
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const APP = process.argv[2];
if (!APP) throw new Error('usage: node gps.test.mjs <file-url> [port-offset]');
const PORT = 9330 + (Number(process.argv[3]) || 0);
const HEAD = { lat: 58.3039, lng: 6.6653 };
const DEG_PER_M = 1 / 111320;

const STUB = `
window.__fix = { latitude: ${HEAD.lat} + 3 * ${DEG_PER_M}, longitude: ${HEAD.lng}, accuracy: 6 };
Object.defineProperty(navigator, 'geolocation', {
  configurable: true,
  value: {
    watchPosition: function (ok) {
      window.__gpsWatchCalls = (window.__gpsWatchCalls || 0) + 1;
      window.__gpsCb = ok;
      setTimeout(function () { ok({ coords: window.__fix, timestamp: Date.now() }); }, 60);
      return 42;
    },
    clearWatch: function (id) { window.__gpsCleared = id; },
    getCurrentPosition: function (ok) { ok({ coords: window.__fix }); }
  }
});
`;

const checks = createChecks();
const { expect } = checks;
const results = { app: APP };

const browser = await openBrowser({ url: APP, port: PORT, stub: STUB });

const readUI = () => browser.evaluate(`JSON.stringify({
  screen: document.getElementById('current-screen-label')?.textContent || '',
  pill: document.getElementById('distance-pill')?.textContent || '',
  btn: document.getElementById('gps-toggle')?.textContent || '',
  pressed: document.getElementById('gps-toggle')?.getAttribute('aria-pressed') || '',
  status: document.getElementById('gps-status')?.textContent || '',
  statusHidden: document.getElementById('gps-status')?.hidden ?? null,
  simHidden: document.getElementById('gps-tester')?.hidden ?? null,
  checkinDisabled: document.getElementById('quick-checkin-btn')?.disabled ?? null,
  watchCalls: window.__gpsWatchCalls ?? null,
  cleared: window.__gpsCleared ?? null
})`).then(JSON.parse);

results.initial = await readUI();

await browser.evaluate(`document.querySelector('[data-jump="underveis"]').click()`);
await sleep(300);
results.beforeGps = await readUI();
expect(/07/.test(results.beforeGps.screen), 'screen label should show 07, got ' + results.beforeGps.screen);
expect(results.beforeGps.simHidden === false, 'simulator should be visible before GPS');
expect(results.beforeGps.statusHidden === true, 'gps status should start hidden');
expect(results.beforeGps.btn === 'Bruk GPS', 'button should offer GPS, got ' + results.beforeGps.btn);

await browser.evaluate(`document.getElementById('gps-toggle').click()`);
await sleep(600);
results.afterGps = await readUI();
const distance = Number((results.afterGps.pill.match(/(\d+)\s*m/) || [])[1]);
expect(results.afterGps.btn === 'GPS på', 'button should read GPS på, got ' + results.afterGps.btn);
expect(results.afterGps.pressed === 'true', 'aria-pressed should be true');
expect(results.afterGps.watchCalls === 1, 'watchPosition should be called once, got ' + results.afterGps.watchCalls);
expect(/GPS ±6 m/.test(results.afterGps.status), 'status should show ±6 m, got ' + results.afterGps.status);
expect(distance >= 2 && distance <= 4, 'distance should be ~3 m, got ' + distance);
expect(results.afterGps.simHidden === true, 'simulator should be hidden while GPS is active');
expect(results.afterGps.checkinDisabled === false, 'check-in should unlock at 3 m');

// Weak accuracy must be called out without breaking the flow
await browser.evaluate(`window.__gpsCb({ coords: { latitude: ${HEAD.lat}, longitude: ${HEAD.lng}, accuracy: 60 } })`);
await sleep(200);
results.weakSignal = await readUI();
expect(/svakt signal/.test(results.weakSignal.status), 'status should warn about weak signal, got ' + results.weakSignal.status);

// The simulator must not override a live fix
await browser.evaluate(`(() => { const s = document.getElementById('distance-sim-slider'); s.value = 55; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
await sleep(150);
results.sliderGuard = await readUI();
expect(results.sliderGuard.pill === results.weakSignal.pill, 'simulator slider overrode live GPS distance');

// Runtime state must not reach localStorage
const saved = JSON.parse(await browser.evaluate(`localStorage.getItem('jernhoder_app_v3') || '{}'`));
results.saved = {
  gpsActive: saved.gpsActive ?? null,
  gpsWatch: saved.gpsWatch ?? null,
  gpsAccuracy: saved.gpsAccuracy ?? null
};
expect(saved.gpsActive === undefined, 'gpsActive must not be persisted');
expect(saved.gpsWatch === undefined, 'gpsWatch must not be persisted');

await browser.reload();
await browser.waitFor(`!!document.querySelector('[data-jump="underveis"]')`);
await browser.evaluate(`document.querySelector('[data-jump="underveis"]').click()`);
await sleep(400);
results.afterReload = await readUI();
expect(results.afterReload.btn === 'Bruk GPS', 'after reload the button must offer GPS again, got ' + results.afterReload.btn);
expect(results.afterReload.simHidden === false, 'after reload the simulator should be available');

await browser.evaluate(`document.getElementById('gps-toggle').click()`);
await sleep(500);
await browser.evaluate(`document.getElementById('gps-toggle').click()`);
await sleep(250);
results.afterOff = await readUI();
expect(results.afterOff.btn === 'Bruk GPS', 'button should offer GPS after turning it off');
expect(results.afterOff.cleared === 42, 'clearWatch should receive the watch id, got ' + results.afterOff.cleared);
expect(results.afterOff.simHidden === false, 'simulator should return after GPS is off');
expect(results.afterOff.statusHidden === true, 'gps status should hide after turning off');

const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
results.exceptions = exceptions.length;
expect(exceptions.length === 0, 'page threw ' + exceptions.length + ' exception(s)');

browser.close();
process.exit(checks.finish(results) ? 0 : 1);
