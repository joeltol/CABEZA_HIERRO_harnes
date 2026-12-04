# Jernhoder → app nativa (Capacitor)

Plan de conversión del proyecto web a **app nativa** manteniendo una sola base HTML/CSS/JS.

- **Móvil**: `app.html` (interacciones de proximidad, mapa, registro).
- **Planificador**: `web.html` (escritorio, se mantiene web).
- **Estudio**: `admin.html` (web, ya conectado a Supabase).
- **Diseños pendientes**: `designs/` (lock screen, push warning).

Principio: **todo lo que ya se interactúa debe poder ejecutarse de verdad en la app**, no quedar como demo. La vista no cambia; solo se sustituyen los *adaptadores* (`AppStorage`, GPS, compartir, háptica, cámara) por plugins nativos.

---

## 1. Auditoría interacción → nativo

| # | Interacción (hoy) | Dónde | Demo actual | En app real (plugin nativo) | Viabilidad |
|---|---|---|---|---|---|
| 1 | Proximidad GPS 30 m / 5 m | `app.html` `updateProximity()` | slider simulado | `@capacitor/geolocation` `watchPosition` + distancia haversine | ✅ directa |
| 2 | Aviso al acercarse | `triggerPushWarning()` | banner dentro de la app | **notificación local** + `@capacitor/haptics` al cruzar 5 m | ✅ directa |
| 3 | Aviso con la app cerrada / fondo | (pendiente) | — | `@capawesome/capacitor-background-geolocation` + `@capawesome/capacitor-geofencing` | ⚠️ real, requiere permisos “Siempre” |
| 4 | Push remoto (nuevas cabezas) | (pendiente) | — | `@capacitor/push-notifications` (FCM/APNs) + Supabase Edge Function | ✅ directa |
| 5 | Lock screen widget (Live Activity) | `designs/lockscreen.html` | maqueta | **extensión nativa**: iOS WidgetKit / Android Glance AppWidget | ⚠️ real, requiere código nativo |
| 6 | Mapa Kartverket | `app.html`, `web.html` | Leaflet + teselas online | Leaflet en WebView (funciona); offline con caché de teselas | ✅ directa |
| 7 | Radar pulsante | `.radar-overlay` | CSS `@keyframes` | CSS (nativo, sin cambios) | ✅ |
| 8 | Rubber-band / edge-swipe / parallax | `app.html` | Pointer Events + CSS | WebView (funciona); revisar gesto nativo de volver | ✅ |
| 9 | Compartir `#finnhodet` | `#share-trail`, `#share-card-btn` | `execCommand('copy')` | `@capacitor/share` con fallback a clipboard | ✅ directa |
| 10 | Haptics al desbloquear | (pendiente) | — | `@capacitor/haptics` (impact/notification) | ✅ directa |
| 11 | Registrar con foto / QR | pantalla `registrer` (skisse) | placeholder | `@capacitor/camera` + `@capacitor/barcode-scanner` | ✅ directa |
| 12 | Persistencia reiseliste/found | `localStorage` `jernhoder_app_v3` | local | `@capacitor/preferences` o `@capacitor-community/sqlite` | ✅ directa |
| 13 | Sincronización / backend | `admin.html` Supabase | ya real | Supabase REST (login, RLS, storage) | ✅ ya real |
| 14 | Subida de fotos del artista | `admin.html` | Supabase Storage | `@capacitor/filesystem` + Supabase upload | ✅ directa |
| 15 | Login (solo artista) | `admin.html` | Supabase Auth | WebView + deep links (OAuth/SMS) | ✅ directa |
| 16 | Imprimir / PDF | `web.html` | `window.print()` | navegador / `@capacitor/share` para PDF | ✅ |

