// Verificación de la API (F0 + F1 + F2 + F2.5 + F3 + F4) contra el entorno local ya arrancado.
// Uso: node scripts/verify-api.mjs   (requiere `scripts/local-env.ps1 start`)
import { spawnSync } from 'node:child_process';
import { generateKeyPairSync, randomBytes, randomUUID } from 'node:crypto';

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
const patch = (path, body, cookie) => request('PATCH', path, { body, cookie });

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
check('login superadmin (seed, antiguo admin) con rol superadmin', adminLogin.status === 200 && adminLogin.json?.user?.role === 'superadmin' && adminLogin.json?.capabilities?.admin === true, { status: adminLogin.status, user: adminLogin.json?.user });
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

// ---------------------------------------------------------------------------
// F19 · Jerarquía de 5 roles, gestión de usuarios y telemetría App vs HTML
// ---------------------------------------------------------------------------
const f19HeadId = heads.json.heads[0].id;
const pilotSeed = await post('/api/auth/login', { email: 'pilot@jernhoder.local', password: 'jernhoder-pilot' });
const pilotSeedCookie = sessionCookie(pilotSeed.setCookie);
const userSeed = await post('/api/auth/login', { email: 'user@jernhoder.local', password: 'jernhoder-user' });
const userSeedCookie = sessionCookie(userSeed.setCookie);
check('login pilot (seed) con rol pilot', pilotSeed.status === 200 && pilotSeed.json?.user?.role === 'pilot', pilotSeed.status);
check('login user (seed) con rol user', userSeed.status === 200 && userSeed.json?.user?.role === 'user', userSeed.status);

// --- Matriz de roles: /auth/me, capacidades y accesos ---
const anonMe = await get('/api/auth/me');
check('GET /api/auth/me sin sesión: anónimo limpio', anonMe.status === 200 && anonMe.json?.authenticated === false && anonMe.json?.role === null && anonMe.json?.capabilities?.admin === false, anonMe.json);
const adminMe = await get('/api/auth/me', adminCookie);
check('GET /api/auth/me superadmin: rol + capacidades', adminMe.status === 200 && adminMe.json?.role === 'superadmin' && adminMe.json?.capabilities?.admin === true && adminMe.json?.capabilities?.field_mode === true && adminMe.json?.capabilities?.catalog_edit === true, adminMe.json);
const artistMe = await get('/api/auth/me', artistCookie);
check('GET /api/auth/me artist: campo y catálogo, sin admin', artistMe.json?.role === 'artist' && artistMe.json?.capabilities?.field_mode === true && artistMe.json?.capabilities?.catalog_edit === true && artistMe.json?.capabilities?.admin === false, artistMe.json);
const helperMe = await get('/api/auth/me', helperCookie);
check('GET /api/auth/me helper: campo y bypass, sin catálogo directo', helperMe.json?.role === 'helper' && helperMe.json?.capabilities?.field_mode === true && helperMe.json?.capabilities?.catalog_edit === false && helperMe.json?.capabilities?.admin === false, helperMe.json);
const pilotMe = await get('/api/auth/me', pilotSeedCookie);
check('GET /api/auth/me pilot: bypass de piloto, sin campo ni admin', pilotMe.json?.role === 'pilot' && pilotMe.json?.capabilities?.bypass_pilot === true && pilotMe.json?.capabilities?.field_mode === false && pilotMe.json?.capabilities?.admin === false, pilotMe.json);
const userMe = await get('/api/auth/me', userSeedCookie);
check('GET /api/auth/me user: sin bypass ni panel', userMe.json?.role === 'user' && userMe.json?.capabilities?.bypass_pilot === false && userMe.json?.capabilities?.admin === false && userMe.json?.capabilities?.field_mode === false, userMe.json);

// --- Gestión de usuarios: solo superadmin ---
const usersNoAuth = await get('/api/admin/users');
check('GET /api/admin/users sin sesión 401', usersNoAuth.status === 401, usersNoAuth.status);
for (const [label, cookie] of [['artist', artistCookie], ['helper', helperCookie], ['pilot', pilotSeedCookie], ['user', userSeedCookie]]) {
  const denied = await get('/api/admin/users', cookie);
  check(`GET /api/admin/users con ${label} → 403`, denied.status === 403 && denied.json?.error?.code === 'forbidden', denied.status);
}
const usersBase = await get('/api/admin/users', adminCookie);
check('GET /api/admin/users superadmin: total, desglose 5 roles y listado', usersBase.status === 200
  && typeof usersBase.json?.total === 'number'
  && ['superadmin', 'artist', 'helper', 'pilot', 'user'].every(role => typeof usersBase.json?.by_role?.[role] === 'number')
  && Array.isArray(usersBase.json?.users) && usersBase.json.users.some(u => u.email === 'admin@jernhoder.local' && u.role === 'superadmin'), usersBase.status);
check('listado de usuarios trae métricas y modo', usersBase.json.users.every(u => 'found_synced' in u && 'days_active' in u && 'usage_minutes' in u && ['Solo App', 'Solo HTML', 'App + HTML', 'Sin actividad'].includes(u.mode)), usersBase.json.users?.[0]);

// --- Protección del último superadmin activo ---
const adminId = adminLogin.json.user.id;
const demoteLast = await patch(`/api/admin/users/${adminId}/role`, { role: 'artist' }, adminCookie);
check('degradar al último superadmin → 409 last_superadmin', demoteLast.status === 409 && demoteLast.json?.error?.code === 'last_superadmin', { status: demoteLast.status, json: demoteLast.json });
const deleteLast = await delReq(`/api/admin/users/${adminId}`, adminCookie);
check('borrar al último superadmin → 409 last_superadmin', deleteLast.status === 409 && deleteLast.json?.error?.code === 'last_superadmin', { status: deleteLast.status, json: deleteLast.json });
const adminStill = await get('/api/auth/me', adminCookie);
check('el último superadmin sigue activo y con rol superadmin', adminStill.json?.role === 'superadmin' && adminStill.json?.capabilities?.admin === true, adminStill.json?.role);
const demoteLastPost = await post(`/api/admin/users/${adminId}/role`, { role: 'helper' }, adminCookie);
check('POST role tampoco degrada al último superadmin', demoteLastPost.status === 409, demoteLastPost.status);

