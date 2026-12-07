# Checklist de cumplimiento · Jernhoder v10

Alcance: `src/app.html` (y sus artefactos `app.html`/`app.css`), `sw.js`, `data/*.json` y `public/`.
No es una certificación: es el registro de evidencias del estado actual y de lo que queda pendiente.
Fecha: 2026-12-07 · versión de caché `jernhoder-v10` (`sw.js:4`, `src/app.html:5391`).

## 1. ISO/IEC 27001 · higiene de datos y superficie publicada

| Control | Estado | Evidencia |
|---|---|---|
| `public/` sólo publica lo visitable (lista blanca) | ✔ | `scripts/prepare-public.mjs:71-72` copia `FILES` + `DIRS`; `docs/`, `scripts/`, `_backups/`, logs y `.env*` no están en la lista |
| Cabeceras de seguridad y revalidación | ✔ | `public/.htaccess:40-52` (nosniff, Referrer-Policy, X-Frame-Options, `sw.js` sin caché) |
| Secretos fuera del repo | ✔ | `.gitignore` excluye `.env` y `opnerouter.env`; `git add -A` no los sube |
| Datos publicados sin datos personales | ✔ | `data/jernhoder-verified.json`: 103 puntos con `id, name, zone, latitude, longitude`; `data/hidden-heads-preview.json`: 7 testpunkter (`isPreview: true`, `collection: hidden_head`) |
| Un único flag gobierna el preview | ✔ | `PREVIEW_MODE = true` (`src/app.html:4332`): los 7 Hidden heads se ven por defecto. `?preview=0` los apaga y `?preview=1` fuerza el encendido (`:4333-4338`); el JSON sólo se descarga con el preview activo (`:4412-4441`). Antes de entregar al cliente basta poner `PREVIEW_MODE = false` |
| Sin `innerHTML` con datos crudos | ✔ | `escapeHtml` (`:4318`) en ficha (`:4456-4489`), lista (`:4029-4034`) y tarjeta «Nytt jernhode» (`:4842-4867`); sin `eval` ni `document.write` |
| PWA con red primero para HTML/JSON | ✔ | `sw.js:83-105`; shell cacheado en `sw.js:8-15` |
| Dependencias externas (riesgo residual) | ⏳ | Google Fonts (`:11-13`), Leaflet unpkg (`:14-15`): disponibilidad y transferencia de IP a terceros. Propuesta: autohospedar `woff2` y `leaflet@1.9.4` en `vendor/` |

## 2. GDPR · datos personales y llamadas externas

- **Sin analítica ni rastreo.** No hay GA/GTM/píxeles; las únicas llamadas externas son fuentes, Leaflet, teselas y MET.
- **El GPS no sale del dispositivo.** `watchPosition` sólo alimenta la UI (`src/app.html:2926`, `:3369`); ningún `fetch` envía coordenadas del usuario.
- **El clima usa coordenadas fijas** de Flekkefjord (`:2250`: `lat=58.2975&lon=6.6625`), no la posición del usuario.
- **Teselas de Kartverket** reciben el viewport del mapa (`:5123`), no la ubicación GPS.
- **Enlaces a Google/Apple Maps sólo al pulsar** (`directionsUrl`, `:4388`; se usan en la ficha y en «Se rute», no al cargar).
- **Almacenamiento local únicamente**: `jernhoder_app_v3` (`:2058`) y `jernhoder_known_heads_v1` (`:4714`); sin cuentas ni backend en la app.
- **Los Hidden heads son contexto, no colección propia.** El radar y el aviso de proximidad filtran `hidden_head` (`:3129`, `:3144`), su ficha no ofrece registro (`:4480-4482`) y al cerrar «Nytt jernhode» sólo se guardan los 103 Jernhoder (`:5000-5006`). No alteran `foundCount`, el aviso ni la clave de vistos.
- ⏳ Riesgo documentado: fuentes y Leaflet son CDN de terceros (dependencia y transferencia de IP). Autohospedarlos elimina la llamada; no cambia la funcionalidad.

## 3. WCAG 2.1 AA · contraste, dianas y semántica

Contraste medido con la fórmula WCAG (sRGB) sobre los tokens reales (`src/app.html:17-38`), sin cambiar ningún hex:

| Color | sobre `--paper #F5F3ED` | sobre `--surface #FFFFFF` | Uso permitido |
|---|---|---|---|
| `#B85A3A` Jernrust | **4,15:1** | 4,60:1 | Sólo forma/UI (≥3:1); **nunca texto normal** |
| `#3B6E7C` Pizarra | **5,10:1** | 5,66:1 | Texto e iconografía ✔ |
| `#5C7A67` Musgo | **4,27:1** | 4,74:1 | Sólo forma/UI; texto de la insignia «Funnet» pasa a `--forest` (9,90:1 sobre musgo-soft) |
| `#243D31` Bosque sobre musgo-soft | 9,90:1 | — | Texto de estado encontrado ✔ |

