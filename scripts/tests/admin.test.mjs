// F19 · Panel admin.html (KPIs, 14 días, gestión de usuarios) y PWA
// (roles, puerta de piloto con login de cuenta y telemetría App vs HTML).
// Requiere el entorno local (npm run test:api / local-env.ps1). Si la API no
// está disponible, la suite se salta sin fallar para no atar test:app al backend.
// Uso: node admin.test.mjs <target-url> [port-offset]
import { createChecks, openBrowser, sleep } from './lib/cdp.mjs';

const BASE = process.env.API_BASE || 'http://127.0.0.1:8081';
const target = process.argv[2] || '';
// run-app-tests lanza cada suite contra src/app.html y app.html; esta suite usa
// el servidor local real, así que se ejecuta una sola vez (primer target).
if (/\/app\.html$/.test(target) && target.indexOf('/src/') === -1) {
  console.log('admin.test.mjs: segunda pasada omitida (usa el servidor local real).');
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
  return {
    status: res.status,
    json,
    cookie: (setCookie.match(/jernhoder_session=[^;]+/) || [''])[0]
  };
}

let apiUp = false;
try {
  const health = await api('GET', '/api/health');
  apiUp = health.status === 200 && health.json?.ok === true;
} catch {}
if (!apiUp) {
  console.log('admin.test.mjs: API local no disponible; suite omitida.');
  process.exit(0);
}

const checks = createChecks();
const results = {};
const runId = Date.now();

const adminLogin = await api('POST', '/api/auth/login', { email: 'admin@jernhoder.local', password: 'jernhoder-admin' });
const adminCookie = adminLogin.cookie;