// --- Alta de usuarios desde admin (validación + hash + rol) ---
const f19Email = `f19-cascade-${runId}@example.com`;
const f19Password = 'f19-pass-1234';
const createUser = await post('/api/admin/users', { name: 'F19 Cascade', email: f19Email, password: f19Password, role: 'helper' }, adminCookie);
const f19UserId = createUser.json?.user?.id;
check('POST /api/admin/users crea usuario (201) con rol helper', createUser.status === 201 && createUser.json?.user?.role === 'helper' && createUser.json?.user?.id > 0, { status: createUser.status, json: createUser.json });
const dupUser = await post('/api/admin/users', { name: 'F19 Dup', email: f19Email, password: 'otra-pass-123', role: 'user' }, adminCookie);
check('POST /api/admin/users email duplicado → 409', dupUser.status === 409 && dupUser.json?.error?.code === 'email_taken', dupUser.status);
const badRole = await post('/api/admin/users', { name: 'F19 Bad', email: `f19-bad-${runId}@example.com`, password: 'f19-pass-1234', role: 'admin' }, adminCookie);
check('POST /api/admin/users rol inválido → 422', badRole.status === 422 && badRole.json?.error?.code === 'validation_failed', badRole.status);
const weakPass = await post('/api/admin/users', { name: 'F19 Weak', email: `f19-weak-${runId}@example.com`, password: 'corta', role: 'user' }, adminCookie);
check('POST /api/admin/users contraseña corta → 422', weakPass.status === 422, weakPass.status);
const badEmail = await post('/api/admin/users', { name: 'F19 Mail', email: 'no-es-email', password: 'f19-pass-1234', role: 'user' }, adminCookie);
check('POST /api/admin/users email inválido → 422', badEmail.status === 422, badEmail.status);

// --- Cambio de rol (PATCH y POST) ---
const rolePatch = await patch(`/api/admin/users/${f19UserId}/role`, { role: 'pilot' }, adminCookie);
check('PATCH /admin/users/{id}/role cambia helper → pilot', rolePatch.status === 200 && rolePatch.json?.user?.role === 'pilot', rolePatch.json);
const rolePost = await post(`/api/admin/users/${f19UserId}/role`, { role: 'user' }, adminCookie);
check('POST /admin/users/{id}/role cambia pilot → user', rolePost.status === 200 && rolePost.json?.user?.role === 'user', rolePost.json);
const badRoleChange = await patch(`/api/admin/users/${f19UserId}/role`, { role: 'dios' }, adminCookie);
check('cambio de rol inválido → 422', badRoleChange.status === 422, badRoleChange.status);
const roleArtistForbidden = await patch(`/api/admin/users/${f19UserId}/role`, { role: 'artist' }, artistCookie);
check('artist no puede cambiar roles → 403', roleArtistForbidden.status === 403, roleArtistForbidden.status);
const auditF19 = await get('/api/admin/audit', adminCookie);
const f19AuditActions = (auditF19.json?.entries || []).map(entry => entry.action);
check('auditoría registra alta y cambio de rol', f19AuditActions.includes('user.create') && f19AuditActions.includes('user.role'), f19AuditActions.slice(0, 8));

// --- Matriz de permisos de catálogo/propuestas/estadísticas/ajustes ---
const statsArtist = await get('/api/admin/stats', artistCookie);
check('GET /admin/stats con artist → 403 (solo superadmin)', statsArtist.status === 403, statsArtist.status);
const statsHelper = await get('/api/admin/stats', helperCookie);
check('GET /admin/stats con helper → 403', statsHelper.status === 403, statsHelper.status);
const statsPilot = await get('/api/admin/stats', pilotSeedCookie);
check('GET /admin/stats con pilot → 403', statsPilot.status === 403, statsPilot.status);
const statsUserDenied = await get('/api/admin/stats', userSeedCookie);
check('GET /admin/stats con user → 403', statsUserDenied.status === 403, statsUserDenied.status);

const artistCreate = await post('/api/admin/heads', { name: `F19 artist ${runId}`, region: 'knaben', zone: 'Knaben', latitude: 58.42, longitude: 6.92, published: false }, artistCookie);
const artistHeadId = artistCreate.json?.head?.id;
check('artist crea escultura directamente (201)', artistCreate.status === 201 && artistHeadId > 0, artistCreate.status);
const artistUpdate = await put(`/api/admin/heads/${artistHeadId}`, { hint: 'Pista F19', latitude: 58.421, longitude: 6.921 }, artistCookie);
check('artist edita coordenadas/textos (200)', artistUpdate.status === 200 && artistUpdate.json?.head?.hint === 'Pista F19' && Number(artistUpdate.json?.head?.latitude) === 58.421, artistUpdate.status);
const artistPhotoGood = await put(`/api/admin/heads/${artistHeadId}`, { hint: 'Pista F19' }, artistCookie);
check('artist mantiene edición tras cambios parciales', artistPhotoGood.status === 200, artistPhotoGood.status);
const artistDelete = await delReq(`/api/admin/heads/${artistHeadId}`, artistCookie);
check('artist borra (soft delete) su obra de prueba', artistDelete.status === 200 && artistDelete.json?.deleted === true, artistDelete.status);

