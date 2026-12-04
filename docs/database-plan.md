# Plan de base de datos · Jernhoder (GDPR)

Propuesta de arquitectura de datos para **usuarios**, **cabezas** y **control operativo**, cumpliendo GDPR. Complementa `supabase/schema.sql` (que ya define `jernhoder_heads`, RLS y el bucket `head-photos`).

---

## 1. Decisión de base de datos

**Supabase (PostgreSQL)** como núcleo, porque ya resuelve lo que el proyecto necesita:

| Necesidad | Supabase |
|---|---|
| Usuarios + login | Auth (email, OAuth) con `auth.users` |
| Cabezas + regiones | Postgres + RLS |
| Fotos | Storage (`head-photos`) |
| Permisos por fila | Row Level Security |
| Sincronización | PostgREST + Realtime |
| Reglas de negocio / push | Edge Functions |
| Auditoría / borrado | SQL + triggers |

**En el dispositivo (offline-first):**
- `@capacitor/preferences` para ajustes y sesión.
- SQLite (`@capacitor-community/sqlite`) para caché de cabezas/visitas; **Supabase es la fuente de verdad** y se sincroniza cuando hay red.

**Región:** instancia Supabase en la UE (`eu-west-1` / `eu-central-1`) para localización de datos.

**Login (opcional, nunca bloquea la exploración):**
- Proveedores: **Google** (OAuth), **Apple Sign-In**, email/password.
- Proveedores que funcionan en Noruega para ampliar alcance: **Vipps Login**, **Feide** (escuelas) y **BankID** si se requiere verificación fuerte.
- Scopes mínimos: solo `openid email profile`; **nunca** contactos, Drive ni calendario.
- Solo se guarda `auth.users.id` + `email` + `display_name`; el token de acceso nunca se persiste en la app.

**Idioma:**
- Detección automática por el **idioma del teléfono** (`navigator.languages` / locale del SO).
- Selector manual persistido en `profiles.locale`.
- Idiomas iniciales: **Bokmål**, **Nynorsk**, **English**, **Deutsch**; el contenido en Bokmål usa el tono editorial del brandbook.

---

## 2. Modelo de datos

```
auth.users ─1:1─ profiles ─┬─ visits ── jernhoder_heads ─┬─ reviews
                           ├─ reviews                     ├─ guestbook_entries
                           ├─ bucketlist_items            └─ media (storage)
                           └─ consents
regions ─1:N─ jernhoder_heads
audit_log  (actor, acción, entidad, fecha)
```

| Tabla | Propósito | Privacidad clave |
|---|---|---|
| `profiles` | nombre visible, rol (`visitor`/`artist`/`admin`), preferencias | solo el propio usuario edita |
| `jernhoder_heads` | catálogo de esculturas (ya en schema.sql) | pública solo `published=true` |
| `regions` | Flekkefjord/Knaben/Åseral + centro | pública |
| `visits` | qué cabezas encontró cada usuario (progreso 24/107) | **privada**, solo el dueño |
| `reviews` | opiniones de ruta | agregadas en `computeConsensus`; sin exposición de autor real |
| `guestbook_entries` | mensajes en la cabecera | pseudónimo, moderable |
| `bucketlist_items` | reiseliste personal | privada |
| `media` | fotos (bucket público + bucket privado) | pública solo si está publicada |
| `consents` | registros de consentimiento (versión, fecha, propósito) | prueba legal |
| `audit_log` | quién cambió qué y cuándo | retención limitada |

---

## 3. SQL propuesto (añadir a `supabase/schema.sql`)

