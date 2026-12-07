---
name: jernhoder-brand
description: Manual de identidad corporativa oficial de Jernhoder Flekkefjord (colores, Inter, logotipo, señalética, reglas do/don't y tono editorial). Úsala siempre que diseñes, revises o ajustes pantallas, componentes, mapas, material impreso o cualquier pieza visual del proyecto Jernhoder/nml-app.
---

# Identidad corporativa · Jernhoder Flekkefjord

Fuente de verdad visual del proyecto. **Antes de diseñar o modificar cualquier interfaz, lee el manual completo** en [`references/brandbook.html`](references/brandbook.html); los tokens listos para CSS están en [`references/tokens.css`](references/tokens.css).

Alcance: app móvil (`app.html`), planificador web (`web.html`), señalética física en senderos y material impreso.

## Esencia
- **Curiosidad tranquila en la naturaleza.** Contemplativo, no competitivo: sin rankings públicos ni cronómetros; progreso personal (24 / 107).
- **Materia y territorio:** hierro fundido oxidado (corten), musgo, granito del fiordo.
- **Claridad nórdica:** tipografía limpia, márgenes generosos, alto contraste (sol en pantalla y cartel de madera).
- **Respeto institucional:** patrocinadores locales integrados con elegancia editorial, nunca como publicidad invasiva.

## Paleta oficial
| Token | HEX | RGB | CMYK | Uso |
|---|---|---|---|---|
| Skoggrønn | `#243D31` | 36, 61, 49 | 78/45/72/58 · RAL 6005 | Primario, acción, botones, estados encontrados |
| Jernrust | `#A44C2D` | 164, 76, 45 | 22/78/85/15 · RAL 8004 | Acento, escultura, radar/progreso/alertas |
| Svaberg Papir | `#F5F3ED` | 245, 243, 237 | 4/4/8/0 · Munken Polar Rough | Fondo base cálido (nunca blanco clínico) |
| Granitt Blekk | `#202C28` | 32, 44, 40 | 76/58/65/72 · RAL 7021 | Texto principal (nunca negro puro) |

Auxiliares: `--paper-dark #EAE7DE`, `--accent-soft #F0DFD5`, `--forest-light #2F4F40`, versión negativa del descriptor `#F5B99E`.

### Subpaleta cartográfica y de estados (v11)
Extensión funcional de la paleta, de **uso exclusivo sobre el mapa base `Gråtone`** (capas y glifos), aprobada para garantizar contraste y legibilidad WCAG 2.1 AA. No son colores editoriales.

| Token | HEX | Estado / colección | Forma |
|---|---|---|---|
| Jernhoder (óxido) | `#B85A3A` | Escultura Jernhoder no encontrada | Sólida |
| Hidden heads (pizarra/fiordo) | `#3B6E7C` | Colección hermana (preview) | Anillo abierto |
| Funnet (musgo) | `#5C7A67` | Pieza encontrada | Punto calmado |

## Tipografía
- Familia única: **Inter** (400/500/600/700/800/900). Nunca mezclar familias ni usar decorativas.
- Cifras tabulares (`font-variant-numeric: tabular-nums`) en distancias, altitudes y contadores.
- Display/portada: Black 900, tracking **−4 %**. Título de pantalla: ExtraBold 800, **−3 %**. Etiqueta de ubicación: Bold 700 mayúsculas, tracking **+12 %**. Cuerpo: Regular 400/Medium 500, interlineado 1.5.

## Marca
- Wordmark `Jernhoder` en Black 900 + descriptor territorial (`FLEKKEFJORD · 107`).
- Área de respeto mínima = altura de la letra «J».
- Versión principal sobre papel/claro; versión negativa sobre verde bosque o señalética; jerarquía institucional con «Støttet av Flekkefjord Sparebank».
- Acreditar siempre a **Christian Sunde** y el hashtag **#finnhodet**.

## Geometría y superficies
- Tarjetas `16px`, botones `14px`, chips `999px`, paneles `14–24px`.
- Cristal translúcido sobre mapas topográficos de Kartverket.
- Fotografía real de las esculturas en su entorno; nada de ilustraciones genéricas.

## Reglas de aprobación (checklist de 6)
**Siempre**
1. Fondo `#F5F3ED` como base cálida.
2. Fotografía real de las obras en el paisaje.
3. Tono editorial sereno en noruego Bokmål (p. ej. «Oppdag historiene rundt deg»).
4. Crédito a Christian Sunde + `#finnhodet`.
5. Separar claramente Flekkefjord (107) de Knaben y Åseral.

**Nunca**
1. Neones, degradados sintéticos o colores fuera de paleta (la subpaleta cartográfica v11 solo en mapa, nunca en textos ni superficies editoriales).
2. Leaderboards, gamificación agresiva o competitividad.
3. Banners publicitarios o logos comerciales encima del mapa topográfico.
4. Login obligatorio para explorar rutas o ver el mapa.
5. Tipografías decorativas o más de una familia por pieza.

## Cómo aplicar
1. Abre `references/brandbook.html` para el detalle visual (swatches, especímenes, mockups, ejemplos).
2. Usa `references/tokens.css` como base literal de variables CSS.
3. Si una petición contradice el manual, señálalo y propone la alternativa conforme antes de implementar.