**Regla de oro:** ninguna de estas interacciones es “imposible”. Las únicas dos que exceden el WebView y necesitan **código nativo** son el **geofence en segundo plano** (#3) y el **widget de pantalla bloqueada** (#5); el resto se resuelve con plugins de Capacitor o ya es real.

---

## 2. Adaptadores que hay que escribir (sin tocar la vista)

Siguiendo `ponytail-arch`, añadir un adaptador por capacidad y usarlo desde los handlers actuales:

```js
// gps.js
export async function watchProximity(onMeters) {
  const id = await Geolocation.watchPosition({ enableHighAccuracy: true, timeout: 10000 }, (pos, err) => {
    if (!err) onMeters(haversineMeters(pos.coords, head));
  });
  return () => Geolocation.clearWatch({ id });
}
```
- `AppStorage` → capa que decide `localStorage` (web) vs `@capacitor/preferences`/SQLite (nativa).
- `shareGuide()` → `Share.share({ title, text, url })`, con `execCommand` de respaldo.
- `hapticUnlock()` → `Haptics.notification({ type: 'SUCCESS' })` en el cruce de 5 m.
- `registerHead()` → `Camera.getPhoto()` / `BarcodeScanner.scan()` según la elección del usuario.

Estos adaptadores se cargan dinámicamente (`Capacitor.isNativePlatform()`) para que **el mismo `app.html` siga funcionando en el navegador** durante desarrollo.

---

## 3. Conversión paso a paso

1. **Dependencias** (ya en `package.json` + `capacitor.config.json`):
   ```bash
   npm install
   npm run cap:add:android
   npm run cap:add:ios   # solo en macOS
   npm run cap:sync
   ```
2. **WebView**: `app.html` se sirve igual; `index.html`/`web.html` quedan fuera de la app (o se excluyen en un build futuro).
3. **Geolocalización real** (#1): reemplazar el slider del inspector por `watchPosition`; mantener el slider solo como *modo demo*.
4. **Haptics + notificación local** (#2): disparar al entrar en 30 m y al cruzar 5 m.
5. **Compartir** (#9) y **persistencia** (#12): adaptadores.
6. **Cámara/QR** (#11) para el registro en campo.
7. **Push remoto** (#4): registrar token, Supabase Edge Function envía a FCM/APNs.
8. **Geofence en segundo plano** (#3): fase avanzada, iOS/Android con permisos “Siempre”.
9. **Lock screen widget** (#5): extensión WidgetKit (Live Activity) + AppWidget Android, alimentada por la misma app.

---

## 4. Riesgos y decisiones

- **`app.html` pesa ~1,97 MB** por las imágenes en data URI. En nativa no es problema (paquete local), pero para arranque frío conviene moverlas a `assets/` y usar `loading="lazy"`; el data URI es solo una protección para el sidepanel web.
- **Teselas Kartverket**: online por defecto; el offline-first requiere caché propia y respetar la atribución © Kartverket y los términos de Kartverket (revisar licencia de caché).
- **Login**: nunca obligatorio para explorar (regla del brandbook). Solo `admin.html` pide login.
- **WebView `file://` / `https`**: usar `androidScheme: https` para evitar bloqueos de fetch/localStorage compartido.
- **iOS permite “Pantalla bloqueada”**; Android lo hace vía app widget en la pantalla de bloqueo según el launcher.

---

## 5. Login e idioma (Noruega)

- **Login opcional** (nunca bloquea explorar): Google, Apple, email. Ampliable a **Vipps Login / Feide / BankID** si se necesita.
- Implementación: Supabase Auth con proveedores OAuth; deep links en la app (`no.jernhoder.flekkefjord://auth/callback`).
- **Idioma**:
  1. Sigue el idioma del teléfono por defecto (locale del SO / `navigator.languages`).
  2. Selector manual en «Min profil» que persiste la elección.
  3. Idiomas iniciales: Bokmål, Nynorsk, English, Deutsch.
  4. Usar `Intl.NumberFormat`/`Intl.DateTimeFormat` para distancias, fechas y horas; `tabular-nums` para contadores.

## 6. Checklist de aceptación (“es real de crearla”)

- [x] GPS real sustituye al slider (con el slider conservado solo como demo).
  Implementado en `app.html` con `navigator.geolocation.watchPosition`: botón «Bruk GPS» en 07 Underveis,
  haversine a las coordenadas de la cabeza, precisión mostrada y desbloqueo 30 m / 5 m.
  En la app nativa se cambiará al plugin `@capacitor/geolocation` para permisos del sistema.
- [ ] Notificación local + haptics al cruzar 30 m y 5 m.
- [ ] Compartir usa la hoja nativa del sistema.
- [ ] Registro con cámara y QR en campo.
- [ ] Persistencia sobrevive a reinstalar (preferences/SQLite + Supabase).
- [ ] Subida de foto a `head-photos` desde la app del artista.
- [ ] Push remoto desde Supabase a FCM/APNs.
- [ ] (Fase 2) geofence en segundo plano.
- [ ] (Fase 2) widget de lock screen nativo.

Referencias: `capacitor.config.json`, `package.json`, `supabase/schema.sql`, `designs/README.md`, skill `ponytail-arch`.