```sql
-- Perfiles (1:1 con auth.users)
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Utforsker',
  role text not null default 'visitor' check (role in ('visitor', 'artist', 'admin')),
  locale text not null default 'nb',
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles_own" on public.profiles
  for all to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- Visitas (progreso personal, nunca público)
create table public.visits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  head_id uuid not null references public.jernhoder_heads (id) on delete cascade,
  source text not null default 'manual' check (source in ('qr', 'gps', 'manual')),
  found_at timestamptz not null default now(),
  unique (user_id, head_id)
);
alter table public.visits enable row level security;
create policy "visits_own" on public.visits
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Opiniones de ruta (se agregan; no se expone el autor real)
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  head_id uuid not null references public.jernhoder_heads (id) on delete cascade,
  surface text, kid_friendly boolean, perceived_diff text, note text,
  created_at timestamptz not null default now()
);
alter table public.reviews enable row level security;
create policy "reviews_read_public_heads" on public.reviews
  for select to anon, authenticated
  using (exists (select 1 from public.jernhoder_heads h where h.id = head_id and h.published = true));
create policy "reviews_insert_authenticated" on public.reviews
  for insert to authenticated with check (auth.uid() = user_id);

-- Gjestebok (pseudónimo + moderación)
create table public.guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  head_id uuid not null references public.jernhoder_heads (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  author_name text not null,
  body text not null check (char_length(body) <= 500),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.guestbook_entries enable row level security;
create policy "guestbook_read_approved" on public.guestbook_entries
  for select to anon, authenticated using (approved = true);
create policy "guestbook_insert_authenticated" on public.guestbook_entries
  for insert to authenticated with check (auth.uid() = user_id);

-- Reiseliste personal
create table public.bucketlist_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  head_id uuid references public.jernhoder_heads (id) on delete cascade,
  title text not null,
  done boolean not null default false,
  position integer not null default 0
);
alter table public.bucketlist_items enable row level security;
create policy "bucketlist_own" on public.bucketlist_items
  for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Consentimientos (prueba legal de GDPR)
create table public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  purpose text not null,
  version text not null,
  granted boolean not null default true,
  recorded_at timestamptz not null default now()
);
alter table public.consents enable row level security;
create policy "consents_own" on public.consents
  for select to authenticated using (auth.uid() = user_id);

-- Registro de auditoría (control operativo)
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid references auth.users (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  created_at timestamptz not null default now()
);
alter table public.audit_log enable row level security;
-- Solo lectura para roles admin (gestionado por una función RPC con `security definer`).
```

---

## 4. Mapa GDPR

| Principio GDPR | Cómo se cumple |
|---|---|
| **Legalidad / base legal** | Consentimiento explícito (registro, compartir, foto) + interés legítimo (seguridad) + obligación legal (retención de auditoría mínima). |
| **Minimización** | Solo se guarda lo necesario. Sin trackers, sin analytics de terceros, sin historial de trayectoria GPS (la posición se procesa en el dispositivo). |
| **Limitación de finalidad** | `visits` solo para progreso personal; `reviews` solo agregado; `guestbook` solo mensaje público consentido. |
| **Exactitud** | El usuario edita/borra su perfil y reseñas; el artista edita cabezas vía `admin.html`. |
| **Limitación de retención** | Cuenta activa = datos; `audit_log` 30–90 días; consentimientos versionados; borrado al cerrar cuenta. |
| **Integridad y confidencialidad** | TLS en tránsito, cifrado en reposo (Supabase), RLS por fila, MFA para `artist`/`admin`. |
| **Responsabilidad (accountability)** | `consents` + `audit_log` + política de privacidad pública. |

### Derechos del interesado
- **Acceso**: exportar perfil, visitas, reseñas (vista/página “Mine data”).
- **Rectificación**: editar nombre/reseñas.
- **Supresión (derecho al olvido)**: borrar cuenta → `on delete cascade` borra visitas, reseñas, bucketlist, consents; las fotos del usuario se borran del bucket privado.
- **Portabilidad**: exportar JSON (perfil + visitas + bucketlist).
- **Oposición / limitación**: desactivar notificaciones y compartir.

### Menores y familia
- La app es familiar, pero sin cuenta no se recogen datos personales.
- En `guestbook`/`reviews` se usa **pseudónimo**; no se piden datos de menores; se evita cualquier dato sensible.

### Ubicación (dato especialmente protegido)
- La distancia a la cabeza se calcula **en el dispositivo** y no se sube la trayectoria.
- El “check-in” (`visits`) puede guardar `head_id` **sin coordenadas**, porque la posición ya vive en `jernhoder_heads` (catálogo público).
- El geofence en segundo plano (fase 2) pedirá permiso **“Siempre”** con explicación clara y revocable.

---

## 5. Control operativo

- **Roles**: `visitor` (explora), `artist` (Christian Sunde: CRUD cabezas), `admin` (auditoría, moderación, borrado).
- **Moderación**: `guestbook_entries.approved` y bucket privado para fotos pendientes.
- **Métricas** (solo internas): cabezas publicadas, visitas, reseñas por cabeza, sin exponer líderes públicos (regla del brandbook).
- **Panel**: `admin.html` ampliable con vistas de moderación y exportación GDPR.

---

