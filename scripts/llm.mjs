#!/usr/bin/env node
// OpenRouter helper for the Jernhoder project.
//
// CLI:
//   npm run llm -- "Escribe un hint de 12 palabras para un jernhode en el bosque"
//   node scripts/llm.mjs --system "Eres editor del brandbook" "Traduce al nynorsk: …"
//   cat texto.txt | node scripts/llm.mjs --model openrouter/auto
//   node scripts/llm.mjs --json "…"        # imprime la respuesta completa
//
// Library:
//   import { chat } from './scripts/llm.mjs';
//   const { content } = await chat([{ role: 'user', content: 'Hola' }]);
//
// Configuración (.env en la raíz o variables de entorno):
//   OPENROUTER_API_KEY   (o OPENAI_API_KEY como alias)
//   OPENROUTER_MODEL     por defecto nvidia/llama-3.1-nemotron-70b-instruct:free
//   OPENROUTER_BASE_URL  por defecto https://openrouter.ai/api/v1
//   OPENROUTER_SITE_URL / OPENROUTER_APP_NAME  (cabeceras recomendadas por OpenRouter)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

export const DEFAULT_MODEL = 'nvidia/llama-3.1-nemotron-70b-instruct:free';
export const DEFAULT_BASE_URL = 'https://openrouter.ai/api/v1';

/** Carga .env de la raíz sin sobrescribir variables ya definidas. */
function loadDotEnv() {
  const file = path.join(ROOT, '.env');
  if (!fs.existsSync(file)) return;
  const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    if (!key || process.env[key] !== undefined) continue;
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadDotEnv();

function readConfig() {
  return {
    apiKey: process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY || '',
    baseUrl: (process.env.OPENROUTER_BASE_URL || process.env.OPENAI_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, ''),
    model: process.env.OPENROUTER_MODEL || DEFAULT_MODEL
  };
}

/**
 * Llama a OpenRouter (API compatible con OpenAI).
 * @param {Array<{role:string, content:string}>} messages
 * @param {{model?:string, temperature?:number, maxTokens?:number, timeoutMs?:number}} [options]
 * @returns {Promise<{content:string, data:any}>}
 */
export async function chat(messages, options = {}) {
  const config = readConfig();
  if (!config.apiKey) {
    throw new Error(
      'Falta OPENROUTER_API_KEY. Copia .env.example a .env y pega tu clave de https://openrouter.ai/keys (nunca la subas al repo).'
    );
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? 60000;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.OPENROUTER_SITE_URL || 'https://jernhoder.no',
        'X-Title': process.env.OPENROUTER_APP_NAME || 'Jernhoder'
      },
      body: JSON.stringify({
        model: options.model || config.model,
        messages,
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 1024
      }),
      signal: controller.signal
    });

    const raw = await response.text();
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error(`OpenRouter devolvió una respuesta no JSON (${response.status}): ${raw.slice(0, 200)}`);
    }

    if (!response.ok) {
      const detail = data?.error?.message || raw.slice(0, 300);
      throw new Error(`OpenRouter ${response.status}: ${detail}`);
    }

    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new Error('OpenRouter devolvió una respuesta sin contenido.');
    }
    return { content: content.trim(), data };
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error(`Tiempo de espera agotado (${timeoutMs} ms) al llamar a ${config.baseUrl}.`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function parseArgs(argv) {
  const args = { positional: [], model: '', system: '', json: false, temperature: undefined, maxTokens: undefined, timeoutMs: undefined, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--json') args.json = true;
    else if (arg === '--model') args.model = argv[++i] || '';
    else if (arg === '--system') args.system = argv[++i] || '';
    else if (arg === '--max-tokens') args.maxTokens = Number(argv[++i]);
    else if (arg === '--temperature') args.temperature = Number(argv[++i]);
    else if (arg === '--timeout') args.timeoutMs = Number(argv[++i]);
    else args.positional.push(arg);
  }
  return args;
}

function help() {
  const config = readConfig();
  console.log(`OpenRouter · Jernhoder

Uso:
  npm run llm -- "tu prompt"
  node scripts/llm.mjs --system "Eres editor del brandbook" "tu prompt"
  echo "texto" | node scripts/llm.mjs

Opciones:
  --model <id>        Modelo (por defecto ${config.model})
  --system <texto>    Mensaje de sistema
  --max-tokens <n>    Máximo de tokens de salida (por defecto 1024)
  --temperature <n>   Creatividad 0–2 (por defecto 0.7)
  --timeout <ms>      Timeout (por defecto 60000)
  --json              Imprime la respuesta completa de OpenRouter
  -h, --help          Esta ayuda

Configuración: .env (ver .env.example) o variables de entorno.
  OPENROUTER_API_KEY / OPENAI_API_KEY
  OPENROUTER_MODEL / OPENROUTER_BASE_URL
`);
}

async function readStdin() {
  if (process.stdin.isTTY) return '';
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8').trim();
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    help();
    return;
  }

  let prompt = args.positional.join(' ').trim();
  if (!prompt) prompt = await readStdin();
  if (!prompt) {
    help();
    process.exitCode = 1;
    return;
  }

  const messages = [];
  if (args.system) messages.push({ role: 'system', content: args.system });
  messages.push({ role: 'user', content: prompt });

  const { content, data } = await chat(messages, {
    model: args.model || undefined,
    temperature: args.temperature,
    maxTokens: args.maxTokens,
    timeoutMs: args.timeoutMs
  });

  if (args.json) {
    console.log(JSON.stringify(data, null, 2));
    return;
  }

  console.log(content);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(`\nError: ${error.message}`);
    process.exit(1);
  });
}
