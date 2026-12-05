# AGENTS.md — Reglas permanentes de trabajo

Reglas para cualquier agente (DSH, Claude, Codex…) que trabaje en este
repositorio. Mandan sobre la costumbre: si algo choca con esto, gana este archivo.

## 1. Cierre y despliegue automático

Tras completar **cualquier** cambio de código:

1. Compila con `npm run build:app`.
2. Verifica que los tests relevantes estén en verde.
3. Ejecuta, **sin esperar confirmación extra**:

```bash
git add -A
git commit -m "<mensaje descriptivo>"
git push origin main
```

Si el push falla por credenciales, avisa y detente: no inventes usuarios, tokens
ni cambies el remoto por tu cuenta.

## 2. PWA: subir la versión de caché

Si se modificó `src/app.html`, `landing.html` o cualquier archivo público
(`app.css`, imágenes, `data/*.json`…), **incrementa la versión de caché de
`sw.js`** antes del commit:

```js
const CACHE = 'jernhoder-v4';   // pasa a 'jernhoder-v5'
```

Sin ese bump el móvil sigue sirviendo la versión vieja aunque el push haya
funcionado.

## 3. Ahorro de tokens

- **No leas `app.html` compilado.** Es una sola línea minificada: trabajar sobre
  él gasta contexto y no aporta nada.
- Edita **solo** `src/app.html` (y `sw.js` cuando toque) y compila con
  `npm run build:app`.
- Corre **solo los tests afectados** (`gps.test.mjs`, `map.test.mjs`, …), no todas
  las suites.
- Para inspeccionar, usa `grep`/`Select-String` con números de línea y lee
  únicamente el fragmento necesario.

## 4. Cuidado con `git add -A`

`git add -A` sube **todo** lo que no esté ignorado. En la raíz existen archivos
locales que **no** deben entrar al repo:

- `opnerouter.env` → contiene claves.
- `New Text Document.txt` → archivo vacío de pruebas.

Ambos están en `.gitignore`. Si aparece otro archivo de entorno o de claves,
añádelo al `.gitignore` **antes** de commitear, nunca lo subas.

## 5. Mapa rápido del proyecto

| Qué | Dónde |
|---|---|
| Fuente de la app | `src/app.html` |
| Build (no editar a mano) | `app.html`, `app.css` |
| Service worker (caché PWA) | `sw.js` |
| Tests | `scripts/tests/*.test.mjs` |
| Suite completa | `npm run test:app` |

Identidad visual, colores y reglas de UI: skills `jernhoder-control` y
`jernhoder-brand`.
