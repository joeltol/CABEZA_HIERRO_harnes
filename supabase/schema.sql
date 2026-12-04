-- ============================================================================
-- Jernhoder Â· Supabase schema
-- Project: nml-app / jernhodet (Flekkefjord, Knaben, Ã…seral)
-- Run this file in the Supabase SQL editor (or `supabase db push`).
-- ============================================================================
--
-- Security model
--   * Everyone (anon) can read only heads with published = true.
--   * Authenticated users can create rows; only the creator can edit/delete.
--   * Photos live in the public storage bucket "head-photos".
--
-- After running this file:
--   1. Authentication â†’ Providers â†’ Email: enable it.
--   2. Authentication â†’ Users â†’ create the artist user (Christian Sunde).
--   3. Copy Project URL + anon public key into admin.html (CONFIG block).
-- ============================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Table
-- ---------------------------------------------------------------------------
create table if not exists public.jernhoder_heads (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique,
  title       text not null check (char_length(title) between 1 and 120),
  region      text not null check (region in ('Flekkefjord', 'Knaben', 'Ã…seral')),
  lat         double precision not null check (lat between -90 and 90),
  lng         double precision not null check (lng between -180 and 180),
  hint        text,
  story       text,
  photo_path  text,
  published   boolean not null default false,
  created_by  uuid default auth.uid() references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.jernhoder_heads is
  'Jernhoder-skulpturer: posisjon, historie og bilde. Publiserte rader er offentlig lesbare.';
comment on column public.jernhoder_heads.photo_path is
  'ObjektnÃ¸kkel i storage-bucketen head-photos, f.eks. "abc-123.webp".';
comment on column public.jernhoder_heads.published is
  'Kun publiserte hoder vises i app.html, web.html og API-et.';

-- ---------------------------------------------------------------------------
-- Keep updated_at fresh
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_jernhoder_heads_updated_at on public.jernhoder_heads;
create trigger trg_jernhoder_heads_updated_at
  before update on public.jernhoder_heads
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists idx_jernhoder_heads_published
  on public.jernhoder_heads (published);
create index if not exists idx_jernhoder_heads_region
  on public.jernhoder_heads (region);
create index if not exists idx_jernhoder_heads_created_at
  on public.jernhoder_heads (created_at desc);
create index if not exists idx_jernhoder_heads_geo
  on public.jernhoder_heads (lat, lng);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
-- Scheduled publication (calendar + time). Public only when published AND due.
alter table public.jernhoder_heads add column if not exists publish_at timestamptz;
-- Set when the push notification for a publication has been sent (avoids duplicates).
alter table public.jernhoder_heads add column if not exists notified_at timestamptz;

alter table public.jernhoder_heads enable row level security;

drop policy if exists "heads_read_published" on public.jernhoder_heads;
create policy "heads_read_published"
  on public.jernhoder_heads
  for select
  to anon, authenticated
  using ((published = true and (publish_at is null or publish_at <= now())) or auth.uid() = created_by);

drop policy if exists "heads_insert_authenticated" on public.jernhoder_heads;
create policy "heads_insert_authenticated"
  on public.jernhoder_heads
  for insert
  to authenticated
  with check (auth.uid() = created_by);

drop policy if exists "heads_update_own" on public.jernhoder_heads;
create policy "heads_update_own"
  on public.jernhoder_heads
  for update
  to authenticated
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

drop policy if exists "heads_delete_own" on public.jernhoder_heads;
create policy "heads_delete_own"
  on public.jernhoder_heads
  for delete
  to authenticated
  using (auth.uid() = created_by);

-- Optional: if several editors should share the catalogue, replace the three
-- owner policies above with authenticated-only policies, e.g.:
--   create policy "heads_update_any_editor" on public.jernhoder_heads
--     for update to authenticated using (true) with check (true);

-- ---------------------------------------------------------------------------
-- Privileges (Supabase grants these by default; explicit is safer)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.jernhoder_heads to anon;
grant select, insert, update, delete on public.jernhoder_heads to authenticated;
revoke all on public.jernhoder_heads from public;

-- ---------------------------------------------------------------------------
-- Storage: public bucket for head photos
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'head-photos',
  'head-photos',
  true,
  10485760, -- 10 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Public read of every object in the bucket.
drop policy if exists "head_photos_public_read" on storage.objects;
create policy "head_photos_public_read"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'head-photos');

-- Authenticated users may upload.
drop policy if exists "head_photos_authenticated_insert" on storage.objects;
create policy "head_photos_authenticated_insert"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'head-photos');

-- Owners may replace or delete their own uploads.
drop policy if exists "head_photos_owner_update" on storage.objects;
create policy "head_photos_owner_update"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'head-photos' and owner = auth.uid()::text)
  with check (bucket_id = 'head-photos' and owner = auth.uid()::text);