const browser = await openBrowser({ url: BASE + '/admin.html', port: 9960, readySelector: '#login-form' });
try {
  await browser.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await browser.reload();
  await browser.waitFor(`!!document.getElementById('login-form')`, 12000);

  async function loginAs(email, password) {
    await browser.evaluate(`(() => {
      document.getElementById('email').value = ${JSON.stringify(email)};
      document.getElementById('password').value = ${JSON.stringify(password)};
      document.getElementById('login-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      return true;
    })()`);
    await browser.waitFor(`!document.getElementById('studio').hidden`, 12000);
    await sleep(650);
  }
  async function logoutUi() {
    await browser.evaluate(`document.getElementById('logout-btn').click(), true`);
    await browser.waitFor(`!document.getElementById('auth-screen').hidden`, 8000);
  }
  async function visibility() {
    return browser.evaluate(`(() => {
      const vis = id => { const el = document.getElementById(id); return Boolean(el) && getComputedStyle(el).display !== 'none'; };
      return {
        role: document.body.getAttribute('data-role') || '',
        users: vis('open-users'), stats: vis('open-stats'), modules: vis('open-modules'),
        editor: vis('editor'), helperPanel: vis('helper-panel'), proposals: vis('open-proposals'),
        headForm: !!document.getElementById('head-form'),
        headRows: document.querySelectorAll('#head-list [data-id]').length
      };
    })()`);
  }

  // --- superadmin: accesos, usuarios, KPIs ---
  await loginAs('admin@jernhoder.local', 'jernhoder-admin');
  results.superadmin = await visibility();
  checks.expect(results.superadmin.role === 'superadmin' && results.superadmin.users && results.superadmin.stats && results.superadmin.modules,
    'superadmin debe ver Brukere, Statistikk y Moduler, got ' + JSON.stringify(results.superadmin));
  checks.expect(results.superadmin.headForm && results.superadmin.headRows > 0,
    'superadmin debe tener el editor y el catálogo, got ' + JSON.stringify(results.superadmin));

  await browser.evaluate(`document.getElementById('open-users').click(), true`);
  await browser.waitFor(`document.getElementById('users-dialog').open && document.querySelectorAll('#users-body tr[data-user-row]').length > 0`, 12000);
  await sleep(350);
  results.users = await browser.evaluate(`(() => ({
    counts: Array.from(document.querySelectorAll('#users-role-counts [data-role-count]')).map(el => el.getAttribute('data-role-count')),
    rows: document.querySelectorAll('#users-body tr[data-user-row]').length,
    adminRow: !!document.querySelector('#users-body tr[data-user-email="admin@jernhoder.local"]'),
    roleOptions: Array.from(document.querySelector('#users-body select[data-user-role]')?.options || []).map(o => o.value),
    cols: Array.from(document.querySelectorAll('#users-table thead th')).map(th => th.textContent.trim())
  }))()`);
  checks.expect(['superadmin', 'artist', 'helper', 'pilot', 'user'].every(role => results.users.counts.includes(role)),
    'las tarjetas de conteo deben cubrir los 5 roles, got ' + JSON.stringify(results.users.counts));
  checks.expect(results.users.rows >= 5 && results.users.adminRow && results.users.roleOptions.join(',') === 'superadmin,artist,helper,pilot,user',
    'la tabla de usuarios debe listar cuentas con selector inline de 5 roles, got ' + JSON.stringify(results.users));

  const uiEmail = `f19-ui-${runId}@example.com`;
  await browser.evaluate(`document.getElementById('users-create-open').click(), true`);
  await sleep(250);
  await browser.evaluate(`(() => {
    document.getElementById('user-create-name').value = 'F19 UI';
    document.getElementById('user-create-email').value = ${JSON.stringify(uiEmail)};
    document.getElementById('user-create-password').value = 'f19-ui-pass-123';
    document.getElementById('user-create-role').value = 'pilot';
    document.getElementById('user-create-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    return true;
  })()`);
  await browser.waitFor(`!!document.querySelector('#users-body tr[data-user-email="${uiEmail}"]')`, 10000);
  results.created = await browser.evaluate(`(() => {
    const row = document.querySelector('#users-body tr[data-user-email="${uiEmail}"]');
    return { role: row.querySelector('select[data-user-role]').value, mode: row.children[3].textContent.trim() };
  })()`);
  checks.expect(results.created.role === 'pilot', 'el modal de alta debe crear con el rol elegido, got ' + JSON.stringify(results.created));
  await browser.evaluate(`(() => {
    const row = document.querySelector('#users-body tr[data-user-email="${uiEmail}"]');
    const sel = row.querySelector('select[data-user-role]');
    sel.value = 'helper';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  })()`);
  await browser.waitFor(`(() => { const row = document.querySelector('#users-body tr[data-user-email="${uiEmail}"]'); return row && row.querySelector('select[data-user-role]').value === 'helper'; })()`, 8000);
  results.roleChanged = true;
  await browser.evaluate(`(() => {
    const row = document.querySelector('#users-body tr[data-user-email="${uiEmail}"]');
    row.querySelector('[data-user-delete]').click();
    return true;
  })()`);
  const confirmReady = await browser.waitFor(`document.getElementById('user-delete-dialog').open`, 4000);
  results.deleteConfirm = await browser.evaluate(`(document.getElementById('user-delete-text')?.textContent || '').trim()`);
  await browser.evaluate(`document.getElementById('user-delete-confirm').click(), true`);
  await browser.waitFor(`!document.querySelector('#users-body tr[data-user-email="${uiEmail}"]')`, 10000);
  results.deleted = true;
  checks.expect(confirmReady && /slettet permanent/i.test(results.deleteConfirm) && results.deleted,
    'borrar usuario exige confirmación explícita y desaparece de la tabla, got ' + results.deleteConfirm);
  await browser.evaluate(`document.getElementById('users-close').click(), true`);
  await sleep(250);

  await browser.evaluate(`document.getElementById('open-stats').click(), true`);
  await browser.waitFor(`document.querySelectorAll('#stats-kpis .kpi-card').length === 7 && document.querySelectorAll('#stats-daily-body tr').length === 14`, 12000);
  await sleep(350);
  results.stats = await browser.evaluate(`(() => {
    const val = id => (document.querySelector('#' + id + ' .kpi-value')?.textContent || '').trim();
    const sub = id => (document.querySelector('#' + id + ' .kpi-sub')?.textContent || '').trim();
    const rows = Array.from(document.querySelectorAll('#stats-daily-body tr'));
    return {
      kpiIds: Array.from(document.querySelectorAll('#stats-kpis .kpi-card')).map(el => el.id),
      users: val('stat-users-total'), usersSub: sub('stat-users-total'),
      installations: val('stat-installations'),
      appVsHtml: val('stat-app-vs-html'), appVsHtmlSub: sub('stat-app-vs-html'),
      installedHtml: val('stat-installed-html'), installedHtmlSub: sub('stat-installed-html'),
      onlineNow: val('stat-online-now'), onlineSub: sub('stat-online-now'),
      usage: val('stat-usage'), usageSub: sub('stat-usage'),
      days: val('stat-days'), daysSub: sub('stat-days'),
      dailyRows: rows.length,
      dailyHeaders: Array.from(document.querySelectorAll('#stats-daily thead th')).map(th => th.textContent.trim()),
      dailyLast: rows[rows.length - 1]?.innerText.replace(/\\s+/g, ' ').trim() || ''
    };
  })()`);
  const expectedKpis = ['stat-users-total', 'stat-installations', 'stat-app-vs-html', 'stat-installed-html', 'stat-online-now', 'stat-usage', 'stat-days'];
  checks.expect(expectedKpis.every(id => results.stats.kpiIds.includes(id)),
    'las 7 tarjetas KPI deben estar presentes, got ' + JSON.stringify(results.stats.kpiIds));
  checks.expect(/superadmin: \d+/.test(results.stats.usersSub) && /user: \d+/.test(results.stats.usersSub)
    && /pico de hoy: \d+/.test(results.stats.onlineSub) && /min\/sesión/.test(results.stats.usageSub)
    && /días\/usuario/.test(results.stats.daysSub),
    'los KPIs deben mostrar desglose por rol, pico diario, media por sesión y días/usuario, got ' + JSON.stringify({ usersSub: results.stats.usersSub, onlineSub: results.stats.onlineSub, usageSub: results.stats.usageSub, daysSub: results.stats.daysSub }));
  checks.expect(/% de las instaladas/.test(results.stats.installedHtmlSub),
    'la KPI «Tienen app pero usan HTML» debe mostrar porcentaje, got ' + results.stats.installedHtmlSub);
  checks.expect(results.stats.dailyRows === 14 && results.stats.dailyHeaders.join('|').includes('Pico'),
    'la tabla diaria debe tener 14 filas y columna Pico, got ' + JSON.stringify({ rows: results.stats.dailyRows, headers: results.stats.dailyHeaders }));
  await browser.evaluate(`document.getElementById('stats-close').click(), true`);
  await sleep(200);

  // --- artist: catálogo directo, sin usuarios/estadísticas/ajustes ---
  await logoutUi();
  await loginAs('artist@jernhoder.local', 'jernhoder-artist');
  results.artist = await visibility();
  checks.expect(results.artist.role === 'artist' && !results.artist.users && !results.artist.stats && !results.artist.modules
    && results.artist.headForm && results.artist.headRows > 0,
    'artist no debe ver usuarios/estadísticas/ajustes, sí el catálogo, got ' + JSON.stringify(results.artist));
  await logoutUi();

  // --- helper: Modo Campo (propuestas), sin editor ni admin ---
  await loginAs('helper@jernhoder.local', 'jernhoder-helper');
  results.helper = await visibility();
  checks.expect(results.helper.role === 'helper' && results.helper.helperPanel && !results.helper.editor
    && !results.helper.users && !results.helper.stats && !results.helper.modules && results.helper.proposals,
    'helper debe ver el panel de campo y propuestas, sin editor ni admin, got ' + JSON.stringify(results.helper));
  await logoutUi();

  // --- PWA: pilot_gate + login con cuenta pilot + enlaces por rol ---
  await api('PUT', '/api/admin/settings', { pilot_gate_enabled: true }, adminCookie);
  await browser.goto(BASE + '/app.html');
  await browser.waitFor(`!!document.getElementById('pilot-code')`, 15000);
  await sleep(600);
  results.pilotLock = await browser.evaluate(`({
    lock: !!document.querySelector('.pilot-lock'),
    accountForm: !!document.getElementById('pilot-login-form'),
    email: !!document.getElementById('pilot-login-email'),
    password: !!document.getElementById('pilot-login-password')
  })`);
  checks.expect(results.pilotLock.lock && results.pilotLock.accountForm && results.pilotLock.email && results.pilotLock.password,
    'la puerta de piloto debe ofrecer login con cuenta, got ' + JSON.stringify(results.pilotLock));
  await browser.evaluate(`(() => {
    document.getElementById('pilot-login-email').value = 'pilot@jernhoder.local';
    document.getElementById('pilot-login-password').value = 'jernhoder-pilot';
    document.getElementById('pilot-login-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    return true;
  })()`);
  const pilotUnlocked = await browser.waitFor(`!document.querySelector('.pilot-lock') && !!document.getElementById('app-viewport') && document.getElementById('app-viewport').innerText.length > 20`, 15000);
  await sleep(700);
  results.pilotUnlock = await browser.evaluate(`(() => ({
    locked: !!document.querySelector('.pilot-lock'),
    device: localStorage.getItem('jernhoder_device_id') || '',
    telemetry: !!window.__jernhoderTelemetry,
    standalone: window.__jernhoderTelemetry ? window.__jernhoderTelemetry.standalone() : null
  }))()`);
  checks.expect(pilotUnlocked && !results.pilotUnlock.locked && results.pilotUnlock.telemetry,
    'un pilot autenticado debe abrir la app sin código y con telemetría, got ' + JSON.stringify(results.pilotUnlock));
  const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  checks.expect(uuidRe.test(results.pilotUnlock.device),
    'debe persistir un device_id UUID v4, got ' + results.pilotUnlock.device);

  async function profileLinksAfterLogin(email, password) {
    const login = await browser.evaluate(`(async () => {
      const r = await fetch('/api/auth/login', { method: 'POST', credentials: 'same-origin', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: ${JSON.stringify(email)}, password: ${JSON.stringify(password)} }) });
      const j = await r.json().catch(() => null);
      return { status: r.status, role: j && j.role, pilotUnlocked: j && j.pilot_unlocked };
    })()`);
    await browser.evaluate(`location.reload(); true`);
    await sleep(2600);
    // F20: la cuenta y los accesos viven en Mer → Min profil.
    await browser.evaluate(`document.querySelector('.tab-item[data-route="mer"]')?.click(); true`);
    await sleep(550);
    await browser.evaluate(`document.getElementById('mer-profile')?.click(); true`);
    await sleep(700);
    const links = await browser.evaluate(`(() => ({
      locked: !!document.querySelector('.pilot-lock'),
      route: document.getElementById('current-screen-label')?.textContent || '',
      role: document.getElementById('account-role')?.getAttribute('data-role') || document.getElementById('account-role')?.textContent?.trim() || '',
      field: !!document.getElementById('account-field-mode'),
      admin: !!document.getElementById('account-admin'),
      fieldHref: document.getElementById('account-field-mode')?.getAttribute('href') || '',
      adminHref: document.getElementById('account-admin')?.getAttribute('href') || '',
      links: Array.from(document.querySelectorAll('#account-role-access a')).map(a => a.getAttribute('data-access'))
    }))()`);
    return Object.assign({ login }, links);
  }

  // Con la puerta cerrada: user queda bloqueado; helper/pilot/superadmin entran.
  const userLocked = await profileLinksAfterLogin('user@jernhoder.local', 'jernhoder-user');
  results.userLocked = userLocked;
  checks.expect(userLocked.login.pilotUnlocked === false && userLocked.locked,
    'user con pilot_gate cerrado debe quedar bloqueado en la PWA, got ' + JSON.stringify(userLocked));

  const helperLinks = await profileLinksAfterLogin('helper@jernhoder.local', 'jernhoder-helper');
  results.helperLinks = helperLinks;
  checks.expect(!helperLinks.locked && helperLinks.role === 'helper' && helperLinks.field && !helperLinks.admin
    && helperLinks.fieldHref === './admin.html?field=1',
    'helper debe ver solo Modo Campo en la PWA, got ' + JSON.stringify(helperLinks));
  await api('PUT', '/api/admin/settings', { pilot_gate_enabled: false }, adminCookie);
  const superLinks = await profileLinksAfterLogin('admin@jernhoder.local', 'jernhoder-admin');
  results.superLinks = superLinks;
  checks.expect(superLinks.role === 'superadmin' && superLinks.field && superLinks.admin
    && superLinks.adminHref === './admin.html' && superLinks.links.join(',') === 'field-mode,admin',
    'superadmin debe ver Modo Campo y Admin en la PWA, got ' + JSON.stringify(superLinks));
  const userLinks = await profileLinksAfterLogin('user@jernhoder.local', 'jernhoder-user');
  results.userLinks = userLinks;
  checks.expect(!userLinks.locked && userLinks.role === 'user' && !userLinks.field && !userLinks.admin && userLinks.links.length === 0,
    'user (con la puerta abierta) no debe ver accesos de campo ni admin, got ' + JSON.stringify(userLinks));

  // --- Telemetría desde la PWA (pulso forzado) visible en /admin/stats ---
  const statsBefore = (await api('GET', '/api/admin/stats', undefined, adminCookie)).json;
  const pulseOk = await browser.evaluate(`(() => {
    const t = window.__jernhoderTelemetry;
    if (!t) return false;
    return Boolean(t.send(true));
  })()`);
  await sleep(900);
  const statsAfter = (await api('GET', '/api/admin/stats', undefined, adminCookie)).json;
  results.telemetry = {
    pulseOk,
    device: await browser.evaluate(`localStorage.getItem('jernhoder_device_id') || ''`),
    onlineBefore: statsBefore?.concurrency?.online_now,
    onlineAfter: statsAfter?.concurrency?.online_now,
    devicesBefore: statsAfter?.installations?.devices_total,
    dailyLast: (statsAfter?.daily || []).slice(-1)[0]?.date
  };
  checks.expect(pulseOk && results.telemetry.onlineAfter >= 1 && results.telemetry.onlineAfter >= results.telemetry.onlineBefore,
    'el pulso de telemetría de la PWA debe reflejarse en online_now, got ' + JSON.stringify(results.telemetry));
  const todayUtc = new Date().toISOString().slice(0, 10);
  checks.expect(results.telemetry.dailyLast === todayUtc,
    'la serie diaria debe terminar hoy (UTC), got ' + results.telemetry.dailyLast);
  const persisted = await browser.evaluate(`(async () => {
    await new Promise(resolve => setTimeout(resolve, 50));
    return localStorage.getItem('jernhoder_device_id') || '';
  })()`);
  checks.expect(uuidRe.test(persisted), 'el device_id debe seguir persistido en localStorage, got ' + persisted);

  const exceptions = browser.events.filter(event => event.method === 'Runtime.exceptionThrown');
  results.exceptions = exceptions.length;
  checks.expect(exceptions.length === 0, 'la suite admin/PWA lanzó ' + exceptions.length + ' excepción(es) JS');
} catch (error) {
  checks.expect(false, 'admin.test.mjs falló: ' + (error && error.message ? error.message : String(error)));
} finally {
  try { await api('PUT', '/api/admin/settings', { pilot_gate_enabled: false }, adminCookie); } catch {}
  browser.close();
}

process.exit(checks.finish(results) ? 0 : 1);
