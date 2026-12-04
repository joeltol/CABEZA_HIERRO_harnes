// Proximity alerts: haptics + local notification at 30 m and 5 m, with hysteresis.
// Usage: node alerts.test.mjs <file-url> [port-offset]
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const APP = process.argv[2];
if (!APP) throw new Error('usage: node alerts.test.mjs <file-url> [port-offset]');
const PORT = 9340 + (Number(process.argv[3]) || 0);
const HEAD = { lat: 58.3039, lng: 6.6653 };
const DEG_PER_M = 1 / 111320;

const STUB = `
window.__capCalls = { impact: [], notification: [], schedule: [], channel: [] };
window.Capacitor = {
  isNativePlatform: function () { return true; },
  Plugins: {
    Haptics: {
      impact: function (options) { window.__capCalls.impact.push(options); return Promise.resolve(); },
      notification: function (options) { window.__capCalls.notification.push(options); return Promise.resolve(); }
    },
    LocalNotifications: {
      checkPermissions: function () { return Promise.resolve({ display: 'granted' }); },
      requestPermissions: function () { return Promise.resolve({ display: 'granted' }); },
      createChannel: function (options) { window.__capCalls.channel.push(options); return Promise.resolve(); },
      schedule: function (options) { window.__capCalls.schedule.push(options); return Promise.resolve(); }
    }
  }
};
window.__fix = { latitude: ${HEAD.lat + 60 * DEG_PER_M}, longitude: ${HEAD.lng}, accuracy: 6 };
Object.defineProperty(navigator, 'geolocation', {
  configurable: true,
  value: {
    watchPosition: function (ok) { window.__gpsCb = ok; return 42; },
    clearWatch: function () {},
    getCurrentPosition: function (ok) { ok({ coords: window.__fix }); }
  }
});
// Cada distancia se envia tres veces para que la mediana del app de exactamente ese valor.
window.__setDistance = function (meters) {
  window.__fix = { latitude: ${HEAD.lat} + meters * ${DEG_PER_M}, longitude: ${HEAD.lng}, accuracy: 6 };
  for (var i = 0; i < 3; i++) window.__gpsCb({ coords: window.__fix, timestamp: Date.now() });
};
`;

const checks = createChecks();
const { expect } = checks;

const browser = await openBrowser({ url: APP, port: PORT, stub: STUB });
const readCalls = () => browser.evaluate(`JSON.stringify({
  impact: window.__capCalls.impact.length,
  notification: window.__capCalls.notification.length,
  schedule: window.__capCalls.schedule.map(function (item) { return item.notifications[0].id; }),
  channelIds: window.__capCalls.channel.map(function (item) { return item.id; })
})`).then(JSON.parse);

const results = { app: APP };

await browser.evaluate(`document.querySelector('[data-jump="underveis"]').click()`);
await sleep(300);
await browser.evaluate(`document.getElementById('gps-toggle').click()`);
await sleep(600);

results.initial = await readCalls();
expect(results.initial.channelIds.indexOf('jernhoder-proximity') !== -1, 'notification channel should be created on GPS start');
expect(results.initial.impact === 0 && results.initial.schedule.length === 0, 'no alerts before crossing a threshold');

// Enter the 30 m ring
await browser.evaluate(`window.__setDistance(25)`);
await sleep(250);
results.near = await readCalls();
expect(results.near.impact === 1, 'near should fire one light impact, got ' + results.near.impact);
expect(results.near.schedule.join(',') === '1001', 'near should schedule notification 1001, got ' + results.near.schedule.join(','));
expect(results.near.notification === 0, 'near must not use the success haptic');

// Oscillate around 30 m: no repeats
for (const meters of [31, 29, 32, 28, 30, 31, 29]) {
  await browser.evaluate(`window.__setDistance(${meters})`);
  await sleep(80);
}
results.oscillateNear = await readCalls();
expect(results.oscillateNear.impact === 1, 'oscillating at 30 m must not repeat haptics, got ' + results.oscillateNear.impact);
expect(results.oscillateNear.schedule.length === 1, 'oscillating at 30 m must not repeat notifications, got ' + results.oscillateNear.schedule.length);

// Cross the 5 m threshold
await browser.evaluate(`window.__setDistance(3)`);
await sleep(250);
results.unlock = await readCalls();
expect(results.unlock.notification === 1, 'unlock should fire one success haptic, got ' + results.unlock.notification);
expect(results.unlock.impact === 1, 'unlock must not add a light impact, got ' + results.unlock.impact);
expect(results.unlock.schedule.join(',') === '1001,1002', 'unlock should schedule 1002, got ' + results.unlock.schedule.join(','));

// Oscillate around 5 m: no repeats
for (const meters of [6, 4, 7, 3, 5, 6, 4]) {
  await browser.evaluate(`window.__setDistance(${meters})`);
  await sleep(80);
}
results.oscillateUnlock = await readCalls();
expect(results.oscillateUnlock.notification === 1, 'oscillating at 5 m must not repeat haptics, got ' + results.oscillateUnlock.notification);
expect(results.oscillateUnlock.schedule.length === 2, 'oscillating at 5 m must not repeat notifications, got ' + results.oscillateUnlock.schedule.length);

// Walk past the re-arm distance and come back: a new alert is expected
await browser.evaluate(`window.__setDistance(12)`);
await sleep(120);
await browser.evaluate(`window.__setDistance(4)`);
await sleep(250);
results.reArm = await readCalls();
expect(results.reArm.notification === 2, 'coming back from 12 m should re-arm the unlock alert, got ' + results.reArm.notification);

// The simulator stays silent: GPS off, slider to 3 m
await browser.evaluate(`document.getElementById('gps-toggle').click()`);
await sleep(400);
const beforeSimulator = await readCalls();
await browser.evaluate(`(() => { const s = document.getElementById('distance-sim-slider'); s.value = 3; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
await sleep(250);
results.simulator = await readCalls();
expect(results.simulator.impact === beforeSimulator.impact, 'simulator must not fire haptics');
expect(results.simulator.notification === beforeSimulator.notification, 'simulator must not fire notifications');

const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
results.exceptions = exceptions.length;
expect(exceptions.length === 0, 'page threw ' + exceptions.length + ' exception(s)');

browser.close();
process.exit(checks.finish(results) ? 0 : 1);
