# Checklist de cumplimiento · Jernhoder v9

Alcance: `src/app.html` (y sus artefactos `app.html`/`app.css`), `sw.js`, `data/*.json` y `public/`.
No es una certificación: es el registro de evidencias del estado actual y de lo que queda pendiente.
Fecha: 2026-12-07 · versión de caché `jernhoder-v9` (`sw.js:4`, `src/app.html:5084`).

## 1. ISO/IEC 27001 · higiene de datos y superficie publicada

| Control | Estado | Evidencia |
|---|---|---|
| `public/` sólo publica lo visitable (lista blanca) | ✔ | `scripts/prepare-public.mjs:71-72` copia `FILES` + `DIRS`; `docs/`, `scripts/`, `_backups/`, logs y `.env*` no están en la lista |
| Cabeceras de seguridad y revalidación | ✔ | `public/.htaccess:40-52` (nosniff, Referrer-Policy, X-Frame-Options, `sw.js` sin caché) |
| Secretos fuera del repo | ✔ | `.gitignore` excluye `.env` y `opnerouter.env`; `git add -A` no los sube |
| Datos publicados sin datos personales | ✔ | `data/jernhoder-verified.json`: 103 puntos con `id, name, zone, latitude, longitude`; `data/hidden-heads-preview.json` es preview (`isPreview: true`) |
| Un único flag gobierna el preview | ✔ | `PREVIEW_MODE = false` y `?preview=1` (`src/app.html:4250-4255`); el JSON sólo se pide con el flag activo (`:4328`) |
| Sin `innerHTML` con datos crudos | ✔ | `escapeHtml` (`:4236`) en ficha (`:4372-4402`), lista (`:3945-3949`) y tarjeta «Nytt jernhode» (`:4747-4753`); sin `eval` ni `document.write` |
| PWA con red primero para HTML/JSON | ✔ | `sw.js:83-105`; shell cacheado en `sw.js:8-15` |
| Dependencias externas (riesgo residual) | ⏳ | Google Fonts (`:11-13`), Leaflet unpkg (`:14-15`): disponibilidad y transferencia de IP a terceros. Propuesta: autohospedar `woff2` y `leaflet@1.9.4` en `vendor/` |

## 2. GDPR · datos personales y llamadas externas

- **Sin analítica ni rastreo.** No hay GA/GTM/píxeles; las únicas llamadas externas son fuentes, Leaflet, teselas y MET.
- **El GPS no sale del dispositivo.** `watchPosition` sólo alimenta la UI (`src/app.html:2853`, `:3294`); ningún `fetch` envía coordenadas del usuario.
- **El clima usa coordenadas fijas** de Flekkefjord (`:2200`: `lat=58.2975&lon=6.6625`), no la posición del usuario.
- **Teselas de Kartverket** reciben el viewport del mapa (`:4889`, `:5269`), no la ubicación GPS.
- **Enlaces a Google/Apple Maps sólo al pulsar** (`directionsUrl`, `:4304`; se usan en la ficha y en «Se rute», no al cargar).
- **Almacenamiento local únicamente**: `jernhoder_app_v3` (`:2008`) y `jernhoder_known_heads_v1` (`:4617`); sin cuentas ni backend en la app.
- ⏳ Riesgo documentado: fuentes y Leaflet son CDN de terceros (dependencia y transferencia de IP). Autohospedarlos elimina la llamada; no cambia la funcionalidad.

## 3. WCAG 2.1 AA · contraste, dianas y semántica

Contraste medido con la fórmula WCAG (sRGB) sobre los tokens reales (`src/app.html:17-38`), sin cambiar ningún hex:

| Color | sobre `--paper #F5F3ED` | sobre `--surface #FFFFFF` | Uso permitido |
|---|---|---|---|
| `#B85A3A` Jernrust | **4,15:1** | 4,60:1 | Sólo forma/UI (≥3:1); **nunca texto normal** |
| `#3B6E7C` Pizarra | **5,10:1** | 5,66:1 | Texto e iconografía ✔ |
| `#5C7A67` Musgo | **4,27:1** | 4,74:1 | Sólo forma/UI; texto de la insignia «Funnet» pasa a `--forest` (9,90:1 sobre musgo-soft) |
| `#243D31` Bosque sobre musgo-soft | 9,90:1 | — | Texto de estado encontrado ✔ |

- [x] Diana táctil ≥44×44: `.map-pill`, `.chip`, `.seg-btn`, `.map-near-hint/open` (`:913-922`), acción «Let her» de la ficha (`:4397`), `.icon-btn` 36 px visuales + área de 44 px con `::after` (`:924-931`); medido en Chrome a 390×844: pills y chips 44 px de alto, leyenda sin solape (`top: 64px`).
- [x] Glifos y fichas con rol y nombre: `role="button"` + `aria-label` en glifos/manchas (`:4554-4567`) y Enter/Espacio; tarjetas/filas clicables convertidas a botones enfocables (`:5170-5192`).
- [x] Controles de mapa: `aria-pressed` en GPS (`:3574`), `role="status"`/`aria-live` en estado GPS y avisos (`:3565`, `:1574`), leyenda con `aria-label` (`:3577`).
- [x] Colecciones no sólo por color: Jernhoder = disco macizo, Hidden head = anillo hueco pizarra (interior papel), encontrada = disco musgo más pequeño; leyenda con anillo (`:908`, `:3580`), etiqueta «Hidden head» y `data-collection` en la ficha (`:4388`), y «Hidden head · zona» en la lista.
- [x] Textos alternativos: la foto de proyecto lleva `alt`; sin foto real, la marca «Mangler foto» es texto legible en ficha (`:4290`) y lista (`:3947`, CSS `:859`).
- ⏳ Pendiente (segunda pasada): los glifos del mapa miden 16 px (13 px el encontrado) y quedan por debajo de 44×44; se compensan con pinch-zoom y con la ruta a tamaño completo (chips de zona, ficha y lista de samling). Enlaces de texto en línea quedan fuera del requisito de diana (excepción de la norma).

**Medidas de esta entrega** (Chrome 390×844, DPR 2): glifo 16 px de diámetro + halo de 1,8 px; mancha `fill-opacity` 0,18 (mín = máx sobre 103), `stroke-opacity` 0,35 y trazo del mismo color; 103 glifos a zoom < 15 y 103 manchas a zoom 16.

Sin promesa de certificación: este documento es evidencia interna y debe revisarse cuando cambien datos, dependencias o la PWA.
