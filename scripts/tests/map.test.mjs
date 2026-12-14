// Verified heads on the maps: LOD (glifos + manchas), state colours, legend,
// zone filter, radar, directions, preview Hidden heads, sheet snap and swipe.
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
const gylandCount = data.points.filter(point => point.zone === 'Gyland').length;
const totalHeads = data.points.length;
const previewData = JSON.parse(readFileSyncNode(join(repo, 'data', 'hidden-heads-preview.json'), 'utf8'));
const previewCount = previewData.points.filter(point => point.collection === 'hidden_head').length;
// v17b: la app pública vuelve a dibujar las 103 piezas publicadas + los 7
// testpoints de Hidden heads (preview): 110 piezas visibles. Los testpoints no
// cuentan en el progreso oficial (/103 público, /110 con ?field=1) y se apagan
// con ?preview=0.
const allHeads = totalHeads + previewCount;
// Catálogo real de Utforsk: mismas piezas y misma búsqueda nombre+zona.
const allPoints = data.points.concat(previewData.points.filter(point => point.collection === 'hidden_head'));
const SEARCH_TERM = 'Gyland';
const SEARCH_COUNT = allPoints.filter(point =>
  `${point.name} ${point.zone}`.toLowerCase().includes(SEARCH_TERM.toLowerCase())).length;
