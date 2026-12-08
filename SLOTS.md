---
slots:
  research:
    label: Exploración
    model: deepseek-official/deepseek-flash
  dev:
    label: Desarrollo
    model: deepseek-account/deepseek-flash
  review:
    label: Revisión
---

# Roles de ejecución — Jernhoder

`dsh-leader-agent` lee este archivo: el frontmatter declara cada slot con su nombre visible y su
**modelo por defecto** al despachar (si falta `model`, se usa el del Leader). La sección
`## <slot>` se inyecta en la sesión ligada a ese slot. Los slots solo describen método de trabajo:
**no conceden permisos de herramienta**.

## research

Exploración, lectura y búsqueda. Modelo **`deepseek-official/deepseek-flash`** (mismo modelo que `dev` pero en el provider `official`; rinde bien en auditorías y en salidas de formato estricto).

- Solo lectura: no edites archivos, no ejecutes build/tests/deploy.
- Lee lo mínimo necesario con `read`/`grep` y cita siempre `archivo:línea`.
- Separa hechos de inferencias; di qué no pudiste comprobar.
- Devuelve hallazgos concretos, riesgos y archivos relevantes; no vuelques archivos enteros.
- Si el modelo de `research` no responde o devuelve una salida vacía, el Leader hace la lectura directamente (no hay modelo de respaldo).

## dev

Implementación de cambios de producto.

- Antes de empezar: lee el `AGENTS.md` del proyecto, la tarjeta/spec y las skills locales
  `jernhoder-control` y `jernhoder-brand`.
- Edita **solo `src/app.html`** (y `sw.js` cuando toque bump de caché). Nunca `app.html`
  compilado ni `index.html`. `web.html` / `admin.html` / `supabase/**` solo si la tarjeta lo pide.
- Ediciones quirúrgicas: no reescribas el archivo ni cambies el diseño fuera del alcance. Para
  cambios grandes, copia de respaldo en `_backups/` con fecha y hora.
- Verifica antes de entregar: `npm run build:app` y los tests afectados
  (`scripts/tests/*.test.mjs`) o la suite `npm run test:app`.
- Cierra según el `AGENTS.md`: `git add -A`, commit descriptivo y `git push origin main`. Si el
  push falla por credenciales, avisa y detente.
- Respeta la identidad visual (corten/musgo/granito, tipografía Inter) y los adaptadores
  Capacitor (`Capacitor.isNativePlatform()`), con degradación web clara.

## review

Revisión independiente del entregable.

- Juzga contra el spec de la tarjeta y el `AGENTS.md`, no contra el informe del `dev`.
- Verifica diff, artefactos regenerados y evidencia de tests; busca regresiones en GPS 30 m/5 m,
  mapa Kartverket, radar y PWA (bump de `sw.js`).
- Clasifica hallazgos por severidad (bloqueante / importante / menor) y devuelve `archivo:línea`
  y cómo reproducirlo.
- No edites código: entrega veredicto y lista accionable.
