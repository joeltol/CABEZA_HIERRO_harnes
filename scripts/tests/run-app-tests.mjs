// Runs the app smoke suites against the readable source and the generated artifact.
// Usage: npm run test:app
import { spawnSync } from 'child_process';
import { existsSync, readdirSync } from 'fs';
import { dirname, join, resolve } from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { resolveBrowser } from './lib/cdp.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, '..', '..');

function nodeMajor(executable) {
  try {
    const raw = spawnSync(executable, ['-v'], { encoding: 'utf8' }).stdout || '';
    return Number(raw.trim().replace(/^v/, '').split('.')[0]);
  } catch {
    return 0;
  }
}

// Busca un Node moderno para reejecutar la suite cuando el `node` del PATH es antiguo.
function findModernNode() {
  const candidates = [process.env.JERNHODER_NODE, process.env.DSH_NODE];
  const home = process.env.DSH_HOME;
  if (home) {
    const runtimes = join(home, 'dsh-runtimes');
    try {
      for (const runtime of readdirSync(runtimes)) {
        candidates.push(join(runtimes, runtime, 'dependencies', 'node', 'bin', 'node.exe'));
        candidates.push(join(runtimes, runtime, 'dependencies', 'node', 'bin', 'node'));
      }
    } catch {}
  }
  candidates.push('C:\\Program Files\\nodejs\\node.exe', '/usr/local/bin/node', '/usr/bin/node');
  for (const candidate of candidates.filter(Boolean)) {
    if (!existsSync(candidate) || candidate === process.execPath) continue;
    if (nodeMajor(candidate) >= 20) return candidate;
  }
  return null;
}

if (nodeMajor(process.execPath) < 20) {
  const modern = findModernNode();
  if (!modern) {
    console.error(`test:app necesita Node >= 20 (usa fetch y WebSocket globales). Tienes ${process.versions.node} y no encuentro otro Node instalado.`);
    process.exit(1);
  }
  console.log(`Node ${process.versions.node} es demasiado antiguo; reejecutando con ${modern}`);
  const reexec = spawnSync(modern, [fileURLToPath(import.meta.url), ...process.argv.slice(2)], { stdio: 'inherit', cwd: repo });
  process.exit(reexec.status === null ? 1 : reexec.status);
}

let browserPath;
try {
  browserPath = resolveBrowser();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const suites = ['gps.test.mjs', 'alerts.test.mjs', 'share.test.mjs', 'landing.test.mjs', 'persistence.test.mjs', 'i18n.test.mjs', 'map.test.mjs', 'admin.test.mjs', 'f20.test.mjs'];
const targets = [
  { label: 'src/app.html', url: pathToFileURL(join(repo, 'src', 'app.html')).href },
  { label: 'app.html', url: pathToFileURL(join(repo, 'app.html')).href }
];

console.log(`Browser: ${browserPath}`);
console.log(`Node:    ${process.versions.node}`);

const rows = [];
let failures = 0;
let offset = 0;
// Chrome headless puede fallar al abrir el WebSocket de CDP de forma
// esporádica; una repetición limpia no cambia ninguna aserción.
const RETRIES = 1;

for (const suite of suites) {
  for (const target of targets) {
    const started = Date.now();
    let result;
    let attempt = 0;
    do {
      // Cada intento usa un puerto distinto: si el primero dejó un Chrome
      // colgado, el reintento no se conecta a él.
      const attemptOffset = offset + attempt * 100;
      result = spawnSync(process.execPath, [join(here, suite), target.url, String(attemptOffset)], {
        cwd: repo,
        env: { ...process.env, CHROME_PATH: browserPath },
        encoding: 'utf8',
        timeout: 180000
      });
      if (result.status === 0) break;
      attempt += 1;
      if (attempt <= RETRIES) {
        console.log(`RETRY ${suite.padEnd(16)} ${target.label.padEnd(14)} (intento ${attempt + 1})`);
      }
    } while (attempt <= RETRIES);
    const seconds = ((Date.now() - started) / 1000).toFixed(1);
    const ok = result.status === 0;
    if (!ok) failures += 1;
    rows.push({ suite, target: target.label, ok, seconds, output: result.stdout || '', error: result.stderr || '' });
    offset += 1;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${suite.padEnd(16)} ${target.label.padEnd(14)} ${seconds}s`);
    if (!ok) {
      const detail = (result.stdout || '').trim().split('\n').slice(-40).join('\n');
      console.log(detail);
      if (result.stderr) console.log(result.stderr.trim().split('\n').slice(-10).join('\n'));
    }
  }
}

const passed = rows.length - failures;
console.log(`\n${passed}/${rows.length} suites OK`);
process.exit(failures === 0 ? 0 : 1);