const f19_helperHeads = await get('/api/admin/heads', helperCookie);
check('helper sigue sin acceso directo a cabezas (403)', f19_helperHeads.status === 403, f19_helperHeads.status);
const helperUserAdmin = await post('/api/admin/users', { name: 'No', email: 'no@example.com', password: 'no-pass-1234', role: 'user' }, helperCookie);
check('helper no puede crear usuarios (403)', helperUserAdmin.status === 403, helperUserAdmin.status);
const helperProposal = await post('/api/helper/proposals', { type: 'report', head_id: f19HeadId, note: 'F19 reporte de campo' }, helperCookie);
check('helper envía propuesta de campo (201)', helperProposal.status === 201 && helperProposal.json?.proposal?.status === 'pending', helperProposal.status);
const pilotHeads = await get('/api/admin/heads', pilotSeedCookie);
check('pilot no accede al catálogo admin (403)', pilotHeads.status === 403, pilotHeads.status);
const pilotProposal = await post('/api/helper/proposals', { type: 'report', head_id: f19HeadId, note: 'F19 pilot' }, pilotSeedCookie);
check('pilot no puede proponer en Modo Campo (403)', pilotProposal.status === 403, pilotProposal.status);
const userProposal = await post('/api/helper/proposals', { type: 'report', head_id: f19HeadId, note: 'F19 user' }, userSeedCookie);
check('user no puede proponer en Modo Campo (403)', userProposal.status === 403, userProposal.status);
const pilotSettings = await get('/api/admin/settings', pilotSeedCookie);
check('pilot no accede a ajustes del sistema (403)', pilotSettings.status === 403, pilotSettings.status);
const pilotDeleteHead = await delReq(`/api/admin/heads/${reviewHeadId}`, pilotSeedCookie);
check('pilot no puede borrar obras oficiales (403)', pilotDeleteHead.status === 403, pilotDeleteHead.status);

// --- Bypass de pilot_gate por rol (con la puerta cerrada de verdad) ---
const gateF19 = await put('/api/admin/settings', { pilot_gate_enabled: true }, adminCookie);
check('F19: activar pilot_gate con superadmin', gateF19.status === 200 && gateF19.json?.settings?.pilot_gate_enabled === true, gateF19.status);
const gatedAnon = await get('/api/heads');
const gatedUser = await get('/api/heads', userSeedCookie);
const gatedPilot = await get('/api/heads', pilotSeedCookie);
const gatedPilotCfg = await request('GET', '/api/config', { cookie: pilotSeedCookie });
const gatedUserCfg = await request('GET', '/api/config', { cookie: userSeedCookie });
const gatedHelper = await get('/api/heads', helperCookie);
const gatedArtist = await get('/api/heads', artistCookie);
const gatedSuper = await get('/api/heads', adminCookie);
check('pilot_gate cerrado: anónimo 403', gatedAnon.status === 403 && gatedAnon.json?.error?.code === 'pilot_locked', gatedAnon.status);
check('pilot_gate cerrado: user 403', gatedUser.status === 403, gatedUser.status);
check('pilot_gate cerrado: pilot 200 (bypass automático)', gatedPilot.status === 200, gatedPilot.status);
check('pilot_gate cerrado: helper 200 (bypass automático)', gatedHelper.status === 200, gatedHelper.status);
check('pilot_gate cerrado: artist 200 (bypass automático)', gatedArtist.status === 200, gatedArtist.status);
check('pilot_gate cerrado: superadmin 200', gatedSuper.status === 200, gatedSuper.status);
check('/config refleja pilot_unlocked y rol para pilot/user', gatedPilotCfg.json?.pilot_unlocked === true && gatedPilotCfg.json?.role === 'pilot' && gatedUserCfg.json?.pilot_unlocked === false && gatedUserCfg.json?.role === 'user', { pilot: gatedPilotCfg.json, user: gatedUserCfg.json });
const gatedMePilot = await get('/api/auth/me', pilotSeedCookie);
check('/auth/me pilot con puerta cerrada: pilot_unlocked=true', gatedMePilot.json?.pilot_unlocked === true && gatedMePilot.json?.role === 'pilot', gatedMePilot.json);
const telemetryGated = await request('POST', '/api/telemetry', { body: { device_id: randomUUID(), mode: 'html', active_seconds: 1 } });
check('POST /api/telemetry sigue siendo público con pilot_gate cerrado', telemetryGated.status === 200, telemetryGated.status);
const gateRestoreF19 = await put('/api/admin/settings', { pilot_gate_enabled: false }, adminCookie);
check('F19: restaurar pilot_gate abierto', gateRestoreF19.status === 200 && gateRestoreF19.json?.settings?.pilot_gate_enabled === false, gateRestoreF19.status);

// --- Telemetría vinculada al usuario + modos en la gestión ---
const f19Login = await post('/api/auth/login', { email: f19Email, password: f19Password });
const f19Cookie = sessionCookie(f19Login.setCookie);
check('usuario creado desde admin puede iniciar sesión', f19Login.status === 200 && f19Login.json?.user?.role === 'user' && Boolean(f19Cookie), f19Login.status);

// Datos para la cascada: hallazgo, bucketlist, ajustes, valoración, código FH y telemetría.
const cascadeSync = await post('/api/sync', {
  visits: [{ head_slug: 'red-001', source: 'manual', found_at: new Date().toISOString() }],
  bucketlist: [{ client_id: `f19-${runId}`, title: 'F19 bucket item', done: false }],
  user_settings: { auto_hints: true, f19: true }
}, f19Cookie);
check('sync del usuario F19 guarda hallazgo y bucketlist', cascadeSync.status === 200 && (cascadeSync.json?.visits || []).some(v => v.head_slug === 'red-001') && (cascadeSync.json?.bucketlist || []).length >= 1, cascadeSync.status);
const cascadeTransfer = await post('/api/transfer/create', { visits: [{ head_slug: 'red-001', found_at: new Date().toISOString() }] }, f19Cookie);
const cascadeCode = cascadeTransfer.json?.code;
check('usuario F19 crea código FH-XXXX (201)', cascadeTransfer.status === 201 && Boolean(cascadeCode), cascadeTransfer.status);
const cascadeReview = await request('POST', '/api/reviews', {
  body: { head_slug: 'red-001', ratings: { area: 5, difficulty: 3, accessibility: 4, distance: 2 } },
  headers: { 'X-Forwarded-For': `203.0.${ipSeed}.77` },
  cookie: f19Cookie
});
const cascadeReviewId = cascadeReview.json?.review?.id;
check('usuario F19 crea valoración', cascadeReview.status === 201 && Boolean(cascadeReviewId), cascadeReview.status);
const f19Device = randomUUID();
const cascadePulse = await request('POST', '/api/telemetry', { body: { device_id: f19Device, mode: 'app', active_seconds: 60, installed: true }, cookie: f19Cookie });
check('pulso de telemetría con sesión vincula usuario y modo', cascadePulse.status === 200 && cascadePulse.json?.recorded?.user_linked === true && cascadePulse.json?.recorded?.mode === 'app', cascadePulse.json);

