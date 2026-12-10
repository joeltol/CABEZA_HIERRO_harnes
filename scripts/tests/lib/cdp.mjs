// Shared Chrome DevTools Protocol harness for the app smoke tests.
// Launches a headless Chromium (Chrome or Edge), optionally injects a stub before the
// page scripts run, and exposes evaluate/send/waitLoad/close.
import { spawn, execFileSync } from 'child_process';
import { existsSync, mkdtempSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium'
].filter(Boolean);

export function resolveBrowser() {
  for (const candidate of CANDIDATES) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error('No Chromium browser found. Set CHROME_PATH to a chrome.exe or msedge.exe path.');
}

export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function getWsUrl(port) {
  for (let i = 0; i < 80; i++) {
    try {
      // Un Chrome que acepta el puerto pero no contesta no debe colgar la suite.
      const res = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(1500) });
      const targets = await res.json();
      const page = targets.find(target => target.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error(`CDP not reachable on port ${port}`);
}

// En Windows child.kill() deja vivos los renderers de Chrome: con varias
// suites seguidas se acumulan procesos y el siguiente CDP se cuelga.
function killProcessTree(pid) {
  if (!pid) return;
  try {
    if (process.platform === 'win32') {
      execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      process.kill(-pid, 'SIGKILL');
    }
  } catch {}
}

export async function openBrowser({ url, port, stub = '', readySelector = '[data-jump="underveis"]', lang = 'nb-NO' }) {
  const browser = resolveBrowser();
  const profile = mkdtempSync(join(tmpdir(), 'jernhoder-test-'));
  const child = spawn(browser, [
    '--headless=new',
    `--lang=${lang}`,
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--no-proxy-server',
    '--allow-file-access-from-files',
    'about:blank'
  ], { stdio: 'ignore', windowsHide: true });

  let wsUrl;
  try {
    wsUrl = await getWsUrl(port);
  } catch (error) {
    killProcessTree(child.pid);
    throw error;
  }
  const ws = new WebSocket(wsUrl);
  try {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`CDP websocket did not open on port ${port}`)), 10000);
      ws.onopen = () => { clearTimeout(timer); resolve(); };
      ws.onerror = error => { clearTimeout(timer); reject(error); };
    });
  } catch (error) {
    try { ws.close(); } catch {}
    killProcessTree(child.pid);
    throw error;
  }

  let nextId = 1;
  const pending = new Map();
  const events = [];
  ws.onmessage = (message) => {
    const data = JSON.parse(message.data);
    if (data.id && pending.has(data.id)) {
      const { resolve, reject, timer } = pending.get(data.id);
      pending.delete(data.id);
      clearTimeout(timer);
      if (data.error) reject(new Error(data.error.message));
      else resolve(data.result);
    } else if (data.method) {
      events.push(data);
    }
  };
  // Si el renderer muere, las promesas pendientes deben fallar, no quedarse
  // esperando para siempre (una suite colgada no se distingue de un fallo).
  ws.onclose = () => {
    for (const { reject, timer } of pending.values()) {
      clearTimeout(timer);
      reject(new Error('CDP connection closed'));
    }
    pending.clear();
  };

  function send(method, params = {}, timeoutMs = 20000) {
    const id = nextId++;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timeout: ${method}`));
      }, timeoutMs);
      pending.set(id, { resolve, reject, timer });
    });
  }

  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) {
      const exception = result.exceptionDetails.exception;
      const detail = (exception && exception.description) || result.exceptionDetails.text || 'evaluate failed';
      throw new Error(String(detail).slice(0, 400));
    }
    return result.result.value;
  }

  function waitLoad(timeout = 20000) {
    const start = Date.now();
    return new Promise((resolve) => {
      const tick = () => {
        const done = events.some(event =>
          event.method === 'Page.loadEventFired' || event.method === 'Page.domContentEventFired');
        // Los recursos externos (fuentes, Leaflet) pueden tardar: el DOM ya está listo
        // y la app se da por arrancada con waitFor, así que no bloqueamos el test aquí.
        if (done || Date.now() - start > timeout) return resolve();
        setTimeout(tick, 100);
      };
      tick();
    });
  }

  async function waitFor(expression, timeout = 10000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      if (await evaluate(expression)) return true;
      await sleep(150);
    }
    return false;
  }

  async function reload() {
    events.length = 0;
    await send('Page.reload');
    await waitLoad();
  }

  async function goto(url) {
    events.length = 0;
    await send('Page.navigate', { url });
    await waitLoad();
    await waitFor(`!!document.querySelector('[data-jump="underveis"]')`, 15000);
  }

  function close() {
    try { ws.close(); } catch {}
    try { killProcessTree(child.pid); } catch {}
  }

  try {
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    // El idioma del navegador headless manda en la autodetección de la app:
    // se fija explícitamente (nb-NO por defecto; en-US para probar el inglés).
    const localeStub = `(function () { try {
      Object.defineProperty(navigator, 'language', { configurable: true, get: function () { return ${JSON.stringify(lang)}; } });
      Object.defineProperty(navigator, 'languages', { configurable: true, get: function () { return [${JSON.stringify(lang)}]; } });
    } catch (error) {} })();`;
    await send('Page.addScriptToEvaluateOnNewDocument', { source: localeStub + '\n' + (stub || '') });
    await send('Page.navigate', { url });
    await waitLoad();
    const booted = await waitFor(`!!document.querySelector(${JSON.stringify(readySelector)})`, 15000);
    if (!booted) throw new Error(`page did not render: ${url}`);
  } catch (error) {
    try { ws.close(); } catch {}
    killProcessTree(child.pid);
    throw error;
  }

  return { evaluate, send, events, waitLoad, waitFor, reload, goto, close, port };
}

// Small assertion collector shared by the suites.
export function createChecks() {
  const failures = [];
  return {
    failures,
    expect(condition, message) {
      if (!condition) failures.push(message);
    },
    finish(results) {
      const ok = failures.length === 0;
      console.log(JSON.stringify({ results, failures, ok }, null, 2));
      return ok;
    }
  };
}
