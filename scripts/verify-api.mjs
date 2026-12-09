// Verificación de la API F0 contra el entorno local ya arrancado.
// Uso: node scripts/verify-api.mjs   (requiere `scripts/local-env.ps1 start`)
const BASE = process.env.API_BASE || 'http://127.0.0.1:8081';

async function get(path) {
  const response = await fetch(BASE + path, { headers: { Accept: 'application/json' } });
  const text = await response.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: response.status, text, json, type: response.headers.get('content-type') || '' };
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

if (failures > 0) {
  console.error('\n' + failures + ' fallo(s) de la API');
  process.exit(1);
}
console.log('\nAPI OK · ' + BASE);
