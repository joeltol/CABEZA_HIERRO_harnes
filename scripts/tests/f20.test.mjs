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

  // --- 3. Pictograma GPS compacto ---
  await browser.evaluate(`(() => { const off = document.getElementById('map-gps-off'); if (off && !off.hidden) off.click(); return true; })()`);
  await sleep(500);
  results.gpsOff = await browser.evaluate(`(() => {
    const btn = document.getElementById('map-gps-btn');
    const r = btn.getBoundingClientRect();
    return {
      state: document.querySelector('.map-gps-controls')?.dataset.state,
      w: btn.offsetWidth, h: btn.offsetHeight, rw: Math.round(r.width), rh: Math.round(r.height),
      aria: btn.getAttribute('aria-label'), title: btn.title, text: btn.innerText.trim(),
      offHidden: document.getElementById('map-gps-off')?.hidden,
      status: document.getElementById('map-gps-status')?.textContent,
      statusClipped: getComputedStyle(document.getElementById('map-gps-status')).clip !== 'auto'
    };
  })()`);
  expect(results.gpsOff.w === 44 && results.gpsOff.h === 44 && results.gpsOff.rw === 44 && results.gpsOff.rh === 44,
    'GPS pictogram must be a 44×44 circle, got ' + JSON.stringify(results.gpsOff));
  expect(results.gpsOff.text === '' && /Slå på GPS/.test(results.gpsOff.aria)
    && results.gpsOff.aria === results.gpsOff.title && results.gpsOff.offHidden && results.gpsOff.status === 'GPS av',
    'GPS off state must be an icon with NO aria-label/title, not a long text button, got ' + JSON.stringify(results.gpsOff));
  // En headless hay que conceder geolocalización antes de encender el GPS.
  await browser.send('Browser.grantPermissions', { origin: BASE, permissions: ['geolocation'] }).catch(() => {});
  await browser.send('Emulation.setGeolocationOverride', {
    latitude: Number(targetHead.latitude), longitude: Number(targetHead.longitude), accuracy: 4
  });
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  const gpsActive = await browser.waitFor(`document.querySelector('.map-gps-controls')?.dataset.state === 'active'`, 12000);
  await sleep(450);
  results.gpsActive = await browser.evaluate(`(() => {
    const btn = document.getElementById('map-gps-btn');
    const off = document.getElementById('map-gps-off');
    return {
      state: document.querySelector('.map-gps-controls')?.dataset.state,
      aria: btn.getAttribute('aria-label'), title: btn.title,
      offHidden: off.hidden, offW: off.offsetWidth, offH: off.offsetHeight,
      status: document.getElementById('map-gps-status')?.textContent,
      pressed: btn.getAttribute('aria-pressed')
    };
  })()`);
  expect(gpsActive && results.gpsActive.state === 'active' && results.gpsActive.offHidden === false
    && results.gpsActive.offW === 32 && results.gpsActive.offH === 32
    && results.gpsActive.offW <= 44 && /Min posisjon/.test(results.gpsActive.aria) && results.gpsActive.status === 'GPS på'
    && results.gpsActive.pressed === 'true',
    'a tap on the pictogram should turn GPS on and reveal the 32×32 off button, got ' + JSON.stringify(results.gpsActive));
  // 0 px de solape con la tarjeta de proximidad/Let her.
  await browser.evaluate(`(() => { const off = document.getElementById('map-gps-off'); if (off && !off.hidden) off.click(); return true; })()`);
  await sleep(400);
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

  // --- 3b. aria/title en EN ---
  await browser.evaluate(`document.querySelector('[data-jump="innstillinger"]')?.click(); true`);
  await sleep(500);
  await browser.evaluate(`document.querySelector('[data-set-lang="en"]')?.click(); true`);
  await sleep(450);
  await browser.evaluate(`document.querySelector('.tab-item[data-route="kart"]').click(), true`);
  await sleep(700);
  results.gpsEn = await browser.evaluate(`(() => {
    const off = document.getElementById('map-gps-off'); if (off && !off.hidden) off.click();
    const btn = document.getElementById('map-gps-btn');
    return { aria: btn.getAttribute('aria-label'), title: btn.title };
  })()`);
  await sleep(350);
  results.gpsEn = await browser.evaluate(`(() => {
    const btn = document.getElementById('map-gps-btn');
    return { aria: btn.getAttribute('aria-label'), title: btn.title, off: document.getElementById('map-gps-off')?.getAttribute('title') || '' };
  })()`);
  expect(/Turn on GPS/.test(results.gpsEn.aria) && results.gpsEn.aria === results.gpsEn.title && /Turn off GPS/.test(results.gpsEn.off),
    'GPS pictogram aria-label/title must be English in EN, got ' + JSON.stringify(results.gpsEn));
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
