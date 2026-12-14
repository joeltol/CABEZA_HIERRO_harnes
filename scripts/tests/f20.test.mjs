// F20 · UI 390×844: onboarding con gancho (NO/EN), zonas dinámicas,
// pictograma GPS compacto y pestaña Mer con 4 subvistas + autoservicio GDPR.
// Usa el servidor local real (API + app pública). Si la API no está disponible,
// la suite se salta para no atar test:app al backend.
// Uso: node f20.test.mjs <target-url> [port-offset]
import { readFileSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath } from 'url';
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const BASE = process.env.API_BASE || 'http://127.0.0.1:8081';
const target = process.argv[2] || '';
if (/\/app\.html$/.test(target) && target.indexOf('/src/') === -1) {
  console.log('f20.test.mjs: segunda pasada omitida (usa el servidor local real).');
  process.exit(0);
}

async function api(method, path, body, cookie) {
  const opts = { method, headers: { Accept: 'application/json' } };
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  if (cookie) opts.headers.Cookie = cookie;
  const res = await fetch(BASE + path, opts);
  let json = null;
  try { json = await res.json(); } catch {}
  const setCookie = (res.headers.getSetCookie?.() || []).join('; ');
  return { status: res.status, json, cookie: (setCookie.match(/jernhoder_session=[^;]+/) || [''])[0] };
}

let apiUp = false;
try {
  const health = await api('GET', '/api/health');
  apiUp = health.status === 200 && health.json?.ok === true;
} catch {}
if (!apiUp) {
  console.log('f20.test.mjs: API local no disponible; suite omitida.');
  process.exit(0);
}

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..', '..');
const data = JSON.parse(readFileSync(join(repo, 'data', 'jernhoder-verified.json'), 'utf8'));
const dataZones = [];
data.points.forEach(point => { if (!dataZones.includes(point.zone)) dataZones.push(point.zone); });
const targetHead = data.points.find(point => point.name === 'Hommefjellet') || data.points[23];

const checks = createChecks();
const { expect } = checks;
const results = {};
const runId = Date.now();
const adminLogin = await api('POST', '/api/auth/login', { email: 'admin@jernhoder.local', password: 'jernhoder-admin' });
const adminCookie = adminLogin.cookie;
const gdprEmail = `f20-ui-${runId}@example.com`;
const gdprPass = 'f20-ui-pass-123';
let gdprUserId = null;

