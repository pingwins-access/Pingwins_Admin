-- Run in Supabase SQL Editor to enable dynamic iBeacon UUID management from Admin Portal
create table if not exists public.beacon_uuids (
  id uuid primary key default gen_random_uuid(),
  uuid text not null unique,
  label text not null default 'PINGWINS Tag Batch',
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now())
);

alter table public.beacon_uuids enable row level security;

drop policy if exists "Anyone can read active beacon UUIDs" on public.beacon_uuids;
create policy "Anyone can read active beacon UUIDs" on public.beacon_uuids
for select to anon, authenticated using (true);

drop policy if exists "Authenticated users can manage beacon UUIDs" on public.beacon_uuids;
create policy "Authenticated users can manage beacon UUIDs" on public.beacon_uuids
for all to authenticated using (true) with check (true);

insert into public.beacon_uuids (uuid, label, is_active) values
  ('50494E47-5749-4E53-0001-000000000001', 'PINGWINS Primary UUID', true),
  ('50494E47-5749-4E53-A001-000000000001', 'PINGWINS Legacy UUID', true),
  ('E2C56DB5-DFFB-48D2-B060-D0F5A71096E0', 'Minew Factory Default', true),
  ('FDA50693-A4E2-4FB1-AFCF-C6EB07647825', 'WeChat / Minew Alt', true)
on conflict (uuid) do nothing;