## 6. Estadísticas (análisis de producto, sin PII)

Métricas para **mejorar la experiencia** y **orientar el proyecto**, siempre agregadas/anónimas y con opt-out (coherente con “sin rankings públicos” del brandbook).

### 6.1 Qué guardar y por qué

**Para mejorar la experiencia del usuario**
| Métrica | Qué responde |
|---|---|
| `app_open`, `session_start`, `screen_view` (pantalla) | qué pantallas se usan y cuáles sobran/estorban |
| `search` (texto **hasheado**) y `filter` (área/dificultad/accesibilidad) | qué buscan y qué filtros fallan (pocos resultados) |
| `select_head`, `open_head_detail` | qué cabezas interesan más |
| `proximity_warning` (dist), `unlock_5m` | si los umbrales 30 m / 5 m funcionan y cuánto tarda el desbloqueo |
| `map_layer_toggle`, `download_map` | uso de teselas offline y de Kartverket |
| `share`, `review_submit`, `guestbook_submit`, `bucketlist_add/done` | qué acciones aportan valor real |
| `language_change` (de → a) | si falta un idioma |
| `error` (mapa/teselas/red) | fallos técnicos a corregir |

**Para mejorar el proyecto**
| Métrica | Qué responde |
|---|---|
| vistas / found por cabeza (`head_metrics`) | qué cabezas necesitan mejor acceso, señalética o mantenimiento |
| interés por región (`region`) | dónde invertir en Knaben / Åseral |
| tasa de conversión embudo (`utforsk → detaljer → underveis → funnet`) | dónde se pierde el usuario |
| estacionalidad (fecha) | cuándo reforzar contenidos/avisos |
| tasa de opt-out de analítica | si la privacidad se percibe bien |

### 6.2 Diseño de datos

- **Eventos** (append-only, sin PII): tabla `analytics_events`.
- **Contadores agregados**: `head_metrics` (views, found_count, shares, reviews_count) actualizada por una Edge Function diaria.
- `session_id` es un UUID efímero **no ligado** a `auth.users`; los `search` se guardan **hasheados** (o solo como “consulta vacía/no vacía”).
- Retención: eventos crudos 30–90 días; agregados se conservan.

### 6.3 SQL propuesto

```sql
-- Eventos de analítica (sin PII; solo insert, lectura vía service_role/Edge Function)
create table public.analytics_events (
  id bigint generated always as identity primary key,
  session_id uuid not null,
  event text not null,
  head_id uuid references public.jernhoder_heads (id) on delete set null,
  region text,
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index on public.analytics_events (event, created_at desc);
create index on public.analytics_events (head_id);
alter table public.analytics_events enable row level security;
create policy "analytics_insert" on public.analytics_events
  for insert to anon, authenticated with check (true);

-- Contadores agregados por cabeza
create table public.head_metrics (
  head_id uuid primary key references public.jernhoder_heads (id) on delete cascade,
  views bigint not null default 0,
  found_count bigint not null default 0,
  shares bigint not null default 0,
  reviews_count bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.head_metrics enable row level security;
create policy "head_metrics_read_public" on public.head_metrics
  for select to anon, authenticated
  using (exists (select 1 from public.jernhoder_heads h where h.id = head_id and h.published = true));
-- La escritura la hace una Edge Function con service_role (nunca desde el cliente).
```

### 6.4 GDPR de las estadísticas
- Base legal: consentimiento (banner de analítica) + interés legítimo para métricas operativas esenciales (fallos).
- **Opt-out** en perfil (`analytics_enabled`); si se revoca, se deja de enviar eventos.
- Sin PII: `session_id` no se enlaza al usuario; textos de búsqueda hasheados; nada de contactos/identificadores de publicidad.
- Derechos: el borrado de cuenta no necesita purgar eventos anónimos, pero sí detener la asociación futura.

---

## 7. Próximos pasos

1. Ampliar `supabase/schema.sql` con las tablas del apartado 3.
2. Crear una Edge Function para el **borrado de cuenta** (cascada + borrado de storage) y otra para **exportar datos**.
3. Añadir a `admin.html` la gestión de roles y moderación de guestbook.
4. Escribir la **política de privacidad** (página estática) y el aviso de consentimiento en el primer uso.
5. En la app nativa, guardar consents con versión y fecha al activar notificaciones/ubicación.

Referencias: `supabase/schema.sql`, `docs/native-app-plan.md`, skill `ponytail-arch`.