drop policy if exists "head_photos_owner_delete" on storage.objects;
create policy "head_photos_owner_delete"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'head-photos' and owner = auth.uid()::text);

-- ---------------------------------------------------------------------------
-- Convenience view (published heads with a ready photo URL)
-- ---------------------------------------------------------------------------
create or replace view public.published_jernhoder_heads
with (security_invoker = true)
as
select
  h.id,
  h.slug,
  h.title,
  h.region,
  h.lat,
  h.lng,
  h.hint,
  h.story,
  h.photo_path,
  case
    when h.photo_path is null then null
    else 'https://' || (nullif(current_setting('request.headers', true), '')::json->>'host')
         || '/storage/v1/object/public/head-photos/' || h.photo_path
  end as photo_url,
  h.created_at,
  h.updated_at
from public.jernhoder_heads h
where h.published = true and (h.publish_at is null or h.publish_at <= now());

grant select on public.published_jernhoder_heads to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Optional seed (uncomment to start with the Flekkefjord demo catalogue)
-- ---------------------------------------------------------------------------
-- insert into public.jernhoder_heads (title, slug, region, lat, lng, hint, story, published)
-- values
--   ('Blant stein og skog', 'stein-og-skog', 'Flekkefjord', 58.3039, 6.6653,
--    'Se etter det lille ansiktet mellom steinene og mosen langs stien.',
--    'Stien stiger jevnt gjennom skog og berg. Hodet blir fÃ¸rst synlig nÃ¥r blikket sÃ¸ker inn i detaljene.', true),
--   ('Langs fjorden og svaberg', 'svaberg-fjord', 'Flekkefjord', 58.2925, 6.6395,
--    'Se mot berget like over vannlinjen der svaberget mÃ¸ter sjÃ¸en.',
--    'Et rolig kyststrekk med utsikt over fjorden.', true)
-- on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- Analytics & statistics (privacy-first, no PII)
-- Events are append-only and anonymous; aggregates are maintained by a daily
-- Edge Function using the service_role key (never from the client).
-- ---------------------------------------------------------------------------
create table if not exists public.analytics_events (
  id         bigint generated always as identity primary key,
  session_id uuid not null,
  event      text not null,
  head_id    uuid references public.jernhoder_heads (id) on delete set null,
  region     text,
  props      jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_analytics_event_time on public.analytics_events (event, created_at desc);
create index if not exists idx_analytics_head on public.analytics_events (head_id);

alter table public.analytics_events enable row level security;
drop policy if exists "analytics_insert" on public.analytics_events;
create policy "analytics_insert"
  on public.analytics_events
  for insert to anon, authenticated
  with check (true);
-- No SELECT policy for anon/authenticated: only service_role reads via RPC.

create table if not exists public.head_metrics (
  head_id       uuid primary key references public.jernhoder_heads (id) on delete cascade,
  views         bigint not null default 0,
  found_count   bigint not null default 0,
  shares        bigint not null default 0,
  reviews_count bigint not null default 0,
  updated_at    timestamptz not null default now()
);

alter table public.head_metrics enable row level security;
drop policy if exists "head_metrics_read_public" on public.head_metrics;
create policy "head_metrics_read_public"
  on public.head_metrics
  for select to anon, authenticated
  using (exists (select 1 from public.jernhoder_heads h where h.id = head_id and h.published = true));
-- Writes to head_metrics are performed by an Edge Function (service_role).
-- Or refresh directly with SQL (e.g. pg_cron every 15 minutes):
--   select cron.schedule('refresh-head-metrics', '*/15 * * * *', 'select public.refresh_head_metrics()');
create or replace function public.refresh_head_metrics()
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.head_metrics (head_id, views, found_count, shares, reviews_count, updated_at)
  select
    h.id,
    count(*) filter (where e.event = 'view'),
    count(*) filter (where e.event = 'found'),
    count(*) filter (where e.event = 'share'),
    0,
    now()
  from public.jernhoder_heads h
  left join public.analytics_events e on e.head_id = h.id
  group by h.id
  on conflict (head_id) do update
    set views = excluded.views,
        found_count = excluded.found_count,
        shares = excluded.shares,
        updated_at = now();
$$;

-- ---------------------------------------------------------------------------
-- Push tokens (simple: one row per device, tied to an optional account)
-- Anonymous users can explore without push; opt-in requires login (simple toggle).
-- ---------------------------------------------------------------------------
create table if not exists public.push_tokens (
  id         bigint generated always as identity primary key,
  user_id    uuid references auth.users (id) on delete cascade,
  token      text not null,
  platform   text not null check (platform in ('ios', 'android', 'web')),
  enabled    boolean not null default true,
  created_at timestamptz not null default now(),
  unique (token)
);

alter table public.push_tokens enable row level security;
drop policy if exists "push_tokens_own" on public.push_tokens;
create policy "push_tokens_own"
  on public.push_tokens
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
