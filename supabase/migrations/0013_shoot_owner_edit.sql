-- v4.5.2: owner can add / hide items in Library → Shoot from the phone (t161u).
-- shoot_items: owner uploads (files live in the public 'shoot' storage bucket).
-- shoot_hidden: repo/Drive-synced Shoot ids (or uploaded item ids) hidden for everyone.
-- Everyone can read both; only the owner (public.is_owner(): owner_emails / admin) can write.
-- No service-role key in the app: all writes go through RLS with the user's own session.

create table if not exists public.shoot_items (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  path text not null,
  type text not null default 'image' check (type in ('image', 'video')),
  caption text not null default '' check (char_length(caption) <= 120),
  w integer not null default 1 check (w > 0),
  h integer not null default 1 check (h > 0),
  created_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.shoot_items enable row level security;

create table if not exists public.shoot_hidden (
  item_id text primary key check (char_length(item_id) between 1 and 80),
  created_at timestamptz not null default now()
);
alter table public.shoot_hidden enable row level security;

revoke all on table public.shoot_items from public, anon, authenticated;
revoke all on table public.shoot_hidden from public, anon, authenticated;
grant select on table public.shoot_items to anon, authenticated;
grant select on table public.shoot_hidden to anon, authenticated;
grant insert, update, delete on table public.shoot_items to authenticated;
grant insert, delete on table public.shoot_hidden to authenticated;

drop policy if exists shoot_items_read on public.shoot_items;
create policy shoot_items_read on public.shoot_items for select to anon, authenticated using (true);
drop policy if exists shoot_items_owner_insert on public.shoot_items;
create policy shoot_items_owner_insert on public.shoot_items for insert to authenticated with check (public.is_owner());
drop policy if exists shoot_items_owner_update on public.shoot_items;
create policy shoot_items_owner_update on public.shoot_items for update to authenticated using (public.is_owner()) with check (public.is_owner());
drop policy if exists shoot_items_owner_delete on public.shoot_items;
create policy shoot_items_owner_delete on public.shoot_items for delete to authenticated using (public.is_owner());

drop policy if exists shoot_hidden_read on public.shoot_hidden;
create policy shoot_hidden_read on public.shoot_hidden for select to anon, authenticated using (true);
drop policy if exists shoot_hidden_owner_insert on public.shoot_hidden;
create policy shoot_hidden_owner_insert on public.shoot_hidden for insert to authenticated with check (public.is_owner());
drop policy if exists shoot_hidden_owner_delete on public.shoot_hidden;
create policy shoot_hidden_owner_delete on public.shoot_hidden for delete to authenticated using (public.is_owner());

-- public bucket: anyone can view by URL; only the owner can upload / replace / delete. 50 MB, images + videos only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shoot', 'shoot', true, 52428800, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif', 'video/mp4', 'video/webm', 'video/quicktime'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists shoot_obj_owner_insert on storage.objects;
create policy shoot_obj_owner_insert on storage.objects for insert to authenticated with check (bucket_id = 'shoot' and public.is_owner());
drop policy if exists shoot_obj_owner_update on storage.objects;
create policy shoot_obj_owner_update on storage.objects for update to authenticated using (bucket_id = 'shoot' and public.is_owner()) with check (bucket_id = 'shoot' and public.is_owner());
drop policy if exists shoot_obj_owner_delete on storage.objects;
create policy shoot_obj_owner_delete on storage.objects for delete to authenticated using (bucket_id = 'shoot' and public.is_owner());
-- owner may also read object rows (needed by the storage API for upsert/delete); public files are served without this
drop policy if exists shoot_obj_owner_select on storage.objects;
create policy shoot_obj_owner_select on storage.objects for select to authenticated using (bucket_id = 'shoot' and public.is_owner());
