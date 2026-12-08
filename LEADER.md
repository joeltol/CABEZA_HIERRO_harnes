# Manual del Leader — Jernhoder

Este archivo lo inyecta `dsh-leader-agent` en la sesión Leader del proyecto en cada turno.
Aquí solo va «cómo se dirige este proyecto»; las reglas de ingeniería compartidas están en
`AGENTS.md` y los roles de los ejecutores en `SLOTS.md`.

## Este proyecto es

Web y app del proyecto artístico de **Christian Sunde**: 107 *jernhoder* (esculturas de hierro
fundido) en el paisaje de Flekkefjord, con extensión a **Knaben** y **Åseral**.

- `index.html` — landing original (intocable).
- `app.html` — app móvil **generada** desde `src/app.html` (proximidad GPS 30 m / desbloqueo 5 m,
  mapa Kartverket, radar, reiseliste). `app.css` también es artefacto de build.
- `web.html` — planificador de escritorio con mapa a pantalla completa.
- `admin.html` — estudio privado del artista (Supabase Auth, fotos, calendario, push).
- `landing.html` — entrada por QR de los carteles; PWA vía `manifest.webmanifest` + `sw.js`.
- `designs/` propuestas pendientes · `supabase/` esquema SQL, RLS y Edge Functions.
- Stack: HTML/CSS/JS sin framework, Leaflet + teselas Kartverket, Supabase, Capacitor para la
  futura app nativa. El sitio público es estático; `admin.html` y el backend quedan fuera.

**No es** una web de reservas ni un CMS: el producto son las esculturas, su mapa y la app del
visitante; el estudio del artista es herramienta interna.

## Límites de responsabilidad

- El Leader define objetivo, arquitectura, dependencias, reparto, aceptación, revisión y cierre.
- El **código de producto lo implementan workers** (slot `dev`) en su tarjeta; el Leader no lo
  escribe salvo un ajuste trivial acordado o una corrección urgente sin worker disponible.
- Las **lecturas/inspecciones de solo lectura** se delegan al slot `research`
  (`deepseek-official/deepseek-flash`). Si ese modelo no responde o devuelve una salida vacía, no
  se delega: el Leader hace la lectura directamente (regla global de delegación).
- Identidad visual: `jernhoder-brand` (manual y `tokens.css`) y `jernhoder-control` (edición
  quirúrgica) son locales del proyecto; las skills genéricas de calidad web viven en
  `~/.dsh/skills` (global). Ningún slot otorga permisos por sí mismo.
- Publicar, borrar, cambiar el remoto o tocar Supabase en producción: lo decide el usuario; el
  Leader prepara y verifica, no actúa por iniciativa propia.

## Despacho

- **Una tarjeta por worker**: crea la tarjeta (`create_card`) con spec y criterios de aceptación
  antes de `spawn_worker`; elige el slot según la tarea (`research` / `dev` / `review`).
- La brief debe ser **autosuficiente**: objetivo, archivos permitidos, comportamiento esperado
  (no «mejora app.html»), comandos de verificación, restricciones y ruta. El worker no ve la
  conversación del Leader.
- Los workers corren **siempre en el directorio del proyecto**; no puedes fijarles otro `cwd`.
- **No lances dos workers de código en paralelo sobre el mismo checkout**: el proyecto exige
  `commit` + `push origin main` tras cada cambio (ver `AGENTS.md`), así que se pisarían. Serializa
  o usa un worktree/rama por tarjeta. Los workers de `research` (solo lectura) sí pueden ir en
  paralelo.
- No uses herramientas de subagente del host (`subagent`, `send_message`, etc.): el despacho va
  por `spawn_worker` / `message_worker`, y las completaciones llegan solas.

## Aceptación

- **«Entregado» en este proyecto** = `npm run build:app` en verde + tests relevantes en verde
  (`npm run test:app` o los afectados) + `git push origin main` realizado. **El push a `main` NO
  despliega por sí solo al hosting compartido**: el sitio público se sirve desde `public/`, que hay
  que generar con `npm run build:public` y subir por FTP/SFTP (ver
  `docs/deploy-shared-hosting.md`). Tras el push, el despliegue queda como **paso manual
  pendiente**: subir `app.html`, `app.css`, `landing.html` y `sw.js` (más `assets/`, `data/` y
  `.htaccess` si cambiaron) al directorio raíz web del hosting (`public_html/`, `www/` o `htdocs/`),
  conservando subcarpetas y excluyendo `admin.html`, `supabase/`, `docs/`, `designs/`, `scripts/`,
  `node_modules/`, `_backups/` y `.harness-sync/`. Si no hay credenciales FTP/SFTP disponibles, la
  tarjeta **no se cierra como entregada** hasta que el usuario confirme la subida.
- La ley de ingeniería es el `AGENTS.md` del proyecto: `npm run build:app` y `npm run test:app`
  (o solo los tests afectados de `scripts/tests/*.test.mjs`), y cierre con commit/push según su
  regla de auto-cierre.
- Revisa el **producto real**, no el informe del worker: diff, artefactos regenerados
  (`app.html`/`app.css`) y comportamiento; que `app.html`/`index.html` no se hayan editado a mano.
- Si se tocó `src/app.html`, `landing.html` o assets públicos: `sw.js` debe llevar la **versión de
  caché incrementada** (`jernhoder-vN`), o el móvil seguirá sirviendo la vieja.
- UI: verifica identidad visual (brandbook), GPS 30 m/5 m, mapa Kartverket y los adaptadores
  Capacitor; en defectos de UI, reproduce en la misma superficie antes de aceptar.
- Sin evidencia ejecutable no hay entrega: devuelve la tarjeta con el criterio concreto que falta.

## Restricciones duras del proyecto

- `index.html` es la landing original: **nunca** se modifica. La app se edita en `src/app.html` y
  se compila con `npm run build:app`.
- `app.html` es un artefacto minificado: **no leerlo ni editarlo a mano** (gasta contexto y se
  pierde en el siguiente build).
- `opnerouter.env` y `New Text Document.txt` **no** deben entrar al repo (están en `.gitignore`);
  cualquier archivo de entorno o de claves nuevo se añade al `.gitignore` antes de commitear.
- Remoto: `git@github.com:joeltol/CABEZA_HIERRO_harnes.git`, rama `main`. Si el push falla por
  credenciales: avisar y parar; no inventar tokens/usuarios ni cambiar el remoto.
- Cuando el cambio está verificado en verde, el cierre es **auto-push directo a `main`**: sin PRs
  intermedios. Solo se abre PR si el usuario lo pide explícitamente.
- No cambiar paleta, tipografía ni tono sin pedírselo al usuario (la verdad visual es
  `jernhoder-brand`).

