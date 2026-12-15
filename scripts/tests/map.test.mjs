// F21 · Mapa limpio (Opción B+): sin cajón permanente, encuadre F16-F18,
// búsqueda siempre visible, filtros bajo demanda, GPS único (44×44) y ficha.
// Usage: node map.test.mjs <file-url-of-app> [port-offset]
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { readFileSync as readFileSyncNode } from 'fs';
import { dirname, extname, join, normalize, relative, resolve, sep } from 'path';
import { fileURLToPath } from 'url';
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..', '..');
const PORT = 9390 + (Number(process.argv[3]) || 0);
const appFile = process.argv[2] ? fileURLToPath(process.argv[2]) : join(repo, 'app.html');
const appPath = '/' + relative(repo, appFile).split(sep).join('/');

const data = JSON.parse(readFileSyncNode(join(repo, 'data', 'jernhoder-verified.json'), 'utf8'));
const previewData = JSON.parse(readFileSyncNode(join(repo, 'data', 'hidden-heads-preview.json'), 'utf8'));
const previewPoints = previewData.points.filter(point => point.collection === 'hidden_head');
const allPoints = data.points.concat(previewPoints);
const totalHeads = data.points.length;
const totalTarget = data.totalTarget || 107;
const allHeads = allPoints.length;
const previewCount = previewPoints.length;
const gylandHeads = data.points.filter(point => point.zone === 'Gyland');
const SEARCH_TERM = 'Gyland';

const haversine = (lat1, lng1, lat2, lng2) => {
  const R = 6371000;
  const rad = deg => (deg * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
const metersNorth = (head, meters) => ({
  lat: Number(head.latitude) + meters / 111320,
  lng: Number(head.longitude)
});
// Pieza aislada: el GPS a 18 m sólo puede apuntar a ella.
const REVEAL_TARGET = data.points[23];
const ISOLATED_TARGET = data.points
  .filter(point => point !== REVEAL_TARGET)
  .map(point => ({
    point,
    gap: Math.min(...data.points.filter(other => other !== point)
      .map(other => haversine(Number(point.latitude), Number(point.longitude), Number(other.latitude), Number(other.longitude))))
  }))
  .sort((a, b) => b.gap - a.gap)[0].point;
const GPS_FIX = { lat: 58.3039, lng: 6.6653, accuracy: 5 };
const GPS_STUB = `
(function () {
  window.__fix = { latitude: ${GPS_FIX.lat}, longitude: ${GPS_FIX.lng}, accuracy: ${GPS_FIX.accuracy} };
  var realGeo = navigator.geolocation;
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: {
      watchPosition: function (ok, error, options) {
        window.__gpsCbs = window.__gpsCbs || [];
        window.__gpsCbs.push(ok);
        window.__gpsCb = ok;
        setTimeout(function () { ok({ coords: window.__fix, timestamp: Date.now() }); }, 50);
        return 42;
      },
      clearWatch: function () {},
      getCurrentPosition: function (ok) { ok({ coords: window.__fix }); }
    }
  });
  Object.defineProperty(navigator, 'permissions', {
    configurable: true,
    value: { query: function () { return Promise.resolve({ state: 'prompt' }); } }
  });
})();
`;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml'
};
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const target = normalize(join(repo, pathname));
    if (!target.startsWith(repo + sep) && target !== repo) { response.writeHead(403).end('forbidden'); return; }
    const body = await readFile(target);
    response.writeHead(200, { 'content-type': MIME[extname(target)] || 'application/octet-stream' });
    response.end(body);
  } catch { response.writeHead(404).end('not found'); }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const base = `http://127.0.0.1:${server.address().port}`;

const checks = createChecks();
const { expect } = checks;
const results = {};
let browser;
const countGlyphs = () => browser.evaluate(`document.querySelectorAll('.search-zone-glyph').length`);
const countBlobs = () => browser.evaluate(`document.querySelectorAll('.search-zone-blob').length`);
const countMarkers = () => browser.evaluate(`document.querySelectorAll('.leaflet-interactive').length`);
async function patchLeaflet() {
  if (!(await browser.waitFor(`!!window.L`, 15000))) return false;
  return browser.evaluate(`(() => {
    if (window.__testMap) return true;
    const real = window.L.map;
    window.L.map = function (...args) { const map = real.apply(this, args); window.__testMap = map; return map; };
    return true;
  })()`);
}
async function openTab(route) {
  await browser.evaluate(`document.querySelector('.tab-item[data-route="${route}"]').click(), true`);
}
async function openMapScreen() {
  await openTab('kart');
  return browser.waitFor(`!!document.querySelector('#app-leaflet-map .leaflet-pane') && document.querySelectorAll('.search-zone-glyph').length === ${allHeads}`, 14000);
}
// F21-e: LOD = manchas orgánicas (zoom >= 15) además de los glifos; lejos sólo glifos.
const readLod = () => browser.evaluate(`(() => {
  const z = window.__testMap ? window.__testMap.getZoom() : null;
  const g = document.querySelectorAll('.search-zone-glyph').length;
  const b = document.querySelectorAll('.search-zone-blob').length;
  return { zoom: z, glyphs: g, blobs: b, near: z != null && z >= 15, matches: z != null && g > 0 && (z >= 15 ? b === g : b === 0), popup: !!document.querySelector('.leaflet-popup-content [data-head-id]') };
})()`);
const waitLod = async () => {
  await browser.waitFor(`(() => { const z = window.__testMap.getZoom(); const g = document.querySelectorAll('.search-zone-glyph').length; const b = document.querySelectorAll('.search-zone-blob').length; return g > 0 && (z >= 15 ? b === g : b === 0); })()`, 10000);
  await sleep(350);
  return readLod();
};
async function setMapZoom(zoom) {
  for (let attempt = 0; attempt < 20; attempt++) {
    const current = await browser.evaluate(`window.__testMap.getZoom()`);
    if (current === zoom) return true;
    await browser.evaluate(`window.__testMap.setZoom(${zoom}, { animate: false }); true`);
    await sleep(180);
  }
  return false;
}
const waitFocusPill = text => browser.waitFor(`(() => { const p = document.getElementById('map-focus-pill'); return p && !p.hidden && (document.getElementById('map-focus-text')?.textContent || '').includes(${JSON.stringify(text)}); })()`, 6000);