const f19UserRow = (await get(`/api/admin/users?query=${encodeURIComponent(f19Email)}`, adminCookie)).json?.users?.[0];
check('gestión de usuarios: hallazgos, días, tiempo y modo Solo App', Boolean(f19UserRow)
  && f19UserRow.found_synced >= 1 && f19UserRow.days_active >= 1 && f19UserRow.active_seconds >= 60
  && f19UserRow.mode === 'Solo App' && f19UserRow.mode_key === 'app', f19UserRow);
const filteredHelper = await get('/api/admin/users?role=helper', adminCookie);
check('filtro por rol helper devuelve solo helper', filteredHelper.status === 200 && (filteredHelper.json?.users || []).every(u => u.role === 'helper') && (filteredHelper.json?.users || []).length >= 1, filteredHelper.status);
const filteredQuery = await get(`/api/admin/users?query=${encodeURIComponent(f19Email)}&role=pilot`, adminCookie);
check('filtro texto + rol combinados', filteredQuery.status === 200 && (filteredQuery.json?.users || []).length === 0, filteredQuery.status);
const noneEmail = `f19-none-${runId}@example.com`;
const noneCreate = await post('/api/admin/users', { name: 'F19 Sin Actividad', email: noneEmail, password: 'f19-pass-1234', role: 'user' }, adminCookie);
check('alta de usuario sin telemetría', noneCreate.status === 201 && noneCreate.json?.user?.id > 0, noneCreate.status);
const noActivityUser = (await get(`/api/admin/users?query=${encodeURIComponent(noneEmail)}`, adminCookie)).json?.users?.[0];
check('usuario sin telemetría → modo Sin actividad', noActivityUser && noActivityUser.mode === 'Sin actividad' && noActivityUser.days_active === 0 && noActivityUser.mode_key === 'none', noActivityUser);
const delNone = await delReq(`/api/admin/users/${noneCreate.json.user.id}`, adminCookie);
check('limpieza: usuario sin actividad borrado', delNone.status === 200 && delNone.json?.deleted === true, delNone.status);

// --- Resto de modos: Solo HTML y App + HTML ---
async function createF19User(suffix, role = 'user') {
  const email = `f19-${suffix}-${runId}@example.com`;
  const created = await post('/api/admin/users', { name: `F19 ${suffix}`, email, password: 'f19-pass-1234', role }, adminCookie);
  return { email, id: created.json?.user?.id, status: created.status };
}
const htmlUser = await createF19User('html');
const htmlLogin = await post('/api/auth/login', { email: htmlUser.email, password: 'f19-pass-1234' });
const htmlPulse = await request('POST', '/api/telemetry', { body: { device_id: randomUUID(), mode: 'html', active_seconds: 20 }, cookie: sessionCookie(htmlLogin.setCookie) });
const htmlRow = (await get(`/api/admin/users?query=${encodeURIComponent(htmlUser.email)}`, adminCookie)).json?.users?.[0];
check('modo Solo HTML detectado en gestión de usuarios', htmlPulse.status === 200 && htmlRow?.mode === 'Solo HTML' && htmlRow?.mode_key === 'html', htmlRow);
const bothUser = await createF19User('both');
const bothLogin = await post('/api/auth/login', { email: bothUser.email, password: 'f19-pass-1234' });
const bothCookie = sessionCookie(bothLogin.setCookie);
const bothDevice = randomUUID();
await request('POST', '/api/telemetry', { body: { device_id: bothDevice, mode: 'app', active_seconds: 10, installed: true }, cookie: bothCookie });
await request('POST', '/api/telemetry', { body: { device_id: bothDevice, mode: 'html', active_seconds: 10 }, cookie: bothCookie });
const bothRow = (await get(`/api/admin/users?query=${encodeURIComponent(bothUser.email)}`, adminCookie)).json?.users?.[0];
check('modo App + HTML detectado en gestión de usuarios', bothRow?.mode === 'App + HTML' && bothRow?.mode_key === 'both' && bothRow?.active_seconds >= 20, bothRow);

