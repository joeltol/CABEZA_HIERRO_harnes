// F21 · Reestructuración UX (Opción B+) en 390×844:
// 4 pestañas (Utforsk/Kart/Samling/Profil), Utforsk 8 tarjetas + ♡ + Vis flere,
// Kart limpio (sin cajón, GPS único, ficha), Samling Funnet/Lagret con Undo,
// Profil en lista plana con GDPR intacto.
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
  if (body !== undefined) { opts.headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(body); }
  if (cookie) opts.headers.Cookie = cookie;
  const res = await fetch(BASE + path, opts);
  let json = null;
  try { json = await res.json(); } catch {}
  const setCookie = (res.headers.getSetCookie?.() || []).join('; ');
  return { status: res.status, json, cookie: (setCookie.match(/jernhoder_session=[^;]+/) || [''])[0] };
}
let apiUp = false;
try { const health = await api('GET', '/api/health'); apiUp = health.status === 200 && health.json?.ok === true; } catch {}
if (!apiUp) { console.log('f20.test.mjs: API local no disponible; suite omitida.'); process.exit(0); }

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..', '..');
const data = JSON.parse(readFileSync(join(repo, 'data', 'jernhoder-verified.json'), 'utf8'));
const previewData = JSON.parse(readFileSync(join(repo, 'data', 'hidden-heads-preview.json'), 'utf8'));
const previewPoints = previewData.points.filter(point => point.collection === 'hidden_head');
const allPoints = data.points.concat(previewPoints);
const totalTarget = data.totalTarget || 107;
const GPS_HEAD = data.points[23];
const haversine = (lat1, lng1, lat2, lng2) => {
  const R = 6371000;
  const rad = deg => (deg * Math.PI) / 180;
  const dLat = rad(lat2 - lat1); const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
const expectedNearest = allPoints
  .map(point => ({ id: String(point.id), name: point.name, meters: haversine(Number(GPS_HEAD.latitude), Number(GPS_HEAD.longitude), Number(point.latitude), Number(point.longitude)) }))
  .sort((a, b) => a.meters - b.meters)[0];

const checks = createChecks();
const { expect } = checks;
const results = {};
const runId = Date.now();
const adminLogin = await api('POST', '/api/auth/login', { email: 'admin@jernhoder.local', password: 'jernhoder-admin' });
const adminCookie = adminLogin.cookie;
const gdprEmail = `f21-ui-${runId}@example.com`;
const gdprPass = 'f21-ui-pass-123';
let gdprUserId = null;

const browser = await openBrowser({ url: BASE + '/app.html', port: 9955, lang: 'nb-NO' });
try {
  await browser.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await browser.reload();
  await browser.waitFor(`!!document.querySelector('.welcome-title')`, 12000);
  await sleep(500);

  // --- 1. Bienvenida + 4 pestañas exactas ---
  results.welcome = await browser.evaluate(`({ title: document.querySelector('.welcome-title')?.textContent.trim(), start: document.getElementById('welcome-start')?.textContent.trim() })`);
  await browser.evaluate(`document.getElementById('welcome-start').click(), true`);
  await browser.waitFor(`document.querySelectorAll('#head-grid [data-head]').length === 8`, 10000);
  await sleep(500);
  results.tabs = await browser.evaluate(`Array.from(document.querySelectorAll('.tab-item')).map(t => ({ route: t.dataset.route, label: t.innerText.replace(/\\s+/g, ' ').trim(), lines: t.querySelectorAll('svg line').length, circles: t.querySelectorAll('svg circle').length }))`);
  expect(results.tabs.length === 4 && results.tabs.map(t => t.route).join(',') === 'utforsk,kart,samling,profil'
    && results.tabs.map(t => t.label.replace(/\s*\d+$/, '')).join('|') === 'Utforsk|Kart|Samling|Mer'
    && results.tabs[3].lines === 3 && results.tabs[3].circles === 0,
    'the bottom bar must be exactly Utforsk, Kart, Samling, Mer (menu icon with 3 lines), got ' + JSON.stringify(results.tabs));

  // F21-b · Arranque limpio: nunca 0/0 sin explicación; × oculto con buscador vacío.
  results.cleanBoot = await browser.evaluate(`(() => {
    const cards = document.querySelectorAll('#head-grid [data-head]').length;
    const count = document.getElementById('explore-count')?.textContent || '';
    const clear = document.getElementById('clear-search');
    return { cards, count, clearHidden: clear?.hidden, clearDisplay: getComputedStyle(clear).display, emptyHidden: document.getElementById('head-empty')?.hidden };
  })()`);
  expect(results.cleanBoot.cards > 0 && results.cleanBoot.cards === 8 && !/0\s*\/\s*0/.test(results.cleanBoot.count)
    && results.cleanBoot.clearHidden === true && results.cleanBoot.clearDisplay === 'none' && results.cleanBoot.emptyHidden === true,
    'Utforsk must load real cards on a clean open (never 0/0) with the search × hidden, got ' + JSON.stringify(results.cleanBoot));
  // F21-b · Filtros heredados/ocultos en localStorage (Nær meg viejo, maxKm, zona/colección
  // inexistentes, texto en blanco): se limpian solos y Utforsk arranca con tarjetas.
  await browser.evaluate(`(() => {
    const saved = JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}');
    saved.nearMe = true; saved.maxKm = 5; saved.mapZone = 'Finnes ikke'; saved.mapCollection = 'no_such';
    saved.searchQuery = '   '; saved.statusFilter = 'Alle'; saved.accessFilter = 'Alle';
    localStorage.setItem('jernhoder_app_v3', JSON.stringify(saved));
    return true;
  })()`);
  await sleep(150);
  await browser.reload();
  await browser.waitFor(`document.querySelectorAll('#head-grid [data-head]').length > 0`, 12000);
  await sleep(750);
  results.staleFilters = await browser.evaluate(`(() => ({
    screen: document.getElementById('current-screen-label')?.textContent || '',
    cards: document.querySelectorAll('#head-grid [data-head]').length,
    count: document.getElementById('explore-count')?.textContent || '',
    input: document.getElementById('search-input')?.value,
    clearHidden: document.getElementById('clear-search')?.hidden,
    filterChip: document.getElementById('explore-filters-btn')?.innerText.trim() || '',
    emptyHidden: document.getElementById('head-empty')?.hidden
  }))()`);
  expect(results.staleFilters.cards === 8 && !/0\s*\/\s*0/.test(results.staleFilters.count)
    && results.staleFilters.input === '' && results.staleFilters.clearHidden === true
    && results.staleFilters.filterChip === 'Filtre' && results.staleFilters.emptyHidden === true,
    'stale hidden filters (nearMe/maxKm/invalid zone+collection) must self-heal on load, got ' + JSON.stringify(results.staleFilters));

  // --- 2. Samling: sub-pestañas Funnet/Lagret y estado vacío limpio ---
  await browser.evaluate(`document.querySelector('.tab-item[data-route="samling"]').click(), true`);
  await browser.waitFor(`!!document.querySelector('[data-ctab="Lagret"]')`, 8000);
  await sleep(500);
  results.samlingEmpty = await browser.evaluate(`(() => ({
    screen: document.getElementById('current-screen-label')?.textContent || '',
    tabs: Array.from(document.querySelectorAll('[data-ctab]')).map(b => b.innerText.trim()),
    progress: document.getElementById('samling-progress-text')?.textContent || '',
    milestones: /Milepæler/.test(document.body.innerText),
    foundEmpty: !!document.getElementById('found-empty')
  }))()`);
  expect(results.samlingEmpty.tabs.join('|') === 'Funnet|Lagret' && /^0 av 107 funnet$/.test(results.samlingEmpty.progress)
    && results.samlingEmpty.milestones && results.samlingEmpty.foundEmpty,
    'Samling·Funnet should show real progress, milestones and an honest empty state, got ' + JSON.stringify(results.samlingEmpty));
  await browser.evaluate(`document.querySelector('[data-ctab="Lagret"]').click(), true`);
  await browser.waitFor(`!!document.getElementById('saved-empty')`, 6000);
  await sleep(350);
  results.savedEmpty = await browser.evaluate(`({ empty: !!document.getElementById('saved-empty'), text: document.getElementById('saved-empty')?.innerText.replace(/\\s+/g, ' ').trim() || '', cta: !!document.querySelector('#saved-empty [data-nav="utforsk"]') })`);
  expect(results.savedEmpty.empty && /Ingen lagrede hoder ennå/.test(results.savedEmpty.text) && /♡/.test(results.savedEmpty.text) && results.savedEmpty.cta,
    'empty Lagret should explain ♡ and offer a direct CTA to Utforsk, got ' + JSON.stringify(results.savedEmpty));

  // --- 3. Utforsk: 8 tarjetas, línea honesta, ♡ y Vis flere ---
  await browser.evaluate(`document.querySelector('#saved-empty [data-nav="utforsk"]').click(), true`);
  await browser.waitFor(`document.querySelectorAll('#head-grid [data-head]').length === 8`, 9000);
  await sleep(500);
  results.explore = await browser.evaluate(`(() => {
    const cards = Array.from(document.querySelectorAll('#head-grid [data-head]'));
    return {
      screen: document.getElementById('current-screen-label')?.textContent || '',
      cards: cards.length,
      hint: (document.getElementById('explore-hint')?.textContent || '').trim(),
      hintHidden: document.getElementById('explore-hint')?.hidden,
      more: (document.getElementById('explore-more-btn')?.textContent || '').trim(),
      photos: cards.filter(card => card.querySelector('.explore-photo img')).length,
      hearts: cards.filter(card => card.querySelector('[data-save-head]')).length,
      names: cards.map(card => card.querySelector('.explore-name')?.textContent || ''),
      chips: Array.from(document.querySelectorAll('.explore-chips .chip')).map(el => el.innerText.trim()),
      fabAbsent: !document.querySelector('.explore-map-fab, #explore-map-btn'),
      fixedInside: Array.from(document.querySelectorAll('.explore-screen *')).filter(el => {
        const s = getComputedStyle(el);
        if (s.position !== 'fixed' || s.display === 'none' || s.visibility === 'hidden') return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
      }).length
    };
  })()`);
  expect(results.explore.cards === 8 && results.explore.more === `Vis flere (8 av ${allPoints.length})`
    && results.explore.photos === 8 && results.explore.hearts === 8 && results.explore.chips.join('|') === 'Filtre|Nærmest|Ikke funnet|Lett',
    'Utforsk should render 8 photo cards, 4 quick chips and «Vis flere (8 av N)», got ' + JSON.stringify(results.explore));
  expect(results.explore.hintHidden === false && /Ingen hoder i nærheten ennå · Utforsk Jernhoder i Flekkefjord/.test(results.explore.hint),
    'without GPS Utforsk should show the honest no-nearby-heads line, got ' + JSON.stringify(results.explore));
  expect(results.explore.fabAbsent === true && results.explore.fixedInside === 0,
    'Utforsk must no longer render the floating .explore-map-fab button or any fixed overlay over the cards, got ' + JSON.stringify({ fabAbsent: results.explore.fabAbsent, fixedInside: results.explore.fixedInside }));
  // F21-c · Con scroll, ninguna pieza flotante tapa las tarjetas.
  await browser.evaluate(`(() => { let el = document.querySelector('.explore-screen'); let sc = null; while (el && el !== document.body) { const s = getComputedStyle(el); if (el.scrollHeight > el.clientHeight + 40 && /(auto|scroll)/.test(s.overflowY)) { sc = el; break; } el = el.parentElement; } sc = sc || document.scrollingElement || document.documentElement; sc.scrollTop = 320; window.__exploreScroller = sc; return sc.scrollTop; })()`);
  await sleep(400);
  results.exploreScroll = await browser.evaluate(`(() => ({ scrollTop: Math.round((window.__exploreScroller || document.scrollingElement || document.documentElement).scrollTop), fab: !!document.querySelector('.explore-map-fab, #explore-map-btn'), fixed: Array.from(document.querySelectorAll('.explore-screen *')).filter(el => { const s = getComputedStyle(el); if (s.position !== 'fixed' || s.display === 'none' || s.visibility === 'hidden') return false; const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight; }).map(el => el.id || el.className) }))()`);
  await browser.evaluate(`((window.__exploreScroller || document.scrollingElement || document.documentElement).scrollTop = 0, true)`);
  await sleep(350);
  expect(results.exploreScroll.scrollTop >= 250 && results.exploreScroll.fab === false && results.exploreScroll.fixed.length === 0,
    'after scrolling Utforsk there must be no floating button over the cards, got ' + JSON.stringify(results.exploreScroll));
  // ♡: un toque guarda sin salir; otro quita.
  await browser.evaluate(`document.querySelectorAll('#head-grid [data-save-head]')[0].click(), true`);
  await sleep(500);
  results.heartOn = await browser.evaluate(`(() => ({ screen: document.getElementById('current-screen-label')?.textContent || '', pressed: document.querySelector('#head-grid [data-save-head]')?.getAttribute('aria-pressed'), toast: document.getElementById('toast-pill')?.textContent || '', bucket: (JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').bucketlist || []).map(b => b.kind + ':' + b.title) }))()`);
  expect(results.heartOn.screen.startsWith('02') && results.heartOn.pressed === 'true' && results.heartOn.bucket.length === 1
    && results.heartOn.bucket[0].startsWith('head:'),
    'tapping ♡ must save a real head without leaving Utforsk, got ' + JSON.stringify(results.heartOn));
  await browser.evaluate(`document.querySelectorAll('#head-grid [data-save-head]')[0].click(), true`);
  await sleep(450);
  results.heartOff = await browser.evaluate(`({ pressed: document.querySelector('#head-grid [data-save-head]')?.getAttribute('aria-pressed'), bucket: (JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').bucketlist || []).length, toast: document.getElementById('toast-pill')?.textContent || '' })`);
  expect(results.heartOff.pressed === 'false' && results.heartOff.bucket === 0 && /Fjernet fra Lagret/.test(results.heartOff.toast),
    'tapping ♡ again must unsave, got ' + JSON.stringify(results.heartOff));
  // Guardar 3 cabezas para Samling·Lagret (se guardan en orden inverso al unshift).
  for (const idx of [0, 1, 2]) {
    await browser.evaluate(`document.querySelectorAll('#head-grid [data-save-head]')[${idx}].click(), true`);
    await sleep(300);
  }
  await sleep(300);
  results.savedOrder = await browser.evaluate(`(() => ({ names: (JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').bucketlist || []).map(b => b.title), count: (JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').bucketlist || []).length }))()`);
  expect(results.savedOrder.count === 3, 'three hearts should store three saved heads, got ' + JSON.stringify(results.savedOrder));
  // Vis más: 8 → 16.
  await browser.evaluate(`document.getElementById('explore-more-btn').click(), true`);
  await sleep(450);
  results.more = await browser.evaluate(`({ cards: document.querySelectorAll('#head-grid [data-head]').length, more: document.getElementById('explore-more-btn')?.textContent || '' })`);
  expect(results.more.cards === 16 && results.more.more === `Vis flere (16 av ${allPoints.length})`,
    '«Vis flere» must load 8 more cards, got ' + JSON.stringify(results.more));
  // Búsqueda y chips rápidos.
  await browser.evaluate(`(() => { const i = document.getElementById('search-input'); i.focus(); i.value = 'Hidra'; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(500);
  results.search = await browser.evaluate(`({ cards: document.querySelectorAll('#head-grid [data-head]').length, more: document.getElementById('explore-more-btn')?.textContent || '', names: Array.from(document.querySelectorAll('#head-grid .explore-name')).slice(0, 3).map(el => el.textContent), clearHidden: document.getElementById('clear-search')?.hidden, clearDisplay: getComputedStyle(document.getElementById('clear-search')).display })`);
  expect(results.search.cards === 8 && results.search.more.startsWith('Vis flere (8 av ') && results.search.names.length === 3
    && results.search.clearHidden === false && results.search.clearDisplay !== 'none',
    'searching Hidra should filter the list and show the clear ×, got ' + JSON.stringify(results.search));
  await browser.evaluate(`document.getElementById('clear-search').click(), true`);
  await sleep(450);
  results.clearedSearch = await browser.evaluate(`({ cards: document.querySelectorAll('#head-grid [data-head]').length, clearHidden: document.getElementById('clear-search')?.hidden, clearDisplay: getComputedStyle(document.getElementById('clear-search')).display })`);
  expect(results.clearedSearch.cards === 8 && results.clearedSearch.clearHidden === true && results.clearedSearch.clearDisplay === 'none',
    'clearing the search must hide its × again, got ' + JSON.stringify(results.clearedSearch));
  await browser.evaluate(`document.querySelector('[data-explore-status]').click(), true`);
  await sleep(500);
  results.notFoundChip = await browser.evaluate(`({ active: document.querySelector('[data-explore-status]')?.classList.contains('active'), cards: document.querySelectorAll('#head-grid [data-head]').length, found: document.querySelectorAll('#head-grid .explore-found').length })`);
  expect(results.notFoundChip.active && results.notFoundChip.cards === 8 && results.notFoundChip.found === 0,
    'the «Ikke funnet» quick chip must filter the list, got ' + JSON.stringify(results.notFoundChip));
  await browser.evaluate(`document.querySelector('[data-explore-status]').click(), true`);
  await sleep(350);
  await browser.evaluate(`document.querySelector('[data-explore-access]').click(), true`);
  await sleep(500);
  results.easyChip = await browser.evaluate(`({ active: document.querySelector('[data-explore-access]')?.classList.contains('active'), cards: document.querySelectorAll('#head-grid [data-head]').length })`);
  expect(results.easyChip.active && results.easyChip.cards === 8, 'the «Lett» quick chip must filter the list, got ' + JSON.stringify(results.easyChip));
  await browser.evaluate(`document.querySelector('[data-explore-access]').click(), true`);
  await sleep(350);

  // --- 4. Filtros bajo demanda (panel) ---
  await browser.evaluate(`document.getElementById('explore-filters-btn').click(), true`);
  await sleep(500);
  results.panel = await browser.evaluate(`(() => { const s = document.getElementById('filter-sheet'); return { open: !!s && !s.hidden, labels: Array.from(s?.querySelectorAll('.filter-label') || []).map(el => el.textContent.trim()), zones: Array.from(s?.querySelectorAll('#map-zone-chips [data-map-zone]') || []).map(el => el.dataset.mapZone), apply: s?.querySelector('#filter-apply')?.textContent || '', rows: s?.querySelectorAll('.filter-group').length || 0 }; })()`);
  expect(results.panel.open && results.panel.labels.join('|') === 'Kolleksjon|Status|Adkomst|Område' && results.panel.zones.includes('Gyland') && results.panel.zones.length === 6,
    'the on-demand filter panel should expose access/status/collection and dynamic zones, got ' + JSON.stringify(results.panel));
  await browser.evaluate(`document.querySelector('#filter-sheet [data-map-collection="hidden_head"]').click(), true`);
  await sleep(450);
  results.panelHidden = await browser.evaluate(`({ zoneGroupHidden: document.getElementById('filter-zone-group')?.hidden, zonesHidden: document.getElementById('map-zone-chips')?.hidden, apply: document.getElementById('filter-apply')?.textContent || '' })`);
  expect(results.panelHidden.zoneGroupHidden && results.panelHidden.zonesHidden && results.panelHidden.apply.includes(String(previewPoints.length)),
    'HiddenHeads (<2 zones) must hide the zone row in the filter panel, got ' + JSON.stringify(results.panelHidden));
  await browser.evaluate(`document.getElementById('filter-apply').click(), true`);
  await sleep(600);
  results.hiddenList = await browser.evaluate(`({ cards: document.querySelectorAll('#head-grid [data-head]').length, moreHidden: document.getElementById('explore-more-btn')?.hidden, footer: (document.getElementById('explore-count')?.textContent || ''), chip: (document.getElementById('explore-filters-btn')?.innerText || '').trim(), chipActive: document.getElementById('explore-filters-btn')?.classList.contains('active') })`);
  expect(results.hiddenList.cards === previewPoints.length && results.hiddenList.moreHidden === true
    && results.hiddenList.chip === 'Filtre (1)' && results.hiddenList.chipActive === true,
    'the HiddenHeads collection should show 7 heads and mark the Filtre chip with (1), got ' + JSON.stringify(results.hiddenList));
  await browser.evaluate(`document.getElementById('explore-filters-btn').click(), true`);
  await sleep(350);
  await browser.evaluate(`document.getElementById('filter-clear').click(), true`);
  await sleep(300);
  await browser.evaluate(`document.getElementById('filter-apply').click(), true`);
  await sleep(550);
  // F21-b · Dos filtros activos (zona + estado): contador Filtre (2) y estado 0 explicado.
  await browser.evaluate(`document.getElementById('explore-filters-btn').click(), true`);
  await sleep(400);
  await browser.evaluate(`document.querySelector('#filter-sheet [data-map-zone="Gyland"]').click(), true`);
  await sleep(300);
  await browser.evaluate(`document.querySelector('#filter-sheet [data-status="Funnet"]').click(), true`);
  await sleep(350);
  results.twoFilters = await browser.evaluate(`({ chip: (document.getElementById('explore-filters-btn')?.innerText || '').trim(), active: document.getElementById('explore-filters-btn')?.classList.contains('active'), pressed: document.getElementById('explore-filters-btn')?.getAttribute('aria-pressed') })`);
  expect(results.twoFilters.chip === 'Filtre (2)' && results.twoFilters.active === true && results.twoFilters.pressed === 'true',
    'two panel filters (zone + status) should mark the chip as Filtre (2), got ' + JSON.stringify(results.twoFilters));
  await browser.evaluate(`document.getElementById('filter-apply').click(), true`);
  await sleep(600);
  results.zeroState = await browser.evaluate(`({ cards: document.querySelectorAll('#head-grid [data-head]').length, count: document.getElementById('explore-count')?.textContent || '', emptyHidden: document.getElementById('head-empty')?.hidden, emptyText: document.getElementById('explore-empty-text')?.textContent || '', resetHidden: document.getElementById('reset-head-filters')?.hidden, chip: (document.getElementById('explore-filters-btn')?.innerText || '').trim() })`);
  expect(results.zeroState.cards === 0 && /^0 av 110 hoder matcher filtrene$/.test(results.zeroState.count)
    && results.zeroState.emptyHidden === false && /Ingen hoder matcher/.test(results.zeroState.emptyText)
    && results.zeroState.resetHidden === false && results.zeroState.chip === 'Filtre (2)',
    'an empty filtered result must explain itself (count + empty card + Filtre (2)), got ' + JSON.stringify(results.zeroState));
  await browser.evaluate(`document.getElementById('reset-head-filters').click(), true`);
  await sleep(650);
  results.afterReset = await browser.evaluate(`({ cards: document.querySelectorAll('#head-grid [data-head]').length, count: document.getElementById('explore-count')?.textContent || '', chip: (document.getElementById('explore-filters-btn')?.innerText || '').trim(), emptyHidden: document.getElementById('head-empty')?.hidden, input: document.getElementById('search-input')?.value })`);
  expect(results.afterReset.cards === 8 && !/0\s*\/\s*0/.test(results.afterReset.count) && results.afterReset.chip === 'Filtre'
    && results.afterReset.emptyHidden === true && results.afterReset.input === '',
    '«Nullstill» must restore the full list and clear the Filtre counter, got ' + JSON.stringify(results.afterReset));
  // F21-c: sin botón flotante Kart; se usa la pestaña fija inferior y la búsqueda/filtros activos se conservan al entrar.
  await browser.evaluate(`(() => { const i = document.getElementById('search-input'); i.value = 'Gyland'; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(450);
  await browser.evaluate(`document.querySelector('.tab-item[data-route="kart"]').click(), true`);
  await browser.waitFor(`!!document.querySelector('#app-leaflet-map .leaflet-pane')`, 12000);
  await sleep(1600);

  // --- 5. Kart limpio: geometría, 1 GPS 44×44, capas, sin cajón ---
  results.map = await browser.evaluate(`(() => {
    const header = document.querySelector('.map-header')?.getBoundingClientRect();
    const stage = document.querySelector('.map-stage')?.getBoundingClientRect();
    const map = document.getElementById('app-leaflet-map')?.getBoundingClientRect();
    const tab = document.getElementById('tab-bar')?.getBoundingClientRect();
    const gps = document.getElementById('map-gps-btn')?.getBoundingClientRect();
    const layer = document.getElementById('toggle-map-layer')?.getBoundingClientRect();
    const available = header && tab ? tab.top - header.bottom : 0;
    const visible = header && stage && tab ? Math.min(stage.bottom, tab.top) - stage.top : 0;
    return {
      sheet: !!document.getElementById('draggable-sheet'),
      bottomSheets: document.querySelectorAll('.bottom-sheet').length,
      ratioAvailable: available ? +(visible / available).toFixed(3) : 0,
      ratioViewport: +((map?.height || 0) / 844).toFixed(3),
      gpsButtons: document.querySelectorAll('#map-gps-controls button').length,
      offButton: !!document.getElementById('map-gps-off'),
      gps: gps ? { w: Math.round(gps.width), h: Math.round(gps.height), bottom: Math.round(gps.bottom), left: Math.round(gps.left), top: Math.round(gps.top), right: Math.round(gps.right) } : null,
      layer: layer ? { w: Math.round(layer.width), h: Math.round(layer.height), bottom: Math.round(layer.bottom), left: Math.round(layer.left), top: Math.round(layer.top), right: Math.round(layer.right) } : null,
      searchVisible: !!document.getElementById('map-search-input') && document.getElementById('map-search-input').getBoundingClientRect().width > 300,
      chips: Array.from(document.querySelectorAll('.map-chips-row .chip')).map(el => el.innerText.trim()),
      chipsScroll: (() => { const r = document.querySelector('.map-chips-row'); return r ? { scrollW: r.scrollWidth, clientW: r.clientWidth, overflowX: getComputedStyle(r).overflowX } : null; })(),
      docOverflowX: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
      tabTop: Math.round(tab?.top || 0),
      focus: document.getElementById('map-focus-text')?.textContent || '',
      headerH: Math.round(header?.height || 0),
      rows: document.querySelector('.map-header')?.children.length || 0,
      rowClasses: Array.from(document.querySelector('.map-header')?.children || []).map(el => el.className),
      submit: !!document.getElementById('map-search-submit'),
      verified: !!document.getElementById('verified-count'),
      clearHidden: document.getElementById('map-search-clear')?.hidden,
      clearDisplay: getComputedStyle(document.getElementById('map-search-clear')).display,
      weather: (() => {
        const w = document.getElementById('weather-kart');
        if (!w || w.hidden || getComputedStyle(w).display === 'none') return null;
        const wr = w.getBoundingClientRect();
        const ov = el => { const x = el.getBoundingClientRect(); return Math.round(Math.max(0, Math.min(wr.right, x.right) - Math.max(wr.left, x.left)) * Math.max(0, Math.min(wr.bottom, x.bottom) - Math.max(wr.top, x.top))); };
        return { text: w.textContent, t: Math.round(wr.top), b: Math.round(wr.bottom), l: Math.round(wr.left), r: Math.round(wr.right), w: Math.round(wr.width), h: Math.round(wr.height), overlapGps: ov(document.getElementById('map-gps-btn')), overlapLayer: ov(document.getElementById('toggle-map-layer')), overlapChips: ov(document.querySelector('.map-header')) };
      })(),
      glyphs: document.querySelectorAll('.search-zone-glyph').length
    };
  })()`);
  expect(!results.map.sheet && results.map.bottomSheets === 0 && results.map.ratioAvailable >= 0.75 && results.map.ratioViewport >= 0.75,
    'Kart must have no permanent drawer and keep the map ≥75 % of the usable space, got ' + JSON.stringify(results.map));
  expect(results.map.gpsButtons === 1 && !results.map.offButton && results.map.gps && results.map.gps.w === 44 && results.map.gps.h === 44
    && results.map.gps.bottom <= results.map.tabTop - 8 && results.map.layer && results.map.layer.w === 44 && results.map.layer.h === 44
    && results.map.layer.bottom <= results.map.tabTop - 8,
    'Kart needs exactly one 44×44 GPS button (no ×) plus a 44×44 layers button, all above the tab bar, got ' + JSON.stringify(results.map));
  expect(results.map.chips.join('|') === 'Alle|Nærmest|Jernhoder|Ikke funnet|Filtre' && results.map.searchVisible
    && /gyland/i.test(results.map.focus) && results.map.glyphs === allPoints.length
    && results.map.docOverflowX === 0 && results.map.chipsScroll && results.map.chipsScroll.overflowX === 'auto',
    'the map should keep the search/filters from Utforsk, with the Nærmest chip, scrollable chips and no page overflow, got ' + JSON.stringify(results.map));
  // F21-c · Cabecera de 2 filas (≤108 px), sin lupa circular exterior, sin contador 2/107 y × oculto.
  expect(results.map.headerH <= 108 && results.map.headerH <= 112 && results.map.rows === 2
    && results.map.rowClasses.join('|') === 'map-search-row|map-chips-row' && !results.map.submit && !results.map.verified
    && results.map.clearHidden === true && results.map.clearDisplay === 'none',
    'Kart header must be two compact rows (≤108 px) with no external search button, no 2/107 pill and the × hidden, got ' + JSON.stringify(results.map));
  // F21-c · Clima discreto abajo a la izquierda: 0 solape con GPS/capas y ≥8 px sobre el tab bar.
  expect(results.map.weather && /°C/.test(results.map.weather.text) && results.map.weather.l <= 20
    && results.map.weather.b <= results.map.tabTop - 8 && results.map.weather.overlapGps === 0 && results.map.weather.overlapLayer === 0
    && results.map.weather.overlapChips === 0,
    'weather pill must sit bottom-left, 0 overlap with tab bar, GPS/layers and header, got ' + JSON.stringify({ weather: results.map.weather, gps: results.map.gps, layer: results.map.layer, tabTop: results.map.tabTop }));
  await browser.evaluate(`document.getElementById('map-focus-clear').click(), true`);
  await sleep(600);

  // F21-c · Chips superiores: Jernhoder / Ikke funnet NO generan pastilla duplicada ni Filtre (1).
  await browser.evaluate(`document.querySelector('.map-chips-row [data-map-collection="jernhode"]').click(), true`);
  await sleep(1200);
  results.chipJernhoder = await browser.evaluate(`({ filterChip: (document.getElementById('map-filters-btn')?.innerText || '').trim(), focusHidden: document.getElementById('map-focus-pill')?.hidden, focusText: document.getElementById('map-focus-text')?.textContent || '', active: document.querySelector('.map-chips-row [data-map-collection="jernhode"]')?.classList.contains('active'), dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length, glyphs: document.querySelectorAll('.search-zone-glyph').length })`);
  expect(results.chipJernhoder.active && results.chipJernhoder.focusHidden === true && results.chipJernhoder.focusText === ''
    && results.chipJernhoder.filterChip === 'Filtre' && results.chipJernhoder.glyphs === allPoints.length && results.chipJernhoder.dimmed === previewPoints.length,
    'clicking Jernhoder must highlight without a duplicate «Jernhoder ×» pill or Filtre (1), got ' + JSON.stringify(results.chipJernhoder));
  await browser.evaluate(`document.querySelector('.map-chips-row [data-map-collection="jernhode"]').click(), true`);
  await sleep(700);
  await browser.evaluate(`document.querySelector('.map-chips-row [data-status="Ikke funnet"]').click(), true`);
  await sleep(1100);
  results.chipNotFound = await browser.evaluate(`({ filterChip: (document.getElementById('map-filters-btn')?.innerText || '').trim(), focusHidden: document.getElementById('map-focus-pill')?.hidden, focusText: document.getElementById('map-focus-text')?.textContent || '', active: document.querySelector('.map-chips-row [data-status="Ikke funnet"]')?.classList.contains('active'), highlighted: document.querySelectorAll('.search-zone-glyph.is-highlighted').length })`);
  expect(results.chipNotFound.active && results.chipNotFound.focusHidden === true && results.chipNotFound.focusText === ''
    && results.chipNotFound.filterChip === 'Filtre' && results.chipNotFound.highlighted === allPoints.length,
    'clicking «Ikke funnet» must filter without a duplicate pill or Filtre (1), got ' + JSON.stringify(results.chipNotFound));
  await browser.evaluate(`document.querySelector('.map-chips-row [data-status="Ikke funnet"]').click(), true`);
  await sleep(700);

  // F21-c · Buscar Sira: UNA sola pastilla, 12 px bajo la cabecera, 0 solape con los chips.
  await browser.evaluate(`(() => { const i = document.getElementById('map-search-input'); i.focus(); i.value = 'Sira'; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(300);
  results.siraTyped = await browser.evaluate(`({ clearHidden: document.getElementById('map-search-clear')?.hidden, clearDisplay: getComputedStyle(document.getElementById('map-search-clear')).display })`);
  expect(results.siraTyped.clearHidden === false && results.siraTyped.clearDisplay !== 'none', 'the map search × must appear when typing, got ' + JSON.stringify(results.siraTyped));
  await browser.evaluate(`document.getElementById('map-search-input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); true`);
  const siraPillReady = await browser.waitFor(`(() => { const p = document.getElementById('map-search-pill'); return p && !p.hidden && /Sira/.test(document.getElementById('map-search-pill-text')?.textContent || ''); })()`, 8000);
  await sleep(600);
  results.sira = await browser.evaluate(`(() => {
    const r = e => { const x = e?.getBoundingClientRect(); return x ? { t: Math.round(x.top), b: Math.round(x.bottom), l: Math.round(x.left), r: Math.round(x.right) } : null; };
    const sp = document.getElementById('map-search-pill');
    const fp = document.getElementById('map-focus-pill');
    const header = document.querySelector('.map-header');
    const chips = document.querySelector('.map-chips-row');
    const sr = sp?.getBoundingClientRect();
    const cr = chips?.getBoundingClientRect();
    const hr = header?.getBoundingClientRect();
    return {
      pillVisible: !!sp && !sp.hidden, pillText: document.getElementById('map-search-pill-text')?.textContent || '',
      focusHidden: fp?.hidden, visiblePills: [sp, fp].filter(el => el && !el.hidden).length,
      gapHeader: sr && hr ? Math.round(sr.top - hr.bottom) : null,
      gapChips: sr && cr ? Math.round(sr.top - cr.bottom) : null,
      overlapChips: sr && cr ? Math.round(Math.max(0, Math.min(sr.bottom, cr.bottom) - Math.max(sr.top, cr.top))) : 0,
      clearHidden: document.getElementById('map-search-clear')?.hidden, input: document.getElementById('map-search-input')?.value
    };
  })()`);
  expect(siraPillReady && results.sira.pillVisible && /Sira · Jernhoder/.test(results.sira.pillText) && results.sira.focusHidden === true
    && results.sira.visiblePills === 1 && results.sira.gapHeader >= 10 && results.sira.gapChips >= 10 && results.sira.overlapChips === 0
    && results.sira.clearHidden === true && results.sira.input === '',
    'searching Sira must show exactly one pill «Sira · Jernhoder» with ≥10 px and 0 overlap under the header/chips, got ' + JSON.stringify(results.sira));
  await browser.evaluate(`document.getElementById('map-search-pill-close').click(), true`);
  await sleep(600);
  await browser.evaluate(`document.querySelector('.map-chips-row [data-map-collection="Alle"]').click(), true`);
  await sleep(700);

  // GPS: permiso + posición, ciclo encender → centrar → apagar.
  await browser.send('Browser.grantPermissions', { origin: BASE, permissions: ['geolocation'] }).catch(() => {});
  await browser.send('Emulation.setGeolocationOverride', { latitude: Number(GPS_HEAD.latitude), longitude: Number(GPS_HEAD.longitude), accuracy: 4 });
  // F21-c · Nærmest con GPS apagado: lo enciende, centra y marca el chip sin pastilla duplicada ni Filtre (1).
  await browser.evaluate(`document.getElementById('map-near-chip').click(), true`);
  const nearOn = await browser.waitFor(`(() => { const chip = document.getElementById('map-near-chip'); const c = document.getElementById('map-gps-controls'); return chip?.classList.contains('active') && c?.dataset.state === 'active'; })()`, 12000);
  await sleep(1500);
  results.nearChip = await browser.evaluate(`(() => { const chip = document.getElementById('map-near-chip'); const focus = document.getElementById('map-focus-pill'); const search = document.getElementById('map-search-pill'); return { active: chip?.classList.contains('active'), aria: chip?.getAttribute('aria-pressed'), text: (chip?.innerText || '').trim(), gpsState: document.getElementById('map-gps-controls')?.dataset.state, filterChip: (document.getElementById('map-filters-btn')?.innerText || '').trim(), focusHidden: focus?.hidden, focusText: document.getElementById('map-focus-text')?.textContent || '', searchPillHidden: search?.hidden, visiblePills: [search, focus].filter(el => el && !el.hidden).length, dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length }; })()`);
  expect(nearOn && results.nearChip.active === true && results.nearChip.aria === 'true' && results.nearChip.text === 'Nærmest'
    && results.nearChip.gpsState === 'active' && results.nearChip.filterChip === 'Filtre'
    && results.nearChip.focusHidden === true && results.nearChip.focusText === '' && results.nearChip.searchPillHidden === true
    && results.nearChip.visiblePills === 0 && results.nearChip.dimmed === 0,
    'Nærmest must enable GPS, mark the chip and show no duplicate pill or Filtre (1), got ' + JSON.stringify(results.nearChip));
  await browser.evaluate(`document.getElementById('map-near-chip').click(), true`);
  await sleep(650);
  results.nearChipOff = await browser.evaluate(`({ active: document.getElementById('map-near-chip')?.classList.contains('active'), aria: document.getElementById('map-near-chip')?.getAttribute('aria-pressed'), gpsState: document.getElementById('map-gps-controls')?.dataset.state })`);
  expect(results.nearChipOff.active === false && results.nearChipOff.aria === 'false' && results.nearChipOff.gpsState === 'active',
    'tapping Nærmest again should unmark the chip without killing GPS, got ' + JSON.stringify(results.nearChipOff));
  // Apaga el GPS para el ciclo encender → centrar → apagar que sigue.
  for (let i = 0; i < 4; i++) {
    const st = await browser.evaluate(`document.getElementById('map-gps-controls')?.dataset.state`);
    if (st === 'off') break;
    await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
    await sleep(900);
  }
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  const gpsOn = await browser.waitFor(`(() => { const c = document.getElementById('map-gps-controls'); return c?.dataset.state === 'active' && c?.dataset.centered === 'true'; })()`, 12000);
  await sleep(500);
  results.gpsOn = await browser.evaluate(`(() => { const btn = document.getElementById('map-gps-btn'); return { state: document.getElementById('map-gps-controls')?.dataset.state, centered: document.getElementById('map-gps-controls')?.dataset.centered, aria: btn?.getAttribute('aria-label'), buttons: document.querySelectorAll('#map-gps-controls button').length, offExists: !!document.getElementById('map-gps-off'), status: document.getElementById('map-gps-status')?.textContent }; })()`);
  expect(gpsOn && results.gpsOn.state === 'active' && results.gpsOn.centered === 'true' && results.gpsOn.aria === 'Slå av GPS'
    && results.gpsOn.buttons === 1 && !results.gpsOn.offExists && results.gpsOn.status === 'GPS på',
    'GPS on should center and turn the single button into «Slå av GPS», got ' + JSON.stringify(results.gpsOn));
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  const gpsOff = await browser.waitFor(`document.getElementById('map-gps-controls')?.dataset.state === 'off'`, 8000);
  await sleep(400);
  results.gpsOff = await browser.evaluate(`({ state: document.getElementById('map-gps-controls')?.dataset.state, aria: document.getElementById('map-gps-btn')?.getAttribute('aria-label'), buttons: document.querySelectorAll('#map-gps-controls button').length })`);
  expect(gpsOff && results.gpsOff.state === 'off' && results.gpsOff.aria === 'Slå på GPS' && results.gpsOff.buttons === 1,
    'the second tap should turn GPS off with the single button, got ' + JSON.stringify(results.gpsOff));
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  await browser.waitFor(`(() => { const c = document.getElementById('map-gps-controls'); return c?.dataset.state === 'active' && c?.dataset.centered === 'true'; })()`, 12000);
  await sleep(500);

  // --- 6. Utforsk con GPS: orden real por cercanía y distancia visible ---
  await browser.evaluate(`document.querySelector('.tab-item[data-route="utforsk"]').click(), true`);
  await browser.waitFor(`document.querySelectorAll('#head-grid [data-head]').length === 8`, 9000);
  await sleep(700);
  results.near = await browser.evaluate(`(() => {
    const cards = Array.from(document.querySelectorAll('#head-grid [data-head]'));
    return {
      hintHidden: document.getElementById('explore-hint')?.hidden,
      count: document.getElementById('explore-count')?.textContent || '',
      order: cards.map(card => ({ id: card.dataset.head, name: card.querySelector('.explore-name')?.textContent || '', meta: (card.querySelector('.explore-meta')?.textContent || '').replace(/\\s+/g, ' ').trim() })),
      nearChip: document.querySelector('#explore-near-chip')?.classList.contains('active')
    };
  })()`);
  expect(results.near.hintHidden === true && /^Nærmest deg/.test(results.near.count) && results.near.nearChip
    && results.near.order[0].id === expectedNearest.id && /unna/.test(results.near.order[0].meta),
    'with GPS near, Utforsk must sort by real distance and show the distance on each card, got ' + JSON.stringify({ expected: expectedNearest, got: results.near }));
  expect(results.near.order.length === 8 && results.near.order.every((entry, index, list) => index === 0
    || haversine(Number(GPS_HEAD.latitude), Number(GPS_HEAD.longitude), Number(allPoints.find(p => String(p.id) === entry.id)?.latitude), Number(allPoints.find(p => String(p.id) === entry.id)?.longitude))
      >= haversine(Number(GPS_HEAD.latitude), Number(GPS_HEAD.longitude), Number(allPoints.find(p => String(p.id) === list[index - 1].id)?.latitude), Number(allPoints.find(p => String(p.id) === list[index - 1].id)?.longitude))),
    'the first 8 cards must be ordered by real distance, got ' + JSON.stringify(results.near.order.map(e => e.name)));

  // --- 7. Ficha desde Utforsk: salto limpio, foto, Let her, ♡ y × ---
  const firstCard = results.near.order[0];
  await browser.evaluate(`document.querySelector('#head-grid [data-head]').click(), true`);
  const popupReady = await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-head-id]')`, 12000);
  await sleep(800);
  results.ficha = await browser.evaluate(`(() => {
    const popup = document.querySelector('.leaflet-popup-content');
    const wrap = document.querySelector('.leaflet-popup-content-wrapper')?.getBoundingClientRect();
    const stack = document.querySelector('.map-fab-stack');
    const sr = stack?.getBoundingClientRect();
    const sstyle = stack ? getComputedStyle(stack) : null;
    const overlap = sstyle && sstyle.display !== 'none' && wrap && sr
      ? Math.max(0, Math.min(wrap.right, sr.right) - Math.max(wrap.left, sr.left)) * Math.max(0, Math.min(wrap.bottom, sr.bottom) - Math.max(wrap.top, sr.top)) : 0;
    return {
      screen: document.getElementById('current-screen-label')?.textContent || '',
      headId: popup?.querySelector('[data-head-id]')?.getAttribute('data-head-id') || '',
      name: popup?.querySelector('.head-popup-name')?.textContent || '',
      zone: popup?.querySelector('.head-popup-zone')?.textContent || '',
      photo: !!popup?.querySelector('.head-popup-thumb img'),
      hike: !!popup?.querySelector('[data-hike-head]'),
      save: !!popup?.querySelector('[data-save-head]'),
      close: !!document.querySelector('.leaflet-popup-close-button'),
      fabDisplay: sstyle ? sstyle.display : '',
      overlap: Math.round(overlap),
      dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length,
      focusHidden: document.getElementById('map-focus-pill')?.hidden,
      weatherDisplay: getComputedStyle(document.getElementById('weather-kart')).display
    };
  })()`);
  expect(popupReady && results.ficha.screen.startsWith('03') && results.ficha.headId === firstCard.id && results.ficha.photo
    && results.ficha.name && results.ficha.zone && results.ficha.hike && results.ficha.save && results.ficha.close
    && results.ficha.fabDisplay === 'none' && results.ficha.overlap === 0 && results.ficha.dimmed === 0 && results.ficha.focusHidden === true
    && results.ficha.weatherDisplay === 'none',
    'tapping an Utforsk card must jump cleanly to its ficha (photo/Let her/♡/×) with 0 overlap, got ' + JSON.stringify(results.ficha));
  await browser.evaluate(`document.querySelector('.leaflet-popup-close-button').click(), true`);
  await sleep(600);
  results.fichaClosed = await browser.evaluate(`(() => { const stack = document.querySelector('.map-fab-stack'); const g = document.getElementById('map-gps-btn')?.getBoundingClientRect(); const w = document.getElementById('weather-kart'); return { fabDisplay: stack ? getComputedStyle(stack).display : '', gpsBottom: Math.round(g?.bottom || 0), tabTop: Math.round(document.getElementById('tab-bar')?.getBoundingClientRect().top || 0), gpsW: document.getElementById('map-gps-btn')?.offsetWidth || 0, weatherDisplay: getComputedStyle(w).display }; })()`);
  expect(results.fichaClosed.fabDisplay !== 'none' && results.fichaClosed.weatherDisplay !== 'none' && results.fichaClosed.gpsW === 44 && results.fichaClosed.gpsBottom <= results.fichaClosed.tabTop - 8,
    'closing the ficha must restore the floating controls above the tab bar, got ' + JSON.stringify(results.fichaClosed));

  // --- 8. GPS lejos (>50 km): línea honesta y destacados ---
  await browser.send('Emulation.setGeolocationOverride', { latitude: 59.9139, longitude: 10.7522, accuracy: 8 });
  await browser.reload();
  await browser.waitFor(`!!document.querySelector('.tab-item[data-route="utforsk"]')`, 15000);
  await sleep(700);
  // Encender GPS en Kart para fijar la posición lejana y volver a Utforsk.
  await browser.evaluate(`document.querySelector('.tab-item[data-route="kart"]').click(), true`);
  await browser.waitFor(`!!document.querySelector('#app-leaflet-map .leaflet-pane')`, 12000);
  await sleep(900);
  if (!(await browser.evaluate(`document.getElementById('map-gps-controls')?.dataset.state === 'active'`))) {
    await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
    await browser.waitFor(`document.getElementById('map-gps-controls')?.dataset.state === 'active'`, 12000);
  }
  await sleep(900);
  await browser.evaluate(`document.querySelector('.tab-item[data-route="utforsk"]').click(), true`);
  await browser.waitFor(`document.querySelectorAll('#head-grid [data-head]').length === 8`, 9000);
  await sleep(600);
  results.far = await browser.evaluate(`({ hintHidden: document.getElementById('explore-hint')?.hidden, hint: (document.getElementById('explore-hint')?.textContent || '').trim(), count: document.getElementById('explore-count')?.textContent || '', nearChip: document.querySelector('#explore-near-chip')?.classList.contains('active'), firstMeta: (document.querySelector('#head-grid .explore-meta')?.textContent || '').replace(/\\s+/g, ' ').trim() })`);
  expect(results.far.hintHidden === false && /Ingen hoder i nærheten ennå · Utforsk Jernhoder i Flekkefjord/.test(results.far.hint)
    && /^Utvalgte jernhoder/.test(results.far.count) && results.far.nearChip === false,
    'when GPS is far (>50 km) Utforsk should show the honest line and featured heads, got ' + JSON.stringify(results.far));

  // --- 9. Samling: Funnet/Lagret, quitar con Undo y abrir en el mapa ---
  await browser.evaluate(`document.querySelector('.tab-item[data-route="samling"]').click(), true`);
  await browser.waitFor(`!!document.querySelector('[data-ctab="Lagret"]')`, 8000);
  await sleep(500);
  await browser.evaluate(`document.querySelector('[data-ctab="Lagret"]').click(), true`);
  await browser.waitFor(`document.querySelectorAll('#saved-list .samling-row').length === 3`, 6000);
  await sleep(450);
  results.saved = await browser.evaluate(`(() => { const rows = Array.from(document.querySelectorAll('#saved-list .samling-row')); return { rows: rows.length, names: rows.map(r => r.querySelector('b')?.textContent || ''), thumbs: rows.filter(r => r.querySelector('.samling-thumb img')).length, zones: rows.filter(r => /·|Gyland|Hidra|Sentrum/.test(r.innerText)).length, openBtns: rows.filter(r => r.querySelector('[data-open-head]')).length, removeBtns: rows.filter(r => r.querySelector('[data-remove-saved]')).length, rowsBottom: Math.round(rows[rows.length - 1]?.getBoundingClientRect().bottom || 0), tabTop: Math.round(document.getElementById('tab-bar')?.getBoundingClientRect().top || 0) }; })()`);
  expect(results.saved.rows === 3 && JSON.stringify(results.saved.names.slice().sort()) === JSON.stringify(results.savedOrder.names.slice().sort())
    && results.saved.thumbs === 3 && results.saved.openBtns === 3 && results.saved.removeBtns === 3,
    'Lagret must list the 3 saved heads with thumb, name, zone, map and × actions, got ' + JSON.stringify(results.saved));
  const orderBefore = await browser.evaluate(`Array.from(document.querySelectorAll('#saved-list .samling-row b')).map(el => el.textContent)`);
  await browser.evaluate(`document.querySelectorAll('#saved-list .samling-remove')[0].click(), true`);
  await sleep(500);
  results.removed = await browser.evaluate(`(() => { const bar = document.getElementById('saved-undo-bar'); const b = bar?.getBoundingClientRect(); return { rows: document.querySelectorAll('#saved-list .samling-row').length, barHidden: bar?.hidden, barText: (bar?.innerText || '').replace(/\\s+/g, ' ').trim(), btn: document.getElementById('saved-undo-btn')?.textContent || '', barBottom: Math.round(b?.bottom || 0), tabTop: Math.round(document.getElementById('tab-bar')?.getBoundingClientRect().top || 0) }; })()`);
  expect(results.removed.rows === 2 && results.removed.barHidden === false && /Fjernet fra Lagret/.test(results.removed.barText)
    && results.removed.btn === 'Angre' && results.removed.barBottom <= results.removed.tabTop - 8,
    'removing a saved head must show a 6 s Undo toast above the tab bar, got ' + JSON.stringify(results.removed));
  await browser.evaluate(`document.getElementById('saved-undo-btn').click(), true`);
  await sleep(600);
  results.undone = await browser.evaluate(`({ order: Array.from(document.querySelectorAll('#saved-list .samling-row b')).map(el => el.textContent), rows: document.querySelectorAll('#saved-list .samling-row').length, barHidden: document.getElementById('saved-undo-bar')?.hidden, toast: document.getElementById('toast-pill')?.textContent || '' })`);
  expect(JSON.stringify(results.undone.order) === JSON.stringify(orderBefore) && results.undone.rows === 3
    && results.undone.barHidden === true && /Gjenopprettet i Lagret/.test(results.undone.toast),
    'Angre must restore the saved head in its exact position and state, got ' + JSON.stringify(results.undone));
  // Abrir en el mapa desde Lagret.
  await browser.evaluate(`document.querySelector('#saved-list [data-open-head]').click(), true`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-head-id]')`, 12000);
  await sleep(700);
  results.savedMap = await browser.evaluate(`({ screen: document.getElementById('current-screen-label')?.textContent || '', headId: document.querySelector('.leaflet-popup-content [data-head-id]')?.getAttribute('data-head-id') || '', savedLabel: document.querySelector('.leaflet-popup-content [data-save-label]')?.textContent || '' })`);
  expect(results.savedMap.screen.startsWith('03') && results.savedMap.headId && results.savedMap.savedLabel === 'Lagret',
    'a saved row should open its real head on the map, got ' + JSON.stringify(results.savedMap));
  await browser.evaluate(`document.querySelector('.leaflet-popup-close-button').click(), true`);
  await sleep(500);

  // --- 10. Funnet: sembrar un hallazgo y comprobar progreso + lista ---
  const foundHead = allPoints.find(point => String(point.id) === results.saved.names[0] || false) || allPoints.find(point => point.name === results.saved.names[0]) || allPoints[0];
  await browser.evaluate(`(() => {
    const headId = ${JSON.stringify(String(foundHead.id))};
    const raw = localStorage.getItem('jernhoder_app_v3');
    const saved = JSON.parse(raw || '{}');
    saved.foundHeadIds = [headId];
    saved.foundCount = 1;
    saved.foundHeadDates = Object.assign({}, saved.foundHeadDates || {}, { [headId]: new Date().toISOString() });
    localStorage.setItem('jernhoder_app_v3', JSON.stringify(saved));
    const pk = 'hiddenheads_progress_v1.flekkefjord';
    const progress = JSON.parse(localStorage.getItem(pk) || '{}');
    progress.chapter = 'flekkefjord'; progress.parentBrand = 'hiddenheads'; progress.total = 107;
    progress.foundCount = 1; progress.foundHeadIds = [headId]; progress.updatedAt = new Date().toISOString();
    localStorage.setItem(pk, JSON.stringify(progress));
    return true;
  })()`);
  await browser.reload();
  await browser.waitFor(`!!document.querySelector('.tab-item[data-route="samling"]')`, 15000);
  await sleep(700);
  if (!(await browser.evaluate(`!!document.querySelector('[data-ctab="Funnet"]')`))) {
    await browser.evaluate(`document.querySelector('.tab-item[data-route="samling"]').click(), true`);
    await sleep(600);
  }
  await browser.evaluate(`document.querySelector('[data-ctab="Funnet"]').click(), true`);
  await sleep(600);
  results.found = await browser.evaluate(`(() => {
    const rows = Array.from(document.querySelectorAll('#found-list .samling-row'));
    const order = Array.from(document.querySelectorAll('#samling-content > *')).map(el => el.id || '');
    const milestoneRows = Array.from(document.querySelectorAll('#samling-milestones .achievement-row')).map(el => (el.innerText || '').replace(/\\s+/g, ' ').trim());
    return {
      rows: rows.length, progress: document.getElementById('samling-progress-text')?.textContent || '',
      first: rows[0] ? { name: rows[0].querySelector('b')?.textContent || '', thumb: !!rows[0].querySelector('.samling-thumb img'), open: !!rows[0].querySelector('[data-open-head]'), text: rows[0].innerText.replace(/\\s+/g, ' ').trim() } : null,
      milestones: /Milepæler/.test(document.body.innerText), badge: document.getElementById('nav-badge')?.textContent || '',
      order, milestoneRows, lead: document.querySelector('#samling-milestones .xs.muted')?.textContent || '',
      foundAbove: order.indexOf('found-list') > -1 && order.indexOf('samling-milestones') > order.indexOf('found-list')
    };
  })()`);
  expect(results.found.rows === 1 && /^1 av 107 funnet$/.test(results.found.progress) && results.found.first?.thumb
    && results.found.first?.open && results.found.first.name === foundHead.name && results.found.badge === '1',
    'Funnet must show real progress (1 av 107) and the found head row, got ' + JSON.stringify(results.found));
  // F21-b · Hallazgos reales ANTES de Milepæler; hitos reales del catálogo (sin Knaben/Åseral/Rødløper).
  const achText = results.found.milestoneRows.join(' | ');
  expect(results.found.foundAbove === true && results.found.milestoneRows.length === 9
    && !/Knaben komplett|Åseral komplett|Rødløper komplett/.test(achText)
    && /Sira & Fjell komplett/.test(achText) && /Sentrum komplett/.test(achText) && /Hidra & Andabeløy komplett/.test(achText)
    && /Gyland komplett/.test(achText) && /Kyst & Brufjell komplett/.test(achText)
    && results.found.milestoneRows.every(row => /Oppnådd|\d+ \/ \d+/.test(row))
    && /Oversikt over hva du har funnet/.test(results.found.lead) && !/Sobri/.test(results.found.lead),
    'Funnet must list real finds above real catalog milestones (no fake Knaben/Åseral/Rødløper), got ' + JSON.stringify({ order: results.found.order, rows: results.found.milestoneRows, lead: results.found.lead }));

  // --- 11. Profil: lista plana, subvistas y versión v41 ---
  await browser.evaluate(`document.querySelector('.tab-item[data-route="profil"]').click(), true`);
  await browser.waitFor(`!!document.querySelector('.profile-row')`, 8000);
  await sleep(500);
  results.profile = await browser.evaluate(`(() => ({
    screen: document.getElementById('current-screen-label')?.textContent || '',
    title: document.querySelector('.screen-title')?.textContent || '',
    rows: Array.from(document.querySelectorAll('.profile-row')).map(el => el.getAttribute('data-nav') || el.id),
    labels: Array.from(document.querySelectorAll('.profile-row b')).map(el => el.textContent.trim()),
    guestCta: !!document.getElementById('profile-login'),
    version: document.getElementById('app-version')?.textContent || '',
    versionBottom: Math.round(document.getElementById('app-version')?.getBoundingClientRect().bottom || 0),
    tabTop: Math.round(document.getElementById('tab-bar')?.getBoundingClientRect().top || 0),
    roleAccess: !!document.getElementById('account-role-access'),
    subs: Array.from(document.querySelectorAll('.profile-row .xs')).map(el => el.textContent.trim()),
    body: document.body.innerText
  }))()`);
  expect(results.profile.rows.join(',') === 'innstillinger,konto,om,personvern,profil-install'
    && results.profile.guestCta && results.profile.version === 'Versjon: jernhoder-v45'
    && results.profile.title === 'Mer' && /Mer/.test(results.profile.screen)
    && results.profile.versionBottom <= results.profile.tabTop - 4 && results.profile.roleAccess === false
    && /Språk, ledetråder, kontrast og varsler/.test(results.profile.subs[0] || '')
    && !/pister|Sobri/i.test(results.profile.subs.join(' ') + ' ' + results.profile.body),
    'Mer must keep the flat list (Innstillinger/Konto/Om/Personvern/Installer) with header Mer and v45 footer, got ' + JSON.stringify(results.profile));
  // Instalar: guía breve.
  await browser.evaluate(`document.getElementById('profil-install').click(), true`);
  await sleep(600);
  results.install = await browser.evaluate(`({ open: !!document.getElementById('install-sheet') && !document.getElementById('install-sheet').hidden, steps: document.querySelectorAll('#install-sheet .install-steps li').length })`);
  if (!results.install.open) {
    // Fallback: si beforeinstallprompt no está disponible, la fila debe abrir la guía.
    await sleep(500);
    results.install = await browser.evaluate(`({ open: !!document.getElementById('install-sheet') && !document.getElementById('install-sheet').hidden, steps: document.querySelectorAll('#install-sheet .install-steps li').length })`);
  }
  expect(results.install.open && results.install.steps === 2, 'the Install row should open the 2-step PWA guide, got ' + JSON.stringify(results.install));
  await browser.evaluate(`document.getElementById('install-sheet-ok')?.click(); true`);
  await sleep(350);
  // Innstillinger: idioma y toggles.
  await browser.evaluate(`document.querySelector('.profile-row[data-nav="innstillinger"]').click(), true`);
  await sleep(600);
  results.settings = await browser.evaluate(`({ screen: document.getElementById('current-screen-label')?.textContent || '', title: document.querySelector('.screen-title')?.textContent || '', lang: !!document.querySelector('[data-set-lang="en"]'), hints: !!document.getElementById('toggle-auto-hints'), contrast: !!document.getElementById('toggle-contrast'), alerts: !!document.getElementById('toggle-alerts'), reset: !!document.getElementById('reset-demo-data'), install: !!document.getElementById('settings-install'), gdpr: !!document.getElementById('gdpr-export'), backup: !!document.getElementById('backup-export') })`);
  expect(results.settings.lang && results.settings.hints && results.settings.contrast && results.settings.alerts
    && !results.settings.install && !results.settings.gdpr && !results.settings.backup,
    'Innstillinger should hold language, hints, contrast, alerts and reset only, got ' + JSON.stringify(results.settings));
  await browser.evaluate(`document.querySelector('[data-set-lang="en"]').click(), true`);
  await sleep(550);
  results.en = await browser.evaluate(`({ tabs: Array.from(document.querySelectorAll('.tab-item')).map(t => t.innerText.replace(/\\s+/g, ' ').trim()), title: document.querySelector('.screen-title')?.textContent || '', lang: document.documentElement.lang })`);
  expect(results.en.lang === 'en' && results.en.tabs.map(label => label.replace(/\s*\d+$/, '')).join('|') === 'Explore|Map|Collection|More'
    && results.en.title === 'Settings',
    'switching to EN should translate tabs (More) and Settings, got ' + JSON.stringify(results.en));
  await browser.evaluate(`document.querySelector('[data-set-lang="no"]').click(), true`);
  await sleep(500);
  await browser.evaluate(`document.querySelector('[data-back]').click(), true`);
  await sleep(500);
  // Konto: login/registro, FH-XXXX y respaldo local.
  await browser.evaluate(`document.querySelector('.profile-row[data-nav="konto"]').click(), true`);
  await sleep(600);
  results.konto = await browser.evaluate(`({ screen: document.getElementById('current-screen-label')?.textContent || '', title: document.querySelector('.screen-title')?.textContent || '', login: !!document.getElementById('account-login-open'), register: !!document.getElementById('account-register-open'), transfer: !!document.getElementById('transfer-create'), claim: !!document.getElementById('transfer-claim'), backupExport: !!document.getElementById('backup-export'), backupImport: !!document.getElementById('backup-import') })`);
  expect(results.konto.login && results.konto.register && results.konto.transfer && results.konto.claim
    && results.konto.backupExport && results.konto.backupImport && /Konto og synkronisering/.test(results.konto.title),
    'Konto should hold sign in/up, FH transfer code and local backup, got ' + JSON.stringify(results.konto));
  await browser.evaluate(`document.querySelector('[data-back]').click(), true`);
  await sleep(500);
  // Om: historia + Christian Sunde + patrocinadores + replay.
  await browser.evaluate(`document.querySelector('.profile-row[data-nav="om"]').click(), true`);
  await sleep(600);
  results.om = await browser.evaluate(`({ title: document.querySelector('.screen-title')?.textContent || '', jernhoder: !!document.getElementById('about-jernhoder'), christian: /Christian Sunde/.test(document.getElementById('about-jernhoder')?.innerText || ''), hidden: !!document.getElementById('about-hiddenheads'), sponsor: !!document.getElementById('about-sponsor') && !!document.querySelector('#about-sponsor img'), replay: !!document.getElementById('about-replay') })`);
  expect(results.om.jernhoder && results.om.christian && results.om.hidden && results.om.sponsor && results.om.replay,
    'Om should tell the story (Christian Sunde), supporters and reopen the intro, got ' + JSON.stringify(results.om));
  await browser.evaluate(`document.getElementById('about-replay').click(), true`);
  await sleep(700);
  results.replay = await browser.evaluate(`({ welcome: !!document.querySelector('.welcome-title'), title: document.querySelector('.welcome-title')?.textContent.trim() || '' })`);
  expect(results.replay.welcome && /Skjulte skulpturer/.test(results.replay.title), 'Om → Se introduksjonen should reopen the welcome screen, got ' + JSON.stringify(results.replay));
  await browser.evaluate(`document.getElementById('welcome-start').click(), true`);
  await sleep(600);
  // Personvern (invitado): exportar local; sin borrar cuenta.
  await browser.evaluate(`document.querySelector('.tab-item[data-route="profil"]').click(), true`);
  await sleep(600);
  await browser.evaluate(`document.querySelector('.profile-row[data-nav="personvern"]').click(), true`);
  await sleep(600);
  results.privacy = await browser.evaluate(`({ title: document.querySelector('.screen-title')?.textContent || '', exportBtn: !!document.getElementById('gdpr-export'), deleteBtn: !!document.getElementById('gdpr-delete'), gdpr: !!document.getElementById('gdpr-card') })`);
  expect(results.privacy.exportBtn && !results.privacy.deleteBtn && results.privacy.gdpr && /Personvern/.test(results.privacy.title),
    'guest Personvern should offer local export but no account deletion, got ' + JSON.stringify(results.privacy));
  await browser.evaluate(`document.getElementById('gdpr-export').click(), true`);
  await sleep(600);
  results.localExport = await browser.evaluate(`document.getElementById('toast-pill')?.textContent || ''`);
  expect(/lokale data/i.test(results.localExport), 'guest export should fall back to local data, got ' + JSON.stringify(results.localExport));
  await browser.evaluate(`document.querySelector('[data-back]').click(), true`);
  await sleep(500);

  // --- 12. Cuenta temporal: rol visible + Personvern con export/delete intactos ---
  const created = await api('POST', '/api/admin/users', { name: 'F21 UI', email: gdprEmail, password: gdprPass, role: 'user' }, adminCookie);
  gdprUserId = created.json?.user?.id || null;
  expect(created.status === 201 && Boolean(gdprUserId), 'F21 should create a temporary user for the GDPR flow, got ' + created.status);
  await browser.evaluate(`(async () => { const r = await fetch('/api/auth/login', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: ${JSON.stringify(gdprEmail)}, password: ${JSON.stringify(gdprPass)} }) }); return r.status; })()`);
  await browser.evaluate(`location.reload(); true`);
  await browser.waitFor(`!!document.querySelector('.tab-item[data-route="profil"]')`, 15000);
  await sleep(700);
  await browser.evaluate(`document.querySelector('.tab-item[data-route="profil"]').click(), true`);
  await sleep(700);
  results.logged = await browser.evaluate(`({ role: document.getElementById('account-role')?.getAttribute('data-role') || '', name: document.querySelector('.profile-head b')?.textContent || '', email: /f21-ui-/.test(document.querySelector('.profile-head')?.innerText || ''), guestCta: !!document.getElementById('profile-login'), roleAccess: !!document.getElementById('account-role-access') })`);
  expect(results.logged.role === 'user' && results.logged.email && !results.logged.guestCta && results.logged.roleAccess === false,
    'a normal logged-in user should see name/email/role in Profil with no role shortcuts, got ' + JSON.stringify(results.logged));
  await browser.evaluate(`document.querySelector('.profile-row[data-nav="personvern"]').click(), true`);
  await sleep(650);
  results.loggedPrivacy = await browser.evaluate(`({ exportBtn: !!document.getElementById('gdpr-export'), deleteBtn: !!document.getElementById('gdpr-delete') })`);
  expect(results.loggedPrivacy.exportBtn && results.loggedPrivacy.deleteBtn, 'logged-in Personvern must offer export and delete, got ' + JSON.stringify(results.loggedPrivacy));
  await browser.evaluate(`document.getElementById('gdpr-export').click(), true`);
  await sleep(900);
  results.serverExport = await browser.evaluate(`document.getElementById('toast-pill')?.textContent || ''`);
  expect(/Data lastet ned/.test(results.serverExport), 'logged-in export should come from /api/account/export, got ' + JSON.stringify(results.serverExport));
  await browser.evaluate(`document.getElementById('gdpr-delete').click(), true`);
  await sleep(500);
  results.modal = await browser.evaluate(`(() => { const m = document.getElementById('gdpr-delete-modal'); return { open: !!m && !m.hidden, title: m?.querySelector('#gdpr-delete-title')?.textContent || '', body: m?.querySelector('#gdpr-delete-body')?.textContent || '', password: !!m?.querySelector('#gdpr-delete-password'), confirm: m?.querySelector('#gdpr-delete-confirm')?.textContent || '', cancel: m?.querySelector('#gdpr-delete-cancel')?.textContent || '' }; })()`);
  expect(results.modal.open && /Lukk kontoen permanent/.test(results.modal.title) && /ikke angres/i.test(results.modal.body)
    && results.modal.password && /Lukk kontoen og slett alt/.test(results.modal.confirm) && /Avbryt/.test(results.modal.cancel),
    'the irreversible delete modal must stay explicit, got ' + JSON.stringify(results.modal));
  await browser.evaluate(`(() => { document.getElementById('gdpr-delete-password').value = 'mal'; document.getElementById('gdpr-delete-confirm').click(); return true; })()`);
  await sleep(700);
  results.modalWrong = await browser.evaluate(`({ err: document.getElementById('gdpr-delete-error')?.textContent || '', open: !document.getElementById('gdpr-delete-modal')?.hidden })`);
  expect(results.modalWrong.open && /Feil passord/.test(results.modalWrong.err), 'wrong password must not delete the account, got ' + JSON.stringify(results.modalWrong));
  await browser.evaluate(`(() => { document.getElementById('gdpr-delete-password').value = ${JSON.stringify(gdprPass)}; document.getElementById('gdpr-delete-confirm').click(); return true; })()`);
  const backWelcome = await browser.waitFor(`!!document.querySelector('.welcome-title') && !document.getElementById('gdpr-delete-modal')`, 12000);
  await sleep(700);
  results.closed = await browser.evaluate(`({ welcome: !!document.querySelector('.welcome-title'), guest: !!document.getElementById('welcome-account') })`);
  const authAfter = await browser.evaluate(`fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' }).then(r => r.json())`);
  const relogin = await api('POST', '/api/auth/login', { email: gdprEmail, password: gdprPass });
  expect(backWelcome && results.closed.welcome && results.closed.guest && authAfter && authAfter.authenticated === false && relogin.status === 401,
    'deleting the account must clear the session, return to welcome and block re-login, got ' + JSON.stringify({ closed: results.closed, authAfter, relogin: relogin.status }));
  gdprUserId = null;

  // F21-b · 0 fugas españolas («pister», «Sobri») en fuentes ni artefactos.
  const leakWord = /pister|sobri/i;
  for (const rel of ['src/app-runtime.js', 'src/app.html', 'assets/i18n/en.js', 'assets/i18n/en.json', 'app.html']) {
    const content = readFileSync(join(repo, rel), 'utf8');
    expect(!leakWord.test(content), rel + ' must not contain the Spanish leaks «pister»/«Sobri»');
  }

  // F21-b · El catálogo real no tiene cabezas en Knaben/Åseral/Rødløper: sus hitos no pueden ser regiones.
  const dataZones = Array.from(new Set(data.points.map(point => point.zone)));
  const fakeMilestoneRegions = data.points.filter(point => /Knaben|Åseral|Rødløper/i.test(String(point.zone || '') + ' ' + String(point.region || '')));
  expect(dataZones.length === 5 && fakeMilestoneRegions.length === 0 && data.regions === undefined,
    'the catalog must contain only real Flekkefjord zones (no Knaben/Åseral/Rødløper heads), got ' + JSON.stringify({ zones: dataZones, fake: fakeMilestoneRegions.length }));

  const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
  results.exceptions = exceptions.length;
  expect(exceptions.length === 0, 'f20.test.mjs lanzó ' + exceptions.length + ' excepción(es) JS: ' + exceptions.map(e => e.params?.exceptionDetails?.text || '').join(' | ').slice(0, 300));
} catch (error) {
  expect(false, 'f20.test.mjs falló: ' + (error && error.message ? error.message : String(error)));
} finally {
  try { if (gdprUserId) await api('DELETE', `/api/admin/users/${gdprUserId}`, undefined, adminCookie); } catch {}
  browser.close();
}
process.exit(checks.finish(results) ? 0 : 1);