- [x] Diana táctil ≥44×44: `.map-pill`, `.chip`, `.seg-btn`, `.map-near-hint/open` (`:924-933`), acción «Let her» de la ficha (`:4483`), `.icon-btn` 36 px visuales + área de 44 px con `::after` (`:931-939`), asa y control de la hoja (`:987-1027`), cierre de «Nytt jernhode» (`:950-955`); medido en Chrome a 390×844.
- [x] Glifos y fichas con rol y nombre: `role="button"` + `aria-label` en glifos (`:4641-4653`) y Enter/Espacio; tarjetas/filas clicables convertidas a botones enfocables (`:5477-5504`).
- [x] Controles de mapa: `aria-pressed` en GPS (`:3625`), `role="status"`/`aria-live` en estado GPS y avisos (`:3640`, `:1625`), leyenda con `aria-label` (`:3652`).
- [x] Hoja plegable accesible: `#sheet-toggle` declara `aria-controls`, `aria-expanded` y `aria-label` (`:3667`), y `applySheetMode()` los mantiene sincronizados (`:5174-5196`). El arrastre sobre el asa es un extra; el botón es la vía de teclado/lector.
- [x] Swipe de «Nytt jernhode» accesible: la `×` explícita sigue en la tarjeta (`:4882`) y el gesto sólo añade una forma de cerrar; `touch-action: none` aísla el gesto del mapa (`:719-733`).
- [x] Colecciones no sólo por color: Jernhoder = disco macizo, Hidden head = anillo hueco pizarra (interior papel), encontrada = disco musgo más pequeño; leyenda con anillo (`:916`, `:3655`), etiqueta «Hidden head» y `data-collection` en la ficha (`:4475`), y «Hidden head · zona» en la lista.
- [x] Textos alternativos: la foto de proyecto lleva `alt`; sin foto real, la marca «Mangler foto» es texto legible en ficha (`:4374`), tarjeta y lista (`:4029`, CSS `:880`).
- [x] Háptica segura: `triggerHaptic()` sólo llama a `navigator.vibrate` si existe, desde un gesto directo y nunca con `prefers-reduced-motion: reduce` (`:2578-2586`). Un único pulso de 12 ms al cruzar el umbral del swipe (`:4945-4948`), al encajar la hoja (`:5194`) y al marcar «Funnet» (`:2813`).
- ⏳ Pendiente (segunda pasada): los glifos del mapa miden 16 px (13 px el encontrado) y quedan por debajo de 44×44; se compensan con pinch-zoom y con la ruta a tamaño completo (chips de zona, ficha y lista de samling). Enlaces de texto en línea quedan fuera del requisito de diana (excepción de la norma).

**Medidas de esta entrega** (Chrome 390×844, DPR 2): vista inicial de campo a zoom 10,5 con Flekkefjord, Hidra, Andabeløy y Brufjell dentro del canvas (la hoja sólo solapa 22 px); 110 glifos a zoom < 15 (103 Jernhoder + 7 Hidden heads), 110 manchas + 110 glifos encima a zoom 16, y 103 glifos con `?preview=0`. Mancha `fill-opacity` 0,18 (mín = máx sobre 110), `stroke-opacity` 0,35, trazo del mismo color y `interactive: false`; el glifo recibe el popup y el `aria-label`. La mancha se dibuja antes que el glifo (orden DOM verificado).

## 4. Interacción táctil v10

- **Hoja plegable** (tres posiciones: `compact`, `medium`, `expanded`): el control `#sheet-toggle` pasa de media a compacta y vuelve; el arrastre del asa usa snap con resistencia elástica `delta * 0.25` en los topes y asentamiento de 240 ms `cubic-bezier(0.22, 1, 0.36, 1)` (`:5198-5270`). Medido: mapa 522 → 707 px y hoja 337 → 159 px al plegar, con la leyenda y los glifos todavía visibles. `prefers-reduced-motion` desactiva la animación, no el cambio de estado.
- **Swipe del aviso**: umbral `max(48 px, 32 % de la dimensión)`, retorno suave si no llega, y al superarlo cierra por el mismo `dismissNewHeadCard()` que la `×` (`:4890-4980`, `:5000`). Durante `pointermove` no hay transición; al arreglar el gesto se aplica la curva de 240 ms. La contracción `scale(0.98)` y la opacidad al 0,92 revierten si el dedo vuelve antes de soltar. Medido: 20 px devuelve la tarjeta, 80 px la cierra y deja `jernhoder_known_heads_v1` con los 103 ids.

Sin promesa de certificación: este documento es evidencia interna y debe revisarse cuando cambien datos, dependencias o la PWA.