// --- Borrado atómico en cascada ---
const statsBeforeDelete = (await get('/api/admin/stats', adminCookie)).json;
const reviewsBeforeDelete = await get('/api/admin/reviews?status=approved', adminCookie);
const hadReview = (reviewsBeforeDelete.json?.reviews || []).some(r => r.id === cascadeReviewId);
const deleteCascade = await delReq(`/api/admin/users/${f19UserId}`, adminCookie);
check('DELETE /admin/users/{id} borra usuario y devuelve cascada', deleteCascade.status === 200 && deleteCascade.json?.deleted === true, { status: deleteCascade.status, json: deleteCascade.json });
const cascaded = deleteCascade.json?.cascaded || {};
check('cascada borra sesiones, hallazgos, valoraciones, bucketlist, ajustes, consentimientos y códigos FH', cascaded.sessions >= 1 && cascaded.visits >= 1 && cascaded.reviews >= 1 && cascaded.bucketlist >= 1 && cascaded.user_settings >= 1 && cascaded.consents >= 1 && cascaded.transfer_codes >= 1, cascaded);
check('cascada desvincula telemetría (dispositivo y uso)', cascaded.telemetry_devices_unlinked >= 1 && cascaded.telemetry_usage_unlinked >= 1, cascaded);
const auditDelete = await get('/api/admin/audit', adminCookie);
check('auditoría registra user.delete del usuario borrado', (auditDelete.json?.entries || []).some(e => e.action === 'user.delete' && Number(e.entity_id) === f19UserId), (auditDelete.json?.entries || []).slice(0, 5));
const oldCookieMe = await get('/api/auth/me', f19Cookie);
check('sesión del usuario borrado deja de valer (401)', oldCookieMe.status === 401 || oldCookieMe.json?.authenticated === false, { status: oldCookieMe.status, auth: oldCookieMe.json?.authenticated });
const relogin = await post('/api/auth/login', { email: f19Email, password: f19Password });
check('usuario borrado ya no puede iniciar sesión (401)', relogin.status === 401, relogin.status);
const goneUser = await get(`/api/admin/users?query=${encodeURIComponent(f19Email)}`, adminCookie);
check('usuario borrado desaparece de /admin/users', (goneUser.json?.users || []).length === 0, goneUser.json?.users);
const claimGone = await post('/api/transfer/claim', { code: cascadeCode });
check('código FH-XXXX del usuario borrado ya no se puede canjear', claimGone.status === 404, claimGone.status);
const reviewsAfterDelete = await get('/api/admin/reviews?status=approved', adminCookie);
check('valoración del usuario borrado eliminada', hadReview && !(reviewsAfterDelete.json?.reviews || []).some(r => r.id === cascadeReviewId), { hadReview, id: cascadeReviewId });
const publicReviewsAfter = await get('/api/heads/red-001/reviews');
check('media pública de la cabeza recalculada tras borrar la valoración', !(publicReviewsAfter.json?.reviews || []).some(r => r.id === cascadeReviewId)
  && publicReviewsAfter.status === 200, { count: publicReviewsAfter.json?.count, id: cascadeReviewId });
const statsAfterDelete = (await get('/api/admin/stats', adminCookie)).json;
check('hallazgos sincronizados bajan con el borrado en cascada', statsAfterDelete?.totals?.found === Number(statsBeforeDelete?.totals?.found || 0) - 1, { before: statsBeforeDelete?.totals?.found, after: statsAfterDelete?.totals?.found });
check('tiempo/días de usuario desvinculados al borrar (active_users baja)', Number(statsAfterDelete?.usage?.active_users || 0) === Number(statsBeforeDelete?.usage?.active_users || 0) - 1, { before: statsBeforeDelete?.usage?.active_users, after: statsAfterDelete?.usage?.active_users });
const pulseAfterDelete = await request('POST', '/api/telemetry', { body: { device_id: f19Device, mode: 'app', active_seconds: 5 }, cookie: f19Cookie });
check('dispositivo desvinculado: pulso posterior sin user_linked', pulseAfterDelete.status === 200 && pulseAfterDelete.json?.recorded?.user_linked === false, pulseAfterDelete.json?.recorded);

// Ruta POST /{id}/delete (alternativa) y limpieza de usuarios de prueba.
const delHtml = await post(`/api/admin/users/${htmlUser.id}/delete`, {}, adminCookie);
check('POST /admin/users/{id}/delete borra en cascada', delHtml.status === 200 && delHtml.json?.deleted === true, delHtml.status);
const delBoth = await delReq(`/api/admin/users/${bothUser.id}`, adminCookie);
check('DELETE /admin/users/{id} borra usuario de prueba', delBoth.status === 200 && delBoth.json?.deleted === true, delBoth.status);
const helperCantDelete = await delReq(`/api/admin/users/${bothUser.id}`, helperCookie);
check('helper no puede borrar usuarios (403)', helperCantDelete.status === 403, helperCantDelete.status);

// --- Telemetría pública: validación, acotado 0-300 y rate-limit ---
const badUuid = await request('POST', '/api/telemetry', { body: { device_id: 'no-uuid', mode: 'app', active_seconds: 10 } });
check('telemetry device_id inválido → 422', badUuid.status === 422 && badUuid.json?.error?.code === 'validation_failed', badUuid.status);
const badMode = await request('POST', '/api/telemetry', { body: { device_id: randomUUID(), mode: 'desktop', active_seconds: 10 } });
check('telemetry mode inválido → 422', badMode.status === 422, badMode.status);
const badActive = await request('POST', '/api/telemetry', { body: { device_id: randomUUID(), mode: 'html', active_seconds: 'mucho' } });
check('telemetry active_seconds no numérico → 422', badActive.status === 422, badActive.status);
const clampDevice = randomUUID();
const clampHigh = await request('POST', '/api/telemetry', { body: { device_id: clampDevice, mode: 'app', active_seconds: 999 } });
const clampLow = await request('POST', '/api/telemetry', { body: { device_id: clampDevice, mode: 'app', active_seconds: -5 } });
check('telemetry acota active_seconds a 0-300', clampHigh.json?.recorded?.active_seconds === 300 && clampLow.json?.recorded?.active_seconds === 0, { high: clampHigh.json?.recorded, low: clampLow.json?.recorded });
check('telemetry modo app implica instalación standalone', clampHigh.json?.recorded?.installed === true, clampHigh.json?.recorded);