try {
  browser = await openBrowser({ url: `${base}${appPath}`, port: PORT, stub: GPS_STUB });
  await browser.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await browser.reload();
  await browser.waitFor(`!!document.querySelector('[data-jump="kart"]')`, 15000);
  await sleep(500);
  expect(await patchLeaflet(), 'app should expose Leaflet before mounting the map');

  // --- 1. Utforsk: 8 tarjetas + Vis más, sin GPS: línea honesta y destacados con foto ---
  await openTab('utforsk');
  await browser.waitFor(`document.querySelectorAll('#head-grid [data-head]').length === 8`, 10000);
  results.explore = await browser.evaluate(`(() => {
    const cards = Array.from(document.querySelectorAll('#head-grid [data-head]'));
    return {
      cards: cards.length,
      hintVisible: !document.getElementById('explore-hint')?.hidden,
      hint: (document.getElementById('explore-hint')?.textContent || '').trim(),
      more: (document.getElementById('explore-more-btn')?.textContent || '').trim(),
      photos: cards.filter(card => card.querySelector('.explore-photo img')).length,
      hearts: cards.filter(card => card.querySelector('[data-save-head]')).length,
      meta: cards.filter(card => card.querySelector('.explore-name') && card.querySelector('.explore-meta')).length,
      fabAbsent: !document.querySelector('.explore-map-fab, #explore-map-btn'),
      fixedInside: Array.from(document.querySelectorAll('.explore-screen *')).filter(el => {
        const s = getComputedStyle(el);
        if (s.position !== 'fixed' || s.display === 'none' || s.visibility === 'hidden') return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
      }).length,
      tabTop: Math.round(document.getElementById('tab-bar')?.getBoundingClientRect().top || 0)
    };
  })()`);
  expect(results.explore.cards === 8 && results.explore.more === `Vis flere (8 av ${allHeads})`,
    'Utforsk should render exactly 8 cards and «Vis flere (8 av N)», got ' + JSON.stringify(results.explore));
  expect(results.explore.hintVisible && /Ingen hoder i nærheten ennå · Utforsk Jernhoder i Flekkefjord/.test(results.explore.hint),
    'without GPS Utforsk should show the honest no-nearby-heads line, got ' + JSON.stringify(results.explore));
  expect(results.explore.photos === 8 && results.explore.hearts === 8 && results.explore.meta === 8,
    'every card should carry photo, name/zone and the ♡ save button, got ' + JSON.stringify(results.explore));
  expect(results.explore.fabAbsent === true && results.explore.fixedInside === 0,
    'Utforsk must have no floating .explore-map-fab (or any fixed overlay over the cards), got ' + JSON.stringify(results.explore));
  await browser.evaluate(`document.getElementById('explore-more-btn').click(), true`);
  await sleep(450);
  results.more = await browser.evaluate(`({ cards: document.querySelectorAll('#head-grid [data-head]').length, more: document.getElementById('explore-more-btn')?.textContent || '', hidden: document.getElementById('explore-more-btn')?.hidden })`);
  expect(results.more.cards === 16 && results.more.more === `Vis flere (16 av ${allHeads})`,
    '«Vis flere» should add 8 more cards, got ' + JSON.stringify(results.more));

  // --- 2. Kart limpio: mapa ≥75 % del espacio, sin cajón permanente, 1 botón GPS ---
  expect(await openMapScreen(), 'map should mount with all glyphs');
  await sleep(900);
  results.map = await browser.evaluate(`(() => {
    const header = document.querySelector('.map-header')?.getBoundingClientRect();
    const stage = document.querySelector('.map-stage')?.getBoundingClientRect();
    const map = document.getElementById('app-leaflet-map')?.getBoundingClientRect();
    const tab = document.getElementById('tab-bar')?.getBoundingClientRect();
    const gps = document.getElementById('map-gps-btn')?.getBoundingClientRect();
    const layer = document.getElementById('toggle-map-layer')?.getBoundingClientRect();
    const available = header && tab ? tab.top - header.bottom : 0;
    const visibleMap = header && stage && tab ? Math.min(stage.bottom, tab.top) - stage.top : 0;
    return {
      sheet: !!document.getElementById('draggable-sheet'),
      bottomSheets: document.querySelectorAll('.bottom-sheet').length,
      header: Math.round(header?.height || 0),
      stage: Math.round(stage?.height || 0),
      map: Math.round(map?.height || 0),
      available: Math.round(available),
      visibleMap: Math.round(visibleMap),
      ratioAvailable: available ? +(visibleMap / available).toFixed(3) : 0,
      ratioViewport: +(Math.round(map?.height || 0) / 844).toFixed(3),
      gpsButtons: document.querySelectorAll('#map-gps-controls button').length,
      offButton: !!document.getElementById('map-gps-off'),
      gps: gps ? { w: Math.round(gps.width), h: Math.round(gps.height), bottom: Math.round(gps.bottom), aria: document.getElementById('map-gps-btn')?.getAttribute('aria-label') } : null,
      layer: layer ? { w: Math.round(layer.width), h: Math.round(layer.height), bottom: Math.round(layer.bottom) } : null,
      tabTop: Math.round(tab?.top || 0),
      searchVisible: !!document.getElementById('map-search-input') && document.getElementById('map-search-input').getBoundingClientRect().width > 300,
      headerH: Math.round(header?.height || 0),
      rows: document.querySelector('.map-header')?.children.length || 0,
      rowClasses: Array.from(document.querySelector('.map-header')?.children || []).map(el => el.className),
      submit: !!document.getElementById('map-search-submit'),
      verified: !!document.getElementById('verified-count'),
      clearHidden: document.getElementById('map-search-clear')?.hidden,
      clearDisplay: getComputedStyle(document.getElementById('map-search-clear')).display,
      chips: Array.from(document.querySelectorAll('.map-chips-row .chip')).map(el => (el.innerText || '').trim()),
      chipsScroll: (() => { const r = document.querySelector('.map-chips-row'); return r ? { scrollW: r.scrollWidth, clientW: r.clientWidth, canScroll: r.scrollWidth > r.clientWidth, overflowX: getComputedStyle(r).overflowX } : null; })(),
      docOverflowX: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
      fabs: document.querySelectorAll('.map-fab-stack button').length
    };
  })()`);
  expect(!results.map.sheet && results.map.bottomSheets === 0,
    'the permanent bottom drawer must be gone from the map, got ' + JSON.stringify(results.map));
  expect(results.map.ratioAvailable >= 0.75 && results.map.ratioViewport >= 0.75,
    'the map must occupy ≥75 % of the space between header and tab bar, got ' + JSON.stringify(results.map));
  expect(results.map.gpsButtons === 1 && !results.map.offButton && results.map.gps && results.map.gps.w === 44 && results.map.gps.h === 44
    && results.map.gps.aria === 'Slå på GPS' && results.map.gps.bottom <= results.map.tabTop - 8,
    'the map must have ONE 44×44 GPS button with margin above the tab bar and no second × button, got ' + JSON.stringify(results.map));
  expect(results.map.layer && results.map.layer.w === 44 && results.map.layer.h === 44 && results.map.layer.bottom <= results.map.tabTop - 8
    && results.map.searchVisible && results.map.chips.join('|') === 'Alle|Nærmest|Jernhoder|Ikke funnet|Filtre'
    && results.map.docOverflowX === 0 && results.map.chipsScroll && results.map.chipsScroll.overflowX === 'auto',
    'the map needs a 44×44 layers button, always-visible search and one horizontally scrollable chips row (Alle|Nærmest|Jernhoder|Ikke funnet|Filtre) with no page overflow, got ' + JSON.stringify(results.map));
  expect(results.map.fabs === 2, 'floating controls should be layers + GPS only, got ' + JSON.stringify(results.map.fabs));
  // F21-c · Cabecera de 2 filas compacta (≤108 px), sin lupa exterior, sin 2/107 y × oculto.
  expect(results.map.headerH <= 108 && results.map.headerH <= 112 && results.map.rows === 2
    && results.map.rowClasses.join('|') === 'map-search-row|map-chips-row' && !results.map.submit && !results.map.verified
    && results.map.clearHidden === true && results.map.clearDisplay === 'none',
    'Kart header must be two compact rows (≤108 px) with no circular search button, no 2/107 pill and the × hidden, got ' + JSON.stringify(results.map));

  // --- 3. LOD y filtros: colección/estado/zona siempre resaltan, nunca ocultan ---
  expect(await setMapZoom(15), 'zoom 15 should apply');
  await sleep(800);
  results.lod = await browser.evaluate(`({ glyphs: document.querySelectorAll('.search-zone-glyph').length, blobs: document.querySelectorAll('.search-zone-blob').length, markers: document.querySelectorAll('.leaflet-interactive').length, verifiedPill: !!document.getElementById('verified-count') })`);
  expect(results.lod.glyphs === allHeads && results.lod.blobs === allHeads && results.lod.markers === allHeads && results.lod.verifiedPill === false,
    'near LOD should draw 110 blobs + 110 glyphs with no 2/107 pill on the map, got ' + JSON.stringify(results.lod));
  await setMapZoom(13.25);
  await sleep(500);
  // Colección Jernhoder (chip superior) resalta y atenúa; nunca borra.
  await browser.evaluate(`document.querySelector('.map-chips-row [data-map-collection="jernhode"]').click(), true`);
  await sleep(900);
  results.collectionFocus = await browser.evaluate(`(() => ({ glyphs: document.querySelectorAll('.search-zone-glyph').length, dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length, pillHidden: document.getElementById('map-focus-pill')?.hidden, pill: document.getElementById('map-focus-text')?.textContent || '', filterChip: (document.getElementById('map-filters-btn')?.innerText || '').trim() }))()`);
  expect(results.collectionFocus.glyphs === allHeads && results.collectionFocus.dimmed === previewCount && results.collectionFocus.pillHidden === true
    && results.collectionFocus.pill === '' && results.collectionFocus.filterChip === 'Filtre',
    'Jernhoder chip must dim the other collection with NO duplicate focus pill and NO Filtre (1), got ' + JSON.stringify(results.collectionFocus));
  results.lodFilters = {};
  results.lodFilters.jernhoder = await waitLod();
  expect(results.lodFilters.jernhoder.matches, 'LOD must follow map.getZoom() after the Jernhoder chip fit, got ' + JSON.stringify(results.lodFilters.jernhoder));
  await browser.evaluate(`document.querySelector('.map-chips-row [data-map-collection="Alle"]').click(), true`);
  await sleep(800);
  results.lodFilters.collectionAlle = await waitLod();
  expect(results.lodFilters.collectionAlle.matches, 'LOD must stay consistent after returning the collection to Alle, got ' + JSON.stringify(results.lodFilters.collectionAlle));
  // «Ikke funnet» también es un chip visible: sin pastilla duplicada ni contador.
  await browser.evaluate(`document.querySelector('.map-chips-row [data-status="Ikke funnet"]').click(), true`);
  await sleep(1000);
  results.notFoundChip = await browser.evaluate(`({ chipActive: document.querySelector('.map-chips-row [data-status="Ikke funnet"]')?.classList.contains('active'), focusHidden: document.getElementById('map-focus-pill')?.hidden, filterChip: (document.getElementById('map-filters-btn')?.innerText || '').trim(), highlighted: document.querySelectorAll('.search-zone-glyph.is-highlighted').length })`);
  expect(results.notFoundChip.chipActive && results.notFoundChip.focusHidden === true && results.notFoundChip.filterChip === 'Filtre'
    && results.notFoundChip.highlighted === allHeads,
    '«Ikke funnet» chip must filter without a duplicate pill or Filtre (1), got ' + JSON.stringify(results.notFoundChip));
  results.lodFilters.notFound = await waitLod();
  expect(results.lodFilters.notFound.matches, 'LOD must follow map.getZoom() after the «Ikke funnet» chip fit, got ' + JSON.stringify(results.lodFilters.notFound));
  await browser.evaluate(`document.querySelector('.map-chips-row [data-status="Ikke funnet"]').click(), true`);
  await sleep(800);
  // Panel de filtros bajo demanda: colección HiddenHeads oculta la fila de zonas (<2 zonas).
  await browser.evaluate(`document.getElementById('map-filters-btn').click(), true`);
  await sleep(500);
  results.filterPanel = await browser.evaluate(`(() => {
    const sheet = document.getElementById('filter-sheet');
    return {
      open: !!sheet && !sheet.hidden,
      labels: Array.from(sheet?.querySelectorAll('.filter-label') || []).map(el => el.textContent.trim()),
      zones: Array.from(sheet?.querySelectorAll('#map-zone-chips [data-map-zone]') || []).map(el => el.dataset.mapZone),
      zoneGroupHidden: sheet?.querySelector('#filter-zone-group')?.hidden,
      apply: sheet?.querySelector('#filter-apply')?.textContent || ''
    };
  })()`);
  expect(results.filterPanel.open && results.filterPanel.labels.join('|') === 'Kolleksjon|Status|Adkomst|Område'
    && results.filterPanel.zones.includes('Gyland') && results.filterPanel.zones.includes('Alle')
    && results.filterPanel.zoneGroupHidden === false,
    'the on-demand filter panel should expose collection/status/access/dynamic zones, got ' + JSON.stringify(results.filterPanel));
  await browser.evaluate(`document.querySelector('#filter-sheet [data-map-collection="hidden_head"]').click(), true`);
  await sleep(500);
  results.hiddenFilter = await browser.evaluate(`(() => ({ zoneGroupHidden: document.getElementById('filter-zone-group')?.hidden, zonesHidden: document.getElementById('map-zone-chips')?.hidden, apply: document.getElementById('filter-apply')?.textContent || '' }))()`);
  expect(results.hiddenFilter.zoneGroupHidden === true && results.hiddenFilter.zonesHidden === true && results.hiddenFilter.apply.includes(String(previewCount)),
    'HiddenHeads (<2 zones) must hide the zone group in the panel, got ' + JSON.stringify(results.hiddenFilter));
  await browser.evaluate(`document.getElementById('filter-apply').click(), true`);
  await sleep(1100);
  results.hiddenFocus = await browser.evaluate(`(() => ({ glyphs: document.querySelectorAll('.search-zone-glyph').length, highlighted: document.querySelectorAll('.search-zone-glyph.is-highlighted').length, pill: document.getElementById('map-focus-text')?.textContent || '', pillHidden: document.getElementById('map-focus-pill')?.hidden, filterChip: (document.getElementById('map-filters-btn')?.innerText || '').trim(), searchPillHidden: document.getElementById('map-search-pill')?.hidden, panelHidden: document.getElementById('filter-sheet')?.hidden }))()`);
  expect(results.hiddenFocus.glyphs === allHeads && results.hiddenFocus.highlighted === previewCount && results.hiddenFocus.panelHidden
    && results.hiddenFocus.pillHidden === false && results.hiddenFocus.filterChip === 'Filtre (1)' && results.hiddenFocus.searchPillHidden === true,
    'HiddenHeads panel filter should highlight 7 glyphs, mark Filtre (1) and show a single focus pill, got ' + JSON.stringify(results.hiddenFocus));
  await browser.evaluate(`document.getElementById('map-focus-clear').click(), true`);
  await sleep(700);
  // Zona Gyland: el encuadre F16 sigue funcionando sin cajón inferior.
  await browser.evaluate(`document.getElementById('map-filters-btn').click(), true`);
  await sleep(450);
  await browser.evaluate(`document.getElementById('filter-clear').click(), true`);
  await sleep(350);
  await browser.evaluate(`document.querySelector('#filter-sheet [data-map-zone="Gyland"]').click(), true`);
  await sleep(350);
  await browser.evaluate(`document.getElementById('filter-apply').click(), true`);
  const gylandFramed = await browser.waitFor(`(() => {
    const map = window.__testMap;
    if (!map) return false;
    const bounds = map.getBounds();
    return ${JSON.stringify(gylandHeads.map(head => [head.latitude, head.longitude]))}.every(([lat, lng]) => bounds.contains([lat, lng]));
  })()`, 8000);
  await sleep(500);
  results.zoneFocus = await browser.evaluate(`(() => ({
    glyphs: document.querySelectorAll('.search-zone-glyph').length,
    highlighted: document.querySelectorAll('.search-zone-glyph.is-highlighted').length,
    dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length,
    pill: document.getElementById('map-focus-text')?.textContent || '',
    zoom: window.__testMap?.getZoom()
  }))()`);
  expect(gylandFramed && results.zoneFocus.glyphs === allHeads && results.zoneFocus.highlighted === gylandHeads.length
    && results.zoneFocus.pill.includes('Gyland'),
    'zone Gyland should frame its heads and highlight only them (F16), got ' + JSON.stringify(results.zoneFocus));
  results.lodFilters.zone = await waitLod();
  expect(results.lodFilters.zone.matches, 'LOD must follow map.getZoom() after applying the Gyland zone filter, got ' + JSON.stringify(results.lodFilters.zone));
  // F21-e: con la zona activa, forzar zoom cercano debe pintar las manchas grandes.
  await setMapZoom(16);
  results.lodFilters.zoneNear = await waitLod();
  expect(results.lodFilters.zoneNear.near === true && results.lodFilters.zoneNear.matches && results.lodFilters.zoneNear.blobs === allHeads,
    'at zoom 16 with a zone filter the markers must use the near LOD (blobs = glyphs), got ' + JSON.stringify(results.lodFilters.zoneNear));
  await browser.evaluate(`document.getElementById('map-focus-clear').click(), true`);
  await sleep(800);
  results.lodFilters.all = await waitLod();
  expect(results.lodFilters.all.matches, 'after «Nullstill»/Alle the LOD must still follow the current zoom, got ' + JSON.stringify(results.lodFilters.all));

  // --- 4. GPS único: encender → centrar → apagar; mapa movido → recentrar → apagar ---
  await browser.evaluate(`window.__fix = { latitude: ${GPS_FIX.lat}, longitude: ${GPS_FIX.lng}, accuracy: 5 }; true`);
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  const gpsOn = await browser.waitFor(`(() => { const c = document.getElementById('map-gps-controls'); return c?.dataset.state === 'active' && c?.dataset.centered === 'true'; })()`, 12000);
  await sleep(450);
  results.gpsOn = await browser.evaluate(`(() => { const c = document.getElementById('map-gps-controls'); const btn = document.getElementById('map-gps-btn'); return { state: c?.dataset.state, centered: c?.dataset.centered, buttons: c?.querySelectorAll('button').length, offExists: !!document.getElementById('map-gps-off'), aria: btn?.getAttribute('aria-label'), status: document.getElementById('map-gps-status')?.textContent }; })()`);
  expect(gpsOn && results.gpsOn.state === 'active' && results.gpsOn.centered === 'true' && results.gpsOn.buttons === 1
    && !results.gpsOn.offExists && results.gpsOn.aria === 'Slå av GPS' && results.gpsOn.status === 'GPS på',
    'turning GPS on should center and turn the single button into «Slå av GPS», got ' + JSON.stringify(results.gpsOn));
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  const gpsOff = await browser.waitFor(`document.getElementById('map-gps-controls')?.dataset.state === 'off'`, 8000);
  await sleep(400);
  results.gpsOff = await browser.evaluate(`({ state: document.getElementById('map-gps-controls')?.dataset.state, aria: document.getElementById('map-gps-btn')?.getAttribute('aria-label'), buttons: document.querySelectorAll('#map-gps-controls button').length })`);
  expect(gpsOff && results.gpsOff.state === 'off' && results.gpsOff.aria === 'Slå på GPS' && results.gpsOff.buttons === 1,
    'tapping the centered button should turn GPS off cleanly, got ' + JSON.stringify(results.gpsOff));
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  await browser.waitFor(`(() => { const c = document.getElementById('map-gps-controls'); return c?.dataset.state === 'active' && c?.dataset.centered === 'true'; })()`, 12000);
  await sleep(450);
  await browser.evaluate(`window.__testMap.panBy([170, 40], { animate: false }); true`);
  await browser.waitFor(`document.getElementById('map-gps-controls')?.dataset.centered === 'false'`, 6000);
  await sleep(350);
  results.gpsMoved = await browser.evaluate(`({ aria: document.getElementById('map-gps-btn')?.getAttribute('aria-label'), centered: document.getElementById('map-gps-controls')?.dataset.centered, state: document.getElementById('map-gps-controls')?.dataset.state })`);
  expect(results.gpsMoved.state === 'active' && results.gpsMoved.centered === 'false' && results.gpsMoved.aria === 'Min posisjon',
    'after panning the map the GPS button should read «Min posisjon», got ' + JSON.stringify(results.gpsMoved));
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  await browser.waitFor(`document.getElementById('map-gps-controls')?.dataset.centered === 'true'`, 8000);
  await sleep(500);
  results.gpsRecentered = await browser.evaluate(`({ aria: document.getElementById('map-gps-btn')?.getAttribute('aria-label'), centered: document.getElementById('map-gps-controls')?.dataset.centered })`);
  expect(results.gpsRecentered.centered === 'true' && results.gpsRecentered.aria === 'Slå av GPS',
    'the first tap on a moved map should recenter, got ' + JSON.stringify(results.gpsRecentered));
  await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
  await browser.waitFor(`document.getElementById('map-gps-controls')?.dataset.state === 'off'`, 8000);
  await sleep(350);
  results.gpsOffAgain = await browser.evaluate(`({ state: document.getElementById('map-gps-controls')?.dataset.state, aria: document.getElementById('map-gps-btn')?.getAttribute('aria-label') })`);
  expect(results.gpsOffAgain.state === 'off' && results.gpsOffAgain.aria === 'Slå på GPS',
    'the second tap after recentering should turn GPS off, got ' + JSON.stringify(results.gpsOffAgain));

  // F21-c · Nærmest: GPS apagado → lo enciende, encuadra las 5 cabezas más cercanas y marca el chip
  // sin pastilla duplicada ni Filtre (1).
  const nearestToFix = allPoints
    .map(point => ({ id: String(point.id), meters: haversine(GPS_FIX.lat, GPS_FIX.lng, Number(point.latitude), Number(point.longitude)) }))
    .sort((a, b) => a.meters - b.meters)
    .slice(0, 5);
  await browser.evaluate(`window.__fix = { latitude: ${GPS_FIX.lat}, longitude: ${GPS_FIX.lng}, accuracy: 5 }; true`);
  await browser.evaluate(`document.getElementById('map-near-chip').click(), true`);
  const nearChipOn = await browser.waitFor(`(() => { const chip = document.getElementById('map-near-chip'); const c = document.getElementById('map-gps-controls'); return chip?.classList.contains('active') && c?.dataset.state === 'active'; })()`, 12000);
  await sleep(1500);
  results.nearChip = await browser.evaluate(`(() => {
    const bounds = window.__testMap ? window.__testMap.getBounds() : null;
    const chip = document.getElementById('map-near-chip');
    const focus = document.getElementById('map-focus-pill');
    const search = document.getElementById('map-search-pill');
    return {
      active: chip?.classList.contains('active'), aria: chip?.getAttribute('aria-pressed'), text: (chip?.innerText || '').trim(),
      gpsState: document.getElementById('map-gps-controls')?.dataset.state,
      filterChip: (document.getElementById('map-filters-btn')?.innerText || '').trim(),
      focusHidden: focus?.hidden, searchPillHidden: search?.hidden,
      visiblePills: [search, focus].filter(el => el && !el.hidden).length,
      dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length,
      bounds: bounds ? { south: bounds.getSouth(), west: bounds.getWest(), north: bounds.getNorth(), east: bounds.getEast() } : null,
      center: window.__testMap ? [window.__testMap.getCenter().lat, window.__testMap.getCenter().lng] : null
    };
  })()`);
  const nearestInside = results.nearChip.bounds ? nearestToFix.every(entry => {
    const point = allPoints.find(p => String(p.id) === entry.id);
    const lat = Number(point.latitude), lng = Number(point.longitude);
    return lat >= results.nearChip.bounds.south && lat <= results.nearChip.bounds.north && lng >= results.nearChip.bounds.west && lng <= results.nearChip.bounds.east;
  }) : false;
  expect(nearChipOn && results.nearChip.active === true && results.nearChip.aria === 'true' && results.nearChip.text === 'Nærmest'
    && results.nearChip.gpsState === 'active' && results.nearChip.filterChip === 'Filtre'
    && results.nearChip.focusHidden === true && results.nearChip.searchPillHidden === true && results.nearChip.visiblePills === 0
    && results.nearChip.dimmed === 0 && nearestInside,
    'Nærmest must turn GPS on, fit the 5 nearest heads, mark the chip and show no duplicate pill/Filtre (1), got ' + JSON.stringify({ nearChip: results.nearChip, nearestToFix }));
  await browser.evaluate(`document.getElementById('map-near-chip').click(), true`);
  await sleep(650);
  results.nearChipOff = await browser.evaluate(`({ active: document.getElementById('map-near-chip')?.classList.contains('active'), aria: document.getElementById('map-near-chip')?.getAttribute('aria-pressed'), gpsState: document.getElementById('map-gps-controls')?.dataset.state })`);
  expect(results.nearChipOff.active === false && results.nearChipOff.aria === 'false' && results.nearChipOff.gpsState === 'active',
    'tapping Nærmest again should unmark the chip without killing GPS, got ' + JSON.stringify(results.nearChipOff));
  // Deja GPS apagado para el resto de la búsqueda/ficha.
  for (let i = 0; i < 4; i++) {
    const st = await browser.evaluate(`document.getElementById('map-gps-controls')?.dataset.state`);
    if (st === 'off') break;
    await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
    await sleep(900);
  }

  // F21-e (síntoma real): popup abierto en zoom lejano; al acercar el mapa con el popup
  // abierto el LOD debe pasar a manchas grandes SIN cerrar la ficha ni pulsar Let her.
  await setMapZoom(13.5);
  await sleep(650);
  await browser.evaluate(`(() => { const g = document.querySelector('.search-zone-glyph'); const r = g.getBoundingClientRect(); g.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); return true; })()`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-head-id]')`, 10000);
  await sleep(900);
  results.farPopupLod = await readLod();
  expect(results.farPopupLod.popup === true && results.farPopupLod.near === false && results.farPopupLod.blobs === 0,
    'the far-zoom popup should start in far LOD (no blobs) before zooming in, got ' + JSON.stringify(results.farPopupLod));
  await setMapZoom(16);
  await browser.waitFor(`(() => { const z = window.__testMap.getZoom(); const g = document.querySelectorAll('.search-zone-glyph').length; const b = document.querySelectorAll('.search-zone-blob').length; return z >= 15 && g > 0 && b === g; })()`, 10000);
  await sleep(800);
  results.popupZoomLod = await readLod();
  expect(results.popupZoomLod.popup === true && results.popupZoomLod.near === true && results.popupZoomLod.matches === true
    && results.popupZoomLod.blobs === results.popupZoomLod.glyphs && results.popupZoomLod.blobs > 0,
    'zooming in with the popup open must update the markers to near LOD without closing the ficha, got ' + JSON.stringify(results.popupZoomLod));
  await browser.evaluate(`document.querySelector('.leaflet-popup-close-button')?.click(); true`);
  await sleep(900);
  results.popupClosedLod = await readLod();
  expect(results.popupClosedLod.popup === false && results.popupClosedLod.near === true && results.popupClosedLod.matches === true
    && results.popupClosedLod.blobs === results.popupClosedLod.glyphs,
    'closing the popup at near zoom must keep the near LOD (blobs = glyphs), got ' + JSON.stringify(results.popupClosedLod));

  // --- 5. Buscador siempre visible: local, extrajero (Stavanger) y volver ---
  await browser.evaluate(`(() => { const i = document.getElementById('map-search-input'); i.focus(); i.value = ${JSON.stringify(SEARCH_TERM)}; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); return true; })()`);
  const localPill = await browser.waitFor(`(() => { const p = document.getElementById('map-search-pill'); return p && !p.hidden && (document.getElementById('map-search-pill-text')?.textContent || '').includes(${JSON.stringify(SEARCH_TERM)}); })()`, 8000);
  await sleep(700);
  results.localSearch = await browser.evaluate(`({ pill: document.getElementById('map-search-pill-text')?.textContent || '', glyphs: document.querySelectorAll('.search-zone-glyph').length, focusHidden: document.getElementById('map-focus-pill')?.hidden, visiblePills: [document.getElementById('map-search-pill'), document.getElementById('map-focus-pill')].filter(el => el && !el.hidden).length })`);
  expect(localPill && results.localSearch.glyphs === allHeads && results.localSearch.focusHidden === true && results.localSearch.visiblePills === 1,
    'local map search should land on Gyland heads with ONE pill (no focus pill), got ' + JSON.stringify(results.localSearch));
  await browser.evaluate(`document.getElementById('map-search-pill-close')?.click(); true`);
  await sleep(600);
  await browser.evaluate(`document.querySelector('.map-chips-row [data-map-collection="Alle"]').click(), true`);
  await sleep(700);
  // F21-c · Buscar Sira: una sola pastilla «Sira · Jernhoder», 12 px bajo la cabecera y 0 solape con los chips.
  await browser.evaluate(`(() => { const i = document.getElementById('map-search-input'); i.focus(); i.value = 'Sira'; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(250);
  results.siraTyped = await browser.evaluate(`({ clearHidden: document.getElementById('map-search-clear')?.hidden, clearDisplay: getComputedStyle(document.getElementById('map-search-clear')).display })`);
  expect(results.siraTyped.clearHidden === false && results.siraTyped.clearDisplay !== 'none', 'map search × must show while typing, got ' + JSON.stringify(results.siraTyped));
  await browser.evaluate(`document.getElementById('map-search-input').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); true`);
  const siraReady = await browser.waitFor(`(() => { const p = document.getElementById('map-search-pill'); return p && !p.hidden && /Sira/.test(document.getElementById('map-search-pill-text')?.textContent || ''); })()`, 8000);
  await sleep(600);
  results.sira = await browser.evaluate(`(() => {
    const sp = document.getElementById('map-search-pill');
    const fp = document.getElementById('map-focus-pill');
    const header = document.querySelector('.map-header');
    const chips = document.querySelector('.map-chips-row');
    const sr = sp?.getBoundingClientRect();
    const cr = chips?.getBoundingClientRect();
    const hr = header?.getBoundingClientRect();
    return {
      pillText: document.getElementById('map-search-pill-text')?.textContent || '',
      focusHidden: fp?.hidden, visiblePills: [sp, fp].filter(el => el && !el.hidden).length,
      gapHeader: sr && hr ? Math.round(sr.top - hr.bottom) : null,
      gapChips: sr && cr ? Math.round(sr.top - cr.bottom) : null,
      overlapChips: sr && cr ? Math.round(Math.max(0, Math.min(sr.bottom, cr.bottom) - Math.max(sr.top, cr.top))) : 0,
      clearHidden: document.getElementById('map-search-clear')?.hidden, input: document.getElementById('map-search-input')?.value
    };
  })()`);
  expect(siraReady && /Sira · Jernhoder/.test(results.sira.pillText) && results.sira.focusHidden === true && results.sira.visiblePills === 1
    && results.sira.gapHeader >= 10 && results.sira.gapChips >= 10 && results.sira.overlapChips === 0
    && results.sira.clearHidden === true && results.sira.input === '',
    'Sira search must show ONE «Sira · Jernhoder» pill, ≥10 px below header/chips and 0 overlap, got ' + JSON.stringify(results.sira));
  await browser.evaluate(`document.getElementById('map-search-pill-close')?.click(); true`);
  await sleep(600);
  await browser.evaluate(`document.querySelector('.map-chips-row [data-map-collection="Alle"]').click(), true`);
  await sleep(600);
  await browser.evaluate(`(() => {
    const original = window.fetch;
    window.fetch = function (url) {
      const href = String(url && url.url ? url.url : url);
      if (href.indexOf('nominatim.openstreetmap.org') !== -1) {
        return Promise.resolve(new Response(JSON.stringify([{ lat: '58.9699756', lon: '5.7331073', display_name: 'Stavanger, Rogaland, Norway', boundingbox: ['58.79', '59.06', '5.5', '5.9'] }]), { status: 200, headers: { 'Content-Type': 'application/json' } }));
      }
      return original.apply(this, arguments);
    };
    const i = document.getElementById('map-search-input');
    i.value = 'Stavanger';
    i.dispatchEvent(new Event('input', { bubbles: true }));
    i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    return true;
  })()`);
  const noticeShown = await browser.waitFor(`(() => { const n = document.getElementById('map-search-notice'); return n && !n.hidden; })()`, 9000);
  await sleep(400);
  results.globalSearch = await browser.evaluate(`({ notice: !document.getElementById('map-search-notice')?.hidden, title: document.getElementById('map-search-notice-title')?.textContent || '', glyphs: document.querySelectorAll('.search-zone-glyph').length, searchVisible: document.getElementById('map-search-input')?.getBoundingClientRect().width > 300, focusHidden: document.getElementById('map-focus-pill')?.hidden, searchPillHidden: document.getElementById('map-search-pill')?.hidden, overlays: [document.getElementById('map-search-notice'), document.getElementById('map-search-pill'), document.getElementById('map-focus-pill')].filter(el => el && !el.hidden).length })`);
  expect(noticeShown && results.globalSearch.notice && /Stavanger/.test(results.globalSearch.title) && results.globalSearch.searchVisible
    && results.globalSearch.focusHidden === true && results.globalSearch.searchPillHidden === true && results.globalSearch.overlays === 1,
    'a city without heads should show ONE honest notice with no stacked pills, got ' + JSON.stringify(results.globalSearch));
  await browser.evaluate(`document.getElementById('map-search-nearest').click(), true`);
  await browser.waitFor(`document.getElementById('map-search-notice').hidden`, 7000);
  await sleep(1000);
  await browser.evaluate(`document.getElementById('map-focus-clear')?.click(); true`);
  await sleep(500);

  // --- 6. Ficha bajo demanda + salto limpio F17 ---
  await openTab('utforsk');
  await browser.waitFor(`document.querySelectorAll('#head-grid [data-head]').length === 8`, 9000);
  // Búsqueda pegajosa escrita antes de saltar: el salto debe limpiarla.
  await browser.evaluate(`(() => { const i = document.getElementById('search-input'); i.value = 'Hidra'; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await sleep(500);
  const firstCard = await browser.evaluate(`({ id: document.querySelector('#head-grid [data-head]')?.dataset.head || '', name: document.querySelector('#head-grid .explore-name')?.textContent || '' })`);
  await browser.evaluate(`document.querySelector('#head-grid [data-head]').click(), true`);
  const popupReady = await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-head-id]')`, 12000);
  await sleep(900);
  results.ficha = await browser.evaluate(`(() => {
    const popup = document.querySelector('.leaflet-popup-content');
    const card = popup?.querySelector('[data-head-id]');
    const wrap = document.querySelector('.leaflet-popup-content-wrapper')?.getBoundingClientRect();
    const stack = document.querySelector('.map-fab-stack');
    const stackRect = stack?.getBoundingClientRect();
    const style = stack ? getComputedStyle(stack) : null;
    const overlap = style && style.display !== 'none' && wrap && stackRect
      ? Math.max(0, Math.min(wrap.right, stackRect.right) - Math.max(wrap.left, stackRect.left)) * Math.max(0, Math.min(wrap.bottom, stackRect.bottom) - Math.max(wrap.top, stackRect.top))
      : 0;
    return {
      screen: document.getElementById('current-screen-label')?.textContent || '',
      headId: card?.getAttribute('data-head-id') || '',
      name: popup?.querySelector('.head-popup-name')?.textContent || '',
      zone: popup?.querySelector('.head-popup-zone')?.textContent || '',
      photo: !!popup?.querySelector('.head-popup-thumb img'),
      hike: !!popup?.querySelector('[data-hike-head]'),
      save: !!popup?.querySelector('[data-save-head]'),
      close: !!document.querySelector('.leaflet-popup-close-button'),
      fabDisplay: style ? style.display : '',
      overlap: Math.round(overlap),
      dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length,
      focusPillHidden: document.getElementById('map-focus-pill')?.hidden,
      glyphs: document.querySelectorAll('.search-zone-glyph').length,
      blobs: document.querySelectorAll('.search-zone-blob').length,
      zoom: window.__testMap ? window.__testMap.getZoom() : null,
      popupOpen: !!document.querySelector('.leaflet-popup-content [data-head-id]'),
      mapCenter: window.__testMap ? [window.__testMap.getCenter().lat, window.__testMap.getCenter().lng] : null
    };
  })()`);
  const expectedHead = allPoints.find(point => String(point.id) === firstCard.id);
  expect(popupReady && results.ficha.screen.startsWith('03') && results.ficha.headId === firstCard.id && results.ficha.photo
    && results.ficha.hike && results.ficha.save && results.ficha.close
    && results.ficha.fabDisplay === 'none' && results.ficha.overlap === 0
    && results.ficha.dimmed === 0 && results.ficha.focusPillHidden === true && results.ficha.glyphs === allHeads
    && results.ficha.popupOpen === true && results.ficha.zoom >= 15 && results.ficha.blobs === results.ficha.glyphs && results.ficha.blobs > 0,
    'the on-demand ficha should open clean with the near LOD (blobs = glyphs at zoom >= 15, popup open, no Let her needed), got ' + JSON.stringify(results.ficha));
  expect(expectedHead && results.ficha.mapCenter
    && Math.abs(results.ficha.mapCenter[0] - Number(expectedHead.latitude)) <= 0.01
    && Math.abs(results.ficha.mapCenter[1] - Number(expectedHead.longitude)) <= 0.01,
    'clean jump should center the map on the tapped head (F17), got ' + JSON.stringify({ expected: expectedHead, got: results.ficha.mapCenter }));
  // ♡ en la ficha: guardar y quitar sin salir del mapa.
  await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-save-head]').click(), true`);
  await sleep(500);
  results.fichaSave = await browser.evaluate(`({ label: document.querySelector('.leaflet-popup-content [data-save-label]')?.textContent || '', pressed: document.querySelector('.leaflet-popup-content [data-save-head]')?.getAttribute('aria-pressed'), saved: (JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').bucketlist || []).length })`);
  expect(results.fichaSave.label === 'Lagret' && results.fichaSave.pressed === 'true' && results.fichaSave.saved === 1,
    'the ficha ♡ should save the head, got ' + JSON.stringify(results.fichaSave));
  await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-save-head]').click(), true`);
  await sleep(450);
  results.fichaUnsave = await browser.evaluate(`({ label: document.querySelector('.leaflet-popup-content [data-save-label]')?.textContent || '', pressed: document.querySelector('.leaflet-popup-content [data-save-head]')?.getAttribute('aria-pressed'), saved: (JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').bucketlist || []).length })`);
  expect(results.fichaUnsave.label === 'Lagre' && results.fichaUnsave.pressed === 'false',
    'tapping ♡ again should unsave, got ' + JSON.stringify(results.fichaUnsave));
  await browser.evaluate(`document.querySelector('.leaflet-popup-close-button').click(), true`);
  await sleep(600);
  results.fichaClosed = await browser.evaluate(`(() => {
    const stack = document.querySelector('.map-fab-stack');
    const r = stack?.getBoundingClientRect();
    return {
      popup: !!document.querySelector('.leaflet-popup-content [data-head-id]'),
      fabDisplay: stack ? getComputedStyle(stack).display : '',
      gpsBottom: Math.round(document.getElementById('map-gps-btn')?.getBoundingClientRect().bottom || 0),
      tabTop: Math.round(document.getElementById('tab-bar')?.getBoundingClientRect().top || 0),
      gpsW: document.getElementById('map-gps-btn')?.offsetWidth || 0,
      gpsH: document.getElementById('map-gps-btn')?.offsetHeight || 0,
      zoom: window.__testMap ? window.__testMap.getZoom() : null,
      glyphs: document.querySelectorAll('.search-zone-glyph').length,
      blobs: document.querySelectorAll('.search-zone-blob').length
    };
  })()`);
  expect(!results.fichaClosed.popup && results.fichaClosed.fabDisplay !== 'none' && results.fichaClosed.gpsBottom <= results.fichaClosed.tabTop - 8
    && results.fichaClosed.gpsW === 44 && results.fichaClosed.gpsH === 44
    && (results.fichaClosed.zoom >= 15 ? results.fichaClosed.blobs === results.fichaClosed.glyphs : results.fichaClosed.blobs === 0),
    'closing the ficha should bring back the floating GPS/layers with clean margins, got ' + JSON.stringify(results.fichaClosed));

  // --- 7. F18: proximidad / Let her, 0 px de solape con la barra o la ficha ---
  const target = ISOLATED_TARGET;
  const fireFix = async (fix, times) => browser.evaluate(`(() => {
    window.__fix = ${JSON.stringify(fix)};
    for (let i = 0; i < ${times || 1}; i++) {
      (window.__gpsCbs || []).forEach(cb => cb({ coords: window.__fix, timestamp: Date.now() + i }));
    }
    return true;
  })()`);
  // «Let her» desde la ficha: mantiene el objetivo y el aviso por encima del tab bar.
  await openTab('utforsk');
  await browser.waitFor(`document.querySelectorAll('#head-grid [data-head]').length === 8`, 9000);
  await browser.evaluate(`(() => { const i = document.getElementById('search-input'); i.value = ${JSON.stringify(target.name)}; i.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
  await browser.waitFor(`!!document.querySelector('#head-grid [data-head]')`, 7000);
  await sleep(450);
  await browser.evaluate(`document.querySelector('#head-grid [data-head]').click(), true`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-hike-head]')`, 10000);
  await sleep(500);
  await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-hike-head]').click(), true`);
  const searchMode = await browser.waitFor(`!!document.querySelector('.map-screen.is-search-mode')`, 8000);
  await sleep(700);
  if (!(await browser.evaluate(`document.getElementById('map-gps-controls')?.dataset.state === 'active'`))) {
    await browser.evaluate(`document.getElementById('map-gps-btn').click(), true`);
    await browser.waitFor(`document.getElementById('map-gps-controls')?.dataset.state === 'active'`, 10000);
  }
  await sleep(500);
  await fireFix({ latitude: metersNorth(target, 18).lat, longitude: metersNorth(target, 18).lng, accuracy: 4 }, 6);
  await browser.waitFor(`!!document.querySelector('.map-screen.has-near-banner')`, 8000);
  await sleep(900);
  results.letHer = await browser.evaluate(`(() => {
    const banner = document.getElementById('map-near-banner');
    const b = banner?.getBoundingClientRect();
    const stack = document.querySelector('.map-fab-stack');
    const sstyle = stack ? getComputedStyle(stack) : null;
    const bstyle = banner ? getComputedStyle(banner) : null;
    return {
      searchMode: !!document.querySelector('.map-screen.is-search-mode'),
      popup: !!document.querySelector('.leaflet-popup-content [data-head-id]'),
      bannerVisible: !!banner && !banner.hidden,
      bannerText: (banner?.innerText || '').replace(/\\s+/g, ' ').trim(),
      fabDisplay: sstyle ? sstyle.display : '',
      bannerDisplay: bstyle ? bstyle.display : '',
      gpsDisplay: getComputedStyle(document.querySelector('.map-gps-controls')).display,
      overlap: b && sstyle && sstyle.display !== 'none' ? Math.round(Math.max(0, Math.min(b.right, stack.getBoundingClientRect().right) - Math.max(b.left, stack.getBoundingClientRect().left)) * Math.max(0, Math.min(b.bottom, stack.getBoundingClientRect().bottom) - Math.max(b.top, stack.getBoundingClientRect().top))) : 0
    };
  })()`);
  expect(searchMode && results.letHer.searchMode && !results.letHer.popup && results.letHer.bannerVisible
    && results.letHer.bannerText.includes(target.name) && results.letHer.fabDisplay === 'none' && results.letHer.gpsDisplay === 'none'
    && results.letHer.overlap === 0,
    '«Let her» should keep the target banner while floating controls stay hidden (0 overlap), got ' + JSON.stringify(results.letHer));
  // Cerrar el aviso devuelve los controles flotantes con margen limpio sobre el tab bar.
  await browser.evaluate(`document.getElementById('map-near-close')?.click(); true`);
  const letHerClosed = await browser.waitFor(`!document.querySelector('.map-screen.has-near-banner')`, 8000);
  await sleep(700);
  results.letHerClosed = await browser.evaluate(`(() => { const stack = document.querySelector('.map-fab-stack'); const g = document.getElementById('map-gps-btn')?.getBoundingClientRect(); return { bannerHidden: !document.querySelector('.map-screen.has-near-banner'), fabDisplay: stack ? getComputedStyle(stack).display : '', gpsDisplay: getComputedStyle(document.querySelector('.map-gps-controls')).display, gpsW: document.getElementById('map-gps-btn')?.offsetWidth || 0, gpsH: document.getElementById('map-gps-btn')?.offsetHeight || 0, gpsBottom: Math.round(g?.bottom || 0), tabTop: Math.round(document.getElementById('tab-bar')?.getBoundingClientRect().top || 0) }; })()`);
  expect(letHerClosed && results.letHerClosed.fabDisplay !== 'none' && results.letHerClosed.gpsDisplay !== 'none'
    && results.letHerClosed.gpsW === 44 && results.letHerClosed.gpsH === 44 && results.letHerClosed.gpsBottom <= results.letHerClosed.tabTop - 8,
    'closing the warning should restore the 44×44 GPS/layers controls with 0 overlap, got ' + JSON.stringify(results.letHerClosed));

  // --- 8. F21-d: «Let her» también en popups HiddenHeads (NO y EN), mismo flujo F18 ---
  const openHiddenPopup = async () => {
    await openTab('utforsk');
    await browser.waitFor(`!!document.querySelector('#explore-filters-btn')`, 8000);
    await sleep(450);
    const panelHidden = await browser.evaluate(`(() => { const s = document.getElementById('filter-sheet'); return !s || s.hidden; })()`);
    if (panelHidden) {
      await browser.evaluate(`document.getElementById('explore-filters-btn').click(), true`);
      await sleep(450);
    }
    await browser.evaluate(`document.querySelector('#filter-sheet [data-map-collection="hidden_head"]').click(), true`);
    await sleep(450);
    await browser.evaluate(`document.getElementById('filter-apply').click(), true`);
    await browser.waitFor(`document.querySelectorAll('#head-grid [data-head]').length === ${previewCount}`, 9000);
    await sleep(550);
    const card = await browser.evaluate(`(() => { const c = document.querySelector('#head-grid [data-head]'); return { id: c?.dataset.head || '', name: c?.querySelector('.explore-name')?.textContent || '' }; })()`);
    await browser.evaluate(`document.querySelector('#head-grid [data-head]').click(), true`);
    await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-head-id][data-collection="hidden_head"]')`, 10000);
    await sleep(750);
    return card;
  };
  // 8a · NO: popup HiddenHeads con Let her visible y flujo de objetivo/proximidad sin solape.
  const hiddenCard = await openHiddenPopup();
  const hiddenTarget = allPoints.find(point => String(point.id) === hiddenCard.id) || previewPoints[0];
  results.hiddenFicha = await browser.evaluate(`(() => {
    const card = document.querySelector('.leaflet-popup-content [data-head-id]');
    const btn = card?.querySelector('[data-hike-head]');
    const r = btn?.getBoundingClientRect();
    return {
      collection: card?.dataset.collection || '',
      name: card?.querySelector('.head-popup-name')?.textContent || '',
      kicker: card?.querySelector('.head-popup-kicker')?.textContent || '',
      hike: !!btn, text: (btn?.textContent || '').trim(),
      visible: btn ? (btn.offsetParent !== null && r.width > 0 && r.height > 0) : false,
      buttons: Array.from(card?.querySelectorAll('.head-popup-actions .btn') || []).map(el => el.textContent.trim())
    };
  })()`);
  expect(hiddenCard.id && results.hiddenFicha.collection === 'hidden_head' && results.hiddenFicha.name === hiddenCard.name
    && results.hiddenFicha.hike === true && results.hiddenFicha.text === 'Let her' && results.hiddenFicha.visible === true
    && results.hiddenFicha.buttons.includes('Let her'),
    'HiddenHeads popup must show a visible «Let her» button (NO), got ' + JSON.stringify({ card: hiddenCard, ficha: results.hiddenFicha }));
  await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-hike-head]').click(), true`);
  const hiddenSearchMode = await browser.waitFor(`!!document.querySelector('.map-screen.is-search-mode')`, 8000);
  await sleep(750);
  await fireFix({ latitude: metersNorth(hiddenTarget, 18).lat, longitude: metersNorth(hiddenTarget, 18).lng, accuracy: 4 }, 6);
  await browser.waitFor(`!!document.querySelector('.map-screen.has-near-banner')`, 8000);
  await sleep(900);
  results.hiddenLetHer = await browser.evaluate(`(() => {
    const banner = document.getElementById('map-near-banner');
    const b = banner?.getBoundingClientRect();
    const stack = document.querySelector('.map-fab-stack');
    const sstyle = stack ? getComputedStyle(stack) : null;
    return {
      searchMode: !!document.querySelector('.map-screen.is-search-mode'),
      popup: !!document.querySelector('.leaflet-popup-content [data-head-id]'),
      bannerVisible: !!banner && !banner.hidden,
      bannerText: (banner?.innerText || '').replace(/\\s+/g, ' ').trim(),
      fabDisplay: sstyle ? sstyle.display : '',
      gpsDisplay: getComputedStyle(document.querySelector('.map-gps-controls')).display,
      overlap: b && sstyle && sstyle.display !== 'none' ? Math.round(Math.max(0, Math.min(b.right, stack.getBoundingClientRect().right) - Math.max(b.left, stack.getBoundingClientRect().left)) * Math.max(0, Math.min(b.bottom, stack.getBoundingClientRect().bottom) - Math.max(b.top, stack.getBoundingClientRect().top))) : 0
    };
  })()`);
  expect(hiddenSearchMode && results.hiddenLetHer.searchMode && !results.hiddenLetHer.popup && results.hiddenLetHer.bannerVisible
    && results.hiddenLetHer.bannerText.includes(hiddenTarget.name) && results.hiddenLetHer.fabDisplay === 'none'
    && results.hiddenLetHer.gpsDisplay === 'none' && results.hiddenLetHer.overlap === 0,
    '«Let her» on a HiddenHeads popup must pin the target, hide floating controls and keep 0 overlap, got ' + JSON.stringify({ target: hiddenTarget.name, letHer: results.hiddenLetHer }));
  await browser.evaluate(`document.getElementById('map-near-close')?.click(); true`);
  const hiddenLetHerClosed = await browser.waitFor(`!document.querySelector('.map-screen.has-near-banner')`, 8000);
  await sleep(700);
  results.hiddenLetHerClosed = await browser.evaluate(`(() => { const stack = document.querySelector('.map-fab-stack'); const g = document.getElementById('map-gps-btn')?.getBoundingClientRect(); return { bannerHidden: !document.querySelector('.map-screen.has-near-banner'), fabDisplay: stack ? getComputedStyle(stack).display : '', gpsDisplay: getComputedStyle(document.querySelector('.map-gps-controls')).display, gpsW: document.getElementById('map-gps-btn')?.offsetWidth || 0, gpsH: document.getElementById('map-gps-btn')?.offsetHeight || 0, gpsBottom: Math.round(g?.bottom || 0), tabTop: Math.round(document.getElementById('tab-bar')?.getBoundingClientRect().top || 0) }; })()`);
  expect(hiddenLetHerClosed && results.hiddenLetHerClosed.fabDisplay !== 'none' && results.hiddenLetHerClosed.gpsDisplay !== 'none'
    && results.hiddenLetHerClosed.gpsW === 44 && results.hiddenLetHerClosed.gpsH === 44 && results.hiddenLetHerClosed.gpsBottom <= results.hiddenLetHerClosed.tabTop - 8,
    'closing the HiddenHeads «Let her» banner should restore the 44×44 GPS/layers controls, got ' + JSON.stringify(results.hiddenLetHerClosed));
  // 8b · EN: el mismo popup HiddenHeads muestra «Search here» y el flujo también funciona.
  await browser.evaluate(`document.querySelector('.tab-item[data-route="profil"]').click(), true`);
  await sleep(650);
  await browser.evaluate(`document.querySelector('.profile-row[data-nav="innstillinger"]')?.click(), true`);
  await browser.waitFor(`!!document.querySelector('[data-set-lang="en"]')`, 8000);
  await sleep(500);
  await browser.evaluate(`document.querySelector('[data-set-lang="en"]').click(), true`);
  await browser.waitFor(`document.documentElement.lang === 'en'`, 6000);
  await sleep(750);
  const hiddenCardEn = await openHiddenPopup();
  const hiddenTargetEn = allPoints.find(point => String(point.id) === hiddenCardEn.id) || previewPoints[0];
  results.hiddenFichaEn = await browser.evaluate(`(() => {
    const card = document.querySelector('.leaflet-popup-content [data-head-id]');
    const btn = card?.querySelector('[data-hike-head]');
    const r = btn?.getBoundingClientRect();
    return {
      lang: document.documentElement.lang,
      collection: card?.dataset.collection || '',
      name: card?.querySelector('.head-popup-name')?.textContent || '',
      hike: !!btn, text: (btn?.textContent || '').trim(),
      visible: btn ? (btn.offsetParent !== null && r.width > 0 && r.height > 0) : false
    };
  })()`);
  expect(results.hiddenFichaEn.lang === 'en' && results.hiddenFichaEn.collection === 'hidden_head'
    && results.hiddenFichaEn.name === hiddenCardEn.name && results.hiddenFichaEn.hike === true
    && results.hiddenFichaEn.text === 'Search here' && results.hiddenFichaEn.visible === true,
    'HiddenHeads popup must show a visible «Search here» button in EN, got ' + JSON.stringify({ card: hiddenCardEn, ficha: results.hiddenFichaEn }));
  await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-hike-head]').click(), true`);
  const hiddenSearchModeEn = await browser.waitFor(`!!document.querySelector('.map-screen.is-search-mode')`, 8000);
  await sleep(750);
  await fireFix({ latitude: metersNorth(hiddenTargetEn, 18).lat, longitude: metersNorth(hiddenTargetEn, 18).lng, accuracy: 4 }, 6);
  await browser.waitFor(`!!document.querySelector('.map-screen.has-near-banner')`, 8000);
  await sleep(900);
  results.hiddenLetHerEn = await browser.evaluate(`(() => {
    const banner = document.getElementById('map-near-banner');
    const b = banner?.getBoundingClientRect();
    const stack = document.querySelector('.map-fab-stack');
    const sstyle = stack ? getComputedStyle(stack) : null;
    return {
      searchMode: !!document.querySelector('.map-screen.is-search-mode'),
      popup: !!document.querySelector('.leaflet-popup-content [data-head-id]'),
      bannerVisible: !!banner && !banner.hidden,
      bannerText: (banner?.innerText || '').replace(/\\s+/g, ' ').trim(),
      fabDisplay: sstyle ? sstyle.display : '',
      gpsDisplay: getComputedStyle(document.querySelector('.map-gps-controls')).display,
      overlap: b && sstyle && sstyle.display !== 'none' ? Math.round(Math.max(0, Math.min(b.right, stack.getBoundingClientRect().right) - Math.max(b.left, stack.getBoundingClientRect().left)) * Math.max(0, Math.min(b.bottom, stack.getBoundingClientRect().bottom) - Math.max(b.top, stack.getBoundingClientRect().top))) : 0
    };
  })()`);
  expect(hiddenSearchModeEn && results.hiddenLetHerEn.searchMode && !results.hiddenLetHerEn.popup && results.hiddenLetHerEn.bannerVisible
    && results.hiddenLetHerEn.bannerText.includes(hiddenTargetEn.name) && results.hiddenLetHerEn.fabDisplay === 'none'
    && results.hiddenLetHerEn.gpsDisplay === 'none' && results.hiddenLetHerEn.overlap === 0,
    'Search here on a HiddenHeads popup must pin the target, hide floating controls and keep 0 overlap (EN), got ' + JSON.stringify({ target: hiddenTargetEn.name, letHer: results.hiddenLetHerEn }));
  await browser.evaluate(`document.getElementById('map-near-close')?.click(); true`);
  await browser.waitFor(`!document.querySelector('.map-screen.has-near-banner')`, 8000);
  await sleep(600);

  const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
  results.exceptions = exceptions.length;
  expect(exceptions.length === 0, 'map.test.mjs lanzó ' + exceptions.length + ' excepción(es) JS: ' + exceptions.map(e => e.params?.exceptionDetails?.text || '').join(' | ').slice(0, 300));
} catch (error) {
  expect(false, 'map.test.mjs falló: ' + (error && error.message ? error.message : String(error)));
} finally {
  if (browser) browser.close();
  server.close();
}
process.exit(checks.finish(results) ? 0 : 1);