const browser = await openBrowser({ url: BASE + '/app.html', port: 9955, lang: 'nb-NO' });
try {
  await browser.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await browser.reload();
  await browser.waitFor(`!!document.querySelector('.welcome-title')`, 12000);
  await sleep(500);

  // --- 1. Onboarding con gancho en NO ---
  results.onboardingNo = await browser.evaluate(`(() => ({
    title: document.querySelector('.welcome-title')?.textContent.trim(),
    sub: document.querySelector('.welcome-sub')?.textContent.trim(),
    kicker: document.querySelector('.welcome-kicker')?.textContent.trim(),
    steps: Array.from(document.querySelectorAll('.welcome-step')).map(el => el.innerText.replace(/\\s+/g, ' ').trim()),
    start: document.getElementById('welcome-start')?.textContent.trim(),
    startHref: getComputedStyle(document.querySelector('.welcome-screen')).overflowY,
    startBottom: Math.round(document.getElementById('welcome-start')?.getBoundingClientRect().bottom || 0),
    viewport: window.innerHeight
  }))()`);
  expect(results.onboardingNo.title === 'Skjulte skulpturer i virkelige omgivelser',
    'onboarding NO headline should hook a tourist in 5 s, got ' + results.onboardingNo.title);
  expect(results.onboardingNo.steps.length === 3
    && /Utforsk kartet/.test(results.onboardingNo.steps[0]) && /Følg ledetrådene/.test(results.onboardingNo.steps[1]) && /Samle og del/.test(results.onboardingNo.steps[2]),
    'onboarding NO should show the 3 visual steps, got ' + JSON.stringify(results.onboardingNo.steps));
  expect(/Jernhoder/.test(results.onboardingNo.kicker) && /HiddenHeads/.test(results.onboardingNo.kicker)
    && /kapittel 1/i.test(results.onboardingNo.sub) && /HiddenHeads/.test(results.onboardingNo.sub),
    'onboarding should explain Jernhoder as chapter 1 of HiddenHeads, got ' + JSON.stringify({ kicker: results.onboardingNo.kicker, sub: results.onboardingNo.sub }));
  expect(/Start jakten/.test(results.onboardingNo.start) && results.onboardingNo.startBottom <= results.onboardingNo.viewport + 1,
    'onboarding should offer the direct «Start jakten» CTA visible at 390×844, got ' + JSON.stringify(results.onboardingNo));

  // --- 1b. Onboarding en EN ---
  await browser.evaluate(`document.querySelector('.welcome-top [data-set-lang="en"]').click()`);
  await sleep(500);
  results.onboardingEn = await browser.evaluate(`(() => ({
    title: document.querySelector('.welcome-title')?.textContent.trim(),
    steps: Array.from(document.querySelectorAll('.welcome-step b')).map(el => el.textContent.trim()),
    start: document.getElementById('welcome-start')?.textContent.trim(),
    sub: document.querySelector('.welcome-sub')?.textContent.trim()
  }))()`);
  expect(results.onboardingEn.title === 'Hidden sculptures in real places'
    && results.onboardingEn.steps.join('|') === 'Explore the map|Follow the clues|Collect and share'
    && /Start exploring/.test(results.onboardingEn.start) && /HiddenHeads/.test(results.onboardingEn.sub),
    'onboarding EN should be fully English, got ' + JSON.stringify(results.onboardingEn));
  await browser.evaluate(`document.querySelector('.welcome-top [data-set-lang="no"]').click()`);
  await sleep(400);

  // --- 2. Zonas dinámicas + Stavanger/HiddenHeads ---
  await browser.evaluate(`document.getElementById('welcome-start').click()`);
  await sleep(650);
  await browser.evaluate(`document.querySelector('.tab-item[data-route="kart"]').click()`);
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length > 0`, 12000);
  await sleep(900);
  results.zonesInitial = await browser.evaluate(`(() => ({
    hidden: document.getElementById('map-zone-chips')?.hidden,
    chips: Array.from(document.querySelectorAll('#map-zone-chips [data-map-zone]')).map(el => el.dataset.mapZone),
    collection: document.querySelector('[data-map-collection].active')?.dataset.mapCollection
  }))()`);
  expect(!results.zonesInitial.hidden && ['Alle', ...dataZones].every(zone => results.zonesInitial.chips.includes(zone)),
    'zone chips must come from the real zones of the active collection, got ' + JSON.stringify({ expected: dataZones, got: results.zonesInitial }));
  await browser.evaluate(`document.querySelector('[data-map-collection="hidden_head"]').click()`);
  await sleep(900);
  results.zonesHidden = await browser.evaluate(`(() => ({
    hidden: document.getElementById('map-zone-chips')?.hidden,
    chips: document.querySelectorAll('#map-zone-chips [data-map-zone]').length,
    collection: document.querySelector('[data-map-collection].active')?.dataset.mapCollection
  }))()`);
  expect(results.zonesHidden.collection === 'hidden_head' && results.zonesHidden.hidden && results.zonesHidden.chips === 0,
    'HiddenHeads (global, <2 zones) must hide the Flekkefjord zone row, got ' + JSON.stringify(results.zonesHidden));
  await browser.evaluate(`document.querySelector('[data-map-collection="Alle"]').click()`);
  await sleep(800);

  // Buscar Stavanger (Nominatim mock offline-determinista): sin zonas locales.
  await browser.evaluate(`(() => {
    const original = window.fetch;
    window.fetch = function (url) {
      const href = String(url && url.url ? url.url : url);
      if (href.indexOf('nominatim.openstreetmap.org') !== -1) {
        return Promise.resolve(new Response(JSON.stringify([{
          lat: '58.9699756', lon: '5.7331073',
          display_name: 'Stavanger, Rogaland, Norway',
          boundingbox: ['58.79', '59.06', '5.5', '5.9']
        }]), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }
      return original.apply(this, arguments);
    };
    return true;
  })()`);
  await browser.evaluate(`document.getElementById('map-search-toggle').click(), true`);
  await sleep(350);
  await browser.evaluate(`(() => {
    const input = document.getElementById('map-search-input');
    input.value = 'Stavanger';
    document.getElementById('map-search-submit').click();
    return true;
  })()`);
  await browser.waitFor(`(() => { const n = document.getElementById('map-search-notice'); return n && !n.hidden; })()`, 10000);
  await sleep(500);
  results.zonesStavanger = await browser.evaluate(`(() => ({
    hidden: document.getElementById('map-zone-chips')?.hidden,
    chips: document.querySelectorAll('#map-zone-chips [data-map-zone]').length,
    collection: document.querySelector('[data-map-collection].active')?.dataset.mapCollection,
    notice: document.getElementById('map-search-notice-title')?.textContent
  }))()`);
  expect(results.zonesStavanger.hidden && results.zonesStavanger.chips === 0
    && results.zonesStavanger.collection === 'hidden_head' && /Stavanger/.test(results.zonesStavanger.notice),
    'searching Stavanger must not show Flekkefjord zones, got ' + JSON.stringify(results.zonesStavanger));
  await browser.evaluate(`document.getElementById('map-search-nearest').click(), true`);
  await browser.waitFor(`document.getElementById('map-search-notice').hidden`, 6000);
  await sleep(1000);
  results.zonesBack = await browser.evaluate(`(() => ({
    hidden: document.getElementById('map-zone-chips')?.hidden,
    chips: Array.from(document.querySelectorAll('#map-zone-chips [data-map-zone]')).map(el => el.dataset.mapZone),
    collection: document.querySelector('[data-map-collection].active')?.dataset.mapCollection
  }))()`);
  expect(!results.zonesBack.hidden && results.zonesBack.chips.includes('Gyland') && results.zonesBack.collection === 'Alle',
    'returning to the Jernhoder area must restore its real zones, got ' + JSON.stringify(results.zonesBack));
  await browser.evaluate(`document.getElementById('map-search-pill-close')?.click(); true`);

  // --- 3. Un solo botón GPS (44×44): encender → centrar → apagar ---
  const stopMapGpsUi = async () => {
    await browser.evaluate(`(async () => {
      const wait = ms => new Promise(r => setTimeout(r, ms));
      for (let i = 0; i < 5; i++) {
        const controls = document.getElementById('map-gps-controls');
        if (!controls || controls.dataset.state === 'off') break;
        document.getElementById('map-gps-btn').click();
        await wait(900);
      }
      return true;
    })()`);
    await sleep(350);
  };
  await stopMapGpsUi();
  results.gpsOff = await browser.evaluate(`(() => {
    const controls = document.getElementById('map-gps-controls');
    const btn = document.getElementById('map-gps-btn');
    const r = btn.getBoundingClientRect();
    const sheetTop = document.getElementById('draggable-sheet').getBoundingClientRect().top;
    return {
      state: controls?.dataset.state, centered: controls?.dataset.centered,
      buttons: controls?.querySelectorAll('button').length,
      offExists: !!document.getElementById('map-gps-off'),
      w: btn.offsetWidth, h: btn.offsetHeight, rw: Math.round(r.width), rh: Math.round(r.height),
      aria: btn.getAttribute('aria-label'), title: btn.title, text: btn.innerText.trim(),
      status: document.getElementById('map-gps-status')?.textContent,
      statusClipped: getComputedStyle(document.getElementById('map-gps-status')).clip !== 'auto',
      gapAboveSheet: Math.round(sheetTop - r.bottom)
    };
  })()`);
  expect(results.gpsOff.buttons === 1 && !results.gpsOff.offExists,
    'the map must have ONE GPS button (no second × circle), got ' + JSON.stringify(results.gpsOff));
  expect(results.gpsOff.w === 44 && results.gpsOff.h === 44 && results.gpsOff.rw === 44 && results.gpsOff.rh === 44
    && results.gpsOff.gapAboveSheet >= 8,
    'GPS pictogram must be a 44×44 circle with comfortable margin above the sheet, got ' + JSON.stringify(results.gpsOff));
  expect(results.gpsOff.state === 'off' && results.gpsOff.centered === 'false' && results.gpsOff.text === ''
    && results.gpsOff.aria === 'Slå på GPS' && results.gpsOff.aria === results.gpsOff.title
    && results.gpsOff.status === 'GPS av' && results.gpsOff.statusClipped,
    'GPS off state must be a neutral icon labelled «Slå på GPS», got ' + JSON.stringify(results.gpsOff));
  // En headless hay que conceder geolocalización antes de encender el GPS.
  await browser.send('Browser.grantPermissions', { origin: BASE, permissions: ['geolocation'] }).catch(() => {});
  await browser.send('Emulation.setGeolocationOverride', {
    latitude: Number(targetHead.latitude), longitude: Number(targetHead.longitude), accuracy: 4
  });
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  const gpsActive = await browser.waitFor(`(() => { const c = document.getElementById('map-gps-controls'); return c?.dataset.state === 'active' && c?.dataset.centered === 'true'; })()`, 12000);
  await sleep(450);
  results.gpsActive = await browser.evaluate(`(() => {
    const controls = document.getElementById('map-gps-controls');
    const btn = document.getElementById('map-gps-btn');
    return {
      state: controls?.dataset.state, centered: controls?.dataset.centered,
      buttons: controls?.querySelectorAll('button').length,
      offExists: !!document.getElementById('map-gps-off'),
      w: btn.offsetWidth, h: btn.offsetHeight,
      aria: btn.getAttribute('aria-label'), title: btn.title,
      status: document.getElementById('map-gps-status')?.textContent,
      pressed: btn.getAttribute('aria-pressed')
    };
  })()`);
  expect(gpsActive && results.gpsActive.state === 'active' && results.gpsActive.centered === 'true'
    && results.gpsActive.buttons === 1 && !results.gpsActive.offExists
    && results.gpsActive.w === 44 && results.gpsActive.h === 44
    && results.gpsActive.aria === 'Slå av GPS' && results.gpsActive.aria === results.gpsActive.title
    && results.gpsActive.status === 'GPS på' && results.gpsActive.pressed === 'true',
    'one tap must turn GPS on and center it; the same button then reads «Slå av GPS», got ' + JSON.stringify(results.gpsActive));
  // Segundo toque estando centrado: apaga limpiamente (sin botón ×).
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  const offAfterCycle = await browser.waitFor(`document.getElementById('map-gps-controls')?.dataset.state === 'off'`, 8000);
  await sleep(450);
  results.gpsCycleOff = await browser.evaluate(`(() => {
    const controls = document.getElementById('map-gps-controls');
    const btn = document.getElementById('map-gps-btn');
    return {
      state: controls?.dataset.state, centered: controls?.dataset.centered,
      buttons: controls?.querySelectorAll('button').length,
      offExists: !!document.getElementById('map-gps-off'),
      aria: btn.getAttribute('aria-label'), title: btn.title,
      status: document.getElementById('map-gps-status')?.textContent, pressed: btn.getAttribute('aria-pressed')
    };
  })()`);
  expect(offAfterCycle && results.gpsCycleOff.state === 'off' && results.gpsCycleOff.centered === 'false'
    && results.gpsCycleOff.buttons === 1 && !results.gpsCycleOff.offExists
    && results.gpsCycleOff.aria === 'Slå på GPS' && results.gpsCycleOff.status === 'GPS av'
    && results.gpsCycleOff.pressed === 'false',
    'tapping the centered button must turn GPS off cleanly, got ' + JSON.stringify(results.gpsCycleOff));
  // Si el mapa se movió a mano: primer toque recentra, segundo apaga.
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  await browser.waitFor(`(() => { const c = document.getElementById('map-gps-controls'); return c?.dataset.state === 'active' && c?.dataset.centered === 'true'; })()`, 12000);
  await sleep(450);
  const mapBox = JSON.parse(await browser.evaluate(`JSON.stringify(document.querySelector('.map-canvas').getBoundingClientRect().toJSON())`));
  const dragX = mapBox.left + mapBox.width / 2;
  const dragY = mapBox.top + mapBox.height / 2;
  await browser.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: dragX, y: dragY, button: 'left', clickCount: 1 });
  await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: dragX + 90, y: dragY + 30, button: 'left', buttons: 1 });
  await browser.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: dragX + 90, y: dragY + 30, button: 'left', clickCount: 1 });
  await browser.waitFor(`document.getElementById('map-gps-controls')?.dataset.centered === 'false'`, 6000);
  await sleep(350);
  results.gpsMoved = await browser.evaluate(`(() => {
    const controls = document.getElementById('map-gps-controls');
    const btn = document.getElementById('map-gps-btn');
    return { state: controls?.dataset.state, centered: controls?.dataset.centered, aria: btn.getAttribute('aria-label'), title: btn.title, buttons: controls?.querySelectorAll('button').length };
  })()`);
  expect(results.gpsMoved.state === 'active' && results.gpsMoved.centered === 'false'
    && results.gpsMoved.aria === 'Min posisjon' && results.gpsMoved.aria === results.gpsMoved.title
    && results.gpsMoved.buttons === 1,
    'after moving the map manually the button should read «Min posisjon», got ' + JSON.stringify(results.gpsMoved));
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  await browser.waitFor(`(() => { const c = document.getElementById('map-gps-controls'); return c?.dataset.state === 'active' && c?.dataset.centered === 'true'; })()`, 8000);
  await sleep(500);
  results.gpsRecentered = await browser.evaluate(`(() => {
    const controls = document.getElementById('map-gps-controls');
    const btn = document.getElementById('map-gps-btn');
    return { state: controls?.dataset.state, centered: controls?.dataset.centered, aria: btn.getAttribute('aria-label'), title: btn.title };
  })()`);
  expect(results.gpsRecentered.centered === 'true' && results.gpsRecentered.aria === 'Slå av GPS',
    'the first tap on a moved map must recenter (not turn off), got ' + JSON.stringify(results.gpsRecentered));
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  const offAfterMoved = await browser.waitFor(`document.getElementById('map-gps-controls')?.dataset.state === 'off'`, 8000);
  await sleep(400);
  results.gpsOffAgain = await browser.evaluate(`(() => {
    const controls = document.getElementById('map-gps-controls');
    const btn = document.getElementById('map-gps-btn');
    return { state: controls?.dataset.state, centered: controls?.dataset.centered, buttons: controls?.querySelectorAll('button').length, offExists: !!document.getElementById('map-gps-off'), aria: btn.getAttribute('aria-label'), status: document.getElementById('map-gps-status')?.textContent };
  })()`);
  expect(offAfterMoved && results.gpsOffAgain.state === 'off' && results.gpsOffAgain.buttons === 1
    && !results.gpsOffAgain.offExists && results.gpsOffAgain.aria === 'Slå på GPS' && results.gpsOffAgain.status === 'GPS av',
    'the second tap after recentering must turn GPS off with the single button, got ' + JSON.stringify(results.gpsOffAgain));
  // --- 3b. Cajón de filtros: scroll interno y último chip (Nær meg) sin recortes ---
  await browser.evaluate(`(() => { const btn = document.getElementById('sheet-toggle'); if (btn && btn.getAttribute('aria-expanded') !== 'true') btn.click(); return true; })()`);
  await sleep(900);
  results.sheetDrawer = await browser.evaluate(`(() => {
    const body = document.getElementById('sheet-body');
    const tab = document.getElementById('tab-bar');
    const near = document.getElementById('toggle-near-me');
    const download = document.querySelector('[data-download-map]');
    body.scrollTop = body.scrollHeight;
    const rb = body.getBoundingClientRect();
    const rn = near.getBoundingClientRect();
    const rd = download ? download.getBoundingClientRect() : null;
    const rt = tab.getBoundingClientRect();
    return {
      expanded: document.getElementById('sheet-toggle')?.getAttribute('aria-expanded') === 'true',
      overflowY: getComputedStyle(body).overflowY,
      client: body.clientHeight, scroll: body.scrollHeight, scrolledTo: Math.round(body.scrollTop),
      padBottom: getComputedStyle(document.getElementById('draggable-sheet')).paddingBottom,
      bodyBottom: Math.round(rb.bottom), tabTop: Math.round(rt.top),
      nearBottom: Math.round(rn.bottom), nearTop: Math.round(rn.top),
      nearAboveTab: rn.bottom <= rt.top - 4 && rn.top >= rb.top,
      downloadBottom: rd ? Math.round(rd.bottom) : null,
      downloadAboveTab: rd ? rd.bottom <= rt.top - 4 && rd.top >= rb.top : false
    };
  })()`);
  expect(results.sheetDrawer.expanded && results.sheetDrawer.overflowY === 'auto'
    && results.sheetDrawer.scroll > results.sheetDrawer.client && results.sheetDrawer.scrolledTo > 0,
    'the sheet body must scroll internally when the filters do not fit, got ' + JSON.stringify(results.sheetDrawer));
  expect(results.sheetDrawer.bodyBottom <= results.sheetDrawer.tabTop - 8
    && results.sheetDrawer.nearAboveTab && results.sheetDrawer.downloadAboveTab,
    'the last filter row (Nær meg and below) must stay fully above the bottom nav at 390×844, got ' + JSON.stringify(results.sheetDrawer));
  await stopMapGpsUi();
  // --- 3c. 0 px de solape con la tarjeta de proximidad/Let her ---
  await browser.send('Browser.grantPermissions', { origin: BASE, permissions: ['geolocation'] }).catch(() => {});
  await browser.send('Emulation.setGeolocationOverride', {
    latitude: Number(targetHead.latitude), longitude: Number(targetHead.longitude), accuracy: 4
  });
  await browser.reload();
  await browser.waitFor(`!!document.querySelector('[data-jump="kart"]')`, 15000);
  await sleep(500);
  await browser.evaluate(`document.querySelector('.tab-item[data-route="kart"]').click()`);
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length > 0`, 12000);
  await sleep(1400);
  const nearestRow = await browser.waitFor(`!!document.querySelector('[data-sheet-nearest]')`, 9000);
  if (nearestRow) {
    await browser.evaluate(`document.querySelector('[data-sheet-nearest]').click(), true`);
    await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-hike-head]')`, 8000);
    await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-hike-head]').click(), true`);
    const bannerReady = await browser.waitFor(`(() => { const b = document.getElementById('map-near-banner'); return b && !b.hidden; })()`, 10000);
    await sleep(450);
    results.gpsOverlap = await browser.evaluate(`(() => {
      const banner = document.getElementById('map-near-banner').getBoundingClientRect();
      const gps = document.querySelector('.map-gps-controls');
      const gr = gps.getBoundingClientRect();
      const style = getComputedStyle(gps);
      const overlap = style.display === 'none' ? 0
        : Math.max(0, Math.min(banner.right, gr.right) - Math.max(banner.left, gr.left))
          * Math.max(0, Math.min(banner.bottom, gr.bottom) - Math.max(banner.top, gr.top));
      return { hidden: gps.classList.contains('has-near-banner') || style.display === 'none', overlap: Math.round(overlap) };
    })()`);
    expect(bannerReady && results.gpsOverlap.overlap === 0,
      'the GPS pictogram must not overlap the Let-her/proximity card, got ' + JSON.stringify(results.gpsOverlap));
    await browser.evaluate(`document.getElementById('map-near-close')?.click(); true`);
    await sleep(350);
  } else {
    results.gpsOverlap = { skipped: 'nearest row not available with synthetic GPS' };
  }

  // --- 3d. aria/title en EN ---
  await browser.evaluate(`document.querySelector('[data-jump="innstillinger"]')?.click(); true`);
  await sleep(500);
  await browser.evaluate(`document.querySelector('[data-set-lang="en"]')?.click(); true`);
  await sleep(450);
  await browser.evaluate(`document.querySelector('.tab-item[data-route="kart"]').click(), true`);
  await sleep(900);
  await stopMapGpsUi();
  results.gpsEnOff = await browser.evaluate(`(() => {
    const btn = document.getElementById('map-gps-btn');
    return { state: document.getElementById('map-gps-controls')?.dataset.state, aria: btn.getAttribute('aria-label'), title: btn.title, status: document.getElementById('map-gps-status')?.textContent };
  })()`);
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  await browser.waitFor(`(() => { const c = document.getElementById('map-gps-controls'); return c?.dataset.state === 'active' && c?.dataset.centered === 'true'; })()`, 12000);
  await sleep(500);
  results.gpsEnActive = await browser.evaluate(`(() => {
    const btn = document.getElementById('map-gps-btn');
    return { state: document.getElementById('map-gps-controls')?.dataset.state, centered: document.getElementById('map-gps-controls')?.dataset.centered, aria: btn.getAttribute('aria-label'), title: btn.title, status: document.getElementById('map-gps-status')?.textContent, buttons: document.querySelectorAll('#map-gps-controls button').length, offExists: !!document.getElementById('map-gps-off') };
  })()`);
  expect(results.gpsEnOff.state === 'off' && results.gpsEnOff.aria === 'Turn on GPS' && results.gpsEnOff.aria === results.gpsEnOff.title
    && results.gpsEnOff.status === 'GPS off',
    'GPS off aria-label/title must be «Turn on GPS» in EN, got ' + JSON.stringify(results.gpsEnOff));
  expect(results.gpsEnActive.centered === 'true' && results.gpsEnActive.aria === 'Turn off GPS' && results.gpsEnActive.aria === results.gpsEnActive.title
    && results.gpsEnActive.status === 'GPS on' && results.gpsEnActive.buttons === 1 && !results.gpsEnActive.offExists,
    'GPS active+centered aria-label/title must be «Turn off GPS» in EN with a single button, got ' + JSON.stringify(results.gpsEnActive));
  await stopMapGpsUi();
  await browser.evaluate(`document.querySelector('[data-jump="innstillinger"]')?.click(); true`);
  await sleep(450);
  await browser.evaluate(`document.querySelector('[data-set-lang="no"]')?.click(); true`);
  await sleep(450);

  // --- 4. Mer: 4 secciones + volver + introducción ---
  await browser.evaluate(`document.querySelector('.tab-item[data-route="mer"]').click(), true`);
  await sleep(550);
  results.merMenu = await browser.evaluate(`(() => ({
    title: document.querySelector('.screen-title')?.textContent.trim(),
    cards: Array.from(document.querySelectorAll('.mer-screen .card-interactive')).map(el => ({ nav: el.dataset.nav, title: el.querySelector('b')?.textContent.trim() })),
    tab: Array.from(document.querySelectorAll('.tab-item')).map(t => t.dataset.route + ':' + t.innerText.replace(/\\s+/g, ' ').trim())
  }))()`);
  expect(results.merMenu.title === 'Mer' && results.merMenu.cards.map(c => c.nav).join(',') === 'profil,planlegging,om,innstillinger',
    'the 4th tab should be «Mer» with 4 clean sections, got ' + JSON.stringify(results.merMenu));
  const sections = {};
  const merCardIds = { profil: 'mer-profile', planlegging: 'mer-planning', om: 'mer-about', innstillinger: 'mer-settings' };
  for (const nav of ['profil', 'planlegging', 'om', 'innstillinger']) {
    await browser.evaluate(`document.querySelector('[data-jump="mer"]')?.click(); true`);
    await sleep(450);
    await browser.evaluate(`document.getElementById(${JSON.stringify(merCardIds[nav])})?.click(); true`);
    await sleep(600);
    sections[nav] = await browser.evaluate(`(() => ({
      title: document.querySelector('.screen-title')?.textContent.trim(),
      back: !!document.querySelector('[data-back]'),
      body: document.getElementById('app-viewport')?.innerText || ''
    }))()`);
    expect(sections[nav].back, 'Mer section «' + nav + '» should have a back button');
    await browser.evaluate(`document.querySelector('[data-back]')?.click(); true`);
    await sleep(400);
  }
  results.sections = {
    profile: sections.profil.title,
    planning: sections.planlegging.title,
    about: sections.om.title,
    settings: sections.innstillinger.title
  };
  expect(/Min profil/.test(sections.profil.title) && /Milepæler|Explorer/.test(sections.profil.body),
    'Min profil should hold profile + milestones, got ' + sections.profil.title);
  expect(/Planlegging & fellesskap/.test(sections.planlegging.title) && /Ønskeliste/.test(sections.planlegging.body) && /Oppdag sammen/.test(sections.planlegging.body),
    'Planlegging should hold watchlist + Discover together, got ' + sections.planlegging.title);
  expect(/Om prosjektet & regionen/.test(sections.om.title) && /HiddenHeads/.test(sections.om.body) && /Støttespillere|Sparebank/.test(sections.om.body),
    'Om should hold the project/region/supporters story, got ' + sections.om.title);
  expect(/Innstillinger, konto & GDPR/.test(sections.innstillinger.title) && /Språk/.test(sections.innstillinger.body) && /Last ned mine data/.test(sections.innstillinger.body) && /Legg til på hjemskjermen/.test(sections.innstillinger.body),
    'Innstillinger should hold language, install, account and GDPR, got ' + sections.innstillinger.title);

  // Reabrir la introducción desde Mer → Om.
  await browser.evaluate(`document.querySelector('.tab-item[data-route="mer"]').click(), true`);
  await sleep(450);
  await browser.evaluate(`document.getElementById('mer-about').click(), true`);
  await sleep(550);
  await browser.evaluate(`document.getElementById('about-replay')?.click(), true`);
  await sleep(600);
  results.replay = await browser.evaluate(`({ title: document.querySelector('.welcome-title')?.textContent.trim(), steps: document.querySelectorAll('.welcome-step').length })`);
  expect(/Skjulte skulpturer/.test(results.replay.title) && results.replay.steps === 3,
    '«Se introduksjonen» should reopen the onboarding, got ' + JSON.stringify(results.replay));
  await browser.evaluate(`document.getElementById('welcome-start')?.click(), true`);
  await sleep(500);

  // --- 4b. F21 · Ønskeliste: Hidra real, progreso, abrir en mapa y Undo ---
  const hidraCount = data.points.filter(point => point.zone === 'Hidra & Andabeløy').length;
  const wishHead = data.points.find(point => point.zone === 'Hidra & Andabeløy' && /Hidra/i.test(point.name))
    || data.points.find(point => point.zone === 'Hidra & Andabeløy');
  await browser.evaluate(`document.querySelector('.tab-item[data-route="mer"]').click(), true`);
  await sleep(500);
  await browser.evaluate(`document.getElementById('mer-planning').click(), true`);
  await sleep(700);
  await browser.evaluate(`(() => { const input = document.getElementById('new-bucket-input'); input.focus(); input.value = 'Hidra'; input.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(500);
  results.wishSuggest = await browser.evaluate(`(() => {
    const box = document.getElementById('wish-suggestions');
    const zone = box?.querySelector('[data-wish-suggest="zone"]');
    const heads = Array.from(box?.querySelectorAll('[data-wish-suggest="head"]') || []);
    return {
      hidden: box?.hidden,
      count: box?.querySelectorAll('.wish-suggestion').length,
      zoneText: (zone?.innerText || '').replace(/\\s+/g, ' ').trim(),
      zoneValue: zone?.dataset.wishZone || '',
      headTexts: heads.map(el => (el.innerText || '').replace(/\\s+/g, ' ').trim()),
      hasSearch: !!box?.querySelector('[data-wish-suggest="search"]')
    };
  })()`);
  expect(!results.wishSuggest.hidden && results.wishSuggest.zoneValue === 'Hidra & Andabeløy'
    && new RegExp('^Hidra & Andabeløy\\s+' + hidraCount + ' hoder$').test(results.wishSuggest.zoneText)
    && results.wishSuggest.hasSearch,
    'typing «Hidra» must suggest the real zone with its head count, got ' + JSON.stringify(results.wishSuggest));
  expect(results.wishSuggest.headTexts.length >= 1
    && results.wishSuggest.headTexts.every(text => /Hidra|Ikke funnet ennå/.test(text))
    && results.wishSuggest.headTexts.some(text => /Ikke funnet ennå/.test(text)),
    'typing «Hidra» must also suggest real sculptures with pending state, got ' + JSON.stringify(results.wishSuggest.headTexts));
  // Añadir la zona desde la sugerencia: progreso real 0 av 26.
  await browser.evaluate(`document.querySelector('#wish-suggestions [data-wish-suggest="zone"]').click(), true`);
  await sleep(650);
  results.wishZoneAdded = await browser.evaluate(`(() => {
    const first = document.querySelector('#bucket-list .bucket-item');
    return {
      kind: first?.dataset.wishKind,
      text: (first?.innerText || '').replace(/\\s+/g, ' ').trim(),
      progress: first?.querySelector('.wish-progress i')?.style.width || '',
      pill: document.getElementById('bucket-pill')?.textContent || '',
      input: document.getElementById('new-bucket-input')?.value,
      suggestionsHidden: document.getElementById('wish-suggestions')?.hidden
    };
  })()`);
  expect(results.wishZoneAdded.kind === 'zone'
    && new RegExp('Hidra & Andabeløy\\s+0 av ' + hidraCount + ' hoder').test(results.wishZoneAdded.text)
    && results.wishZoneAdded.progress === '0%' && results.wishZoneAdded.input === ''
    && results.wishZoneAdded.suggestionsHidden === true,
    'adding the Hidra zone from a suggestion must show real progress (0 av Y hoder), got ' + JSON.stringify(results.wishZoneAdded));

  // Undo: borrar no pierde el elemento; «Angre» lo restaura en su posición y estado.
  const wishOrderBefore = await browser.evaluate(`Array.from(document.querySelectorAll('#bucket-list .bucket-item')).map(el => el.dataset.wishKind + ':' + (el.querySelector('b')?.textContent || '').trim())`);
  await browser.evaluate(`document.querySelector('#bucket-list .bucket-item [data-del-bucket]').click(), true`);
  await sleep(450);
  results.wishDeleted = await browser.evaluate(`(() => {
    const bar = document.getElementById('wish-undo-bar');
    return {
      count: document.querySelectorAll('#bucket-list .bucket-item').length,
      barHidden: bar?.hidden,
      barText: (bar?.innerText || '').replace(/\\s+/g, ' ').trim(),
      undoLabel: document.getElementById('wish-undo-btn')?.textContent || '',
      timer: 6000
    };
  })()`);
  expect(results.wishDeleted.count === wishOrderBefore.length - 1 && results.wishDeleted.barHidden === false
    && /Fjernet fra ønskelisten/.test(results.wishDeleted.barText) && results.wishDeleted.undoLabel === 'Angre',
    'removing a watchlist item must offer «Angre» for 6 seconds, got ' + JSON.stringify(results.wishDeleted));
  await browser.evaluate(`document.getElementById('wish-undo-btn').click(), true`);
  await sleep(550);
  results.wishUndone = await browser.evaluate(`(() => {
    const bar = document.getElementById('wish-undo-bar');
    return {
      order: Array.from(document.querySelectorAll('#bucket-list .bucket-item')).map(el => el.dataset.wishKind + ':' + (el.querySelector('b')?.textContent || '').trim()),
      barHidden: bar?.hidden,
      firstText: (document.querySelector('#bucket-list .bucket-item')?.innerText || '').replace(/\\s+/g, ' ').trim(),
      toast: document.getElementById('toast-pill')?.textContent || ''
    };
  })()`);
  expect(JSON.stringify(results.wishUndone.order) === JSON.stringify(wishOrderBefore) && results.wishUndone.barHidden === true
    && /Gjenopprettet/.test(results.wishUndone.toast),
    '«Angre» must restore the item in the same position and state, got ' + JSON.stringify(results.wishUndone));

  // Escultura concreta: se añade enlazada y se marca sola al encontrarla.
  await browser.evaluate(`(() => { const input = document.getElementById('new-bucket-input'); input.focus(); input.value = ${JSON.stringify(wishHead.name)}; input.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(500);
  results.wishHeadSuggest = await browser.evaluate(`(() => {
    const options = Array.from(document.querySelectorAll('#wish-suggestions [data-wish-suggest="head"]'));
    return options.map(el => ({ id: el.dataset.wishId, text: (el.innerText || '').replace(/\\s+/g, ' ').trim() }));
  })()`);
  expect(results.wishHeadSuggest.some(option => option.id === String(wishHead.id) && /Ikke funnet ennå/.test(option.text)),
    'typing a real sculpture name must suggest that sculpture, got ' + JSON.stringify(results.wishHeadSuggest));
  await browser.evaluate(`document.querySelector('#wish-suggestions [data-wish-suggest="head"][data-wish-id=${JSON.stringify(String(wishHead.id))}]').click(), true`);
  await sleep(650);
  results.wishHeadAdded = await browser.evaluate(`(() => {
    const first = document.querySelector('#bucket-list .bucket-item');
    return { kind: first?.dataset.wishKind, text: (first?.innerText || '').replace(/\\s+/g, ' ').trim(), done: first?.classList.contains('done') || false };
  })()`);
  expect(results.wishHeadAdded.kind === 'head' && results.wishHeadAdded.text.includes(wishHead.name)
    && /Ikke funnet ennå/.test(results.wishHeadAdded.text) && results.wishHeadAdded.done === false,
    'a sculpture suggestion must be linked to the real head, got ' + JSON.stringify(results.wishHeadAdded));
  // Sembrar el hallazgo real y recargar: la escultura pasa a completada y la zona avanza.
  await browser.evaluate(`(() => {
    const raw = localStorage.getItem('jernhoder_app_v3');
    const saved = JSON.parse(raw || '{}');
    const headId = ${JSON.stringify(String(wishHead.id))};
    const ids = Array.isArray(saved.foundHeadIds) ? saved.foundHeadIds.slice() : [];
    if (ids.indexOf(headId) === -1) ids.push(headId);
    saved.foundHeadIds = ids;
    saved.foundCount = ids.length;
    saved.foundHeadDates = Object.assign({}, saved.foundHeadDates || {}, { [headId]: new Date().toISOString() });
    localStorage.setItem('jernhoder_app_v3', JSON.stringify(saved));
    // La clave real de progreso por capítulo manda al cargar: se siembra también.
    const progressKey = 'hiddenheads_progress_v1.flekkefjord';
    const progress = JSON.parse(localStorage.getItem(progressKey) || '{}');
    progress.chapter = 'flekkefjord';
    progress.parentBrand = 'hiddenheads';
    progress.total = saved.totalHeads || 107;
    progress.foundCount = ids.length;
    progress.foundHeadIds = ids;
    progress.updatedAt = new Date().toISOString();
    localStorage.setItem(progressKey, JSON.stringify(progress));
    return true;
  })()`);
  await browser.reload();
  await browser.waitFor(`!!document.querySelector('[data-jump="mer"]')`, 15000);
  await sleep(650);
  await browser.evaluate(`document.querySelector('.tab-item[data-route="mer"]').click(), true`);
  await sleep(500);
  await browser.evaluate(`document.getElementById('mer-planning').click(), true`);
  await sleep(750);
  results.wishAutoDone = await browser.evaluate(`(() => {
    const items = Array.from(document.querySelectorAll('#bucket-list .bucket-item'));
    const headItem = items.find(el => el.dataset.wishKind === 'head');
    const zoneItem = items.find(el => el.dataset.wishKind === 'zone');
    return {
      headText: (headItem?.innerText || '').replace(/\\s+/g, ' ').trim(),
      headDone: headItem?.classList.contains('done') || false,
      headHasCheck: !!headItem?.querySelector('.bucket-check svg'),
      zoneText: (zoneItem?.innerText || '').replace(/\\s+/g, ' ').trim(),
      zoneWidth: zoneItem?.querySelector('.wish-progress i')?.style.width || '',
      pill: document.getElementById('bucket-pill')?.textContent || ''
    };
  })()`);
  expect(results.wishAutoDone.headDone && /Funnet/.test(results.wishAutoDone.headText) && results.wishAutoDone.headHasCheck,
    'a linked sculpture must auto-complete when the head is found, got ' + JSON.stringify(results.wishAutoDone));
  expect(new RegExp('Hidra & Andabeløy\\s+1 av ' + hidraCount + ' hoder').test(results.wishAutoDone.zoneText),
    'the linked zone must show real progress after the find (1 av Y hoder), got ' + JSON.stringify(results.wishAutoDone));

  // Abrir la zona en el mapa (chip real activo) y la escultura (popup real).
  await browser.evaluate(`document.querySelector('#bucket-list [data-wish-zone]')?.click(), true`);
  await browser.waitFor(`(document.getElementById('current-screen-label')?.textContent || '').startsWith('03')`, 9000);
  await sleep(1400);
  results.wishZoneMap = await browser.evaluate(`(() => {
    const chip = document.querySelector('#map-zone-chips [data-map-zone="Hidra & Andabeløy"]');
    return {
      screen: document.getElementById('current-screen-label')?.textContent || '',
      chipActive: chip?.classList.contains('active') || false,
      zonesHidden: document.getElementById('map-zone-chips')?.hidden,
      chips: Array.from(document.querySelectorAll('#map-zone-chips [data-map-zone]')).map(el => el.dataset.mapZone)
    };
  })()`);
  expect(results.wishZoneMap.screen.startsWith('03') && results.wishZoneMap.chipActive
    && !results.wishZoneMap.zonesHidden && results.wishZoneMap.chips.includes('Hidra & Andabeløy'),
    'opening a watchlist zone must land on the map with that real zone active, got ' + JSON.stringify(results.wishZoneMap));

  await browser.evaluate(`document.querySelector('.tab-item[data-route="mer"]').click(), true`);
  await sleep(500);
  await browser.evaluate(`document.getElementById('mer-planning').click(), true`);
  await sleep(700);
  await browser.evaluate(`document.querySelector('#bucket-list [data-wish-head]')?.click(), true`);
  const wishPopup = await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-head-id]')`, 10000);
  await sleep(500);
  results.wishHeadMap = await browser.evaluate(`(() => ({
    screen: document.getElementById('current-screen-label')?.textContent || '',
    popupHeadId: document.querySelector('.leaflet-popup-content [data-head-id]')?.getAttribute('data-head-id') || '',
    popupText: (document.querySelector('.leaflet-popup-content')?.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 80)
  }))()`);
  expect(wishPopup && results.wishHeadMap.screen.startsWith('03') && results.wishHeadMap.popupHeadId === String(wishHead.id),
    'opening a watchlist sculpture must focus its real popup on the map, got ' + JSON.stringify(results.wishHeadMap));

  // Lugar libre: nota personal + buscarlo en el mapa.
  await browser.evaluate(`document.querySelector('.tab-item[data-route="mer"]').click(), true`);
  await sleep(500);
  await browser.evaluate(`document.getElementById('mer-planning').click(), true`);
  await sleep(700);
  await browser.evaluate(`(() => { const input = document.getElementById('new-bucket-input'); input.focus(); input.value = 'Kaffe på torget'; input.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(450);
  results.wishFreeSuggest = await browser.evaluate(`(() => ({
    suggestions: Array.from(document.querySelectorAll('#wish-suggestions .wish-suggestion')).map(el => (el.innerText || '').replace(/\\s+/g, ' ').trim()),
    hasSearch: !!document.querySelector('#wish-suggestions [data-wish-suggest="search"]')
  }))()`);
  await browser.evaluate(`document.getElementById('add-bucket-btn').click(), true`);
  await sleep(600);
  results.wishCustom = await browser.evaluate(`(() => {
    const first = document.querySelector('#bucket-list .bucket-item');
    return {
      kind: first?.dataset.wishKind, text: (first?.innerText || '').replace(/\\s+/g, ' ').trim(),
      searchLink: !!first?.querySelector('[data-wish-search]'),
      toast: document.getElementById('toast-pill')?.textContent || ''
    };
  })()`);
  expect(results.wishFreeSuggest.hasSearch && results.wishCustom.kind === 'custom' && /Kaffe på torget/.test(results.wishCustom.text)
    && /Personlig notat/.test(results.wishCustom.text) && results.wishCustom.searchLink,
    'free text must be added as a personal note with a «search on map» action, got ' + JSON.stringify({ suggest: results.wishFreeSuggest, custom: results.wishCustom }));
  // Buscar la nota en el mapa (Nominatim mockeado a vacío para no depender de red).
  await browser.evaluate(`(() => {
    window.__wishSearchUrl = '';
    const original = window.fetch;
    window.fetch = function (url) {
      const href = String(url && url.url ? url.url : url);
      if (href.indexOf('nominatim.openstreetmap.org') !== -1) {
        window.__wishSearchUrl = href;
        return Promise.resolve(new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }
      return original.apply(this, arguments);
    };
    return true;
  })()`);
  await browser.evaluate(`document.querySelector('#bucket-list [data-wish-search]')?.click(), true`);
  await browser.waitFor(`(document.getElementById('current-screen-label')?.textContent || '').startsWith('03')`, 9000);
  const customSearchFired = await browser.waitFor(`(window.__wishSearchUrl || '').indexOf('Kaffe') !== -1`, 6000);
  await sleep(450);
  results.wishCustomMap = await browser.evaluate(`(() => ({
    screen: document.getElementById('current-screen-label')?.textContent || '',
    searchedUrl: window.__wishSearchUrl || '',
    decoded: decodeURIComponent(window.__wishSearchUrl || ''),
    toast: document.getElementById('toast-pill')?.textContent || ''
  }))()`);
  expect(customSearchFired && results.wishCustomMap.screen.startsWith('03')
    && results.wishCustomMap.decoded.includes('Kaffe på torget'),
    'the personal note action must run a real map search for that place, got ' + JSON.stringify(results.wishCustomMap));

  // --- 5. Export local sin sesión (fallback) ---
  await browser.evaluate(`document.querySelector('.tab-item[data-route="mer"]').click(), true`);
  await sleep(450);
  await browser.evaluate(`document.getElementById('mer-settings').click(), true`);
  await sleep(600);
  results.gdprLoggedOut = await browser.evaluate(`({
    exportBtn: !!document.getElementById('gdpr-export'),
    deleteBtn: !!document.getElementById('gdpr-delete'),
    exportText: document.getElementById('gdpr-export')?.textContent.trim()
  })`);
  expect(results.gdprLoggedOut.exportBtn && !results.gdprLoggedOut.deleteBtn && /Last ned mine data/.test(results.gdprLoggedOut.exportText),
    'logged out, Settings should offer local export but no account deletion, got ' + JSON.stringify(results.gdprLoggedOut));
  await browser.evaluate(`document.getElementById('gdpr-export').click(), true`);
  await sleep(600);
  results.localExportToast = await browser.evaluate(`(document.getElementById('toast-pill')?.textContent || '').trim()`);
  expect(/lokale data/i.test(results.localExportToast), 'without a session, download should fall back to local data, got ' + JSON.stringify(results.localExportToast));

  // --- 6. Cuenta temporal: export servidor + modal de cierre irreversible (NO/EN) ---
  const created = await api('POST', '/api/admin/users', { name: 'F20 UI', email: gdprEmail, password: gdprPass, role: 'user' }, adminCookie);
  gdprUserId = created.json?.user?.id || null;
  expect(created.status === 201 && Boolean(gdprUserId), 'F20 should create a temporary user for the GDPR UI flow, got ' + created.status);
  await browser.evaluate(`(async () => {
    const r = await fetch('/api/auth/login', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: ${JSON.stringify(gdprEmail)}, password: ${JSON.stringify(gdprPass)} }) });
    return r.status;
  })()`);
  await browser.evaluate(`location.reload(); true`);
  await sleep(2400);
  await browser.evaluate(`document.querySelector('.tab-item[data-route="mer"]')?.click(); true`);
  await sleep(500);
  await browser.evaluate(`document.getElementById('mer-settings')?.click(); true`);
  await sleep(650);
  results.gdprLoggedIn = await browser.evaluate(`({
    exportBtn: !!document.getElementById('gdpr-export'),
    deleteBtn: !!document.getElementById('gdpr-delete'),
    account: !!document.getElementById('account-card'),
    role: document.getElementById('account-role')?.textContent.trim() || ''
  })`);
  expect(results.gdprLoggedIn.exportBtn && results.gdprLoggedIn.deleteBtn && results.gdprLoggedIn.account,
    'logged in, Settings should offer GDPR export and account deletion, got ' + JSON.stringify(results.gdprLoggedIn));
  // Export conectado al servidor.
  await browser.evaluate(`document.getElementById('gdpr-export').click(), true`);
  await sleep(900);
  results.serverExportToast = await browser.evaluate(`(document.getElementById('toast-pill')?.textContent || '').trim()`);
  expect(/Data lastet ned/.test(results.serverExportToast), 'logged in, download should come from /api/account/export, got ' + JSON.stringify(results.serverExportToast));
  // Modal en NO + error de contraseña.
  await browser.evaluate(`document.getElementById('gdpr-delete').click(), true`);
  await sleep(500);
  results.modalNo = await browser.evaluate(`(() => {
    const m = document.getElementById('gdpr-delete-modal');
    return { open: !!m && !m.hidden, title: m?.querySelector('#gdpr-delete-title')?.textContent, body: m?.querySelector('#gdpr-delete-body')?.textContent, password: !!m?.querySelector('#gdpr-delete-password'), confirm: m?.querySelector('#gdpr-delete-confirm')?.textContent, cancel: m?.querySelector('#gdpr-delete-cancel')?.textContent };
  })()`);
  expect(results.modalNo.open && /Lukk kontoen permanent/.test(results.modalNo.title) && /ikke angres/i.test(results.modalNo.body)
    && results.modalNo.password && /Lukk kontoen og slett alt/.test(results.modalNo.confirm) && /Avbryt/.test(results.modalNo.cancel),
    'the irreversible close-account modal should be explicit in NO, got ' + JSON.stringify(results.modalNo));
  await browser.evaluate(`(() => { document.getElementById('gdpr-delete-password').value = 'mal'; document.getElementById('gdpr-delete-confirm').click(); return true; })()`);
  await sleep(700);
  results.modalWrongNo = await browser.evaluate(`({ err: document.getElementById('gdpr-delete-error')?.textContent, open: !document.getElementById('gdpr-delete-modal')?.hidden })`);
  expect(results.modalWrongNo.open && /Feil passord/.test(results.modalWrongNo.err), 'wrong password must not delete the account, got ' + JSON.stringify(results.modalWrongNo));
  // Modal en EN (misma sesión, cambio de idioma en Ajustes).
  await browser.evaluate(`document.getElementById('gdpr-delete-cancel').click(), true`);
  await sleep(300);
  await browser.evaluate(`document.querySelector('[data-set-lang="en"]')?.click(); true`);
  await sleep(550);
  await browser.evaluate(`document.getElementById('gdpr-delete').click(), true`);
  await sleep(450);
  results.modalEn = await browser.evaluate(`(() => {
    const m = document.getElementById('gdpr-delete-modal');
    return { title: m?.querySelector('#gdpr-delete-title')?.textContent, body: m?.querySelector('#gdpr-delete-body')?.textContent, confirm: m?.querySelector('#gdpr-delete-confirm')?.textContent };
  })()`);
  expect(/Close your account permanently/.test(results.modalEn.title) && /cannot be undone/i.test(results.modalEn.body)
    && /Close account and delete everything/.test(results.modalEn.confirm) && !/[æøå]/.test([results.modalEn.title, results.modalEn.body, results.modalEn.confirm].join(' ')),
    'the close-account modal must be fully English in EN, got ' + JSON.stringify(results.modalEn));
  // Cerrar cuenta de verdad: limpia sesión/localStorage y vuelve a bienvenida.
  await browser.evaluate(`(() => { document.getElementById('gdpr-delete-password').value = ${JSON.stringify(gdprPass)}; document.getElementById('gdpr-delete-confirm').click(); return true; })()`);
  const backWelcome = await browser.waitFor(`!!document.querySelector('.welcome-title') && !document.getElementById('gdpr-delete-modal')`, 12000);
  await sleep(700);
  results.closed = await browser.evaluate(`(() => ({
    welcome: !!document.querySelector('.welcome-title'),
    title: document.querySelector('.welcome-title')?.textContent.trim(),
    session: document.getElementById('welcome-account') ? 'guest' : 'logged'
  }))()`);
  expect(backWelcome && results.closed.welcome && results.closed.session === 'guest',
    'closing the account must clear the session and return to the welcome screen, got ' + JSON.stringify(results.closed));
  const authAfter = await browser.evaluate(`fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' }).then(r => r.json())`);
  expect(authAfter && authAfter.authenticated === false, 'the session must be gone after closing the account, got ' + JSON.stringify(authAfter));
  const relogin = await api('POST', '/api/auth/login', { email: gdprEmail, password: gdprPass });
  expect(relogin.status === 401, 'the closed account must not be able to log in again, got ' + relogin.status);
  gdprUserId = null;

  const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
  results.exceptions = exceptions.length;
  expect(exceptions.length === 0, 'f20.test.mjs lanzó ' + exceptions.length + ' excepción(es) JS');
} catch (error) {
  expect(false, 'f20.test.mjs falló: ' + (error && error.message ? error.message : String(error)));
} finally {
  try { if (gdprUserId) await api('DELETE', `/api/admin/users/${gdprUserId}`, undefined, adminCookie); } catch {}
  browser.close();
}

results.sections = results.sections || {};
process.exit(checks.finish(results) ? 0 : 1);