// --- App vs HTML, instalaciones, tiempo, días y concurrencia (deltas medidos) ---
// Un usuario con telemetría viva para medir usuarios activos y media de días.
const statsUser = await createF19User('stats');
const statsLogin = await post('/api/auth/login', { email: statsUser.email, password: 'f19-pass-1234' });
const statsUserCookie = sessionCookie(statsLogin.setCookie);
await request('POST', '/api/telemetry', { body: { device_id: randomUUID(), mode: 'app', active_seconds: 30, installed: true }, cookie: statsUserCookie });
const statsBase = (await get('/api/admin/stats', adminCookie)).json;
const devA = randomUUID();
const devB = randomUUID();
const devC = randomUUID();
const devD = randomUUID();
const devE = randomUUID();
const pulses = [];
pulses.push(await request('POST', '/api/telemetry', { body: { device_id: devA, mode: 'app', active_seconds: 45, installed: true } }));
pulses.push(await request('POST', '/api/telemetry', { body: { device_id: devA, mode: 'app', active_seconds: 15 } }));
pulses.push(await request('POST', '/api/telemetry', { body: { device_id: devB, mode: 'html', active_seconds: 30 } }));
pulses.push(await request('POST', '/api/telemetry', { body: { device_id: devC, mode: 'html', active_seconds: 20, installed: true } }));
pulses.push(await request('POST', '/api/telemetry', { body: { device_id: devC, mode: 'html', active_seconds: 10 } }));
pulses.push(await request('POST', '/api/telemetry', { body: { device_id: devD, mode: 'html', active_seconds: 15 } }));
pulses.push(await request('POST', '/api/telemetry', { body: { device_id: devD, mode: 'app', active_seconds: 25 } }));
pulses.push(await request('POST', '/api/telemetry', { body: { device_id: devE, mode: 'app', active_seconds: 10 } }));
check('8 pulsos de telemetría aceptados (200)', pulses.every(p => p.status === 200), pulses.map(p => p.status));
const statsAfter = (await get('/api/admin/stats', adminCookie)).json;
const avhBefore = statsBase.app_vs_html;
const avhAfter = statsAfter.app_vs_html;
check('App vs HTML: dispositivos solo App (+2)', avhAfter.app_only_devices - avhBefore.app_only_devices === 2, { before: avhBefore.app_only_devices, after: avhAfter.app_only_devices });
check('App vs HTML: dispositivos solo HTML (+2)', avhAfter.html_only_devices - avhBefore.html_only_devices === 2, { before: avhBefore.html_only_devices, after: avhAfter.html_only_devices });
check('App vs HTML: dispositivos con ambas (+1)', avhAfter.both_devices - avhBefore.both_devices === 1, { before: avhBefore.both_devices, after: avhAfter.both_devices });
check('App vs HTML: instalada pero sigue abriendo HTML (+2)', avhAfter.installed_but_html - avhBefore.installed_but_html === 2, { before: avhBefore.installed_but_html, after: avhAfter.installed_but_html });
check('App vs HTML: porcentaje instalada-que-abre-HTML coherente', avhAfter.installed_but_html_pct === Math.round(avhAfter.installed_but_html / statsAfter.installations.total * 1000) / 10,
  { installed: statsAfter.installations.total, installedHtml: avhAfter.installed_but_html, pct: avhAfter.installed_but_html_pct });
check('instalaciones PWA: +4 dispositivos instalados', statsAfter.installations.total - statsBase.installations.total === 4, { before: statsBase.installations.total, after: statsAfter.installations.total });
check('sesiones App/HTML por delta (+2 app, +3 html)', avhAfter.app_sessions - avhBefore.app_sessions === 2 && avhAfter.html_sessions - avhBefore.html_sessions === 3, { app: [avhBefore.app_sessions, avhAfter.app_sessions], html: [avhBefore.html_sessions, avhAfter.html_sessions] });
const usageBefore = statsBase.usage;
const usageAfter = statsAfter.usage;
check('tiempo acumulado +170 s y sesiones +5', usageAfter.total_active_seconds - usageBefore.total_active_seconds === 170, { before: usageBefore.total_active_seconds, after: usageAfter.total_active_seconds });
check('media por sesión y por día coherentes', usageAfter.total_sessions - usageBefore.total_sessions === 5
  && usageAfter.avg_seconds_per_session === Math.round(usageAfter.total_active_seconds / usageAfter.total_sessions * 10) / 10
  && usageAfter.avg_seconds_per_day === Math.round(usageAfter.total_active_seconds / usageAfter.active_days * 10) / 10, { total: usageAfter.total_active_seconds, sessions: usageAfter.total_sessions, perSession: usageAfter.avg_seconds_per_session, perDay: usageAfter.avg_seconds_per_day });
check('días activos: media por usuario presente', usageAfter.active_users >= 1 && typeof usageAfter.avg_active_days_per_user === 'number' && usageAfter.avg_active_days_per_user >= 1, usageAfter);
const conc = statsAfter.concurrency;
check('concurrencia: online_now incluye los dispositivos recién pulsados (+5)', conc.online_now - statsBase.concurrency.online_now >= 5, { before: statsBase.concurrency.online_now, after: conc.online_now });
check('concurrencia: pico diario ≥ online_now y ventana 180 s', conc.peak_today >= conc.online_now && conc.window_seconds === 180 && conc.peak_all_time >= conc.peak_today, conc);
check('serie diaria de 14 días con campos completos', Array.isArray(statsAfter.daily) && statsAfter.daily.length === 14
  && statsAfter.daily.every(day => 'date' in day && 'active_users' in day && 'active_devices' in day && 'app_sessions' in day && 'html_sessions' in day && 'total_minutes' in day && 'peak_concurrent' in day), statsAfter.daily?.[0]);
const dailyToday = statsAfter.daily[statsAfter.daily.length - 1];
const dailyBefore = statsBase.daily[statsBase.daily.length - 1];
const todayUtc = new Date().toISOString().slice(0, 10);
check('serie diaria: hoy UTC con +5 dispositivos, +2 sesiones App y +3 HTML', dailyToday.date === todayUtc
  && dailyToday.active_devices - dailyBefore.active_devices === 5
  && dailyToday.app_sessions - dailyBefore.app_sessions === 2
  && dailyToday.html_sessions - dailyBefore.html_sessions === 3, { before: dailyBefore, after: dailyToday });
check('serie diaria: minutos totales (+170 s) y pico del día', Math.abs((dailyToday.total_minutes - dailyBefore.total_minutes) - 170 / 60) <= 0.11 && dailyToday.peak_concurrent >= 1, { before: dailyBefore, after: dailyToday });
check('stats conserva el resumen heredado (totals, top_visited, top_found)', Boolean(statsAfter.totals) && Array.isArray(statsAfter.top_visited) && Array.isArray(statsAfter.top_found), Object.keys(statsAfter));

