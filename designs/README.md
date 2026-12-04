# Designs · propuestas para implementar más adelante

Carpeta de trabajo para **maquetas de diseño que aún no están en producción**. Nada de aquí se carga desde `app.html`, `web.html` ni `index.html`; son piezas autónomas para revisar, aprobar y luego implementar.

La identidad visual de referencia está en
`.agents/skills/jernhoder-brand/references/brandbook.html` (paleta, Inter, logotipo, reglas do/don't).

## Índice

| Diseño | Archivo | Estado | Siguiente paso |
|---|---|---|---|
| Pantalla bloqueada + Live Activity | [`lockscreen.html`](lockscreen.html) | **Diseño aprobable** · 3 estados | Llevar el widget a `app.html` y conectarlo a `state.distanceMeters` |
| Push warning de proximidad | implementado en [`../app.html`](../app.html) | **Implementado** (prototipo) | Notificación nativa real (Capacitor Local Notifications) y GPS real |

## 1. `lockscreen.html` — Låst skjerm

Maqueta estática de iPhone bloqueado, inspirada en el widget **Now Playing** de iOS.

**Estados previsualizables** (botones sobre el teléfono):

| Estado | Distancia | Notificación | Widget |
|---|---|---|---|
| `near` | 28 m | «Jernhode i nærheten» | Anillo óxido, 28 m, 44 % |
| `unlocked` | 3 m | «Registrering låst opp» | Anillo verde bosque, 3 m, 92 % |
| `idle` | — | Oculta | «107 jernhoder», gris |

**Componentes:** Dynamic Island, hora 9:41, fecha en noruego, notificación apilada, Live Activity con portada, título, subtítulo, anillo de distancia, barra de progreso y «3 min igjen», linterna/cámara y home indicator.

**Tokens usados:** `#F5F3ED`, `#243D31`, `#A44C2D`, `#F0DFD5`, Inter 300–900, radios 19–24 px, cristal `blur(22–26px)`. Sin degradados de marca (solo sólidos de paleta).

**Notas de implementación (cuando se lleve a `app.html`):**
1. Añadir una pantalla interna `låst` accesible desde el inspector (no una ruta pública).
2. Derivar los tres estados de `state.distanceMeters` (≤ 5 m, ≤ 30 m, > 30 m) y de `pushTriggered30m`.
3. Reutilizar el markup de la notificación del push warning ya existente para no duplicar estilos.
4. Mantener `aria-live="polite"` en la notificación y `role="img"` con `aria-label` en el anillo de distancia.
5. Respetar `prefers-reduced-motion` (ya cubierto por la regla global de `app.html`).
6. La acción «Se rute →» debe abrir **07 Underveis**, no un login.

**Limitaciones conocidas:** es una maqueta; no hay temporizador, ni GPS, ni persistencia. Los assets se resuelven con `../assets/` porque el archivo vive en `designs/`.

## 2. Push warning — ya implementado en `app.html`

Tarjeta iOS clara con icono **JH**, cabecera `JERNHODER · FLEKKEFJORD` + «nå», título y cuerpo dinámicos, badge de distancia y acción «Se rute →».

- Dispara al entrar en **30 m** y al cruzar a **5 m**; dura 5,2 s; spring de entrada.
- Estado `near`: icono verde bosque, badge óxido. Estado `unlocked`: icono óxido, badge verde, «Registrering låst opp».
- Handlers: `triggerPushWarning(dist)` y `updateProximity(meters)` en `app.html`.

## Backlog de ideas

- **Live Activity in-app** dentro de `app.html` (misma pieza que `lockscreen.html`, pero viva).
- **Notificaciones nativas** con Capacitor cuando exista la app nativa.
- **Onboarding** de tres pasos (permiso de ubicación, mapa Kartverket, primera ruta).
- **Señalética impresa**: placa 15 × 20 cm y folleto A5 del brandbook.
- **Mapas offline** con caché de teselas y estado de descarga.
- **Detalle de ruta con parallax** ya aplicado en `app.html`; falta versión web.
- **Pantalla de logros personales** sin rankings (solo progreso 24 / 107).

## Cómo revisar

Abre los HTML directamente o sírvelos con:

```powershell
python -m http.server 8080
# http://localhost:8080/designs/lockscreen.html
```

Si un diseño se aprueba, se implementa en `app.html` con backup previo en `_backups/` y se actualiza esta tabla a **Implementado**.
