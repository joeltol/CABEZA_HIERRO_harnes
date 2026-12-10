// Verificación de la API (F0 + F1 + F2 + F2.5 + F3 + F4) contra el entorno local ya arrancado.
// Uso: node scripts/verify-api.mjs   (requiere `scripts/local-env.ps1 start`)
import { spawnSync } from 'node:child_process';
import { generateKeyPairSync, randomBytes } from 'node:crypto';

const BASE = process.env.API_BASE || 'http://127.0.0.1:8081';

async function request(method, path, { body, cookie, headers = {} } = {}) {
  const opts = { method, headers: { Accept: 'application/json', ...headers } };
  if (body !== undefined) {
    opts.headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  if (cookie) opts.headers.Cookie = cookie;
  const response = await fetch(BASE + path, opts);
  const text = await response.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return {
    status: response.status,
    text,
    json,
    type: response.headers.get('content-type') || '',
    setCookie: response.headers.get('set-cookie') || '',
    disposition: response.headers.get('content-disposition') || '',
    robots: response.headers.get('x-robots-tag') || ''
  };
}

const get = (path, cookie) => request('GET', path, { cookie });
const post = (path, body, cookie) => request('POST', path, { body, cookie });
const put = (path, body, cookie) => request('PUT', path, { body, cookie });
const delReq = (path, cookie) => request('DELETE', path, { cookie });
const delBody = (path, body, cookie) => request('DELETE', path, { body, cookie });

function sessionCookie(setCookie) {
  const match = /(jernhoder_session=[^;]+)/.exec(setCookie || '');
  return match ? match[1] : '';
}

let failures = 0;
function check(name, condition, detail) {
  if (condition) {
    console.log('PASS  ' + name);
  } else {
    failures += 1;
    console.error('FAIL  ' + name + ' -> ' + JSON.stringify(detail));
  }
}

// ---------------------------------------------------------------------------
// F0 · salud y catálogo
// ---------------------------------------------------------------------------
const health = await get('/api/health');
check('health responde 200 JSON', health.status === 200 && health.json, { status: health.status, text: health.text.slice(0, 120) });
check('health dice ok', health.json?.ok === true, health.json);
check('health informa PHP', /^\d+\.\d+\.\d+/.test(health.json?.php || ''), health.json?.php);
check('health informa MySQL/MariaDB', /MariaDB|MySQL/i.test(health.json?.mysql || ''), health.json?.mysql);
check('health cuenta 103 cabezas publicadas', health.json?.heads === 103, health.json?.heads);

const heads = await get('/api/heads');
check('heads responde 200', heads.status === 200 && heads.json?.ok === true, heads.status);
check('heads total 103', heads.json?.total === 103 && heads.json?.count === 103, heads.json?.total);

const one = await get('/api/heads/red-001');
check('cabeza por slug', one.status === 200 && one.json?.head?.slug === 'red-001' && one.json?.head?.name === 'Hommefjellet', { status: one.status, head: one.json?.head });

const missing = await get('/api/heads/no-existe');
check('cabeza inexistente 404', missing.status === 404 && missing.json?.error?.code === 'not_found', missing.status);

const nocors = await fetch(BASE + '/api/nope');
check('ruta inexistente 404', nocors.status === 404);

// ---------------------------------------------------------------------------
// F1 · autenticación, sync, traspaso y GDPR
// ---------------------------------------------------------------------------
const runId = Date.now();
// IP de prueba aleatoria por ejecución: evita agotar el rate limit de
// reseñas/eventos al repetir la suite varias veces en la misma hora.
const ipSeed = Math.floor(Math.random() * 200);
const emailA = `f1-a-${runId}@example.com`;
const passwordA = 'jernhoder-f1-test';
const slugs = (heads.json?.heads || []).slice(0, 3).map(h => h.slug);
check('hay al menos 3 cabezas para el test de sync', slugs.length === 3, slugs);

// --- registro ---
const reg = await post('/api/auth/register', { email: emailA, password: passwordA, display_name: 'F1 Tester' });
check('register crea la cuenta (201)', reg.status === 201 && reg.json?.ok === true, { status: reg.status, json: reg.json });
check('register devuelve el usuario', reg.json?.user?.email === emailA && reg.json?.user?.display_name === 'F1 Tester', reg.json?.user);
check('register deja sesión (cookie HttpOnly)', /jernhoder_session=/.test(reg.setCookie) && /HttpOnly/i.test(reg.setCookie), reg.setCookie);
const regCookie = sessionCookie(reg.setCookie);

const regDup = await post('/api/auth/register', { email: emailA, password: passwordA });
check('register duplicado 409', regDup.status === 409 && regDup.json?.error?.code === 'email_taken', regDup.status);

// --- login ---
const login = await post('/api/auth/login', { email: emailA, password: passwordA });
check('login con credenciales correctas', login.status === 200 && login.json?.ok === true && login.json?.user?.email === emailA, login.status);
const loginCookie = sessionCookie(login.setCookie);

const badLogin = await post('/api/auth/login', { email: emailA, password: 'clave-incorrecta' });
check('login con clave incorrecta 401', badLogin.status === 401 && badLogin.json?.error?.code === 'invalid_credentials', badLogin.status);

// --- me ---
const me = await get('/api/me', loginCookie);
check('GET /me devuelve perfil', me.status === 200 && me.json?.user?.email === emailA, { status: me.status, json: me.json });
check('GET /me trae contadores', typeof me.json?.counts?.found === 'number' && typeof me.json?.counts?.total === 'number', me.json?.counts);

const meNoAuth = await get('/api/me');
check('GET /me sin sesión 401', meNoAuth.status === 401, meNoAuth.status);

// --- PUT /me ---
const upd = await put('/api/me', { display_name: 'F1 Renombrado', settings: { auto_hints: true, high_contrast: false } }, loginCookie);
check('PUT /me actualiza nombre y preferencias', upd.status === 200 && upd.json?.user?.display_name === 'F1 Renombrado' && upd.json?.settings?.auto_hints === true, upd.json);

// --- sync: merge idempotente sin pérdida ---
const sync1 = await post('/api/sync', {
  visits: [
    { head_slug: slugs[0], found_at: '2026-12-10T00:00:00Z', source: 'gps' },
    { head_slug: slugs[1], found_at: '2026-12-10T00:05:00Z', source: 'manual' }
  ],
  user_settings: { auto_hints: true, high_contrast: false },
  bucketlist: [{ client_id: 'b-sync-1', title: 'Test mål', meta: '3,4 km', done: false }]
}, loginCookie);
check('sync guarda 2 visitas', sync1.status === 200 && sync1.json?.visits?.length === 2, { status: sync1.status, json: sync1.json });
check('sync devuelve preferencias fusionadas', sync1.json?.user_settings?.auto_hints === true, sync1.json?.user_settings);
check('sync devuelve bucketlist', sync1.json?.bucketlist?.length === 1 && sync1.json?.bucketlist?.[0]?.title === 'Test mål', sync1.json?.bucketlist);

const sync2 = await post('/api/sync', {
  visits: [
    { head_slug: slugs[1], found_at: '2026-12-10T00:05:00Z' },
    { head_slug: slugs[2], found_at: '2026-12-10T00:10:00Z' }
  ],
  user_settings: { auto_hints: true },
  bucketlist: [{ client_id: 'b-sync-1', title: 'Test mål', meta: '3,4 km', done: true }]
}, loginCookie);
check('sync mergea sin perder cabezas (3)', sync2.status === 200 && sync2.json?.visits?.length === 3, { status: sync2.status, json: sync2.json });
const syncedSlugs = (sync2.json?.visits || []).map(v => v.head_slug).sort();
check('sync conserva la cabeza previa del servidor', syncedSlugs.includes(slugs[0]), syncedSlugs);
check('sync conserva la cabeza nueva local', syncedSlugs.includes(slugs[2]), syncedSlugs);
check('sync de bucketlist es idempotente (1 item actualizado)', sync2.json?.bucketlist?.length === 1 && sync2.json?.bucketlist?.[0]?.done === true, sync2.json?.bucketlist);

// --- transfer: crear + reclamar (un solo uso) ---
const tr = await post('/api/transfer/create', {
  visits: [{ head_slug: slugs[0], found_at: '2026-12-10T00:00:00Z' }],
  bucketlist: [{ id: 'bx', title: 'Overført mål', meta: '', done: false }]
});
check('transfer/create devuelve un código', tr.status === 201 && /^[A-Z2-9]{6}$/.test(tr.json?.code || ''), tr.json);
check('transfer/create muestra formato FH-4829', /^[A-Z2-9]{2}-[A-Z2-9]{4}$/.test(tr.json?.display || ''), tr.json?.display);
const code = tr.json?.code;

const claim = await post('/api/transfer/claim', { code });
check('transfer/claim devuelve el progreso', claim.status === 200 && claim.json?.transfer?.visits?.length === 1 && claim.json?.transfer?.visits?.[0]?.head_slug === slugs[0], claim.json);
check('transfer/claim trae bucketlist', claim.json?.transfer?.bucketlist?.length === 1 && claim.json?.transfer?.bucketlist?.[0]?.title === 'Overført mål', claim.json?.transfer?.bucketlist);

const claimAgain = await post('/api/transfer/claim', { code });
check('transfer/claim es de un solo uso (2º claim 404)', claimAgain.status === 404 && claimAgain.json?.error?.code === 'invalid_code', claimAgain.status);

const claimBad = await post('/api/transfer/claim', { code: 'ZZ-0000' });
check('transfer/claim rechaza código inválido', claimBad.status === 404 && claimBad.json?.error?.code === 'invalid_code', claimBad.status);

// --- export GDPR ---
const exp = await get('/api/me/export', loginCookie);
check('export GDPR responde 200 JSON', exp.status === 200 && exp.json && /json/i.test(exp.type), { status: exp.status, type: exp.type });
check('export GDPR incluye usuario', exp.json?.user?.email === emailA, exp.json?.user);
check('export GDPR incluye visitas', Array.isArray(exp.json?.visits) && exp.json?.visits?.length === 3, exp.json?.visits);
check('export GDPR incluye consentimientos', Array.isArray(exp.json?.consents) && exp.json?.consents?.length >= 1, exp.json?.consents);

// --- rate limit por email ---
const emailB = `f1-b-${runId}@example.com`;
let sixthStatus = null;
for (let i = 0; i < 5; i++) {
  const attempt = await post('/api/auth/login', { email: emailB, password: 'clave-falsa' });
  if (attempt.status !== 401) { sixthStatus = attempt.status; break; }
}
const blocked = await post('/api/auth/login', { email: emailB, password: 'clave-falsa' });
check('rate limit: 6º intento por email responde 429', blocked.status === 429 && blocked.json?.error?.code === 'rate_limited', { status: blocked.status, json: blocked.json });

// --- logout ---
const logout = await post('/api/auth/logout', {}, loginCookie);
check('logout responde ok', logout.status === 200 && logout.json?.ok === true, logout.status);

const meAfterLogout = await get('/api/me', loginCookie);
check('GET /me tras logout 401', meAfterLogout.status === 401, meAfterLogout.status);

// --- borrado de cuenta (soft delete) ---
// Login de nuevo (además limpia el rate limit de IP dejado por el test anterior).
const loginAgain = await post('/api/auth/login', { email: emailA, password: passwordA });
check('login de nuevo para borrar cuenta', loginAgain.status === 200, loginAgain.status);
const delCookie = sessionCookie(loginAgain.setCookie);

const delResp = await delReq('/api/me', delCookie);
check('DELETE /me responde ok', delResp.status === 200 && delResp.json?.deleted === true, delResp.json);

const meAfterDelete = await get('/api/me', delCookie);
check('GET /me tras borrar 401', meAfterDelete.status === 401, meAfterDelete.status);

// ---------------------------------------------------------------------------
// F2 · panel del artista: roles, CRUD, foto, audit_log y visibilidad
// ---------------------------------------------------------------------------
const adminLogin = await post('/api/auth/login', { email: 'admin@jernhoder.local', password: 'jernhoder-admin' });
check('login admin (seed) con rol admin', adminLogin.status === 200 && adminLogin.json?.user?.role === 'admin', { status: adminLogin.status, user: adminLogin.json?.user });
const adminCookie = sessionCookie(adminLogin.setCookie);

const artistLogin = await post('/api/auth/login', { email: 'artist@jernhoder.local', password: 'jernhoder-artist' });
const artistCookie = sessionCookie(artistLogin.setCookie);
check('login artist (seed)', artistLogin.status === 200 && artistLogin.json?.user?.role === 'artist', artistLogin.status);

// visitor: 403; sin sesión: 401
const visitorEmail = `f2-visitor-${runId}@example.com`;
const visitorReg = await post('/api/auth/register', { email: visitorEmail, password: 'visitor-pass-1' });
const visitorCookie = sessionCookie(visitorReg.setCookie);
const visitorDenied = await get('/api/admin/heads', visitorCookie);
check('visitor recibe 403 en /api/admin/heads', visitorDenied.status === 403 && visitorDenied.json?.error?.code === 'forbidden', visitorDenied.status);
const noSession = await get('/api/admin/heads');
check('sin sesión recibe 401 en /api/admin/heads', noSession.status === 401, noSession.status);

// lista completa (incluye borradores)
const adminList = await get('/api/admin/heads', adminCookie);
check('GET /api/admin/heads lista completa', adminList.status === 200 && Array.isArray(adminList.json?.heads) && adminList.json.heads.length >= 103, adminList.status);

// crear borrador en colección ABIERTA (Knaben); Flekkefjord está cerrado (F2.5)
const draftName = `F2 test ${runId}`;
const created = await post('/api/admin/heads', {
  name: draftName, region: 'knaben', zone: 'Knaben',
  latitude: 58.3001, longitude: 6.6601, hint: 'Testhint', description: 'Testhistorie', published: false
}, adminCookie);
const headId = created.json?.head?.id;
const headSlug = created.json?.head?.slug;
check('POST /api/admin/heads crea borrador en colección abierta (201)', created.status === 201 && created.json?.ok === true && Boolean(headId), { status: created.status, json: created.json });

const badCreate = await post('/api/admin/heads', { name: '', region: 'nope', latitude: 999, longitude: 999 }, adminCookie);
check('POST /api/admin/heads valida (422)', badCreate.status === 422 && badCreate.json?.error?.code === 'validation_failed', badCreate.status);

// borrador fuera de la API pública
const publicDraft = await get('/api/heads?limit=1000');
check('borrador no visible en GET /api/heads', !(publicDraft.json?.heads || []).some(h => h.slug === headSlug), headSlug);

// editar
const updated = await put(`/api/admin/heads/${headId}`, {
  name: draftName + ' upd', zone: 'Sira & Fjell', latitude: 58.3002, longitude: 6.6602,
  hint: 'Nytt hint', description: 'Ny historie', published: false
}, adminCookie);
check('PUT /api/admin/heads/{id} actualiza', updated.status === 200 && updated.json?.head?.name === draftName + ' upd', updated.status);

// subir foto real (PNG 1x1)
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
const photoForm = new FormData();
photoForm.append('photo', new Blob([png], { type: 'image/png' }), 'test.png');
const photoRes = await fetch(BASE + `/api/admin/heads/${headId}/photos`, { method: 'POST', headers: { Cookie: adminCookie }, body: photoForm });
const photoJson = await photoRes.json().catch(() => null);
check('POST /api/admin/heads/{id}/photos sube PNG', photoRes.status === 201 && /^uploads\/heads\/.+\.png$/.test(photoJson?.photo?.path || '') && Boolean(photoJson?.head?.image_path), { status: photoRes.status, json: photoJson });

// rechazo de MIME no imagen
const badForm = new FormData();
badForm.append('photo', new Blob([Buffer.from('<script>alert(1)</script>')], { type: 'text/plain' }), 'evil.txt');
const badPhoto = await fetch(BASE + `/api/admin/heads/${headId}/photos`, { method: 'POST', headers: { Cookie: adminCookie }, body: badForm });
check('rechaza subida que no es imagen (415)', badPhoto.status === 415, badPhoto.status);

// publicar ahora -> visible
const published = await post(`/api/admin/heads/${headId}/publish`, { published: true, publish_at: null }, adminCookie);
const publicNow = await get('/api/heads?limit=1000');
check('publicar ahora hace visible en GET /api/heads', published.status === 200 && (publicNow.json?.heads || []).some(h => h.slug === headSlug), { status: published.status, visible: (publicNow.json?.heads || []).some(h => h.slug === headSlug) });

// programar en el futuro -> aún no visible
const future = new Date(Date.now() + 3600 * 1000).toISOString();
const scheduled = await post(`/api/admin/heads/${headId}/publish`, { published: true, publish_at: future }, adminCookie);
const publicScheduled = await get('/api/heads?limit=1000');
check('programar en futuro no visible aún', scheduled.status === 200 && !(publicScheduled.json?.heads || []).some(h => h.slug === headSlug), { status: scheduled.status, visible: (publicScheduled.json?.heads || []).some(h => h.slug === headSlug) });

// audit_log
const auditResp = await get('/api/admin/audit', adminCookie);
const auditActions = (auditResp.json?.entries || []).map(e => e.action);
check('audit_log registra create/update/photo/publish', auditResp.status === 200 && ['head.create', 'head.update', 'head.photo', 'head.publish'].every(a => auditActions.indexOf(a) !== -1), auditActions.slice(0, 8));

// borrar (soft delete desde F2.5)
const removed = await delReq(`/api/admin/heads/${headId}`, adminCookie);
const afterDelete = await get('/api/heads?limit=1000');
check('DELETE /api/admin/heads/{id} hace soft delete y sale del público', removed.status === 200 && removed.json?.soft === true && !(afterDelete.json?.heads || []).some(h => h.slug === headSlug), { status: removed.status, json: removed.json });

const adminAfterDelete = await get('/api/admin/heads', adminCookie);
check('soft delete desaparece del panel por defecto', !(adminAfterDelete.json?.heads || []).some(h => h.id === headId), headId);
const adminWithDeleted = await get(`/api/admin/heads?include_deleted=1`, adminCookie);
check('include_deleted=1 recupera la fila borrada', (adminWithDeleted.json?.heads || []).some(h => h.id === headId && h.deleted_at), headId);

// ---------------------------------------------------------------------------
// F2.5 · Archivo maestro: colecciones cerradas, 107 obras, helpers y export
// ---------------------------------------------------------------------------
const regionsResp = await get('/api/admin/regions', adminCookie);
const regions = regionsResp.json?.regions || [];
const flekkefjord = regions.find(r => r.slug === 'flekkefjord');
const knaben = regions.find(r => r.slug === 'knaben');
check('GET /api/admin/regions lista colecciones', regionsResp.status === 200 && regions.length >= 4, regions.length);
check('flekkefjord está cerrada', flekkefjord?.status === 'closed', flekkefjord);
check('knaben está abierta', knaben?.status === 'open', knaben);

const closedCreate = await post('/api/admin/heads', {
  name: `Cerrada ${runId}`, region: 'flekkefjord', latitude: 58.3, longitude: 6.66
}, adminCookie);
check('crear en colección cerrada da 409', closedCreate.status === 409 && closedCreate.json?.error?.code === 'region_closed', { status: closedCreate.status, json: closedCreate.json });

// corregir una obra existente de la colección cerrada SÍ se permite (PUT)
const closedHead = (adminList.json?.heads || []).find(h => h.region === 'flekkefjord');
const closedFix = await put(`/api/admin/heads/${closedHead.id}`, {
  name: closedHead.name, zone: closedHead.zone,
  latitude: closedHead.latitude, longitude: closedHead.longitude,
  hint: closedHead.hint || 'Korrigert i test', description: closedHead.description || '', published: closedHead.published
}, adminCookie);
check('PUT en colección cerrada permite corregir', closedFix.status === 200, closedFix.status);

// obra nueva ABIERTA sin coordenadas (pendiente de GPS): visible en panel, oculta al público
const pendingCreate = await post('/api/admin/heads', { name: `Pendiente ${runId}`, region: 'knaben', zone: 'Knaben', hint: '', description: '' }, adminCookie);
const pendingId = pendingCreate.json?.head?.id;
const pendingSlug = pendingCreate.json?.head?.slug;
check('crear obra sin coordenadas en colección abierta (201)', pendingCreate.status === 201 && pendingCreate.json?.head?.missing_coords === true, { status: pendingCreate.status, head: pendingCreate.json?.head });
const publicPending = await get('/api/heads?limit=1000');
check('obra sin coordenadas no aparece en /api/heads', !(publicPending.json?.heads || []).some(h => h.slug === pendingSlug), pendingSlug);
const adminPending = await get('/api/admin/heads', adminCookie);
check('obra sin coordenadas sí aparece en /api/admin/heads', (adminPending.json?.heads || []).some(h => h.id === pendingId && h.missing_coords === true), pendingId);

// helper: login y 403 en todas las rutas de edición directa
const helperLogin = await post('/api/auth/login', { email: 'helper@jernhoder.local', password: 'jernhoder-helper' });
const helperCookie = sessionCookie(helperLogin.setCookie);
check('login helper (seed) con rol helper', helperLogin.status === 200 && helperLogin.json?.user?.role === 'helper', { status: helperLogin.status, user: helperLogin.json?.user });
const helperAdmin = await get('/api/admin/heads', helperCookie);
check('helper recibe 403 en /api/admin/heads', helperAdmin.status === 403 && helperAdmin.json?.error?.code === 'forbidden', helperAdmin.status);
const helperCreate = await post('/api/admin/heads', { name: 'No permitido', region: 'knaben', latitude: 58.3, longitude: 6.6 }, helperCookie);
check('helper recibe 403 al crear directamente', helperCreate.status === 403, helperCreate.status);
const helperDelete = await delReq(`/api/admin/heads/${pendingId}`, helperCookie);
check('helper recibe 403 al borrar', helperDelete.status === 403, helperDelete.status);
const helperExport = await get('/api/admin/export?format=csv', helperCookie);
check('helper recibe 403 en export', helperExport.status === 403, helperExport.status);

// helper propone coordenadas -> artist aprueba -> se aplican a la obra
const coordsProposal = await post('/api/helper/proposals', {
  type: 'coords', head_id: pendingId, latitude: 58.310111, longitude: 6.670222
}, helperCookie);
const coordsProposalId = coordsProposal.json?.proposal?.id;
check('helper crea propuesta de coordenadas (201)', coordsProposal.status === 201 && coordsProposal.json?.proposal?.status === 'pending', { status: coordsProposal.status, json: coordsProposal.json });
const pendingList = await get('/api/admin/proposals?status=pending', adminCookie);
check('artist/admin ve la propuesta pendiente', pendingList.status === 200 && (pendingList.json?.proposals || []).some(p => p.id === coordsProposalId), pendingList.status);
const approved = await post(`/api/admin/proposals/${coordsProposalId}/approve`, {}, artistCookie);
check('approve aplica la propuesta', approved.status === 200 && approved.json?.proposal?.status === 'approved', approved.status);
const afterApprove = (await get('/api/admin/heads', adminCookie)).json?.heads?.find(h => h.id === pendingId);
check('aprobar coordenadas actualiza la obra (lat/lng)', afterApprove && Math.abs(afterApprove.latitude - 58.310111) < 1e-6 && afterApprove.missing_coords === false, afterApprove);

// helper propone foto -> admin aprueba -> image_path asignado
const helperPhotoForm = new FormData();
helperPhotoForm.append('type', 'photo');
helperPhotoForm.append('head_id', String(pendingId));
helperPhotoForm.append('photo', new Blob([png], { type: 'image/png' }), 'helper.png');
const helperPhotoRes = await fetch(BASE + '/api/helper/proposals', { method: 'POST', headers: { Cookie: helperCookie }, body: helperPhotoForm });
const helperPhotoJson = await helperPhotoRes.json().catch(() => null);
const photoProposalId = helperPhotoJson?.proposal?.id;
const photoApproved = await post(`/api/admin/proposals/${photoProposalId}/approve`, {}, adminCookie);
check('flujo foto de helper aprobado', helperPhotoRes.status === 201 && photoApproved.status === 200, { create: helperPhotoRes.status, approve: photoApproved.status });
const headWithPhoto = (await get('/api/admin/heads', adminCookie)).json?.heads?.find(h => h.id === pendingId);
check('aprobar foto asigna image_path', Boolean(headWithPhoto?.image_path), headWithPhoto?.image_path);

// helper propone obra nueva en colección abierta -> admin aprueba -> queda como Kladd (published=0)
const newProposal = await post('/api/helper/proposals', {
  type: 'new', region: 'knaben', name: `Helper verk ${runId}`, zone: 'Knaben', latitude: 58.32, longitude: 6.68
}, helperCookie);
const newProposalId = newProposal.json?.proposal?.id;
check('helper propone obra nueva en colección abierta', newProposal.status === 201, newProposal.status);
const newApproved = await post(`/api/admin/proposals/${newProposalId}/approve`, {}, adminCookie);
check('admin aprueba obra nueva', newApproved.status === 200 && newApproved.json?.proposal?.status === 'approved', newApproved.status);
const helperHeads = (await get('/api/admin/heads', adminCookie)).json?.heads || [];
const helperHead = helperHeads.find(h => h.name === `Helper verk ${runId}`);
check('obra nueva aprobada entra como Kladd (no publicada)', Boolean(helperHead) && helperHead.published === false, helperHead);

// helper nueva propuesta en colección cerrada -> 409
const closedNew = await post('/api/helper/proposals', {
  type: 'new', region: 'flekkefjord', name: `Cerrada helper ${runId}`
}, helperCookie);
check('helper no puede proponer obra nueva en colección cerrada (409)', closedNew.status === 409 && closedNew.json?.error?.code === 'region_closed', closedNew.status);

// rechazo de una propuesta
const reportProposal = await post('/api/helper/proposals', { type: 'report', head_id: pendingId, note: 'Stien er gjengrodd.' }, helperCookie);
const reportId = reportProposal.json?.proposal?.id;
const rejected = await post(`/api/admin/proposals/${reportId}/reject`, {}, adminCookie);
check('rechazar propuesta cambia estado', rejected.status === 200 && rejected.json?.proposal?.status === 'rejected', rejected.status);

// audit_log registra las acciones F2.5
const audit25 = await get('/api/admin/audit', adminCookie);
const auditActions25 = (audit25.json?.entries || []).map(e => e.action);
check('audit_log registra propuestas y borrado suave', ['proposal.create', 'proposal.approve', 'proposal.reject', 'head.delete'].every(a => auditActions25.indexOf(a) !== -1), auditActions25.slice(0, 10));

// obra pendiente de coordenadas solo para verificar el export
const exportPending = await post('/api/admin/heads', { name: `Export pending ${runId}`, region: 'knaben', zone: 'Knaben' }, adminCookie);
const exportPendingId = exportPending.json?.head?.id;

// export CSV + GeoJSON (incluye obras sin coordenadas, excluye borradas)
const csvResp = await request('GET', '/api/admin/export?format=csv', { cookie: adminCookie });
check('export CSV responde como descarga', csvResp.status === 200 && /text\/csv/i.test(csvResp.type) && /attachment/i.test(csvResp.disposition), { status: csvResp.status, type: csvResp.type, disposition: csvResp.disposition });
check('export CSV incluye cabecera y una obra real', /breddegrad/.test(csvResp.text) && /Hommefjellet/.test(csvResp.text), csvResp.text.slice(0, 80));
check('export CSV marca coordenadas pendientes', /mangler_koordinater/.test(csvResp.text) && csvResp.text.split(/\r?\n/).filter(line => line.split(';')[9] === '1').length >= 1, 'pending rows');

const geoResp = await get('/api/admin/export?format=geojson', adminCookie);
check('export GeoJSON responde FeatureCollection', geoResp.status === 200 && geoResp.json?.type === 'FeatureCollection' && (geoResp.json?.features || []).length >= 103, geoResp.status);
check('GeoJSON conserva null geometry en obras sin coordenadas', (geoResp.json?.features || []).some(f => f.geometry === null), 'null geometry');
check('export excluye la obra borrada', !(geoResp.json?.features || []).some(f => f.properties?.id === headId), headId);

// limpieza: soft delete de lo creado en el test
for (const id of [pendingId, helperHead?.id, exportPendingId].filter(Boolean)) {
  await delReq(`/api/admin/heads/${id}`, adminCookie);
}

// limpieza del visitor de este test
await delReq('/api/me', visitorCookie);

// ---------------------------------------------------------------------------
// F3 · Web Push (VAPID, suscripciones, dedup, cron y limpieza 404/410)
// ---------------------------------------------------------------------------
function pushKeys() {
  const { publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const der = publicKey.export({ type: 'spki', format: 'der' });
  return { p256dh: der.subarray(der.length - 65).toString('base64url'), auth: randomBytes(16).toString('base64url') };
}

const vapid = await get('/api/push/vapid-public-key');
const vapidBytes = (() => { try { return Buffer.from(vapid.json.publicKey || '', 'base64url').length; } catch { return 0; } })();
check('VAPID público accesible', vapid.status === 200 && typeof vapid.json?.publicKey === 'string' && vapid.json.publicKey.length > 40, vapid.status);
check('VAPID público es un punto P-256 (65 B)', vapidBytes === 65, vapidBytes);

const f3Visitor = await post('/api/auth/register', { email: `f3-visitor-${runId}@example.com`, password: 'visitor-pass-1' });
const f3VisitorCookie = sessionCookie(f3Visitor.setCookie);
const pushVisitor = await post('/api/admin/push/test', {}, f3VisitorCookie);
check('push test exige artist/admin (403 visitor)', pushVisitor.status === 403, pushVisitor.status);
const pushNoAuth = await post('/api/admin/push/test', {});
check('push test sin sesión 401', pushNoAuth.status === 401, pushNoAuth.status);

const endpoint = `https://push.example.invalid/${runId}`;
const sub = await post('/api/push/subscribe', { endpoint, keys: pushKeys() }, adminCookie);
check('subscribe guarda la suscripción (201)', sub.status === 201 && Boolean(sub.json?.subscription?.id), { status: sub.status, json: sub.json });
const subBad = await post('/api/push/subscribe', { endpoint: 'https://x.invalid/a', keys: { p256dh: 'x', auth: 'y' } });
check('subscribe valida claves (422)', subBad.status === 422, subBad.status);

const testPush = await post('/api/admin/push/test', {}, adminCookie);
check('POST /admin/push/test envía en mock', testPush.status === 200 && testPush.json?.subscribers >= 1 && testPush.json?.sent >= 1 && testPush.json?.mock === true, testPush.json);

// publicar con aviso → push; repetir → dedup (0 enviados)
const pushHead = await post('/api/admin/heads', { name: `F3 push ${runId}`, region: 'knaben', latitude: 58.41, longitude: 6.91, published: false }, adminCookie);
const pushHeadId = pushHead.json?.head?.id;
const publishNotify = await post(`/api/admin/heads/${pushHeadId}/publish`, { published: true, publish_at: null, notify: true }, adminCookie);
check('publish con notify envía push', publishNotify.status === 200 && publishNotify.json?.notification && publishNotify.json.notification.sent >= 1, publishNotify.json?.notification);

const publishAgain = await post(`/api/admin/heads/${pushHeadId}/publish`, { published: true, publish_at: null, notify: true }, adminCookie);
check('publish repetido no duplica (dedup push_log)', publishAgain.status === 200 && publishAgain.json?.notification && publishAgain.json.notification.sent === 0, publishAgain.json?.notification);

// cron: cabeza publicada sin aviso queda pendiente; el cron la notifica en mock
const cronHead = await post('/api/admin/heads', { name: `F3 cron ${runId}`, region: 'aseral', latitude: 58.5, longitude: 7.1, published: false }, adminCookie);
const cronHeadId = cronHead.json?.head?.id;
await post(`/api/admin/heads/${cronHeadId}/publish`, { published: true, publish_at: null, notify: false }, adminCookie);
const phpBin = process.env.PHP_BIN || 'tools\\php\\php.exe';
const cron = spawnSync(phpBin, ['-c', 'tools\\php\\php.ini', 'bin/push-cron.php', '--mock'], { encoding: 'utf8' });
let cronJson = null; try { cronJson = JSON.parse((cron.stdout || '').trim()); } catch {}
check('push-cron --mock procesa la cabeza vencida', cron.status === 0 && cronJson && cronJson.due >= 1 && cronJson.report.some(r => r.id === cronHeadId), { status: cron.status, stdout: (cron.stdout || '').slice(0, 200) });

// limpieza 410: la suscripción caída se elimina al enviar
const goneEndpoint = `https://gone.invalid/${runId}`;
await post('/api/push/subscribe', { endpoint: goneEndpoint, keys: pushKeys() }, adminCookie);
const testGone = await post('/api/admin/push/test', {}, adminCookie);
check('push limpia suscripciones 404/410', testGone.status === 200 && testGone.json?.removed >= 1, testGone.json);

// baja de suscripción
const unsub = await delBody('/api/push/subscribe', { endpoint }, adminCookie);
check('unsubscribe elimina la suscripción', unsub.status === 200 && unsub.json?.unsubscribed === true, unsub.status);

// limpieza del test F3
for (const id of [pushHeadId, cronHeadId].filter(Boolean)) {
  await delReq(`/api/admin/heads/${id}`, adminCookie);
}
await delReq('/api/me', f3VisitorCookie);

// ---------------------------------------------------------------------------
// F4 · Reseñas por los ejes de los filtros (sliders 1–5, auto-aprobadas)
// ---------------------------------------------------------------------------
const reviewHead = await post('/api/admin/heads', { name: `F4 review ${runId}`, region: 'knaben', latitude: 58.42, longitude: 6.92, published: true }, adminCookie);
const reviewHeadId = reviewHead.json?.head?.id;
const reviewSlug = reviewHead.json?.head?.slug;
check('cabeza de prueba para reseñas creada', reviewHead.status === 201 && Boolean(reviewSlug), reviewHead.status);
const emptyReviews = await get(`/api/heads/${reviewSlug}/reviews`);
check('reviews públicas vacías al inicio', emptyReviews.status === 200 && emptyReviews.json?.count === 0 && Array.isArray(emptyReviews.json?.reviews), emptyReviews.json);

// Sliders por eje (Område, Vanskelighetsgrad, Tilgjengelighet, Avstand) → approved.
const sliders = { area: 5, difficulty: 3, accessibility: 4, distance: 2 };
const sliderIp = `203.0.${ipSeed}.10`;
const textIp = `203.0.${ipSeed}.11`;
const sliderReview = await request('POST', '/api/reviews', { body: { head_slug: reviewSlug, ratings: sliders }, headers: { 'X-Forwarded-For': sliderIp } });
check('POST /api/reviews con sliders se aprueba al instante', sliderReview.status === 201 && sliderReview.json?.review?.status === 'approved', sliderReview.status);
const sliderId = sliderReview.json?.review?.id;
const afterSlider = await get(`/api/heads/${reviewSlug}/reviews`);
const axes = afterSlider.json?.axes || {};
check('promedios por eje visibles en público', afterSlider.json?.count === 1
  && Number(axes.area?.value) === 5 && Number(axes.difficulty?.value) === 3
  && Number(axes.accessibility?.value) === 4 && Number(axes.distance?.value) === 2, axes);
check('etiquetas de los ejes = filtros de la app', axes.area?.label === 'Område' && axes.difficulty?.label === 'Vanskelighetsgrad' && axes.accessibility?.label === 'Tilgjengelighet' && axes.distance?.label === 'Avstand', axes);
const sliderItem = (afterSlider.json?.reviews || []).find(r => r.id === sliderId);
check('la reseña guarda los 4 ejes', Boolean(sliderItem) && sliderItem.ratings?.area === 5 && sliderItem.ratings?.distance === 2, sliderItem);
check('promedio global = media redondeada', Number(afterSlider.json?.average) === Math.round((5 + 3 + 4 + 2) / 4), afterSlider.json?.average);

// Texto libre ignorado sin moderador → sigue siendo una valoración por sliders.
const textReview = await request('POST', '/api/reviews', { body: { head_slug: reviewSlug, ratings: { area: 2, difficulty: 2, accessibility: 2, distance: 2 }, note: 'Texto libre que no debe guardarse' }, headers: { 'X-Forwarded-For': textIp } });
check('texto libre sin moderador se ignora (approved)', textReview.status === 201 && textReview.json?.review?.status === 'approved', textReview.status);
const textId = textReview.json?.review?.id;
const afterText = await get(`/api/heads/${reviewSlug}/reviews`);
const textItem = (afterText.json?.reviews || []).find(r => r.id === textId);
check('la nota no se guarda sin allow_text', Boolean(textItem) && textItem.note === null, textItem);
check('promedios por eje recalculados con 2 aportes', afterText.json?.count === 2
  && Number(afterText.json?.axes?.area?.value) === 3.5
  && Number(afterText.json?.axes?.difficulty?.value) === 2.5
  && Number(afterText.json?.axes?.accessibility?.value) === 3
  && Number(afterText.json?.axes?.distance?.value) === 2, afterText.json?.axes);

const f4Visitor = await post('/api/auth/register', { email: `f4-visitor-${runId}@example.com`, password: 'visitor-pass-1' });
const f4VisitorCookie = sessionCookie(f4Visitor.setCookie);
const reviewsVisitor = await get('/api/admin/reviews?status=pending', f4VisitorCookie);
check('admin reviews exige artist/admin (403)', reviewsVisitor.status === 403, reviewsVisitor.status);
const reviewsNoAuth = await get('/api/admin/reviews?status=pending');
check('admin reviews sin sesión 401', reviewsNoAuth.status === 401, reviewsNoAuth.status);

const pendingReviews = await get('/api/admin/reviews?status=pending', adminCookie);
check('cola pending vacía (auto-aprobadas)', pendingReviews.status === 200 && !(pendingReviews.json?.reviews || []).some(r => r.id === sliderId), pendingReviews.status);
const approvedReviews = await get('/api/admin/reviews?status=approved', adminCookie);
check('cola approved incluye la valoración', approvedReviews.status === 200 && (approvedReviews.json?.reviews || []).some(r => r.id === sliderId), approvedReviews.status);

const approveAgain = await post(`/api/admin/reviews/${sliderId}/approve`, {}, adminCookie);
check('revisar una reseña ya aprobada → 409', approveAgain.status === 409, approveAgain.status);

const badSliders = await post('/api/reviews', { head_slug: reviewSlug, ratings: { area: 9, difficulty: 3, accessibility: 3, distance: 3 } });
check('reviews valida sliders (422)', badSliders.status === 422, badSliders.status);
const missingAxis = await post('/api/reviews', { head_slug: reviewSlug, ratings: { area: 3, difficulty: 3, accessibility: 3 } });
check('reviews exige los 4 ejes (422)', missingAxis.status === 422, missingAxis.status);
const unknownHead = await post('/api/reviews', { head_slug: 'no-existe-xyz', ratings: sliders });
check('reviews rechaza cabeza desconocida (404)', unknownHead.status === 404, unknownHead.status);

// antiabuso: rate limit por ip_hash (6/hora en anónimo) con sliders.
const rateIp = `198.51.100.${(runId % 200) + 10}`;
const rateIds = [];
let rateBlocked = null;
for (let i = 0; i < 7; i++) {
  const res = await request('POST', '/api/reviews', { body: { head_slug: reviewSlug, ratings: sliders }, headers: { 'X-Forwarded-For': rateIp } });
  if (res.status === 429) { rateBlocked = res.status; break; }
  if (res.json?.review?.id) rateIds.push(res.json.review.id);
}
check('reviews aplica rate limit por ip_hash (429)', rateBlocked === 429 && rateIds.length >= 6, { blocked: rateBlocked, created: rateIds.length });

// limpieza: soft delete de la cabeza de prueba (sus reseñas dejan de ser públicas)
await delReq(`/api/admin/heads/${reviewHeadId}`, adminCookie);
await delReq('/api/me', f4VisitorCookie);

// ---------------------------------------------------------------------------
// F5 · Hitos sobrios (achievements) + desbloqueo automático en POST /api/sync
// ---------------------------------------------------------------------------
const anonymousAchievements = await get('/api/achievements');
const anonCodes = (anonymousAchievements.json?.achievements || []).map(a => a.code);
check('achievements responde 200 con catálogo', anonymousAchievements.status === 200, anonymousAchievements.status);
check('catálogo incluye los hitos de obra', ['first-find', 'explorer-10', 'region-flekkefjord', 'region-knaben', 'region-aseral', 'region-rodloper', 'found-50'].every(code => anonCodes.includes(code)), anonCodes);

const f5User = await post('/api/auth/register', { email: `f5-${runId}@example.com`, password: 'f5-pass-1' });
const f5Cookie = sessionCookie(f5User.setCookie);
check('cuenta F5 registrada', f5User.status === 201 && Boolean(f5Cookie), f5User.status);

const initialAchievements = await get('/api/achievements', f5Cookie);
check('achievements con sesión: progreso a cero', initialAchievements.status === 200 && initialAchievements.json?.found_count === 0
  && (initialAchievements.json?.achievements || []).every(a => !a.unlocked_at), initialAchievements.json?.found_count);

const someHead = (heads.json?.heads || [])[0];
check('hay cabeza para el hallazgo', Boolean(someHead?.slug), someHead);

const firstSync = await post('/api/sync', { visits: [{ head_slug: someHead.slug, found_at: new Date().toISOString() }] }, f5Cookie);
const firstNewly = (firstSync.json?.newly_unlocked || []).map(a => a.code);
check('POST /api/sync devuelve newly_unlocked', firstSync.status === 200 && firstNewly.includes('first-find'), firstSync.json);

const afterFirst = await get('/api/achievements', f5Cookie);
const firstFind = (afterFirst.json?.achievements || []).find(a => a.code === 'first-find');
check('primer hallazgo desbloqueado con fecha', afterFirst.json?.found_count === 1 && Boolean(firstFind?.unlocked_at) && firstFind?.completed === true, firstFind);

const secondSync = await post('/api/sync', { visits: [{ head_slug: someHead.slug }] }, f5Cookie);
check('segundo sync no duplica logros', secondSync.status === 200 && (secondSync.json?.newly_unlocked || []).length === 0 && (secondSync.json?.visits || []).length === 1, secondSync.json);

// Región completa: una cabeza publicada en Knaben (región con 0 publicadas).
const knabenHead = await post('/api/admin/heads', { name: `F5 knaben ${runId}`, region: 'knaben', latitude: 58.65, longitude: 7.06, published: true }, adminCookie);
const knabenId = knabenHead.json?.head?.id;
const knabenSlug = knabenHead.json?.head?.slug;
check('cabeza de prueba en Knaben creada', knabenHead.status === 201 && Boolean(knabenSlug), knabenHead.status);
const regionSync = await post('/api/sync', { visits: [{ head_slug: knabenSlug }] }, f5Cookie);
const regionNewly = (regionSync.json?.newly_unlocked || []).map(a => a.code);
check('región completa desbloquea region-knaben', regionNewly.includes('region-knaben'), regionNewly);

const afterRegion = await get('/api/achievements', f5Cookie);
const knabenRegion = (afterRegion.json?.regions || []).find(r => r.slug === 'knaben');
check('progreso por región visible', Boolean(knabenRegion) && knabenRegion.found === 1 && knabenRegion.total === 1, knabenRegion);

// limpieza
await delReq(`/api/admin/heads/${knabenId}`, adminCookie);
await delReq('/api/me', f5Cookie);

// ---------------------------------------------------------------------------
// F6 · Estadística anónima real + panel «Statistikk»
// ---------------------------------------------------------------------------
const eventsIp = `198.18.${ipSeed}.7`;
const eventsRes = await request('POST', '/api/events', {
  body: {
    events: [
      { event: 'view_head', head_slug: 'red-001' },
      { event: 'qr_scan', head_slug: 'red-001' },
      { event: 'share_card', head_slug: 'red-001' },
      { event: 'search_filter', props: { axis: 'omrade', value: 2 } },
      { event: 'evento_invalido', head_slug: 'red-001' }
    ]
  },
  headers: { 'X-Forwarded-For': eventsIp }
});
check('POST /api/events acepta lote anónimo', eventsRes.status === 200 && eventsRes.json?.accepted === 4 && eventsRes.json?.ignored === 1, eventsRes.json);

// Agregación por cabeza con el cron portable.
const statsHead = await post('/api/admin/heads', { name: `F6 stats ${runId}`, region: 'knaben', latitude: 58.66, longitude: 7.07, published: true }, adminCookie);
const statsHeadId = statsHead.json?.head?.id;
const statsHeadSlug = statsHead.json?.head?.slug;
check('cabeza de prueba para estadística creada', statsHead.status === 201 && Boolean(statsHeadSlug), statsHead.status);
const statsIngest = await request('POST', '/api/events', {
  body: {
    events: [
      { event: 'view_head', head_slug: statsHeadSlug },
      { event: 'view_head', head_slug: statsHeadSlug },
      { event: 'view_head', head_slug: statsHeadSlug },
      { event: 'qr_scan', head_slug: statsHeadSlug },
      { event: 'share_card', head_slug: statsHeadSlug }
    ]
  },
  headers: { 'X-Forwarded-For': `198.18.${ipSeed}.8` }
});
check('eventos de la cabeza de prueba aceptados', statsIngest.status === 200 && statsIngest.json?.accepted === 5, statsIngest.json);

const statsCron = spawnSync(phpBin, ['-c', 'tools\\php\\php.ini', 'bin/stats-cron.php'], { encoding: 'utf8' });
let statsCronJson = null;
try { statsCronJson = JSON.parse((statsCron.stdout || '').trim()); } catch {}
check('stats-cron agrega head_metrics', statsCron.status === 0 && statsCronJson?.ok === true && statsCronJson.heads_updated >= 1, { status: statsCron.status, stdout: (statsCron.stdout || '').slice(0, 200) });

// Panel real (solo artist/admin).
const statsNoAuth = await get('/api/admin/stats');
check('GET /api/admin/stats sin sesión 401', statsNoAuth.status === 401, statsNoAuth.status);
const f6Visitor = await post('/api/auth/register', { email: `f6-visitor-${runId}@example.com`, password: 'visitor-pass-1' });
const f6VisitorCookie = sessionCookie(f6Visitor.setCookie);
const statsVisitor = await get('/api/admin/stats', f6VisitorCookie);
check('GET /api/admin/stats exige artist/admin (403)', statsVisitor.status === 403, statsVisitor.status);

const statsAdmin = await get('/api/admin/stats', adminCookie);
check('GET /api/admin/stats devuelve resumen real', statsAdmin.status === 200 && Boolean(statsAdmin.json?.totals), statsAdmin.status);
const totals = statsAdmin.json?.totals || {};
check('stats incluye totales reales', Number.isInteger(totals.found) && Number.isInteger(totals.users)
  && Number.isInteger(totals.push_active) && Number.isInteger(totals.pending_coords), totals);
const topHead = (statsAdmin.json?.top_visited || []).find(head => head.slug === statsHeadSlug);
check('stats muestra la cabeza más visitada', Boolean(topHead) && topHead.views >= 3 && topHead.qr_scans >= 1, topHead);

// Rate limit de ingesta (120 eventos / 10 min por ip_hash).
const eventsRateIp = `198.18.${ipSeed}.9`;
let eventsRateLimited = false;
for (let i = 0; i < 8; i++) {
  const res = await request('POST', '/api/events', {
    body: { events: Array.from({ length: 20 }, () => ({ event: 'view_head', head_slug: 'red-001' })) },
    headers: { 'X-Forwarded-For': eventsRateIp }
  });
  if (res.status === 429) { eventsRateLimited = true; break; }
}
check('POST /api/events aplica rate limit (429)', eventsRateLimited, eventsRateLimited);

// limpieza
await delReq(`/api/admin/heads/${statsHeadId}`, adminCookie);
await delReq('/api/me', f6VisitorCookie);

// ---------------------------------------------------------------------------
// F7 · Estructura multilingüe NO / EN (fallback limpio)
// ---------------------------------------------------------------------------
const i18nHead = await post('/api/admin/heads', {
  name: `F7 i18n ${runId}`, region: 'knaben', latitude: 58.67, longitude: 7.08, published: true,
  hint: 'Norsk hint', description: 'Norsk historie', hint_en: 'English hint', story_en: 'English story'
}, adminCookie);
const i18nHeadId = i18nHead.json?.head?.id;
const i18nSlug = i18nHead.json?.head?.slug;
check('admin guarda hint_en/story_en', i18nHead.status === 201 && i18nHead.json?.head?.hint_en === 'English hint' && i18nHead.json?.head?.story_en === 'English story', i18nHead.json?.head);

const enList = await get('/api/heads?lang=en&limit=1000');
const enHead = (enList.json?.heads || []).find(head => head.slug === i18nSlug);
check('GET /api/heads?lang=en devuelve la traducción', Boolean(enHead) && enHead.hint === 'English hint' && enHead.story === 'English story' && enHead.description === 'English story', enHead);
check('heads público no expone columnas _en', Boolean(enHead) && !('hint_en' in enHead) && !('story_en' in enHead), enHead && Object.keys(enHead));

const noList = await get('/api/heads?limit=1000');
const noHead = (noList.json?.heads || []).find(head => head.slug === i18nSlug);
check('GET /api/heads sin lang devuelve noruego', Boolean(noHead) && noHead.hint === 'Norsk hint' && noHead.story === 'Norsk historie', noHead);

const enOne = await get(`/api/heads/${i18nSlug}?lang=en`);
check('GET /api/heads/{slug}?lang=en traduce', enOne.status === 200 && enOne.json?.head?.hint === 'English hint' && enOne.json?.head?.story === 'English story', enOne.json?.head);

const plainHead = await post('/api/admin/heads', { name: `F7 plain ${runId}`, region: 'knaben', latitude: 58.68, longitude: 7.09, published: true, hint: 'Bare norsk', description: 'Bare norsk historie' }, adminCookie);
const plainId = plainHead.json?.head?.id;
const plainSlug = plainHead.json?.head?.slug;
const plainEn = await get(`/api/heads/${plainSlug}?lang=en`);
check('fallback automático a noruego sin traducción', plainEn.status === 200 && plainEn.json?.head?.hint === 'Bare norsk' && plainEn.json?.head?.story === 'Bare norsk historie', plainEn.json?.head);

const adminHeads = await get('/api/admin/heads', adminCookie);
const adminI18n = (adminHeads.json?.heads || []).find(head => head.id === i18nHeadId);
check('admin muestra hint_en/story_en', Boolean(adminI18n) && adminI18n.hint_en === 'English hint' && adminI18n.story_en === 'English story', adminI18n);

// Preferencia de idioma del usuario.
const f7User = await post('/api/auth/register', { email: `f7-${runId}@example.com`, password: 'f7-pass-1' });
const f7Cookie = sessionCookie(f7User.setCookie);
const pref = await post('/api/auth/preferences', { preferred_lang: 'en' }, f7Cookie);
check('POST /auth/preferences guarda en', pref.status === 200 && pref.json?.preferred_lang === 'en', pref.json);
const mePref = await get('/api/me', f7Cookie);
check('GET /me devuelve preferred_lang', mePref.status === 200 && mePref.json?.user?.preferred_lang === 'en', mePref.json?.user?.preferred_lang);
const badPref = await post('/api/auth/preferences', { preferred_lang: 'xx' }, f7Cookie);
check('preferences valida idioma (422)', badPref.status === 422, badPref.status);
const prefNoAuth = await post('/api/auth/preferences', { preferred_lang: 'en' });
check('preferences sin sesión 401', prefNoAuth.status === 401, prefNoAuth.status);
const noPref = await post('/api/auth/preferences', { preferred_lang: 'no' }, f7Cookie);
check('preferences vuelve a no', noPref.status === 200 && noPref.json?.preferred_lang === 'no', noPref.json);

// limpieza
await delReq(`/api/admin/heads/${i18nHeadId}`, adminCookie);
await delReq(`/api/admin/heads/${plainId}`, adminCookie);
await delReq('/api/me', f7Cookie);

// ---------------------------------------------------------------------------
// F8 · Ajustes de módulos + puerta de piloto + backup portable
// ---------------------------------------------------------------------------
const settingsNoAuth = await get('/api/admin/settings');
check('admin settings sin sesión 401', settingsNoAuth.status === 401, settingsNoAuth.status);
const settingsArtist = await get('/api/admin/settings', artistCookie);
check('admin settings con artist 403', settingsArtist.status === 403, settingsArtist.status);
const settingsHelper = await get('/api/admin/settings', helperCookie);
check('admin settings con helper 403', settingsHelper.status === 403, settingsHelper.status);
const settingsAdmin = await get('/api/admin/settings', adminCookie);
check('admin settings con admin 200', settingsAdmin.status === 200 && Boolean(settingsAdmin.json?.settings?.features), settingsAdmin.status);
const putSettingsArtist = await put('/api/admin/settings', { features: { reviews: false } }, artistCookie);
check('PUT settings con artist 403', putSettingsArtist.status === 403, putSettingsArtist.status);

const putSettings = await put('/api/admin/settings', {
  pilot_code: 'F8CODE',
  features: { reviews: false, achievements: true, push: true, stats: true, i18n: true }
}, adminCookie);
check('PUT settings admin 200', putSettings.status === 200 && putSettings.json?.settings?.features?.reviews === false, putSettings.json?.settings?.features);
const configAfter = await get('/api/config');
check('GET /api/config refleja features', configAfter.status === 200 && configAfter.json?.features?.reviews === false, configAfter.json);
check('GET /api/config no expone pilot_code', !/pilot_code/.test(configAfter.text || ''), (configAfter.text || '').slice(0, 80));

// Activar la puerta de piloto.
const gateOn = await put('/api/admin/settings', { pilot_gate_enabled: true }, adminCookie);
check('activar puerta de piloto', gateOn.status === 200 && gateOn.json?.settings?.pilot_gate_enabled === true, gateOn.json?.settings?.pilot_gate_enabled);
const gatedHeads = await get('/api/heads');
check('GET /api/heads bloqueado con piloto cerrado', gatedHeads.status === 403 && gatedHeads.json?.error?.code === 'pilot_locked', { status: gatedHeads.status, json: gatedHeads.json });
check('piloto cerrado añade X-Robots-Tag', /noindex/.test(gatedHeads.robots || ''), gatedHeads.robots);
const gatedAchievements = await get('/api/achievements');
check('GET /api/achievements bloqueado con piloto cerrado', gatedAchievements.status === 403, gatedAchievements.status);
const gatedEvents = await post('/api/events', { events: [{ event: 'view_head' }] });
check('POST /api/events bloqueado con piloto cerrado', gatedEvents.status === 403, gatedEvents.status);
const gatedHealth = await get('/api/health');
check('GET /api/health sigue accesible', gatedHealth.status === 200 && gatedHealth.json?.ok === true, gatedHealth.status);

// Desbloqueo real con cookie hh_pilot.
const wrongUnlock = await post('/api/pilot/unlock', { code: 'NOPE' });
check('unlock con código incorrecto 403', wrongUnlock.status === 403, wrongUnlock.status);
const pilotSession = await post('/api/pilot/unlock', { code: 'F8CODE' });
const pilotMatch = /(hh_pilot=[^;]+)/.exec(pilotSession.setCookie || '');
const pilotCookie = pilotMatch ? pilotMatch[1] : '';
check('unlock con código correcto 200 + cookie', pilotSession.status === 200 && pilotSession.json?.unlocked === true && Boolean(pilotCookie), { status: pilotSession.status, setCookie: (pilotSession.setCookie || '').slice(0, 60) });
const headsWithPilot = await request('GET', '/api/heads', { cookie: pilotCookie });
check('GET /api/heads desbloqueado con cookie hh_pilot', headsWithPilot.status === 200, headsWithPilot.status);

// Restaurar el estado abierto.
const restoreSettings = await put('/api/admin/settings', {
  pilot_gate_enabled: false,
  pilot_code: 'FLEKKEFJORD2026',
  features: { reviews: true, achievements: true, push: true, stats: true, i18n: true }
}, adminCookie);
check('restaurar estado abierto', restoreSettings.status === 200 && restoreSettings.json?.settings?.pilot_gate_enabled === false, restoreSettings.json?.settings?.pilot_gate_enabled);
const openAgain = await get('/api/heads');
check('GET /api/heads abierto tras restaurar', openAgain.status === 200, openAgain.status);
const configOpen = await get('/api/config');
check('config vuelve a abierto y con módulos', configOpen.json?.pilot_gate_enabled === false && configOpen.json?.features?.reviews === true, configOpen.json);

// Backup portable (sin mysqldump) en modo --dry-run.
const backup = spawnSync(phpBin, ['-c', 'tools\\php\\php.ini', 'bin/backup-cron.php', '--dry-run'], { encoding: 'utf8' });
let backupJson = null;
try { backupJson = JSON.parse((backup.stdout || '').trim()); } catch {}
check('backup-cron --dry-run funciona', backup.status === 0 && backupJson?.ok === true && backupJson.dry_run === true && backupJson.tables >= 10, { status: backup.status, stdout: (backup.stdout || '').slice(0, 200) });

// --- resumen ---
if (failures > 0) {
  console.error('\n' + failures + ' fallo(s) de la API');
  process.exit(1);
}
console.log('\nAPI OK · ' + BASE);