// --- Rate limit de telemetría por dispositivo (heartbeat real ≈ 13/10 min; tope 40) ---
const rlDevice = randomUUID();
let rlOk = 0;
let rlBlocked = 0;
for (let i = 0; i < 45; i += 1) {
  const res = await request('POST', '/api/telemetry', {
    body: { device_id: rlDevice, mode: 'html', active_seconds: 0 }
  });
  if (res.status === 200) rlOk += 1;
  else if (res.status === 429) { rlBlocked = res.status; break; }
}
check('POST /api/telemetry aplica rate-limit por dispositivo (429 tras 40 pulsos/10 min)', rlOk === 40 && rlBlocked === 429, { ok: rlOk, blocked: rlBlocked });
const delStatsUser = await delReq(`/api/admin/users/${statsUser.id}`, adminCookie);
check('limpieza: usuario de estadísticas borrado', delStatsUser.status === 200 && delStatsUser.json?.deleted === true, delStatsUser.status);

// ---------------------------------------------------------------------------
// F19-b · Autoservicio GDPR: exportar mis datos y cerrar cuenta
// ---------------------------------------------------------------------------
const gdprEmail = `f19b-gdpr-${runId}@example.com`;
const gdprPass = 'f19b-pass-1234';
const gdprCreate = await post('/api/admin/users', { name: 'F19b GDPR', email: gdprEmail, password: gdprPass, role: 'user' }, adminCookie);
const gdprUserId = gdprCreate.json?.user?.id;
check('F19b: alta de usuario para GDPR', gdprCreate.status === 201 && gdprUserId > 0, gdprCreate.status);
const gdprLogin = await post('/api/auth/login', { email: gdprEmail, password: gdprPass });
const gdprCookie = sessionCookie(gdprLogin.setCookie);
check('F19b: login del usuario GDPR', gdprLogin.status === 200 && Boolean(gdprCookie), gdprLogin.status);
await post('/api/sync', {
  visits: [{ head_slug: 'red-001', source: 'manual', found_at: new Date().toISOString() }],
  bucketlist: [{ client_id: `f19b-${runId}`, title: 'F19b ønskeliste', meta: 'test', done: false }],
  user_settings: { auto_hints: true, gdpr: true }
}, gdprCookie);
const gdprReview = await request('POST', '/api/reviews', {
  body: { head_slug: 'red-001', ratings: { area: 5, difficulty: 3, accessibility: 4, distance: 2 }, note: 'F19b note' },
  headers: { 'X-Forwarded-For': `203.0.${ipSeed}.88` },
  cookie: gdprCookie
});
const gdprReviewId = gdprReview.json?.review?.id;
const gdprTransfer = await post('/api/transfer/create', { visits: [{ head_slug: 'red-001', found_at: new Date().toISOString() }] }, gdprCookie);
const gdprCode = gdprTransfer.json?.code;
const gdprDevice = randomUUID();
const gdprPulse = await request('POST', '/api/telemetry', { body: { device_id: gdprDevice, mode: 'app', active_seconds: 30, installed: true }, cookie: gdprCookie });
check('F19b: datos de prueba del usuario GDPR creados', gdprReview.status === 201 && gdprTransfer.status === 201 && gdprPulse.status === 200, { review: gdprReview.status, transfer: gdprTransfer.status, pulse: gdprPulse.status });

// --- GET /api/account/export ---
const exportNoAuth = await get('/api/account/export');
check('GET /api/account/export sin sesión → 401', exportNoAuth.status === 401, exportNoAuth.status);
const accountExport = await get('/api/account/export', gdprCookie);
const exportDate = new Date().toISOString().slice(0, 10);
check('GET /api/account/export descarga JSON con nombre jernhoder-data-YYYY-MM-DD.json', accountExport.status === 200
  && /application\/json/.test(accountExport.type || '')
  && (accountExport.disposition || '').includes(`attachment; filename="jernhoder-data-${exportDate}.json"`),
  { status: accountExport.status, type: accountExport.type, disposition: accountExport.disposition });
const exportJson = accountExport.json || {};
check('export incluye perfil completo sin secretos', exportJson.user?.id === gdprUserId && exportJson.user?.email === gdprEmail
  && exportJson.user?.name === 'F19b GDPR' && exportJson.user?.role === 'user'
  && Boolean(exportJson.user?.created_at) && 'last_seen_at' in (exportJson.user || {}), exportJson.user);
check('export no contiene hashes de contraseña, tokens ni hashes de IP', !/password_hash|passwordHash|validator_hash|session_selector|selector|ip_hash|token/i.test(accountExport.text || ''), (accountExport.text || '').slice(0, 160));
check('export incluye hallazgos (visits)', Array.isArray(exportJson.visits) && exportJson.visits.some(v => v.head_slug === 'red-001' && v.source === 'manual' && Boolean(v.found_at)), exportJson.visits?.slice(0, 2));
check('export incluye valoraciones (reviews) con ejes', Array.isArray(exportJson.reviews) && exportJson.reviews.some(r => r.id === gdprReviewId && r.head_slug === 'red-001' && r.ratings?.area === 5 && r.ratings?.distance === 2), exportJson.reviews?.slice(0, 2));
check('export incluye lista de deseos (bucketlist)', Array.isArray(exportJson.bucketlist) && exportJson.bucketlist.some(b => b.title === 'F19b ønskeliste' && b.client_id === `f19b-${runId}`), exportJson.bucketlist);
check('export incluye consentimientos', Array.isArray(exportJson.consents) && exportJson.consents.some(c => c.purpose === 'account' && c.granted === true), exportJson.consents);
check('export incluye dispositivos vinculados', Array.isArray(exportJson.devices) && exportJson.devices.some(d => d.device_id === gdprDevice && d.mode === 'app'), exportJson.devices);

// --- DELETE /api/account/delete: confirmación explícita ---
const wrongDelete = await delBody('/api/account/delete', { password: 'incorrecta' }, gdprCookie);
check('DELETE /api/account/delete con contraseña incorrecta → 403', wrongDelete.status === 403 && wrongDelete.json?.error?.code === 'invalid_confirmation', { status: wrongDelete.status, json: wrongDelete.json });
const missingDelete = await delReq('/api/account/delete', gdprCookie);
check('DELETE /api/account/delete sin confirmación → 403', missingDelete.status === 403, missingDelete.status);
const stillAlive = await get('/api/auth/me', gdprCookie);
check('tras confirmación fallida la cuenta sigue activa', stillAlive.status === 200 && stillAlive.json?.authenticated === true, stillAlive.status);