// Índice por id: el test comprueba el encuadre contra la coordenada real de la
// pieza que la app acaba de centrar, sin repetir números a mano.
const headById = new Map(
  data.points.concat(previewData.points.filter(point => point.collection === 'hidden_head'))
    .map(point => [String(point.id), {
      name: String(point.name),
      zone: String(point.zone),
      lat: Number(point.latitude),
      lng: Number(point.longitude)
    }])
);
const HEAD_TOLERANCE = 0.01;
const FOCUS_ZOOM = { min: 15, max: 16 };
// Pasos del selector de distancia v14: índice del control -> km (null = «Alle»).
const DISTANCE_STEPS = [1, 2, 5, 10, 20, 35, 50, null];
const distanceLabel = (km) => (km == null ? 'Alle avstander' : 'Inntil ' + km + ' km');
const haversine = (lat1, lng1, lat2, lng2) => {
  const R = 6371000;
  const rad = (deg) => (deg * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};
// Contraste WCAG 2.1 medido sobre los colores computados reales: luminancia
// relativa y ratio entre dos colores, componiendo la transparencia sobre el
// fondo del modal. Nada se da por bueno «a ojo».
const parseCssColor = (value) => {
  const numbers = String(value || '').match(/[\d.]+/g) || [];
  const [r, g, b] = numbers.slice(0, 3).map(Number);
  if (![r, g, b].every(Number.isFinite)) return null;
  const alpha = numbers.length > 3 ? Number(numbers[3]) : 1;
  return { r, g, b, a: Number.isFinite(alpha) ? alpha : 1 };
};
const relativeLuminance = ({ r, g, b }) => {
  const channel = (value) => {
    const s = value / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const compositeOver = (front, back) => (front.a >= 1 ? front : {
  r: front.r * front.a + back.r * (1 - front.a),
  g: front.g * front.a + back.g * (1 - front.a),
  b: front.b * front.a + back.b * (1 - front.a),
  a: 1
});
const contrastRatio = (front, back) => {
  const fg = relativeLuminance(compositeOver(front, back));
  const bg = relativeLuminance(back);
  const [hi, lo] = fg >= bg ? [fg, bg] : [bg, fg];
  return (hi + 0.05) / (lo + 0.05);
};
// Informe de contraste de un modal: fondo del overlay y cada texto/botón.
const contrastReport = (snapshot) => {
  const backdrop = parseCssColor(snapshot.overlay && snapshot.overlay.background);
  const report = {
    overlay: snapshot.overlay ? snapshot.overlay.background : '',
    overlayLuminance: Number(relativeLuminance(backdrop).toFixed(3))
  };
  for (const [key, el] of Object.entries(snapshot)) {
    if (key === 'overlay' || !el) continue;
    const own = parseCssColor(el.background);
    const base = own && own.a > 0 ? compositeOver(own, backdrop) : backdrop;
    const pair = { text: Number(contrastRatio(parseCssColor(el.color), base).toFixed(2)) };
    if (el.borderWidth > 0 && el.border) pair.border = Number(contrastRatio(parseCssColor(el.border), base).toFixed(2));
    report[key] = pair;
  }
  return report;
};
// Cada par texto/fondo debe llegar a AA (4.5:1); los bordes de control, a 3:1.
const expectAa = (label, report, keys) => {
  for (const key of keys) {
    const pair = report[key];
    if (!pair) continue;
    expect(pair.text >= 4.5, `${label} ${key} text contrast must reach AA 4.5:1, got ${pair.text}:1`);
    if (pair.border != null) {
      expect(pair.border >= 3, `${label} ${key} border contrast must reach AA 3:1, got ${pair.border}:1`);
    }
  }
};
// Cuántas piezas (Jernhoder + Hidden heads) caen dentro del paso desde el centro
// de respaldo del mapa: sin GPS el límite se mide desde ahí.
const headsWithin = (km, center) => (km == null
  ? allHeads
  : Array.from(headById.values()).filter(head => haversine(center.lat, center.lng, head.lat, head.lng) <= km * 1000).length);
// Los Hidden heads son piezas: el límite de distancia les aplica igual.
const hiddenWithin = (km, center) => previewData.points
  .filter(point => point.collection === 'hidden_head')
  .filter(point => haversine(center.lat, center.lng, Number(point.latitude), Number(point.longitude)) <= km * 1000)
  .length;
// Área de búsqueda de una pieza: misma fórmula que headSearchCenter() en la app.
const headSearchCenterOf = (head) => {
  const id = String(head.id);
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  const angle = ((hash % 360) * Math.PI) / 180;
  const distance = 18 + (hash % 8);
  const metersPerDegLat = 111320;
  const metersPerDegLng = metersPerDegLat * Math.cos((Number(head.latitude) * Math.PI) / 180);
  return {
    lat: Number(head.latitude) + (distance * Math.cos(angle)) / metersPerDegLat,
    lng: Number(head.longitude) + (distance * Math.sin(angle)) / metersPerDegLng
  };
};
// Punto a N metros al norte de una pieza: alimenta Emulation.setGeolocationOverride.
const metersNorth = (head, meters) => ({
  lat: Number(head.latitude) + meters / 111320,
  lng: Number(head.longitude)
});
// Hallazgo del test: la 24.ª pieza publicada -> número de serie #024.
const REVEAL_TARGET = data.points[23];
const REVEAL_NUMBER = '#' + String(data.points.indexOf(REVEAL_TARGET) + 1).padStart(3, '0');
// Pieza aislada para los escenarios de la postal (foto propia y ?field=1): la
// más lejana a cualquier otra, así el GPS apunta a una única candidata. Se
// excluye la pieza de la revelación porque a esas alturas ya está encontrada.
const ISOLATED_TARGET = data.points
  .filter(point => point !== REVEAL_TARGET)
  .map(point => ({
    point,
    gap: Math.min(...data.points
      .filter(other => other !== point)
      .map(other => haversine(Number(point.latitude), Number(point.longitude), Number(other.latitude), Number(other.longitude))))
  }))
  .sort((a, b) => b.gap - a.gap)[0].point;
// v17: el hallazgo se juega a 20 m. A 18 m la barra aparece y valida; a 30 m
// (fuera del radio, histéresis 20/28 m) la barra ya no invita a marcar.
const PROXIMITY = { near: 18, valid: 20, far: 30 };
// El LOD del mapa: por debajo del corte, glifos de px; a partir de ahí, manchas
// orgánicas con el glifo encima.
const BLOB_MIN_ZOOM = 15;
const BLOB_FILL = { min: 0.16, max: 0.2 };
// Encuadre inicial v13: zoom 13-14 sobre el usuario o, sin permiso concedido,
// sobre el centro de Flekkefjord. El encuadre municipal ya no es el contrato.
const INITIAL_ZOOM = { min: 13, max: 14 };
const FALLBACK_CENTER = { lat: 58.297, lng: 6.66 };
const INITIAL_TOLERANCE = 0.02;
// Fix de GPS determinista para la fila «Nærmeste» de la hoja. El permiso se
// queda en «prompt» para que el auto-arranque del mapa no encienda el GPS solo.
const GPS_FIX = { lat: 58.3039, lng: 6.6653, accuracy: 5 };
// Posición del usuario para el escenario con permiso concedido (CDP override).
const GRANTED_FIX = { lat: 58.4123, lng: 6.8123, accuracy: 6 };
const GPS_STUB = `
(function () {
  window.__fix = { latitude: ${GPS_FIX.lat}, longitude: ${GPS_FIX.lng}, accuracy: ${GPS_FIX.accuracy} };
  window.__permState = 'prompt';
  window.__geoReal = false;
  // v17c: con __gpsManual el fix no llega solo; el test lo inyecta para probar
  // el recálculo de la protagonista en el primer fix.
  window.__gpsManual = false;
  var realGeo = navigator.geolocation;
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: {
      watchPosition: function (ok, error, options) {
        window.__gpsCbs = window.__gpsCbs || [];
        window.__gpsCbs.push(ok);
        window.__gpsCb = ok;
        if (window.__geoReal) return realGeo.watchPosition(ok, error, options);
        window.__gpsWatchCalls = (window.__gpsWatchCalls || 0) + 1;
        window.__gpsCb = ok;
        if (window.__gpsManual) return 43;
        setTimeout(function () { ok({ coords: window.__fix, timestamp: Date.now() }); }, 60);
        return 42;
      },
      clearWatch: function (handle) {
        if (window.__geoReal) { try { realGeo.clearWatch(handle); } catch (e) {} }
      },
      getCurrentPosition: function (ok, error, options) {
        if (window.__geoReal) return realGeo.getCurrentPosition(ok, error, options);
        ok({ coords: window.__fix });
      }
    }
  });
  Object.defineProperty(navigator, 'permissions', {
    configurable: true,
    value: { query: function () { return Promise.resolve({ state: window.__permState }); } }
  });
})();
`;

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

// Catálogo alternativo para el escenario de la postal: la pieza aislada recibe
// su propia foto, como cuando el cliente suba las fichas reales.
let photoVariantHeadId = null;

const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (photoVariantHeadId && pathname === '/data/jernhoder-verified.json') {
      const variant = JSON.parse(JSON.stringify(data));
      const point = variant.points.find(item => String(item.id) === photoVariantHeadId);
      if (point) point.image = '/assets/21.webp';
      response.writeHead(200, { 'content-type': MIME['.json'] });
      response.end(JSON.stringify(variant));
      return;
    }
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

const countMarkers = () => browser.evaluate(`document.querySelectorAll('.leaflet-interactive').length`);
const countLabel = () => browser.evaluate(`document.getElementById('verified-count')?.textContent || ''`);
// LOD lejano: glifos de tamaño fijo en px CSS (siempre visibles).
const countGlyphs = () => browser.evaluate(`document.querySelectorAll('.search-zone-glyph').length`);
// LOD cercano: manchas orgánicas translúcidas (fondo, no interactivas).
const countBlobs = () => browser.evaluate(`document.querySelectorAll('.search-zone-blob').length`);
const countFoundGlyphs = () => browser.evaluate(`document.querySelectorAll('.search-zone-glyph.is-found').length`);
const countFoundBlobs = () => browser.evaluate(`document.querySelectorAll('.search-zone-blob.is-found').length`);
const countHiddenGlyphs = () => browser.evaluate(`document.querySelectorAll('.search-zone-glyph.is-hidden-head').length`);
// Diámetro real del glifo en px CSS (Leaflet dibuja el círculo como path y deja
// d="M0 0" en los que quedan fuera del viewport: se mide uno dibujado).
const glyphDiameter = () => browser.evaluate(`(() => {
  const p = Array.from(document.querySelectorAll('.search-zone-glyph'))
    .find(el => (el.getAttribute('d') || '') !== 'M0 0');
  if (!p || !p.getBBox) return null;
  const box = p.getBBox();
  return { w: Math.round(box.width * 10) / 10, h: Math.round(box.height * 10) / 10 };
})()`);
// Rango real de fill-opacity de todas las manchas dibujadas.
const blobFillRange = () => browser.evaluate(`(() => {
  const values = Array.from(document.querySelectorAll('.search-zone-blob'))
    .map(p => Number(p.getAttribute('fill-opacity')))
    .filter(v => isFinite(v));
  return values.length ? { count: values.length, min: Math.min(...values), max: Math.max(...values) } : null;
})()`);
// Mancha sin bolígrafo: trazo del mismo color con opacidad baja.
const blobStroke = () => browser.evaluate(`(() => {
  const p = document.querySelector('.search-zone-blob');
  if (!p) return null;
  return {
    stroke: (p.getAttribute('stroke') || '').toLowerCase(),
    fill: (p.getAttribute('fill') || '').toLowerCase(),
    strokeOpacity: Number(p.getAttribute('stroke-opacity')),
    interactive: p.classList.contains('leaflet-interactive')
  };
})()`);
const glyphFill = (selector) => browser.evaluate(`(document.querySelector(${JSON.stringify(selector)})?.getAttribute('fill') || '').toLowerCase()`);
const sheetHeights = () => browser.evaluate(`(() => ({
  mode: document.getElementById('draggable-sheet')?.dataset.sheetMode || '',
  expanded: document.getElementById('sheet-toggle')?.getAttribute('aria-expanded') || '',
  label: document.getElementById('sheet-toggle')?.getAttribute('aria-label') || '',
  map: Math.round(document.getElementById('app-leaflet-map')?.getBoundingClientRect().height || 0),
  sheet: Math.round(document.getElementById('draggable-sheet')?.getBoundingClientRect().height || 0),
  legend: Math.round(document.getElementById('sheet-legend')?.getBoundingClientRect().height || 0)
}))()`);
// Contenido real de la hoja: qué se ve plegada y qué sólo al desplegar.
const sheetState = () => browser.evaluate(`(() => {
  const sheet = document.getElementById('draggable-sheet');
  const body = document.getElementById('sheet-body');
  const download = document.querySelector('#sheet-body [data-download-map]');
  const toggle = document.getElementById('sheet-toggle');
  const nearest = document.getElementById('sheet-nearest');
  const bodyHeight = body ? Math.round(body.getBoundingClientRect().height) : -1;
  const downloadRect = download ? download.getBoundingClientRect() : null;
  return {
    mode: sheet?.dataset.sheetMode || '',
    expanded: toggle?.getAttribute('aria-expanded') || '',
    label: toggle?.getAttribute('aria-label') || '',
    text: (sheet?.textContent || '').replace(/\\s+/g, ' ').trim(),
    bodyHeight,
    downloadText: (download?.textContent || '').replace(/\\s+/g, ' ').trim(),
    downloadVisible: Boolean(downloadRect && downloadRect.height > 0 && bodyHeight > 0),
    zones: document.querySelectorAll('#sheet-body [data-map-zone]').length,
    collections: Array.from(document.querySelectorAll('[data-map-collection]')).map(b => b.dataset.mapCollection),
    nearest: (nearest?.textContent || '').replace(/\\s+/g, ' ').trim(),
    nearestCta: (document.getElementById('sheet-gps-cta')?.textContent || '').trim(),
    nearestHead: document.querySelector('[data-sheet-nearest]')?.dataset.sheetNearest || '',
    extra: Boolean(document.querySelector('.sheet-extra'))
  };
})()`);

// El mapa vive dentro del IIFE de la app: se envuelve L.map una sola vez para
// poder cambiar de zoom desde el test sin exponer estado en producción.
async function patchLeaflet() {
  if (!(await browser.waitFor(`!!window.L`, 15000))) return false;
  return browser.evaluate(`(() => {
    if (window.__testMap) return true;
    const real = window.L.map;
    window.L.map = function (...args) {
      const map = real.apply(this, args);
      window.__testMap = map;
      return map;
    };
    return true;
  })()`);
}

// navigator.vibrate no existe en Chrome headless: se inyecta un contador para
// comprobar que el pulso seco de 12 ms sale una sola vez por gesto/snap.
async function installHaptics() {
  return browser.evaluate(`(() => {
    window.__haptics = [];
    try {
      Object.defineProperty(navigator, 'vibrate', {
        configurable: true,
        value: function (pattern) { window.__haptics.push(pattern); return true; }
      });
    } catch {}
    return typeof navigator.vibrate === 'function';
  })()`);
}

// Los textos de la postal viven dentro del canvas: se capturan al pintarlos para
// poder comprobar el denominador que llevan impreso.
async function trapCanvasText() {
  return browser.evaluate(`(() => {
    window.__canvasText = [];
    const proto = CanvasRenderingContext2D.prototype;
    if (proto.__jernhoderTextTrap) return true;
    const real = proto.fillText;
    proto.fillText = function (text, ...rest) {
      window.__canvasText.push(String(text));
      return real.call(this, text, ...rest);
    };
    proto.__jernhoderTextTrap = true;
    return true;
  })()`);
}

// Colores computados reales de los modales, listos para medir contraste.
async function readComputedStyles(selectors) {
  const reads = Object.entries(selectors).map(([key, selector]) => `(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) { out[${JSON.stringify(key)}] = null; return; }
    const cs = getComputedStyle(el);
    out[${JSON.stringify(key)}] = {
      color: cs.color,
      background: cs.backgroundColor,
      border: cs.borderTopColor,
      borderWidth: parseFloat(cs.borderTopWidth) || 0,
      fontSize: parseFloat(cs.fontSize) || 0
    };
  })();`).join('\n    ');
  return browser.evaluate(`(() => {
    const out = {};
    ${reads}
    return out;
  })()`);
}

const REVEAL_STYLES = {
  overlay: '.reveal-overlay',
  card: '.reveal-card',
  kicker: '.reveal-kicker',
  number: '.reveal-number',
  title: '.reveal-title',
  meta: '.reveal-meta',
  note: '.reveal-note',
  primary: '#reveal-share',
  secondary: '#reveal-save',
  close: '#reveal-close'
};
const SHARE_STYLES = {
  overlay: '.share-overlay',
  title: '.share-card-title',
  primary: '#share-card-send',
  secondary: '#share-card-download',
  photo: '.share-photo-btn',
  close: '#share-card-close'
};

async function openMapScreen() {
  await browser.evaluate(`document.querySelector('[data-jump="kart"]').click(), true`);
  return browser.waitFor(`!!document.querySelector('#app-leaflet-map .leaflet-pane')`, 12000);
}

// Cambio de zoom robusto: el filtro de zona reajusta los límites con animación,
// y un setZoom durante esa animación se ignora. Se reintenta hasta que cuaja.
async function setMapZoom(zoom) {
  for (let attempt = 0; attempt < 25; attempt++) {
    const current = await browser.evaluate(`window.__testMap.getZoom()`);
    if (current === zoom) return true;
    await browser.evaluate(`window.__testMap.setZoom(${zoom}, { animate: false }); true`);
    await sleep(200);
  }
  return false;
}

async function dragSheet(fromY, toY) {
  return browser.evaluate(`(() => {
    const handle = document.getElementById('sheet-handle');
    const fire = (type, y) => handle.dispatchEvent(new PointerEvent(type, {
      bubbles: true, pointerId: 41, clientX: 120, clientY: y, pointerType: 'touch'
    }));
    fire('pointerdown', ${fromY});
    fire('pointermove', ${toY});
    fire('pointerup', ${toY});
    return true;
  })()`);
}

async function dragNewHeadCard(fromY, toY) {
  return browser.evaluate(`(() => {
    const card = document.getElementById('new-head-card');
    if (!card) return false;
    const fire = (type, y) => card.dispatchEvent(new PointerEvent(type, {
      bubbles: true, pointerId: 51, clientX: 100, clientY: y, pointerType: 'touch'
    }));
    fire('pointerdown', ${fromY});
    fire('pointermove', ${toY});
    fire('pointerup', ${toY});
    return true;
  })()`);
}

// v17c/v17e: el panel de proximidad sólo existe dentro del modo búsqueda que abre
// «Let her». La hoja no desaparece: queda en «peek», así el tray sigue a mano y
// el aviso flota 8 px por encima.
async function enterSearchForNearest() {
  const nearestReady = await browser.waitFor(`/Nærmeste:/.test(document.getElementById('sheet-nearest')?.textContent || '')`, 12000);
  if (!nearestReady) return false;
  await browser.evaluate(`document.querySelector('[data-sheet-nearest]').click(), true`);
  const fichaReady = await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-hike-head]')`, 12000);
  if (!fichaReady) return false;
  await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-hike-head]').click(), true`);
  return browser.waitFor(`(() => {
    const sheet = document.getElementById('draggable-sheet');
    return Boolean(document.querySelector('.map-screen.is-search-mode'))
      && Boolean(sheet) && sheet.dataset.sheetMode === 'peek'
      && sheet.getBoundingClientRect().height > 0;
  })()`, 8000);
}

try {
  browser = await openBrowser({ url: `${base}${appPath}`, port: PORT, stub: GPS_STUB });
  // Viewport de móvil real (390×844, DPR 2): la hoja plegable sólo puede dar
  // altura al mapa si el layout no está ya al mínimo de 360 px.
  await browser.send('Emulation.setDeviceMetricsOverride', {
    width: 390, height: 844, deviceScaleFactor: 2, mobile: true
  });
  // El harness headless arranca con prefers-reduced-motion: reduce. Para probar
  // el asentamiento y la háptica se fuerza no-preference y se recarga.
  await browser.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }]
  });
  await browser.reload();
  await browser.waitFor(`!!document.querySelector('[data-jump="underveis"]')`, 15000);

  // 0. El mapa se puede controlar desde el test (zoom LOD) y la háptica cuenta.
  expect(await patchLeaflet(), 'app should expose Leaflet before mounting the map');
  expect(await installHaptics(), 'test should be able to observe navigator.vibrate');

  // 1. LOD lejano (zoom inicial < 15): 110 glifos visibles (103 Jernhoder + 7
  // Hidden heads de preview), ninguna mancha, leyenda con testpoints y contador
  // de Jernhoder intacto.
  expect(await openMapScreen(), 'app map screen should mount Leaflet');
  const appReady = await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${allHeads}`, 12000);
  results.appMarkers = await countMarkers();
  results.appLabel = await countLabel();
  results.appBadge = await browser.evaluate(`document.getElementById('nav-badge')?.textContent || ''`);
  results.initialGlyphs = await countGlyphs();
  results.initialHidden = await countHiddenGlyphs();
  results.initialBlobs = await countBlobs();
  results.initialFound = await countFoundGlyphs();
  results.glyphDiameter = await glyphDiameter();
  results.legend = await browser.evaluate(`(document.getElementById('sheet-legend')?.textContent || '').replace(/\\s+/g, ' ').trim()`);
  results.legendFloating = await browser.evaluate(`Boolean(document.querySelector('.map-legend'))`);
  results.noTestpunkter = await browser.evaluate(`!/testpunkter/i.test(document.body.textContent || '')`);
  results.layerButton = await browser.evaluate(`(() => {
    const btn = document.getElementById('toggle-map-layer');
    const rect = btn ? btn.getBoundingClientRect() : null;
    return {
      text: (btn?.textContent || '').trim(),
      label: btn?.getAttribute('aria-label') || '',
      title: btn?.getAttribute('title') || '',
      // offsetWidth/offsetHeight = tamaño de caja CSS (44 px), inmune al
      // transform de la animación de entrada de la pantalla (que a veces aún
      // está escalando a 0,967 y hacía fallar la medición táctil).
      width: btn ? btn.offsetWidth : 0,
      height: btn ? btn.offsetHeight : 0,
      svg: Boolean(btn?.querySelector('svg'))
    };
  })()`);
  results.initialView = await browser.evaluate(`(() => {
    const map = window.__testMap;
    const size = map.getSize();
    const center = map.getCenter();
    const mapRect = document.getElementById('app-leaflet-map').getBoundingClientRect();
    const sheetRect = document.getElementById('draggable-sheet').getBoundingClientRect();
    return {
      zoom: map.getZoom(),
      lat: Math.round(center.lat * 10000) / 10000,
      lng: Math.round(center.lng * 10000) / 10000,
      mapHeight: Math.round(mapRect.height),
      mapBottom: Math.round(mapRect.bottom),
      sheetTop: Math.round(sheetRect.top),
      size: { x: size.x, y: size.y }
    };
  })()`);
  expect(appReady && results.initialGlyphs === allHeads,
    'default map should draw the ' + allHeads + ' visible pieces (103 + 7 preview), got ' + results.initialGlyphs);
  expect(results.initialHidden === previewCount,
    'public map should draw the ' + previewCount + ' Hidden head preview rings, got ' + results.initialHidden);
  // El contador del mapa es el de cabezas encontradas, igual que la insignia de Samling.
  expect(/^\d+\s*\/\s*107$/.test(results.appLabel.trim()), 'app map counter should read findCount / 107, got ' + results.appLabel);
  expect(results.appLabel.trim().startsWith(results.appBadge.trim()), 'app map counter should match the Samling badge (' + results.appBadge + '), got ' + results.appLabel);
  expect(/Funnet/.test(results.legend) && /Ikke funnet/.test(results.legend), 'sheet legend should name both states, got ' + results.legend);
  expect(/Hidden heads/.test(results.legend) && !/testpunkter/i.test(results.legend),
    'public legend should name Hidden heads as a collection, never as test points, got ' + results.legend);
  expect(!results.legendFloating, 'the floating .map-legend bar must be gone');
  expect(results.noTestpunkter, '«testpunkter» must not appear anywhere in the UI');
  expect(results.layerButton.text === '' && results.layerButton.svg,
    'the layer control should be icon-only, got ' + JSON.stringify(results.layerButton));
  expect(results.layerButton.label === 'Bytt kartlag · Gråtone' && results.layerButton.title === results.layerButton.label,
    'the layer control should announce its state through aria-label/title, got ' + JSON.stringify(results.layerButton));
  expect(results.layerButton.width >= 44 && results.layerButton.height >= 44,
    'the layer control should be at least 44×44, got ' + results.layerButton.width + '×' + results.layerButton.height);
  // (c) GPS apagado: la píldora dice el estado, no queda vacía ni oculta.
  results.gpsOffPill = await browser.evaluate(`(() => {
    const pill = document.getElementById('map-gps-status');
    return { text: (pill?.textContent || '').trim(), state: pill?.getAttribute('data-state') || '', hidden: pill?.hidden };
  })()`);
  expect(results.gpsOffPill.text === 'GPS av' && results.gpsOffPill.state === 'off' && results.gpsOffPill.hidden === false,
    'without GPS the pill should read «GPS av», got ' + JSON.stringify(results.gpsOffPill));
  expect(results.initialBlobs === 0, 'below the LOD cut only glyphs are drawn, got ' + results.initialBlobs + ' blobs');
  expect(results.initialFound === 0, 'nothing should be marked found before registering');
  // Glifo de 15-18 px CSS de diámetro (radio 7,5-9 px).
  expect(results.glyphDiameter && results.glyphDiameter.w >= 15 && results.glyphDiameter.w <= 18,
    'glyph diameter should be 15-18 CSS px, got ' + JSON.stringify(results.glyphDiameter));
  // Capa base por defecto: la más neutra (topograatone -> Gråtone).
  expect(results.layerButton.label === 'Bytt kartlag · Gråtone',
    'default base layer should be topograatone, got label ' + results.layerButton.label);
  // El icono sigue sin texto al cambiar de capa: el estado va en aria-label.
  await browser.evaluate(`document.getElementById('toggle-map-layer').click(), true`);
  results.layerToggled = await browser.evaluate(`(() => {
    const btn = document.getElementById('toggle-map-layer');
    return { label: btn?.getAttribute('aria-label') || '', text: (btn?.textContent || '').trim() };
  })()`);
  expect(results.layerToggled.label === 'Bytt kartlag · Topografisk' && results.layerToggled.text === '',
    'toggling the layer should update aria-label without adding text, got ' + JSON.stringify(results.layerToggled));
  await browser.evaluate(`document.getElementById('toggle-map-layer').click(), true`);
  // v13: el arranque no encuadra el municipio. Sin permiso concedido se centra
  // en Flekkefjord a zoom 13-14 (sigue por debajo del LOD: sólo glifos).
  expect(results.initialView.zoom >= INITIAL_ZOOM.min && results.initialView.zoom <= INITIAL_ZOOM.max,
    'initial view should be zoom ' + INITIAL_ZOOM.min + '-' + INITIAL_ZOOM.max + ', got ' + results.initialView.zoom);
  expect(Math.abs(results.initialView.lat - FALLBACK_CENTER.lat) <= INITIAL_TOLERANCE
    && Math.abs(results.initialView.lng - FALLBACK_CENTER.lng) <= INITIAL_TOLERANCE,
    'without geolocation permission the map should center on Flekkefjord ' + JSON.stringify(FALLBACK_CENTER)
    + ', got ' + results.initialView.lat + ',' + results.initialView.lng);
  // La hoja sólo solapa 22 px del canvas (margen negativo); nunca lo tapa.
  expect(results.initialView.mapBottom - results.initialView.sheetTop <= 24,
    'bottom sheet should not cover the map canvas, got ' + (results.initialView.mapBottom - results.initialView.sheetTop) + 'px overlap');

  // 2. Zone focus (F9): el mapa conserva TODOS los glifos; Gyland se resalta y
  // el resto se atenúa (nunca se elimina). La pastilla limpia el foco.
  await browser.evaluate(`document.querySelector('[data-map-zone="Gyland"]').click(), true`);
  const zoneFocusReady = await browser.waitFor(`(() => {
    const all = document.querySelectorAll('.search-zone-glyph');
    return all.length === ${allHeads}
      && document.querySelectorAll('.search-zone-glyph.is-highlighted').length === ${gylandCount}
      && document.querySelectorAll('.search-zone-glyph.is-dimmed').length === ${allHeads - gylandCount};
  })()`, 8000);
  results.zoneFilter = await browser.evaluate(`(() => ({
    total: document.querySelectorAll('.search-zone-glyph').length,
    highlighted: document.querySelectorAll('.search-zone-glyph.is-highlighted').length,
    dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length,
    pill: !document.getElementById('map-focus-pill')?.hidden
  }))()`);
  expect(zoneFocusReady && results.zoneFilter.total === allHeads,
    'Gyland focus should keep all ' + allHeads + ' glyphs, got ' + JSON.stringify(results.zoneFilter));
  expect(results.zoneFilter.highlighted === gylandCount && results.zoneFilter.pill,
    'Gyland focus should highlight ' + gylandCount + ' and show the pill, got ' + JSON.stringify(results.zoneFilter));
  await browser.evaluate(`document.getElementById('map-focus-clear').click(), true`);
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph.is-dimmed').length === 0 && document.querySelectorAll('.search-zone-glyph').length === ${allHeads}`, 6000);
  expect(await openMapScreen(), 'the map should re-fit after clearing the zone focus');

  // 2b. Colección pública: también resalta sin ocultar. Jernhoder deja las 103
  // publicadas a color y atenúa los 7 testpoints de Hidden heads.
  await browser.evaluate(`document.querySelector('[data-map-collection="jernhode"]').click(), true`);
  const jernhodeFocus = await browser.waitFor(`(() => {
    const all = document.querySelectorAll('.search-zone-glyph');
    return all.length === ${allHeads}
      && document.querySelectorAll('.search-zone-glyph.is-highlighted').length === ${totalHeads}
      && document.querySelectorAll('.search-zone-glyph.is-dimmed').length === ${previewCount};
  })()`, 8000);
  results.collectionJernhode = await browser.evaluate(`(() => ({
    glyphs: document.querySelectorAll('.search-zone-glyph').length,
    highlighted: document.querySelectorAll('.search-zone-glyph.is-highlighted').length,
    dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length
  }))()`);
  expect(jernhodeFocus && results.collectionJernhode.highlighted === totalHeads,
    'Jernhoder focus should highlight ' + totalHeads + ' over the full map, got ' + JSON.stringify(results.collectionJernhode));
  expect(results.collectionJernhode.dimmed === previewCount,
    'Jernhoder focus should dim (not remove) the Hidden heads, got ' + JSON.stringify(results.collectionJernhode));
  results.activeCollection = await browser.evaluate(`document.querySelector('[data-map-collection].active')?.dataset.mapCollection || ''`);
  expect(results.activeCollection === 'jernhode', 'active collection chip should be jernhode, got ' + results.activeCollection);
  results.collectionChips = await browser.evaluate(`Array.from(document.querySelectorAll('[data-map-collection]')).map(b => b.dataset.mapCollection)`);
  expect(results.collectionChips.join(',') === 'Alle,jernhode,hidden_head',
    'public map should offer Alle + Jernhoder + Hidden heads, got ' + results.collectionChips.join(','));

  await browser.evaluate(`document.querySelector('[data-map-collection="Alle"]').click(), true`);
  const allFiltered = await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${allHeads}
    && document.querySelectorAll('.search-zone-glyph.is-dimmed').length === 0
    && document.querySelectorAll('.search-zone-glyph.is-highlighted').length === 0`, 6000);
  results.collectionAlle = { glyphs: await countGlyphs(), hidden: await countHiddenGlyphs() };
  expect(allFiltered && results.collectionAlle.glyphs === allHeads && results.collectionAlle.hidden === previewCount,
    'Alle should restore the neutral map with ' + allHeads + ' glyphs and ' + previewCount + ' test points, got ' + JSON.stringify(results.collectionAlle));

  // 3. LOD cercano (zoom >= 15): 110 manchas orgánicas y 110 glifos encima.
  expect(await setMapZoom(BLOB_MIN_ZOOM + 1), 'test should be able to set the map to zoom ' + (BLOB_MIN_ZOOM + 1));
  const blobReady = await browser.waitFor(`document.querySelectorAll('.search-zone-blob').length === ${allHeads}`, 8000);
  results.zoomBlobs = await countBlobs();
  results.zoomGlyphs = await countGlyphs();
  results.zoomHiddenGlyphs = await countHiddenGlyphs();
  results.blobFill = await blobFillRange();
  results.blobStroke = await blobStroke();
  results.blobOrder = await browser.evaluate(`(() => {
    const blob = document.querySelector('.search-zone-blob');
    const glyph = document.querySelector('.search-zone-glyph');
    if (!blob || !glyph) return false;
    return Boolean(blob.compareDocumentPosition(glyph) & Node.DOCUMENT_POSITION_FOLLOWING);
  })()`);
  expect(blobReady && results.zoomBlobs === allHeads,
    'zoom >= 15 should draw ' + allHeads + ' organic blobs, got ' + results.zoomBlobs);
  expect(results.zoomGlyphs === allHeads,
    'zoom >= 15 should keep one glyph over each blob (' + allHeads + '), got ' + results.zoomGlyphs);
  expect(results.zoomHiddenGlyphs === previewCount,
    'near LOD should keep the ' + previewCount + ' Hidden head rings, got ' + results.zoomHiddenGlyphs);
  expect(results.blobOrder, 'the glyph should be drawn after the blob (on top)');
  expect(results.blobStroke && results.blobStroke.interactive === false,
    'the organic blob should be non-interactive so only the glyph opens the popup');
  expect(results.blobFill && results.blobFill.count === allHeads && results.blobFill.min >= BLOB_FILL.min && results.blobFill.max <= BLOB_FILL.max,
    'blobs should use fill-opacity ' + BLOB_FILL.min + '-' + BLOB_FILL.max + ', got ' + JSON.stringify(results.blobFill));
  expect(results.blobStroke && results.blobStroke.stroke === results.blobStroke.fill,
    'blob stroke should be the fill colour, got ' + JSON.stringify(results.blobStroke));
  expect(results.blobStroke && results.blobStroke.strokeOpacity <= 0.5,
    'blob stroke should be very light (stroke-opacity <= 0.5), got ' + JSON.stringify(results.blobStroke));

  // Back to the far LOD: redraw is clean, no duplicated markers.
  expect(await setMapZoom(14), 'test should be able to set the map back to zoom 14');
  const backReady = await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${allHeads}`, 8000);
  results.backGlyphs = await countGlyphs();
  results.backBlobs = await countBlobs();
  expect(backReady && results.backGlyphs === allHeads && results.backBlobs === 0,
    'zooming out should redraw exactly ' + allHeads + ' glyphs, got ' + results.backGlyphs + '/' + results.backBlobs);

  // 4. La ficha del mapa: al abrirla la hoja se pliega (nunca expandida), el
  // pin queda en la mitad superior y la ficha no pasa del 45 % del viewport.
  await installHaptics();
  await browser.evaluate(`document.getElementById('sheet-toggle').click(), true`);
  const sheetExpandedForFicha = await browser.waitFor(`document.getElementById('draggable-sheet')?.dataset.sheetMode === 'expanded'`, 4000);
  await sleep(400);
  results.fichaBefore = await browser.evaluate(`(() => ({
    mode: document.getElementById('draggable-sheet')?.dataset.sheetMode || '',
    sheetTop: Math.round(document.getElementById('draggable-sheet')?.getBoundingClientRect().top || 0)
  }))()`);
  expect(sheetExpandedForFicha && results.fichaBefore.mode === 'expanded',
    'the test should expand the sheet before opening the ficha, got ' + JSON.stringify(results.fichaBefore));
  await browser.evaluate(`(() => {
    const marker = document.querySelector('.leaflet-interactive.search-zone-glyph:not(.is-hidden-head)');
    window.__fichaMarker = marker;
    marker.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
  })()`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-hike-head]')`, 5000);
  await sleep(500);
  results.fichaGeometry = await browser.evaluate(`(() => {
    const sheet = document.getElementById('draggable-sheet');
    const popup = document.querySelector('.leaflet-popup.head-popup') || document.querySelector('.head-popup');
    const marker = window.__fichaMarker;
    const viewport = window.innerHeight;
    const sheetRect = sheet ? sheet.getBoundingClientRect() : null;
    const popupRect = popup ? popup.getBoundingClientRect() : null;
    const markerRect = marker ? marker.getBoundingClientRect() : null;
    return {
      viewport,
      mode: sheet?.dataset.sheetMode || '',
      sheetTop: sheetRect ? Math.round(sheetRect.top) : -1,
      popupHeight: popupRect ? Math.round(popupRect.height) : -1,
      popupTop: popupRect ? Math.round(popupRect.top) : -1,
      popupBottom: popupRect ? Math.round(popupRect.bottom) : -1,
      markerY: markerRect ? Math.round(markerRect.top + markerRect.height / 2) : -1
    };
  })()`);
  results.fichaChrome = await browser.evaluate(`(() => {
    const map = document.getElementById('app-leaflet-map');
    const popup = document.querySelector('.leaflet-popup.head-popup');
    const card = document.querySelector('.head-popup-card');
    const thumb = card?.querySelector('.head-popup-thumb .head-photo');
    const name = card?.querySelector('.head-popup-name');
    const meta = card?.querySelector('.head-popup-meta');
    const primary = card?.querySelector('.popup-primary');
    const actions = card?.querySelector('.head-popup-actions');
    const legend = document.getElementById('sheet-legend');
    const viewport = window.innerHeight;
    const mapRect = map.getBoundingClientRect();
    const popupRect = popup.getBoundingClientRect();
    const wrapRect = popup.querySelector('.leaflet-popup-content-wrapper')?.getBoundingClientRect() || null;
    const overlap = Math.max(0, Math.min(mapRect.bottom, popupRect.bottom) - Math.max(mapRect.top, popupRect.top));
    const free = Math.max(0, mapRect.height - overlap);
    const thumbRect = thumb ? thumb.getBoundingClientRect() : null;
    const primaryRect = primary ? primary.getBoundingClientRect() : null;
    const actionsRect = actions ? actions.getBoundingClientRect() : null;
    return {
      freeRatio: Math.round((free / viewport) * 1000) / 1000,
      sheet: getComputedStyle(document.getElementById('draggable-sheet')).display,
      sheetHeight: Math.round(document.getElementById('draggable-sheet')?.getBoundingClientRect().height || 0),
      legendHeight: Math.round(legend ? legend.getBoundingClientRect().height : 0),
      controls: getComputedStyle(document.querySelector('.map-gps-controls')).display,
      gpsPillHeight: Math.round(document.getElementById('map-gps-status')?.getBoundingClientRect().height || 0),
      bannerHidden: document.getElementById('map-near-banner').hidden,
      popupTop: Math.round(popupRect.top),
      mapTop: Math.round(mapRect.top),
      cardWidth: wrapRect ? Math.round(wrapRect.width) : 0,
      thumbWidth: Math.round(thumbRect?.width || 0),
      thumbHeight: Math.round(thumbRect?.height || 0),
      name: (name?.textContent || '').trim(),
      nameSize: name ? getComputedStyle(name).fontSize : '',
      nameWeight: name ? getComputedStyle(name).fontWeight : '',
      nameTracking: name ? getComputedStyle(name).letterSpacing : '',
      meta: (meta?.textContent || '').replace(/\\s+/g, ' ').trim(),
      primaryText: (primary?.textContent || '').trim(),
      primaryRatio: actionsRect && primaryRect ? Math.round((primaryRect.width / actionsRect.width) * 100) / 100 : 0,
      actionHeights: Array.from(document.querySelectorAll('.head-popup-actions .btn')).map(el => Math.round(el.getBoundingClientRect().height)),
      hasInfo: Boolean(document.querySelector('.head-popup-card [data-head-info]'))
    };
  })()`);
  expect(results.fichaGeometry.mode === 'peek',
    'opening a ficha must leave the sheet in «peek», got ' + JSON.stringify(results.fichaGeometry));
  expect(results.fichaChrome.sheet !== 'none' && results.fichaChrome.sheetHeight <= 84 && results.fichaChrome.legendHeight === 0,
    'opening a ficha must collapse the sheet to a peek strip (legend hidden), got ' + JSON.stringify(results.fichaChrome));
  expect(results.fichaChrome.controls === 'none' && results.fichaChrome.gpsPillHeight === 0 && results.fichaChrome.bannerHidden,
    'opening a ficha must hide position controls, the GPS state chip and the proximity banner, got ' + JSON.stringify(results.fichaChrome));
  expect(results.fichaChrome.freeRatio >= 0.55,
    'with the ficha open at least 55 % of the viewport must stay free map, got ' + results.fichaChrome.freeRatio);
  expect(results.fichaChrome.popupTop >= results.fichaChrome.mapTop + 60,
    'the ficha must not overlap the floating pills, got ' + JSON.stringify(results.fichaChrome));
  expect(results.fichaChrome.cardWidth >= 264 && results.fichaChrome.cardWidth <= 276,
    'the anchored card should be 264-276 px wide, got ' + results.fichaChrome.cardWidth);
  expect(results.fichaChrome.thumbWidth >= 48 && results.fichaChrome.thumbWidth <= 56
    && results.fichaChrome.thumbHeight >= 48 && results.fichaChrome.thumbHeight <= 56,
    'the ficha thumbnail should be 52 px, got ' + results.fichaChrome.thumbWidth + '×' + results.fichaChrome.thumbHeight);
  expect(results.fichaChrome.name.length > 1 && Number(results.fichaChrome.nameWeight) >= 700
    && parseFloat(results.fichaChrome.nameTracking) < 0,
    'the piece name should be the display title (700+, negative tracking), got ' + JSON.stringify(results.fichaChrome));
  expect(results.fichaChrome.primaryText === 'Let her' && results.fichaChrome.primaryRatio >= 0.45 && results.fichaChrome.primaryRatio <= 0.55,
    'the primary action should take half the row, got ' + JSON.stringify(results.fichaChrome));
  expect(results.fichaChrome.actionHeights.length === 2
    && results.fichaChrome.actionHeights.every(h => h >= 36 && h <= 38),
    'the two ficha actions should share a 36-38 px height, got ' + JSON.stringify(results.fichaChrome.actionHeights));
  expect(results.fichaChrome.hasInfo, 'the ficha should offer a discreet «Mer info» control');
  expect(results.fichaGeometry.popupHeight > 0 && results.fichaGeometry.popupHeight <= results.fichaGeometry.viewport * 0.45,
    'the ficha should stay under 45 % of the viewport, got ' + JSON.stringify(results.fichaGeometry));
  expect(results.fichaGeometry.markerY > 0 && results.fichaGeometry.markerY <= results.fichaGeometry.viewport * 0.55,
    'the pin should land in the upper 55 % after opening the ficha, got ' + JSON.stringify(results.fichaGeometry));
  expect(results.fichaGeometry.popupBottom <= results.fichaGeometry.markerY,
    'the ficha must not cover its pin, got ' + JSON.stringify(results.fichaGeometry));
  results.fichaHaptics = await browser.evaluate(`window.__haptics.slice()`);
  expect(results.fichaHaptics.filter(pattern => pattern === 12).length === 1,
    'expanding fired one pulse and the ficha auto-collapse none, got ' + JSON.stringify(results.fichaHaptics));
  await browser.waitFor(`(() => {
    const img = document.querySelector('.leaflet-popup-content .head-photo img');
    return Boolean(img && img.naturalWidth > 0);
  })()`, 5000);
  results.popup = await browser.evaluate(`JSON.stringify({
    name: document.querySelector('.leaflet-popup-content b')?.textContent || '',
    headId: document.querySelector('.leaflet-popup-content [data-head-id]')?.getAttribute('data-head-id') || '',
    hasHike: !!document.querySelector('.leaflet-popup-content [data-hike-head]'),
    primaryAction: (document.querySelector('.leaflet-popup-content [data-hike-head]')?.textContent || '').trim(),
    primaryClasses: document.querySelector('.leaflet-popup-content [data-hike-head]')?.className || '',
    hasOpenHead: !!document.querySelector('.leaflet-popup-content [data-open-head]'),
    directions: (() => {
      const link = document.querySelector('.leaflet-popup-content a[href*="maps"]');
      if (!link) return null;
      return {
        text: (link.textContent || '').trim(),
        href: link.getAttribute('href') || '',
        target: link.getAttribute('target') || '',
        rel: link.getAttribute('rel') || '',
        primary: link.classList.contains('btn-primary'),
        color: getComputedStyle(link).color
      };
    })(),
    externalLinks: document.querySelectorAll('.leaflet-popup-content a[target="_blank"]').length,
    missingPhoto: (document.querySelector('.leaflet-popup-content .photo-missing')?.textContent || '').trim(),
    placeholder: !!document.querySelector('.leaflet-popup-content .head-photo.is-placeholder'),
    photoSrc: document.querySelector('.leaflet-popup-content .head-photo img')?.getAttribute('src') || '',
    photoNaturalWidth: document.querySelector('.leaflet-popup-content .head-photo img')?.naturalWidth || 0,
    photoHeight: document.querySelector('.leaflet-popup-content .head-photo')?.getBoundingClientRect().height || 0,
    coordinates: (document.querySelector('.leaflet-popup-content .head-popup-coords')?.textContent || '').trim()
  })`).then(JSON.parse);
  const popupHead = headById.get(results.popup.headId);
  const popupPoint = data.points.find(point => String(point.id) === results.popup.headId);
  expect(results.popup.hasHike, 'popup should offer the main action («Let her»)');
  expect(results.popup.primaryAction === 'Let her',
    'the ficha main action should be «Let her», got "' + results.popup.primaryAction + '"');
  expect(/btn-primary/.test(results.popup.primaryClasses),
    '«Let her» should look like the primary action, got class "' + results.popup.primaryClasses + '"');
  expect(!results.popup.hasOpenHead, '«Vis på kartet» must be gone from the public ficha');
  // Google Maps es una salida secundaria explícita, nunca la acción principal.
  expect(results.popup.directions, 'the ficha should offer «Veibeskrivelse»');
  expect(results.popup.directions.text === 'Veibeskrivelse',
    'directions should be labelled «Veibeskrivelse», got "' + (results.popup.directions && results.popup.directions.text) + '"');
  expect(results.popup.directions.target === '_blank', 'directions should open in a new tab (target=_blank)');
  expect(/noopener/.test(results.popup.directions.rel) && /noreferrer/.test(results.popup.directions.rel),
    'directions should carry rel="noopener noreferrer", got "' + results.popup.directions.rel + '"');
  expect(!results.popup.directions.primary, 'directions must not look like the primary action');
  // El enlace secundario usa la paleta (verde bosque), nunca el azul de Leaflet.
  expect(results.popup.directions.color === 'rgb(36, 61, 49)',
    'directions should use the forest palette, got ' + results.popup.directions.color);
  expect(results.popup.externalLinks === 1,
    'Veibeskrivelse should be the only external link in the ficha, got ' + results.popup.externalLinks);
  expect(results.popup.name.length > 1, 'popup should name the head');
  // v13: sin foto real la ficha muestra el placeholder del archivo, sin sello
  // textual: «Mangler foto» queda reservado al modo campo (?field=1).
  expect(results.popup.missingPhoto === '',
    'popup should not overlay «Mangler foto» by default, got "' + results.popup.missingPhoto + '"');
  expect(results.popup.placeholder && /placeholder-heads\.webp$/.test(results.popup.photoSrc),
    'popup should use the placeholder heads image, got "' + results.popup.photoSrc + '"');
  expect(results.popup.photoNaturalWidth > 0,
    'popup placeholder image should load, got naturalWidth ' + results.popup.photoNaturalWidth);
  expect(results.popup.photoHeight >= 48 && results.popup.photoHeight <= 56,
    'popup should show the 52 px thumbnail, got ' + results.popup.photoHeight + 'px');
  // v16: las coordenadas exactas son material de campo: la ficha pública no las enseña.
  expect(results.popup.coordinates === '',
    'public ficha must not show coordinates, got "' + results.popup.coordinates + '"');
  expect(Boolean(popupHead) && Boolean(popupPoint), 'the popup head should exist in the verified dataset, got "' + results.popup.headId + '"');

  // 4a-bis. v17d: el estado GPS vive junto a los controles de posición (no hay
  // píldora suelta) y la ficha ofrece «Mer info» con el tiempo de SUS coordenadas.
  results.gpsChrome = await browser.evaluate(`(() => {
    const gps = document.getElementById('map-gps-status');
    return {
      inControls: Boolean(gps && gps.closest('.map-gps-controls')),
      text: (gps?.textContent || '').trim(),
      floating: Boolean(document.querySelector('.map-stage > .map-gps-status'))
    };
  })()`);
  expect(results.gpsChrome.inControls && !results.gpsChrome.floating,
    'the GPS state should live with the position controls, got ' + JSON.stringify(results.gpsChrome));
  expect(results.gpsChrome.text === 'GPS på' || results.gpsChrome.text === 'GPS av',
    'the GPS state chip should read «GPS på»/«GPS av», got ' + JSON.stringify(results.gpsChrome));
  // Distancia única: con la ficha abierta no se ve otra línea con distancia. Sin
  // fix válido la tarjeta no inventa una distancia (no hay dato real).
  results.singleDistance = await browser.evaluate(`(() => {
    const popupText = (document.querySelector('.leaflet-popup-content')?.textContent || '');
    const nearestRow = document.getElementById('sheet-nearest');
    const nearestVisible = nearestRow ? nearestRow.getBoundingClientRect().height > 0 : false;
    const gpsOn = (document.getElementById('map-gps-status')?.textContent || '').trim() === 'GPS på';
    return { popupHasDistance: /(km|m) unna/.test(popupText), nearestVisible, gpsOn };
  })()`);
  expect(!results.singleDistance.nearestVisible && (results.singleDistance.popupHasDistance || !results.singleDistance.gpsOn),
    'with the ficha open only the card distance should be visible, got ' + JSON.stringify(results.singleDistance));

  // «Mer info»: se abre sin perder el mapa y pide el tiempo de las coordenadas
  // de la pieza (fetch stubbeado para no depender de la red).
  await browser.evaluate(`(() => {
    window.__weatherCalls = [];
    const realFetch = window.fetch;
    window.__realFetch = realFetch;
    window.fetch = function (input, init) {
      const url = String(input && input.url ? input.url : input);
      if (url.indexOf('locationforecast') === -1) return realFetch.call(this, input, init);
      window.__weatherCalls.push(url);
      return Promise.resolve(new Response(JSON.stringify({ properties: { timeseries: [
        { time: new Date().toISOString(), data: { instant: { details: { air_temperature: 4.6, wind_speed: 3.2 } }, next_1_hours: { summary: { symbol_code: 'clearsky_day' } } } }
      ] } }), { status: 200, headers: { 'Content-Type': 'application/json' } }));
    };
    return true;
  })()`);
  await browser.evaluate(`document.querySelector('.head-popup-card [data-head-info]').click(), true`);
  const infoReady = await browser.waitFor(`!!document.getElementById('head-info') && !document.getElementById('head-info').hidden`, 4000);
  const infoWeatherReady = await browser.waitFor(`(() => {
    const w = document.getElementById('head-info-weather');
    return Boolean(w && !w.hidden && /°C/.test(w.textContent || ''));
  })()`, 6000);
  results.headInfo = await browser.evaluate(`(() => {
    const overlay = document.getElementById('head-info');
    const title = document.getElementById('head-info-title');
    const meta = document.getElementById('head-info-meta');
    const weather = document.getElementById('head-info-weather');
    return {
      open: Boolean(overlay && !overlay.hidden),
      title: (title?.textContent || '').trim(),
      meta: (meta?.textContent || '').replace(/\\s+/g, ' ').trim(),
      weather: weather && !weather.hidden ? weather.textContent.replace(/\\s+/g, ' ').trim() : '',
      calls: window.__weatherCalls.slice(),
      screen: document.getElementById('current-screen-label')?.textContent || ''
    };
  })()`);
  expect(infoReady && results.headInfo.open && results.headInfo.title.length > 1,
    '«Mer info» should open a detail view for the piece, got ' + JSON.stringify(results.headInfo));
  expect(/03/.test(results.headInfo.screen), '«Mer info» must not navigate away from the map, got ' + results.headInfo.screen);
  expect(results.headInfo.calls.length >= 1 && /lat=/.test(results.headInfo.calls[0]),
    '«Mer info» should request weather for the piece coordinates, got ' + JSON.stringify(results.headInfo.calls));
  expect(infoWeatherReady && /°C/.test(results.headInfo.weather) && /m\/s/.test(results.headInfo.weather),
    'the detail view should show the piece weather (temp + wind), got ' + JSON.stringify(results.headInfo.weather));
  // Reabrir la misma pieza no repite la llamada: caché en memoria por sesión.
  await browser.evaluate(`document.getElementById('head-info-close').click(), true`);
  await browser.evaluate(`document.querySelector('.head-popup-card [data-head-info]').click(), true`);
  await sleep(700);
  results.headInfoReopen = await browser.evaluate(`({ calls: window.__weatherCalls.length, open: !document.getElementById('head-info').hidden })`);
  expect(results.headInfoReopen.open && results.headInfoReopen.calls === results.headInfo.calls.length,
    'reopening «Mer info» must reuse the session weather cache, got ' + JSON.stringify(results.headInfoReopen));
  await browser.evaluate(`document.getElementById('head-info-close').click(), true`);
  await sleep(300);
  results.headInfoClosed = await browser.evaluate(`({ hidden: document.getElementById('head-info').hidden, popup: Boolean(document.querySelector('.leaflet-popup-content')) })`);
  expect(results.headInfoClosed.hidden && results.headInfoClosed.popup,
    'closing «Mer info» must keep the map and ficha state, got ' + JSON.stringify(results.headInfoClosed));
  await browser.evaluate(`window.fetch = window.__realFetch; true`);


  // 4b. «Let her» es la acción principal: centra el área de búsqueda de la pieza
  // (18-25 m del punto real) a zoom ~17 y cierra la ficha, sin salir de la app.
  const searchCenter = headSearchCenterOf(popupPoint);
  await browser.evaluate(`window.__openCalls = 0; window.open = function () { window.__openCalls += 1; return null; }; window.__hrefBefore = location.href; true`);
  await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-hike-head]').click(), true`);
  const popupFocused = await browser.waitFor(`(() => {
    const map = window.__testMap;
    if (!map) return false;
    const center = map.getCenter();
    return !document.querySelector('.leaflet-popup-content')
      && map.getZoom() >= 16.5 && map.getZoom() <= 17.5
      && Math.abs(center.lat - ${searchCenter.lat}) <= 0.00025
      && Math.abs(center.lng - ${searchCenter.lng}) <= 0.00025;
  })()`, 10000);
  results.popupFocus = await browser.evaluate(`(() => {
    const map = window.__testMap;
    const center = map ? map.getCenter() : null;
    return {
      screen: document.getElementById('current-screen-label')?.textContent || '',
      zoom: map ? map.getZoom() : 0,
      lat: center ? Math.round(center.lat * 10000) / 10000 : 0,
      lng: center ? Math.round(center.lng * 10000) / 10000 : 0,
      popupOpen: !!document.querySelector('.leaflet-popup-content'),
      openCalls: window.__openCalls,
      sameHref: location.href === window.__hrefBefore
    };
  })()`);
  expect(popupFocused, '«Let her» should center the search area at zoom 17 and close the ficha, got ' + JSON.stringify(results.popupFocus));
  expect(/03/.test(results.popupFocus.screen), '«Let her» should stay on the map tab, got ' + results.popupFocus.screen);
  expect(!results.popupFocus.popupOpen, '«Let her» should close the ficha');
  expect(results.popupFocus.openCalls === 0, 'the main action must not call window.open, got ' + results.popupFocus.openCalls);
  expect(results.popupFocus.sameHref, 'the main action must not navigate away from the app');

  // 4c. v16: ningún flujo activo navega a 07 Underveis. «Let her» ya no abre el
  // radar y no queda ningún control público con ruta a la vieja pantalla.
  await sleep(500);
  results.afterLetHer = await browser.evaluate(`(() => ({
    screen: document.getElementById('current-screen-label')?.textContent || '',
    entries: document.querySelectorAll('[data-nav="underveis"]').length,
    inspectorJump: Boolean(document.querySelector('.inspector-bar [data-jump="underveis"]'))
  }))()`);
  expect(/03/.test(results.afterLetHer.screen),
    '«Let her» must not navigate to 07, got ' + results.afterLetHer.screen);
  expect(results.afterLetHer.entries === 0,
    'no active control should route to 07 Underveis, got ' + results.afterLetHer.entries);
  expect(results.afterLetHer.inspectorJump,
    'only the hidden test inspector may reach 07');

  // El registro de la vieja vista sigue vivo para la cobertura GPS: se llega por
  // el inspector oculto, no por un flujo de producto.
  await browser.evaluate(`document.querySelector('[data-jump="underveis"]').click(), true`);
  await browser.waitFor(`!!document.getElementById('distance-sim-slider')`, 4000);
  await browser.evaluate(`(() => { const s = document.getElementById('distance-sim-slider'); s.value = 3; s.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await sleep(200);
  await installHaptics();
  await browser.evaluate(`document.getElementById('quick-checkin-btn').click(), true`);
  await sleep(400);
  results.registered = await browser.evaluate(`document.getElementById('current-screen-label')?.textContent || ''`);
  results.foundHaptics = await browser.evaluate(`window.__haptics.slice()`);
  expect(/08/.test(results.registered), 'registering should open 08 Funnet, got ' + results.registered);
  expect(results.foundHaptics.filter(pattern => pattern === 12).length === 1,
    'marking a head found should fire one 12 ms pulse, got ' + JSON.stringify(results.foundHaptics));

  await openMapScreen();
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${allHeads}`, 8000);
  results.afterGlyphs = await countGlyphs();
  results.afterFound = await countFoundGlyphs();
  expect(results.afterFound === 1, 'the registered head should turn moss in glyph mode, got ' + results.afterFound);
  expect(results.afterGlyphs === allHeads, 'all visible heads should stay drawn as glyphs, got ' + results.afterGlyphs);
  results.foundGlyphFill = await glyphFill('.search-zone-glyph.is-found');
  expect(results.foundGlyphFill === '#5c7a67', 'found glyph should use the calm moss colour, got ' + results.foundGlyphFill);

  // 5. Found state also holds in the near LOD (blob + glyph over it).
  expect(await setMapZoom(BLOB_MIN_ZOOM + 1), 'the second map should also reach zoom ' + (BLOB_MIN_ZOOM + 1));
  await browser.waitFor(`document.querySelectorAll('.search-zone-blob').length === ${allHeads}`, 8000);
  results.foundBlobs = await countFoundBlobs();
  results.foundGlyphsNear = await countFoundGlyphs();
  results.blobFoundFill = await glyphFill('.search-zone-blob.is-found');
  expect(results.foundBlobs === 1, 'the registered head should be a found blob at zoom >= 15, got ' + results.foundBlobs);
  expect(results.foundGlyphsNear === 1, 'the registered head should keep its found glyph over the blob, got ' + results.foundGlyphsNear);
  expect(results.blobFoundFill === '#5c7a67', 'found blob should keep the moss colour, got ' + results.blobFoundFill);

  await browser.evaluate(`(() => {
    const found = document.querySelector('.search-zone-glyph.is-found');
    found.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
  })()`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content')`, 5000);
  results.foundPopup = await browser.evaluate(`(document.querySelector('.leaflet-popup-content')?.textContent || '').replace(/\\s+/g, ' ').trim()`);
  expect(results.foundPopup.includes('Del oppdagelsen'),
    'found glyph popup should offer «Del oppdagelsen», got ' + results.foundPopup);

  // 5b. v17c: la ficha de una pieza encontrada ofrece «Del oppdagelsen» y reutiliza
  // la postal existente (canvas 1080×1920, foto oficial y «Bruk eget bilde»),
  // con el mismo camino de compartir/descarga.
  results.foundFichaShare = await browser.evaluate(`(() => {
    const button = document.querySelector('.leaflet-popup-content [data-share-head]');
    return { present: Boolean(button), text: (button?.textContent || '').trim() };
  })()`);
  expect(results.foundFichaShare.present && results.foundFichaShare.text === 'Del oppdagelsen',
    'the found ficha should offer «Del oppdagelsen», got ' + JSON.stringify(results.foundFichaShare));
  await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-share-head]').click(), true`);
  const fichaShareReady = await browser.waitFor(`document.getElementById('share-card-canvas')?.dataset.photo === 'ready'`, 12000);
  results.fichaShareCard = await browser.evaluate(`(() => {
    const canvas = document.getElementById('share-card-canvas');
    return {
      open: !document.getElementById('share-card')?.hidden,
      width: canvas?.width || 0,
      height: canvas?.height || 0,
      photo: canvas?.dataset.photo || '',
      fileInput: Boolean(document.querySelector('#share-photo-input[type="file"][accept^="image/"][capture]')),
      controls: Array.from(document.querySelectorAll('.share-controls button, .share-controls label')).map(n => (n.textContent || '').trim())
    };
  })()`);
  expect(fichaShareReady && results.fichaShareCard.open,
    '«Del oppdagelsen» should open the existing share sheet, got ' + JSON.stringify(results.fichaShareCard));
  expect(results.fichaShareCard.width === 1080 && results.fichaShareCard.height === 1920,
    'the ficha postcard should reuse the 1080×1920 canvas, got ' + JSON.stringify(results.fichaShareCard));
  expect(results.fichaShareCard.fileInput && results.fichaShareCard.controls.indexOf('Bruk eget bilde') !== -1,
    'the ficha postcard should offer «Bruk eget bilde», got ' + JSON.stringify(results.fichaShareCard));

  await browser.evaluate(`(() => {
    window.__fichaShareCalls = 0;
    window.__fichaDownloads = 0;
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: function () { return false; } });
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: function () { window.__fichaShareCalls += 1; return Promise.resolve(); }
    });
    window.__fichaRealAnchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { window.__fichaDownloads += 1; };
    return true;
  })()`);
  await browser.evaluate(`document.getElementById('share-card-send').click(), true`);
  const fichaFallback = await browser.waitFor(`window.__fichaDownloads > 0`, 10000);
  results.fichaShareFallback = await browser.evaluate(`({ downloads: window.__fichaDownloads, calls: window.__fichaShareCalls })`);
  expect(fichaFallback && results.fichaShareFallback.calls === 0 && results.fichaShareFallback.downloads > 0,
    'without file support the ficha postcard must fall back to a download, got ' + JSON.stringify(results.fichaShareFallback));
  // Se restauran los stubs para el resto de la suite (16b los redefine).
  await browser.evaluate(`(() => {
    if (window.__fichaRealAnchorClick) HTMLAnchorElement.prototype.click = window.__fichaRealAnchorClick;
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: undefined });
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined });
    return true;
  })()`);
  await browser.evaluate(`document.getElementById('share-card-close').click(), true`);
  await browser.waitFor(`document.getElementById('share-card')?.hidden === true`, 4000);
  results.fichaAfterShare = await browser.evaluate(`(() => ({
    popupOpen: Boolean(document.querySelector('.leaflet-popup-content')),
    shareHidden: document.getElementById('share-card')?.hidden
  }))()`);
  expect(results.fichaAfterShare.shareHidden && results.fichaAfterShare.popupOpen,
    'closing the ficha postcard should return to the open map ficha, got ' + JSON.stringify(results.fichaAfterShare));

  // 6. Collection list: found head with check + placeholder image, no seal.
  await browser.evaluate(`document.querySelector('[data-jump="samling"]').click(), true`);
  const nameShown = await browser.waitFor(`document.body.textContent.includes(${JSON.stringify(results.popup.name)})`, 5000);
  await browser.waitFor(`(() => {
    const img = document.querySelector('.catalog-row .head-photo img');
    return Boolean(img && img.naturalWidth > 0);
  })()`, 5000);
  results.collection = nameShown && await browser.evaluate(`document.body.textContent.includes(${JSON.stringify(String.fromCharCode(10003))})`);
  results.listPhoto = await browser.evaluate(`(() => {
    const img = document.querySelector('.catalog-row .head-photo img');
    return {
      missingPhoto: (document.querySelector('.catalog-row .photo-missing')?.textContent || '').trim(),
      placeholder: !!document.querySelector('.catalog-row .head-photo.is-placeholder'),
      src: img?.getAttribute('src') || '',
      naturalWidth: img?.naturalWidth || 0
    };
  })()`);
  expect(results.collection, 'collection should list the found head with a check');
  expect(results.listPhoto.missingPhoto === '',
    'collection list should not mark «Mangler foto» by default, got "' + results.listPhoto.missingPhoto + '"');
  expect(results.listPhoto.placeholder && /placeholder-heads\.webp$/.test(results.listPhoto.src),
    'collection thumb should use the placeholder heads image, got "' + results.listPhoto.src + '"');
  expect(results.listPhoto.naturalWidth > 0,
    'collection placeholder should load, got naturalWidth ' + results.listPhoto.naturalWidth);

  // 6c. Tocar una pieza no expulsa de la app: fila de Samling -> Kart, centrada
  // en la pieza a zoom 15-16 con su ficha abierta, sin pestaña nueva.
  const foundHeadId = await browser.evaluate(`document.querySelector('.catalog-row[data-open-head]')?.dataset.openHead || ''`);
  const foundHead = headById.get(foundHeadId) || { name: '', zone: '', lat: 0, lng: 0 };
  results.samlingRow = await browser.evaluate(`(() => {
    const row = document.querySelector('.catalog-row[data-open-head]');
    return {
      id: row?.dataset.openHead || '',
      role: row?.getAttribute('role') || '',
      tabindex: row?.getAttribute('tabindex') || '',
      label: row?.getAttribute('aria-label') || ''
    };
  })()`);
  expect(Boolean(foundHead), 'the found head should exist in the verified dataset, got "' + foundHeadId + '"');
  expect(results.samlingRow.role === 'button' && results.samlingRow.tabindex === '0',
    'collection rows should be real buttons, got ' + JSON.stringify(results.samlingRow));
  expect(/^Vis .+ \(#\d{3}\) på kartet, .+$/.test(results.samlingRow.label),
    'collection row should expose name, number and zone, got "' + results.samlingRow.label + '"');
  expect(foundHead && results.samlingRow.label.includes(foundHead.name) && results.samlingRow.label.includes(foundHead.zone),
    'collection row label should name the head and its zone, got "' + results.samlingRow.label + '"');

  await browser.evaluate(`window.__openCalls = 0; window.open = function () { window.__openCalls += 1; return null; }; window.__hrefBefore = location.href; true`);
  await browser.evaluate(`document.querySelector('.catalog-row[data-open-head]').click(), true`);
  const samlingFocused = await browser.waitFor(`(() => {
    const map = window.__testMap;
    const popup = document.querySelector('.leaflet-popup-content [data-head-id]');
    if (!map || !popup) return false;
    const center = map.getCenter();
    return popup.getAttribute('data-head-id') === ${JSON.stringify(foundHeadId)}
      && Math.abs(center.lat - ${foundHead.lat}) <= ${HEAD_TOLERANCE}
      && Math.abs(center.lng - ${foundHead.lng}) <= ${HEAD_TOLERANCE}
      && map.getZoom() >= ${FOCUS_ZOOM.min} && map.getZoom() <= ${FOCUS_ZOOM.max};
  })()`, 12000);
  results.samlingNav = await browser.evaluate(`(() => {
    const map = window.__testMap;
    const center = map ? map.getCenter() : null;
    return {
      screen: document.getElementById('current-screen-label')?.textContent || '',
      zoom: map ? map.getZoom() : 0,
      lat: center ? Math.round(center.lat * 10000) / 10000 : 0,
      lng: center ? Math.round(center.lng * 10000) / 10000 : 0,
      popupName: (document.querySelector('.leaflet-popup-content b')?.textContent || '').trim(),
      openCalls: window.__openCalls,
      sameHref: location.href === window.__hrefBefore
    };
  })()`);
  expect(samlingFocused, 'tapping a collection row should center the head at zoom 15-16 with its ficha open, got ' + JSON.stringify(results.samlingNav));
  expect(/03/.test(results.samlingNav.screen), 'tapping a collection row should land on the map tab, got ' + results.samlingNav.screen);
  expect(results.samlingNav.popupName === foundHead.name,
    'the opened ficha should name the head, got "' + results.samlingNav.popupName + '"');
  expect(results.samlingNav.openCalls === 0, 'tapping a collection row must not call window.open, got ' + results.samlingNav.openCalls);
  expect(results.samlingNav.sameHref, 'tapping a collection row must not change location.href');

  // La misma fila responde a Enter (role=button + teclado).
  await browser.evaluate(`document.querySelector('[data-jump="samling"]').click(), true`);
  await browser.waitFor(`!!document.querySelector('.catalog-row[data-open-head]')`, 6000);
  await browser.evaluate(`document.querySelector('.catalog-row[data-open-head]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })), true`);
  const samlingKeyboard = await browser.waitFor(`(() => {
    const map = window.__testMap;
    const popup = document.querySelector('.leaflet-popup-content [data-head-id]');
    if (!map || !popup) return false;
    const center = map.getCenter();
    return popup.getAttribute('data-head-id') === ${JSON.stringify(foundHeadId)}
      && Math.abs(center.lat - ${foundHead.lat}) <= ${HEAD_TOLERANCE}
      && Math.abs(center.lng - ${foundHead.lng}) <= ${HEAD_TOLERANCE};
  })()`, 12000);
  results.samlingKeyboard = await browser.evaluate(`document.getElementById('current-screen-label')?.textContent || ''`);
  expect(samlingKeyboard && /03/.test(results.samlingKeyboard),
    'Enter on a collection row should open the head on the map, got ' + results.samlingKeyboard);

  // 6d. La ficha del sendero también lleva la pieza al mapa (nunca fuera).
  // Utforsk ya no lista turer de ejemplo: el detalle sigue vivo desde Samling.
  await browser.evaluate(`document.querySelector('[data-jump="samling"]').click(), true`);
  await browser.waitFor(`!!document.querySelector('#collection-grid [data-trail]:not([hidden])')`, 6000);
  await browser.evaluate(`document.querySelector('#collection-grid [data-trail]:not([hidden])').click(), true`);
  await browser.waitFor(`!!document.querySelector('[data-open-head]')`, 6000);
  results.detailHeadId = await browser.evaluate(`document.querySelector('[data-open-head]')?.dataset.openHead || ''`);
  const detailHead = headById.get(results.detailHeadId);
  expect(Boolean(detailHead), 'the trail detail should expose its head, got "' + results.detailHeadId + '"');
  await browser.evaluate(`document.querySelector('[data-open-head]').click(), true`);
  const detailFocused = await browser.waitFor(`(() => {
    const map = window.__testMap;
    const popup = document.querySelector('.leaflet-popup-content [data-head-id]');
    if (!map || !popup) return false;
    const center = map.getCenter();
    return popup.getAttribute('data-head-id') === ${JSON.stringify(results.detailHeadId)}
      && Math.abs(center.lat - ${detailHead ? detailHead.lat : 0}) <= ${HEAD_TOLERANCE}
      && Math.abs(center.lng - ${detailHead ? detailHead.lng : 0}) <= ${HEAD_TOLERANCE}
      && map.getZoom() >= ${FOCUS_ZOOM.min} && map.getZoom() <= ${FOCUS_ZOOM.max};
  })()`, 12000);
  results.detailNav = await browser.evaluate(`(() => ({
    screen: document.getElementById('current-screen-label')?.textContent || '',
    zoom: window.__testMap ? window.__testMap.getZoom() : 0,
    popup: (document.querySelector('.leaflet-popup-content')?.textContent || '').replace(/\\s+/g, ' ').trim()
  }))()`);
  expect(detailFocused && /03/.test(results.detailNav.screen),
    'the trail ficha should open its head on the map, got ' + JSON.stringify(results.detailNav));
  expect(detailHead && results.detailNav.popup.includes(detailHead.name),
    'the opened ficha should name the trail head, got "' + results.detailNav.popup + '"');

  // 6b. ?field=1: el sello «Mangler foto» vuelve, en la lista y en la ficha.
  await browser.goto(`${base}${appPath}?field=1`);
  await browser.evaluate(`document.querySelector('[data-jump="samling"]').click(), true`);
  const fieldListReady = await browser.waitFor(`!!document.querySelector('.catalog-row .photo-missing')`, 6000);
  results.fieldList = await browser.evaluate(`(() => ({
    seal: (document.querySelector('.catalog-row .photo-missing')?.textContent || '').trim(),
    placeholder: !!document.querySelector('.catalog-row .head-photo.is-placeholder')
  }))()`);
  expect(fieldListReady && results.fieldList.seal === 'Mangler foto',
    '?field=1 should bring the «Mangler foto» seal back to the list, got ' + JSON.stringify(results.fieldList));
  expect(results.fieldList.placeholder, '?field=1 should keep the placeholder image under the seal');
  expect(await openMapScreen(), '?field=1 map screen should mount Leaflet');
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${allHeads}`, 12000);
  await browser.evaluate(`(() => {
    const marker = document.querySelector('.leaflet-interactive.search-zone-glyph:not(.is-hidden-head)');
    marker.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
  })()`);
  const fieldPopupReady = await browser.waitFor(`!!document.querySelector('.leaflet-popup-content .photo-missing')`, 5000);
  results.fieldPopup = await browser.evaluate(`({
    seal: (document.querySelector('.leaflet-popup-content .photo-missing')?.textContent || '').trim(),
    placeholder: !!document.querySelector('.leaflet-popup-content .head-photo.is-placeholder')
  })`);
  expect(fieldPopupReady && results.fieldPopup.seal === 'Mangler foto',
    '?field=1 should bring the «Mangler foto» seal back to the ficha, got ' + JSON.stringify(results.fieldPopup));

  // 7. ?preview=1 forces the Hidden heads dataset without touching the counters.
  await browser.goto(`${base}${appPath}?preview=1`);
  expect(await patchLeaflet(), 'preview page should expose Leaflet before mounting the map');
  expect(await openMapScreen(), 'preview map screen should mount Leaflet');
  const previewReady = await browser.waitFor(`document.querySelectorAll('.search-zone-glyph.is-hidden-head').length === ${previewCount}`, 12000);
  results.previewGlyphs = await countGlyphs();
  results.previewHidden = await countHiddenGlyphs();
  results.previewLabel = await countLabel();
  results.previewLegend = await browser.evaluate(`(document.getElementById('sheet-legend')?.textContent || '').replace(/\\s+/g, ' ').trim()`);
  expect(previewReady, 'preview should draw ' + previewCount + ' Hidden head ring glyphs, got ' + results.previewHidden);
  expect(results.previewGlyphs === allHeads, 'preview glyphs should be ' + allHeads + ', got ' + results.previewGlyphs);
  expect(/\/\s*107$/.test(results.previewLabel.trim()), 'preview must not change the Jernhoder counter, got ' + results.previewLabel);
  expect(/Hidden heads/.test(results.previewLegend), 'preview legend should name Hidden heads, got ' + results.previewLegend);

  // ?preview=1 recupera el chip de colección (7 testpoints) y sigue sin enseñar
  // coordenadas exactas: eso queda reservado a ?field=1.
  results.previewChips = await browser.evaluate(`Array.from(document.querySelectorAll('[data-map-collection]')).map(b => b.dataset.mapCollection)`);
  expect(results.previewChips.join(',') === 'Alle,jernhode,hidden_head',
    'preview should offer the Hidden heads chip, got ' + results.previewChips.join(','));
  await browser.evaluate(`document.querySelector('[data-map-collection="hidden_head"]').click(), true`);
  const previewChipReady = await browser.waitFor(`(() => {
    const all = document.querySelectorAll('.search-zone-glyph');
    return all.length === ${allHeads}
      && document.querySelectorAll('.search-zone-glyph.is-highlighted').length === ${previewCount}
      && document.querySelectorAll('.search-zone-glyph.is-dimmed').length === ${allHeads - previewCount};
  })()`, 6000);
  results.previewChipGlyphs = await countGlyphs();
  results.previewChipHidden = await countHiddenGlyphs();
  expect(previewChipReady && results.previewChipGlyphs === allHeads && results.previewChipHidden === previewCount,
    'Hidden heads focus should highlight ' + previewCount + ' rings over the full map, got ' + results.previewChipGlyphs + ' glyphs / ' + results.previewChipHidden + ' rings');
  await browser.evaluate(`document.querySelector('[data-map-collection="Alle"]').click(), true`);
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${allHeads} && document.querySelectorAll('.search-zone-glyph.is-dimmed').length === 0`, 6000);

  await browser.evaluate(`(() => {
    const ring = document.querySelector('.leaflet-interactive.search-zone-glyph.is-hidden-head');
    ring.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
  })()`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-collection]')`, 5000);
  results.previewPopup = await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-collection]')?.getAttribute('data-collection') || ''`);
  results.previewPopupHasRadar = await browser.evaluate(`!!document.querySelector('.leaflet-popup-content [data-hike-head], .leaflet-popup-content [data-open-head]')`);
  results.previewPopupCoords = await browser.evaluate(`Array.from(document.querySelectorAll('.leaflet-popup-content .tabular')).map(n => n.textContent).join(' ')`);
  expect(results.previewPopup === 'hidden_head', 'Hidden head popup should be labelled hidden_head, got ' + results.previewPopup);
  expect(!results.previewPopupHasRadar, 'Hidden heads are test points: no registration action in their popup');
  expect(!/\d+\.\d{4}° N/.test(results.previewPopupCoords),
    'test-point coordinates stay field-only, got "' + results.previewPopupCoords + '"');

  // 8. ?preview=0 turns the preview off: exactly the 103 Jernhoder glyphs.
  await browser.goto(`${base}${appPath}?preview=0`);
  expect(await patchLeaflet(), 'preview=0 page should expose Leaflet before mounting the map');
  expect(await openMapScreen(), 'preview=0 map screen should mount Leaflet');
  const offReady = await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${totalHeads}`, 12000);
  results.offGlyphs = await countGlyphs();
  results.offHidden = await countHiddenGlyphs();
  results.offLabel = await countLabel();
  results.offLegend = await browser.evaluate(`(document.getElementById('sheet-legend')?.textContent || '').replace(/\\s+/g, ' ').trim()`);
  expect(offReady && results.offGlyphs === totalHeads, '?preview=0 should draw exactly ' + totalHeads + ' glyphs, got ' + results.offGlyphs);
  expect(results.offHidden === 0, '?preview=0 should draw no Hidden heads, got ' + results.offHidden);
  expect(/\/\s*107$/.test(results.offLabel.trim()), '?preview=0 counter should stay findCount / 107, got ' + results.offLabel);
  expect(!/Hidden heads/.test(results.offLegend), '?preview=0 should hide the Hidden heads legend entry, got ' + results.offLegend);
  await browser.evaluate(`document.querySelector('[data-map-collection="jernhode"]').click(), true`);
  const offJernhodeReady = await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${totalHeads}`, 6000);
  results.offJernhode = await countGlyphs();
  expect(offJernhodeReady && results.offJernhode === totalHeads,
    '?preview=0 Jernhoder filter should keep ' + totalHeads + ' glyphs, got ' + results.offJernhode);
  results.offHiddenChip = await browser.evaluate(`Boolean(document.querySelector('[data-map-collection="hidden_head"]'))`);
  expect(!results.offHiddenChip, '?preview=0 should not offer the Hidden heads filter');
  await browser.evaluate(`document.querySelector('[data-map-collection="Alle"]').click(), true`);
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${totalHeads}`, 6000);

  // 8b. ?preview=0: Utforsk enseña sólo las 103 piezas reales, sin chip Hidden heads.
  await browser.evaluate(`document.querySelector('[data-jump="utforsk"]').click(), true`);
  await browser.waitFor(`!!document.getElementById('head-count')`, 6000);
  results.offCatalog = await browser.evaluate(`(() => {
    const cards = document.querySelectorAll('#head-grid [data-head]');
    const first = document.querySelector('#head-grid [data-head]');
    return {
      count: (document.getElementById('head-count')?.textContent || '').trim(),
      cards: cards.length,
      visible: document.querySelectorAll('#head-grid [data-head]:not([hidden])').length,
      hiddenChip: !!document.querySelector('[data-map-collection="hidden_head"]'),
      collections: Array.from(document.querySelectorAll('[data-map-collection]')).map(b => b.dataset.mapCollection),
      placeholder: !!first?.querySelector('.head-photo.is-placeholder'),
      photo: first?.querySelector('.head-photo img')?.getAttribute('src') || '',
      state: (first?.querySelector('.head-card-state')?.textContent || '').trim(),
      distance: (first?.querySelector('.head-card-distance')?.textContent || '').trim(),
      placeholderText: document.getElementById('search-input')?.getAttribute('placeholder') || ''
    };
  })()`);
  expect(results.offCatalog.count === 'Hidden Heads som passer (' + totalHeads + ')',
    '?preview=0 catalog should count ' + totalHeads + ' pieces, got "' + results.offCatalog.count + '"');
  expect(results.offCatalog.cards === totalHeads && results.offCatalog.visible === totalHeads,
    '?preview=0 catalog should list the ' + totalHeads + ' real pieces, got ' + JSON.stringify(results.offCatalog));
  expect(!results.offCatalog.hiddenChip && results.offCatalog.collections.join(',') === 'Alle,jernhode',
    '?preview=0 should offer no Hidden heads chip, got ' + results.offCatalog.collections.join(','));
  expect(/Søk etter sted eller Hidden Head/.test(results.offCatalog.placeholderText),
    'search should ask for place or Hidden Head, got "' + results.offCatalog.placeholderText + '"');
  expect(results.offCatalog.placeholder && /placeholder-heads\.webp$/.test(results.offCatalog.photo),
    'a piece without photo should use the placeholder image, got "' + results.offCatalog.photo + '"');
  expect(/^(Funnet|Ikke funnet)$/.test(results.offCatalog.state),
    'each card should show its found state, got "' + results.offCatalog.state + '"');
  expect(/^\d+ m unna$|^\d+,\d km unna$/.test(results.offCatalog.distance),
    'each card should show a distance with the shared helper, got "' + results.offCatalog.distance + '"');
  expect(await openMapScreen(), '?preview=0 map should stay mounted after visiting Utforsk');

  // 9. Hoja en dos estados: v16 abre PLEGADA (selector + «Nærmeste») para que
  // el mapa mande, y se despliega al toque (zonas + descarga).
  results.sheetInitial = await sheetState();
  expect(results.sheetInitial.mode === 'compact', 'sheet should start collapsed, got ' + results.sheetInitial.mode);
  expect(results.sheetInitial.expanded === 'false' && results.sheetInitial.label === 'Vis kartpanelet',
    'collapsed control should expose aria-expanded=false and Vis kartpanelet, got ' + JSON.stringify(results.sheetInitial));
  expect(results.sheetInitial.bodyHeight === 0 && !results.sheetInitial.downloadVisible,
    'collapsed sheet must hide the body and the download, got body ' + results.sheetInitial.bodyHeight + 'px');
  expect(!/MB/.test(results.sheetInitial.text), 'collapsed sheet must not mention MB, got "' + results.sheetInitial.text + '"');
  expect(/Slå på GPS/.test(results.sheetInitial.nearest), 'collapsed sheet should keep the nearest row');
  expect(results.sheetInitial.collections.join(',') === 'Alle,jernhode',
    'public sheet should offer only Alle + Jernhoder, got ' + results.sheetInitial.collections.join(','));
  expect(!results.sheetInitial.extra, 'the long sheet-extra block should be gone');
  expect(results.sheetInitial.nearestCta === 'Slå på GPS',
    'without GPS the nearest row should offer Slå på GPS, got "' + results.sheetInitial.nearest + '"');

  const sheetCollapsedSizes = await sheetHeights();
  await installHaptics();
  await browser.evaluate(`document.getElementById('sheet-toggle').click(), true`);
  const expandedReady = await browser.waitFor(`document.getElementById('draggable-sheet')?.dataset.sheetMode === 'expanded'`, 4000);
  await sleep(400);
  results.sheetExpanded = await sheetState();
  results.sheetExpandedSizes = await sheetHeights();
  results.sheetExpandedHaptics = await browser.evaluate(`window.__haptics.slice()`);
  expect(expandedReady && results.sheetExpanded.mode === 'expanded', 'toggle should expand the sheet, got ' + results.sheetExpanded.mode);
  expect(results.sheetExpanded.expanded === 'true' && results.sheetExpanded.label === 'Skjul kartpanelet',
    'expanded control should expose aria-expanded=true and Skjul kartpanelet, got ' + JSON.stringify(results.sheetExpanded));
  expect(results.sheetExpanded.bodyHeight > 60 && results.sheetExpanded.downloadVisible,
    'expanded sheet should show its body and the download, got body ' + results.sheetExpanded.bodyHeight + 'px');
  expect(/Lagre kart uten nett/.test(results.sheetExpanded.downloadText) && !/MB/.test(results.sheetExpanded.text),
    'download should read «Lagre kart uten nett» without MB, got "' + results.sheetExpanded.downloadText + '"');
  expect(results.sheetExpanded.zones >= 4, 'expanded sheet should list the zone chips, got ' + results.sheetExpanded.zones);
  expect(results.sheetExpandedSizes.sheet > sheetCollapsedSizes.sheet + 80,
    'expanding should grow the sheet (' + sheetCollapsedSizes.sheet + ' -> ' + results.sheetExpandedSizes.sheet + ')');
  expect(results.sheetExpandedSizes.map < sheetCollapsedSizes.map,
    'expanding should give part of the height back (' + sheetCollapsedSizes.map + ' -> ' + results.sheetExpandedSizes.map + ')');
  expect(results.sheetExpandedSizes.legend > 0 && results.sheetExpandedSizes.legend <= 20,
    'the legend must stay a single visible line inside the sheet (' + results.sheetExpandedSizes.legend + 'px)');
  expect(results.sheetExpandedHaptics.filter(pattern => pattern === 12).length === 1,
    'snapping the sheet should fire one 12 ms pulse, got ' + JSON.stringify(results.sheetExpandedHaptics));

  // La preferencia guardada (desplegada) sobrevive al re-render.
  await browser.evaluate(`document.querySelector('[data-jump="samling"]').click(), true`);
  await sleep(350);
  await openMapScreen();
  await browser.waitFor(`!!document.getElementById('draggable-sheet')`, 6000);
  results.sheetAfterRender = await sheetState();
  results.sheetSaved = await browser.evaluate(`JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').sheetMode || ''`);
  expect(results.sheetAfterRender.mode === 'expanded' && results.sheetAfterRender.expanded === 'true'
    && results.sheetAfterRender.bodyHeight > 60,
    'expanded sheet should survive a re-render, got ' + JSON.stringify(results.sheetAfterRender));
  expect(results.sheetSaved === 'expanded', 'the sheet mode should be saved as a view preference, got ' + results.sheetSaved);

  // Plegar: el mapa gana altura real y la hoja encoge.
  await installHaptics();
  await browser.evaluate(`document.getElementById('sheet-toggle').click(), true`);
  const collapsedReady = await browser.waitFor(`document.getElementById('draggable-sheet')?.dataset.sheetMode === 'compact'`, 4000);
  await sleep(400);
  results.sheetCollapsed = await sheetState();
  results.sheetCollapsedSizes = await sheetHeights();
  results.sheetCollapsedHaptics = await browser.evaluate(`window.__haptics.slice()`);
  expect(collapsedReady && results.sheetCollapsed.mode === 'compact', 'toggle should collapse the sheet, got ' + results.sheetCollapsed.mode);
  expect(results.sheetCollapsed.bodyHeight === 0 && !results.sheetCollapsed.downloadVisible,
    'collapsed sheet must hide the download and the zone chips, got body ' + results.sheetCollapsed.bodyHeight + 'px');
  expect(results.sheetCollapsedSizes.map >= results.sheetExpandedSizes.map + 60,
    'collapsed sheet should give real height to the map (' + results.sheetExpandedSizes.map + ' -> ' + results.sheetCollapsedSizes.map + ')');
  expect(results.sheetCollapsedSizes.sheet <= results.sheetExpandedSizes.sheet - 100,
    'collapsed sheet should shrink (' + results.sheetExpandedSizes.sheet + ' -> ' + results.sheetCollapsedSizes.sheet + ')');
  expect(results.sheetCollapsedHaptics.filter(pattern => pattern === 12).length === 1,
    'collapsing should fire one 12 ms pulse, got ' + JSON.stringify(results.sheetCollapsedHaptics));

  // Desplegar de nuevo para las pruebas de arrastre.
  await browser.evaluate(`document.getElementById('sheet-toggle').click(), true`);
  await browser.waitFor(`document.getElementById('draggable-sheet')?.dataset.sheetMode === 'expanded'`, 4000);
  await sleep(400);
  results.sheetRestored = await sheetState();
  expect(results.sheetRestored.expanded === 'true' && results.sheetRestored.label === 'Skjul kartpanelet'
    && results.sheetRestored.downloadVisible,
    'restored control should expose aria-expanded=true and Skjul kartpanelet, got ' + JSON.stringify(results.sheetRestored));

  // Arrastre real (pointer events): abajo -> plegada, arriba -> desplegada.
  await installHaptics();
  await dragSheet(420, 540);
  const dragDownReady = await browser.waitFor(`document.getElementById('draggable-sheet')?.dataset.sheetMode === 'compact'`, 4000);
  await sleep(300);
  results.sheetDragDown = await sheetState();
  results.sheetDragDownHaptics = await browser.evaluate(`window.__haptics.slice()`);
  expect(dragDownReady && results.sheetDragDown.mode === 'compact', 'dragging down should snap the sheet compact, got ' + results.sheetDragDown.mode);
  expect(results.sheetDragDownHaptics.filter(pattern => pattern === 12).length === 1,
    'dragging into compact should fire one 12 ms pulse, got ' + JSON.stringify(results.sheetDragDownHaptics));
  await installHaptics();
  await dragSheet(540, 420);
  const dragUpReady = await browser.waitFor(`document.getElementById('draggable-sheet')?.dataset.sheetMode === 'expanded'`, 4000);
  await sleep(300);
  results.sheetDragUp = await sheetState();
  results.sheetDragUpHaptics = await browser.evaluate(`window.__haptics.slice()`);
  expect(dragUpReady && results.sheetDragUp.mode === 'expanded', 'dragging up should snap the sheet back to expanded, got ' + results.sheetDragUp.mode);
  expect(results.sheetDragUp.downloadVisible, 'dragging up should bring the download back');
  expect(results.sheetDragUpHaptics.filter(pattern => pattern === 12).length === 1,
    'dragging into expanded should fire one 12 ms pulse, got ' + JSON.stringify(results.sheetDragUpHaptics));

  // reduced-motion: el snap cambia de estado pero no vibra ni anima.
  await browser.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }]
  });
  await installHaptics();
  results.reducedMotion = await browser.evaluate(`matchMedia('(prefers-reduced-motion: reduce)').matches`);
  await browser.evaluate(`document.getElementById('sheet-toggle').click(), true`);
  const reducedSnap = await browser.waitFor(`document.getElementById('draggable-sheet')?.dataset.sheetMode === 'compact'`, 4000);
  await sleep(200);
  results.reducedHaptics = await browser.evaluate(`window.__haptics.slice()`);
  results.reducedMode = await browser.evaluate(`document.getElementById('draggable-sheet')?.dataset.sheetMode || ''`);
  expect(results.reducedMotion, 'reduced-motion emulation should be active for this check');
  expect(reducedSnap && results.reducedMode === 'compact', 'reduced-motion must still collapse the sheet, got ' + results.reducedMode);
  expect(results.reducedHaptics.length === 0, 'reduced-motion must suppress the 12 ms pulse, got ' + JSON.stringify(results.reducedHaptics));
  await browser.send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }]
  });
  await browser.evaluate(`document.getElementById('sheet-toggle').click(), true`);
  await browser.waitFor(`document.getElementById('draggable-sheet')?.dataset.sheetMode === 'expanded'`, 4000);

  // 10. Fila «Nærmeste» con GPS: distancia corta y ficha de la pieza.
  await browser.evaluate(`document.getElementById('sheet-gps-cta').click(), true`);
  const nearestReady = await browser.waitFor(`/Nærmeste:/.test(document.getElementById('sheet-nearest')?.textContent || '')`, 8000);
  results.sheetNearest = await sheetState();
  results.nearestName = await browser.evaluate(`document.querySelector('[data-sheet-nearest] b')?.textContent || ''`);
  expect(nearestReady, 'GPS fix should fill the nearest row, got "' + results.sheetNearest.nearest + '"');
  expect(results.nearestName === 'Ungdomsskolen', 'nearest head should be Ungdomsskolen, got "' + results.nearestName + '"');
  expect(/^Nærmeste:\s*Ungdomsskolen\s*·\s*\d+(?:[.,]\d)?\s*(?:m|km)$/.test(results.sheetNearest.nearest),
    'nearest row should read «Nærmeste: Namn · avstand», got "' + results.sheetNearest.nearest + '"');
  expect(/·\s*18[0-9]\s*m$/.test(results.sheetNearest.nearest),
    'nearest distance should be shown in metres, got "' + results.sheetNearest.nearest + '"');

  await browser.evaluate(`window.__openCalls = 0; window.open = function () { window.__openCalls += 1; return null; }; window.__hrefBefore = location.href; true`);
  results.nearestId = await browser.evaluate(`document.querySelector('[data-sheet-nearest]')?.dataset.sheetNearest || ''`);
  const nearestHead = headById.get(results.nearestId);
  await browser.evaluate(`document.querySelector('[data-sheet-nearest]').click(), true`);
  const nearestFocused = await browser.waitFor(`(() => {
    const map = window.__testMap;
    const popup = document.querySelector('.leaflet-popup-content');
    if (!map || !popup) return false;
    const center = map.getCenter();
    return Math.abs(center.lat - ${nearestHead.lat}) <= ${HEAD_TOLERANCE}
      && Math.abs(center.lng - ${nearestHead.lng}) <= ${HEAD_TOLERANCE}
      && map.getZoom() >= ${FOCUS_ZOOM.min} && map.getZoom() <= ${FOCUS_ZOOM.max};
  })()`, 8000);
  results.nearestOpened = await browser.evaluate(`(() => {
    const map = window.__testMap;
    return {
      screen: document.getElementById('current-screen-label')?.textContent || '',
      zoom: map ? map.getZoom() : 0,
      popup: (document.querySelector('.leaflet-popup-content')?.textContent || '').replace(/\\s+/g, ' ').trim(),
      openCalls: window.__openCalls,
      sameHref: location.href === window.__hrefBefore
    };
  })()`);
  expect(nearestFocused, 'tapping the nearest row should center the head at zoom 15-16 with its ficha open, got ' + JSON.stringify(results.nearestOpened));
  expect(/03/.test(results.nearestOpened.screen), 'the nearest row should stay on the map tab, got ' + results.nearestOpened.screen);
  expect(results.nearestOpened.popup.includes('Ungdomsskolen'),
    'the opened ficha should name the nearest head, got "' + results.nearestOpened.popup + '"');
  expect(results.nearestOpened.openCalls === 0, 'the nearest row must not call window.open, got ' + results.nearestOpened.openCalls);
  expect(results.nearestOpened.sameHref, 'the nearest row must not navigate away from the app');
  // (d) La ficha con fix enseña la distancia con el helper compartido (<1000 m).
  results.nearestCard = await browser.evaluate(`(() => {
    const card = document.querySelector('.head-popup-card');
    return {
      zone: card?.querySelector('.head-popup-meta')?.textContent || '',
      primary: (card?.querySelector('.popup-primary')?.textContent || '').trim(),
      thumb: Math.round(card?.querySelector('.head-popup-thumb .head-photo')?.getBoundingClientRect().height || 0)
    };
  })()`);
  expect(/· \d+ m unna$/.test(results.nearestCard.zone.replace(/\\s+/g, ' ').trim()),
    'with a close fix the compact card should read «NNN m unna», got "' + results.nearestCard.zone + '"');
  expect(results.nearestCard.primary === 'Let her' && results.nearestCard.thumb >= 48 && results.nearestCard.thumb <= 56,
    'the compact card should keep «Let her» and its 52 px thumbnail, got ' + JSON.stringify(results.nearestCard));

  // 10b. Con la geolocalización concedida el arranque se centra en el usuario a
  // zoom 13-14, sin encuadre municipal y sin saltar al zoom 16 del primer fix.
  await browser.send('Browser.grantPermissions', { origin: base, permissions: ['geolocation'] });
  await browser.send('Emulation.setGeolocationOverride', {
    latitude: GRANTED_FIX.lat, longitude: GRANTED_FIX.lng, accuracy: GRANTED_FIX.accuracy
  });
  await browser.goto(`${base}${appPath}`);
  await browser.evaluate(`window.__permState = 'granted'; window.__geoReal = true; true`);
  expect(await patchLeaflet(), 'granted page should expose Leaflet before mounting the map');
  expect(await openMapScreen(), 'granted map screen should mount Leaflet');
  const grantedCentered = await browser.waitFor(`(() => {
    const map = window.__testMap;
    if (!map) return false;
    const center = map.getCenter();
    return Math.abs(center.lat - ${GRANTED_FIX.lat}) <= ${INITIAL_TOLERANCE}
      && Math.abs(center.lng - ${GRANTED_FIX.lng}) <= ${INITIAL_TOLERANCE};
  })()`, 12000);
  results.grantedView = await browser.evaluate(`(() => {
    const map = window.__testMap;
    const center = map.getCenter();
    return {
      zoom: map.getZoom(),
      lat: Math.round(center.lat * 10000) / 10000,
      lng: Math.round(center.lng * 10000) / 10000,
      pill: (document.getElementById('map-gps-status')?.textContent || '').trim()
    };
  })()`);
  expect(grantedCentered, 'with geolocation granted the map should center on the user '
    + JSON.stringify({ lat: GRANTED_FIX.lat, lng: GRANTED_FIX.lng }) + ', got ' + JSON.stringify(results.grantedView));
  expect(results.grantedView.zoom >= INITIAL_ZOOM.min && results.grantedView.zoom <= INITIAL_ZOOM.max,
    'granted start should keep zoom 13-14 (a silent GPS start must not jump to 16), got ' + results.grantedView.zoom);
  await browser.send('Browser.resetPermissions');
  await browser.send('Emulation.clearGeolocationOverride');

  // 11. Swipe del aviso «Nytt jernhode»: corto devuelve, largo cierra y marca visto.
  const knownIds = data.points.slice(1).map(point => String(point.id));
  await browser.evaluate(`(() => {
    localStorage.setItem('jernhoder_known_heads_v1', ${JSON.stringify(JSON.stringify(knownIds))});
    localStorage.removeItem('jernhoder_known_heads_checked_at');
    return true;
  })()`);
  await browser.reload();
  await browser.waitFor(`!!document.querySelector('[data-jump="underveis"]')`, 15000);
  // Tras la recarga el mapa se vuelve a crear: se envuelve L.map antes de abrirlo.
  expect(await patchLeaflet(), 'reloaded page should expose Leaflet for the Utforsk navigation');
  await openMapScreen();
  const cardReady = await browser.waitFor(`!!document.getElementById('new-head-card')`, 12000);
  results.newHeadCard = await browser.evaluate(`(() => {
    const card = document.getElementById('new-head-card');
    const close = document.getElementById('new-head-close');
    return {
      text: (card?.textContent || '').replace(/\\s+/g, ' ').trim(),
      close: !!close,
      closeLabel: close?.getAttribute('aria-label') || '',
      known: JSON.parse(localStorage.getItem('jernhoder_known_heads_v1') || '[]').length
    };
  })()`);
  expect(cardReady && results.newHeadCard.text.length > 0, 'new head card should appear when a published id is unknown');
  expect(results.newHeadCard.close && results.newHeadCard.closeLabel === 'Lukk',
    'new head card must keep the explicit accessible × close, got ' + JSON.stringify(results.newHeadCard));

  await installHaptics();
  await dragNewHeadCard(600, 620);
  await sleep(450);
  results.swipeShort = await browser.evaluate(`(() => ({
    card: !!document.getElementById('new-head-card'),
    known: JSON.parse(localStorage.getItem('jernhoder_known_heads_v1') || '[]').length,
    haptics: window.__haptics.slice()
  }))()`);
  expect(results.swipeShort.card, 'a swipe below the 48 px threshold should return the card');
  expect(results.swipeShort.known === totalHeads - 1, 'a short swipe must not mark heads as seen, got ' + results.swipeShort.known);
  expect(results.swipeShort.haptics.length === 0, 'a short swipe must not fire haptics, got ' + JSON.stringify(results.swipeShort.haptics));

  await installHaptics();
  await dragNewHeadCard(600, 680);
  const cardGone = await browser.waitFor(`!document.getElementById('new-head-card')`, 4000);
  results.swipeClose = await browser.evaluate(`(() => ({
    card: !!document.getElementById('new-head-card'),
    known: JSON.parse(localStorage.getItem('jernhoder_known_heads_v1') || '[]').length,
    haptics: window.__haptics.slice()
  }))()`);
  expect(cardGone && !results.swipeClose.card, 'a swipe past 48 px should dismiss the new head card');
  expect(results.swipeClose.known === totalHeads, 'dismissing by swipe must mark the published heads as seen (' + totalHeads + '), got ' + results.swipeClose.known);
  expect(results.swipeClose.haptics.filter(pattern => pattern === 12).length === 1,
    'crossing the swipe threshold should fire exactly one 12 ms pulse, got ' + JSON.stringify(results.swipeClose.haptics));

  // 12. Slider de distancia v14: ocho pasos (1, 2, 5, 10, 20, 35, 50, «Alle»)
  // que filtran la lista de turer y las piezas del mapa; «Alle» restaura.
  const setDistanceStep = index => browser.evaluate(`(() => {
    const slider = document.getElementById('km-slider');
    slider.value = '${index}';
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  const expectedLabels = DISTANCE_STEPS.map(distanceLabel);
  const oneKmHeads = headsWithin(1, FALLBACK_CENTER);
  const twoKmHeads = headsWithin(2, FALLBACK_CENTER);
  const fiveKmHeads = headsWithin(5, FALLBACK_CENTER);

  // 12. Utforsk: catálogo visible de 110 piezas (103 publicadas + 7 preview) con
  // foto/placeholder, estado, distancia y filtros conectados (buscador,
  // colección y km). El progreso oficial sigue en /103.
  const waitHeadCount = n => browser.waitFor(`(() => {
    const count = document.getElementById('head-count')?.textContent || '';
    return count === 'Hidden Heads som passer (' + ${n} + ')'
      && document.querySelectorAll('#head-grid [data-head]:not([hidden])').length === ${n};
  })()`, 6000);

  await browser.evaluate(`document.querySelector('[data-jump="utforsk"]').click(), true`);
  await browser.waitFor(`!!document.getElementById('head-count')`, 6000);
  await browser.waitFor(`(() => {
    const img = document.querySelector('#head-grid [data-head]:not([hidden]) .head-photo img');
    return Boolean(img && img.naturalWidth > 0);
  })()`, 5000);
  results.utforskCatalog = await browser.evaluate(`(() => {
    const cards = document.querySelectorAll('#head-grid [data-head]');
    const first = document.querySelector('#head-grid [data-head]:not([hidden])');
    const img = first?.querySelector('.head-photo img');
    return {
      count: (document.getElementById('head-count')?.textContent || '').trim(),
      cards: cards.length,
      visible: document.querySelectorAll('#head-grid [data-head]:not([hidden])').length,
      chips: Array.from(document.querySelectorAll('[data-map-collection]')).map(b => b.dataset.mapCollection),
      active: document.querySelector('[data-map-collection].active')?.dataset.mapCollection || '',
      role: first?.getAttribute('role') || '',
      tabindex: first?.getAttribute('tabindex') || '',
      label: first?.getAttribute('aria-label') || '',
      name: (first?.querySelector('b')?.textContent || '').trim(),
      zone: (first?.querySelector('.head-card-zone')?.textContent || '').trim(),
      state: (first?.querySelector('.head-card-state')?.textContent || '').trim(),
      distance: (first?.querySelector('.head-card-distance')?.textContent || '').trim(),
      placeholder: !!first?.querySelector('.head-photo.is-placeholder'),
      photo: img?.getAttribute('src') || '',
      lazy: img?.getAttribute('loading') || '',
      naturalWidth: img?.naturalWidth || 0
    };
  })()`);
  expect(results.utforskCatalog.count === 'Hidden Heads som passer (' + allHeads + ')',
    'Utforsk should count the ' + allHeads + ' visible pieces (103 + 7 preview), got "' + results.utforskCatalog.count + '"');
  expect(results.utforskCatalog.cards === allHeads && results.utforskCatalog.visible === allHeads,
    'Utforsk should list every visible piece, got ' + JSON.stringify(results.utforskCatalog));
  expect(results.utforskCatalog.chips.join(',') === 'Alle,jernhode,hidden_head'
    && results.utforskCatalog.active === 'Alle',
    'collection chips should be Alle/Jernhoder/Hidden heads, got ' + results.utforskCatalog.chips.join(','));
  expect(results.utforskCatalog.role === 'button' && results.utforskCatalog.tabindex === '0',
    'head cards should be real buttons, got ' + JSON.stringify({ role: results.utforskCatalog.role, tabindex: results.utforskCatalog.tabindex }));
  expect(results.utforskCatalog.label.includes(results.utforskCatalog.name)
    && results.utforskCatalog.label.includes(results.utforskCatalog.zone),
    'head card label should name the piece and its zone, got "' + results.utforskCatalog.label + '"');
  expect(/^(Funnet|Ikke funnet)$/.test(results.utforskCatalog.state),
    'head card should show its found state, got "' + results.utforskCatalog.state + '"');
  expect(/^\d+ m unna$|^\d+,\d km unna$/.test(results.utforskCatalog.distance),
    'head card should show a distance with the shared helper, got "' + results.utforskCatalog.distance + '"');
  expect(results.utforskCatalog.placeholder && /placeholder-heads\.webp$/.test(results.utforskCatalog.photo)
    && results.utforskCatalog.lazy === 'lazy' && results.utforskCatalog.naturalWidth > 0,
    'a piece without photo should show the lazy placeholder, got ' + JSON.stringify(results.utforskCatalog));

  // v17b: el público vuelve a ofrecer el chip Hidden heads y las 7 piezas de
  // prueba en el catálogo, junto a las 103 publicadas.
  results.utforskHidden = await browser.evaluate(`(() => ({
    chip: Boolean(document.querySelector('[data-map-collection="hidden_head"]')),
    cards: document.querySelectorAll('#head-grid [data-head]').length,
    hiddenCards: document.querySelectorAll('#head-grid [data-head]').length - ${totalHeads}
  }))()`);
  expect(results.utforskHidden.chip,
    'public Utforsk should offer the Hidden heads chip again');
  expect(results.utforskHidden.cards === allHeads,
    'public Utforsk catalog should hold the ' + allHeads + ' visible pieces, got ' + results.utforskHidden.cards);

  await browser.evaluate(`document.querySelector('[data-map-collection="jernhode"]').click(), true`);
  const jernhodeChipReady = await waitHeadCount(totalHeads);
  results.utforskJernhode = await browser.evaluate(`document.querySelectorAll('#head-grid [data-head]:not([hidden])').length`);
  expect(jernhodeChipReady && results.utforskJernhode === totalHeads,
    'Jernhoder chip should leave the ' + totalHeads + ' published pieces, got ' + results.utforskJernhode);

  await browser.evaluate(`document.querySelector('[data-map-collection="Alle"]').click(), true`);
  expect(await waitHeadCount(allHeads), 'Alle should restore the ' + allHeads + ' visible pieces');

  // Buscador por nombre y zona: «Gyland» reduce y el resto queda oculto.
  await browser.evaluate(`(() => {
    const input = document.getElementById('search-input');
    input.value = ${JSON.stringify(SEARCH_TERM)};
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  const searchReady = await waitHeadCount(SEARCH_COUNT);
  results.utforskSearch = await browser.evaluate(`(() => ({
    count: (document.getElementById('head-count')?.textContent || '').trim(),
    visible: document.querySelectorAll('#head-grid [data-head]:not([hidden])').length,
    hidden: document.querySelectorAll('#head-grid [data-head][hidden]').length,
    clear: !document.getElementById('clear-search')?.hidden
  }))()`);
  expect(searchReady && results.utforskSearch.visible === SEARCH_COUNT
    && results.utforskSearch.hidden === allHeads - SEARCH_COUNT,
    'searching «' + SEARCH_TERM + '» should leave ' + SEARCH_COUNT + ' pieces, got ' + JSON.stringify(results.utforskSearch));
  expect(results.utforskSearch.clear, 'searching should offer the clear control');

  await browser.evaluate(`document.getElementById('clear-search').click(), true`);
  expect(await waitHeadCount(allHeads), 'clearing the search should restore the ' + allHeads + ' pieces');

  // Estado vacío: mensaje real y botón que devuelve buscador, colección y km.
  await browser.evaluate(`(() => {
    const input = document.getElementById('search-input');
    input.value = 'zzzz';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  const emptyCatalogReady = await browser.waitFor(`(() => {
    const empty = document.getElementById('head-empty');
    return (document.getElementById('head-count')?.textContent || '') === 'Hidden Heads som passer (0)'
      && Boolean(empty && !empty.hidden)
      && document.querySelectorAll('#head-grid [data-head]:not([hidden])').length === 0;
  })()`, 6000);
  results.utforskEmpty = await browser.evaluate(`({
    text: (document.getElementById('head-empty')?.textContent || '').replace(/\\s+/g, ' ').trim(),
    button: (document.getElementById('reset-head-filters')?.textContent || '').trim()
  })`);
  expect(emptyCatalogReady && /Ingen Hidden Heads matcher valget akkurat nå\./.test(results.utforskEmpty.text),
    'an empty filter should show the Hidden Heads empty state, got ' + JSON.stringify(results.utforskEmpty));
  await browser.evaluate(`document.getElementById('reset-head-filters').click(), true`);
  const resetCatalogReady = await waitHeadCount(allHeads);
  results.utforskReset = await browser.evaluate(`(() => ({
    input: document.getElementById('search-input')?.value || '',
    active: document.querySelector('[data-map-collection].active')?.dataset.mapCollection || '',
    empty: !document.getElementById('head-empty')?.hidden
  }))()`);
  expect(resetCatalogReady && results.utforskReset.input === '' && results.utforskReset.active === 'Alle' && !results.utforskReset.empty,
    'the empty-state button should reset the filters, got ' + JSON.stringify(results.utforskReset));

  // Clic en una tarjeta: Kart, centrada en la pieza (±0,01°) a zoom 15-16,
  // ficha abierta, sin window.open y sin cambiar de URL.
  await browser.evaluate(`window.__openCalls = 0; window.open = function () { window.__openCalls += 1; return null; }; window.__hrefBefore = location.href; true`);
  results.utforskPicked = await browser.evaluate(`document.querySelector('#head-grid [data-head]:not([hidden])')?.dataset.head || ''`);
  const pickedHead = headById.get(results.utforskPicked) || { name: '', zone: '', lat: 0, lng: 0 };
  await browser.evaluate(`document.querySelector('#head-grid [data-head]:not([hidden])').click(), true`);
  const cardFocused = await browser.waitFor(`(() => {
    const map = window.__testMap;
    const popup = document.querySelector('.leaflet-popup-content [data-head-id]');
    if (!map || !popup) return false;
    const center = map.getCenter();
    return popup.getAttribute('data-head-id') === ${JSON.stringify(results.utforskPicked)}
      && Math.abs(center.lat - ${pickedHead.lat}) <= ${HEAD_TOLERANCE}
      && Math.abs(center.lng - ${pickedHead.lng}) <= ${HEAD_TOLERANCE}
      && map.getZoom() >= ${FOCUS_ZOOM.min} && map.getZoom() <= ${FOCUS_ZOOM.max};
  })()`, 12000);
  results.utforskNav = await browser.evaluate(`(() => {
    const map = window.__testMap;
    const center = map ? map.getCenter() : null;
    return {
      screen: document.getElementById('current-screen-label')?.textContent || '',
      zoom: map ? map.getZoom() : 0,
      lat: center ? Math.round(center.lat * 10000) / 10000 : 0,
      lng: center ? Math.round(center.lng * 10000) / 10000 : 0,
      popupName: (document.querySelector('.leaflet-popup-content b')?.textContent || '').trim(),
      openCalls: window.__openCalls,
      sameHref: location.href === window.__hrefBefore
    };
  })()`);
  expect(cardFocused, 'tapping a Utforsk card should center the piece at zoom 15-16 with its ficha open, got ' + JSON.stringify(results.utforskNav));
  expect(/03/.test(results.utforskNav.screen), 'tapping a Utforsk card should land on the map tab, got ' + results.utforskNav.screen);
  expect(results.utforskNav.popupName === pickedHead.name,
    'the opened ficha should name the piece, got "' + results.utforskNav.popupName + '"');
  expect(results.utforskNav.openCalls === 0 && results.utforskNav.sameHref,
    'tapping a card must stay inside the app, got ' + JSON.stringify(results.utforskNav));

  // 12. F9 · Filtros en modo highlight: NUNCA se ocultan cabezas.
  await browser.evaluate(`document.querySelector('[data-jump="filtre"]').click(), true`);
  await browser.waitFor(`!!document.getElementById('filter-count-btn')`, 6000);
  results.focusBaseline = await browser.evaluate(`(document.getElementById('filter-count-btn')?.textContent || '').trim()`);
  expect(/^Vis \d+ hoder/.test(results.focusBaseline), 'the filter panel should count matching heads, got "' + results.focusBaseline + '"');

  // Con una zona activa, TODAS las cabezas siguen en el mapa: las que coinciden
  // se resaltan y el resto se atenúa (pero sigue en el DOM, clicable).
  expect(await openMapScreen(), 'the map should mount before filtering');
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length === ${allHeads}`, 12000);
  await browser.evaluate(`(() => {
    const chip = Array.from(document.querySelectorAll('[data-map-zone]')).find(b => b.dataset.mapZone === 'Gyland');
    if (chip) chip.click();
    return true;
  })()`);
  const gylandFocus = await browser.waitFor(`(() => {
    const glyphs = document.querySelectorAll('.search-zone-glyph');
    return glyphs.length === ${allHeads}
      && document.querySelectorAll('.search-zone-glyph.is-highlighted').length > 0
      && document.querySelectorAll('.search-zone-glyph.is-dimmed').length > 0;
  })()`, 8000);
  results.gylandFocus = await browser.evaluate(`(() => ({
    total: document.querySelectorAll('.search-zone-glyph').length,
    highlighted: document.querySelectorAll('.search-zone-glyph.is-highlighted').length,
    dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length,
    dimmedClickable: document.querySelectorAll('.search-zone-glyph.is-dimmed.leaflet-interactive').length,
    pill: !document.getElementById('map-focus-pill')?.hidden,
    pillText: (document.getElementById('map-focus-text')?.textContent || '').trim()
  }))()`);
  expect(gylandFocus, 'a zone focus must keep every marker, highlight matches and dim the rest, got ' + JSON.stringify(results.gylandFocus));
  expect(results.gylandFocus.pill && /Gyland/.test(results.gylandFocus.pillText),
    'the focus pill should name Gyland, got ' + JSON.stringify(results.gylandFocus));
  expect(results.gylandFocus.dimmedClickable === results.gylandFocus.dimmed,
    'dimmed heads must stay clickable, got ' + JSON.stringify(results.gylandFocus));

  // La pastilla ✕ limpia el foco al instante.
  await browser.evaluate(`document.getElementById('map-focus-clear').click(), true`);
  const cleared = await browser.waitFor(`document.getElementById('map-focus-pill').hidden
    && document.querySelectorAll('.search-zone-glyph.is-dimmed').length === 0
    && document.querySelectorAll('.search-zone-glyph').length === ${allHeads}`, 8000);
  results.focusCleared = await browser.evaluate(`(() => ({
    pillHidden: document.getElementById('map-focus-pill')?.hidden,
    total: document.querySelectorAll('.search-zone-glyph').length,
    dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length
  }))()`);
  expect(cleared, 'the ✕ pill should clear the focus and restore the neutral map, got ' + JSON.stringify(results.focusCleared));

  // Status + Adkomst combinan en la pastilla y siguen resaltando sin ocultar.
  await browser.evaluate(`(() => {
    const status = Array.from(document.querySelectorAll('[data-status]')).find(b => b.dataset.status === 'Ikke funnet');
    if (status) status.click();
    const access = Array.from(document.querySelectorAll('[data-access]')).find(b => b.dataset.access === 'Lett');
    if (access) access.click();
    return true;
  })()`);
  const statusAccess = await browser.waitFor(`(() => {
    const total = document.querySelectorAll('.search-zone-glyph').length;
    const dim = document.querySelectorAll('.search-zone-glyph.is-dimmed').length;
    return total === ${allHeads} && !document.getElementById('map-focus-pill')?.hidden && dim > 0;
  })()`, 8000);
  results.statusAccess = await browser.evaluate(`(() => ({
    total: document.querySelectorAll('.search-zone-glyph').length,
    highlighted: document.querySelectorAll('.search-zone-glyph.is-highlighted').length,
    dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length,
    pillText: (document.getElementById('map-focus-text')?.textContent || '').trim()
  }))()`);
  expect(statusAccess && /Ikke funnet/.test(results.statusAccess.pillText) && /Lett/.test(results.statusAccess.pillText),
    'Status + Adkomst should combine in the focus pill, got ' + JSON.stringify(results.statusAccess));

  // Nær meg sin GPS no borra marcadores (pide posición o avisa).
  await browser.evaluate(`(() => {
    const near = document.getElementById('toggle-near-me') || document.getElementById('filter-near-me');
    if (near) near.click();
    return true;
  })()`);
  results.nearMe = await browser.evaluate(`JSON.stringify({
    toast: document.getElementById('toast-pill')?.textContent || '',
    total: document.querySelectorAll('.search-zone-glyph').length
  })`).then(JSON.parse);
  expect(results.nearMe.total === allHeads, 'Near me must never delete markers, got ' + JSON.stringify(results.nearMe));

  // Limpiar todos los filtros y apagar el GPS de prueba para el resto de la suite.
  // F21: un solo botón; si el mapa se movió, el primer toque recentra y el segundo apaga.
  await browser.evaluate(`(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const reset = document.getElementById('map-focus-clear') || document.getElementById('reset-filters');
    if (reset) reset.click();
    for (let i = 0; i < 5; i++) {
      const controls = document.getElementById('map-gps-controls');
      if (!controls || controls.dataset.state === 'off') break;
      document.getElementById('map-gps-btn').click();
      await wait(900);
    }
    return true;
  })()`);
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph.is-dimmed').length === 0`, 6000);
  expect(await openMapScreen(), 'the map should re-fit after clearing the F9 focus');


  // 12b. La suite antigua del slider de km se sustituye por los filtros de foco
  // (arriba): el mapa ya no oculta cabezas, solo resalta/atenúa.

  // 15. Utforsk · pieza protagonista: una sola pieza manda arriba del catálogo y
  // «Finn denne nå» la abre centrada en Kart, sin window.open ni salir de la app.
  await browser.evaluate(`document.querySelector('[data-jump="utforsk"]').click(), true`);
  const spotlightReady = await browser.waitFor(`!!document.getElementById('spotlight-head')`, 6000);
  results.spotlight = await browser.evaluate(`(() => {
    const card = document.getElementById('spotlight-head');
    if (!card) return null;
    const cta = card.querySelector('[data-spotlight-head]');
    return {
      kicker: (card.querySelector('.spotlight-kicker')?.textContent || '').trim(),
      name: (card.querySelector('.spotlight-name')?.textContent || '').trim(),
      meta: (card.querySelector('.spotlight-meta')?.textContent || '').trim(),
      cta: (cta ? cta.textContent : '').trim(),
      id: cta ? (cta.dataset.spotlightHead || '') : '',
      buttons: card.querySelectorAll('button').length,
      photo: card.querySelector('.head-photo img')?.getAttribute('src') || '',
      placeholder: Boolean(card.querySelector('.head-photo.is-placeholder')),
      beforeCatalog: (() => {
        const grid = document.getElementById('head-grid');
        return Boolean(grid && (card.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING));
      })()
    };
  })()`);
  expect(spotlightReady && results.spotlight, 'Utforsk should show a protagonist card');
  expect(results.spotlight.cta === 'Finn denne nå',
    'the protagonist card should offer «Finn denne nå», got "' + results.spotlight.cta + '"');
  expect(results.spotlight.buttons === 1,
    'the protagonist card should have a single action, got ' + results.spotlight.buttons);
  expect(results.spotlight.name.length > 1 && results.spotlight.meta.includes('·'),
    'the protagonist should name the piece and show zone + distance, got ' + JSON.stringify(results.spotlight));
  expect(results.spotlight.beforeCatalog,
    'the protagonist card should sit above the catalog, got ' + JSON.stringify(results.spotlight));
  expect(results.spotlight.placeholder && /placeholder-heads\.webp$/.test(results.spotlight.photo),
    'without a real photo the protagonist keeps the project placeholder, got "' + results.spotlight.photo + '"');
  const spotlightPoint = headById.get(results.spotlight.id);
  expect(Boolean(spotlightPoint), 'the protagonist should be a published piece, got "' + results.spotlight.id + '"');

  // La página de 12b se cargó sin envolver L.map: se hace antes de navegar para
  // poder leer el centro/zoom del mapa que monta «Finn denne nå».
  expect(await patchLeaflet(), 'spotlight page should expose Leaflet before opening the piece');
  await browser.evaluate(`window.__openCalls = 0; window.open = function () { window.__openCalls += 1; return null; }; window.__hrefBefore = location.href; true`);
  await browser.evaluate(`document.querySelector('[data-spotlight-head]').click(), true`);
  const spotlightFocused = await browser.waitFor(`(() => {
    const map = window.__testMap;
    const popup = document.querySelector('.leaflet-popup-content [data-head-id]');
    if (!map || !popup) return false;
    const center = map.getCenter();
    return popup.getAttribute('data-head-id') === ${JSON.stringify(results.spotlight.id)}
      && Math.abs(center.lat - ${spotlightPoint.lat}) <= ${HEAD_TOLERANCE}
      && Math.abs(center.lng - ${spotlightPoint.lng}) <= ${HEAD_TOLERANCE}
      && map.getZoom() >= ${FOCUS_ZOOM.min} && map.getZoom() <= ${FOCUS_ZOOM.max};
  })()`, 12000);
  results.spotlightNav = await browser.evaluate(`(() => ({
    screen: document.getElementById('current-screen-label')?.textContent || '',
    openCalls: window.__openCalls,
    sameHref: location.href === window.__hrefBefore,
    zoom: window.__testMap ? window.__testMap.getZoom() : null,
    popup: document.querySelector('.leaflet-popup-content [data-head-id]')?.getAttribute('data-head-id') || '',
    center: window.__testMap ? [window.__testMap.getCenter().lat, window.__testMap.getCenter().lng] : null,
    expected: ${JSON.stringify({ lat: spotlightPoint.lat, lng: spotlightPoint.lng })},
    dlat: window.__testMap ? Math.abs(window.__testMap.getCenter().lat - ${spotlightPoint.lat}) : null,
    dlng: window.__testMap ? Math.abs(window.__testMap.getCenter().lng - ${spotlightPoint.lng}) : null
  }))()`);
  expect(spotlightFocused, '«Finn denne nå» should center the piece on the map at zoom 15-16, got ' + JSON.stringify(results.spotlightNav));
  expect(/03/.test(results.spotlightNav.screen),
    '«Finn denne nå» should land on the map tab, got ' + results.spotlightNav.screen);
  expect(results.spotlightNav.openCalls === 0 && results.spotlightNav.sameHref,
    '«Finn denne nå» must stay inside the app, got ' + JSON.stringify(results.spotlightNav));

  // 15b. (h) v17c: si Utforsk se pintó sin fix, la protagonista determinista se
  // recalcula al llegar el primer fix (sin recargar): pasa a la pieza no
  // encontrada más cercana y su distancia se vuelve legible.
  results.foundBeforeSpotlight = await browser.evaluate(`JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').foundHeadIds || []`);
  const foundBeforeSet = new Set(results.foundBeforeSpotlight.map(String));
  const nearestUnfoundToFix = data.points
    .filter(point => !foundBeforeSet.has(String(point.id)))
    .map(point => ({ point, meters: haversine(GPS_FIX.lat, GPS_FIX.lng, Number(point.latitude), Number(point.longitude)) }))
    .sort((a, b) => a.meters - b.meters)[0];
  await browser.evaluate(`window.__gpsManual = true; true`);
  await browser.evaluate(`document.querySelector('[data-jump="underveis"]').click(), true`);
  await browser.waitFor(`!!document.getElementById('gps-toggle')`, 6000);
  const gpsToggleLabel = await browser.evaluate(`(document.getElementById('gps-toggle')?.textContent || '').trim()`);
  if (gpsToggleLabel === 'Bruk GPS') await browser.evaluate(`document.getElementById('gps-toggle').click(), true`);
  const watchArmed = await browser.waitFor(`(window.__gpsWatchCalls || 0) > 0`, 6000);
  expect(watchArmed, 'the manual GPS stub should arm watchPosition before the fix');
  await browser.evaluate(`document.querySelector('[data-jump="utforsk"]').click(), true`);
  const spotlightNoFixReady = await browser.waitFor(`!!document.getElementById('spotlight-slot')`, 6000);
  results.spotlightBeforeFix = await browser.evaluate(`(() => {
    const slot = document.getElementById('spotlight-slot');
    return {
      fix: slot?.dataset.spotlightFix || '',
      id: slot?.querySelector('[data-spotlight-head]')?.dataset.spotlightHead || '',
      name: (slot?.querySelector('.spotlight-name')?.textContent || '').trim()
    };
  })()`);
  expect(spotlightNoFixReady && nearestUnfoundToFix && results.spotlightBeforeFix.fix === '0',
    'without a fix the protagonist should start deterministic, got ' + JSON.stringify(results.spotlightBeforeFix));
  await browser.evaluate(`window.__gpsCb({ coords: { latitude: ${GPS_FIX.lat}, longitude: ${GPS_FIX.lng}, accuracy: ${GPS_FIX.accuracy} }, timestamp: Date.now() })`);
  const spotlightRecalculated = await browser.waitFor(`(() => {
    const slot = document.getElementById('spotlight-slot');
    return slot?.dataset.spotlightFix === '1'
      && slot.querySelector('[data-spotlight-head]')?.dataset.spotlightHead === ${JSON.stringify(String(nearestUnfoundToFix.point.id))};
  })()`, 8000);
  results.spotlightAfterFix = await browser.evaluate(`(() => {
    const slot = document.getElementById('spotlight-slot');
    return {
      fix: slot?.dataset.spotlightFix || '',
      id: slot?.querySelector('[data-spotlight-head]')?.dataset.spotlightHead || '',
      name: (slot?.querySelector('.spotlight-name')?.textContent || '').trim(),
      kicker: (slot?.querySelector('.spotlight-kicker')?.textContent || '').trim(),
      meta: (slot?.querySelector('.spotlight-meta')?.textContent || '').trim()
    };
  })()`);
  expect(spotlightRecalculated && results.spotlightAfterFix.id === String(nearestUnfoundToFix.point.id),
    'the first fix should recalculate the protagonist to the nearest unfound piece ('
    + String(nearestUnfoundToFix.point.id) + '), got ' + JSON.stringify(results.spotlightAfterFix));
  expect(results.spotlightAfterFix.kicker === 'Nærmeste jernhode',
    'the recalculated protagonist should say it is the nearest piece, got "' + results.spotlightAfterFix.kicker + '"');
  expect(/· \d+ m unna$|· \d+,\d km unna$/.test(results.spotlightAfterFix.meta),
    'the protagonist should show zone + readable distance, got "' + results.spotlightAfterFix.meta + '"');

  // 16. Barra de proximidad + revelación + postal, con geolocalización real por
  // CDP. La pieza #024 («Nonknuten») está a más de 400 m de cualquier otra, así
  // que a 18/20/30 m el objetivo es determinista.
  await browser.send('Browser.grantPermissions', { origin: base, permissions: ['geolocation'] });
  await browser.send('Emulation.setGeolocationOverride', {
    latitude: metersNorth(REVEAL_TARGET, PROXIMITY.near).lat,
    longitude: metersNorth(REVEAL_TARGET, PROXIMITY.near).lng,
    accuracy: 4
  });
  await browser.goto(`${base}${appPath}`);
  await browser.evaluate(`window.__permState = 'granted'; window.__geoReal = true; true`);
  expect(await patchLeaflet(), 'proximity page should expose Leaflet before mounting the map');
  expect(await openMapScreen(), 'proximity map screen should mount Leaflet');
  // (c)/(f) v17c: la píldora habla claro y el panel NO aparece solo; sólo tras
  // pulsar «Let her» en la ficha de la pieza más cercana.
  await sleep(1200);
  results.proximityBeforeSearch = await browser.evaluate(`(() => ({
    hidden: document.getElementById('map-near-banner')?.hidden,
    search: Boolean(document.querySelector('.map-screen.is-search-mode')),
    sheet: getComputedStyle(document.getElementById('draggable-sheet')).display,
    pill: (document.getElementById('map-gps-status')?.textContent || '').trim()
  }))()`);
  expect(results.proximityBeforeSearch.hidden === true && results.proximityBeforeSearch.search === false,
    'the proximity panel must stay hidden until «Let her», got ' + JSON.stringify(results.proximityBeforeSearch));
  expect(results.proximityBeforeSearch.pill === 'GPS på',
    'the GPS state chip should read only «GPS på» (distance lives in the sheet), got "' + results.proximityBeforeSearch.pill + '"');
  const searchAt18 = await enterSearchForNearest();
  expect(searchAt18, '«Let her» should open the search mode and retract the sheet');
  const barReady = await browser.waitFor(`(() => {
    const banner = document.getElementById('map-near-banner');
    const text = document.getElementById('map-near-text')?.textContent || '';
    const cta = document.getElementById('map-near-open')?.textContent || '';
    return Boolean(banner && !banner.hidden)
      && text.indexOf(${JSON.stringify(REVEAL_TARGET.name)}) !== -1
      && /\\d+ m unna/.test(text)
      && /Jeg fant hodet!/.test(cta);
  })()`, 15000);
  results.proximityBar = await browser.evaluate(`(() => ({
    text: (document.getElementById('map-near-text')?.textContent || '').replace(/\\s+/g, ' ').trim(),
    cta: (document.getElementById('map-near-open')?.textContent || '').trim(),
    ctaDisabled: Boolean(document.getElementById('map-near-open')?.disabled),
    headId: document.getElementById('map-near-banner')?.dataset.headId || '',
    hidden: document.getElementById('map-near-banner')?.hidden,
    state: document.getElementById('map-near-banner')?.dataset.state || '',
    close: Boolean(document.getElementById('map-near-close')),
    height: Math.round(document.getElementById('map-near-banner')?.getBoundingClientRect().height || 0),
    nearest: (document.getElementById('map-gps-status')?.textContent || '').trim()
  }))()`);
  expect(barReady, 'at ~18 m the target bar should name the head, got ' + JSON.stringify(results.proximityBar));
  // F18: la barra pertenece al objetivo de «Let her»: nombre + distancia + estado.
  expect(results.proximityBar.text.indexOf(REVEAL_TARGET.name) !== -1
    && /\d+ m unna|Ditt mål/.test(results.proximityBar.text),
    'the bar should show the target head name and distance, got "' + results.proximityBar.text + '"');
  expect(results.proximityBar.headId === String(REVEAL_TARGET.id),
    'the bar must stay anchored to the «Let her» target, got ' + results.proximityBar.headId);
  expect(results.proximityBar.ctaDisabled === true,
    'outside 5 m the target check-in must be locked, got ' + JSON.stringify(results.proximityBar));
  // v17e: una cabeza NUEVA usa la jerarquía alta: banner destacado con la acción
  // principal y cierre explícito.
  expect(results.proximityBar.state === 'near' && results.proximityBar.close && results.proximityBar.height >= 56,
    'an unfound head should use the prominent banner with a close control, got ' + JSON.stringify(results.proximityBar));

  // 20 m: la barra sigue anclada al objetivo y el check-in sigue bloqueado.
  await browser.send('Emulation.setGeolocationOverride', {
    latitude: metersNorth(REVEAL_TARGET, PROXIMITY.valid).lat,
    longitude: metersNorth(REVEAL_TARGET, PROXIMITY.valid).lng,
    accuracy: 4
  });
  await browser.goto(`${base}${appPath}`);
  await browser.evaluate(`window.__permState = 'granted'; window.__geoReal = true; true`);
  expect(await patchLeaflet(), 'validation page should expose Leaflet before mounting the map');
  expect(await openMapScreen(), 'validation map screen should mount Leaflet');
  const searchAt20 = await enterSearchForNearest();
  expect(searchAt20, 'the second scenario should also enter search through «Let her»');
  const barStill = await browser.waitFor(`(() => {
    const banner = document.getElementById('map-near-banner');
    const txt = document.getElementById('map-near-text')?.textContent || '';
    return Boolean(banner && !banner.hidden) && txt.indexOf(${JSON.stringify(REVEAL_TARGET.name)}) !== -1;
  })()`, 15000);
  results.proximityValid = await browser.evaluate(`(() => ({
    bar: !document.getElementById('map-near-banner')?.hidden,
    text: (document.getElementById('map-near-text')?.textContent || '').replace(/\\s+/g, ' ').trim(),
    locked: Boolean(document.getElementById('map-near-open')?.disabled),
    nearest: (document.getElementById('map-gps-status')?.textContent || '').trim(),
    badge: (document.getElementById('nav-badge')?.textContent || '').trim(),
    found: JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').foundHeadIds || []
  }))()`);
  expect(barStill && results.proximityValid.locked, 'at ~20 m the target bar should remain and stay locked, got ' + JSON.stringify(results.proximityValid));
  // Acercarse a ≤ 5 m desbloquea el check-in del MISMO objetivo. Se inyectan
  // varios fixes seguidos para superar la media móvil de distancia (v17c).
  await browser.evaluate(`(() => {
    const cbs = window.__gpsCbs || [];
    for (let i = 0; i < 8; i++) {
      cbs.forEach(cb => cb({ coords: { latitude: ${metersNorth(REVEAL_TARGET, 3).lat}, longitude: ${metersNorth(REVEAL_TARGET, 3).lng}, accuracy: 4 }, timestamp: Date.now() + i }));
    }
    return true;
  })()`);
  const unlockReady = await browser.waitFor(`(() => {
    const banner = document.getElementById('map-near-banner');
    const btn = document.getElementById('map-near-open');
    return Boolean(banner && !banner.hidden) && Boolean(btn) && btn.disabled === false
      && /Klar · registrer funnet/.test(document.getElementById('map-near-text')?.textContent || '');
  })()`, 8000);
  results.proximityUnlocked = await browser.evaluate(`(() => ({
    text: (document.getElementById('map-near-text')?.textContent || '').replace(/\\s+/g, ' ').trim(),
    locked: Boolean(document.getElementById('map-near-open')?.disabled),
    headId: document.getElementById('map-near-banner')?.dataset.headId || ''
  }))()`);
  expect(unlockReady && results.proximityUnlocked.locked === false
    && results.proximityUnlocked.headId === String(REVEAL_TARGET.id),
    'within 5 m the same target check-in should unlock, got ' + JSON.stringify(results.proximityUnlocked));
  await installHaptics();
  await browser.evaluate(`document.getElementById('map-near-open').click(), true`);
  const revealReady = await browser.waitFor(`(() => {
    const overlay = document.getElementById('head-reveal');
    return Boolean(overlay && !overlay.hidden && overlay.querySelector('[role="dialog"][aria-modal="true"]'));
  })()`, 6000);
  // v17: la revelación también enseña fotografía real (fuera el emblema).
  const revealPhotoReady = await browser.waitFor(`(() => {
    const photo = document.querySelector('#head-reveal img.reveal-photo');
    return Boolean(photo && photo.complete && photo.naturalWidth > 0);
  })()`, 8000);
  // v17b: el contador del modal salta 24 → 25 animado; aquí esperamos a que aterrice.
  const revealCountSettled = await browser.waitFor(`(() => {
    const count = document.getElementById('reveal-count');
    const badge = document.getElementById('nav-badge');
    const ring = document.getElementById('reveal-ring');
    const deg = ring ? parseFloat(ring.style.getPropertyValue('--reveal-deg')) : 0;
    return Boolean(count && badge && count.textContent.trim() === badge.textContent.trim() && deg > 0);
  })()`, 6000);
  results.reveal = await browser.evaluate(`(() => {
    const overlay = document.getElementById('head-reveal');
    const dialog = overlay ? overlay.querySelector('[role="dialog"]') : null;
    const photo = document.querySelector('#head-reveal img.reveal-photo');
    return {
      open: Boolean(overlay && !overlay.hidden),
      role: dialog ? dialog.getAttribute('role') : '',
      modal: dialog ? dialog.getAttribute('aria-modal') : '',
      number: (document.getElementById('reveal-number')?.textContent || '').trim(),
      title: (document.getElementById('reveal-title')?.textContent || '').trim(),
      meta: (document.querySelector('.reveal-meta')?.textContent || '').replace(/\\s+/g, ' ').trim(),
      share: (document.getElementById('reveal-share')?.textContent || '').trim(),
      save: (document.getElementById('reveal-save')?.textContent || '').trim(),
      note: (document.querySelector('.reveal-note')?.textContent || '').replace(/\\s+/g, ' ').trim(),
      photo: photo ? { src: photo.getAttribute('src') || '', loaded: photo.complete && photo.naturalWidth > 0 } : null,
      hasClose: Boolean(document.getElementById('reveal-close')),
      count: (document.getElementById('reveal-count')?.textContent || '').trim(),
      ring: (() => {
        const ring = document.getElementById('reveal-ring');
        if (!ring) return null;
        const rect = ring.getBoundingClientRect();
        return {
          total: (ring.querySelector('.reveal-ring-total')?.textContent || '').replace(/\\s+/g, ' ').trim(),
          deg: ring.style.getPropertyValue('--reveal-deg'),
          size: Math.round(rect.width),
          aria: ring.getAttribute('aria-label') || ''
        };
      })(),
      mediaAnimation: (() => {
        const media = document.querySelector('.reveal-media');
        return media ? getComputedStyle(media).animationName : '';
      })(),
      overlayBackground: (() => {
        const overlay = document.getElementById('head-reveal');
        return overlay ? getComputedStyle(overlay).backgroundColor : '';
      })(),
      focused: document.activeElement === dialog || Boolean(dialog && dialog.contains(document.activeElement)),
      haptics: window.__haptics.slice(),
      badge: (document.getElementById('nav-badge')?.textContent || '').trim(),
      found: JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').foundHeadIds || [],
      dates: JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').foundHeadDates || {}
    };
  })()`);
  const expectedDate = new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  expect(revealReady && results.reveal.open, 'validating at ~20 m should open the full-screen reveal');
  expect(results.reveal.role === 'dialog' && results.reveal.modal === 'true',
    'the reveal must be an accessible modal dialog, got ' + JSON.stringify(results.reveal));
  expect(results.reveal.number === REVEAL_NUMBER,
    'the reveal should stamp the serial number ' + REVEAL_NUMBER + ', got "' + results.reveal.number + '"');
  expect(results.reveal.title === REVEAL_TARGET.name,
    'the reveal should name the place, got "' + results.reveal.title + '"');
  expect(results.reveal.meta.includes(expectedDate),
    'the reveal should stamp today (' + expectedDate + '), got "' + results.reveal.meta + '"');
  expect(/Del oppdagelsen/.test(results.reveal.share) && /Fortsett å utforske/.test(results.reveal.save),
    'the reveal should offer the two actions, got ' + JSON.stringify({ share: results.reveal.share, save: results.reveal.save }));
  expect(results.reveal.hasClose, 'the reveal should keep an explicit × close');
  expect(revealPhotoReady && results.reveal.photo && results.reveal.photo.loaded && /assets\/22\.webp$/.test(results.reveal.photo.src),
    'the reveal must show a real photograph (never the emblem), got ' + JSON.stringify(results.reveal.photo));
  expect(results.reveal.focused, 'opening the reveal should move the focus into the dialog');
  expect(results.reveal.haptics.indexOf(35) !== -1,
    'the reveal should fire a 35 ms pulse, got ' + JSON.stringify(results.reveal.haptics));
  expect(results.reveal.found.indexOf(String(REVEAL_TARGET.id)) !== -1,
    'the find should be registered at reveal time, got ' + JSON.stringify(results.reveal.found.slice(-3)));
  expect(Boolean(results.reveal.dates[String(REVEAL_TARGET.id)]),
    'the find should record its date');
  expect(Number(results.reveal.badge) === Number(results.proximityValid.badge) + 1,
    'the counter should grow by one (' + results.proximityValid.badge + ' -> ' + results.reveal.badge + ')');
  // v17c: el progreso vive en un anillo compacto bajo la foto; la nota ya no
  // repite números y el botón secundario invita a continuar, no a «guardar» algo
  // que ya está guardado.
  expect(/Lagt til i samlingen din/.test(results.reveal.note) && !/\d/.test(results.reveal.note),
    'the reveal note should state the find without repeating numbers, got "' + results.reveal.note + '"');
  expect(results.reveal.ring && /\/\s*103$/.test(results.reveal.ring.total),
    'the reveal ring should count the public total (103), got ' + JSON.stringify(results.reveal.ring));
  expect(results.reveal.ring && results.reveal.ring.size >= 80 && parseFloat(results.reveal.ring.deg) > 0,
    'the reveal ring should be compact and swept, got ' + JSON.stringify(results.reveal.ring));

  // 16a-v17b. La revelación usa el oscuro cálido de la bienvenida (--night), no
  // negro ni papel claro, y sigue midiéndose AA sobre los colores computados.
  results.revealContrast = contrastReport(await readComputedStyles(REVEAL_STYLES));
  expect(results.revealContrast.overlay === 'rgb(31, 45, 38)',
    'the reveal overlay should use the welcome night token, got ' + results.revealContrast.overlay);
  expect(results.revealContrast.overlayLuminance <= 0.12,
    'the reveal overlay must stay dark, got luminance ' + results.revealContrast.overlayLuminance);
  expectAa('reveal', results.revealContrast, ['card', 'kicker', 'number', 'title', 'meta', 'note', 'primary', 'secondary', 'close']);
  expect(/revealBoing/.test(results.reveal.mediaAnimation),
    'the reveal photo should enter with the elastic bounce, got animation "' + results.reveal.mediaAnimation + '"');
  expect(revealCountSettled && results.reveal.count === results.reveal.badge,
    'the reveal counter should animate up to the badge value, got ' + JSON.stringify({ count: results.reveal.count, badge: results.reveal.badge }));
  results.reducedMotionCss = await browser.evaluate(`fetch('./app.css').then(r => r.text()).then(t => /prefers-reduced-motion[^}]*\\{[\\s\\S]{0,900}reveal-media[^}]{0,200}animation:\\s*none/.test(t))`);
  expect(results.reducedMotionCss,
    'reveal bounce and counter pulse must respect prefers-reduced-motion');

  // 16b. «Del oppdagelsen»: canvas local 1080×1920, foto real por defecto y
  // compartir con files + fallback de descarga cuando la hoja no acepta archivos.
  // La postal se pinta en dos pasadas: hay que esperar a que la foto esté dentro
  // del canvas antes de rasterizar.
  await trapCanvasText();
  await browser.evaluate(`document.getElementById('reveal-share').click(), true`);
  const canvasReady = await browser.waitFor(`document.getElementById('share-card-canvas')?.dataset.photo === 'ready'`, 12000);
  results.shareCard = await browser.evaluate(`(() => {
    const canvas = document.getElementById('share-card-canvas');
    if (!canvas) return null;
    let data = '';
    try { data = canvas.toDataURL('image/png'); } catch (e) { data = 'ERROR:' + e.message; }
    // El hueco de la foto va de (112,512) a (968,1272): se muestrea para probar
    // que hay una fotografía de verdad (muchos colores y rango tonal), no un
    // panel liso ni un emblema.
    let pixels = null;
    try {
      const rect = { x: 112, y: 512, w: 856, h: 760 };
      const data32 = canvas.getContext('2d').getImageData(rect.x, rect.y, rect.w, rect.h).data;
      const colors = new Set();
      let min = 255;
      let max = 0;
      for (let y = 0; y < rect.h; y += 32) {
        for (let x = 0; x < rect.w; x += 32) {
          const i = (y * rect.w + x) * 4;
          colors.add(data32[i] + ',' + data32[i + 1] + ',' + data32[i + 2]);
          const lum = 0.2126 * data32[i] + 0.7152 * data32[i + 1] + 0.0722 * data32[i + 2];
          if (lum < min) min = lum;
          if (lum > max) max = lum;
        }
      }
      pixels = { colors: colors.size, range: Math.round(max - min) };
    } catch (e) {
      pixels = { error: String(e && e.message) };
    }
    return {
      width: canvas.width,
      height: canvas.height,
      dataLength: data.length,
      dataPrefix: data.slice(0, 22),
      photo: canvas.dataset.photo,
      photoSrc: canvas.dataset.photoSrc,
      pixels,
      progress: (window.__canvasText || []).filter(text => /^\\d+\\s*\\/\\s*\\d+$/.test(text)).pop() || '',
      overlay: !document.getElementById('share-card')?.hidden,
      fileInput: Boolean(document.querySelector('#share-photo-input[type="file"][accept^="image/"][capture]')),
      actions: Array.from(document.querySelectorAll('.share-controls button, .share-controls label')).map(n => (n.textContent || '').trim())
    };
  })()`);
  expect(canvasReady && results.shareCard, '«Del oppdagelsen» should build the share canvas');
  expect(results.shareCard.width === 1080 && results.shareCard.height === 1920,
    'the share card should be 1080×1920, got ' + JSON.stringify(results.shareCard));
  expect(results.shareCard.dataLength > 1000 && /^data:image\/png/.test(results.shareCard.dataPrefix),
    'the share card should rasterise to a PNG, got ' + JSON.stringify({ length: results.shareCard.dataLength, prefix: results.shareCard.dataPrefix }));
  // v17: foto real por defecto. La pieza no tiene ficha propia, así que entra el
  // asset fotográfico del catálogo; nunca el emblema lineal.
  expect(/assets\/22\.webp$/.test(results.shareCard.photoSrc),
    'without a record photo the card must fall back to a real catalogue photo, got "' + results.shareCard.photoSrc + '"');
  expect(results.shareCard.pixels && results.shareCard.pixels.colors >= 40 && results.shareCard.pixels.range >= 30,
    'the card photo area must hold a real photograph, got ' + JSON.stringify(results.shareCard.pixels));
  expect(/\/\s*103$/.test(results.shareCard.progress),
    'the card should print the public total (103), got "' + results.shareCard.progress + '"');
  expect(results.shareCard.fileInput, 'the card should let the user take/pick a photo');
  expect(results.shareCard.actions.indexOf('Del') !== -1 && results.shareCard.actions.indexOf('Last ned') !== -1,
    'the sheet should offer Del + Last ned, got ' + JSON.stringify(results.shareCard.actions));

  // 16b-v17. La hoja de compartir también vive sobre papel cálido.
  results.shareContrast = contrastReport(await readComputedStyles(SHARE_STYLES));
  expect(results.shareContrast.overlayLuminance >= 0.7,
    'the share overlay should be warm paper, got luminance ' + results.shareContrast.overlayLuminance + ' (' + results.shareContrast.overlay + ')');
  expectAa('share', results.shareContrast, ['title', 'primary', 'secondary', 'photo', 'close']);

  await browser.evaluate(`(() => {
    window.__shareCalls = [];
    window.__downloads = [];
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: function () { return false; } });
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: function (data) { window.__shareCalls.push(data); return Promise.resolve(); }
    });
    HTMLAnchorElement.prototype.click = function () {
      window.__downloads.push({ download: this.download || '', href: this.href || '' });
    };
    return true;
  })()`);
  await browser.evaluate(`document.getElementById('share-card-send').click(), true`);
  const fallbackReady = await browser.waitFor(`window.__downloads.length > 0`, 10000);
  results.shareFallback = await browser.evaluate(`({
    downloads: window.__downloads.slice(),
    calls: window.__shareCalls.length,
    toast: (document.getElementById('toast-pill')?.textContent || '').trim()
  })`);
  expect(fallbackReady && results.shareFallback.calls === 0,
    'without file support the card must fall back to a download, got ' + JSON.stringify(results.shareFallback));
  expect(results.shareFallback.downloads[0].download === 'jernhoder-024.png',
    'the download should be a real PNG file, got "' + results.shareFallback.downloads[0].download + '"');
  expect(/^(blob:|data:image\/png)/.test(results.shareFallback.downloads[0].href),
    'the fallback should download the image itself, got "' + results.shareFallback.downloads[0].href + '"');

  // Con soporte de archivos, navigator.share recibe el PNG y el texto.
  await browser.evaluate(`(() => {
    window.__downloads = [];
    Object.defineProperty(navigator, 'canShare', { configurable: true, value: function () { return true; } });
    return true;
  })()`);
  await browser.evaluate(`document.getElementById('share-card-send').click(), true`);
  const sharedReady = await browser.waitFor(`window.__shareCalls.length === 1`, 10000);
  results.shareNative = await browser.evaluate(`(() => {
    const call = window.__shareCalls[0] || {};
    const files = call.files || [];
    return {
      calls: window.__shareCalls.length,
      files: files.length,
      type: files[0] ? files[0].type : '',
      text: call.text || '',
      downloads: window.__downloads.length
    };
  })()`);
  expect(sharedReady && results.shareNative.files === 1 && results.shareNative.type === 'image/png',
    'navigator.share should receive the PNG file, got ' + JSON.stringify(results.shareNative));
  expect(/#finnhodet/.test(results.shareNative.text),
    'the share text should invite to #finnhodet, got "' + results.shareNative.text + '"');

  await browser.evaluate(`document.getElementById('share-card-close').click(), true`);
  const shareClosed = await browser.waitFor(`document.getElementById('share-card')?.hidden === true`, 4000);
  results.revealAfterShare = await browser.evaluate(`(() => ({
    revealOpen: Boolean(document.getElementById('head-reveal') && !document.getElementById('head-reveal').hidden),
    shareHidden: document.getElementById('share-card')?.hidden
  }))()`);
  expect(shareClosed && results.revealAfterShare.revealOpen,
    'closing the card should return to the reveal, got ' + JSON.stringify(results.revealAfterShare));

  // 16c. «Legg i samlingen»: cierra, no vuelve a marcar y deja una línea con la
  // siguiente pieza más cercana.
  await browser.evaluate(`document.getElementById('reveal-save').click(), true`);
  const savedReady = await browser.waitFor(`document.getElementById('head-reveal')?.hidden === true`, 4000);
  results.revealSaved = await browser.evaluate(`(() => ({
    hidden: document.getElementById('head-reveal')?.hidden,
    toast: (document.getElementById('toast-pill')?.textContent || '').trim(),
    badge: (document.getElementById('nav-badge')?.textContent || '').trim(),
    found: JSON.parse(localStorage.getItem('jernhoder_app_v3') || '{}').foundHeadIds || [],
    screen: document.getElementById('current-screen-label')?.textContent || ''
  }))()`);
  expect(savedReady && results.revealSaved.hidden, '«Fortsett å utforske» should close the reveal');
  expect(/Neste hode er \d+ min unna/.test(results.revealSaved.toast),
    'closing should show the next head line, got "' + results.revealSaved.toast + '"');
  expect(results.revealSaved.found.filter(id => id === String(REVEAL_TARGET.id)).length === 1,
    'closing must not mark the find twice, got ' + JSON.stringify(results.revealSaved.found.slice(-3)));
  expect(results.revealSaved.badge === results.reveal.badge,
    'the counter should stay the same after closing (' + results.reveal.badge + ' -> ' + results.revealSaved.badge + ')');
  expect(/03/.test(results.revealSaved.screen), 'saving must keep the map on screen, got ' + results.revealSaved.screen);

  // 16d. A 30 m la barra no aparece: fuera del radio de 20 m no se invita a
  // marcar desde lejos.
  await browser.send('Emulation.setGeolocationOverride', {
    latitude: metersNorth(REVEAL_TARGET, PROXIMITY.far).lat,
    longitude: metersNorth(REVEAL_TARGET, PROXIMITY.far).lng,
    accuracy: 4
  });
  await browser.goto(`${base}${appPath}`);
  await browser.evaluate(`window.__permState = 'granted'; window.__geoReal = true; true`);
  expect(await patchLeaflet(), 'far page should expose Leaflet before mounting the map');
  expect(await openMapScreen(), 'far map screen should mount Leaflet');
  await sleep(3500);
  results.farBar = await browser.evaluate(`(() => ({
    hidden: document.getElementById('map-near-banner')?.hidden,
    nearest: (document.getElementById('map-gps-status')?.textContent || '').trim()
  }))()`);
  expect(results.farBar.hidden === true,
    'at ~30 m the proximity bar must stay hidden, got ' + JSON.stringify(results.farBar));
  await browser.send('Browser.resetPermissions');
  await browser.send('Emulation.clearGeolocationOverride');

  // 16e. La postal usa la foto propia de la ficha (head.image) cuando existe y,
  // con ?field=1, el denominador pasa al catálogo activo completo (110). El
  // catálogo servido le da su foto a la pieza aislada, como hará el cliente.
  photoVariantHeadId = String(ISOLATED_TARGET.id);
  await browser.send('Browser.grantPermissions', { origin: base, permissions: ['geolocation'] });
  await browser.send('Emulation.setGeolocationOverride', {
    latitude: metersNorth(ISOLATED_TARGET, PROXIMITY.near).lat,
    longitude: metersNorth(ISOLATED_TARGET, PROXIMITY.near).lng,
    accuracy: 4
  });
  await browser.goto(`${base}${appPath}?field=1`);
  await browser.evaluate(`window.__permState = 'granted'; window.__geoReal = true; true`);
  expect(await patchLeaflet(), 'field page should expose Leaflet before mounting the map');
  expect(await openMapScreen(), 'field map screen should mount Leaflet');
  expect(await enterSearchForNearest(), '?field=1 search should also start from «Let her»');
  const fieldBar = await browser.waitFor(`(() => {
    const banner = document.getElementById('map-near-banner');
    return Boolean(banner && !banner.hidden) && /Jeg fant hodet!/.test(document.getElementById('map-near-open')?.textContent || '');
  })()`, 15000);
  expect(fieldBar, '?field=1 should keep the calm bar next to the piece');
  await browser.evaluate(`document.getElementById('map-near-open').click(), true`);
  const fieldReveal = await browser.waitFor(`(() => {
    const overlay = document.getElementById('head-reveal');
    const total = document.querySelector('#reveal-ring .reveal-ring-total');
    return Boolean(overlay && !overlay.hidden && total && /\\/\\s*110$/.test(total.textContent.trim()));
  })()`, 8000);
  results.fieldRevealNote = await browser.evaluate(`(document.querySelector('#reveal-ring .reveal-ring-total')?.textContent || '').replace(/\\s+/g, ' ').trim()`);
  expect(fieldReveal, '?field=1 reveal should count the active catalogue (110), got "' + results.fieldRevealNote + '"');
  await trapCanvasText();
  await browser.evaluate(`document.getElementById('reveal-share').click(), true`);
  const fieldCardReady = await browser.waitFor(`document.getElementById('share-card-canvas')?.dataset.photo === 'ready'`, 12000);
  results.fieldCard = await browser.evaluate(`(() => {
    const canvas = document.getElementById('share-card-canvas');
    return {
      ready: canvas?.dataset.photo || '',
      photoSrc: canvas?.dataset.photoSrc || '',
      progress: (window.__canvasText || []).filter(text => /^\\d+\\s*\\/\\s*\\d+$/.test(text)).pop() || ''
    };
  })()`);
  expect(fieldCardReady && results.fieldCard.ready === 'ready', '?field=1 card should paint its photo');
  expect(/assets\/21\.webp$/.test(results.fieldCard.photoSrc),
    'the card should use the piece own photo when the record has one, got "' + results.fieldCard.photoSrc + '"');
  expect(/\/\s*110$/.test(results.fieldCard.progress),
    '?field=1 card should print 110 heads, got "' + results.fieldCard.progress + '"');
  await browser.evaluate(`document.getElementById('share-card-close').click(), true`);
  await browser.waitFor(`document.getElementById('share-card')?.hidden === true`, 4000);
  await browser.evaluate(`document.getElementById('reveal-save').click(), true`);
  await browser.waitFor(`document.getElementById('head-reveal')?.hidden === true`, 4000);

  // 16f. v17b: con ?field=1 la ficha de la pieza encontrada también comparte su
  // postal reutilizando el canvas 1080×1920, con su foto oficial y el /110.
  await browser.waitFor(`!!document.querySelector('.search-zone-glyph.is-found')`, 6000);
  // La pieza de la postal (?field=1, foto propia) se busca por nombre: en este
  // punto hay varios hallazgos y el primero del DOM no es necesariamente ella.
  await browser.evaluate(`(() => {
    const found = Array.from(document.querySelectorAll('.search-zone-glyph.is-found'))
      .find(node => (node.getAttribute('aria-label') || '').includes(${JSON.stringify(ISOLATED_TARGET.name)}))
      || document.querySelector('.search-zone-glyph.is-found');
    found.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
  })()`);
  await browser.waitFor(`!!document.querySelector('.leaflet-popup-content [data-share-head]')`, 5000);
  results.fieldFichaShareBtn = await browser.evaluate(`(document.querySelector('.leaflet-popup-content [data-share-head]')?.textContent || '').trim()`);
  expect(results.fieldFichaShareBtn === 'Del oppdagelsen',
    '?field=1 found ficha should offer «Del oppdagelsen», got "' + results.fieldFichaShareBtn + '"');
  await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-share-head]').click(), true`);
  const fieldFichaReady = await browser.waitFor(`document.getElementById('share-card-canvas')?.dataset.photo === 'ready'`, 12000);
  results.fieldFichaCard = await browser.evaluate(`(() => {
    const canvas = document.getElementById('share-card-canvas');
    return {
      open: !document.getElementById('share-card')?.hidden,
      width: canvas?.width || 0,
      height: canvas?.height || 0,
      photoSrc: canvas?.dataset.photoSrc || '',
      fileInput: Boolean(document.querySelector('#share-photo-input[type="file"][accept^="image/"][capture]')),
      progress: (window.__canvasText || []).filter(text => /^\\d+\\s*\\/\\s*\\d+$/.test(text)).pop() || ''
    };
  })()`);
  expect(fieldFichaReady && results.fieldFichaCard.open
    && results.fieldFichaCard.width === 1080 && results.fieldFichaCard.height === 1920,
    '?field=1 ficha postcard should reuse the 1080×1920 canvas, got ' + JSON.stringify(results.fieldFichaCard));
  expect(/assets\/21\.webp$/.test(results.fieldFichaCard.photoSrc),
    '?field=1 ficha postcard should keep the piece own photo, got "' + results.fieldFichaCard.photoSrc + '"');
  expect(/\/\s*110$/.test(results.fieldFichaCard.progress),
    '?field=1 ficha postcard should print 110 heads, got "' + results.fieldFichaCard.progress + '"');
  expect(results.fieldFichaCard.fileInput, '?field=1 ficha postcard should offer «Bruk eget bilde»');
  await browser.evaluate(`document.getElementById('share-card-close').click(), true`);
  await browser.waitFor(`document.getElementById('share-card')?.hidden === true`, 4000);

  // 16g. F18 · una pieza YA encontrada también puede ser objetivo explícito de
  // «Let her»: la barra inferior muestra ESA pieza (etiqueta + nombre + distancia)
  // y × limpia el objetivo sin dejar modo filtro.
  await browser.evaluate(`window.__testMap?.closePopup(); true`);
  await sleep(400);
  const foundTargetId = String(ISOLATED_TARGET.id);
  const startFoundSearch = () => browser.evaluate(`(() => {
    const btn = document.createElement('button');
    btn.dataset.hikeHead = ${JSON.stringify(String(ISOLATED_TARGET.id))};
    document.body.appendChild(btn);
    btn.click();
    btn.remove();
    return true;
  })()`);
  await startFoundSearch();
  const foundBarReady = await browser.waitFor(`(() => {
    const b = document.getElementById('map-near-banner');
    const txt = document.getElementById('map-near-text')?.textContent || '';
    return Boolean(b && !b.hidden && b.dataset.state === 'found'
      && b.dataset.headId === ${JSON.stringify(String(ISOLATED_TARGET.id))}
      && txt.indexOf(${JSON.stringify(ISOLATED_TARGET.name)}) !== -1);
  })()`, 12000);
  await sleep(700);
  results.v17eFound = await browser.evaluate(`(() => {
    const banner = document.getElementById('map-near-banner');
    const sheet = document.getElementById('draggable-sheet');
    const tab = document.getElementById('tab-bar');
    const toggle = document.getElementById('sheet-toggle');
    const p = document.getElementById('map-near-text');
    const br = banner.getBoundingClientRect();
    const sr = sheet.getBoundingClientRect();
    const gr = toggle.getBoundingClientRect();
    const tr = tab.getBoundingClientRect();
    const line = parseFloat(getComputedStyle(p).lineHeight) || 16;
    return {
      hidden: banner.hidden,
      state: banner.dataset.state,
      text: (p.textContent || '').replace(/\\s+/g, ' ').trim(),
      lines: Math.round(p.getBoundingClientRect().height / line),
      cta: (document.getElementById('map-near-open')?.textContent || '').trim(),
      close: Boolean(document.getElementById('map-near-close')),
      height: Math.round(br.height),
      sheetMode: sheet.dataset.sheetMode,
      sheetVisible: sr.height > 0,
      gap: Math.round(sr.top - br.bottom),
      toggleBottom: Math.round(gr.bottom),
      tabTop: Math.round(tr.top),
      bannerId: banner.dataset.headId || ''
    };
  })()`);
  expect(foundBarReady && results.v17eFound.state === 'found' && results.v17eFound.close
    && results.v17eFound.bannerId === foundTargetId,
    'a found head should show the compact found banner for that same target, got ' + JSON.stringify(results.v17eFound));
  expect(/Allerede i samlingen/i.test(results.v17eFound.text)
    && results.v17eFound.text.indexOf(ISOLATED_TARGET.name) !== -1
    && /(m|km) (unna|away)/.test(results.v17eFound.text) && !/din\./.test(results.v17eFound.text),
    'the found banner should show tag + its own name + distance, got "' + results.v17eFound.text + '"');
  expect(results.v17eFound.lines <= 2 && results.v17eFound.height <= 84,
    'the found banner must stay compact (max 2 lines), got ' + JSON.stringify(results.v17eFound));
  expect(results.v17eFound.cta === 'Vis i samlingen',
    'the found banner should link to the collection, got "' + results.v17eFound.cta + '"');
  expect(results.v17eFound.sheetMode === 'peek' && results.v17eFound.sheetVisible,
    'the peek tray must stay visible under the proximity notice, got ' + JSON.stringify(results.v17eFound));
  expect(Math.abs(results.v17eFound.gap - 8) <= 3,
    'the proximity notice should float ~8 px above the peek tray, got ' + results.v17eFound.gap);
  expect(results.v17eFound.toggleBottom <= results.v17eFound.tabTop + 1,
    'the peek ^ toggle must not be clipped by the tab bar, got ' + JSON.stringify(results.v17eFound));

  // × limpia el objetivo explícito: barra oculta y modo búsqueda cerrado.
  await browser.evaluate(`document.getElementById('map-near-close').click(), true`);
  await sleep(500);
  results.v17eDismiss = await browser.evaluate(`(() => ({
    hidden: document.getElementById('map-near-banner').hidden,
    searchMode: !!document.querySelector('.map-screen.is-search-mode')
  }))()`);
  expect(results.v17eDismiss.hidden === true && results.v17eDismiss.searchMode === false,
    'closing the target notice must clear the active «Let her» target, got ' + JSON.stringify(results.v17eDismiss));

  // Swipe hacia abajo: vuelve a iniciarse el objetivo y se descarta igualmente.
  await startFoundSearch();
  await browser.waitFor(`(() => {
    const b = document.getElementById('map-near-banner');
    return Boolean(b && !b.hidden && b.dataset.state === 'found');
  })()`, 8000);
  await browser.evaluate(`(() => {
    const banner = document.getElementById('map-near-banner');
    const r = banner.getBoundingClientRect();
    const fire = (type, y) => banner.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 91, clientX: r.left + 30, clientY: y, pointerType: 'touch' }));
    fire('pointerdown', r.top + 10);
    fire('pointerup', r.top + 80);
  })()`);
  await sleep(400);
  results.v17eSwipe = await browser.evaluate(`document.getElementById('map-near-banner').hidden`);
  expect(results.v17eSwipe === true, 'swiping the notice down should dismiss it');

  // Distancia completa en la tarjeta anclada: la zona puede recortarse, el dato no.
  await browser.evaluate(`(() => {
    const glyph = Array.from(document.querySelectorAll('.search-zone-glyph:not(.is-hidden-head)'))
      .find(node => !node.classList.contains('is-found'));
    if (glyph) glyph.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 10, clientY: 10 }));
  })()`);
  await browser.waitFor(`!!document.querySelector('.head-popup-meta')`, 6000);
  results.v17eDistance = await browser.evaluate(`(() => {
    const meta = document.querySelector('.head-popup-meta');
    const zone = document.querySelector('.head-popup-zone');
    const dist = document.querySelector('.head-popup-distance');
    return {
      text: (meta?.textContent || '').replace(/\\s+/g, ' ').trim(),
      zone: (zone?.textContent || '').trim(),
      distance: (dist?.textContent || '').trim(),
      truncated: dist ? dist.scrollWidth > dist.clientWidth + 1 : null,
      zoneMinWidth: zone ? getComputedStyle(zone).minWidth : '',
      distanceShrink: dist ? getComputedStyle(dist).flexShrink : ''
    };
  })()`);
  expect(/·\s*\d+([.,]\d)?\s*(m|km) unna$/.test(results.v17eDistance.distance),
    'the anchored card distance should be complete (m/km), got ' + JSON.stringify(results.v17eDistance));
  expect(results.v17eDistance.truncated === false && results.v17eDistance.zoneMinWidth === '0px'
    && results.v17eDistance.distanceShrink === '0',
    'the distance must never be ellipsized while the zone can shrink, got ' + JSON.stringify(results.v17eDistance));
  await browser.evaluate(`window.__testMap?.closePopup(); true`);

  // 12a. F16 · Móvil 390×844 con el cajón ABIERTO: Hidra y Gyland encuadran su
  // extensión real (zoom de área, nunca colapsado a 15 en un punto vacío) y sus
  // cabezas quedan dentro del viewport visible (sin tapar por cajón ni barra).
  await browser.evaluate(`document.querySelector('[data-jump="kart"]').click(), true`);
  await sleep(500);
  await browser.evaluate(`(() => {
    ['[data-map-collection="Alle"]', '[data-map-zone="Alle"]', '[data-status="Alle"]', '[data-access="Alle"]']
      .forEach(sel => document.querySelector(sel)?.click());
    const sheet = document.getElementById('draggable-sheet');
    const toggle = document.getElementById('sheet-toggle');
    if (toggle && sheet?.dataset.sheetMode === 'peek') toggle.click();
    return true;
  })()`);
  await sleep(900);
  results.mobileSheetMode = await browser.evaluate(`document.getElementById('draggable-sheet')?.dataset.sheetMode || ''`);
  expect(['compact', 'expanded'].includes(results.mobileSheetMode),
    'mobile: the sheet should be open while switching zone chips, got ' + results.mobileSheetMode);
  // Instrumenta fitBounds para capturar el padding real que recibe Leaflet.
  await browser.evaluate(`(() => {
    const map = window.__testMap;
    window.__fitOpts = [];
    if (map && !map.__fitWrapped) {
      map.__fitWrapped = true;
      const original = map.fitBounds.bind(map);
      map.fitBounds = function (bounds, options) {
        window.__fitOpts.push(options || {});
        return original(bounds, options);
      };
    }
    return true;
  })()`);
  const zoneCheck = async (zoneName) => {
    const pts = data.points
      .filter(point => point.zone === zoneName && Number.isFinite(Number(point.latitude)) && Number.isFinite(Number(point.longitude)))
      .map(point => ({ lat: Number(point.latitude), lng: Number(point.longitude) }));
    await browser.evaluate(`document.querySelector('[data-map-zone="${zoneName}"]').click(), true`);
    await sleep(1500);
    return browser.evaluate(`(() => {
      const map = window.__testMap;
      if (!map) return null;
      const box = map.getContainer().getBoundingClientRect();
      const size = map.getSize();
      const top = document.querySelector('.map-floating-top')?.getBoundingClientRect();
      const pill = document.getElementById('map-focus-pill');
      const sheet = document.getElementById('draggable-sheet')?.getBoundingClientRect();
      const topLimit = Math.max(0, top ? top.bottom - box.top : 0, pill && !pill.hidden ? pill.getBoundingClientRect().bottom - box.top : 0);
      const bottomLimit = sheet && sheet.top < box.bottom ? sheet.top - box.top : size.y;
      const pts = ${JSON.stringify(pts)};
      const bounds = map.getBounds();
      const proj = pts.map(p => map.latLngToContainerPoint([p.lat, p.lng]));
      const fit = (window.__fitOpts || []).slice(-1)[0] || null;
      const capV = Math.ceil(size.y * 0.38);
      const capH = Math.ceil(size.x * 0.25);
      const padV = fit && fit.paddingTopLeft && fit.paddingBottomRight ? fit.paddingTopLeft[1] + fit.paddingBottomRight[1] : null;
      const padH = fit && fit.paddingTopLeft && fit.paddingBottomRight ? fit.paddingTopLeft[0] + fit.paddingBottomRight[0] : null;
      return {
        zoom: map.getZoom(),
        total: pts.length,
        inBounds: pts.filter(p => bounds.contains([p.lat, p.lng])).length,
        visible: proj.filter(p => p.x >= 0 && p.x <= size.x && p.y >= topLimit && p.y <= bottomLimit).length,
        topLimit: Math.round(topLimit), bottomLimit: Math.round(bottomLimit),
        sizeX: Math.round(size.x), sizeY: Math.round(size.y),
        fit, padV, padH, capV, capH,
        withinCaps: padV !== null && padH !== null && padV <= capV && padH <= capH,
        sheetMode: document.getElementById('draggable-sheet')?.dataset.sheetMode || ''
      };
    })()`);
  };
  results.mobileHidra = await zoneCheck('Hidra & Andabeløy');
  results.mobileSheetModeAfterHidra = await browser.evaluate(`document.getElementById('draggable-sheet')?.dataset.sheetMode || ''`);
  results.mobileGyland = await zoneCheck('Gyland');
  results.mobileSheetModeAfterGyland = await browser.evaluate(`document.getElementById('draggable-sheet')?.dataset.sheetMode || ''`);
  const assertZoneFraming = (label, view) => {
    expect(view && view.zoom < 14,
      'mobile ' + label + ' should frame the area at an area zoom (<14), got ' + JSON.stringify(view));
    expect(view && view.inBounds === view.total && view.visible === view.total,
      'mobile ' + label + ' heads should all be inside bounds and the visible rect, got ' + JSON.stringify(view));
    expect(view && view.withinCaps,
      'mobile ' + label + ' padding must respect the 38% vertical / 25% horizontal caps, got ' + JSON.stringify(view && view.fit));
  };
  assertZoneFraming('Hidra & Andabeløy', results.mobileHidra);
  assertZoneFraming('Gyland', results.mobileGyland);
  expect(['compact', 'expanded'].includes(results.mobileSheetModeAfterHidra),
    'mobile: the sheet must stay open after switching to Hidra, got ' + results.mobileSheetModeAfterHidra);
  expect(['compact', 'expanded'].includes(results.mobileSheetModeAfterGyland),
    'mobile: the sheet must stay open after switching to Gyland, got ' + results.mobileSheetModeAfterGyland);

  // 13. F17 · Salto limpio desde Utforsk + buscador discreto del mapa.
  // 13a. Tocar una tarjeta de Utforsk (con búsqueda pegajosa escrita) centra en
  // la pieza, abre su ficha y no deja highlight/filtro ni atenuación al cerrar.
  await browser.evaluate(`document.querySelector('[data-jump="utforsk"]').click(), true`);
  await sleep(600);
  await browser.evaluate(`(() => {
    const input = document.getElementById('search-input');
    if (input) { input.value = 'Gyland'; input.dispatchEvent(new Event('input', { bubbles: true })); }
    return true;
  })()`);
  await sleep(350);
  const f17CardId = await browser.evaluate(`(() => {
    const card = Array.from(document.querySelectorAll('[data-head]')).find(el => !el.hidden);
    if (!card) return '';
    card.click();
    return card.dataset.head;
  })()`);
  const f17PopupReady = await browser.waitFor(`!!document.querySelector('.head-popup-card')`, 12000);
  await sleep(900);
  results.f17Jump = await browser.evaluate(`(() => ({
    cardId: ${JSON.stringify(f17CardId)},
    map: !!document.querySelector('.map-screen'),
    popup: !!document.querySelector('.head-popup-card'),
    zoom: window.__testMap ? window.__testMap.getZoom() : 0,
    dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length,
    highlighted: document.querySelectorAll('.search-zone-glyph.is-highlighted').length,
    focusPillHidden: document.getElementById('map-focus-pill') ? document.getElementById('map-focus-pill').hidden : false,
    searchMode: !!document.querySelector('.map-screen.is-search-mode'),
    collection: document.querySelector('[data-map-collection].active')?.dataset.mapCollection || '',
    query: document.getElementById('search-input') ? document.getElementById('search-input').value : ''
  }))()`);
  expect(f17PopupReady && results.f17Jump.map && results.f17Jump.popup,
    'touch on an Utforsk card should open the map with the head popup, got ' + JSON.stringify(results.f17Jump));
  expect(results.f17Jump.zoom >= 14.9 && results.f17Jump.zoom <= 15.2,
    'the clean jump should use a detail zoom (15), got ' + results.f17Jump.zoom);
  expect(results.f17Jump.dimmed === 0 && results.f17Jump.highlighted === 0
    && results.f17Jump.focusPillHidden && !results.f17Jump.searchMode,
    'Utforsk jump must not leave highlight/dim or sticky filter pill, got ' + JSON.stringify(results.f17Jump));
  expect(results.f17Jump.query === '' && results.f17Jump.collection === 'Alle',
    'Utforsk jump must clear the sticky search and show all collections, got ' + JSON.stringify(results.f17Jump));
  await browser.evaluate(`window.__testMap?.closePopup(); true`);
  await sleep(450);
  results.f17AfterPopup = await browser.evaluate(`(() => ({
    dimmed: document.querySelectorAll('.search-zone-glyph.is-dimmed').length,
    focusPillHidden: document.getElementById('map-focus-pill') ? document.getElementById('map-focus-pill').hidden : false,
    searchMode: !!document.querySelector('.map-screen.is-search-mode')
  }))()`);
  expect(results.f17AfterPopup.dimmed === 0 && results.f17AfterPopup.focusPillHidden && !results.f17AfterPopup.searchMode,
    'closing the popup should leave a free, undimmed map, got ' + JSON.stringify(results.f17AfterPopup));

  // 13b. Lupa: ≥44×44, sin solapar contador/clima/capas; abre y cierra sin mover.
  await browser.evaluate(`document.querySelector('[data-jump="kart"]').click(), true`);
  await browser.waitFor(`!!document.getElementById('map-search-toggle')`, 8000);
  await sleep(600);
  results.f17Toggle = await browser.evaluate(`(() => {
    const btn = document.getElementById('map-search-toggle');
    const rect = btn.getBoundingClientRect();
    const overlap = ['verified-count', 'weather-kart', 'toggle-map-layer']
      .map(id => document.getElementById(id))
      .filter(el => el && el.offsetParent !== null)
      .some(el => {
        const o = el.getBoundingClientRect();
        return !(o.right <= rect.left || o.left >= rect.right || o.bottom <= rect.top || o.top >= rect.bottom);
      });
    const c = window.__testMap.getCenter();
    return { w: btn.offsetWidth, h: btn.offsetHeight, overlap, center: { lat: c.lat, lng: c.lng } };
  })()`);
  expect(results.f17Toggle.w >= 44 && results.f17Toggle.h >= 44,
    'the map search button should be at least 44×44, got ' + results.f17Toggle.w + '×' + results.f17Toggle.h);
  expect(!results.f17Toggle.overlap, 'the map search button must not overlap the top controls at 390×844');
  await browser.evaluate(`document.getElementById('map-search-toggle').click(), true`);
  await sleep(350);
  results.f17BarOpen = await browser.evaluate(`(() => ({
    bar: !document.getElementById('map-search-bar').hidden,
    toggleHidden: document.getElementById('map-search-toggle').hidden,
    focused: document.activeElement === document.getElementById('map-search-input')
  }))()`);
  expect(results.f17BarOpen.bar && results.f17BarOpen.toggleHidden && results.f17BarOpen.focused,
    'the magnifier should expand a focused search bar, got ' + JSON.stringify(results.f17BarOpen));
  await browser.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await browser.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  await sleep(350);
  results.f17BarClosed = await browser.evaluate(`(() => {
    const c = window.__testMap.getCenter();
    return {
      barHidden: document.getElementById('map-search-bar').hidden,
      toggleVisible: !document.getElementById('map-search-toggle').hidden,
      center: { lat: c.lat, lng: c.lng }
    };
  })()`);
  expect(results.f17BarClosed.barHidden && results.f17BarClosed.toggleVisible,
    'Escape should close the search bar back to the discreet icon, got ' + JSON.stringify(results.f17BarClosed));
  expect(Math.abs(results.f17BarClosed.center.lat - results.f17Toggle.center.lat) < 1e-6
    && Math.abs(results.f17BarClosed.center.lng - results.f17Toggle.center.lng) < 1e-6,
    'opening/closing the search bar must not move the map');

  // 13c. Búsqueda local: colección ajena activa -> cambia de colección y la
  // muestra visible, sin consultar Nominatim. La búsqueda local tarda 0 ms de red.
  await browser.evaluate(`(() => {
    window.__nominatimCalls = 0;
    const original = window.fetch;
    window.fetch = function (url) {
      const href = String(url && url.url ? url.url : url);
      if (href.indexOf('nominatim.openstreetmap.org') !== -1) {
        window.__nominatimCalls += 1;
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
  const hiddenPreview = previewData.points.find(point => point.collection === 'hidden_head');
  await browser.evaluate(`document.querySelector('[data-map-collection="jernhode"]').click(), true`);
  await sleep(350);
  await browser.evaluate(`document.getElementById('map-search-toggle').click(), true`);
  await sleep(300);
  await browser.evaluate(`(() => {
    const input = document.getElementById('map-search-input');
    input.value = ${JSON.stringify(hiddenPreview.name)};
    document.getElementById('map-search-submit').click();
    return true;
  })()`);
  await sleep(1400);
  results.f17LocalSearch = await browser.evaluate(`(() => ({
    pill: !document.getElementById('map-search-pill').hidden,
    pillText: document.getElementById('map-search-pill-text').textContent,
    collection: document.querySelector('[data-map-collection].active')?.dataset.mapCollection || '',
    hidden: document.querySelectorAll('.search-zone-glyph.is-hidden-head').length,
    hiddenDimmed: document.querySelectorAll('.search-zone-glyph.is-hidden-head.is-dimmed').length,
    nominatimCalls: window.__nominatimCalls || 0,
    barHidden: document.getElementById('map-search-bar').hidden
  }))()`);
  expect(results.f17LocalSearch.pill && /HiddenHeads/.test(results.f17LocalSearch.pillText),
    'a local hidden-head result should land with a place · collection pill, got ' + JSON.stringify(results.f17LocalSearch));
  expect(results.f17LocalSearch.collection === 'hidden_head',
    'searching a hidden head while Jernhoder is active must switch the collection, got ' + results.f17LocalSearch.collection);
  expect(results.f17LocalSearch.hidden === previewCount && results.f17LocalSearch.hiddenDimmed === 0,
    'the found head collection must stay fully visible (not dimmed), got ' + JSON.stringify(results.f17LocalSearch));
  expect(results.f17LocalSearch.nominatimCalls === 0 && results.f17LocalSearch.barHidden,
    'local search must not call Nominatim and should close the bar, got ' + JSON.stringify(results.f17LocalSearch));

  // 13d. Ciudad sin cabezas (Nominatim mock offline-determinista): Stavanger.
  await browser.evaluate(`document.querySelector('[data-map-collection="jernhode"]').click(), true`);
  await sleep(350);
  await browser.evaluate(`document.getElementById('map-search-toggle').click(), true`);
  await sleep(300);
  await browser.evaluate(`(() => {
    const input = document.getElementById('map-search-input');
    input.value = 'Stavanger';
    document.getElementById('map-search-submit').click();
    return true;
  })()`);
  const noticeReady = await browser.waitFor(`(() => {
    const n = document.getElementById('map-search-notice');
    return n && !n.hidden;
  })()`, 10000);
  await sleep(500);
  results.f17Global = await browser.evaluate(`(() => {
    const map = window.__testMap;
    const c = map.getCenter();
    return {
      notice: !document.getElementById('map-search-notice').hidden,
      title: document.getElementById('map-search-notice-title').textContent,
      body: document.getElementById('map-search-notice-body').textContent,
      collection: document.querySelector('[data-map-collection].active')?.dataset.mapCollection || '',
      center: { lat: c.lat, lng: c.lng },
      zoom: map.getZoom(),
      nominatimCalls: window.__nominatimCalls || 0
    };
  })()`);
  expect(noticeReady && results.f17Global.notice && /Stavanger/i.test(results.f17Global.title)
    && /HiddenHeads/.test(results.f17Global.title),
    'a city without heads must show the place · HiddenHeads notice, got ' + JSON.stringify(results.f17Global));
  expect(/Ingen hoder registrert her ennå/i.test(results.f17Global.body),
    'the notice should say no heads are registered there yet, got "' + results.f17Global.body + '"');
  expect(results.f17Global.collection === 'hidden_head',
    'searching an empty city while Jernhoder is active must switch to HiddenHeads, got ' + results.f17Global.collection);
  expect(Math.abs(results.f17Global.center.lat - 58.97) < 0.3 && Math.abs(results.f17Global.center.lng - 5.73) < 0.4
    && results.f17Global.zoom >= 8 && results.f17Global.zoom <= 13,
    'the map should fly to the searched city (zoom ~11-12), got ' + JSON.stringify(results.f17Global));
  expect(results.f17Global.nominatimCalls === 1,
    'only the global submit may call Nominatim once, got ' + results.f17Global.nominatimCalls);
  await browser.evaluate(`document.getElementById('map-search-nearest').click(), true`);
  const f17NearestReady = await browser.waitFor(`document.getElementById('map-search-notice').hidden`, 6000);
  await sleep(1200);
  results.f17Nearest = await browser.evaluate(`(() => {
    const map = window.__testMap;
    const c = map.getCenter();
    return {
      noticeHidden: document.getElementById('map-search-notice').hidden,
      collection: document.querySelector('[data-map-collection].active')?.dataset.mapCollection || '',
      center: { lat: c.lat, lng: c.lng },
      glyphs: document.querySelectorAll('.search-zone-glyph').length
    };
  })()`);
  expect(f17NearestReady && results.f17Nearest.noticeHidden, 'the nearest-heads action should close the notice');
  expect(results.f17Nearest.collection === 'Alle' && results.f17Nearest.glyphs > 0
    && results.f17Nearest.center.lat > 58.2 && results.f17Nearest.center.lat < 58.7,
    '«Vis nærmeste hoder» should return to the heads area with all collections, got ' + JSON.stringify(results.f17Nearest));
  await browser.evaluate(`document.getElementById('map-search-pill-close')?.click(); true`);

  // 14. F18 · «Let her» ancla la tarjeta a SU cabeza: otra cabeza ya encontrada
  // cerca del GPS no puede pisar el aviso, y la tarjeta no se solapa con los
  // controles GPS en 390×844.
  const f18Found = data.points.find(point => point.name === 'Hidragaten');
  const f18Far = data.points.find(point => point.name === 'Hommefjellet');
  expect(Boolean(f18Found && f18Far), 'F18 needs Hidragaten and Hommefjellet in the catalogue');
  // Sembrar el hallazgo ANTES de que arranque la app, con un init script: así el
  // autoguardado de la página actual no puede pisar el estado de prueba.
  const f18Seed = `(() => {
    try {
      const foundId = ${JSON.stringify(String(f18Found.id))};
      localStorage.removeItem('jernhoder_app_v3');
      // Clave real de progreso por capítulo: hiddenheads_progress_v1.<chapter>.
      localStorage.setItem('hiddenheads_progress_v1.flekkefjord', JSON.stringify({
        chapter: 'flekkefjord',
        parentBrand: 'hiddenheads',
        total: 107,
        foundCount: 1,
        foundHeadIds: [foundId],
        updatedAt: new Date().toISOString()
      }));
    } catch (error) { /* almacenamiento opcional */ }
  })();`;
  const initScript = await browser.send('Page.addScriptToEvaluateOnNewDocument', { source: f18Seed });
  await browser.send('Emulation.setGeolocationOverride', {
    latitude: metersNorth(f18Found, 3).lat,
    longitude: metersNorth(f18Found, 3).lng,
    accuracy: 4
  });
  await browser.goto(`${base}${appPath}?field=0`);
  if (initScript && initScript.identifier) {
    await browser.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: initScript.identifier });
  }
  await browser.evaluate(`window.__permState = 'granted'; window.__geoReal = true; true`);
  expect(await patchLeaflet(), 'F18 page should expose Leaflet before mounting the map');
  expect(await openMapScreen(), 'F18 map screen should mount Leaflet');
  await browser.waitFor(`document.querySelectorAll('.search-zone-glyph').length > 0`, 12000);
  await sleep(1300);
  await browser.evaluate(`(window.__gpsCbs || []).forEach(cb => cb({ coords: { latitude: ${metersNorth(f18Found, 3).lat}, longitude: ${metersNorth(f18Found, 3).lng}, accuracy: 4 }, timestamp: Date.now() }))`);
  await sleep(900);
  const f18PopupOpened = await browser.evaluate(`(() => {
    const map = window.__testMap;
    let opened = false;
    let markers = 0;
    map.eachLayer(layer => {
      if (typeof layer.getLatLng === 'function') markers += 1;
      if (opened || typeof layer.getLatLng !== 'function') return;
      const ll = layer.getLatLng();
      if (Math.abs(ll.lat - ${Number(f18Far.latitude)}) < 1e-5 && Math.abs(ll.lng - ${Number(f18Far.longitude)}) < 1e-5) {
        if (typeof layer.openPopup === 'function') layer.openPopup();
        else layer.fire('click');
        opened = true;
      }
    });
    return JSON.stringify({ opened, markers, glyphs: document.querySelectorAll('.search-zone-glyph').length });
  })()`);
  results.f18Popup = JSON.parse(f18PopupOpened);
  const f18PopupReady = await browser.waitFor(`(() => {
    const popup = document.querySelector('.leaflet-popup-content [data-head-id]');
    return Boolean(popup) && popup.getAttribute('data-head-id') === ${JSON.stringify(String(f18Far.id))};
  })()`, 8000);
  expect(f18PopupReady,
    'F18 should open the far unfound Hommefjellet popup, got ' + JSON.stringify(results.f18Popup));
  await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-hike-head]')?.click(), true`);
  const f18BarReady = await browser.waitFor(`(() => {
    const banner = document.getElementById('map-near-banner');
    const text = document.getElementById('map-near-text')?.textContent || '';
    return Boolean(banner && !banner.hidden) && text.indexOf(${JSON.stringify(f18Far.name)}) !== -1;
  })()`, 12000);
  await sleep(600);
  results.f18Target = await browser.evaluate(`(() => {
    const banner = document.getElementById('map-near-banner');
    const text = (document.getElementById('map-near-text')?.textContent || '').replace(/\\s+/g, ' ').trim();
    const cta = document.getElementById('map-near-open');
    const bannerRect = banner.getBoundingClientRect();
    const gps = document.querySelector('.map-gps-controls');
    const gpsRect = gps.getBoundingClientRect();
    const gpsStyle = gps ? getComputedStyle(gps) : null;
    const overlap = gpsStyle && gpsStyle.display !== 'none'
      ? Math.max(0, Math.min(bannerRect.right, gpsRect.right) - Math.max(bannerRect.left, gpsRect.left))
        * Math.max(0, Math.min(bannerRect.bottom, gpsRect.bottom) - Math.max(bannerRect.top, gpsRect.top))
      : 0;
    return {
      text,
      state: banner.dataset.state,
      headId: banner.dataset.headId || '',
      ctaDisabled: Boolean(cta && cta.disabled),
      gpsDisplay: gpsStyle ? gpsStyle.display : '',
      overlapArea: Math.round(overlap),
      searchMode: !!document.querySelector('.map-screen.is-search-mode')
    };
  })()`);
  expect(f18BarReady && results.f18Target.state === 'near'
    && results.f18Target.headId === String(f18Far.id),
    'the bottom card must belong to the «Let her» target (Hommefjellet), got ' + JSON.stringify(results.f18Target));
  expect(results.f18Target.text.indexOf('Hommefjellet') !== -1
    && results.f18Target.text.indexOf('Hidragaten') === -1
    && !/allerede i samlingen/i.test(results.f18Target.text),
    'another found head must never overwrite the target card, got "' + results.f18Target.text + '"');
  expect(results.f18Target.ctaDisabled === true,
    'check-in must stay locked while the target is > 5 m away, got ' + JSON.stringify(results.f18Target));
  expect(results.f18Target.gpsDisplay === 'none' || results.f18Target.overlapArea === 0,
    'the target card must not overlap the GPS controls at 390×844, got ' + JSON.stringify(results.f18Target));
  // La posición GPS junto a Hidragaten (encontrada) no debe pisar el objetivo.
  await browser.evaluate(`(window.__gpsCbs || []).forEach(cb => cb({ coords: { latitude: ${metersNorth(f18Found, 2).lat}, longitude: ${metersNorth(f18Found, 2).lng}, accuracy: 4 }, timestamp: Date.now() }))`);
  await sleep(900);
  results.f18StillTarget = await browser.evaluate(`(() => ({
    text: (document.getElementById('map-near-text')?.textContent || '').replace(/\\s+/g, ' ').trim(),
    headId: document.getElementById('map-near-banner')?.dataset.headId || '',
    state: document.getElementById('map-near-banner')?.dataset.state || '',
    hidden: document.getElementById('map-near-banner')?.hidden
  }))()`);
  expect(results.f18StillTarget.hidden !== true
    && results.f18StillTarget.headId === String(f18Far.id)
    && results.f18StillTarget.text.indexOf('Hidragaten') === -1,
    'a GPS fix over a different found head must not replace the target card, got ' + JSON.stringify(results.f18StillTarget));
  // × limpia el objetivo activo.
  await browser.evaluate(`document.getElementById('map-near-close').click(), true`);
  await sleep(450);
  results.f18Closed = await browser.evaluate(`(() => ({
    hidden: document.getElementById('map-near-banner').hidden,
    searchMode: !!document.querySelector('.map-screen.is-search-mode')
  }))()`);
  expect(results.f18Closed.hidden === true && results.f18Closed.searchMode === false,
    'closing the target card must clear the active «Let her» target, got ' + JSON.stringify(results.f18Closed));
  // Caso legítimo: «Let her» sobre una cabeza YA encontrada (su ficha ahora
  // también ofrece Let her) muestra SU aviso de «Allerede i samlingen».
  const f18FoundPopupOpen = await browser.evaluate(`(() => {
    const map = window.__testMap;
    let opened = false;
    map.eachLayer(layer => {
      if (opened || typeof layer.getLatLng !== 'function') return;
      const ll = layer.getLatLng();
      if (Math.abs(ll.lat - ${Number(f18Found.latitude)}) < 1e-5 && Math.abs(ll.lng - ${Number(f18Found.longitude)}) < 1e-5) {
        if (typeof layer.openPopup === 'function') layer.openPopup();
        else layer.fire('click');
        opened = true;
      }
    });
    return opened;
  })()`);
  const f18FoundPopupReady = await browser.waitFor(`(() => {
    const popup = document.querySelector('.leaflet-popup-content [data-head-id]');
    return Boolean(popup) && popup.getAttribute('data-head-id') === ${JSON.stringify(String(f18Found.id))}
      && Boolean(document.querySelector('.leaflet-popup-content [data-share-head]'))
      && Boolean(document.querySelector('.leaflet-popup-content [data-hike-head]'));
  })()`, 8000);
  results.f18FoundPopup = await browser.evaluate(`(() => ({
    share: (document.querySelector('.leaflet-popup-content [data-share-head]')?.textContent || '').trim(),
    hike: (document.querySelector('.leaflet-popup-content [data-hike-head]')?.textContent || '').trim()
  }))()`);
  expect(f18FoundPopupOpen && f18FoundPopupReady
    && results.f18FoundPopup.share === 'Del oppdagelsen'
    && results.f18FoundPopup.hike === 'Let her',
    'a found ficha should offer «Del oppdagelsen» and «Let her», got ' + JSON.stringify(results.f18FoundPopup));
  await browser.evaluate(`document.querySelector('.leaflet-popup-content [data-hike-head]').click(), true`);
  const f18FoundReady = await browser.waitFor(`(() => {
    const banner = document.getElementById('map-near-banner');
    const text = document.getElementById('map-near-text')?.textContent || '';
    return Boolean(banner && !banner.hidden) && banner.dataset.state === 'found'
      && banner.dataset.headId === ${JSON.stringify(String(f18Found.id))}
      && text.indexOf(${JSON.stringify(f18Found.name)}) !== -1;
  })()`, 8000);
  results.f18FoundTarget = await browser.evaluate(`(() => ({
    text: (document.getElementById('map-near-text')?.textContent || '').replace(/\\s+/g, ' ').trim(),
    headId: document.getElementById('map-near-banner')?.dataset.headId || '',
    cta: (document.getElementById('map-near-open')?.textContent || '').trim()
  }))()`);
  expect(f18FoundReady && results.f18FoundTarget.headId === String(f18Found.id)
    && /allerede i samlingen/i.test(results.f18FoundTarget.text)
    && results.f18FoundTarget.text.indexOf('Hommefjellet') === -1,
    'a found target must show its own «Allerede i samlingen» notice, got ' + JSON.stringify(results.f18FoundTarget));
  await browser.evaluate(`document.getElementById('map-near-close').click(), true`);
  await sleep(350);
  // Limpiar cualquier popup huérfano de la simulación para no ensuciar el resto
  // de la suite (los marcadores se redibujan al cambiar de objetivo).
  await browser.evaluate(`(() => {
    try { window.__testMap?.closePopup(); } catch (error) { /* sin popup */ }
    document.querySelectorAll('.leaflet-popup').forEach(element => element.remove());
    return true;
  })()`);

  // 12b. F15 · La cámara se mueve de verdad al filtrar y buscar (getBounds/getCenter).
  await browser.evaluate(`(() => {
    ['[data-map-collection="Alle"]', '[data-map-zone="Alle"]', '[data-status="Alle"]', '[data-access="Alle"]']
      .forEach(sel => document.querySelector(sel)?.click());
    return true;
  })()`);
  const sentrum = data.points.find(point => point.zone === 'Sentrum' && Number.isFinite(Number(point.latitude)));
  const gylandPoints = data.points
    .filter(point => point.zone === 'Gyland' && Number.isFinite(Number(point.latitude)) && Number.isFinite(Number(point.longitude)))
    .map(point => ({ lat: Number(point.latitude), lng: Number(point.longitude) }));
  await browser.evaluate(`window.__testMap.setView([${Number(sentrum.latitude)}, ${Number(sentrum.longitude)}], 13, { animate: false }); true`);
  await browser.evaluate(`document.querySelector('[data-map-zone="Gyland"]').click(), true`);
  const filterCameraReady = await browser.waitFor(`(() => {
    const map = window.__testMap; if (!map) return false;
    const b = map.getBounds();
    return ${JSON.stringify(gylandPoints)}.every(p => b.contains([p.lat, p.lng]));
  })()`, 8000);
  results.filterCamera = await browser.evaluate(`(() => {
    const map = window.__testMap; const b = map.getBounds(); const c = map.getCenter();
    const pts = ${JSON.stringify(gylandPoints)};
    return { inside: pts.filter(p => b.contains([p.lat, p.lng])).length, total: pts.length, lat: c.lat, lng: c.lng, zoom: map.getZoom() };
  })()`);
  expect(filterCameraReady && results.filterCamera.inside > 0,
    'the Gyland filter should actually move the camera, got ' + JSON.stringify(results.filterCamera));
  expect(Math.abs(results.filterCamera.lat - Number(sentrum.latitude)) > 0.01
    || Math.abs(results.filterCamera.lng - Number(sentrum.longitude)) > 0.01,
    'the camera should leave Sentrum after filtering Gyland, got ' + JSON.stringify(results.filterCamera));

  // Buscar en Utforsk y saltar al mapa: encuadra las coincidencias.
  await browser.evaluate(`document.getElementById('map-focus-clear')?.click(), true`);
  await browser.evaluate(`document.querySelector('[data-jump="utforsk"]').click(), true`);
  await sleep(500);
  await browser.evaluate(`(() => {
    const input = document.getElementById('search-input');
    input.value = ${JSON.stringify(SEARCH_TERM)};
    input.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`);
  await waitHeadCount(SEARCH_COUNT);
  await browser.evaluate(`document.getElementById('search-map-btn').click(), true`);
  const searchCameraReady = await browser.waitFor(`(() => {
    if (!window.__testMap || !document.querySelector('.map-screen')) return false;
    if (document.querySelectorAll('.search-zone-glyph.is-highlighted').length === 0) return false;
    const b = window.__testMap.getBounds();
    return ${JSON.stringify(gylandPoints)}.every(p => b.contains([p.lat, p.lng]));
  })()`, 12000);
  results.searchCamera = await browser.evaluate(`(() => {
    const map = window.__testMap; const b = map.getBounds(); const pts = ${JSON.stringify(gylandPoints)};
    return { inside: pts.filter(p => b.contains([p.lat, p.lng])).length, total: pts.length, highlighted: document.querySelectorAll('.search-zone-glyph.is-highlighted').length };
  })()`);
  expect(searchCameraReady && results.searchCamera.inside > 0 && results.searchCamera.highlighted > 0,
    'Utforsk search + jump to map should frame the matching heads, got ' + JSON.stringify(results.searchCamera));

  await browser.evaluate(`document.querySelector('[data-jump="utforsk"]').click(), true`);
  await sleep(500);
  const cardHeadId = await browser.evaluate(`(document.querySelector('#head-grid [data-head]')?.dataset.head) || ''`);
  const cardTarget = headById.get(String(cardHeadId));
  expect(Boolean(cardTarget), 'Utforsk should render a head card to tap, got ' + cardHeadId);
  await browser.evaluate(`document.querySelector('#head-grid [data-head]').click(), true`);
  const cardCameraReady = await browser.waitFor(`(() => {
    if (!window.__testMap || !document.querySelector('.head-popup-card')) return false;
    const map = window.__testMap; const c = map.getCenter();
    return map.getZoom() >= 15
      && Math.abs(c.lat - ${cardTarget.lat}) < ${HEAD_TOLERANCE}
      && Math.abs(c.lng - ${cardTarget.lng}) < ${HEAD_TOLERANCE};
  })()`, 12000);
  results.cardTap = await browser.evaluate(`(() => {
    const map = window.__testMap; const c = map.getCenter();
    let open = null;
    Object.values(map._layers).forEach(layer => { if (layer && typeof layer.isPopupOpen === 'function' && layer.isPopupOpen()) open = layer; });
    return { zoom: map.getZoom(), lat: c.lat, lng: c.lng, open: !!open };
  })()`);
  expect(cardCameraReady && results.cardTap.open,
    'tapping a Utforsk card should open its map popup, got ' + JSON.stringify(results.cardTap));
  expect(Math.abs(results.cardTap.lat - cardTarget.lat) < HEAD_TOLERANCE
    && Math.abs(results.cardTap.lng - cardTarget.lng) < HEAD_TOLERANCE && results.cardTap.zoom >= 15,
    'tapping a card should center the map on its real coordinates, got ' + JSON.stringify(results.cardTap) + ' vs ' + cardTarget.lat + ',' + cardTarget.lng);
  await browser.evaluate(`document.querySelector('[data-jump="kart"]').click(), true`);

  photoVariantHeadId = null;
  await browser.send('Browser.resetPermissions');
  await browser.send('Emulation.clearGeolocationOverride');

  // 13. Planner map draws them and mirrors the found colour from localStorage.
  // Vuelve al viewport de escritorio del harness para el planificador y el estudio.
  await browser.send('Emulation.clearDeviceMetricsOverride');
  await browser.goto(`${base}/web.html`);
  const webReady = await browser.waitFor(`document.querySelectorAll('.leaflet-interactive').length >= 103`, 12000);
  results.webMarkers = await countMarkers();
  results.webFound = await browser.evaluate(`Array.from(document.querySelectorAll('.leaflet-interactive'))
    .filter(p => (p.getAttribute('fill') || '').toLowerCase() === '#243d31').length`);
  results.webLabel = await countLabel();
  expect(webReady, 'web map should draw the verified heads, got ' + results.webMarkers);
  expect(/103\s*\/\s*107/.test(results.webLabel), 'web map should show 103 / 107, got ' + results.webLabel);
  expect(results.webFound >= 1, 'web map should paint the found head green, got ' + results.webFound);

  // 14. Panel admin.html: desde F2 ya no hay demomodo (Supabase fuera). Con un
  // servidor estático sin /api, el panel muestra el login PHP y no dibuja
  // cabezas propias en el mapa (esas salen de /api/admin/heads con sesión).
  await browser.goto(`${base}/admin.html`);
  await browser.waitFor(`!!document.getElementById('login-form')`, 12000);
  results.adminLoginVisible = await browser.evaluate(`!document.getElementById('auth-screen').hidden && !!document.getElementById('login-form')`);
  results.adminMarkers = 0;
  expect(results.adminLoginVisible, 'admin.html should show the PHP login screen');

  const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
  results.exceptions = exceptions.length;
  expect(exceptions.length === 0, 'page threw ' + exceptions.length + ' exception(s)');
} finally {
  if (browser) browser.close();
  server.close();
}

process.exit(checks.finish(results) ? 0 : 1);
