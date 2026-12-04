// Shared Chrome DevTools Protocol harness for the app smoke tests.
// Launches a headless Chromium (Chrome or Edge), optionally injects a stub before the
// page scripts run, and exposes evaluate/send/waitLoad/close.
import { spawn } from 'child_process';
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
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const targets = await res.json();
      const page = targets.find(target => target.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error(`CDP not reachable on port ${port}`);
}

export async function openBrowser({ url, port, stub = '', readySelector = '[data-jump="underveis"]' }) {
  const browser = resolveBrowser();
  const profile = mkdtempSync(join(tmpdir(), 'jernhoder-test-'));
  const child = spawn(browser, [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu',
    '--no-proxy-server',
    '--allow-file-access-from-files',
    'about:blank'
  ], { stdio: 'ignore', windowsHide: true });

  const ws = new WebSocket(await getWsUrl(port));
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

  let nextId = 1;
  const pending = new Map();
  const events = [];
  ws.onmessage = (message) => {
    const data = JSON.parse(message.data);
    if (data.id && pending.has(data.id)) {
      const { resolve, reject } = pending.get(data.id);
      pending.delete(data.id);
      if (data.error) reject(new Error(data.error.message));
      else resolve(data.result);
    } else if (data.method) {
      events.push(data);
    }
  };

  function send(method, params = {}) {
    const id = nextId++;
    ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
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
    try { child.kill(); } catch {}
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  if (stub) await send('Page.addScriptToEvaluateOnNewDocument', { source: stub });
  await send('Page.navigate', { url });
  await waitLoad();
  const booted = await waitFor(`!!document.querySelector(${JSON.stringify(readySelector)})`, 15000);
  if (!booted) throw new Error(`page did not render: ${url}`);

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