// Último superadmin: bloqueo 409 (DELETE y POST) con la contraseña correcta.
const adminSelfDelete = await delBody('/api/account/delete', { password: 'jernhoder-admin' }, adminCookie);
check('DELETE /api/account/delete del último superadmin → 409 last_superadmin', adminSelfDelete.status === 409 && adminSelfDelete.json?.error?.code === 'last_superadmin', { status: adminSelfDelete.status, json: adminSelfDelete.json });
const adminSelfDeletePost = await post('/api/account/delete', { password: 'jernhoder-admin' }, adminCookie);
check('POST /api/account/delete del último superadmin → 409 last_superadmin', adminSelfDeletePost.status === 409 && adminSelfDeletePost.json?.error?.code === 'last_superadmin', adminSelfDeletePost.status);
const adminStillAfter = await get('/api/auth/me', adminCookie);
check('el último superadmin sigue existiendo tras el intento', adminStillAfter.json?.role === 'superadmin', adminStillAfter.json?.role);

// --- Borrado real en cascada ---
const gdprPublicBefore = await get('/api/heads/red-001/reviews');
const deleteSelf = await delBody('/api/account/delete', { password: gdprPass }, gdprCookie);
check('DELETE /api/account/delete con contraseña correcta → 200', deleteSelf.status === 200 && deleteSelf.json?.deleted === true, { status: deleteSelf.status, json: deleteSelf.json });
const gdprCascade = deleteSelf.json?.cascaded || {};
check('cascada GDPR: sesiones, hallazgos, valoraciones, bucketlist, ajustes, consentimientos y códigos FH', gdprCascade.sessions >= 1 && gdprCascade.visits >= 1 && gdprCascade.reviews >= 1
  && gdprCascade.bucketlist >= 1 && gdprCascade.user_settings >= 1 && gdprCascade.consents >= 1 && gdprCascade.transfer_codes >= 1, gdprCascade);
check('cascada GDPR: telemetría desvinculada y fotos anonimizadas', gdprCascade.telemetry_devices_unlinked >= 1 && gdprCascade.telemetry_usage_unlinked >= 1 && 'photos_anonymized' in gdprCascade, gdprCascade);
const gdprAudit = await get('/api/admin/audit', adminCookie);
const selfAudit = (gdprAudit.json?.entries || []).find(e => e.action === 'account.self_delete');
check('auditoría: evento técnico anónimo account.self_delete sin actor ni id', Boolean(selfAudit) && selfAudit.actor_id === null && selfAudit.entity === 'account' && selfAudit.entity_id === null, selfAudit);
check('auditoría: el evento anónimo no guarda nombre ni email', Boolean(selfAudit) && !/f19b-gdpr|F19b GDPR/i.test(JSON.stringify(selfAudit)), selfAudit);
const gdprOldCookie = await get('/api/auth/me', gdprCookie);
check('sesión del usuario GDPR borrado deja de valer', gdprOldCookie.status === 401 || gdprOldCookie.json?.authenticated === false, { status: gdprOldCookie.status, auth: gdprOldCookie.json?.authenticated });
const gdprRelogin = await post('/api/auth/login', { email: gdprEmail, password: gdprPass });
check('usuario GDPR borrado no puede volver a iniciar sesión (401)', gdprRelogin.status === 401, gdprRelogin.status);
const gdprGoneExport = await get('/api/account/export', gdprCookie);
check('export tras borrar la cuenta → 401', gdprGoneExport.status === 401, gdprGoneExport.status);
const gdprClaimGone = await post('/api/transfer/claim', { code: gdprCode });
check('código FH-XXXX del usuario GDPR ya no se puede canjear', gdprClaimGone.status === 404, gdprClaimGone.status);
const gdprPublicAfter = await get('/api/heads/red-001/reviews');
check('valoración GDPR eliminada y media pública recalculada', !(gdprPublicAfter.json?.reviews || []).some(r => r.id === gdprReviewId)
  && (gdprPublicBefore.json?.count || 0) === (gdprPublicAfter.json?.count || 0) + 1, { before: gdprPublicBefore.json?.count, after: gdprPublicAfter.json?.count });
const gdprPulseAfter = await request('POST', '/api/telemetry', { body: { device_id: gdprDevice, mode: 'app', active_seconds: 0 } });
check('dispositivo GDPR desvinculado: pulso posterior sin user_linked', gdprPulseAfter.status === 200 && gdprPulseAfter.json?.recorded?.user_linked === false, gdprPulseAfter.json?.recorded);

// Variante POST /api/account/delete con otro usuario.
const gdpr2Email = `f19b-post-${runId}@example.com`;
const gdpr2Create = await post('/api/admin/users', { name: 'F19b POST', email: gdpr2Email, password: 'f19b-pass-5678', role: 'pilot' }, adminCookie);
const gdpr2Login = await post('/api/auth/login', { email: gdpr2Email, password: 'f19b-pass-5678' });
const gdpr2Cookie = sessionCookie(gdpr2Login.setCookie);
const gdpr2Delete = await post('/api/account/delete', { password: 'f19b-pass-5678' }, gdpr2Cookie);
check('POST /api/account/delete funciona igual (cascada + ok)', gdpr2Delete.status === 200 && gdpr2Delete.json?.deleted === true && gdpr2Create.status === 201, { status: gdpr2Delete.status, json: gdpr2Delete.json });
const gdpr2Relogin = await post('/api/auth/login', { email: gdpr2Email, password: 'f19b-pass-5678' });
check('POST delete impide re-login', gdpr2Relogin.status === 401, gdpr2Relogin.status);

// --- resumen ---
if (failures > 0) {
  console.error('\n' + failures + ' fallo(s) de la API');
  process.exit(1);
}
console.log('\nAPI OK · ' + BASE);


